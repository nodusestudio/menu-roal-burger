// Cuponera › 📢 Avisos y pausa de Reactivar (bloque SYNC:avisos-cuponera de src/js/admin.js).
//   node --test tests/avisos-cuponera.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const js = fs.readFileSync(path.join(__dirname, '../src/js/admin.js'), 'utf8');
const a = js.indexOf('// SYNC:avisos-cuponera:inicio'), b = js.indexOf('// SYNC:avisos-cuponera:fin');
assert.ok(a > 0 && b > a);

// Lo mínimo que el bloque usa del resto del panel.
const entorno = (hoy, pedidos = [], fichas = []) => new Function('HOY', 'PEDIDOS', 'FICHAS', `
    const _diaBogota = (ms) => new Date(ms == null ? Date.parse(HOY + 'T17:00:00Z') : ms).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
    const _sqPhoneKey = (v) => { let d = String(v || '').replace(/\\D/g, ''); if (d.length === 12 && d.startsWith('57')) d = d.slice(2); return d.length >= 7 ? d : ''; };
    const _orderTs = (o) => Number(o.createdAt) || null;
    const orderHasCuponeraForFeedback = (o) => (o.items || []).some((i) => String(i.productId || '').startsWith('cuponera-') || (i.orderOptions && i.orderOptions.cuponeraBono));
    const escapeHtml = (s) => String(s);
    const _fidKpi = (c, v, l) => v + ' ' + l;
    const _metricsOrdersState = []; const _fbArchOrders = PEDIDOS; const ordersState = []; const clientsState = FICHAS;
    ${js.slice(a, b)}
    return { _avisosCupTandaHoy, marcar: (o) => { _avisosCupEnviados = o; }, _avisosLlenar, _avisosPrimerNombre, _avisosCupClientes, _reactPausada, set: (v) => { _reactPausaHasta = v; }, AVISOS_CUP_MSG_TODOS, AVISOS_CUP_MSG_RECLAMO, _avisosCupHtml };
`)(hoy, pedidos, fichas);

test('el mensaje sale con el primer nombre; sin nombre queda «¡Hola!» y «Hola.»', () => {
    const m = entorno('2026-12-12');
    assert.match(m._avisosLlenar(m.AVISOS_CUP_MSG_TODOS, 'Ana'), /^¡Hola, Ana! 🍟 Te saluda Johan/);
    assert.match(m._avisosLlenar(m.AVISOS_CUP_MSG_TODOS, ''), /^¡Hola! 🍟 Te saluda Johan/);
    assert.match(m._avisosLlenar(m.AVISOS_CUP_MSG_RECLAMO, ''), /^Hola\. Entendemos\./);
    assert.ok(!m._avisosLlenar(m.AVISOS_CUP_MSG_TODOS, 'Ana').includes('[nombre]'));
    assert.equal(m._avisosPrimerNombre('MARÍA josé Pérez'), 'María');
    assert.equal(m._avisosPrimerNombre('Cliente'), '');
    assert.equal(m._avisosPrimerNombre(''), '');
});

test('el mensaje aprobado: extensión al 20, miércoles 23 y 30 abiertos, cierres 24, 25, 31 y 1', () => {
    const t = entorno('2026-12-12').AVISOS_CUP_MSG_TODOS;
    ['DOBLE PORCIÓN de papas', 'de 75 g a 150 g', 'iba hasta el 15 de diciembre', 'domingo 20 de diciembre', 'de 4:00 p. m. a 10:00 p. m.', 'miércoles 23 y 30 de diciembre', 'Jueves 24 y viernes 25 de diciembre', 'Jueves 31 de diciembre y viernes 1 de enero', 'Tus bonos siguen válidos']
        .forEach((x) => assert.ok(t.includes(x), x));
});

