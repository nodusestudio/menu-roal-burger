/* Entrada "Tu 2026 en ROAL": pantalla de bienvenida que se muestra al abrir el menú del 4 al 31 de diciembre de 2026 (hora Colombia).
 * Diseño aprobado 2026-12-04: fondo naranja liso, logo blanco, banner paisaje con capa negra, "Ver mi resumen" y debajo "Ir al menú" y "Ver redes".
 * Archivo estático e independiente: si algo falla aquí NO se rompe el menú (todo va dentro de try/catch y el menú no depende de este archivo).
 * Pruebas: ?wrapped=1 la fuerza fuera de fechas; ?menu=1 la salta. "Ir al menú" la oculta el resto de la sesión. */
(function () {
    'use strict';
    try {
        const qs = new URLSearchParams(location.search);
        const forzar = qs.get('wrapped') === '1';
        const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
        if (!forzar && !(hoy >= '2026-12-04' && hoy <= '2026-12-31')) { document.documentElement.classList.remove('wr-pre'); return; }
        if (qs.get('menu') === '1') { document.documentElement.classList.remove('wr-pre'); return; }
        const LLAVE = 'roalWrappedVisto';
        try { if (!forzar && sessionStorage.getItem(LLAVE) === '1') { document.documentElement.classList.remove('wr-pre'); return; } } catch (_) { /* sin sessionStorage: se muestra */ }

        const css = document.createElement('style');
        css.textContent = `
#wrEntrada{position:fixed;inset:0;z-index:2147482000;background:#ff7a00;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;justify-content:center;padding:16px 14px max(18px,env(safe-area-inset-bottom));font-family:'Poppins',system-ui,sans-serif;color:#f3ece0}
#wrEntrada *{box-sizing:border-box}
#wrEntrada .wr-col{width:100%;max-width:420px;margin:auto 0;display:flex;flex-direction:column;gap:12px}
#wrEntrada .wr-logo{height:44px;width:auto;display:block;margin:0 auto}
#wrEntrada .wr-ban{position:relative;border:2px solid #fff;border-radius:9px;overflow:hidden;padding:22px 18px 18px;min-height:420px;display:flex;flex-direction:column;align-items:center;text-align:center;color:#fff;background:#1b120b center/cover no-repeat}
#wrEntrada .wr-ban:before{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.95) 0%,rgba(0,0,0,.78) 50%,rgba(0,0,0,.45) 100%)}
#wrEntrada .wr-ban>*{position:relative}
#wrEntrada .wr-tag{font:600 11px 'Poppins',sans-serif;letter-spacing:.18em;color:#ff7a00;text-transform:uppercase}
#wrEntrada .wr-tit{font:400 clamp(44px,15vw,60px)/1 'Anton',Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:8px 0 10px}
#wrEntrada .wr-sub{font:400 13px/1.45 'Poppins',sans-serif;max-width:250px;opacity:.92}
#wrEntrada .wr-fan{position:relative;width:200px;height:140px;margin:16px 0 14px;flex:none}
#wrEntrada .wr-fan i{position:absolute;top:0;width:84px;height:140px;border:2px solid #fff;border-radius:9px;background:center/cover}
#wrEntrada .wr-cta{margin-top:auto;width:100%;min-height:50px;display:flex;align-items:center;justify-content:center;padding:6px 10px;background:#ff7a00;color:#f3ece0;border:2px solid #fff;border-radius:9px;font:400 19px 'Anton',Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
#wrEntrada .wr-nota{margin-top:auto;width:100%;font:400 13px/1.4 'Poppins',sans-serif;padding:10px;border:2px solid #fff;border-radius:9px;background:rgba(255,255,255,.12)}
#wrEntrada .wr-btns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#wrEntrada .wr-btn{min-height:50px;display:flex;align-items:center;justify-content:center;padding:6px 10px;border:2px solid #fff;border-radius:9px;font:400 17px 'Anton',Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#f3ece0;background:rgba(255,255,255,.14);cursor:pointer;text-decoration:none}
#wrEntrada .wr-btn.menu{background:#1b120b}`;
        document.head.appendChild(css);

        const fonts = document.createElement('link'); fonts.rel = 'stylesheet';
        fonts.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@400;600&display=swap';
        document.head.appendChild(fonts);

        const ov = document.createElement('div');
        ov.id = 'wrEntrada'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Tu 2026 en ROAL');
        ov.innerHTML = `<div class="wr-col">
            <img class="wr-logo" src="branding/logo/roal-logo-horizontal-blanco.webp" alt="ROAL BURGER">
            <div class="wr-ban" style="background-image:url(postales-img/p01.webp)">
                <div class="wr-tag" id="wrTag">NUEVO · 2026</div>
                <div class="wr-tit">Tu año<br>en ROAL</div>
                <div class="wr-sub">7 tarjetas con tu historia, listas para guardar y compartir</div>
                <div class="wr-fan"><i style="left:0;top:10px;transform:rotate(-9deg);background-image:url(postales-img/p01.webp)"></i><i style="left:58px;top:0;transform:rotate(-1deg);background-image:url(postales-img/p17.webp)"></i><i style="left:116px;top:10px;transform:rotate(8deg);background-image:url(postales-img/p25.webp)"></i></div>
                <button type="button" class="wr-cta" id="wrCta">Ver mi resumen</button>
            </div>
            <div class="wr-btns">
                <button type="button" class="wr-btn menu" id="wrMenu">Ir al menú</button>
                <a class="wr-btn" href="/redes" id="wrRedes">Ver redes</a>
            </div></div>`;
        document.body.appendChild(ov);
        const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';

        const cerrar = () => { document.documentElement.classList.remove('wr-pre'); ov.remove(); document.body.style.overflow = prevOverflow; try { sessionStorage.setItem(LLAVE, '1'); } catch (_) { /* nada */ } };
        let token = '', estado = 'espera'; // espera → (visitante | conResumen | sinResumen)
        const cta = ov.querySelector('#wrCta');
        ov.querySelector('#wrMenu').addEventListener('click', cerrar);
        cta.addEventListener('click', () => {
            if (token) { location.href = `/wrapped?t=${token}`; return; }
            if (estado === 'visitante' || estado === 'espera') { // sin sesión: se cierra esta pantalla y se abre el inicio de sesión del menú
                document.documentElement.classList.remove('wr-pre'); ov.remove(); document.body.style.overflow = prevOverflow; // sin marcar "visto": al recargar con su sesión vuelve esta pantalla con su resumen
                const b = document.getElementById('customerSessionButton'); if (b) b.click(); return;
            }
        });

        // Quién es el cliente (si tiene sesión): su token sale de la función wrappedMio. Sin Firebase listo, se queda como visitante.
        let intentos = 0;
        const esperar = setInterval(() => {
            if (++intentos > 50) { clearInterval(esperar); estado = 'visitante'; cta.textContent = 'Entrar para ver mi resumen'; return; }
            if (!(window.firebase && firebase.apps && firebase.apps.length)) return;
            clearInterval(esperar);
            firebase.auth().onAuthStateChanged(async (u) => {
                if (!u) { estado = 'visitante'; cta.textContent = 'Entrar para ver mi resumen'; return; }
                try {
                    const r = await firebase.app().functions('us-central1').httpsCallable('wrappedMio')({});
                    if (r.data && r.data.tiene) {
                        token = r.data.token; estado = 'conResumen'; cta.textContent = 'Ver mi resumen';
                        if (r.data.nombre) ov.querySelector('#wrTag').textContent = `${String(r.data.nombre).toUpperCase()} · 2026`;
                    } else {
                        estado = 'sinResumen';
                        const nota = document.createElement('div'); nota.className = 'wr-nota';
                        nota.textContent = 'Tu resumen aparece cuando tengas 2 pedidos o más en 2026. ¡Pide y míralo pronto!';
                        cta.replaceWith(nota);
                    }
                } catch (_) { estado = 'visitante'; }
            });
        }, 300);
    } catch (e) { try { console.warn('[wrapped-entrada]', e); } catch (_) { /* nada */ } }
})();
