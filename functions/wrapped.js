'use strict';

// "Tu 2026 en ROAL" (Wrapped) · MOTOR DE CÁLCULO (diseño aprobado 2026-12-04; ver memoria project_wrapped_2026_diseno).
// Funciones PURAS (no tocan Firestore): reciben los pedidos y devuelven, por cliente, los datos de sus 7 tarjetas.
// Reglas del dueño: SIN dinero, SIN puntos, SIN regalo; el día de la semana va sin hora; "probaste X de Y" sin nombrar los que faltan.
// Reutiliza agruparClientes de Reactivar, así el favorito sigue la misma regla (sin bebidas, extras ni combos simples).

const { agruparClientes } = require('./reactivarCola');

const DIA_MS = 86400000;
const ms = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : (t instanceof Date ? t.getTime() : Number(t) || 0));
const DIAS = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
const MIN_PEDIDOS = 1; // 1 pedido = resumen de una sola tarjeta; 2 o más = las 7 tarjetas (decide la página)

// Día de la semana en Bogotá (UTC-5, sin horario de verano).
const diaSemanaBogota = (t) => new Date(t - 5 * 3600000).getUTCDay();
const fechaTexto = (t) => {
    const d = new Date(t - 5 * 3600000);
    const mes = d.toLocaleDateString('es-CO', { month: 'long', timeZone: 'UTC' }).toUpperCase();
    return `${d.getUTCDate()} ${mes}`;
};
// Quita variantes del nombre ("Burger Normal - Mediana | 2 carne" → "Burger Normal"; espacios dobles) para que cuente como un solo producto.
const baseNombre = (n) => String(n || '').split(/\s+[-–|]\s+|\s*\|\s*/)[0].replace(/\s+/g, ' ').trim();
const moda = (a) => { const c = new Map(); a.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); let m = null; c.forEach((n, x) => { if (!m || n > m.n) m = { x, n }; }); return m ? m.x : null; };

// ¿Este producto del catálogo cuenta como "plato" para "probaste X de Y"? Misma regla del favorito (se prueba con un pedido falso).
function esPlato(nombre, categoria) {
    const g = agruparClientes([{ id: 'x', customerPhoneDigits: '0000000000', createdAt: 1, items: [{ productName: nombre, categoryName: categoria || '', quantity: 1 }] }]).get('0000000000');
    return !!(g && g.prod.has(String(nombre).trim()));
}
const platosDelCatalogo = (catalogo) => new Set((catalogo || []).filter((p) => p && p.name && esPlato(p.name, p.category)).map((p) => baseNombre(p.name)));

// Perfil de 2 palabras ("PEPITERO" + "FIEL") a partir del favorito y de cuánto del menú probó.
function arquetipo(fav, probados, total) {
    const n = fav ? String(fav.nombre) : '';
    if (total >= 8 && probados / total >= 0.6) return { titulo: 'EXPLORADOR', sub: 'DEL MENÚ' };
    if (/pepito/i.test(n)) return { titulo: 'PEPITERO', sub: 'FIEL' };
    if (/salchi/i.test(n)) return { titulo: 'SALCHIPAPERO', sub: 'FIEL' };
    if (/perro|hot\s*dog/i.test(n)) return { titulo: 'PERRERO', sub: 'DE CORAZÓN' };
    if (/burger|hamburguesa|triplete|papuda|caracas|cordillera|premium|doble|sencilla/i.test(n)) return { titulo: 'BURGUERO', sub: 'FIEL' };
    return { titulo: 'FIEL', sub: 'A ROAL' };
}

/**
 * pedidos: todos los pedidos (archivados + activos). anio: 2026. catalogo: [{name, category}] (para "probaste X de Y").
 * Devuelve Map(llave10dígitos → datos del Wrapped) solo de clientes con ≥ MIN_PEDIDOS pedidos en el año.
 */
