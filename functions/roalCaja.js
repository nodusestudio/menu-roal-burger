// Llenar Roal Caja desde el cierre de Fodexa (19 dic 2026, pedido de Johan).
// Después de imprimir el cierre, Fodexa muestra el resumen del día; Johan lo revisa y toca «Llenar Roal Caja».
// Esta función escribe ese mismo resumen en la hoja de Google de Roal Caja: la fila E (ventas, efectivo,
// Bancolombia, Nequi) y la fila S (gastos de cada cuenta) del día, y devuelve cómo quedaron.
// La hoja se escribe con la cuenta de servicio de las Cloud Functions; Johan comparte la hoja con ese correo
// una sola vez (si no está compartida, la respuesta trae el correo para que sepa con cuál).
const HOJA_PRUEBA = '19C107JXiSSWfLHNBVpghQJHUscwPc27H43l6Yk3rt9I'; // 16 al 31 dic 2026
const HOJA_2027 = '1OExAy3d4VkgpcYNeX63ERXboXiToNiEinFIaW2TEOr0';
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const META = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/';
const CAMPOS = ['ventas', 'ef', 'bc', 'nq', 'sef', 'sbc', 'snq'];

function hojaDe(dia) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dia || ''))) return null;
    if (dia >= '2026-12-16' && dia <= '2026-12-31') return { id: HOJA_PRUEBA, tab: 'Diciembre' };
    if (dia >= '2027-01-01' && dia <= '2027-12-31') return { id: HOJA_2027, tab: MESES[Number(dia.slice(5, 7)) - 1] };
    return null;
}

// Fila (1 = primera) de la línea E del día: columna A con «dd/mm», columna B «E» y la de abajo «S».
function buscarFila(values, dia) {
    const d = Number(dia.slice(8, 10)), m = Number(dia.slice(5, 7));
    for (let i = 0; i < (values || []).length; i++) {
        const r = values[i] || [];
        const mm = String(r[0] || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
        const rowKind = String(r[1] || '').trim().toUpperCase();
        const nextKind = String((values[i + 1] || [])[1] || '').trim().toUpperCase();
        if (rowKind === 'E' && mm && Number(mm[1]) === d && Number(mm[2]) === m && nextKind === 'S') return i + 1;
    }
    return 0;
}

function limpiarFila(fila) {
    const out = { dia: String(fila?.dia || '') };
    for (const k of CAMPOS) {
        const n = Math.round(Number(fila?.[k]) || 0);
        if (n < 0 || n > 1e9) throw new Error('monto-invalido');
        out[k] = n;
    }
    return out;
}

async function token(fetchFn) {
    const r = await fetchFn(META + 'token?scopes=https://www.googleapis.com/auth/spreadsheets', { headers: { 'Metadata-Flavor': 'Google' } });
    if (!r.ok) throw new Error('sin-token');
    return (await r.json()).access_token;
}
async function correoCuenta(fetchFn) {
    try { const r = await fetchFn(META + 'email', { headers: { 'Metadata-Flavor': 'Google' } }); if (r.ok) return (await r.text()).trim() || '659635134153-compute@developer.gserviceaccount.com'; } catch (_) {}
    return '659635134153-compute@developer.gserviceaccount.com';
}

// ── DETALLE DEL DÍA (31 dic 2026, pedido de Johan) ─────────────────────────────────────────────────────────────
// Además de las filas E y S, cada día se escribe en la pestaña «Detalle» de la misma hoja: el resumen de ventas, el
// conteo del efectivo y cada gasto (categoría, detalle, cuenta, de dónde salió y monto). Así se puede revisar el cuadre
// completo sin entrar a Fodexa. Al volver a llenar un día, sus filas se reemplazan (no se duplican).
const TAB_DETALLE = 'Detalle';
const CABECERA_DETALLE = ['Fecha', 'Día', 'Tipo', 'Hora', 'Categoría', 'Detalle', 'Cuenta', 'De dónde', 'Monto'];
const MAX_GASTOS = 400;
const _txt = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const _monto = (v) => { const n = Math.round(Number(v) || 0); if (n < -1e9 || n > 1e9) throw new Error('monto-invalido'); return n; };
const _diaSemana = (dia) => ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(`${dia}T12:00:00Z`).getUTCDay()];

