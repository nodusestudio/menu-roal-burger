// Lógica de negocio portada desde src/js/script-v2.js para que el agente de IA (Cloud
// Functions) cree pedidos con la MISMA estructura de documento que createOrderFromCart, sin
// depender del navegador. El proyecto empaqueta script-v2.js con terser como archivo único
// sin bundler (ver package.json script "build"), así que aquí se copian las funciones puras
// en vez de importarlas — igual que ya hace tests/isPointInPolygon.test.js.
//
// SYNC: si cambia la lógica de negocio equivalente en src/js/script-v2.js, actualizar también
// aquí (ver tests/agent-order-logic-parity.test.js, que compara vectores fijos entre ambas).
'use strict';

const { FieldValue } = require('firebase-admin/firestore');
const geofence = require('./geofence-data.json');

const ORDERS_COLLECTION = 'pedidos';
const CLIENTS_COLLECTION = 'clientes';
const ORDER_SEQUENCE_DOC_ID = '_meta_order_sequence';
const ORDER_CODE_PREFIX = 'RB';
const ORDER_CODE_START = 2026;
const DOMICILIO_TARIFAS_COLLECTION = 'domicilio_tarifas';

// SYNC: src/js/script-v2.js línea 19 — const TEMP_CLOSURE_ACTIVE. Hoy está en `false`; si se
// activa un cierre temporal ahí, hay que reflejarlo también aquí (o mejor, migrar a Firestore).
const TEMP_CLOSURE_ACTIVE = false;
const TEMP_CLOSURE_MESSAGE = 'Estamos cerrados momentáneamente por adecuaciones en el local. ¡Pronto volvemos con todo!';

const DELIVERY_FEE_AMOUNT = geofence.DELIVERY_FEE_AMOUNT;
const DELIVERY_GEOFENCE_ZONES = geofence.DELIVERY_GEOFENCE_ZONES;

// Ni Reina (el agente en vivo, ver prompt.js) ni el parser de "Pegar pedido de WhatsApp"
// (whatsappOrderParser.js) saben calcular el precio real de un 2x1 -- depende de que
// promo/producto exacto aplica (ver PosCart.getPromo2x1IncrementoFee en admin.js), y Reina puede
// no seguir la instruccion del prompt de igual forma (paso real: pedido RB-3074, creado con "2x1"
// como nota suelta, precio completo y sin el cargo de empaque). Se marca aca, en el punto de
// creacion que comparten los dos caminos, para no depender solo de que el modelo obedezca el
// prompt -- el cajero lo ve en el ticket y lo corrige con "Agregar productos" antes de confirmar.
const PROMO_MENTION_REGEX = /\b2\s*[x×]\s*1\b|\bdos\s*por\s*uno\b/i;
const PROMO_MENTION_WARNING = '⚠️ Cliente mencionó 2x1/promo — verificar y aplicarla desde "Agregar productos" antes de confirmar';

function flagUnsupportedPromoMention(text) {
    return PROMO_MENTION_REGEX.test(String(text || '')) ? PROMO_MENTION_WARNING : '';
}

// ── Tipo de pedido ───────────────────────────────────────────────────────────
// SYNC: src/js/script-v2.js función getCheckoutFulfillmentType (línea ~992)
function getCheckoutFulfillmentType(value) {
    const normalized = String(value || '').trim().toLowerCase();
    if (normalized === 'pickup') return 'pickup';
    if (normalized === 'delivery') return 'delivery';
    if (normalized === 'dine_in' || normalized === 'mesa') return 'mesa';
    return '';
}

// ── Zonas de domicilio ───────────────────────────────────────────────────────
// SYNC: src/js/script-v2.js función isPointInPolygon (línea ~1000)
function isPointInPolygon(point, polygon = []) {
    const [lat, lng] = point;
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [yi, xi] = polygon[i];
        const [yj, xj] = polygon[j];
        const intersect = ((yi > lat) !== (yj > lat)) && (lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi);
        if (intersect) {
            inside = !inside;
        }
    }
    return inside;
}

// SYNC: src/js/script-v2.js función findDeliveryZoneForLocation (línea ~1014)
function findDeliveryZoneForLocation(location = {}) {
    const { latitude, longitude } = location;
    if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) {
        return null;
    }
    const point = [Number(latitude), Number(longitude)];
    return DELIVERY_GEOFENCE_ZONES.find((zone) => isPointInPolygon(point, zone.polygon)) || null;
}

// ── Barrios especiales (domiciliario no entra) ───────────────────────────────
// Lista editable desde el admin (configuracion/barrios_especiales). Cuando la dirección de un
// pedido a domicilio menciona uno de estos barrios: tarifa fija (gana sobre la de zona/GPS) y
// el cliente debe confirmar que puede salir a recibir el pedido en un punto acordado.
// SYNC: src/js/script-v2.js — mismas dos funciones (ver tests/agent-order-logic-parity.test.js).
const BARRIOS_ESPECIALES_DOC = 'barrios_especiales';

