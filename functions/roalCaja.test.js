const test = require('node:test');
const assert = require('node:assert/strict');
const { buscarFila, limpiarFila, llenar } = require('./roalCaja');

 test('buscarFila acepta dd/mm y dd/mm/aaaa', () => {
  const values = [
    ['20/12', 'E'],
    ['', 'S'],
    ['21/12/2026', 'E'],
    ['', 'S']
  ];
  assert.equal(buscarFila(values, '2026-12-20'), 1);
  assert.equal(buscarFila(values, '2026-12-21'), 3);
});

test('limpiarFila redondea montos y rechaza valores inválidos', () => {
  assert.deepEqual(limpiarFila({ dia: '2026-12-20', ventas: 1250.4, ef: 500, bc: 0, nq: 250 }), {
    dia: '2026-12-20', ventas: 1250, ef: 500, bc: 0, nq: 250, sef: 0, sbc: 0, snq: 0
  });
  assert.throws(() => limpiarFila({ dia: '2026-12-20', ventas: -1 }), /monto-invalido/);
  assert.throws(() => limpiarFila({ dia: '2026-12-20', ventas: 1e10 }), /monto-invalido/);
});

test('llenar devuelve sin-permiso y el correo de la cuenta', async () => {
  const fetchFn = async (url) => {
    if (url.includes('metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/')) {
      if (url.endsWith('/email')) return { ok: true, text: async () => 'fodexa@project.iam.gserviceaccount.com' };
      if (url.includes('/token')) return { ok: true, json: async () => ({ access_token: 'token' }) };
    }
    return { ok: false, status: 403 };
  };
  const r = await llenar({ dia: '2026-12-20', ventas: 100, ef: 50, bc: 25, nq: 25 }, { fetchFn });
  assert.deepEqual(r, { ok: false, error: 'sin-permiso', correo: 'fodexa@project.iam.gserviceaccount.com' });
});

const { limpiarDetalle, filasDetalle } = require('./roalCaja');

test('limpiarDetalle recorta textos y deja los montos de gastos en positivo', () => {
  const d = limpiarDetalle({ pedidos: 12, cierres: 1, conteo: { esperado: 300000, contado: 290000, diferencia: -10000 },
    gastos: [{ hora: '10:24', categoria: '👷 Salarios', detalle: 'Sonia', cuenta: 'Bancolombia', origen: 'Cuenta', monto: 70000 }] });
  assert.equal(d.gastos[0].monto, 70000);
  assert.deepEqual(d.conteo, { esperado: 300000, contado: 290000, diferencia: -10000 });
  assert.equal(limpiarDetalle(null), null);
  assert.equal(limpiarDetalle({ gastos: [{ detalle: 'x'.repeat(500) }] }).gastos[0].detalle.length, 160);
});

test('filasDetalle arma ventas, conteo y un gasto por fila', () => {
  const det = limpiarDetalle({ pedidos: 12, cierres: 1, conteo: { esperado: 300000, contado: 290000, diferencia: -10000 },
    gastos: [{ hora: '10:24', categoria: 'Salarios', detalle: 'Sonia', cuenta: 'Bancolombia', origen: 'Cuenta', monto: 70000 }] });
  const f = filasDetalle('2026-12-30', 580500, det);
  assert.equal(f.length, 3);
  assert.deepEqual(f[0].slice(0, 3), ['2026-12-30', 'mié', 'Ventas']);
  assert.equal(f[0][8], 580500);
  assert.match(f[1][5], /Faltaron \$10\.000/);
  assert.equal(f[1][8], -10000);
  assert.deepEqual(f[2], ['2026-12-30', 'mié', 'Gasto', '10:24', 'Salarios', 'Sonia', 'Bancolombia', 'Cuenta', -70000]);
  const sinConteo = filasDetalle('2026-12-30', 0, limpiarDetalle({ cierres: 1 }));
  assert.match(sinConteo[1][5], /No se contó/);
  assert.match(filasDetalle('2026-12-30', 0, limpiarDetalle({ cierres: 0 }))[1][5], /Sin cierre/);
});

test('llenar escribe E/S y reemplaza el detalle del día sin duplicar', async () => {
  const llamadas = [];
  let detalleGuardado = [['2026-12-29', 'mar', 'Ventas', '', 'Ventas del día', '1 pedido · 1 cierre', '', '', 1000], ['2026-12-30', 'mié', 'Ventas', '', 'viejo', '', '', '', 5]];
  const fetchFn = async (url, init = {}) => {
    llamadas.push([url, init.method || 'GET']);
    if (url.includes('/token')) return { ok: true, json: async () => ({ access_token: 't' }) };
    if (url.includes('fields=')) return { ok: true, json: async () => ({ sheets: [{ properties: { title: 'Diciembre' } }, { properties: { title: 'Detalle' } }] }) };
    if (url.includes(encodeURIComponent('Diciembre!A1:F200'))) return { ok: true, status: 200, json: async () => ({ values: [['mié 30/12', 'E'], ['', 'S']] }) };
    if (url.includes(encodeURIComponent('Detalle!A2:I')) && !url.endsWith(':clear')) return { ok: true, json: async () => ({ values: detalleGuardado }) };
    if (url.endsWith(':clear')) return { ok: true, json: async () => ({}) };
    if (url.endsWith('/values:batchUpdate')) {
      const b = JSON.parse(init.body);
      const d = b.data.find((x) => x.range.startsWith('Detalle!A2'));
      if (d) detalleGuardado = d.values;
      return { ok: true, json: async () => ({}) };
    }
    return { ok: true, json: async () => ({ values: [['mié 30/12', 'E', '$ 580.500'], ['', 'S']] }) };
  };
  const r = await llenar({ dia: '2026-12-30', ventas: 580500, ef: 154000, bc: 426500, nq: 0, sef: 367400, sbc: 521140, snq: 0,
    detalle: { pedidos: 12, cierres: 1, gastos: [{ categoria: 'Salarios', detalle: 'Sonia', cuenta: 'Bancolombia', origen: 'Cuenta', monto: 70000 }] } }, { fetchFn });
  assert.equal(r.ok, true);
  assert.deepEqual(r.detalle, { ok: true, filas: 3 });
  assert.equal(detalleGuardado.filter((f) => f[0] === '2026-12-30').length, 3);
  assert.equal(detalleGuardado.filter((f) => f[0] === '2026-12-29').length, 1);
  assert.ok(!detalleGuardado.some((f) => f[4] === 'viejo'));
});
