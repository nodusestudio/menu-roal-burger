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

async function llenar(filaIn, { fetchFn = fetch } = {}) {
    const fila = limpiarFila(filaIn);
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
    return { ok: true, hojaId: hoja.id, tab: hoja.tab, fila: fil, leido };
}

module.exports = { llenar, hojaDe, buscarFila, limpiarFila, HOJA_PRUEBA, HOJA_2027 };