function normalizeBarrioText(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function findBarrioEspecial(addressText, barrios = []) {
    const haystack = normalizeBarrioText(addressText);
    if (!haystack || !Array.isArray(barrios)) return null;
    for (const barrio of barrios) {
        if (!barrio || barrio.activo === false) continue;
        const needle = normalizeBarrioText(barrio.nombre);
        if (needle && haystack.includes(needle)) {
            return { nombre: String(barrio.nombre || '').trim(), tarifa: Math.max(0, Number(barrio.tarifa) || 0) };
        }
    }
    return null;
}

async function loadBarriosEspeciales(db) {
    try {
        const doc = await db.collection('configuracion').doc(BARRIOS_ESPECIALES_DOC).get();
        const list = doc.exists ? doc.data()?.barrios : null;
        return Array.isArray(list) ? list : [];
    } catch (_) {
        return [];
    }
}

// ── Código secuencial de pedido ──────────────────────────────────────────────
// SYNC: src/js/script-v2.js función formatSequentialOrderCode (línea ~1049)
function formatSequentialOrderCode(sequenceNumber) {
    return `${ORDER_CODE_PREFIX}-${String(sequenceNumber).padStart(4, '0')}`;
}

// SYNC: src/js/script-v2.js función reserveNextOrderCode (línea ~1053) — misma lógica
// transaccional, API de Admin SDK idéntica a la del SDK cliente.
async function reserveNextOrderCode(db, orderRef, payload) {
    const sequenceRef = db.collection(ORDERS_COLLECTION).doc(ORDER_SEQUENCE_DOC_ID);
    const fallbackCode = () => `${ORDER_CODE_PREFIX}-${String(Date.now() % 100000).padStart(5, '0')}`;
    let reservedCode = '';

    try {
        const txPromise = db.runTransaction(async (transaction) => {
            const sequenceSnapshot = await transaction.get(sequenceRef);
            const currentSequence = Number(sequenceSnapshot.exists ? sequenceSnapshot.data()?.current : ORDER_CODE_START - 1);
            const nextSequence = Number.isFinite(currentSequence)
                ? Math.max(currentSequence + 1, ORDER_CODE_START)
                : ORDER_CODE_START;
            reservedCode = formatSequentialOrderCode(nextSequence);
            transaction.set(sequenceRef, {
                metaType: 'order_sequence',
                current: nextSequence,
                updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
            transaction.set(orderRef, { ...payload, code: reservedCode });
        });
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000));
        await Promise.race([txPromise, timeout]);
        if (!reservedCode) reservedCode = fallbackCode();
    } catch (_e) {
        reservedCode = fallbackCode();
        await orderRef.set({ ...payload, code: reservedCode });
    }

    return reservedCode;
}

// ── Horario de atención ──────────────────────────────────────────────────────
// SYNC: src/js/script-v2.js función getCurrentOrderingMinutes (línea ~1085)
function getCurrentOrderingMinutes(timeZone, now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(now);
    const hour = Number(parts.find((part) => part.type === 'hour')?.value || 0);
    const minute = Number(parts.find((part) => part.type === 'minute')?.value || 0);
    return (hour * 60) + minute;
}

// ── Cierres programados ─────────────────────────────────────────────────────
// SYNC: src/js/script-v2.js (getActiveScheduledClosure) + src/js/admin.js
// (_cierreProgramadoActivoAhora). Lista guardada en configuracion/config_horario campo
// `cierresProgramados`: [{ id, fechaInicio, fechaFin, todoElDia, desde, hasta, motivo }].
// Un cierre "vencido" (fechaFin < hoy) se ignora acá y el admin lo borra al abrir la pestaña.
const SCHEDULED_CLOSURE_DEFAULT_MESSAGE = 'Hoy el restaurante permanece cerrado. ¡Pronto volvemos a atenderte!';

function parseCierresProgramados(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .map((c) => {
            const todoElDia = c?.todoElDia !== false;
            return {
                id: String(c?.id || ''),
                fechaInicio: String(c?.fechaInicio || '').slice(0, 10),
                fechaFin: String(c?.fechaFin || c?.fechaInicio || '').slice(0, 10),
                todoElDia,
                desde: todoElDia ? null : String(c?.desde || '00:00').slice(0, 5),
                hasta: todoElDia ? null : String(c?.hasta || '23:59').slice(0, 5),
                motivo: String(c?.motivo || '').trim()
            };
        })
        .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.fechaInicio) && /^\d{4}-\d{2}-\d{2}$/.test(c.fechaFin));
}

function getActiveScheduledClosure(list, timeZone = 'America/Bogota', now = new Date()) {
    const cierres = Array.isArray(list) ? list : [];
    if (!cierres.length) return null;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value || '1970';
    const mo = parts.find((p) => p.type === 'month')?.value || '01';
    const da = parts.find((p) => p.type === 'day')?.value || '01';
    const todayStr = `${y}-${mo}-${da}`;
    const nowMin = getCurrentOrderingMinutes(timeZone, now);
    for (const c of cierres) {
        if (todayStr < c.fechaInicio || todayStr > c.fechaFin) continue;
        if (c.todoElDia) return c;
        const [ih, im] = String(c.desde || '00:00').split(':').map(Number);
        const [fh, fm] = String(c.hasta || '23:59').split(':').map(Number);
        const ini = (ih || 0) * 60 + (im || 0);
        const fin = (fh || 0) * 60 + (fm || 0);
        if (nowMin >= ini && nowMin < fin) return c;
    }
    return null;
}

// ── Días de la semana abiertos ──────────────────────────────────────────────
// SYNC: src/js/script-v2.js (parseDiasAbiertos / isWeekdayOpen) + src/js/admin.js (horarioState.diasAbiertos).
// `diasAbiertos` en configuracion/config_horario: números 0=domingo … 6=sábado. Sin el campo (config
// vieja) o inválido = los 7 días abiertos. Un día sin marcar queda cerrado todo el día.
const DIAS_SEMANA_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const WEEKDAY_SHORT_TO_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function parseDiasAbiertos(raw) {
    if (!Array.isArray(raw)) return [0, 1, 2, 3, 4, 5, 6];
    const dias = [...new Set(raw.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))].sort((a, b) => a - b);
    return dias;
}