function limpiarDetalle(d) {
    if (!d || typeof d !== 'object') return null;
    const gastos = (Array.isArray(d.gastos) ? d.gastos : []).slice(0, MAX_GASTOS).map((g) => ({
        hora: _txt(g?.hora, 5), categoria: _txt(g?.categoria, 60), detalle: _txt(g?.detalle, 160),
        cuenta: _txt(g?.cuenta, 40), origen: _txt(g?.origen, 30), monto: Math.abs(_monto(g?.monto))
    }));
    const c = d.conteo && typeof d.conteo === 'object' ? d.conteo : null;
    const conteo = c ? { esperado: _monto(c.esperado), contado: _monto(c.contado), diferencia: _monto(c.diferencia) } : null;
    return { pedidos: Math.max(0, Math.round(Number(d.pedidos) || 0)), cierres: Math.max(0, Math.round(Number(d.cierres) || 0)), conteo, gastos };
}

// Filas de la pestaña Detalle para un día (Monto: ventas en positivo, gastos en negativo, conteo = diferencia).
function filasDetalle(dia, ventas, det) {
    const ds = _diaSemana(dia);
    const filas = [[dia, ds, 'Ventas', '', 'Ventas del día', `${det.pedidos} pedido${det.pedidos === 1 ? '' : 's'} · ${det.cierres} cierre${det.cierres === 1 ? '' : 's'}`, '', '', ventas]];
    if (!det.cierres) filas.push([dia, ds, 'Conteo', '', 'Efectivo contado', 'Sin cierre de caja este día', '', '', '']);
    else if (det.conteo) {
        const dif = det.conteo.diferencia;
        const estado = dif === 0 ? 'Cuadra exacto' : dif < 0 ? `Faltaron $${(-dif).toLocaleString('es-CO')}` : `Sobraron $${dif.toLocaleString('es-CO')}`;
        filas.push([dia, ds, 'Conteo', '', 'Efectivo contado', `Esperado $${det.conteo.esperado.toLocaleString('es-CO')} · Contado $${det.conteo.contado.toLocaleString('es-CO')} · ${estado}`, 'Efectivo', 'Cajón', dif]);
    } else filas.push([dia, ds, 'Conteo', '', 'Efectivo contado', 'No se contó el efectivo al cerrar', 'Efectivo', 'Cajón', '']);
    det.gastos.forEach((g) => filas.push([dia, ds, 'Gasto', g.hora, g.categoria, g.detalle, g.cuenta, g.origen, -g.monto]));
    return filas;
}

async function escribirDetalle({ api, auth, fetchFn, dia, ventas, det }) {
    const meta = await fetchFn(api + '?fields=' + encodeURIComponent('sheets.properties.title'), { headers: auth });
    if (!meta.ok) return { ok: false, error: 'detalle-leer' };
    const titulos = ((await meta.json()).sheets || []).map((s) => s?.properties?.title);
    if (!titulos.includes(TAB_DETALLE)) {
        const r = await fetchFn(api + ':batchUpdate', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
            body: JSON.stringify({ requests: [{ addSheet: { properties: { title: TAB_DETALLE, gridProperties: { frozenRowCount: 1 } } } }] }) });
        if (!r.ok) return { ok: false, error: 'detalle-crear' };
    }
    const rango = (a) => encodeURIComponent(`${TAB_DETALLE}!${a}`);
    const r1 = await fetchFn(api + '/values/' + rango('A2:I'), { headers: auth });
    if (!r1.ok) return { ok: false, error: 'detalle-leer' };
    const viejas = ((await r1.json()).values || []).filter((f) => String(f?.[0] || '') && String(f[0]) !== dia);
    const todas = [...viejas, ...filasDetalle(dia, ventas, det)]
        .map((f, i) => ({ f, i })).sort((a, b) => String(a.f[0]).localeCompare(String(b.f[0])) || a.i - b.i).map((x) => x.f);
    const r2 = await fetchFn(api + '/values/' + rango('A2:I') + ':clear', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: '{}' });
    if (!r2.ok) return { ok: false, error: 'detalle-escribir' };
    const r3 = await fetchFn(api + '/values:batchUpdate', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ valueInputOption: 'RAW', data: [
            { range: `${TAB_DETALLE}!A1:I1`, values: [CABECERA_DETALLE] },
            ...(todas.length ? [{ range: `${TAB_DETALLE}!A2:I${todas.length + 1}`, values: todas }] : [])
        ] }) });
    if (!r3.ok) return { ok: false, error: 'detalle-escribir' };
    return { ok: true, filas: filasDetalle(dia, ventas, det).length };
}

