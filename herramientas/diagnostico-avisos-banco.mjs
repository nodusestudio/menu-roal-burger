// Diagnóstico de retraso de avisos Bancolombia (solo lectura). Uso: node herramientas/diagnostico-avisos-banco.mjs
import { execSync } from 'node:child_process';
const T = execSync('gcloud auth print-access-token --account=nodusestudio@gmail.com').toString().trim();
const B = 'https://firestore.googleapis.com/v1/projects/roal-burger-menu/databases/(default)/documents';
const h = { Authorization: 'Bearer ' + T, 'content-type': 'application/json' };

const g = await (await fetch(B + '/servidor_privado/gmail_banco', { headers: h })).json();
const f = g.fields || {};
const ms = (k) => (f[k] ? Number(f[k].integerValue || f[k].doubleValue) : 0);
const fecha = (n) => (n ? new Date(n).toLocaleString('es-CO', { timeZone: 'America/Bogota' }) : 'nunca');
console.log('Gmail push: autorizado =', !!f.refreshToken, '| watch vence =', fecha(ms('watchVence')), '| renovado =', fecha(ms('watchEn')), '| último push =', fecha(ms('ultimoPushMs')));
console.log('Watch', ms('watchVence') > Date.now() ? 'VIGENTE' : 'VENCIDO (los avisos instantáneos NO llegan)');

const q = { structuredQuery: { from: [{ collectionId: 'avisos_banco' }], orderBy: [{ field: { fieldPath: 'creadoEn' }, direction: 'DESCENDING' }], limit: 20 } };
const r = await (await fetch(B + ':runQuery', { method: 'POST', headers: h, body: JSON.stringify(q) })).json();
console.log('\nÚltimos avisos (retraso = hora registrada − hora del correo):');
for (const x of r) {
  const d = x.document?.fields; if (!d) continue;
  const c = new Date(d.creadoEn.timestampValue).getTime();
  const m = d.correoMs ? Number(d.correoMs.integerValue) : 0;
  console.log(fecha(c), '| $' + (d.monto?.integerValue || d.monto?.doubleValue), '|', m ? Math.round((c - m) / 1000) + ' s' : 'sin hora de correo (vía Apps Script)', d.silencioso ? '| silencioso' : '');
}