function calcularWrapped(pedidos, { ahora = Date.now(), anio = 2026, catalogo = [] } = {}) {
    const ini = Date.UTC(anio, 0, 1, 5, 0, 0); // 00:00 del 1 de enero, hora Bogotá
    const fin = Math.min(ahora, Date.UTC(anio + 1, 0, 1, 5, 0, 0));
    const historico = agruparClientes(pedidos);
    const delAnio = agruparClientes((pedidos || []).filter((o) => { const t = ms(o.paidAt) || ms(o.createdAt); return t >= ini && t < fin; }));
    const platos = platosDelCatalogo(catalogo);
    const total = platos.size;

    const elegibles = [...delAnio.values()].filter((c) => c.n >= MIN_PEDIDOS);
    const out = new Map();
    elegibles.forEach((c) => {
        const h = historico.get(c.k);
        const primero = Math.min(...(h ? h.fechas : c.fechas));
        const sup = elegibles.filter((x) => x.n > c.n).length; // cuántos pidieron más que él
        const topPct = Math.max(1, Math.ceil(((sup + 1) / elegibles.length) * 100));
        const prod = new Map(); c.prod.forEach((p, nombre) => { const b = baseNombre(nombre); prod.set(b, (prod.get(b) || 0) + p.veces); });
        let fav = null; prod.forEach((veces, nombre) => { if (!fav || veces > fav.veces) fav = { nombre, veces }; });
        const probados = total ? [...prod.keys()].filter((n) => platos.has(n)).length : prod.size;
        const dia = moda(c.fechas.map(diaSemanaBogota));
        out.set(c.k, {
            k: c.k, telefono: c.telefono, nombre: c.nombre || '', anio,
            pedidos: c.n, topPct,
            favorito: fav, // null si solo pidió combos/bebidas: la tarjeta 3 se omite
            dia: dia == null ? null : { idx: dia, nombre: DIAS[dia] },
            primerPedido: { ts: primero, texto: fechaTexto(primero) },
            diasAmistad: Math.max(1, Math.floor((fin - primero) / DIA_MS)),
            probados: total ? Math.min(probados, total) : probados, total,
            arquetipo: arquetipo(fav, probados, total)
        });
    });
    return out;
}

// ── Firestore + Cloud Functions ────────────────────────────────────────────────────────────────────────────
// wrapped_2026/{token}: un documento por cliente; el token sale de sha256(sal + teléfono) → opaco, no se puede adivinar ni listar.
// NO guarda el teléfono. Solo se lee/escribe desde el servidor (reglas: todo denegado). La página pública usa wrappedVer.
const crypto = require('node:crypto');
const COL = 'wrapped_2026';
const primerNombre = (n) => { const w = String(n || '').trim().split(/\s+/)[0] || ''; return w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''; };
const llave10 = (v) => String(v || '').replace(/\D/g, '').slice(-10);

async function obtenerSal(db, crear) {
    const ref = db.collection('configuracion').doc('wrapped');
    const snap = await ref.get();
    if (snap.exists && snap.data().sal) return snap.data().sal;
    if (!crear) return '';
    const sal = crypto.randomBytes(16).toString('hex');
    await ref.set({ sal }, { merge: true });
    return sal;
}
const tokenDe = (sal, k) => crypto.createHash('sha256').update(`${sal}|${k}`).digest('hex').slice(0, 24);

const vistaPublica = (d) => ({
    nombre: d.nombre || '', anio: d.anio, pedidos: d.pedidos, topPct: d.topPct, favorito: d.favorito || null, dia: d.dia || null,
    primerPedido: d.primerPedido ? { texto: d.primerPedido.texto } : null, diasAmistad: d.diasAmistad, probados: d.probados, total: d.total, arquetipo: d.arquetipo
});

