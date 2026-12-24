// Domicilios programados: avisos desde 30 min antes de la entrega y minutos reales (pedido de Johan, 19 dic 2026).
//   node --test tests/entrega-programada-avisos.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const a = js.indexOf('const DELIVERY_PENDING_COURIER_MS');
const b = js.indexOf('// ── Feedback pendiente');
assert.ok(a > 0 && b > a);
const codigo = js.slice(a, b);

// 19 dic 2026 18:30 en Colombia = 23:30 UTC.
const ENTREGA = Date.UTC(2026, 11, 19, 23, 30);
const MIN = 60000;

function correr(order, ahora) {
    const avisos = [];
    const ctx = {
        Date: class extends Date { constructor(...x) { super(...(x.length ? x : [ahora])); } static now() { return ahora; } },
        Intl, Math, Number, String, Object, Set,
        ordersState: [order],
        isOrderClosed: () => false,
        getOrderDisplayCustomerName: (o) => o.customerName,
        _tsMs: (v) => Number(v) || 0,
        showNotice: (msg) => avisos.push(msg),
    };
    vm.createContext(ctx);
    vm.runInContext(codigo + '\n_checkDeliveryAlerts();', ctx);
    return avisos;
}

const programado = (extra = {}) => ({
    id: 'x', orderType: 'domicilio', customerName: 'Luisa', createdAt: ENTREGA - 4 * 60 * MIN,
    isScheduled: true, scheduledDate: '2026-12-19', scheduledTime: '18:30', ...extra,
});

test('programado: nada de avisos horas antes de la entrega', () => {
    assert.deepEqual(correr(programado(), ENTREGA - 2 * 60 * MIN), []);
    assert.deepEqual(correr(programado(), ENTREGA - 31 * MIN), []);
});

test('programado: a los 30 min antes avisa que es hora de pedir el domiciliario', () => {
    const av = correr(programado(), ENTREGA - 30 * MIN);
    assert.equal(av.length, 1);
    assert.match(av[0], /Es hora de pedir el domiciliario para Luisa \(entrega a las 6:30 pm\)/);
});

test('programado: si no lo piden, dice los minutos reales', () => {
    const av = correr(programado(), ENTREGA - 30 * MIN + 43 * MIN);
    assert.ok(av.some((m) => /Luisa: lleva 43 minutos sin pedir domiciliario/.test(m)), av.join(' | '));
    assert.ok(av.some((m) => /lleva 43 minutos sin entregar/.test(m)), av.join(' | '));
});

test('normal: minutos reales en vez de "más de 20 minutos"', () => {
    const o = { id: 'y', orderType: 'domicilio', customerName: 'Ana', createdAt: ENTREGA };
    const av = correr(o, ENTREGA + 43 * MIN);
    assert.ok(av.some((m) => /Ana: lleva 43 minutos sin pedir domiciliario/.test(m)));
    assert.ok(!av.some((m) => /más de/.test(m)));
});

test('confirmación, ticket y mensaje al domiciliario', () => {
    assert.match(js, /Tu entrega está programada para las \$\{_horaProg\} aprox\./);
    assert.match(js, /ENTREGA PROGRAMADA<\/div>/);
    assert.match(js, /wl\('ENTREGA PROGRAMADA'\)/);
    assert.match(js, /PAGO: CONTRAENTREGA POR TRANSFERENCIA/);
    assert.match(js, /paymentMethod: isContraentrega \? 'efectivo' : method/);
});
