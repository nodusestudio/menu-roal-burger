// Resumen del cierre → «Llenar Roal Caja» y límite de gastos de la caja del día (19 dic 2026, pedido de Johan).
//   node --test tests/roal-caja-llenar.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const rc = require('../functions/roalCaja');

const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const bloque = (nombre) => {
    const a = js.indexOf(`// SYNC:${nombre}:inicio`), b = js.indexOf(`// SYNC:${nombre}:fin`);
    assert.ok(a > 0 && b > a, nombre);
    return js.slice(a, b);
};

test('hojaDe: prueba de diciembre 2026 y hoja 2027 por mes', () => {
    assert.deepEqual(rc.hojaDe('2026-12-18'), { id: rc.HOJA_PRUEBA, tab: 'Diciembre' });
    assert.deepEqual(rc.hojaDe('2027-03-05'), { id: rc.HOJA_2027, tab: 'Marzo' });
    assert.equal(rc.hojaDe('2026-12-15'), null);
    assert.equal(rc.hojaDe('2028-01-01'), null);
});

test('buscarFila encuentra la línea E del día (con su S abajo)', () => {
    const v = [['t'], [], [], [], ['Fecha', 'E/S'], ['Semana 1'], ['mié 16/12', 'E'], ['', 'S'], ['jue 17/12', 'E'], ['', 'S'], ['vie 18/12', 'E'], ['', 'S']];
    assert.equal(rc.buscarFila(v, '2026-12-18'), 11);
    assert.equal(rc.buscarFila(v, '2026-12-17'), 9);
    assert.equal(rc.buscarFila(v, '2026-12-19'), 0);
});

test('llenar escribe E y S del día y devuelve cómo quedó', async () => {
    const llamadas = [];
    const values = [['t'], [], [], [], ['Fecha', 'E/S'], ['Semana 1'], ['vie 18/12', 'E'], ['', 'S']];
    const fetchFn = async (url, opt = {}) => {
        llamadas.push([url, opt.method || 'GET', opt.body]);
        if (url.includes('metadata')) return { ok: true, json: async () => ({ access_token: 'x' }), text: async () => 'cuenta@x' };
        if (url.endsWith('batchUpdate')) return { ok: true, status: 200, json: async () => ({}) };
        if (url.includes(encodeURIComponent('Diciembre!A7:F8'))) return { ok: true, status: 200, json: async () => ({ values: [['vie 18/12', 'E', '$ 989.500', '$ 589.000', '$ 400.500'], ['', 'S', '', '$ 248.000']] }) };
        return { ok: true, status: 200, json: async () => ({ values }) };
    };
    const r = await rc.llenar({ dia: '2026-12-18', ventas: 989500, ef: 589000, bc: 400500, nq: 0, sef: 248000, sbc: 0, snq: 0 }, { fetchFn });
    assert.equal(r.ok, true);
    assert.equal(r.fila, 7);
    const body = JSON.parse(llamadas.find((l) => l[0].endsWith('batchUpdate'))[2]);
    assert.deepEqual(body.data[0], { range: 'Diciembre!C7:F7', values: [[989500, 589000, 400500, '']] });
    assert.deepEqual(body.data[1], { range: 'Diciembre!D8:F8', values: [[248000, '', '']] });
});

test('llenar sin permiso devuelve el correo de la cuenta para compartir la hoja', async () => {
    const fetchFn = async (url) => {
        if (url.endsWith('token?scopes=https://www.googleapis.com/auth/spreadsheets')) return { ok: true, json: async () => ({ access_token: 'x' }) };
        if (url.endsWith('/email')) return { ok: true, text: async () => 'fodexa@roal.iam.gserviceaccount.com' };
        return { ok: false, status: 403, json: async () => ({}) };
    };
    const r = await rc.llenar({ dia: '2026-12-18', ventas: 1 }, { fetchFn });
    assert.deepEqual(r, { ok: false, error: 'sin-permiso', correo: 'fodexa@roal.iam.gserviceaccount.com' });
});

test('montos inválidos no se escriben', async () => {
    await assert.rejects(() => rc.llenar({ dia: '2026-12-18', ef: -5 }, { fetchFn: async () => ({}) }), /monto-invalido/);
});

