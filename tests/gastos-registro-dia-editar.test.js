// Registro de gastos (26 dic 2026, Johan): «¿Qué día fue?», cajero solo con el cajón, «Guardar y otro» y editar un gasto completo.
//   node --test tests/gastos-registro-dia-editar.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../admin.html'), 'utf8');

function funcion(nombre) {
    const a = js.indexOf(`function ${nombre}(`);
    assert.ok(a >= 0, `falta ${nombre}`);
    const b = js.indexOf('\n}\n', a);
    return js.slice(a, b + 2);
}

test('un gasto de una cuenta queda en el día elegido; lo del cajón siempre en el día en que se registró', () => {
    const _tsMs = (v) => Number(v) || 0;
    const _diaBogota = (ms) => new Date(Number(ms) - 5 * 3600 * 1000).toISOString().slice(0, 10);
    const _gastoDiaKey = new Function('_tsMs', '_diaBogota', `${funcion('_gastoDiaKey')}\n return _gastoDiaKey;`)(_tsMs, _diaBogota);
    const registrado = Date.parse('2026-12-23T21:20:00Z'); // 4:20 p. m. del 23 en Bogotá
    assert.equal(_gastoDiaKey({ tipo: 'externo', fechaDia: '2026-12-01', registradoAt: registrado }), '2026-12-01');
    assert.equal(_gastoDiaKey({ tipo: 'externo', registradoAt: registrado }), '2026-12-23', 'sin día elegido: el día en que se registró');
    assert.equal(_gastoDiaKey({ tipo: 'caja', fechaDia: '2026-12-01', registradoAt: registrado }), '2026-12-23', 'lo del cajón no cambia de día');
    assert.equal(_gastoDiaKey({ tipo: 'externo', fechaDia: 'basura', registradoAt: registrado }), '2026-12-23');
});

test('Por día, Balance, Por mes y Roal Caja agrupan los gastos de cuentas con el día elegido', () => {
    assert.ok(!js.includes('_gastosExternosState.map((g) => ({ ...g, _dia: _diaBogota(_tsMs(g.registradoAt)) }))'));
    assert.ok((js.match(/_gastosExternosState\.map\(\(g\) => \(\{ \.\.\.g, _dia: _gastoDiaKey\(g\) \}\)\)/g) || []).length >= 9);
    assert.match(js, /if \(d\.tipo === 'externo'\) d\.fechaDia = _diaGasto;/);
    assert.match(js, /_sincronizarRoalCajaDia\(_diaGasto\)/);
});

test('editar un gasto del cajón corrige el cierre: monto, cuenta y en qué, con los totales cuadrados', () => {
    const a = js.indexOf('// SYNC:gasto-cierre-editar:inicio');
    const b = js.indexOf('// SYNC:gasto-cierre-editar:fin');
    const ea = js.indexOf('function efectivoEsperado(');
    const cd = js.indexOf('function conteoDiferencia(');
    const fuente = [js.slice(ea, js.indexOf('\n}\n', ea) + 2), js.slice(cd, js.indexOf('\n', cd)), js.slice(a, b)].join('\n');
    const { cierreConGastoCambiado } = new Function(`${fuente}\n return { cierreConGastoCambiado };`)();
    const cierre = {
        ingresosTotal: 900000, gastosTotal: 100000, grandTotal: 800000, fondoInicial: 50000,
        gastosMethod: { efectivo: 100000 },
        methodTotals: { efectivo: 300000, bancolombia: 500000 },
        gastosDetalle: [{ categoria: 'proveedor', descripcion: 'Hielo', monto: 60000, paymentMethod: 'efectivo' }, { categoria: 'otros', descripcion: 'Pan', monto: 40000, paymentMethod: 'efectivo' }],
    };
    // Mismo método, otro monto y otra categoría
    const e1 = cierreConGastoCambiado(cierre, 1, 'editar', { monto: 50000, paymentMethod: 'efectivo', categoria: 'proveedor', subcategoria: 'Panadería', descripcion: 'Pan grande' });
    assert.equal(e1.gastosTotal, 110000);
    assert.equal(e1.grandTotal, 790000);
    assert.deepEqual(e1.gastosMethod, { efectivo: 110000 });
    assert.deepEqual(e1.methodTotals, { efectivo: 290000, bancolombia: 500000 });
    assert.deepEqual([e1.gastosDetalle[1].monto, e1.gastosDetalle[1].categoria, e1.gastosDetalle[1].subcategoria, e1.gastosDetalle[1].descripcion], [50000, 'proveedor', 'Panadería', 'Pan grande']);
    // Otro método y mismo monto: el total no cambia
    const e2 = cierreConGastoCambiado(cierre, 0, 'editar', { monto: 60000, paymentMethod: 'bancolombia' });
    assert.equal(e2.gastosTotal, undefined);
    assert.deepEqual(e2.gastosMethod, { efectivo: 40000, bancolombia: 60000 });
    assert.deepEqual(e2.methodTotals, { efectivo: 360000, bancolombia: 440000 });
    assert.equal(e2.gastosDetalle[0].descripcion, 'Hielo', 'lo que no se cambia se conserva');
    assert.equal(cierre.gastosDetalle[1].monto, 40000, 'no toca el original');
    assert.throws(() => cierreConGastoCambiado(cierre, 0, 'editar', { monto: 0 }));
});

test('la ventana de gasto: en qué, cuánto, de dónde, qué día; Guardar y otro; ticket opcional; borrar al editar', () => {
    const i = (t) => html.indexOf(`<p class="gasto-paso">${t}</p>`);
    assert.ok(i('1. ¿En qué fue?') > 0 && i('1. ¿En qué fue?') < i('2. ¿Cuánto?') && i('2. ¿Cuánto?') < i('3. ¿De dónde salió la plata?') && i('3. ¿De dónde salió la plata?') < i('4. ¿Qué día fue?'));
    for (const id of ['gastoFechaGrid', 'gastoFechaInput', 'gastoGuardarOtroBtn', 'gastoTicketChk', 'gastoBorrarBtn', 'gastoCargadosLado', 'gastoCargadosAbajo', 'gastoEditInfo']) {
        assert.ok(html.includes(`id="${id}"`), `falta #${id}`);
    }
    assert.match(js, /document\.getElementById\('gastoTicketChk'\)\?\.checked/, 'el ticket sale solo si está marcado');
    assert.match(js, /_gastoCuentasAbiertas = finanzasAbierto\(\);/, 'en Caja el cajero ve solo el cajón; en Finanzas, todo');
    assert.match(js, /data-gasto-abrir-cuentas/);
    assert.match(js, /data-gd-editar/);
});

test('en el celular la ventana ocupa la pantalla; el computador mantiene su ventana', () => {
    assert.match(html, /@media \(max-width: 600px\) \{\s*#gastoModal \{ padding: 0; align-items: stretch; \}/);
    assert.match(html, /#gastoModal \.dpm-card \{ max-width: 620px; \}/);
});