function getWeekdayIndex(timeZone, now = new Date()) {
    const short = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(now);
    return WEEKDAY_SHORT_TO_INDEX[short] ?? now.getDay();
}

function isWeekdayOpen(diasAbiertos, timeZone, now = new Date()) {
    return diasAbiertos.includes(getWeekdayIndex(timeZone, now));
}

function describeDiasAbiertos(diasAbiertos) {
    if (diasAbiertos.length === 7) return 'Todos los días';
    if (!diasAbiertos.length) return 'Cerrado toda la semana';
    // Orden de lunes a domingo para el cliente.
    const orden = [1, 2, 3, 4, 5, 6, 0].filter((d) => diasAbiertos.includes(d));
    const nombres = orden.map((d) => DIAS_SEMANA_ES[d].charAt(0).toUpperCase() + DIAS_SEMANA_ES[d].slice(1));
    return nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

// SYNC: src/js/script-v2.js función getOrderingAvailability (línea ~1097) + loadHorarioConfig
// (línea ~1697). `schedule` viene de leer configuracion/config_horario en Firestore (ver tools.js).
function getOrderingAvailability(schedule, now = new Date()) {
    if (TEMP_CLOSURE_ACTIVE) {
        return { isOpen: false, scheduleLabel: schedule.label, statusLabel: TEMP_CLOSURE_MESSAGE };
    }
    const diasAbiertos = Array.isArray(schedule.diasAbiertos) ? schedule.diasAbiertos : [0, 1, 2, 3, 4, 5, 6];
    if (!isWeekdayOpen(diasAbiertos, schedule.timeZone, now)) {
        return {
            isOpen: false,
            scheduleLabel: schedule.label,
            statusLabel: `Hoy ${DIAS_SEMANA_ES[getWeekdayIndex(schedule.timeZone, now)]} no abrimos. Atendemos ${describeDiasAbiertos(diasAbiertos).toLowerCase()}. ¡Te esperamos!`,
            closedWeekday: true
        };
    }
    const closure = getActiveScheduledClosure(schedule.cierresProgramados, schedule.timeZone, now);
    if (closure) {
        return {
            isOpen: false,
            scheduleLabel: schedule.label,
            statusLabel: closure.motivo || SCHEDULED_CLOSURE_DEFAULT_MESSAGE,
            scheduledClosure: true
        };
    }
    const currentMinutes = getCurrentOrderingMinutes(schedule.timeZone, now);
    const isOpen = currentMinutes >= schedule.startMinutes && currentMinutes < schedule.endMinutes;

    return {
        isOpen,
        scheduleLabel: schedule.label,
        statusLabel: isOpen ? schedule.openMessage : schedule.closedMessage
    };
}

// Construye el objeto de horario en el mismo shape que ORDERING_SCHEDULE del cliente, a partir
// de configuracion/config_horario (o el default si el doc no existe) — SYNC con
// src/js/script-v2.js función loadHorarioConfig (línea ~1697).
// Cambios de horario programados (configuracion/config_horario.cambiosHorario): desde su fecha `desde` (hora Colombia)
// reemplazan los campos normales. SYNC: src/js/script-v2.js y src/js/admin.js (aplicarCambiosHorario).
const CAMPOS_CAMBIO_HORARIO = ['aperturaHora', 'aperturaMinuto', 'cierreHora', 'cierreMinuto', 'diasAbiertos', 'etiquetaHorario', 'mensajeCierre'];
function fechaBogota(now = new Date()) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
function aplicarCambiosHorario(d, fechaStr = fechaBogota()) {
    const base = d || {};
    const cambios = Array.isArray(base.cambiosHorario) ? base.cambiosHorario : [];
    const llegados = cambios
        .filter((c) => c && /^\d{4}-\d{2}-\d{2}$/.test(String(c.desde || '')) && String(c.desde) <= fechaStr)
        .sort((a, b) => String(a.desde).localeCompare(String(b.desde)));
    if (!llegados.length) return base;
    const out = { ...base };
    llegados.forEach((c) => CAMPOS_CAMBIO_HORARIO.forEach((k) => { if (c[k] !== undefined && c[k] !== null) out[k] = c[k]; }));
    return out;
}

function buildScheduleFromConfigDoc(configData) {
    const d = aplicarCambiosHorario(configData || {});
    const aH = Number.isFinite(Number(d.aperturaHora)) ? Number(d.aperturaHora) : 16;
    const aM = Number.isFinite(Number(d.aperturaMinuto)) ? Number(d.aperturaMinuto) : 0;
    const cH = Number.isFinite(Number(d.cierreHora)) ? Number(d.cierreHora) : 22;
    const cM = Number.isFinite(Number(d.cierreMinuto)) ? Number(d.cierreMinuto) : 0;
    const startMinutes = aH * 60 + aM;
    const endMinutes = cH * 60 + cM;
    const pad = (n) => String(n).padStart(2, '0');
    const fmt = (mins) => `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;
    const diasAbiertos = parseDiasAbiertos(d.diasAbiertos);
    return {
        timeZone: 'America/Bogota',
        startMinutes,
        endMinutes,
        diasAbiertos,
        label: `${describeDiasAbiertos(diasAbiertos)}: ${fmt(startMinutes)} a ${fmt(endMinutes)}`,
        openMessage: 'Abierto ahora. Ya puedes hacer tu pedido.',
        closedMessage: `Disculpa, en este momento estamos cerrados. Nuestro horario de pedidos es de ${fmt(startMinutes)} a ${fmt(endMinutes)}.`,
        cierresProgramados: parseCierresProgramados(d.cierresProgramados)
    };
}

// ── Disponibilidad de combos especiales ──────────────────────────────────────
// SYNC: src/js/script-v2.js función _isComboActivoAhora (línea ~10504)
function isComboActiveNow(horario, timeZone = 'America/Bogota', now = new Date()) {
    if (!horario || horario.tipo === 'siempre') return true;

    const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const year = dateParts.find((p) => p.type === 'year')?.value || '1970';
    const month = dateParts.find((p) => p.type === 'month')?.value || '01';
    const day = dateParts.find((p) => p.type === 'day')?.value || '01';

    const timeParts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(now);
    const hour = Number(timeParts.find((p) => p.type === 'hour')?.value || 0);
    const minute = Number(timeParts.find((p) => p.type === 'minute')?.value || 0);
    const weekdayStr = timeParts.find((p) => p.type === 'weekday')?.value || 'Sun';
    const DOW_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dow = DOW_MAP[weekdayStr] ?? now.getDay();

    if (horario.tipo === 'rango_fechas') {
        const todayStr = `${year}-${month}-${day}`;
        const desde = horario.fecha_inicio || '';
        const hasta = horario.fecha_fin || '';
        return (!desde || todayStr >= desde) && (!hasta || todayStr <= hasta);
    }
    if (horario.tipo === 'dias_horas') {
        const dias = horario.dias || [];
        if (dias.length && !dias.map(Number).includes(dow)) return false;
        const nowMin = hour * 60 + minute;
        const [ih, im] = (horario.hora_inicio || '00:00').split(':').map(Number);
        const [fh, fm] = (horario.hora_fin || '23:59').split(':').map(Number);
        return nowMin >= ih * 60 + im && nowMin <= fh * 60 + fm;
    }
    return true;
}

// ── Memoria de tarifas por dirección ─────────────────────────────────────────
// SYNC: src/js/admin.js funciones _adminNormalizeAddress y _domicilioAddressKey (línea ~19208
// y ~19297) — misma colección `domicilio_tarifas` que ya usa el POS para recordar el costo real
// de domicilio de una dirección de texto (barrio, calle) cuando no hay GPS o el polígono de
// zonas no cubre esa dirección. El agente de IA reusa la MISMA memoria (mismo doc id), así que
// una tarifa aprendida por el cajero en el POS o por un pedido del agente sirve para ambos.
function normalizeAddressText(raw) {
    return String(raw || '')
        .normalize('NFD').replace(/[̀-ͯ]/g, '') // quitar tildes
        .toLowerCase()
        .replace(/\bcra?\.?\s*/g, 'carrera ')
        .replace(/\bcl\.?\s*/g, 'calle ')
        .replace(/\bav\.?\s*/g, 'avenida ')
        .replace(/\bdg\.?\s*/g, 'diagonal ')
        .replace(/\btr\.?\s*/g, 'transversal ')
        .replace(/\bkr\.?\s*/g, 'carrera ')
        .replace(/\bn[oº°]\.?\s*/g, 'numero ')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

function addressMemoryKey(addressText) {
    const normalized = normalizeAddressText(addressText);
    return normalized.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

async function lookupRememberedDeliveryFee(db, addressText) {
    const key = addressMemoryKey(addressText);
    if (!key) return null;
    const doc = await db.collection(DOMICILIO_TARIFAS_COLLECTION).doc(key).get();
    if (!doc.exists) return null;
    const fee = Number(doc.data().fee);
    if (!Number.isFinite(fee) || fee <= 0) return null;
    return { fee, vecesUsado: Number(doc.data().vecesUsado || 1) };
}

async function rememberDeliveryFee(db, addressText, fee) {
    const key = addressMemoryKey(addressText);
    const feeNum = Number(fee);
    if (!key || !Number.isFinite(feeNum) || feeNum <= 0) return;
    const ref = db.collection(DOMICILIO_TARIFAS_COLLECTION).doc(key);
    const snap = await ref.get();
    const prevUses = snap.exists ? Number(snap.data().vecesUsado || 0) : 0;
    await ref.set({
        direccion: String(addressText || '').trim(),
        direccionNormalizada: normalizeAddressText(addressText),
        fee: feeNum,
        vecesUsado: prevUses + 1,
        updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
}

// ── Armado y creación del pedido ─────────────────────────────────────────────
function formatCurrencyCOP(amount) {
    return `$${Math.round(Number(amount) || 0).toLocaleString('es-CO')}`;
}

// Minutos estimados por tipo de entrega. SYNC: mismos valores (50 domicilio / 25 recoger) que
// buildOrderWhatsAppMessage en src/js/admin.js (ese archivo no se empaqueta con imports, por eso
// el formato vive en los dos sitios: si cambias uno, cambia el otro).
const ESTIMATED_MINUTES_DELIVERY = 50;
const ESTIMATED_MINUTES_PICKUP = 25;

function formatHoraColombia(minutesFromNow) {
    return new Date(Math.ceil((Date.now() + minutesFromNow * 60000) / 300000) * 300000)
        .toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/Bogota' })
        .replace(/\s*([ap])\.?\s*m\.?/i, (_, x) => ` ${x.toLowerCase()}m`);
}

// Mensaje "ya está en cocina". SYNC con buildOrderWhatsAppMessage (src/js/admin.js): mismo formato.
// Se arma con código (no lo redacta el modelo) para que el formato sea SIEMPRE igual.
function buildAgentOrderConfirmationMessage({ code, items, fulfillmentType, paymentMethod, cashChangeRequired, cashTenderAmount, total, customerName, address, deliveryFee, isScheduled, scheduledLabel }) {
    const nombre = String(customerName || '').trim().split(/\s+/)[0];
    const saludo = nombre && nombre.toLowerCase() !== 'cliente' ? `¡Perfecto ${nombre}! 🙌` : '¡Perfecto! 🙌';
    const sep = '──────────────';
    const itemsLines = items.map((item) => `• *${item.quantity}x ${item.productName}*`).join('\n');
    const isDelivery = fulfillmentType === 'delivery';
    const isMesa = fulfillmentType === 'mesa';
    const incluyeDom = isDelivery && Number(deliveryFee) > 0 ? ' (incluye domicilio)' : '';

    const entregaLinea = isDelivery
        ? `📍 *Entrega:* ${String(address || 'sin dirección registrada').trim()}\n`
        : isMesa ? '🍽️ *En el local*\n' : '🥡 *Para recoger en el local*\n';

    let pagoLineas = `💰 *Total a cobrar:* ${formatCurrencyCOP(total)}${incluyeDom}`;
    if (paymentMethod === 'efectivo') {
        const hayCambio = cashChangeRequired && cashTenderAmount > total;
        pagoLineas += hayCambio
            ? `\n💵 *Medio de pago:* Efectivo | Paga con ${formatCurrencyCOP(cashTenderAmount)} — Cambio ${formatCurrencyCOP(cashTenderAmount - total)}${isDelivery ? '\n   (tu domiciliario lleva el cambio)' : ''}`
            : '\n💵 *Medio de pago:* Efectivo | Lleva completo';
    } else {
        pagoLineas += `\n💳 *Medio de pago:* ${paymentMethod}`;
    }

    const hora = formatHoraColombia(isDelivery ? ESTIMATED_MINUTES_DELIVERY : ESTIMATED_MINUTES_PICKUP);
    const tiempoLine = isScheduled && scheduledLabel
        ? `🗓️ *Entrega programada:* ${scheduledLabel}`
        : isDelivery ? `🕐 *Te llega antes de las ${hora}* (esa es la hora tope, seguro llega antes 😉)` : isMesa ? '' : `🕐 *Listo antes de las ${hora}* (esa es la hora tope, seguro antes 😉)`;
    const cierre = isDelivery
        ? 'Te aviso apenas salga tu pedido 🛵'
        : isMesa ? 'Ya te lo llevamos a tu mesa 🍽️' : 'Te aviso apenas esté listo 🥡';

    return `${saludo}\n\nTu pedido *${code}* ya está en cocina, lo estamos preparando con mucho cariño 🍔🔥\n\n${sep}\n📋 *TU PEDIDO*\n${itemsLines}\n\n${sep}\n${entregaLinea}${pagoLineas}${tiempoLine ? `\n${tiempoLine}` : ''}\n\nSi ves algo mal, escríbeme por aquí y lo arreglo al instante 😉\n\n${cierre}`;
}

// Construye un resumen legible del pedido (equivalente simplificado de
// buildCartCheckoutMessage, src/js/script-v2.js línea ~4520) para guardarlo en
// `summaryMessage` y, en WhatsApp, confirmarle el pedido al cliente en el mismo chat.
function buildAgentOrderSummaryMessage({ items, customerName, fulfillmentType, address, paymentMethod, cashChangeRequired, cashTenderAmount, deliveryZoneLabel, barrioEspecial, deliveryFee, subtotal, total, isScheduled, scheduledLabel }) {
    const lines = items.map((item, index) => {
        const details = [`${index + 1}. ${item.productName} x${item.quantity}`, `   Categoria: ${item.categoryName}`];
        if (item.note) details.push(`   Nota: ${item.note}`);
        return details.join('\n');
    });

    const fulfillmentLabel = fulfillmentType === 'delivery' ? 'Domicilio' : fulfillmentType === 'mesa' ? 'Comer en el local' : 'Recoger en el restaurante';
    const customerDetails = [
        customerName ? `Cliente: ${customerName}` : '',
        `Entrega: ${fulfillmentLabel}`,
        address ? `Direccion: ${address}` : '',
        deliveryZoneLabel ? `Zona: ${deliveryZoneLabel}` : '',
        barrioEspecial ? `⚠️ Barrio ${barrioEspecial} — el cliente sale a recibir` : '',
        isScheduled && scheduledLabel ? `Programado para: ${scheduledLabel}` : '',
        paymentMethod === 'efectivo'
            ? `Pago: Efectivo${cashChangeRequired && cashTenderAmount > 0 ? ` | Paga con: ${formatCurrencyCOP(cashTenderAmount)}` : ' | Lleva completo'}`
            : (paymentMethod ? `Pago: ${paymentMethod}` : '')
    ].filter(Boolean);

    const domicilioLine = fulfillmentType === 'delivery' ? `\nDomicilio: ${formatCurrencyCOP(deliveryFee)}` : '';

    return `PEDIDO (vía asistente virtual)\n${customerDetails.join('\n')}\n\n${lines.join('\n\n')}\n\nSubtotal: ${formatCurrencyCOP(subtotal)}${domicilioLine}\nTotal: ${formatCurrencyCOP(total)}`;
}

// Valida y crea el pedido real en `pedidos`, replicando el shape del documento que arma
// createOrderFromCart (src/js/script-v2.js línea ~4619) para que admin.js, notifyNewOrder y la
// impresión de comanda funcionen sin cambios.
async function createAgentOrder(db, {
    items,
    customerName,
    customerPhone,
    fulfillmentType,
    address,
    paymentMethod,
    cashChangeRequired,
    cashTenderAmount,
    deliveryLatitude,
    deliveryLongitude,
    salirARecibirConfirmado,
    isScheduled,
    scheduledDate,
    scheduledTime,
    scheduledLabel,
    source,
    conversationKey,
    // Canje de puntos de lealtad -- SOLO usado hoy por createManualWhatsAppOrder (functions/
    // index.js), que ya los calculó y clampeó con pricing.computeLoyaltyRedemptionForItems ANTES
    // de llamar acá (mismas reglas que el checkout web -- ver esa función para el porqué de no
    // duplicar el cálculo acá). Reina (place_order) no manda estos 3 campos, así que quedan en su
    // default y el pedido se crea exactamente igual que antes -- este flujo NO cambia para ella.
    pointsRedeemed: pointsRedeemedInput,
    pointsDiscountAmount: pointsDiscountAmountInput,
    pointsRedeemedClientId
}) {
    const normalizedFulfillment = getCheckoutFulfillmentType(fulfillmentType);
    if (!normalizedFulfillment) {
        throw new Error('fulfillmentType inválido: debe ser pickup, delivery o mesa.');
    }
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('El carrito está vacío.');
    }

    const subtotal = items.reduce((sum, item) => sum + (Number(item.unitPrice) * Number(item.quantity)), 0);
    const totalItems = items.reduce((sum, item) => sum + Number(item.quantity), 0);

    let deliveryFee = 0;
    let deliveryZone = null;
    let barrioEspecial = null;
    const lat = Number.isFinite(Number(deliveryLatitude)) ? Number(deliveryLatitude) : null;
    const lng = Number.isFinite(Number(deliveryLongitude)) ? Number(deliveryLongitude) : null;

    if (normalizedFulfillment === 'delivery') {
        if (lat !== null && lng !== null) {
            const zone = findDeliveryZoneForLocation({ latitude: lat, longitude: lng });
            deliveryFee = zone ? zone.fee : DELIVERY_FEE_AMOUNT;
            deliveryZone = zone ? zone.name : null;
        } else {
            // Piso de seguridad: nunca $0 en domicilio, igual que createOrderFromCart.
            deliveryFee = DELIVERY_FEE_AMOUNT;
        }

        // Barrio especial: el domiciliario no entra. Tarifa fija (gana sobre la de zona/GPS) y
        // el cliente debe haber confirmado que puede salir a recibir. Se corta la creación si no.
        const barrio = findBarrioEspecial(address, await loadBarriosEspeciales(db));
        if (barrio) {
            if (salirARecibirConfirmado !== true) {
                throw new Error(`El domiciliario no entra a ${barrio.nombre}. Antes de crear el pedido el cliente debe confirmar que puede salir a recibirlo en un punto acordado. La tarifa de domicilio a ese barrio es fija: ${formatCurrencyCOP(barrio.tarifa)}.`);
            }
            deliveryFee = barrio.tarifa;
            barrioEspecial = barrio.nombre;
        }
    }

    // Ya vienen clampeados por el llamador (ver nota arriba) -- acá solo se normaliza el tipo y se
    // aplica, nunca se reclampa ni se reinterpreta.
    const pointsRedeemed = Math.max(0, Math.trunc(Number(pointsRedeemedInput) || 0));
    const pointsDiscountAmount = pointsRedeemed > 0 ? Math.max(0, Number(pointsDiscountAmountInput) || 0) : 0;

    const total = subtotal + deliveryFee - pointsDiscountAmount;
    const customerPhoneDigits = String(customerPhone || '').replace(/\D+/g, '');
    const normalizedPaymentMethod = String(paymentMethod || '').trim().toLowerCase();
    const cashChangeRequiredBool = cashChangeRequired === true;
    const cashTenderAmountNum = cashChangeRequiredBool ? Number(cashTenderAmount || 0) : null;

    const orderedItems = items.map((item, index) => {
        const productName = String(item.productName || '').trim();
        const optionLabel = String(item.optionLabel || '').trim();
        const rawNote = String(item.note || '').trim();
        // La mencion puede caer en cualquiera de los tres campos segun de donde venga el item
        // (nombre tal como lo escribio el cliente, opcion, o nota) -- se revisan los tres.
        const promoWarning = flagUnsupportedPromoMention(productName)
            || flagUnsupportedPromoMention(optionLabel)
            || flagUnsupportedPromoMention(rawNote);
        const note = promoWarning ? [promoWarning, rawNote].filter(Boolean).join(' — ') : rawNote;

        return {
            index: index + 1,
            itemKey: `agent_${index + 1}_${productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            productName,
            categoryName: String(item.categoryName || '').trim(),
            quantity: Number(item.quantity || 0),
            unitPrice: Number(item.unitPrice || 0),
            originalUnitPrice: null,
            subtotal: Number(item.unitPrice || 0) * Number(item.quantity || 0),
            discountAmount: null,
            optionLabel,
            note,
            orderOptions: {}
        };
    });

    const summaryMessage = buildAgentOrderSummaryMessage({
        items: orderedItems,
        customerName,
        fulfillmentType: normalizedFulfillment,
        address,
        paymentMethod: normalizedPaymentMethod,
        cashChangeRequired: cashChangeRequiredBool,
        cashTenderAmount: cashTenderAmountNum,
        deliveryZoneLabel: deliveryZone,
        barrioEspecial,
        deliveryFee,
        subtotal,
        total,
        isScheduled,
        scheduledLabel
    });

    // El resto del sistema (Kanban de Pedidos, Caja Diaria, notificaciones) espera `orderType`
    // con estos 3 valores exactos -- normalizeOrder (src/js/admin.js) ya sabía traducir
    // fulfillmentType como respaldo, así que esto nunca rompió nada visible, pero cualquier
    // lectura que NO pase por ese respaldo (ej. notifyNewOrder en functions/index.js) se quedaba
    // sin el dato. Se guardan los dos campos: fulfillmentType sigue existiendo porque
    // script-v2.js (seguimiento público del pedido) lo lee directo.
    const ORDER_TYPE_BY_FULFILLMENT = { delivery: 'domicilio', pickup: 'retiro', mesa: 'mesa' };
    const orderType = ORDER_TYPE_BY_FULFILLMENT[normalizedFulfillment] || 'retiro';

    const orderRef = db.collection(ORDERS_COLLECTION).doc();
    const orderCode = await reserveNextOrderCode(db, orderRef, {
        status: 'pendiente',
        customerName: String(customerName || '').trim(),
        customerPhone: String(customerPhone || '').trim(),
        customerPhoneDigits,
        fulfillmentType: normalizedFulfillment,
        orderType,
        // Referencia a agent_conversations/{conversationKey} -- así notifyOrderDelivered
        // (functions/index.js) sabe si este pedido vino de una conversación con el agente y le
        // manda el aviso de "salió de la cocina" por ese mismo chat en vez de solo por WhatsApp.
        conversationKey: conversationKey || null,
        deliveryAddress: String(address || '').trim(),
        items: orderedItems,
        itemCount: orderedItems.length,
        totalItems,
        subtotal,
        deliveryFee,
        costoDomicilio: deliveryFee,
        promo2x1IncrementoFee: 0,
        // Mismos nombres de campo que submitPublicOrder (index.js) -- así awardLoyaltyPoints y
        // reverseLoyaltyPointsTransaction (cancelación) funcionan sin cambios para este flujo.
        pointsRedeemed,
        pointsDiscountAmount,
        pointsRedeemedClientId: pointsRedeemed > 0 ? (pointsRedeemedClientId || null) : null,
        total,
        paymentMethod: normalizedPaymentMethod,
        cashChangeRequired: cashChangeRequiredBool,
        cashTenderAmount: Number.isFinite(cashTenderAmountNum) ? cashTenderAmountNum : null,
        deliveryZone,
        barrioEspecial,
        salirARecibirConfirmado: barrioEspecial ? true : false,
        deliveryLatitude: lat,
        deliveryLongitude: lng,
        deliveryFeeVerified: normalizedFulfillment === 'delivery' && lat !== null && lng !== null,
        deliveryFeeExpected: deliveryFee,
        deliveryFeeOverridden: false,
        currency: 'COP',
        source: source || 'agent',
        isScheduled: Boolean(isScheduled),
        scheduledDate: isScheduled ? String(scheduledDate || '') : null,
        scheduledTime: isScheduled ? String(scheduledTime || '') : null,
        scheduledLabel: isScheduled ? String(scheduledLabel || '') : null,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        summaryMessage
    });

    try {
        await upsertAgentClientProfile(db, {
            customerName,
            customerPhone,
            customerPhoneDigits,
            address,
            fulfillmentType: normalizedFulfillment,
            source: source || 'agent'
        }, { id: orderRef.id, code: orderCode, total });
    } catch (_profileErr) {
        // No crítico: el pedido ya quedó guardado.
    }

    if (normalizedFulfillment === 'delivery' && address && deliveryFee > 0) {
        try {
            await rememberDeliveryFee(db, address, deliveryFee);
        } catch (_memErr) {
            // No crítico: el pedido ya quedó guardado.
        }
    }

    const customerConfirmationMessage = buildAgentOrderConfirmationMessage({
        code: orderCode,
        items: orderedItems,
        fulfillmentType: normalizedFulfillment,
        paymentMethod: normalizedPaymentMethod,
        cashChangeRequired: cashChangeRequiredBool,
        cashTenderAmount: cashTenderAmountNum,
        total,
        isScheduled,
        scheduledLabel
    });

    return { id: orderRef.id, code: orderCode, customerName, total, summaryMessage, customerConfirmationMessage };
}