async function llenar(filaIn, { fetchFn = fetch } = {}) {
    const fila = limpiarFila(filaIn);
    const det = limpiarDetalle(filaIn?.detalle);
    const hoja = hojaDe(fila.dia);
    if (!hoja) return { ok: false, error: 'fuera-de-rango' };
    const tk = await token(fetchFn);
    const api = 'https://sheets.googleapis.com/v4/spreadsheets/' + hoja.id;
    const auth = { Authorization: 'Bearer ' + tk };
    const r1 = await fetchFn(api + '/values/' + encodeURIComponent(hoja.tab + '!A1:F200'), { headers: auth });
    if (r1.status === 403 || r1.status === 404) return { ok: false, error: 'sin-permiso', correo: await correoCuenta(fetchFn) };
    if (!r1.ok) return { ok: false, error: 'leer' };
    const fil = buscarFila((await r1.json()).values || [], fila.dia);
    if (!fil) return { ok: false, error: 'sin-fila' };
    const v = (n) => (n ? n : '');
    const r2 = await fetchFn(api + '/values:batchUpdate', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: [
            { range: `${hoja.tab}!C${fil}:F${fil}`, values: [[v(fila.ventas), v(fila.ef), v(fila.bc), v(fila.nq)]] },
            { range: `${hoja.tab}!D${fil + 1}:F${fil + 1}`, values: [[v(fila.sef), v(fila.sbc), v(fila.snq)]] }
        ] })
    });
    if (r2.status === 403) return { ok: false, error: 'sin-permiso', correo: await correoCuenta(fetchFn) };
    if (!r2.ok) return { ok: false, error: 'escribir' };
    const r3 = await fetchFn(api + '/values/' + encodeURIComponent(`${hoja.tab}!A${fil}:F${fil + 1}`), { headers: auth });
    const leido = r3.ok ? ((await r3.json()).values || []) : [];
    // El detalle es un extra: si falla, las filas E y S ya quedaron y se avisa aparte.
    let detalle = null;
    if (det) {
        try { detalle = await escribirDetalle({ api, auth, fetchFn, dia: fila.dia, ventas: fila.ventas, det }); }
        catch (err) { detalle = { ok: false, error: 'detalle-escribir' }; console.error('roalCaja.detalle:', err?.message || err); }
    }
    return { ok: true, hojaId: hoja.id, tab: hoja.tab, fila: fil, leido, ...(detalle ? { detalle } : {}) };
}


// ── CIERRE DE MES (2 ene 2027, pedido de Johan) ────────────────────────────────────────────────────────────────
// Al cerrar el mes en Fodexa (Finanzas › Cierre de mes) se escribe en la pestaña «Cierre de mes» de la hoja del año:
// Mes · Sección · Concepto · Monto · Nota (resumen, gastos por tipo, sueldos, proveedores, pagos fijos, lo que quedó y
// el reparto de la utilidad). Al volver a mandar un mes, sus filas se reemplazan (no se duplican).
const TAB_CIERRE_MES = 'Cierre de mes';
const CABECERA_CIERRE_MES = ['Mes', 'Sección', 'Concepto', 'Monto', 'Nota'];
const MAX_FILAS_MES = 400;

