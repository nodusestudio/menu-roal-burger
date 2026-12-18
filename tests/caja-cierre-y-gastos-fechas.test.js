// Garantías de código de dos arreglos de Caja (17 dic 2026):
//  1) Informes → Gastos con fechas consulta registradoAt como número Y como fecha de Firestore.
//  2) El cierre no se guarda si entró un cobro o un gasto entre la vista previa y "Confirmar".
//   node --test tests/caja-cierre-y-gastos-fechas.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const cuerpo = (firma) => {
    const i = js.indexOf(firma);
    assert.ok(i > 0, `No se encontró ${firma}`);
    return js.slice(i, js.indexOf('\n}\n', i));
};

test('loadGastosCaja con rango consulta los dos tipos de fecha y los une', () => {
    const f = cuerpo('async function loadGastosCaja(');
    assert.match(f, /Timestamp/);
    assert.match(f, /T\.fromMillis\(desdeMs\)/);
    assert.match(f, /T\.fromMillis\(hastaMs\)/);
    assert.match(f, /new Map\(\)/, 'debe unir sin repetir');
});

test('la vista previa del cierre guarda su huella y el confirmar la revisa dos veces', () => {
    assert.match(js, /huella: _cierreHuella\(\)/);
    const i = js.indexOf("getElementById('cierreCajaConfirmBtn')?.addEventListener('click'");
    assert.ok(i > 0);
    const handler = js.slice(i, i + 6000);
    const veces = handler.split('_cierreRehacerSiCambio()').length - 1;
    assert.equal(veces, 2, 'al empezar y justo antes de guardar');
    assert.ok(handler.indexOf('_cierreRehacerSiCambio()', handler.indexOf("'Guardando...'")) <
        handler.indexOf('CIERRES_CAJA_COLLECTION'), 'la segunda revisión va antes de guardar el cierre');
});

test('el cierre y su huella usan el mismo filtro de pedidos', () => {
    assert.match(cuerpo('async function cerrarCaja('), /const paid = _cierrePedidosDeJornada\(\);/);
    assert.match(cuerpo('function _cierreHuella('), /_cierrePedidosDeJornada\(\)/);
});

test('el botón Hoja de cuadre cambia de hoja el 1 de enero de 2027', () => {
    const i = js.indexOf('const HOJA_CUADRE_PRUEBA_URL');
    const j = js.indexOf('(() => {', i);
    const { hojaCuadreUrl, HOJA_CUADRE_PRUEBA_URL: P, HOJA_CUADRE_2027_URL: N } =
        new Function(`${js.slice(i, j)}\n return { hojaCuadreUrl, HOJA_CUADRE_PRUEBA_URL, HOJA_CUADRE_2027_URL };`)();
    assert.equal(hojaCuadreUrl('2026-12-17'), P);
    assert.equal(hojaCuadreUrl('2026-12-31'), P);
    assert.equal(hojaCuadreUrl('2027-01-01'), N);
    assert.equal(hojaCuadreUrl('2027-06-10'), N);
});

test('Finanzas pide PIN: Cierres, Movimientos, Gastos y la vista Finanzas; no Caja de hoy ni Ventas', () => {
    const a = js.indexOf('// SYNC:finanzas-candado:inicio');
    const b = js.indexOf('// SYNC:finanzas-candado:fin');
    assert.ok(a > 0 && b > a);
    const { finanzasPideCandado: f } = new Function(`${js.slice(a, b)}\n return { finanzasPideCandado };`)();
    for (const t of ['historial', 'libro-contable', 'gastos']) assert.equal(f('informes', t), true, t);
    for (const t of ['caja-diaria', 'tickets']) assert.equal(f('informes', t), false, t);
    assert.equal(f('vista', 'finanzas'), true);
    assert.equal(f('vista', 'pedidos'), false);
    assert.equal(f('configuracion', 'gastos'), false);
});