// Versión simplificada de upsertClientProfile (src/js/script-v2.js línea ~1770) — mismo doc id
// `clientes/phone_<digits>` para que el pedido del agente aparezca en el directorio de clientes
// del admin junto con los pedidos manuales.
async function upsertAgentClientProfile(db, customerInfo, orderInfo) {
    const phoneDigits = String(customerInfo.customerPhoneDigits || '').replace(/\D+/g, '');
    if (phoneDigits.length < 10) return;

    const clientRef = db.collection(CLIENTS_COLLECTION).doc(`phone_${phoneDigits}`);
    await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(clientRef);
        const previous = snapshot.exists ? snapshot.data() : {};
        const previousTotalOrders = Number(previous.totalOrders || 0);
        const previousTotalSpent = Number(previous.totalSpent || 0);
        // Solo direcciones reales: los rótulos "Recoge en el local" / "Sin direccion registrada" se mostraban luego
        // como dirección de entrega del cliente. Sin dirección real no se escribe el campo (merge conserva la previa).
        const esRotulo = (t) => /^(sin direcci[oó]n registrada|recoge en el local|retira en el local|come en el local|comer en el local|no registrad[oa])$/i.test(String(t || '').trim());
        const resolvedAddress = String(customerInfo.address || (esRotulo(previous.address) ? '' : previous.address) || '').trim();

        transaction.set(clientRef, {
            customerName: String(customerInfo.customerName || previous.customerName || '').trim(),
            customerPhone: String(customerInfo.customerPhone || previous.customerPhone || '').trim(),
            customerPhoneDigits: phoneDigits,
            ...(resolvedAddress && !esRotulo(resolvedAddress) ? { address: resolvedAddress } : {}),
            lastOrderCode: String(orderInfo.code || previous.lastOrderCode || '').trim(),
            lastOrderId: String(orderInfo.id || previous.lastOrderId || '').trim(),
            lastOrderTotal: Number(orderInfo.total || previous.lastOrderTotal || 0),
            totalOrders: previousTotalOrders + 1,
            totalSpent: previousTotalSpent + Number(orderInfo.total || 0),
            source: customerInfo.source || 'agent',
            firstOrderAt: previous.firstOrderAt || FieldValue.serverTimestamp(),
            createdAt: previous.createdAt || FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
            lastOrderAt: FieldValue.serverTimestamp()
        }, { merge: true });
    });
}

