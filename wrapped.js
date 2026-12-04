/* "Tu 2026 en ROAL" — página pública /wrapped?t=TOKEN. Archivo estático: no pasa por el build.
 * Los datos los entrega la Cloud Function wrappedVer (sin teléfono). Sin token, si el cliente tiene sesión, wrappedMio le da el suyo.
 * Cada tarjeta se DIBUJA en un canvas 1080×1920: el mismo dibujo se ve en pantalla y se guarda/comparte como imagen (sin librerías).
 * Diseño aprobado 2026-12-04: paisajes de /postales-img + capa negra degradada, Anton (números/títulos) + Poppins (textos),
 * borde blanco, sin dinero, sin puntos y sin regalo. Las palabras NUNCA se cortan: el tamaño se reduce hasta que cabe. */
(function () {
    'use strict';
    const W = 1080, H = 1920, PAD = 86;
    const $ = (id) => document.getElementById(id);
    const cv = $('cv'), ctx = cv.getContext('2d');
    let slides = [], idx = 0, token = '', funciones = null;
    const imgs = new Map();

    function cargarImg(src) {
        if (imgs.has(src)) return imgs.get(src);
        const p = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
        imgs.set(src, p); return p;
    }
    const msg = (titulo, texto) => {
        $('stage').hidden = true; $('acts').hidden = true;
        const m = $('msg'); m.hidden = false;
        m.innerHTML = `<b></b><span></span><div style="margin-top:14px"><a class="btn menu" style="display:flex" href="/?menu=1">Ir al menú</a></div>`;
        m.querySelector('b').textContent = titulo; m.querySelector('span').textContent = texto;
    };
    const evento = (ev) => { if (!funciones || !token) return; funciones.httpsCallable('wrappedVer')({ t: token, evento: ev }).catch(() => {}); };

    // ── Contenido de las 7 tarjetas (sin dinero, sin puntos, sin regalo). Se omiten las que no aplican (sin favorito / sin día). ──
    function armarSlides(d) {
        const L = [];
        if (d.pedidos === 1) { // un solo pedido: un resumen completo en una sola tarjeta
            const f = d.favorito && d.favorito.nombre;
            L.push({ k: d.nombre ? `${d.nombre}, tu 2026 en ROAL` : 'Tu 2026 en ROAL', n: f ? String(d.favorito.nombre).toUpperCase() : '1 PEDIDO', t: d.primerPedido ? `EL ${d.primerPedido.texto}` : '', s: f ? 'Así empezó tu historia con nosotros. ¡Todavía te falta mucho menú por probar!' : 'Así empezó tu historia con nosotros. ¡Todavía te falta mucho menú por probar!', foto: (d.favorito && d.favorito.foto) || 'postales-img/p01.webp' });
            return L;
        }
        L.push({ k: d.nombre ? `${d.nombre}, esto fue` : 'Esto fue', n: 'TU 2026', t: 'EN ROAL', s: 'Así nos comimos el año', foto: 'postales-img/p01.webp' });
        L.push({ k: 'Este año nos pediste', n: String(d.pedidos), t: d.pedidos === 1 ? 'VEZ' : 'VECES', s: `Top ${d.topPct} % de nuestros clientes`, foto: 'postales-img/p07.webp' });
        if (d.favorito && d.favorito.nombre) L.push({ k: 'Tu favorito', n: String(d.favorito.nombre).toUpperCase(), t: '', s: `Lo has pedido ${d.favorito.veces} ${d.favorito.veces === 1 ? 'vez' : 'veces'} este año`, foto: d.favorito.foto || 'postales-img/p17.webp' });
        if (d.dia && d.dia.nombre) L.push({ k: 'Tu día de antojos', n: d.dia.nombre, t: '', s: 'Es el día en que más consumes tus antojos con nosotros', foto: 'postales-img/p21.webp' });
        if (d.primerPedido) L.push({ k: 'Nos conocimos el', n: d.primerPedido.texto, t: `${d.diasAmistad} DÍAS`, s: 'de amistad y contando', foto: 'postales-img/p23.webp' });
        if (d.total > 0) L.push({ k: 'Probaste', n: `${d.probados} DE ${d.total}`, t: 'PRODUCTOS', s: d.probados / d.total >= 0.6 ? 'Casi te comes todo el menú. ¡Eres un explorador!' : 'Todavía te falta mucho menú por recorrer', foto: 'postales-img/p29.webp' });
        if (d.arquetipo) L.push({ k: 'Tu perfil 2026', n: d.arquetipo.titulo, t: d.arquetipo.sub, s: 'Pides lo que te gusta y vuelves por más', foto: 'postales-img/p25.webp' });
        return L;
    }

    // ── Dibujo ──
    function ajustar(texto, fuente, maxPx, minPx, ancho) { // reduce la letra hasta que la línea más ancha cabe (nunca se corta una palabra)
        let px = maxPx;
        for (; px > minPx; px -= 2) { ctx.font = fuente(px); if (ctx.measureText(texto).width <= ancho) break; }
        return px;
    }
    function envolver(texto, ancho) {
        const out = []; let linea = '';
        String(texto).split(/\s+/).forEach((w) => { const t = linea ? `${linea} ${w}` : w; if (ctx.measureText(t).width > ancho && linea) { out.push(linea); linea = w; } else linea = t; });
        if (linea) out.push(linea); return out;
    }
    function cover(img) { const r = Math.max(W / img.width, H / img.height), dw = img.width * r, dh = img.height * r; ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh); }

    async function dibujar(s, logo) {
        const ancho = W - PAD * 2;
        ctx.save(); ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#1b120b'; ctx.fillRect(0, 0, W, H);
        const foto = await cargarImg(s.foto); if (foto) cover(foto);
        const g = ctx.createLinearGradient(0, H, 0, 0);
        g.addColorStop(0, 'rgba(0,0,0,.96)'); g.addColorStop(.42, 'rgba(0,0,0,.8)'); g.addColorStop(.72, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

        // Bloques de texto, alineados abajo (de abajo hacia arriba).
        const bloques = [];
        ctx.letterSpacing = '0px';
        if (s.k) { ctx.font = '600 82px Poppins, sans-serif'; bloques.push({ lineas: envolver(s.k, ancho), font: '600 82px Poppins, sans-serif', color: 'rgba(255,255,255,.92)', lh: 107, gap: 11, ls: '0px' }); }
        const palabras = s.n.split(' ');
        const partido = palabras.length > 1 && s.n.length > 9 ? palabras : [s.n]; // nombres largos en dos renglones, nunca cortando una palabra
        let pxN = 345; ctx.letterSpacing = '4px';
        partido.forEach((ln) => { pxN = Math.min(pxN, ajustar(ln, (p) => `400 ${p}px Anton, Impact, sans-serif`, 345, 80, ancho)); });
        bloques.push({ lineas: partido, font: `400 ${pxN}px Anton, Impact, sans-serif`, color: '#FE6B00', lh: pxN * 1.0, gap: 0, ls: '4px' });
        if (s.t) { ctx.letterSpacing = '3px'; const pxT = ajustar(s.t, (p) => `400 ${p}px Anton, Impact, sans-serif`, 184, 60, ancho); bloques.push({ lineas: [s.t], font: `400 ${pxT}px Anton, Impact, sans-serif`, color: '#ffffff', lh: pxT * 1.05, gap: 11, ls: '3px' }); }
        ctx.letterSpacing = '0px'; ctx.font = '400 73px Poppins, sans-serif';
        bloques.push({ lineas: envolver(s.s, ancho), font: '400 73px Poppins, sans-serif', color: 'rgba(255,255,255,.92)', lh: 102, gap: 32, ls: '0px' });
        let total = 0; bloques.forEach((b) => { total += b.gap + b.lineas.length * b.lh; });
        let y = H - PAD - total;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        bloques.forEach((b) => { y += b.gap; ctx.font = b.font; ctx.fillStyle = b.color; ctx.letterSpacing = b.ls; b.lineas.forEach((ln) => { ctx.fillText(ln, PAD, y + b.lh / 2); y += b.lh; }); });

        // Encabezado: logo blanco + año.
        ctx.letterSpacing = '0px';
        if (logo) { const h = 64, w = logo.width * (h / logo.height); ctx.drawImage(logo, PAD, 56, w, h); }
        ctx.font = '600 34px Poppins, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.letterSpacing = '4px'; ctx.fillText('2026', W - PAD, 88);
        // Borde blanco (fondo oscuro → borde blanco).
        ctx.letterSpacing = '0px'; ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff';
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(4, 4, W - 8, H - 8, 36); else ctx.rect(4, 4, W - 8, H - 8); ctx.stroke();
        ctx.restore();
    }

    async function mostrar(i) {
        idx = Math.max(0, Math.min(slides.length - 1, i));
        const logo = await cargarImg('branding/logo/roal-logo-horizontal-blanco.webp');
        await dibujar(slides[idx], logo);
        $('prog').innerHTML = slides.map((_, j) => `<i class="${j <= idx ? 'on' : ''}"></i>`).join('');
    }
    async function aBlob() { return new Promise((ok) => cv.toBlob(ok, 'image/png')); }
    const tip = (t) => { $('tip').textContent = t; setTimeout(() => { if ($('tip').textContent === t) $('tip').textContent = ''; }, 4000); };

    async function guardar() {
        const blob = await aBlob(); if (!blob) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `roal-2026-${idx + 1}.png`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        evento('guardar'); tip('Imagen guardada. Búscala en tus descargas o en tu galería.');
    }
    async function compartir() {
        const blob = await aBlob(); if (!blob) return;
        const file = new File([blob], `roal-2026-${idx + 1}.png`, { type: 'image/png' });
        try {
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], text: 'Mi 2026 en ROAL BURGER 🍔 @roalburger' });
                evento('compartir'); return;
            }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        await guardar(); tip('Imagen guardada: ábrela en Instagram y publícala etiquetando a @roalburger.');
        evento('compartir');
    }

    async function iniciar(d) {
        slides = armarSlides(d);
        try { await Promise.all([document.fonts.load('400 100px Anton'), document.fonts.load('600 40px Poppins'), document.fonts.load('400 40px Poppins')]); } catch (_) { /* sigue con la letra de respaldo */ }
        $('msg').hidden = true; $('stage').hidden = false; $('acts').hidden = false;
        await mostrar(0);
        // Precarga el resto para pasar de tarjeta sin espera.
        slides.forEach((s) => cargarImg(s.foto));
        $('prev').addEventListener('click', () => mostrar(idx - 1));
        $('next').addEventListener('click', () => mostrar(idx + 1));
        $('guardar').addEventListener('click', guardar);
        $('compartir').addEventListener('click', compartir);
        document.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') mostrar(idx + 1); if (e.key === 'ArrowLeft') mostrar(idx - 1); });
        let x0 = null;
        $('stage').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
        $('stage').addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) mostrar(idx + (dx < 0 ? 1 : -1)); }, { passive: true });
        evento('vista');
    }

    async function arrancar() {
        try {
            if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
            funciones = firebase.app().functions('us-central1');
        } catch (_) { return msg('Sin conexión', 'No pudimos cargar tu resumen. Intenta de nuevo en un momento.'); }
        const qs = new URLSearchParams(location.search);
        if (qs.get('demo') === '1') { // vista de prueba con datos inventados (no toca el servidor)
            return iniciar({ nombre: 'Camila', pedidos: 14, topPct: 8, favorito: { nombre: 'Pepito Urbano', veces: 9, foto: '/productos-img/pepitos-urbano.webp' }, dia: { nombre: 'VIERNES' }, primerPedido: { texto: '12 MARZO' }, diasAmistad: 267, probados: 6, total: 22, arquetipo: { titulo: 'PEPITERO', sub: 'FIEL' } });
        }
        token = (qs.get('t') || '').trim();
        if (!token) { // sin enlace: si el cliente tiene sesión, su token sale de su cuenta
            token = await new Promise((ok) => {
                const off = firebase.auth().onAuthStateChanged(async (u) => {
                    off(); if (!u) return ok('');
                    try { const r = await funciones.httpsCallable('wrappedMio')({}); ok(r.data && r.data.tiene ? r.data.token : ''); } catch (_) { ok(''); }
                });
            });
        }
        if (!token) return msg('Tu 2026 en ROAL', 'Para ver tu resumen entra al menú con tu celular o abre el enlace que te enviamos. Se necesitan al menos 2 pedidos en 2026.');
        try {
            const r = await funciones.httpsCallable('wrappedVer')({ t: token });
            iniciar(r.data);
        } catch (e) {
            msg('Resumen no disponible', e && e.code === 'functions/not-found' ? 'Este enlace no corresponde a ningún resumen. Revisa que esté completo.' : 'No pudimos cargar tu resumen. Intenta de nuevo en un momento.');
        }
    }
    window.addEventListener('load', arrancar);
})();
