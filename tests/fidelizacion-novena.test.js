// Fidelización de NOVENAS y mensaje programado (bloque SYNC:fb-novena de src/js/admin.js).
//   node --test tests/fidelizacion-novena.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const a = js.indexOf('// SYNC:fb-novena:inicio'), b = js.indexOf('// SYNC:fb-novena:fin');
assert.ok(a > 0 && b > a);
const m = new Function(`${js.slice(a, b)}; return { orderEsNovena, buildNovenaMessage, feedbackCuandoToca, _fbDiaSiguiente };`)();

const novena = { items: [{ productId: 'perro-novena-x10-1797634377311', productName: 'Perro Novena x10' }] };
const normal = { items: [{ productId: 'burger-normal', productName: 'Burger Normal' }] };

test('reconoce los combos de novena por id, nombre o categoría', () => {
    assert.equal(m.orderEsNovena(novena), true);
    assert.equal(m.orderEsNovena({ items: [{ productId: 'x', productName: 'Burger Novenas x20' }] }), true);
    assert.equal(m.orderEsNovena({ items: [{ productId: 'x', productName: 'Combo', categoryName: 'COMBO NOVENA' }] }), true);
    assert.equal(m.orderEsNovena(normal), false);
    assert.equal(m.orderEsNovena({}), false);
});

test('el mensaje aprobado lleva el primer nombre y las 5 preguntas, sin link de encuesta', () => {
    const t = m.buildNovenaMessage('MARÍA josé Pérez');
    assert.match(t, /^¡Hola María! 🎄🍔\n/);
    ['¿Llegó a tiempo para tu novena?', '(1 a 5 ⭐)', '¿Alcanzó para todos tus invitados? (Sí / Faltó / Sobró)', '¿Llegó bien empacado y caliente?', '¿Nos volverías a pedir para otra novena o reunión?', 'www.roalburger.com']
        .forEach((x) => assert.ok(t.includes(x), x));
    assert.ok(!t.includes('?orderId='));
    assert.match(m.buildNovenaMessage(''), /^¡Hola! 🎄🍔/);
    assert.match(m.buildNovenaMessage('Cliente'), /^¡Hola! 🎄🍔/);
});

test('cuándo toca: mismo día, novena también al día siguiente, programado gana', () => {
    assert.equal(m._fbDiaSiguiente('2026-12-31'), '2027-01-01');
    assert.equal(m.feedbackCuandoToca(normal, '2026-12-19', '2026-12-19').toca, 'hoy');
    assert.equal(m.feedbackCuandoToca(normal, '2026-12-18', '2026-12-19').toca, 'pasado');
    // Novena del viernes 18: sale el sábado 19 (listo de una vez) y no el domingo.
    assert.deepEqual(m.feedbackCuandoToca(novena, '2026-12-18', '2026-12-19'), { toca: 'hoy', extra: true, prog: '' });
    assert.equal(m.feedbackCuandoToca(novena, '2026-12-18', '2026-12-20').toca, 'pasado');
    // Novena ya enviada el viernes: no vuelve a salir el sábado; enviada el sábado sí se sigue viendo ese día.
    assert.equal(m.feedbackCuandoToca(novena, '2026-12-18', '2026-12-19', '2026-12-18').toca, 'pasado');
    assert.equal(m.feedbackCuandoToca(novena, '2026-12-18', '2026-12-19', '2026-12-19').toca, 'hoy');
    // Programado: antes del día no sale, ese día sí, después ya no.
    const prog = { ...normal, feedbackProgramadoDia: '2026-12-21' };
    assert.equal(m.feedbackCuandoToca(prog, '2026-12-19', '2026-12-19').toca, 'futuro');
    assert.deepEqual(m.feedbackCuandoToca(prog, '2026-12-19', '2026-12-21'), { toca: 'hoy', extra: true, prog: '2026-12-21' });
    assert.equal(m.feedbackCuandoToca(prog, '2026-12-19', '2026-12-22').toca, 'pasado');
});