// SYNC: mismas funciones que buildDeliveredOrderMessage/buildDeliveredOrderStatusLine en
// src/js/admin.js (línea ~9395) -- ese mensaje solo se copiaba al portapapeles para que el admin
// lo pegara a mano en WhatsApp. Esta versión vive acá para que notifyOrderDelivered
// (functions/index.js) lo pueda mandar solo, sin depender de que alguien se acuerde de pegarlo.
// Probado en vivo (18/ago/2026): el texto original hablaba SIEMPRE de domiciliario y "va en
// camino a tu ubicación" sin importar el tipo de pedido -- para un pedido de retiro no tiene
// sentido, y al mandarse solo (sin que un admin lo revise antes) el error llega directo al
// cliente. Ahora varía según orderType/fulfillmentType, igual que en admin.js.
function buildDeliveredOrderStatusLine(order) {
    const isDomicilio = order.orderType === 'domicilio' || order.fulfillmentType === 'delivery';
    const isMesa = order.orderType === 'mesa' || order.fulfillmentType === 'mesa';
    if (isDomicilio) {
        return 'Tu pedido ya salió y el domiciliario va rumbo a tu ubicación 🛵💨\n\nAlista la mesa, que ya casi llega 😋';
    }
    if (isMesa) {
        return 'Tu pedido ya está listo y va camino a tu mesa 🍽️\n\n¡Que lo disfrutes!';
    }
    return 'Tu pedido ya está listo para que lo recojas en el local 🏃💨\n\nTe estamos esperando con él calientico 😋';
}

