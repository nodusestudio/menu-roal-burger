const juego = require('./juego');
// Motor de validación server-side del precio de un pedido del checkout web público
// (submitPublicOrder, ver index.js). Reutiliza lo que ya existe y está probado en producción
// para el agente de IA (agent/tools.js, agent/orderLogic.js) y agrega las piezas que le faltan
// — sobre todo tablas de precio que en src/js/script-v2.js están escritas a mano en el JS, sin
// ningún respaldo en Firestore, así que no hay forma de leerlas: hay que portarlas tal cual.
//
// SYNC: si cambia la lógica de precio equivalente en src/js/script-v2.js, actualizar también
// aquí. Referencias de línea abajo apuntan a la versión de script-v2.js vigente al portar esto.
//
// Política de corrección (elegida explícitamente por el negocio): NUNCA rechazar un pedido por
// una discrepancia de precio. Para cada línea del carrito, el servidor calcula un precio "piso"
// verificado contra el catálogo real; el precio final de esa línea es el MAYOR entre lo que
// mandó el navegador y ese piso (nunca se cobra de menos de lo verificado, nunca se le exige de
// más a un cliente que ya venía pagando correctamente — incluye extras de upgrade que el
// navegador ya sumó al unitPrice y que el servidor no puede reconstruir por separado, ver nota
// en resolveServerLinePrice). Mismatches grandes quedan en el log para revisión manual.
'use strict';

const { fetchAllSellableItems, findProductByName } = require('./agent/tools');
const orderLogic = require('./agent/orderLogic');

const MISMATCH_LOG_TOLERANCE = 50; // COP — por debajo de esto, solo redondeos, no se loguea
// Constantes de dinero: ÚNICA fuente = src/js/script-v2.js (el build las extrae a este JSON; ver scripts/extract-agent-constants.js).
const KONSTANTES = require('./agent/geofence-data.json');
const LOYALTY_POINT_VALUE_COP = KONSTANTES.LOYALTY_POINT_VALUE_COP; // 50 COP por punto (5 % de vuelta): 20 puntos = $1.000
// SYNC: src/js/script-v2.js LOYALTY_MAX_REDEEM_PCT -- tope del canje por pedido.
const LOYALTY_MAX_REDEEM_PCT = 50;

