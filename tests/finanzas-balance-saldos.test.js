// Finanzas → Balance (18 dic 2026, pedido de Johan): el Total de la hoja tiene que ser lo que HAY en cada cuenta.
// La hoja lleva «Había» (saldo al empezar el periodo) y «Ajuste» (ajustes de saldo y traslados entre cuentas), así:
//   Total = Había + Entra − Sale + Ajuste = saldo al terminar el periodo (= «Hay» si termina hoy).
//   node --test tests/finanzas-balance-saldos.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const trozo = (nombre) => {
    const a = js.indexOf(`// SYNC:${nombre}:inicio`);
    const b = js.indexOf(`// SYNC:${nombre}:fin`);
    assert.ok(a > 0 && b > a, `Falta el bloque ${nombre}`);
    return js.slice(a, b);
};
const { hojaDelDia } = new Function(`${trozo('hoja-dia')}\n return { hojaDelDia };`)();
const { saldosDelPeriodo } = new Function(`${trozo('balance-saldos')}\n return { saldosDelPeriodo };`)();

const keys = ['efectivo', 'bancolombia', 'nequi'];
const ms = (d, h = 20) => Date.parse(`${d}T${String(h).padStart(2, '0')}:00:00-05:00`);

test('el Total del Balance (Había + Entra − Sale + Ajuste) es igual a «Hay», con el ajuste de saldos de hoy', async () => {
    const { calcularSaldosHistorial } = await import('../src/js/caja/saldos.js');
    const cierres = [
        // antes del periodo: deja 1.000.000 en efectivo y 500.000 en Bancolombia
        { _dia: '2026-11-30', closedAt: ms('2026-11-30', 22), grandTotal: 1500000, ingresosTotal: 1500000, gastosTotal: 0,
            methodTotals: { efectivo: 1000000, bancolombia: 500000 }, ingresosMethod: { efectivo: 1000000, bancolombia: 500000 } },
        // dentro del periodo
        { _dia: '2026-12-05', closedAt: ms('2026-12-05', 22), grandTotal: 700000, ingresosTotal: 800000, gastosTotal: 100000,
            methodTotals: { efectivo: 200000, bancolombia: 300000, nequi: 200000 }, ingresosMethod: { efectivo: 300000, bancolombia: 300000, nequi: 200000 }, gastosMethod: { efectivo: 100000 } },
    ];
    const gastos = [
        { tipo: 'externo', registradoAt: ms('2026-12-10'), paymentMethod: 'bancolombia', monto: 250000 },
        { tipo: 'traslado', registradoAt: ms('2026-12-11', 9), methodFrom: 'efectivo', methodTo: 'bancolombia', monto: 50000 },
        // el ajuste de saldos de hoy (como el «REAJUSTE INICIO ROAL 7.0» del 18 dic)
        { tipo: 'ajuste', registradoAt: ms('2026-12-18', 16), porMetodo: { efectivo: -1100000, bancolombia: -580000, nequi: -200000 } },
    ].map((g) => ({ ...g, _dia: new Date(g.registradoAt - 5 * 3600000).toISOString().slice(0, 10) }));

    const hay = calcularSaldosHistorial({ cierres, gastos, methodKeys: keys });
    const h = hojaDelDia({ dia: '2026-12-01', hasta: '2026-12-18', cierres, externos: gastos.filter((g) => g.tipo === 'externo') });
    const s = saldosDelPeriodo({ desde: '2026-12-01', hasta: '2026-12-18', cierres, gastos, entra: h.entra, sale: h.sale, methodKeys: keys, calcular: calcularSaldosHistorial });

    assert.deepEqual(s.habia, { efectivo: 1000000, bancolombia: 500000, nequi: 0 });
    assert.deepEqual(s.ajuste, { efectivo: -1150000, bancolombia: -530000, nequi: -200000 }); // ajuste + traslado
    keys.forEach((k) => {
        const total = (s.habia[k] || 0) + (h.entra[k] || 0) - (h.sale[k] || 0) + (s.ajuste[k] || 0);
        assert.equal(total, hay.porMetodo[k], `Total de ${k} = Hay`);
    });
});

test('un periodo que empieza después del ajuste no lo muestra como ajuste y su Había ya lo trae', async () => {
    const { calcularSaldosHistorial } = await import('../src/js/caja/saldos.js');
    const cierres = [{ _dia: '2026-12-19', closedAt: ms('2026-12-19', 22), grandTotal: 300000, ingresosTotal: 300000, gastosTotal: 0,
        methodTotals: { efectivo: 300000 }, ingresosMethod: { efectivo: 300000 } }];
    const gastos = [{ tipo: 'ajuste', registradoAt: ms('2026-12-18', 16), _dia: '2026-12-18', porMetodo: { efectivo: 102700, bancolombia: 19800 } }];
    const h = hojaDelDia({ dia: '2026-12-19', hasta: '2026-12-19', cierres, externos: [] });
    const s = saldosDelPeriodo({ desde: '2026-12-19', hasta: '2026-12-19', cierres, gastos, entra: h.entra, sale: h.sale, methodKeys: keys, calcular: calcularSaldosHistorial });
    assert.deepEqual(s.habia, { efectivo: 102700, bancolombia: 19800, nequi: 0 });
    assert.deepEqual(s.ajuste, { efectivo: 0, bancolombia: 0, nequi: 0 });
});

test('el Balance pinta Había, Ajuste y un Total que suma todo', () => {
    const f = js.slice(js.indexOf('function _hojaBalanceHtml('), js.indexOf('// SYNC:balance-saldos:inicio'));
    assert.match(f, /'Había'/);
    assert.match(f, /'Ajuste'/);
    assert.match(f, /habia\[k\] \|\| 0\) \+ \(entra\[k\] \|\| 0\) - \(sale\[k\] \|\| 0\) \+ \(ajuste\[k\] \|\| 0\)/);
    assert.match(js, /_hojaTablaHtml\(\{ \.\.\.h, gastosClick: h\.gastos\.length > 0, habia: saldosBal/);
});
