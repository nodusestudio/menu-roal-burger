// Cierre de mes (Finanzas › Cierre de mes, 2 ene 2027, pedido de Johan).
//   node --test tests/cierre-mes.test.js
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
const m = new Function(`${bloque('gastos-vista')}\n${bloque('cierre-mes')}\nreturn { cierreDelMes, cierreMesFilas, cierreMesHtml, cierreMesPendiente, PAGOS_FIJOS_DEFAULT };`)();

const cats = [
    { id: 'proveedor', nombre: 'Proveedor', icon: '🏭' }, { id: 'salarios', nombre: 'Salarios', icon: '👷' },
    { id: 'servicios', nombre: 'Servicios', icon: '🏠' }, { id: 'publicidad', nombre: 'Publicidad', icon: '📢' },
];
const gastos = [
    { categoria: 'salarios', subcategoria: 'Johan', monto: 1000000, _dia: '2026-12-15' },
    { categoria: 'salarios', subcategoria: 'johan', monto: 500000, _dia: '2026-12-30' },
    { categoria: 'salarios', subcategoria: 'Iliana', monto: 800000, _dia: '2026-12-15' },
    { categoria: 'proveedor', subcategoria: 'Carnes Julián', monto: 300000, _dia: '2026-12-03' },
    { categoria: 'proveedor', subcategoria: 'Carnes Julian', monto: 200000, _dia: '2026-12-10' },
    { categoria: 'proveedor', subcategoria: 'D1', monto: 100000, _dia: '2026-12-11' },
    { categoria: 'servicios', subcategoria: 'arriendo', monto: 880000, _dia: '2026-12-23' },
    { categoria: 'publicidad', subcategoria: 'Meta', monto: 20000, _dia: '2026-12-05' },
];

test('cierreDelMes: gastos por tipo, sueldos por persona, proveedores y utilidad', () => {
    const c = m.cierreDelMes({ mes: '2026-12', gastos, ventas: 6000000, pedidos: 100, dias: 25, cats, pagosFijos: m.PAGOS_FIJOS_DEFAULT, saldoFinal: 3000000 });
    assert.equal(c.totalGastos, 3800000);
    assert.equal(c.utilidad, 2200000);
    assert.deepEqual(c.sueldos.map((s) => [s.nombre, s.total, s.n]), [['Johan', 1500000, 2], ['Iliana', 800000, 1]]);
    assert.deepEqual(c.proveedores.map((s) => [s.nombre, s.total]), [['Carnes Julián', 500000], ['D1', 100000]]);
    assert.equal(c.porCategoria[0].id, 'salarios');
    assert.equal(c.sueldoDuenio, 1500000);
    const arriendo = c.fijos.find((p) => p.nombre === 'Arriendo');
    assert.equal(arriendo.pagado, true); assert.equal(arriendo.total, 880000);
    assert.equal(c.fijos.find((p) => p.nombre === 'Luz').pagado, false);
    // Reparto: quedó 3.000.000, se dejan 880.000 de pagos fijos → libre min(2.200.000, 2.120.000) = 2.120.000; 50 % / 50 %.
    assert.deepEqual([c.reparto.colchon, c.reparto.libre, c.reparto.guardar, c.reparto.paraTi, c.reparto.falta], [880000, 2120000, 1060000, 1060000, 0]);
});

test('reparto: si en las cuentas no alcanza para los pagos fijos, no se saca nada (como diciembre)', () => {
    const c = m.cierreDelMes({ mes: '2026-12', gastos, ventas: 5228734, cats, pagosFijos: m.PAGOS_FIJOS_DEFAULT, saldoFinal: 435560 });
    assert.equal(c.utilidad, 1428734);
    assert.deepEqual([c.reparto.libre, c.reparto.guardar, c.reparto.paraTi, c.reparto.falta], [0, 0, 0, 444440]);
    const perdida = m.cierreDelMes({ mes: '2026-12', gastos, ventas: 1000000, cats, pagosFijos: [], saldoFinal: 9000000 });
    assert.equal(perdida.reparto.libre, 0);
});