function buildDeliveredOrderWhatsAppMessage(order, restaurantName, bloqueExtra) {
    // SYNC con buildDeliveredOrderMessage (src/js/admin.js). Redes + reseña de Google viven en UNA
    // página (roalburger.com/redes), no en el mensaje.
    let customerName = String(order.customerName || '').trim().split(/\s+/)[0];
    if (customerName.toLowerCase() === 'cliente') customerName = '';
    return `${customerName ? `¡Listo ${customerName}! 🍔🔥` : '¡Listo! 🍔🔥'}

${buildDeliveredOrderStatusLine(order)}
${bloqueExtra ? `\n${bloqueExtra}\n` : ''}
Gracias por confiar en nosotros${customerName ? `, ${customerName}` : ''} 🙏 Cuando lo pruebes cuéntame qué tal te pareció, y aquí estamos para tu próximo antojo 🍔
⭐ Tu reseña nos ayuda muchísimo: https://roalburger.com/redes?v=58`;
}

module.exports = {
    aplicarCambiosHorario,
    getCheckoutFulfillmentType,
    isPointInPolygon,
    findDeliveryZoneForLocation,
    normalizeBarrioText,
    findBarrioEspecial,
    loadBarriosEspeciales,
    formatSequentialOrderCode,
    reserveNextOrderCode,
    getCurrentOrderingMinutes,
    getOrderingAvailability,
    getActiveScheduledClosure,
    parseCierresProgramados,
    buildScheduleFromConfigDoc,
    parseDiasAbiertos,
    getWeekdayIndex,
    isWeekdayOpen,
    describeDiasAbiertos,
    isComboActiveNow,
    createAgentOrder,
    flagUnsupportedPromoMention,
    buildDeliveredOrderWhatsAppMessage,
    normalizeAddressText,
    addressMemoryKey,
    lookupRememberedDeliveryFee,
    rememberDeliveryFee,
    DELIVERY_FEE_AMOUNT,
    DELIVERY_GEOFENCE_ZONES
};
