// Genera historias 1080x1920 de "Tu 2026 en ROAL" (sin botones; hueco para el sticker de enlace).
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const raiz = path.resolve(import.meta.dirname, '../..');
const U = (p) => pathToFileURL(path.join(raiz, p)).href;
const V = [
  { id: 'a', foto: 'postales-img/p01.webp', k: 'Ya está listo', n: 'TU 2026', t: 'EN ROAL', s: 'Así nos comimos el año' },
  { id: 'b', foto: 'postales-img/p07.webp', k: '¿Cuántas veces pediste?', n: 'TU 2026', t: 'EN ROAL', s: 'Descúbrelo en tu resumen' },
  { id: 'c', foto: 'postales-img/p25.webp', k: '¿Qué burger eres?', n: 'TU 2026', t: 'EN ROAL', s: 'Tu perfil de antojos te espera' },
];
const html = (v) => `<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@400;600&display=swap" rel=stylesheet>
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#1b120b;font-family:Poppins}
.f{position:absolute;inset:0;background:url(${U(v.foto)}) center/cover}
.g{position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.25) 30%,rgba(0,0,0,.55) 62%,rgba(0,0,0,.9) 100%)}
.logo{position:absolute;left:86px;top:250px;height:70px}
.b{position:absolute;left:86px;right:86px;top:400px}
.k{font:600 76px/1.1 Poppins;color:#fff}.n{font:400 290px/1 Anton;white-space:nowrap;color:#fe6b00;letter-spacing:4px;margin-top:10px}
.t{font:400 150px/1 Anton;color:#fff;letter-spacing:3px}.s{font:400 54px/1.2 Poppins;color:#fff;margin-top:34px}
.fl{position:absolute;left:86px;right:86px;top:1390px;display:flex;gap:28px}.fl div{flex:1;padding:36px 16px;text-align:center;font:400 54px/1.1 Anton;letter-spacing:2px;border-radius:26px}.fl .o{color:#fff;background:linear-gradient(180deg,#ff8a2a 0%,#fe6b00 50%,#e05a00 100%);box-shadow:inset 0 4px 0 rgba(255,255,255,.45),inset 0 -8px 0 rgba(0,0,0,.22),0 12px 0 #a34100,0 22px 34px rgba(0,0,0,.55)}.fl .w{color:#3f190b;background:linear-gradient(180deg,#fff 0%,#f4efe9 55%,#d9d1c8 100%);box-shadow:inset 0 4px 0 #fff,inset 0 -8px 0 rgba(0,0,0,.12),0 12px 0 #a69d93,0 22px 34px rgba(0,0,0,.55)}.fl small{display:block;font:600 33px Poppins;letter-spacing:0;margin-top:12px}.fl .o small{color:#fff}.fl .w small{color:#fe6b00}
.br{position:absolute;inset:4px;border:8px solid #fff;border-radius:36px}</style>
<div class=f></div><div class=g></div><img class=logo src="${U('branding/logo/roal-logo-horizontal-blanco.webp')}">
<div class=b><div class=k>${v.k}</div><div class=n>${v.n}</div><div class=t>${v.t}</div><div class=s>${v.s}</div></div>
<div class=fl><div class=o>DESCÚBRELO EN NUESTRA WEB<small>www.roalburger.com</small></div><div class=w>TAMBIÉN EN<br>PLAY STORE<small>Busca ROAL BURGER</small></div></div><div class=br></div>`;
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const v of V) { fs.writeFileSync(path.join(raiz,'branding/piezas/_tmp.html'),html(v)); await p.goto(U('branding/piezas/_tmp.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(raiz, `branding/piezas/historia-tu2026-${v.id}.png`) }); }
await b.close();
