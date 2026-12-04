# Colores oficiales de ROAL BURGER

Fuente única de verdad (definida por el dueño el 2026-12-04). Cuando se diga "el naranja / el marrón / el amarillo de Roal" se usa EXACTAMENTE este valor.

| Nombre | Hex | Uso |
|---|---|---|
| **Naranja ROAL** | `#FE6B00` | Fondos de landings y menú, botones principales, precios destacados, bordes de acento |
| **Marrón ROAL** | `#1B120B` | Botones oscuros ("Ir al menú"), fondos de banners y tarjetas oscuras, texto sobre naranja claro |
| **Amarillo ROAL** | `#F2C500` | "POR SOLO", franjas y etiquetas de precio/promo |
| **Blanco** | `#FFFFFF` | Texto sobre naranja o marrón, bordes de tarjetas |

Extras confirmados:
- **Filtro negro** = capa `rgba(0,0,0,.16)` (16 %) sobre fondos naranja o fotos.
- Texto suave sobre fondos oscuros: crema `#F3ECE0`.

Regla: no inventar tonos nuevos ni variantes "un poco más claras/oscuras". Para dar profundidad se usa el filtro negro (16 %) o blanco con transparencia, no otro hex.

Variables CSS (definidas al final de `src/css/style.css`): `--roal-naranja`, `--roal-marron`, `--roal-amarillo`, `--roal-blanco`, `--roal-filtro-negro`.

## Pendiente de migrar (no se ha tocado aún)
Tonos sueltos en el código que deberían converger a estos cuatro: naranjas `#ff5a00 #ff8c00 #ff9a50 #ff8c3c #f65102 #e76f00 #ff7a1a #ffc07a`; marrones `#5a3a1b #4f311d #3a2410 #2a1b12 #1a1208`; amarillos `#ffd479 #fbbc05 #f59e0b`. Los colores de estado (verde éxito, rojo error) y de marcas externas (WhatsApp, Facebook, Instagram) se quedan.
