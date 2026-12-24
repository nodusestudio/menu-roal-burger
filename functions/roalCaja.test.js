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