// SYNC: src/js/script-v2.js → normalizeCategoryKey (tests/precios-paridad.test.js lo comprueba)
function normalizeCategoryKey(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function normalizeImagePathForCompare(value) {
    return String(value || '').trim().replace(/\\/g, '/').toLowerCase();
}

function parseLocalizedPrice(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const digits = String(value || '').replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
}

// ── Tablas de precio hardcodeadas en script-v2.js, sin respaldo en Firestore ────────────────
// El texto de cada `label` es el que el cliente concatena al productName al agregar al carrito
// (`${productName} - ${optionItem.label}`, ver script-v2.js:7135) — por eso el match es por
// "el productName normalizado INCLUYE el label normalizado", no una igualdad exacta.

// SYNC: src/js/script-v2.js → getEntradaOptions (tests/precios-paridad.test.js lo comprueba)
function getEntradaOptions(productName) {
    const n = normalizeCategoryKey(productName);
    if (n.includes('papas')) {
        return [
            { label: 'Pequena (150 gr.)', price: '7.000' },
            { label: 'Mediana (300 gr.)', price: '11.000' },
            { label: 'Grande (450 gr.)', price: '16.000' }
        ];
    }
    if (n.includes('teque')) {
        return [
            { label: 'X5 unidades', price: '11.000' },
            { label: 'X10 unidades', price: '20.000' }
        ];
    }
    return [];
}

// SYNC: src/js/script-v2.js → getBebidasYAdicionalesOptions (tests/precios-paridad.test.js lo comprueba)
function getBebidasYAdicionalesOptions(productName) {
    const n = normalizeCategoryKey(productName);
    if (n.includes('adicion')) {
        return [
            { label: 'Carne de burger pequena', price: '6.000' },
            { label: 'Carne de burger mediana', price: '7.000' },
            { label: 'Filete de pollo mediano', price: '7.000' },
            { label: 'Chorizo de cerdo (porcion)', price: '5.000' },
            { label: 'Chuleta ahumada', price: '9.000' },
            { label: 'Salchicha americana', price: '4.000' },
            { label: 'Tocineta ahumada', price: '4.000' },
            { label: 'Queso tipo mozzarella', price: '3.000' },
            { label: 'Huevo de gallina', price: '2.000' },
            { label: 'Huevos de codorniz (5 und.)', price: '4.000' }
        ];
    }
    if (n.includes('bebida')) {
        return [
            { label: 'Postobon 250 ml.', price: '3.500' },
            { label: 'Postobon 450 ml.', price: '4.500' },
            { label: 'Postobon 1000 ml.', price: '7.000' },
            { label: 'Cocacola 250 ml.', price: '4.000' },
            { label: 'Cocacola 400 ml.', price: '5.500' },
            { label: 'Cocacola 1500 ml.', price: '9.000' },
            { label: 'Hit 500 ml.', price: '5.000' },
            { label: 'Hit 1000 ml.', price: '8.000' },
            { label: 'Agua 600 ml.', price: '3.500' },
            { label: 'Malta Polar 355 ml.', price: '8.000' },
            { label: 'Frescolita 355 ml.', price: '8.000' },
            { label: 'Golden 355 ml.', price: '8.000' }
        ];
    }
    return [];
}

// SYNC: src/js/script-v2.js → getBurgerClasicasOptions (tests/precios-paridad.test.js lo comprueba)
function getBurgerClasicasOptions(productName) {
    const n = normalizeCategoryKey(productName);
    if (!n.includes('normal')) return [];
    return [
        { label: 'Pequena | 1 carne', price: '14.000' },
        { label: 'Pequena | 2 carne', price: '18.000' },
        { label: 'Mediana | 1 carne', price: '17.000' },
        { label: 'Mediana | 2 carne', price: '22.000' }
    ];
}

// SYNC: src/js/script-v2.js → getSalchipapaOptions (tests/precios-paridad.test.js lo comprueba)
function getSalchipapaOptions(productName) {
    const n = normalizeCategoryKey(productName);
    if (!n.includes('super')) return [];
    return [
        { label: 'Pequena', price: '19.000' },
        { label: 'Grande', price: '34.000' }
    ];
}

// SYNC: src/js/script-v2.js → resolveStaticOptionPrice (tests/precios-paridad.test.js lo comprueba)
function resolveStaticOptionPrice(productName, categoryName) {
    const normalizedCategoryName = normalizeCategoryKey(categoryName);
    const normalizedProductName = normalizeCategoryKey(productName);

    if (normalizedCategoryName.includes('entradas')) {
        const options = getEntradaOptions(productName);
        const matched = options.find((item) => normalizedProductName.includes(normalizeCategoryKey(item.label)));
        const fallback = options[0];
        return options.length ? parseLocalizedPrice((matched || fallback)?.price ?? null) : null;
    }

    if (normalizedCategoryName.includes('bebidas') || normalizedCategoryName.includes('adicionales')) {
        const options = getBebidasYAdicionalesOptions(productName);
        const matched = options.find((item) => normalizedProductName.includes(normalizeCategoryKey(item.label)));
        return matched ? parseLocalizedPrice(matched.price) : null;
    }

    if (normalizedCategoryName.includes('burger clasicas')) {
        const options = getBurgerClasicasOptions(productName);
        if (options.length) {
            const matched = options.find((item) => normalizedProductName.includes(normalizeCategoryKey(item.label)));
            if (matched) return parseLocalizedPrice(matched.price);
        }
        return null;
    }

    if (normalizedCategoryName.includes('salchipapa')) {
        const options = getSalchipapaOptions(productName);
        if (options.length) {
            const matched = options.find((item) => normalizedProductName.includes(normalizeCategoryKey(item.label)));
            if (matched) return parseLocalizedPrice(matched.price);
        }
        return null;
    }

    return null;
}

// SYNC: src/js/script-v2.js → COMBOS_CON_PAPAS_IMAGE_PRICES (tests/precios-paridad.test.js lo comprueba)
const COMBOS_CON_PAPAS_IMAGE_PRICES = {
    './combosconpapasybebidas/comboburgernormal.png': { 1: 21000, 2: 38000, 3: 57000, 4: 73000 },
    './combosconpapasybebidas/comboburgerpapuda.png': { 1: 27000, 2: 48000, 3: 70000, 4: 91000 },
    './combosconpapasybebidas/comboburgersuper.png': { 1: 26000, 2: 46000, 3: 68000, 4: 87000 },
    './combosconpapasybebidas/comboperronormal.png': { 1: 17000, 2: 25000, 3: 38000, 4: 49000 }
};
const COMBOS_CON_PAPAS_IMAGE_PRICES_NORMALIZED = Object.fromEntries(
    Object.entries(COMBOS_CON_PAPAS_IMAGE_PRICES).map(([k, v]) => [normalizeImagePathForCompare(k), v])
);

// SYNC: src/js/script-v2.js → resolveManualImagePrice (solo la rama de combo-con-papas por imagen; las ramas de
// URLs de Firebase Storage no aplican acá porque orderOptions.imagePath ya llega como el path
// local stripped, ver _stripHeavyImageForOrder en buildCartOrderItems)
function resolveManualImagePrice(orderOptions) {
    const imagePath = normalizeImagePathForCompare(orderOptions?.imagePath);
    if (!imagePath) return null;
    const table = COMBOS_CON_PAPAS_IMAGE_PRICES_NORMALIZED[imagePath];
    if (!table) return null;
    const peopleCount = Number(orderOptions?.peopleCount || 0);
    const price = table[peopleCount];
    return price === undefined ? null : Number(price);
}

// SYNC: src/js/script-v2.js → combos mixtos (por nombre) — combos mixtos hardcodeados por nombre
function resolveCombosMixtosPrice(productName, categoryName) {
    if (!normalizeCategoryKey(categoryName).includes('combos mixtos')) return null;
    const n = normalizeCategoryKey(productName);
    if (n.includes('de la casa') || n.includes('delacasa')) return 49000;
    if (n.includes('emparejados')) return 45000;
    if (n.includes('familiar') && (n.includes('3') || n.includes('tres'))) return 48000;
    if (n.includes('familiar') && (n.includes('4') || n.includes('cuatro'))) return 44000;
    return null;
}

const COMBO_EXTRA_PRICE = KONSTANTES.COMBO_EXTRA_PRICE;
const PROMO_2X1_INCREMENTO_AMOUNT = KONSTANTES.PROMO_2X1_INCREMENTO_AMOUNT;

// Aplica a una línea el porcentaje de descuento que el SERVIDOR verificó para ella (ver
// resolveServerDiscountRate) -- nunca el discountRate ni la marca recommendedDiscount que mande el
// navegador. Antes había un 20% fijo para cualquier línea marcada recommendedDiscount, lo que
// dejaba a cualquiera auto-asignarse el descuento en cualquier producto; el "Recomendado del día"
// ahora es el Código del día (functions/codigoDia.js) y solo descuenta con el código de hoy.
function applyServerDiscount(price, rate) {
    const r = Number(rate) || 0;
    if (r <= 0) return price;
    return Math.round(Number(price || 0) * (1 - Math.min(r, 0.9)));
}

// Prefijos de couponId (ver script-v2.js normalizeOrderOptions) que sí tienen un descuento real
// verificable en precio -- 2x1 (2x1_/2x1p_) no entra: no reduce ningun numero, cobra el precio
// normal de 1 unidad y la "unidad extra gratis" es una promesa operativa que le llega a cocina
// por el mensaje de WhatsApp, no algo que este validador de precios pueda tocar.
const ENFORCED_COUPON_PREFIXES = ['desc_', 'ce_'];
function isEnforcedCouponId(couponId) {
    const id = String(couponId || '');
    return id.length > 0 && ENFORCED_COUPON_PREFIXES.some((p) => id.startsWith(p));
}

// Los puntos de lealtad solo se pueden CANJEAR en estas categorías (a pedido explícito del
// negocio) -- combos, promociones (Recomendado del día/cupones) y el resto de categorías
// (bebidas, adicionales, entradas, salsas) no aplican. Esto NO afecta cómo se GANAN los puntos
// (eso sigue siendo 1pt/$1.000 de subtotal total, ver awardLoyaltyPoints en index.js) -- solo
// limita contra qué parte del subtotal se puede aplicar el DESCUENTO del canje.
// SYNC: src/js/script-v2.js isLoyaltyEligibleCartItem
const LOYALTY_REDEEMABLE_CATEGORY_KEYWORDS = ['burger premium', 'burger clasicas', 'pepitos venezolanos', 'perros calientes', 'salchipapa'];
// La categoría se verifica SIEMPRE contra el catálogo real (catalogMatch.categoria, ya sabido
// por el servidor vía findProductByName) -- NUNCA contra item.categoryName, que lo manda el
// navegador sin ninguna verificación (a diferencia del piso de precio, acá no hay un max() que
// proteja: confiar en el string del cliente dejaría que cualquiera reclasifique un producto
// cualquiera como "elegible" y gaste sus puntos donde el negocio explícitamente no quiere).
// Si el producto no matchea ningún ítem real del catálogo, se trata como NO elegible por
// defecto (fail-safe): el peor caso es que un producto legítimo no pueda usarse para canjear,
// nunca que se abra un hueco para aplicar el descuento sobre productos que no califican.
function isLoyaltyEligibleItem(item, catalog) {
    if (item?.isComboEspecial) return false;
    const orderOptions = item?.orderOptions || {};
    if (orderOptions.type === 'combo') return false;
    if (orderOptions.recommendedDiscount) return false;
    if (orderOptions.couponId) return false;

    const catalogMatch = findProductByName(catalog, String(item?.productName || ''));
    if (!catalogMatch) return false;
    const categoryKey = normalizeCategoryKey(catalogMatch.categoria);
    return LOYALTY_REDEEMABLE_CATEGORY_KEYWORDS.some((kw) => categoryKey.includes(kw));
}

function isCouponLockActive(lock) {
    if (!lock) return false;
    const expiresAtMs = lock.expiresAt?.toMillis ? lock.expiresAt.toMillis() : new Date(lock.expiresAt).getTime();
    return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now();
}

// El bloqueo de "un cupon cada 24h" antes vivia solo en localStorage (_RDM_LOCK_PREFIX,
// script-v2.js) -- el servidor recien se enteraba cuando el ADMIN procesaba el pedido anterior a
// mano, nunca en el momento de redimir. Cualquiera que cerrara sesion/borrara datos del navegador
// podia volver a redimir el mismo cupon sin esperar. Como redimir ya exige sesion real
// (activeCustomerProfile), reusamos el mismo campo que ya escribe el admin
// (clientes/{id}.cupones_bloqueados) para chequear Y fijar el bloqueo aqui mismo.
async function fetchCouponLocks(db, clientId) {
    if (!clientId) return {};
    const snap = await db.collection('clientes').doc(clientId).get();
    return snap.exists ? (snap.data()?.cupones_bloqueados || {}) : {};
}

// Misma lectura de clientes/{clientId} que fetchCouponLocks, pero para el saldo de puntos de
// lealtad -- se separa en su propia función (en vez de fusionar ambas en un solo fetch) para no
// tocar la firma/comportamiento ya probado de fetchCouponLocks; Firestore igual deduplica lecturas
// concurrentes del mismo doc dentro de un único Promise.all.
// Créditos ROAL del minijuego (COP) y el tope % del pedido: ver functions/juego.js. Lectura aparte para no tocar lo ya probado.
async function fetchGameCredit(db, clientId) {
    const cfgSnap = await db.collection('configuracion').doc('juego').get();
    const cfg = juego.normalizarConfig(cfgSnap.exists ? cfgSnap.data() : {});
    if (!clientId || !cfg.activo) return { saldo: 0, topePct: cfg.topeCreditoPct };
    const snap = await db.collection('clientes').doc(clientId).get();
    let saldo = snap.exists ? juego.creditoVigente(snap.data() || {}, Date.now()) : 0; // vencido = 0
    // Anti cuentas falsas: solo se canjea si el jugador ya tiene un pedido entregado.
    if (saldo > 0 && cfg.requierePedidoPrevio && !(await juego.tienePedidoPrevio(db, clientId))) saldo = 0;
    return { saldo, topePct: cfg.topeCreditoPct };
}

async function fetchLoyaltyPointsBalance(db, clientId) {
    if (!clientId) return 0;
    const snap = await db.collection('clientes').doc(clientId).get();
    return snap.exists ? Math.max(0, Number(snap.data()?.puntosDisponibles) || 0) : 0;
}

// Precio "piso" verificado de una línea del carrito — no incluye extras de upgrade (bebida/
// acompañante/combo-pack agregados desde el sheet de upsell), porque el navegador los suma al
// unitPrice ANTES de guardar el carrito y no deja rastro de cuál fue ni cuánto costaba (ver
// addItemToCart, script-v2.js:5896/5914) — no hay nada server-side contra qué verificarlos hoy.
// Por eso el precio final de la línea es max(unitPrice del cliente, este piso): nunca se cobra
// de menos de lo que el catálogo real dice que vale la línea sin extras, pero un extra legítimo
// (que sube el precio, nunca lo baja) se sigue respetando tal cual.
//
// forceNoDiscount: true cuando el couponId de esta linea ya esta bloqueado (redimido hace menos
// de 24h) -- el piso pasa a ser el precio SIN el descuento del cupon, ignorando cualquier
// discountRate/precio_combo que traiga.
// discountRate: el porcentaje (0..1) que el servidor verificó para esta línea, ver
// resolveServerDiscountRate. 0 = precio normal.
function resolveServerLineFloor(item, catalog, combosEspeciales, forceNoDiscount = false, discountRate = 0) {
    const productName = String(item?.productName || '');
    const categoryName = String(item?.categoryName || '');
    const orderOptions = item?.orderOptions || {};
    const rate = forceNoDiscount ? 0 : discountRate;

    // Combo especial: nunca confiar en orderOptions.staticPrice (lo pone el cliente) — buscar el
    // doc real de combos_especiales por título.
    if (item?.isComboEspecial) {
        const match = findProductByName(combosEspeciales, productName);
        if (!match) return null; // no matcheó ningún combo especial activo — línea sin piso verificable
        return forceNoDiscount ? (Number(match.precioOriginal) || Number(match.precio) || 0) : (Number(match.precio) || 0);
    }

    const manualImagePrice = resolveManualImagePrice(orderOptions);
    if (manualImagePrice !== null) {
        const withCombo = orderOptions?.type === 'combo' ? manualImagePrice + COMBO_EXTRA_PRICE : manualImagePrice;
        return applyServerDiscount(withCombo, rate);
    }

    const combosMixtosPrice = resolveCombosMixtosPrice(productName, categoryName);
    if (combosMixtosPrice !== null) {
        return applyServerDiscount(combosMixtosPrice, rate);
    }

    const staticOptionPrice = resolveStaticOptionPrice(productName, categoryName);
    if (staticOptionPrice !== null) {
        return applyServerDiscount(staticOptionPrice, rate);
    }

    const catalogMatch = findProductByName(catalog, productName);
    if (catalogMatch) {
        const base = Number(catalogMatch.precio) || 0;
        const withCombo = orderOptions?.type === 'combo' ? base + COMBO_EXTRA_PRICE : base;
        return applyServerDiscount(withCombo, rate);
    }

    return null; // no se pudo verificar — ver política de "unresolved" en computeServerPricedOrder
}

// Extraído de computeServerPricedOrder para poder reusarlo desde createManualWhatsAppOrder (ver
// computeLoyaltyRedemptionForItems abajo) sin duplicar el clamp -- misma fórmula, sin cambio de
// comportamiento acá (ver esa función para el porqué de la extracción).
function clampLoyaltyRedemption({ pointsToRedeemRequested, puntosDisponibles, loyaltyEligibleSubtotal }) {
    // 2027-01-02 (regla de Johan): con puntos se paga máximo el 50 % del subtotal elegible.
    const maxPointsByEligibleSubtotal = Math.floor(Number(loyaltyEligibleSubtotal || 0) * LOYALTY_MAX_REDEEM_PCT / 100 / LOYALTY_POINT_VALUE_COP);
    const pointsRedeemed = Math.max(0, Math.min(
        Math.floor(Number(pointsToRedeemRequested) || 0),
        Math.max(0, Number(puntosDisponibles) || 0),
        maxPointsByEligibleSubtotal
    ));
    return { pointsRedeemed, pointsDiscountAmount: pointsRedeemed * LOYALTY_POINT_VALUE_COP };
}

// Porcentaje de descuento (0..1) que el SERVIDOR reconoce para una línea:
//   - Código del día: solo la línea que submitPublicOrder ya validó (codigoDia.lineIndex), con el
//     porcentaje de codigo_dia_config -- nunca el del cliente.
//   - desc_<promoId>: la promo real (promociones/{id}) activa y del mismo producto, a SU porcentaje.
//   - ce_<comboId>: el combo especial real activo ahora, si el producto es parte del combo, con la
//     misma fórmula del menú (1 - precio_combo / precio original).
//   - Cualquier otra cosa (recommendedDiscount suelto, discountRate inventado): 0.
function resolveServerDiscountRate(item, index, ctx) {
    const oo = item?.orderOptions || {};
    if (ctx.codigoDia && index === ctx.codigoDia.lineIndex) {
        return Math.max(0, Math.min(90, Number(ctx.codigoDia.porcentaje) || 0)) / 100;
    }
    const couponId = String(oo.couponId || '');
    const productKey = normalizeCategoryKey(item?.productName);
    const productIsNamed = (productoId) => {
        const p = ctx.productosById.get(String(productoId || ''));
        return Boolean(p) && normalizeCategoryKey(p.nombre) === productKey;
    };
    if (couponId.startsWith('desc_')) {
        const promo = ctx.promosById.get(couponId.slice(5));
        if (!promo || promo.activo === false || !productIsNamed(promo.producto_id)) return 0;
        return Math.max(0, Math.min(90, Number(promo.descuento) || 0)) / 100;
    }
    if (couponId.startsWith('ce_')) {
        const combo = ctx.combosById.get(couponId.slice(3));
        if (!combo || combo.activo === false || !orderLogic.isComboActiveNow(combo.horario)) return 0;
        const productos = Array.isArray(combo.productos) ? combo.productos : [];
        if (!productos.some((p) => productIsNamed(p?.id))) return 0;
        const precioOrig = Number(combo.precio_original)
            || productos.reduce((sum, p) => sum + (Number(ctx.productosById.get(String(p?.id || ''))?.precio) || 0), 0);
        const precioCombo = Number(combo.precio_combo) || precioOrig;
        return precioOrig > 0 ? Math.max(0, Math.min(0.9, 1 - precioCombo / precioOrig)) : 0;
    }
    return 0;
}

async function computeServerPricedOrder(db, {
    items,
    fulfillmentType,
    deliveryLatitude,
    deliveryLongitude,
    deliveryAddress,
    deliveryFeeSubmitted,
    clientId,
    pointsToRedeemRequested,
    gameCreditRequested = 0,
    codigoDia = null
}) {
    const itemList = Array.isArray(items) ? items : [];
    const needsPromos = itemList.some((i) => String(i?.orderOptions?.couponId || '').startsWith('desc_'));
    const needsProductos = needsPromos || itemList.some((i) => String(i?.orderOptions?.couponId || '').startsWith('ce_'));
    const [catalog, combosEspecialesSnapshot, couponLocks, puntosDisponibles, barriosEspeciales, gameCredit] = await Promise.all([
        fetchAllSellableItems(db),
        db.collection('combos_especiales').get(),
        fetchCouponLocks(db, clientId),
        fetchLoyaltyPointsBalance(db, clientId),
        orderLogic.loadBarriosEspeciales(db),
        Number(gameCreditRequested) > 0 ? fetchGameCredit(db, clientId) : Promise.resolve({ saldo: 0, topePct: 0 })
    ]);
    const [promosSnap, productosSnap] = await Promise.all([
        needsPromos ? db.collection('promociones').get() : null,
        needsProductos ? db.collection('productos').get() : null
    ]);
    const discountCtx = {
        codigoDia,
        promosById: new Map((promosSnap?.docs || []).map((d) => [d.id, d.data()])),
        productosById: new Map((productosSnap?.docs || []).map((d) => [d.id, d.data()])),
        combosById: new Map(combosEspecialesSnapshot.docs.map((d) => [d.id, d.data()]))
    };

    const combosEspeciales = combosEspecialesSnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((c) => c.activo !== false && orderLogic.isComboActiveNow(c.horario))
        .map((c) => ({
            nombre: String(c.titulo || '').trim(),
            precio: Number(c.precio_combo || c.precio_original) || 0,
            precioOriginal: Number(c.precio_original) || Number(c.precio_combo) || 0
        }))
        .filter((c) => c.nombre && c.precio > 0);

    let subtotal = 0;
    let loyaltyEligibleSubtotal = 0;
    let mismatchDetected = false;
    let mismatchDetails = [];
    const newlyRedeemedCouponIds = new Set();
    const pricedItems = itemList.map((item, index) => {
        const quantity = Math.max(0, Number(item.quantity || 0));
        const clientUnitPrice = Number(item.unitPrice || 0);
        const couponId = String(item?.orderOptions?.couponId || '');
        const enforceCoupon = isEnforcedCouponId(couponId);
        const couponLocked = enforceCoupon && isCouponLockActive(couponLocks[couponId]);
        const discountRate = resolveServerDiscountRate(item, index, discountCtx);
        const floor = resolveServerLineFloor(item, catalog, combosEspeciales, couponLocked, discountRate);

        let finalUnitPrice;
        if (floor === null) {
            // No se pudo verificar contra ningún catálogo/tabla conocida — no bloquear, confiar
            // en el número del cliente para esta línea puntual, pero dejarlo visible en logs.
            finalUnitPrice = clientUnitPrice;
            mismatchDetails.push({ type: 'UNRESOLVED', productName: item.productName, categoryName: item.categoryName, clientUnitPrice });
        } else {
            finalUnitPrice = Math.max(clientUnitPrice, floor);
            if (finalUnitPrice !== clientUnitPrice && Math.abs(finalUnitPrice - clientUnitPrice) > MISMATCH_LOG_TOLERANCE) {
                mismatchDetected = true;
                mismatchDetails.push({
                    type: couponLocked ? 'COUPON_ALREADY_REDEEMED' : 'BELOW_FLOOR',
                    productName: item.productName, categoryName: item.categoryName, clientUnitPrice, floor, couponId: couponId || undefined
                });
            }
        }

        if (enforceCoupon && !couponLocked) {
            newlyRedeemedCouponIds.add(couponId);
        }

        subtotal += finalUnitPrice * quantity;
        if (isLoyaltyEligibleItem(item, catalog)) {
            loyaltyEligibleSubtotal += finalUnitPrice * quantity;
        }
        return {
            ...item,
            unitPrice: finalUnitPrice,
            subtotal: finalUnitPrice * quantity,
            discountAmount: item.originalUnitPrice ? Math.max(0, (Number(item.originalUnitPrice) - finalUnitPrice) * quantity) : (item.discountAmount ?? null)
        };
    });

    // Tarifa de domicilio: con GPS, el servidor SÍ puede saber la zona real — se sobreescribe
    // directo en cualquier dirección (no es un "piso", es el valor correcto conocido). Sin GPS
    // no hay forma de verificar sin geocoding (misma limitación que ya existía client-side) —
    // se respeta lo enviado con el mismo piso de seguridad de siempre.
    let deliveryFee = Number(deliveryFeeSubmitted || 0);
    let deliveryFeeVerified = false;
    if (fulfillmentType === 'delivery') {
        if (Number.isFinite(Number(deliveryLatitude)) && Number.isFinite(Number(deliveryLongitude))) {
            const zone = orderLogic.findDeliveryZoneForLocation({ latitude: Number(deliveryLatitude), longitude: Number(deliveryLongitude) });
            const expected = zone ? zone.fee : orderLogic.DELIVERY_FEE_AMOUNT;
            if (Number(deliveryFee) !== Number(expected)) {
                mismatchDetected = true;
                mismatchDetails.push({ type: 'DELIVERY_FEE', clientFee: deliveryFee, expectedFee: expected });
            }
            deliveryFee = Number(expected);
            deliveryFeeVerified = true;
        }
        if (!(deliveryFee > 0)) {
            deliveryFee = orderLogic.DELIVERY_FEE_AMOUNT;
        }
    } else {
        deliveryFee = 0;
    }

    // Barrio especial (domiciliario no entra): tarifa fija, GANA sobre la de zona/GPS. La
    // confirmación de "salir a recibir" la exige submitPublicOrder (index.js), no acá.
    let barrioEspecial = null;
    if (fulfillmentType === 'delivery') {
        const barrio = orderLogic.findBarrioEspecial(deliveryAddress, barriosEspeciales);
        if (barrio) {
            if (Number(deliveryFee) !== Number(barrio.tarifa)) {
                mismatchDetected = true;
                mismatchDetails.push({ type: 'DELIVERY_FEE', reason: 'BARRIO_ESPECIAL', barrio: barrio.nombre, clientFee: Number(deliveryFeeSubmitted || 0), expectedFee: barrio.tarifa });
            }
            deliveryFee = barrio.tarifa;
            deliveryFeeVerified = true;
            barrioEspecial = barrio.nombre;
        }
        // Regla de Johan (27 dic 2026): un domicilio jamás puede ser gratis. Si nada dio una
        // tarifa válida (zona, barrio con tarifa en 0, error), se cobra el mínimo de $6.000.
        if (!(Number(deliveryFee) > 0)) {
            deliveryFee = orderLogic.DELIVERY_FEE_AMOUNT;
        }
    }

    // Cargo de empaque del 2x1: antes confiaba en promo2x1IncrementoFeeExpected, un número suelto
    // mandado por el cliente sin ninguna relación con el carrito real (ni piso ni verificación —
    // a diferencia de cada otra línea de precio de este archivo, podía ser cualquier valor,
    // incluso negativo, y restar del total libremente). Ahora se deriva 100% server-side de los
    // ítems ya validados arriba, mismo cálculo que getCheckoutPromo2x1IncrementoFee en
    // script-v2.js: $2.000 por unidad de cada línea marcada promo2x1Incremento, solo si el pedido
    // es para recoger o a domicilio (comer en el local no paga empaque extra).
    const promo2x1IncrementoFee = (fulfillmentType === 'pickup' || fulfillmentType === 'delivery')
        ? pricedItems.reduce((sum, item) => {
            const flagged = item?.orderOptions?.promo2x1Incremento === true;
            return sum + (flagged ? PROMO_2X1_INCREMENTO_AMOUNT * Math.max(0, Number(item.quantity || 0)) : 0);
        }, 0)
        : 0;

    // Canje de puntos de lealtad: nunca se rechaza una solicitud fuera de rango, se clampa contra
    // la fuente de verdad del servidor (mismo espíritu que resolveServerLineFloor) -- el tope es
    // el saldo real disponible Y el subtotal ELEGIBLE (solo hamburguesas/perros/pepitos/
    // salchipapas en su forma regular -- combos, promociones y el resto de categorías no aplican;
    // el domicilio tampoco se paga nunca con puntos).
    const { pointsRedeemed, pointsDiscountAmount } = clampLoyaltyRedemption({
        pointsToRedeemRequested,
        puntosDisponibles,
        loyaltyEligibleSubtotal
    });

    // Crédito ROAL del minijuego: solo con compra (se descuenta de los productos, nunca del domicilio ni del empaque) y como máximo
    // topePct % de ese valor ya con el descuento de puntos. Se clampa contra el saldo real, nunca se rechaza.
    const gameCreditAmount = juego.clampCreditoJuego({
        solicitado: gameCreditRequested,
        saldo: gameCredit.saldo,
        baseProductos: Math.max(0, subtotal - pointsDiscountAmount),
        topePct: gameCredit.topePct
    });

    const total = subtotal + deliveryFee + promo2x1IncrementoFee - pointsDiscountAmount - gameCreditAmount;

    return {
        items: pricedItems,
        subtotal,
        deliveryFee,
        deliveryFeeVerified,
        barrioEspecial,
        promo2x1IncrementoFee,
        pointsRedeemed,
        pointsDiscountAmount,
        gameCreditAmount,
        loyaltyEligibleSubtotal,
        total,
        mismatchDetected,
        mismatchDetails,
        newlyRedeemedCouponIds: Array.from(newlyRedeemedCouponIds)
    };
}

// Mismo cálculo de canje de puntos que computeServerPricedOrder (mismas reglas: elegibilidad por
// categoría vía isLoyaltyEligibleItem contra el catálogo real, tope por saldo real, tope por
// subtotal elegible), pero para un llamador que NO pasa por todo el motor de precio del checkout
// web -- createManualWhatsAppOrder (functions/index.js), donde los items ya vienen con unitPrice
// puesto por el cajero (no hay piso de catálogo que verificar, ni combos/cupones/descuentos que
// resolver). Vive acá y no en orderLogic.js porque isLoyaltyEligibleItem necesita
// fetchAllSellableItems/findProductByName de agent/tools.js -- y agent/tools.js ya hace
// require('./orderLogic'), así que orderLogic.js NO puede importar agent/tools.js de vuelta sin
// crear un ciclo (agent/tools.js se cargaría a medio terminar desde orderLogic.js en el orden real
// de carga de index.js, dejando esas dos funciones undefined para siempre).
async function computeLoyaltyRedemptionForItems(db, { items, clientId, pointsToRedeemRequested }) {
    const [catalog, puntosDisponibles] = await Promise.all([
        fetchAllSellableItems(db),
        fetchLoyaltyPointsBalance(db, clientId)
    ]);

    let loyaltyEligibleSubtotal = 0;
    (Array.isArray(items) ? items : []).forEach((item) => {
        if (isLoyaltyEligibleItem(item, catalog)) {
            loyaltyEligibleSubtotal += Number(item.unitPrice || 0) * Math.max(0, Number(item.quantity || 0));
        }
    });

    const { pointsRedeemed, pointsDiscountAmount } = clampLoyaltyRedemption({
        pointsToRedeemRequested,
        puntosDisponibles,
        loyaltyEligibleSubtotal
    });

    return { pointsRedeemed, pointsDiscountAmount, loyaltyEligibleSubtotal, puntosDisponibles };
}

module.exports = {
    computeServerPricedOrder,
    resolveServerDiscountRate,
    computeLoyaltyRedemptionForItems,
    fetchLoyaltyPointsBalance,
    fetchGameCredit,
    LOYALTY_POINT_VALUE_COP,
    isLoyaltyEligibleItem,
    // Para tests/precios-paridad.test.js (compara con las mismas funciones del menú público)
    _paridad: { normalizeCategoryKey, getEntradaOptions, getBebidasYAdicionalesOptions, getBurgerClasicasOptions, getSalchipapaOptions, resolveStaticOptionPrice, COMBOS_CON_PAPAS_IMAGE_PRICES, COMBO_EXTRA_PRICE, PROMO_2X1_INCREMENTO_AMOUNT }
};
