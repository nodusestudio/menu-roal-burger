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