function limpiarCierreMes(d) {
    const mes = String(d?.mes || '');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error('mes-invalido');
    const filas = (Array.isArray(d?.filas) ? d.filas : []).slice(0, MAX_FILAS_MES).map((f) => {
        const monto = f?.[2] === '' || f?.[2] === null || f?.[2] === undefined ? '' : _monto(f[2]);
        return [mes, _txt(f?.[0], 40), _txt(f?.[1], 80), monto, _txt(f?.[3], 120)];
    }).filter((f) => f[1] && f[2]);
    if (!filas.length) throw new Error('sin-filas');
    return { mes, filas };
}

async function llenarCierreMes(dIn, { fetchFn = fetch } = {}) {
    const { mes, filas } = limpiarCierreMes(dIn);
    const hoja = hojaDe(`${mes}-28`);
    if (!hoja) return { ok: false, error: 'fuera-de-rango' };
    const tk = await token(fetchFn);
    const api = 'https://sheets.googleapis.com/v4/spreadsheets/' + hoja.id;
    const auth = { Authorization: 'Bearer ' + tk };
    const meta = await fetchFn(api + '?fields=' + encodeURIComponent('sheets.properties.title'), { headers: auth });
    if (meta.status === 403 || meta.status === 404) return { ok: false, error: 'sin-permiso', correo: await correoCuenta(fetchFn) };
    if (!meta.ok) return { ok: false, error: 'leer' };
    const titulos = ((await meta.json()).sheets || []).map((s) => s?.properties?.title);
    if (!titulos.includes(TAB_CIERRE_MES)) {
        const r = await fetchFn(api + ':batchUpdate', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
            body: JSON.stringify({ requests: [{ addSheet: { properties: { title: TAB_CIERRE_MES, gridProperties: { frozenRowCount: 1 } } } }] }) });
        if (r.status === 403) return { ok: false, error: 'sin-permiso', correo: await correoCuenta(fetchFn) };
        if (!r.ok) return { ok: false, error: 'crear' };
    }
    const rango = (a) => encodeURIComponent(`${TAB_CIERRE_MES}!${a}`);
    const r1 = await fetchFn(api + '/values/' + rango('A2:E'), { headers: auth });
    if (!r1.ok) return { ok: false, error: 'leer' };
    const viejas = ((await r1.json()).values || []).filter((f) => String(f?.[0] || '') && String(f[0]) !== mes);
    const todas = [...viejas, ...filas].map((f, i) => ({ f, i })).sort((a, b) => String(a.f[0]).localeCompare(String(b.f[0])) || a.i - b.i).map((x) => x.f);
    const r2 = await fetchFn(api + '/values/' + rango('A2:E') + ':clear', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: '{}' });
    if (!r2.ok) return { ok: false, error: 'escribir' };
    const r3 = await fetchFn(api + '/values:batchUpdate', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ valueInputOption: 'RAW', data: [
            { range: `${TAB_CIERRE_MES}!A1:E1`, values: [CABECERA_CIERRE_MES] },
            { range: `${TAB_CIERRE_MES}!A2:E${todas.length + 1}`, values: todas }
        ] }) });
    if (r3.status === 403) return { ok: false, error: 'sin-permiso', correo: await correoCuenta(fetchFn) };
    if (!r3.ok) return { ok: false, error: 'escribir' };
    return { ok: true, hojaId: hoja.id, tab: TAB_CIERRE_MES, filas: filas.length };
}

// Mes anterior al día de hoy en Bogotá ('2027-01-01' → '2026-12').
function mesAnterior(diaBogota) {
    const d = new Date(`${String(diaBogota).slice(0, 7)}-15T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 7);
}

module.exports = { llenar, llenarCierreMes, limpiarCierreMes, mesAnterior, hojaDe, buscarFila, limpiarFila, limpiarDetalle, filasDetalle, HOJA_PRUEBA, HOJA_2027, TAB_DETALLE, TAB_CIERRE_MES };
