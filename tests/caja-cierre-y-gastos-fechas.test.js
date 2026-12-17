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
