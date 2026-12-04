// Solo LECTURA. Prueba el motor del Wrapped 2026 con los pedidos reales y muestra un resumen en TU pantalla (no escribe nada).
// Uso:  node herramientas/wrapped-prueba.mjs            → resumen general + 3 ejemplos
//       node herramientas/wrapped-prueba.mjs 3001234567 → los datos de ese cliente
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { calcularWrapped } = require('../functions/wrapped.js');

const PROJECT = 'roal-burger-menu';
const token = execSync('gcloud auth print-access-token --account=nodusestudio@gmail.com', { encoding: 'utf8', shell: true }).trim();
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

const dec = (v) => {
  if (v == null) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]));
  return null;
};
const doc = (d) => ({ id: d.name.split('/').pop(), ...dec({ mapValue: { fields: d.fields || {} } }) });

async function consulta(col, desdeIso) {
  const r = await fetch(`${BASE}:runQuery`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: desdeIso } } } } })
  });
  if (!r.ok) throw new Error(col + ' ' + r.status + ' ' + (await r.text()).slice(0, 300));
  return (await r.json()).filter((x) => x.document).map((x) => doc(x.document));
}
async function coleccion(col) {
  const out = []; let pageToken = '';
  do {
    const r = await fetch(`${BASE}/${col}?pageSize=300${pageToken ? '&pageToken=' + pageToken : ''}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(col + ' ' + r.status);
    const j = await r.json(); (j.documents || []).forEach((d) => out.push(doc(d))); pageToken = j.nextPageToken || '';
  } while (pageToken);
  return out;
}

const [arc, act, prods] = await Promise.all([consulta('pedidos_archivados', '2025-01-01T00:00:00Z'), consulta('pedidos', '2025-01-01T00:00:00Z'), coleccion('productos')]);
const mapa = new Map(); [...arc, ...act].forEach((o) => mapa.set(o.id, o));
const catalogo = prods.filter((p) => p.nombre).map((p) => ({ name: p.nombre, category: p.categoria || '' }));
const res = calcularWrapped([...mapa.values()], { catalogo });
const lista = [...res.values()].sort((a, b) => b.pedidos - a.pedidos);

const linea = (c) => `${c.nombre || '(sin nombre)'} · ${c.pedidos} pedidos (top ${c.topPct} %) · fav: ${c.favorito ? `${c.favorito.nombre} ×${c.favorito.veces}` : '—'} · día: ${c.dia ? c.dia.nombre : '—'} · primer pedido ${c.primerPedido.texto} (${c.diasAmistad} días) · probó ${c.probados}/${c.total} · ${c.arquetipo.titulo} ${c.arquetipo.sub}`;
const tel = (process.argv[2] || '').replace(/\D/g, '').slice(-10);
if (tel) { const c = res.get(tel); console.log(c ? linea(c) : 'Ese cliente no tiene Wrapped (menos de 2 pedidos en 2026 o no existe).'); process.exit(0); }

const cnt = (f) => { const m = new Map(); lista.forEach((c) => { const k = f(c); m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
console.log(`\nPedidos leídos: ${mapa.size} · productos en catálogo: ${catalogo.length}`);
console.log(`Clientes con Wrapped 2026 (2+ pedidos): ${lista.length}`);
console.log(`Sin favorito (solo combos/bebidas): ${lista.filter((c) => !c.favorito).length} · sin nombre: ${lista.filter((c) => !c.nombre).length}`);
console.log(`Catálogo "platos" (Y de "probaste X de Y"): ${lista[0] ? lista[0].total : 0}`);
console.log('\nPerfiles:', cnt((c) => `${c.arquetipo.titulo} ${c.arquetipo.sub}`).map(([k, n]) => `${k}: ${n}`).join(' | '));
console.log('Días favoritos:', cnt((c) => (c.dia ? c.dia.nombre : '—')).map(([k, n]) => `${k}: ${n}`).join(' | '));
console.log('Favoritos más comunes:', cnt((c) => (c.favorito ? c.favorito.nombre : '—')).slice(0, 6).map(([k, n]) => `${k}: ${n}`).join(' | '));
console.log('\nEjemplos (los 3 que más pidieron):');
lista.slice(0, 3).forEach((c) => console.log(' · ' + linea(c)));
