// Pruebas puras de functions/wrapped.js ("Tu 2026 en ROAL"): datos de las 7 tarjetas por cliente.
//   node --test tests/wrapped.test.js
const path = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const w = require(path.join(__dirname, '..', 'functions', 'wrapped.js'));

const AHORA = new Date('2026-12-04T12:00:00-05:00').getTime();
const f = (iso) => new Date(iso).getTime();
const pepito = { productName: 'Pepito Urbano', categoryName: 'Pepitos', quantity: 1 };
const burger = { productName: 'Burger Caracas', categoryName: 'Burgers', quantity: 1 };
const coca = { productName: 'Coca-Cola', categoryName: 'Bebidas', quantity: 1 };
const ped = (id, tel, iso, items) => ({ id, customerPhoneDigits: tel, customerName: 'Camila', createdAt: f(iso), subtotal: 28000, items });
const CAT = [{ name: 'Pepito Urbano', category: 'Pepitos' }, { name: 'Burger Caracas', category: 'Burgers' }, { name: 'Pepito Mix', category: 'Pepitos' }, { name: 'Coca-Cola', category: 'Bebidas' }];

test('cuenta pedidos del año, favorito, día y amistad desde el primer pedido (aunque sea de 2025)', () => {
    const peds = [
        ped('a', '3001112233', '2025-12-01T20:00:00-05:00', [burger]),
        ped('b', '3001112233', '2026-03-12T21:00:00-05:00', [pepito, coca]),
        ped('c', '3001112233', '2026-03-20T21:00:00-05:00', [pepito]), // viernes
        ped('d', '3001112233', '2026-03-27T21:00:00-05:00', [pepito]), // viernes
        ped('e', '3001112233', '2026-04-03T21:00:00-05:00', [burger]) // viernes
    ];
    const r = w.calcularWrapped(peds, { ahora: AHORA, catalogo: CAT }).get('3001112233');
    assert.equal(r.pedidos, 4); // el de 2025 no cuenta
    assert.equal(r.favorito.nombre, 'Pepito Urbano');
    assert.equal(r.favorito.veces, 3);
    assert.equal(r.dia.nombre, 'VIERNES');
    assert.equal(r.primerPedido.texto, '1 DICIEMBRE'); // primer pedido de toda la historia
    assert.equal(r.diasAmistad, 367);
    assert.equal(r.total, 3); // la bebida no es plato
    assert.equal(r.probados, 2);
    assert.deepEqual(r.arquetipo, { titulo: 'PEPITERO', sub: 'FIEL' });
});

test('con 1 pedido en el año hay Wrapped de una sola tarjeta (pedidos = 1)', () => {
    const r = w.calcularWrapped([ped('a', '3002223344', '2026-05-01T20:00:00-05:00', [burger])], { ahora: AHORA, catalogo: CAT });
    assert.equal(r.size, 1);
    assert.equal([...r.values()][0].pedidos, 1);
    assert.equal(w.calcularWrapped([], { ahora: AHORA, catalogo: CAT }).size, 0); // sin pedidos: nada
});

test('top %: el que más pide queda en el primer lugar; empates comparten', () => {
    const peds = [];
    for (let i = 0; i < 5; i++) peds.push(ped(`x${i}`, '3003333333', `2026-0${i + 1}-10T20:00:00-05:00`, [burger]));
    for (let i = 0; i < 3; i++) peds.push(ped(`y${i}`, '3004444444', `2026-0${i + 1}-11T20:00:00-05:00`, [burger]));
    for (let i = 0; i < 3; i++) peds.push(ped(`z${i}`, '3005555555', `2026-0${i + 1}-12T20:00:00-05:00`, [burger]));
    for (let i = 0; i < 2; i++) peds.push(ped(`w${i}`, '3006666666', `2026-0${i + 1}-13T20:00:00-05:00`, [burger]));
    const r = w.calcularWrapped(peds, { ahora: AHORA, catalogo: CAT });
    assert.equal(r.get('3003333333').topPct, 25); // 1 de 4
    assert.equal(r.get('3004444444').topPct, 50); // empatados en el 2.º lugar
    assert.equal(r.get('3005555555').topPct, 50);
    assert.equal(r.get('3006666666').topPct, 100);
});

test('solo bebidas y combos: sin favorito (se omite la tarjeta) y sin romper', () => {
    const peds = [ped('a', '3007778888', '2026-02-01T20:00:00-05:00', [coca]), ped('b', '3007778888', '2026-02-08T20:00:00-05:00', [coca])];
    const r = w.calcularWrapped(peds, { ahora: AHORA, catalogo: CAT }).get('3007778888');
    assert.equal(r.favorito, null);
    assert.equal(r.probados, 0);
});

test('anulados no cuentan; pedido repetido por id cuenta una vez', () => {
    const peds = [
        ped('a', '3009990000', '2026-02-01T20:00:00-05:00', [burger]),
        ped('a', '3009990000', '2026-02-01T20:00:00-05:00', [burger]),
        { ...ped('b', '3009990000', '2026-02-08T20:00:00-05:00', [burger]), anulado: true }
    ];
    assert.equal(w.calcularWrapped(peds, { ahora: AHORA, catalogo: CAT }).get('3009990000').pedidos, 1); // anulado y repetido no cuentan: queda 1 pedido válido
});

test('día de la semana en hora Bogotá (a las 11 pm sigue siendo el mismo día)', () => {
    assert.equal(w.diaSemanaBogota(f('2026-03-20T23:30:00-05:00')), 5); // viernes
    assert.equal(w.fechaTexto(f('2026-03-12T21:00:00-05:00')), '12 MARZO');
});

test('arquetipo: explorador si probó 60 % o más del menú', () => {
    assert.deepEqual(w.arquetipo({ nombre: 'Pepito Urbano' }, 6, 10), { titulo: 'EXPLORADOR', sub: 'DEL MENÚ' });
    assert.deepEqual(w.arquetipo({ nombre: 'Perro Especial' }, 2, 22), { titulo: 'PERRERO', sub: 'DE CORAZÓN' });
    assert.deepEqual(w.arquetipo(null, 0, 22), { titulo: 'FIEL', sub: 'A ROAL' });
});