test('lista: un cliente por teléfono, solo pedidos con bono de cuponera, sin anulados; nombre del último pedido o de la ficha', () => {
    const cup = [{ productId: 'cuponera-a' }];
    const m = entorno('2026-12-12', [
        { id: '1', customerPhone: '3001112233', customerName: 'ana viejo', createdAt: 1, items: cup },
        { id: '2', customerPhone: '573001112233', customerName: 'Ana Ruiz', createdAt: 5, items: [{ productId: 'x', orderOptions: { cuponeraBono: 'b' } }] },
        { id: '3', customerPhone: '3109998877', customerName: '', createdAt: 9, items: cup },
        { id: '4', customerPhone: '3205556677', customerName: 'Sin cupón', createdAt: 3, items: [{ productId: 'burger' }] },
        { id: '5', customerPhone: '3154443322', customerName: 'Anulado', createdAt: 4, items: cup, anulado: true },
        { id: '6', customerPhone: '', customerName: 'Sin tel', createdAt: 4, items: cup }
    ], [{ customerPhone: '3109998877', customerName: 'Pedro Gómez' }]);
    const l = m._avisosCupClientes();
    assert.deepEqual(l.map((c) => [c.k, c.nombre, c.usos]), [['3001112233', 'Ana', 2], ['3109998877', 'Pedro', 1]]);
});

test('pausa de Reactivar: por defecto hasta el 20 de diciembre; «» la quita', () => {
    assert.equal(entorno('2026-12-12')._reactPausada(), true);
    assert.equal(entorno('2026-12-20')._reactPausada(), true);
    assert.equal(entorno('2026-12-21')._reactPausada(), false);
    const m = entorno('2026-12-12'); m.set(''); assert.equal(m._reactPausada(), false);
});

test('Pendientes de hoy: la tanda llega a 15 contando los ya copiados hoy', () => {
    const ped = Array.from({ length: 20 }, (_, i) => ({ id: 'p' + i, customerPhone: String(3000000000 + i), customerName: 'C' + i, createdAt: 100 - i, items: [{ productId: 'cuponera-b' }] }));
    const m = entorno('2026-12-12', ped);
    assert.equal(m._avisosCupTandaHoy().tanda.length, 15);
    const hoy = Date.parse('2026-12-12T16:00:00Z'), ayer = Date.parse('2026-12-11T16:00:00Z');
    m.marcar({ 3000000000: hoy, 3000000001: hoy, 3000000002: ayer });
    const t = m._avisosCupTandaHoy();
    assert.equal(t.tanda.length, 13);
    assert.equal(t.copiadosHoy.length, 2);
    assert.equal(t.faltan, 17);
    assert.ok(!t.tanda.some((c) => c.k === '3000000002'));
});

test('tanda del día: reparte lo que falta hasta el 15 de diciembre (mín. 15, máx. 25)', () => {
    const ped = Array.from({ length: 82 }, (_, i) => ({ id: 'p' + i, customerPhone: String(3100000000 + i), customerName: 'C' + i, createdAt: 1000 - i, items: [{ productId: 'cuponera-a' }] }));
    assert.equal(entorno('2026-12-12', ped)._avisosCupTandaHoy().tam, 21);
    assert.equal(entorno('2026-12-14', ped)._avisosCupTandaHoy().tam, 25);
    assert.equal(entorno('2026-12-12', ped.slice(0, 30))._avisosCupTandaHoy().tam, 15);
});

test('quien usa la cuponera por primera vez desde el 13 de diciembre no entra al aviso; uno viejo que vuelve sí', () => {
    const cup = [{ productId: 'cuponera-a' }];
    const d13 = Date.parse('2026-12-13T15:00:00Z');
    const m = entorno('2026-12-13', [
        { id: '1', customerPhone: '3001110000', customerName: 'Nuevo', createdAt: d13, items: cup },
        { id: '2', customerPhone: '3002220000', customerName: 'Viejo', createdAt: Date.parse('2026-12-01T15:00:00Z'), items: cup },
        { id: '3', customerPhone: '3002220000', customerName: 'Viejo', createdAt: d13, items: cup },
        { id: '4', customerPhone: '3003330000', customerName: 'Antiguo', createdAt: Date.parse('2026-11-25T15:00:00Z'), items: cup }
    ]);
    assert.deepEqual(m._avisosCupClientes().map((c) => c.nombre), ['Antiguo', 'Viejo']);
});