test('pagar o borrar un gasto desde una cuenta pide el PIN de Finanzas', () => {
    assert.match(js, /docs\.some\(\(d\) => d\.tipo === 'externo'\) && !\(await finanzasDesbloquear\(/);
    assert.match(js, /_gDel\.tipo === 'externo' && !\(await finanzasDesbloquear\(/);
    assert.match(js, /finanzasPideCandado\(scope, target\) && !finanzasAbierto\(\)/);
    assert.match(js, /finanzasPideCandado\('vista', t\)/);
});

test('Resumen del mes: ventas, cuentas, gastos del cajón y desde cuenta, ajustes y neto por mes', () => {
    const a = js.indexOf('// SYNC:resumen-mes:inicio');
    const b = js.indexOf('// SYNC:resumen-mes:fin');
    assert.ok(a > 0 && b > a);
    const { resumenPorMes } = new Function(`${js.slice(a, b)}\n return { resumenPorMes };`)();
    const r = resumenPorMes({
        cierres: [
            { _dia: '2026-11-03', ingresosTotal: 500000, transactionCount: 20, voidedCount: 1, ingresosMethod: { efectivo: 200000, bancolombia: 300000 }, gastosTotal: 50000, grandTotal: 450000 },
            { _dia: '2026-11-04', ingresosTotal: 300000, transactionCount: 10, ingresosMethod: { efectivo: 100000, transferencia: 200000 }, gastosTotal: 0, grandTotal: 300000 },
            { _dia: '2026-12-01', ingresosTotal: 100000, transactionCount: 5, ingresosMethod: { nequi: 100000 }, gastosTotal: 10000, grandTotal: 90000 },
        ],
        externos: [{ _dia: '2026-11-10', monto: 120000 }],
        ajustes: [{ _dia: '2026-11-20', porMetodo: { efectivo: -5000 } }],
        normalizar: (k) => (k === 'transferencia' ? 'bancolombia' : k),
    });
    assert.equal(r.length, 2);
    assert.equal(r[0].mes, '2026-12');
    const nov = r[1];
    assert.equal(nov.dias, 2);
    assert.equal(nov.pedidos, 29);
    assert.equal(nov.ventas, 800000);
    assert.deepEqual(nov.porMetodo, { efectivo: 300000, bancolombia: 500000 });
    assert.equal(nov.gastosCaja, 50000);
    assert.equal(nov.gastosCuenta, 120000);
    assert.equal(nov.ajustes, -5000);
    assert.equal(nov.neto, 450000 + 300000 - 120000 - 5000);
});

test('Por día (Finanzas): entró y salió por cuenta salen del cierre y de los gastos desde cuenta de ese día', () => {
    const a = js.indexOf('// SYNC:hoja-dia:inicio');
    const b = js.indexOf('// SYNC:hoja-dia:fin');
    assert.ok(a > 0 && b > a);
    const { hojaDelDia } = new Function(`${js.slice(a, b)}\n return { hojaDelDia };`)();
    const h = hojaDelDia({
        dia: '2026-12-17',
        cierres: [
            { _dia: '2026-12-17', ingresosTotal: 912000, transactionCount: 35, voidedCount: 1,
                ingresosMethod: { efectivo: 384000, bancolombia: 473000, nequi: 55000, split: 0 },
                gastosMethod: { efectivo: 61000 }, gastosDetalle: [{ descripcion: 'Hielo', monto: 61000, paymentMethod: 'efectivo' }] },
            { _dia: '2026-12-16', ingresosTotal: 500000, ingresosMethod: { efectivo: 500000 } },
        ],
        externos: [
            { _dia: '2026-12-17', paymentMethod: 'bancolombia', monto: 584000, descripcion: 'Arriendo' },
            { _dia: '2026-12-15', paymentMethod: 'bancolombia', monto: 10000 },
        ],
    });
    assert.equal(h.ventas, 912000);
    assert.equal(h.pedidos, 34);
    assert.deepEqual(h.entra, { efectivo: 384000, bancolombia: 473000, nequi: 55000 });
    assert.deepEqual(h.sale, { efectivo: 61000, bancolombia: 584000 });
    assert.equal(h.totalEntra, 912000);
    assert.equal(h.totalSale, 645000);
    assert.deepEqual(h.gastos.map((g) => g.origen), ['caja', 'cuenta']);
    const vacio = hojaDelDia({ dia: '2026-12-18', cierres: [], externos: [] });
    assert.equal(vacio.totalEntra, 0);
    assert.equal(vacio.cierres.length, 0);
});

test('Finanzas: borrar o cambiar la cuenta de un gasto del cajón corrige el cierre con los mismos números', () => {
    const a = js.indexOf('// SYNC:gasto-cierre-editar:inicio');
    const b = js.indexOf('// SYNC:gasto-cierre-editar:fin');
    const ea = js.indexOf('function efectivoEsperado(');
    const cd = js.indexOf('function conteoDiferencia(');
    assert.ok(a > 0 && b > a && ea > 0 && cd > 0);
    const fuente = [js.slice(ea, js.indexOf('\n}\n', ea) + 2), js.slice(cd, js.indexOf('\n', cd)), js.slice(a, b)].join('\n');
    const { cierreConGastoCambiado } = new Function(`${fuente}\n return { cierreConGastoCambiado };`)();
    const cierre = {
        ingresosTotal: 900000, gastosTotal: 100000, grandTotal: 800000, fondoInicial: 50000,
        gastosMethod: { efectivo: 100000 },
        methodTotals: { efectivo: 300000, bancolombia: 500000 },
        gastosDetalle: [{ descripcion: 'Hielo', monto: 60000, paymentMethod: 'efectivo' }, { descripcion: 'Pan', monto: 40000, paymentMethod: 'efectivo' }],
        efectivoContado: 350000, efectivoEsperado: 350000, diferenciaEfectivo: 0,
    };
    const borrado = cierreConGastoCambiado(cierre, 0, 'borrar');
    assert.equal(borrado.gastosTotal, 40000);
    assert.equal(borrado.grandTotal, 860000);
    assert.deepEqual(borrado.gastosMethod, { efectivo: 40000 });
    assert.deepEqual(borrado.methodTotals, { efectivo: 360000, bancolombia: 500000 });
    assert.equal(borrado.gastosDetalle.length, 1);
    assert.equal(borrado.efectivoEsperado, 410000);
    assert.equal(borrado.diferenciaEfectivo, -60000);

    const movido = cierreConGastoCambiado(cierre, 1, 'cuenta', 'bancolombia');
    assert.equal(movido.gastosTotal, undefined, 'el total no cambia');
    assert.deepEqual(movido.gastosMethod, { efectivo: 60000, bancolombia: 40000 });
    assert.deepEqual(movido.methodTotals, { efectivo: 340000, bancolombia: 460000 });
    assert.equal(movido.gastosDetalle[1].paymentMethod, 'bancolombia');
    assert.equal(cierre.gastosDetalle[1].paymentMethod, 'efectivo', 'no toca el original');
    assert.throws(() => cierreConGastoCambiado(cierre, 5, 'borrar'));
});