test('cierreMesFilas: gastos en negativo y secciones para Roal Caja', () => {
    const c = m.cierreDelMes({ mes: '2026-12', gastos, ventas: 6000000, cats, pagosFijos: m.PAGOS_FIJOS_DEFAULT, saldoFinal: 3000000, porCuentaFinal: { efectivo: 1000000, bancolombia: 2000000 } });
    const f = m.cierreMesFilas(c, { cerradoEl: '1 ene', cerradoPor: 'Johan', etiquetaCuenta: (k) => k.toUpperCase() });
    const buscar = (sec, con) => f.find((x) => x[0] === sec && x[1] === con);
    assert.equal(buscar('Resumen', 'Utilidad')[2], 2200000);
    assert.equal(buscar('Sueldos', 'Iliana')[2], -800000);
    assert.equal(buscar('Proveedores', 'D1')[2], -100000);
    assert.equal(buscar('Pagos fijos', 'Luz')[3], 'Pendiente');
    assert.equal(buscar('Quedó en las cuentas', 'BANCOLOMBIA')[2], 2000000);
    assert.equal(buscar('Cierre', 'Cerrado')[3], '1 ene · Johan');
});

test('cierreMesHtml arma la pantalla y cierreMesPendiente dice qué mes toca', () => {
    const c = m.cierreDelMes({ mes: '2026-12', gastos, ventas: 6000000, cats, pagosFijos: m.PAGOS_FIJOS_DEFAULT, saldoFinal: 3000000 });
    const html = m.cierreMesHtml({ c, mesNombre: 'Diciembre de 2026' });
    assert.match(html, /data-cm-cerrar/);
    assert.match(html, /Carnes Julián/);
    assert.match(m.cierreMesHtml({ c, estado: { el: '1 ene', por: 'Johan' } }), /data-cm-enviar/);
    assert.equal(m.cierreMesPendiente({ hoy: '2027-01-01', cerrados: [], mesesConMovimiento: ['2026-12'] }), '2026-12');
    assert.equal(m.cierreMesPendiente({ hoy: '2027-01-02', cerrados: ['2026-12'], mesesConMovimiento: ['2026-12'] }), null);
    assert.equal(m.cierreMesPendiente({ hoy: '2027-02-01', cerrados: [], mesesConMovimiento: ['2026-12'] }), null);
});

test('llenarCierreMes crea la pestaña y reemplaza solo las filas de ese mes', async () => {
    const llamadas = [];
    let escrito = null;
    const fetchFn = async (url, opts = {}) => {
        llamadas.push(url);
        const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => '' });
        if (url.includes('metadata')) return ok({ access_token: 't' });
        if (url.includes('?fields=')) return ok({ sheets: [{ properties: { title: 'Enero' } }] });
        if (url.endsWith(':batchUpdate') && !url.includes('/values')) return ok({});
        if (url.includes(':clear')) return ok({});
        if (url.includes('values:batchUpdate')) { escrito = JSON.parse(opts.body); return ok({}); }
        return ok({ values: [['2026-11', 'Resumen', 'Ventas', 1, ''], ['2026-12', 'Resumen', 'Ventas', 2, '']] });
    };
    const r = await rc.llenarCierreMes({ mes: '2026-12', filas: [['Resumen', 'Ventas', 19167000, ''], ['Sueldos', 'Iliana', -2059264, '2 pagos']] }, { fetchFn });
    assert.equal(r.ok, true);
    assert.equal(r.hojaId, rc.HOJA_PRUEBA);
    const datos = escrito.data[1].values;
    assert.deepEqual(datos.map((f) => f[0]), ['2026-11', '2026-12', '2026-12']);
    assert.equal(datos[2][3], -2059264);
    assert.throws(() => rc.limpiarCierreMes({ mes: '2026-13', filas: [['a', 'b', 1]] }));
    assert.equal(rc.mesAnterior('2027-01-01'), '2026-12');
});