async function generar(db, FieldValue, ahora = Date.now()) {
    const sal = await obtenerSal(db, true);
    const desde = new Date('2025-01-01T00:00:00Z');
    const [arc, act, prods] = await Promise.all([
        db.collection('pedidos_archivados').where('createdAt', '>=', desde).get(), db.collection('pedidos').get(), db.collection('productos').get()
    ]);
    const mapa = new Map(); [...arc.docs, ...act.docs].forEach((d) => mapa.set(d.id, { id: d.id, ...d.data() }));
    const catalogo = prods.docs.map((d) => d.data()).filter((p) => p.nombre).map((p) => ({ name: p.nombre, category: p.categoria || '' }));
    const res = calcularWrapped([...mapa.values()], { ahora, catalogo });
    // Foto del favorito: ruta local /productos-img/… del catálogo (la página la usa de fondo de la tarjeta 3).
    const fotos = new Map();
    prods.docs.forEach((d) => { const x = d.data(); const m = /\/productos-img\/[^?#\s]+/.exec(String(x.image_url || '')); if (x.nombre && m && !fotos.has(baseNombre(x.nombre))) fotos.set(baseNombre(x.nombre), m[0]); });
    let batch = db.batch(); let n = 0, escritos = 0;
    for (const c of res.values()) {
        batch.set(db.collection(COL).doc(tokenDe(sal, c.k)), {
            nombre: primerNombre(c.nombre), anio: c.anio, pedidos: c.pedidos, topPct: c.topPct, favorito: c.favorito ? { ...c.favorito, foto: fotos.get(c.favorito.nombre) || '' } : null, dia: c.dia || null,
            primerPedido: { texto: c.primerPedido.texto, ts: c.primerPedido.ts }, diasAmistad: c.diasAmistad, probados: c.probados, total: c.total,
            arquetipo: c.arquetipo, generadoAt: FieldValue.serverTimestamp()
        }, { merge: true }); // merge: conserva los contadores de vistas
        escritos++;
        if (++n === 400) { await batch.commit(); batch = db.batch(); n = 0; }
    }
    if (n) await batch.commit();
    return { clientes: escritos, pedidosLeidos: mapa.size, platosCatalogo: platosDelCatalogo(catalogo).size };
}

async function metricas(db) {
    const snap = await db.collection(COL).get();
    let unPedido = 0, dosOMas = 0, generados = 0, vistos = 0, vistas = 0, guardadas = 0, compartidas = 0, guardaron = 0, compartieron = 0;
    const activos = new Map(); // token → datos de quien abrió, guardó o compartió
    snap.forEach((d) => {
        const x = d.data(); generados++; if ((Number(x.pedidos) || 0) === 1) unPedido++; else dosOMas++; const v = Number(x.vistas) || 0, g = Number(x.guardadas) || 0, c = Number(x.compartidas) || 0;
        if (v > 0) vistos++; if (g > 0) guardaron++; if (c > 0) compartieron++;
        vistas += v; guardadas += g; compartidas += c;
        if (v > 0 || g > 0 || c > 0) activos.set(d.id, { nombre: x.nombre || '', telefono: '', pedidos: Number(x.pedidos) || 0, vistas: v, guardadas: g, compartidas: c, ultimaVista: x.ultimaVista && x.ultimaVista.toMillis ? x.ultimaVista.toMillis() : 0 });
    });
    // Quién es cada uno: el documento no guarda el teléfono, así que se recalcula el token de cada cliente registrado (solo para el panel admin).
    try {
        const sal = await obtenerSal(db, false);
        if (sal && activos.size) {
            const cli = await db.collection('clientes').get();
            cli.forEach((d) => {
                const x = d.data() || {}; const k = llave10(x.customerPhoneDigits || x.customerPhone || x.telefono || x.phone || d.id);
                if (k.length < 10) return;
                const a = activos.get(tokenDe(sal, k)); if (!a) return;
                a.telefono = k; a.nombre = String(x.customerName || x.name || x.nombre || a.nombre || '').trim();
            });
        }
    } catch (e) { console.warn('wrapped metricas quien:', e && e.message); }
    const quien = [...activos.values()].sort((p, q) => q.ultimaVista - p.ultimaVista).slice(0, 200);
    return { generados, unPedido, dosOMas, vistos, vistas, guardadas, compartidas, guardaron, compartieron, aperturaPct: generados ? Math.round((vistos / generados) * 100) : 0, quien };
}

function registrar(exp, { onCall, HttpsError, ALLOWED_ORIGINS, getFirestore, FieldValue, ensureAdmin }) {
    const opts = { region: 'us-central1', cors: ALLOWED_ORIGINS, cpu: 0.5, maxInstances: 3 };
    // Panel: generar todo / enlace de un cliente / métricas.
    exp.adminWrapped = onCall({ ...opts, timeoutSeconds: 300, memory: '512MiB' }, async (request) => {
        const db = getFirestore();
        await ensureAdmin(db, request);
        const accion = String(request.data?.accion || '');
        if (accion === 'generar') return generar(db, FieldValue);
        if (accion === 'metricas') return metricas(db);
        if (accion === 'enlace') {
            const k = llave10(request.data?.telefono);
            if (k.length < 10) throw new HttpsError('invalid-argument', 'Teléfono inválido.');
            const sal = await obtenerSal(db, true);
            const token = tokenDe(sal, k);
            const doc = await db.collection(COL).doc(token).get();
            return { existe: doc.exists, token, url: `https://www.roalburger.com/wrapped?t=${token}` };
        }
        throw new HttpsError('invalid-argument', 'Acción desconocida.');
    });
    // Cliente con sesión: ¿tiene resumen? (devuelve su token para abrir /wrapped).
    exp.wrappedMio = onCall(opts, async (request) => {
        const uid = String(request.auth?.uid || '').trim();
        if (!uid || request.auth?.token?.mesero) return { tiene: false };
        const db = getFirestore();
        let k = llave10(uid.replace(/^phone_/, ''));
        if (!/^phone_/.test(uid)) { const c = await db.collection('clientes').doc(uid).get(); k = llave10(c.exists ? (c.data().customerPhoneDigits || c.data().phone || c.data().telefono) : ''); }
        if (k.length < 10) return { tiene: false };
        const sal = await obtenerSal(db, false);
        if (!sal) return { tiene: false };
        const token = tokenDe(sal, k);
        const doc = await db.collection(COL).doc(token).get();
        return doc.exists ? { tiene: true, token, nombre: doc.data().nombre || '' } : { tiene: false };
    });
    // Página pública /wrapped?t=…: devuelve los datos (sin teléfono) y cuenta vistas, guardados y compartidos.
    exp.wrappedVer = onCall(opts, async (request) => {
        const t = String(request.data?.t || '').replace(/[^a-f0-9]/g, '');
        if (t.length !== 24) throw new HttpsError('not-found', 'Resumen no encontrado.');
        const db = getFirestore();
        const ref = db.collection(COL).doc(t);
        const snap = await ref.get();
        if (!snap.exists) throw new HttpsError('not-found', 'Resumen no encontrado.');
        const ev = String(request.data?.evento || '');
        const campo = { vista: 'vistas', guardar: 'guardadas', compartir: 'compartidas' }[ev];
        if (campo) await ref.set({ [campo]: FieldValue.increment(1), ultimaVista: FieldValue.serverTimestamp() }, { merge: true });
        return ev ? { ok: true } : vistaPublica(snap.data());
    });
}

// Bloque para el mensaje de "tu pedido salió" (aprobado 2026-12-04, activo hasta el 31/12/2026 hora Colombia).
// Cliente con resumen → enlace propio; sin resumen → invitación corta. Nunca lanza error: ante cualquier fallo devuelve ''.
const BLOQUE_DESDE = '2026-12-04', BLOQUE_HASTA = '2026-12-31';
async function bloqueMensaje(db, telefono, ahora = Date.now()) {
    // 28 dic 2026: Johan pidió quitar este bloque de los mensajes de salida (ya no se usa).
    return '';
    try {
        const hoy = new Date(ahora).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
        if (hoy < BLOQUE_DESDE || hoy > BLOQUE_HASTA) return '';
        const k = llave10(telefono);
        if (k.length < 10) return '';
        const sal = await obtenerSal(db, false);
        if (sal) {
            const t = tokenDe(sal, k);
            const snap = await db.collection(COL).doc(t).get();
            if (snap.exists) {
                return `━━━━━━━━━━━━━━\n🎁 *TU 2026 EN ROAL YA ESTÁ LISTO*\nMira tu hamburguesa favorita, tu día de antojo y cuántos días llevamos de amistad. Son 7 tarjetas para guardar y compartir en Instagram 👇\nhttps://roalburger.com/wrapped?t=${t}\n━━━━━━━━━━━━━━`;
            }
        }
        return '🎁 Pide una vez más y desbloquea tu *Tu 2026 en ROAL*: tu favorita, tu día de antojo y más, en tarjetas para compartir.';
    } catch (e) { console.error('bloqueMensaje wrapped:', e); return ''; }
}

module.exports = { bloqueMensaje, registrar, generar, metricas, tokenDe, vistaPublica, calcularWrapped, esPlato, platosDelCatalogo, arquetipo, diaSemanaBogota, fechaTexto, MIN_PEDIDOS };