test('filaRoalCaja agrupa cuentas y las filas leídas vuelven a la hoja', () => {
    const { filaRoalCaja, hojaDesdeFilasRoalCaja } = new Function(`
        const _CUENTAS_FIJAS = ['efectivo', 'bancolombia', 'nequi'];
        function _agruparOtro(o) { const r = {}; Object.entries(o || {}).forEach(([k, v]) => { if (k === 'split') return; const d = _CUENTAS_FIJAS.includes(k) ? k : 'otro'; r[d] = (r[d] || 0) + Number(v || 0); }); return r; }
        const getCategoriasGastos = () => [{ id: 'salarios', nombre: 'Salarios' }];
        const _normalizePaymentMethodId = (k) => k;
        const findPaymentMethodOrOtro = (k) => ({ bancolombia: { label: 'Bancolombia' }, efectivo: { label: 'Efectivo' } })[k] || null;
        const _tsMs = (v) => Number(v || 0);
        const conteoDiferencia = (e, c) => Math.round(Number(c) || 0) - Math.round(Number(e) || 0);
        ${bloque('resumen-cierre')}
        return { filaRoalCaja, hojaDesdeFilasRoalCaja };`)();
    const f = filaRoalCaja({ dia: '2026-12-18', ventas: 989500, entra: { efectivo: 589000, bancolombia: 400500 }, sale: { efectivo: 248000, bold: 1000 } });
    assert.deepEqual(f, { dia: '2026-12-18', ventas: 989500, ef: 589000, bc: 400500, nq: 0, sef: 248000, sbc: 0, snq: 0, otroE: 0, otroS: 1000,
        detalle: { pedidos: 0, cierres: 0, conteo: null, gastos: [] } });
    const d = filaRoalCaja({ dia: '2026-12-30', ventas: 580500, pedidos: 12, entra: {}, sale: {},
        cierres: [{ efectivoEsperado: 254000, efectivoContado: 250000, diferenciaEfectivo: -4000 }],
        gastos: [{ categoria: 'salarios', subcategoria: 'Sonia', paymentMethod: 'bancolombia', monto: 70000, origen: 'cuenta', registradoAt: Date.UTC(2026, 11, 31, 3, 24) },
                 { categoria: 'otros', subcategoria: 'Domicilios', proveedor: 'Domiciliario', paymentMethod: 'efectivo', monto: 154000, origen: 'caja' }] }).detalle;
    assert.deepEqual(d.conteo, { esperado: 254000, contado: 250000, diferencia: -4000 });
    assert.equal(d.pedidos, 12); assert.equal(d.cierres, 1);
    assert.deepEqual(d.gastos[0], { hora: '22:24', categoria: 'Salarios', detalle: 'Sonia', cuenta: 'Bancolombia', origen: 'Desde una cuenta', monto: 70000 });
    assert.deepEqual(d.gastos[1], { hora: '', categoria: 'Gasto', detalle: 'Domicilios · Domiciliario', cuenta: 'Efectivo', origen: 'Cajón (en el cierre)', monto: 154000 });
    const h = hojaDesdeFilasRoalCaja([['vie 18/12', 'E', '$ 989.500', '$ 589.000', '$ 400.500'], ['', 'S', '', '$ 248.000']]);
    assert.deepEqual(h, { ventas: 989500, entra: { efectivo: 589000, bancolombia: 400500, nequi: 0 }, sale: { efectivo: 248000, bancolombia: 0, nequi: 0 } });
});

test('la caja del día no paga más que el efectivo que entró hoy', () => {
    const { gastoExcedeEfectivoHoy, gastoOrigen } = new Function(`${bloque('origen-gasto')}\n return { gastoExcedeEfectivoHoy, gastoOrigen };`)();
    assert.equal(gastoExcedeEfectivoHoy(gastoOrigen(70000, 589000, 0)), false);
    assert.equal(gastoExcedeEfectivoHoy(gastoOrigen(70000, 50000, 300000)), true, 'hoy hay 50.000: no alcanza aunque haya guardado');
    assert.equal(gastoExcedeEfectivoHoy(gastoOrigen(10000, -5000, 300000)), true, 'hoy ya se gastó más de lo que entró');
});

test('el gasto de caja se bloquea si no alcanza y el cierre abre el resumen', () => {
    assert.match(js, /_sinEfectivoHoy = _origenes\.find\(\(x\) => gastoTipoPorMetodo\(x\.metodo\) === 'caja' && !_gastoEsDelGuardado\(x\.metodo\) && gastoExcedeEfectivoHoy\(x\.o\)\)/);
    assert.match(js, /_openResumenCierreModal\(closureId, closureDoc\)/);
    assert.match(js, /httpsCallable\('llenarRoalCaja'\)/);
    const idx = fs.readFileSync(path.join(__dirname, '../functions/index.js'), 'utf8');
    assert.match(idx, /exports\.llenarRoalCaja = onCall\([\s\S]{0,200}ensureAdminCaller/);
});
