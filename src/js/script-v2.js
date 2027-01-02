// Tracking functions moved to tracking.js

const WHATSAPP_NUMBER = '573144689509';

// Enlace de WhatsApp: SIEMPRE api.whatsapp.com/send, nunca wa.me. La redirección de wa.me a
// api.whatsapp.com convierte los emojis de 4 bytes (👋 🍔 📦 …) en "�" -- comprobado en escritorio,
// con user agent de iPhone y en el navegador interno de Instagram (ver f48942d). El enlace directo
// los conserva. Sin texto, abre el chat vacío. SYNC: mismo formato que waMeLink en
// functions/cuponPana.js (este archivo no se empaqueta con imports, por eso vive aquí).
function buildWhatsAppUrl(phoneDigits, text = '') {
    let digits = String(phoneDigits || '').replace(/\D+/g, '');
    // Los celulares se guardan sin el 57 (como la web); WhatsApp necesita el indicativo para abrir el chat.
    if (digits.length === 10 && digits.startsWith('3')) digits = `57${digits}`;
    return `https://api.whatsapp.com/send?phone=${digits}${text ? `&text=${encodeURIComponent(text)}` : ''}`;
}
const ORDERS_COLLECTION = 'pedidos';
const CLIENTS_COLLECTION = 'clientes';
const CUSTOMER_CONSENT_VERSION = '2026-06-05';
// Antes un solo checkbox empaquetaba autorizacion de datos operativos + publicidad -- el cliente
// no podia aceptar lo primero (necesario para simplemente hacer un pedido) sin aceptar tambien
// recibir promociones. Ahora son dos casillas independientes: esta (datos operativos) sigue
// siendo obligatoria para guardar el perfil; getCustomerMarketingConsentCopy() es opcional y
// arranca destildada en cuentas nuevas.
function getCustomerConsentCopy() { return `He leido y acepto que ${_getRestaurantName()} use mis datos para gestionar mi cuenta, atender mis pedidos y contactarme por canales oficiales.`; }
function getCustomerMarketingConsentCopy() { return `Quiero recibir promociones, novedades y publicidad de ${_getRestaurantName()} por WhatsApp y otros canales.`; }
const CUSTOMER_CONSENT_POLICY_URL = 'politica-datos.html';
const MESSAGES_COLLECTION = 'mensajes';
const DELIVERY_FEE_AMOUNT = 6000;
const PROMO_2X1_INCREMENTO_AMOUNT = 2000;
const MAX_CUSTOMER_SAVED_ADDRESSES = 5;
const CUSTOMER_PROFILE_STORAGE_KEY = 'roalburger-customer-profile-v1';
const PENDING_GOOGLE_STORAGE_KEY = 'roalburger-pending-google-v1';
const ALLOW_ORDERS_OUTSIDE_SCHEDULE_FOR_TESTS = false;
const TEMP_CLOSURE_ACTIVE = false;
const TEMP_CLOSURE_MESSAGE = 'Estamos cerrados momentáneamente por adecuaciones en el local. ¡Pronto volvemos con todo!';
const PAGE_URL_PARAMS = new URLSearchParams(window.location.search);
const IS_ADMIN_PREVIEW = PAGE_URL_PARAMS.get('adminPreview') === '1';
let ORDERING_SCHEDULE = {
    timeZone: 'America/Bogota',
    startMinutes: 16 * 60,
    endMinutes: 22 * 60,
    label: 'Lunes a Domingo: 4:00 P.M. a 10:00 P.M.',
    openMessage: 'Abierto ahora. Ya puedes hacer tu pedido.',
    closedMessage: 'Disculpa, en este momento estamos cerrados. Nuestro horario de pedidos es de 4:00 P.M. a 10:00 P.M.',
    // 0=domingo … 6=sábado. Sin marcar = ese día no se abre. SYNC: functions/agent/orderLogic.js.
    diasAbiertos: [0, 1, 2, 3, 4, 5, 6]
};
const DIAS_SEMANA_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// Cierres programados para fechas puntuales (feriados, vacaciones, etc.). Se cargan de
// configuracion/config_horario campo `cierresProgramados`. SYNC: functions/agent/orderLogic.js.
let SCHEDULED_CLOSURES = [];
const SCHEDULED_CLOSURE_DEFAULT_MESSAGE = 'Hoy el restaurante permanece cerrado. ¡Pronto volvemos a atenderte!';
const TRANSFER_PAYMENT_CONFIRMATION_MESSAGE = 'En un momento uno de nuestros asesores se comunicara contigo por WhatsApp para pasarte la informacion de la cuenta.';
const CASH_PAYMENT_CONFIRMATION_MESSAGE = 'Tu pedido ya fue enviado al restaurante, manejamos un tiempo de entrega de 50 min aproximadamente, uno de nuestros asesores se comunicara contigo a la brevedad posible para confirmar el pedido.';
const DELIVERY_CENTER_COORDINATES = [4.5419, -75.6835];
const DELIVERY_GEOFENCE_ZONES = [
    {
        name: 'amarilla',
        fee: 5000,
        color: '#f6d743',
        label: '🟡 Zona Amarilla',
        polygon: [
            [4.5443, -75.6838],
            [4.5435, -75.6821],
            [4.5424, -75.6821],
            [4.5421, -75.6808],
            [4.5423, -75.6798],
            [4.5416, -75.6790],
            [4.5411, -75.6797],
            [4.5410, -75.6824],
            [4.5404, -75.6830],
            [4.5405, -75.6841],
            [4.5409, -75.6852],
            [4.5410, -75.6858],
            [4.5423, -75.6858],
            [4.5425, -75.6861],
            [4.5423, -75.6868],
            [4.5429, -75.6879],
            [4.5443, -75.6879],
            [4.5448, -75.6867]
        ]
    },
    {
        name: 'azul',
        fee: 6000,
        color: '#4aa1ff',
        label: '🔵 Zona Azul',
        polygon: [
            [4.5544, -75.6831],
            [4.5538, -75.6716],
            [4.5526, -75.6671],
            [4.5509, -75.6652],
            [4.5502, -75.6669],
            [4.5467, -75.6667],
            [4.5456, -75.6620],
            [4.5476, -75.6576],
            [4.5376, -75.6635],
            [4.5254, -75.6777],
            [4.5268, -75.6800],
            [4.5243, -75.6828],
            [4.5213, -75.6836],
            [4.5216, -75.6857],
            [4.5200, -75.6873],
            [4.5194, -75.6881],
            [4.5175, -75.6900],
            [4.5179, -75.6911],
            [4.5199, -75.6917],
            [4.5198, -75.6944],
            [4.5192, -75.6957],
            [4.5199, -75.6966],
            [4.5192, -75.6981],
            [4.5190, -75.7007],
            [4.5214, -75.7007],
            [4.5228, -75.6986],
            [4.5259, -75.6981],
            [4.5283, -75.7000],
            [4.5302, -75.7030],
            [4.5324, -75.7026],
            [4.5330, -75.7064],
            [4.5335, -75.7086],
            [4.5348, -75.7100],
            [4.5386, -75.7094],
            [4.5407, -75.7086],
            [4.5436, -75.7093],
            [4.5446, -75.6951],
            [4.5482, -75.6883]
        ]
    },
    {
        name: 'roja',
        fee: 7000,
        color: '#d32f2f',
        label: '🔴 Zona Roja',
        polygon: [
            [4.5568, -75.6839],
            [4.5558, -75.6741],
            [4.5606, -75.6667],
            [4.5614, -75.6603],
            [4.5687, -75.6552],
            [4.5712, -75.6517],
            [4.5730, -75.6494],
            [4.5754, -75.6476],
            [4.5767, -75.6501],
            [4.5798, -75.6497],
            [4.5762, -75.6365],
            [4.5699, -75.6401],
            [4.5678, -75.6412],
            [4.5647, -75.6421],
            [4.5632, -75.6429],
            [4.5584, -75.6452],
            [4.5553, -75.6482],
            [4.5498, -75.6499],
            [4.5443, -75.6534],
            [4.5388, -75.6586],
            [4.5346, -75.6614],
            [4.5304, -75.6656],
            [4.5279, -75.6670],
            [4.5283, -75.6706],
            [4.5301, -75.6704],
            [4.5282, -75.6728],
            [4.5262, -75.6748],
            [4.5249, -75.6767],
            [4.5254, -75.6787],
            [4.5247, -75.6810],
            [4.5232, -75.6826],
            [4.5207, -75.6825],
            [4.5203, -75.6842],
            [4.5203, -75.6858],
            [4.5173, -75.6878],
            [4.5132, -75.6864],
            [4.5108, -75.6873],
            [4.5069, -75.6887],
            [4.5052, -75.6900],
            [4.5045, -75.6915],
            [4.5024, -75.6929],
            [4.5024, -75.6940],
            [4.5024, -75.6955],
            [4.5023, -75.6959],
            [4.5020, -75.6972],
            [4.4994, -75.6988],
            [4.5001, -75.6997],
            [4.5034, -75.6990],
            [4.5038, -75.7008],
            [4.5050, -75.7014],
            [4.5050, -75.7014],
            [4.5056, -75.7017],
            [4.5067, -75.6983],
            [4.5088, -75.6981],
            [4.5103, -75.6960],
            [4.5109, -75.6998],
            [4.5095, -75.7020],
            [4.5093, -75.7038],
            [4.5097, -75.7042],
            [4.5097, -75.7052],
            [4.5094, -75.7055],
            [4.5113, -75.7025],
            [4.5120, -75.7044],
            [4.5128, -75.7087],
            [4.5132, -75.7115],
            [4.5134, -75.7131],
            [4.5117, -75.7137],
            [4.5112, -75.7164],
            [4.5136, -75.7173],
            [4.5122, -75.7193],
            [4.5137, -75.7216],
            [4.5244, -75.7190],
            [4.5260, -75.7171],
            [4.5285, -75.7168],
            [4.5290, -75.7182],
            [4.5317, -75.7178],
            [4.5338, -75.7177],
            [4.5350, -75.7165],
            [4.5380, -75.7119],
            [4.5485, -75.7106]
        ]
    },
    {
        name: 'negra',
        fee: 8000,
        color: '#bbbbbb',
        label: '⬛ Zona Negra',
        polygon: [
            [4.5638, -75.6656],
            [4.5739, -75.6533],
            [4.5828, -75.6527],
            [4.5856, -75.6440],
            [4.5815, -75.6299],
            [4.5504, -75.6464],
            [4.5352, -75.6566],
            [4.5268, -75.6672],
            [4.5226, -75.6758],
            [4.5104, -75.6851],
            [4.5021, -75.6890],
            [4.4966, -75.6922],
            [4.4982, -75.6949],
            [4.4944, -75.7042],
            [4.5038, -75.7072],
            [4.5043, -75.7135],
            [4.5090, -75.7124],
            [4.5090, -75.7187],
            [4.5129, -75.7232],
            [4.5134, -75.7282],
            [4.5144, -75.7286],
            [4.5163, -75.7282],
            [4.5172, -75.7250],
            [4.5182, -75.7217],
            [4.5250, -75.7219],
            [4.5309, -75.7211],
            [4.5381, -75.7156],
            [4.5491, -75.7142]
        ]
    }
];
// Rastrear origen del clic para evitar cierre de modales al arrastrar el mouse fuera
let _lastMousedownTarget = null;
document.addEventListener('mousedown', (e) => { _lastMousedownTarget = e.target; }, true);

let checkoutDeliveryZone = null;
let checkoutDeliveryFeeAmount = 0;
let checkoutDeliveryLocation = null;
let checkoutDeliveryLocationConfirmed = false;
let checkoutDeliveryFeePending = false;
const PUBLIC_SCHEDULED_ORDERS_VISIBLE = false;
let checkoutIsScheduled = false;
let checkoutScheduledDate = '';
let checkoutScheduledTime = '';
// Créditos ROAL del minijuego (Block ROAL, /juega): saldo en COP y tope % del pedido. El servidor (pricing.js) es la autoridad;
// esto solo da feedback inmediato en el checkout.
let checkoutUseGameCredit = false;
let gameCreditState = { saldo: 0, topePct: 0, at: 0 };
let checkoutPointsToRedeem = 0; // cuántos puntos de lealtad el cliente eligió canjear en este checkout
let activeMenuSection = 'PORTADA';
let featuredProductsUnsubscribe = null;
let categoriesUnsubscribe = null;
let buttonsUnsubscribe = null;
let brandingUnsubscribe = null;
let _publicBrandingConfig = { restaurantName: 'Roal Burger' };
let recomendadoOverrideUnsubscribe = null;
let promocionesUnsubscribe = null;
let combosEspecialesListenerUnsubscribe = null;
let promos2x1Unsubscribe = null;
let openingAdUnsubscribe = null;
let latestProducts = [];
let activeCategories = null;
let activeCategoryMeta = [];
let allCategoryMeta = [];
let buttonConfigsMap = new Map();

// Vibración táctil breve en botones CTA — solo Android/dispositivos compatibles
function _hapticTap() { try { navigator.vibrate?.([30]); } catch (_) {} }
let selectedCategoryKey = '';
let featuredCarouselResumeTimer = null;
let featuredCarouselUserPaused = false;
let orderingStatusToastTimer = null;
let orderSentToastTimer = null;
let publicFirebaseDbInstance   = null;
let publicFirebaseFnInstance   = null;
let publicFirebaseAuthInstance = null;
let publicUpgradesConfig = null;
let _publicUpgradePending = null;
let paymentFlowUI = null;
let _customerPaymentMethods = null;
let _latestBebidas = [];
let _latestAcompanantes = [];
let _latestCombosPacks = [];
let _catalogoVisibilidad = { bebidas_menu: true, acompanantes_menu: true };

// ── Historial para botón atrás de Android ──
let _modalHistoryDepth = 0;
let _skipNextPopstate  = false;
let _closingByBackBtn  = false;

// ── Gestión centralizada de pantallas secundarias ──
const _SECONDARY_SCREENS = ['promoScreen', 'perfilScreen', 'ayudaScreen', 'combosScreen', 'menuCarouselScreen', 'promoCarouselScreen'];
let _screenHistoryPushed = false;

function _pushModalState() {
    _modalHistoryDepth++;
    history.pushState({ roalModal: _modalHistoryDepth }, '');
}

function _popModalState() {
    if (_modalHistoryDepth > 0) {
        _modalHistoryDepth--;
        // 27 dic 2026, Johan: en iPhone la X del carrito lo sacaba de la página. Si el registro
        // de la ventana ya no está (otra ventana cerrada justo antes lo consumió), ir "atrás"
        // salía de la web. Solo se va atrás cuando la entrada actual es de una ventana nuestra.
        const st = history.state;
        if (!st || !st.roalModal) return;
        _skipNextPopstate = true;
        history.back();
    }
}

// ── Pila genérica de modales para el botón atrás ──
// Antes solo 4 modales (recibo, pago, carrito, sheet de upsell) empujaban historial -- todos los
// demás (opciones de producto, cupones, cuenta de cliente) dejaban que el botón atrás de Android
// sacara de la app en vez de cerrarlos. En vez de repetir el chequeo a mano en el popstate por
// cada uno (~20 modales), cada open/close se registra acá una sola vez y el popstate solo
// pregunta "¿hay algo en la pila?" -- ver _pushGenericModal/_popGenericModal.
let _genericModalStack = [];

function _pushGenericModal(closeFn) {
    _pushModalState();
    _genericModalStack.push(closeFn);
}

// Llamar siempre que el modal se cierre de verdad (por X, click afuera, guardado exitoso, o el
// propio botón atrás) -- nunca solo condicionado a _closingByBackBtn, para que la pila no quede
// con una referencia a un modal que ya no existe.
function _popGenericModal(closeFn) {
    const idx = _genericModalStack.lastIndexOf(closeFn);
    if (idx !== -1) _genericModalStack.splice(idx, 1);
    if (!_closingByBackBtn) _popModalState();
}
let activeCustomerProfile = null;
// Identidad de Google capturada antes de que el cliente tenga un documento clientes/phone_X
// (primera visita, sin registro previo). Solo sirve para prellenar el nombre en el checkout y
// para vincular Google automaticamente cuando el pedido se confirma (ver createOrderFromCart).
let pendingGoogleIdentity = null;
let customerAuthUI = null;
let customerRegisterUI = null;
let customerConsentDocumentUI = null;
let customerDeleteAccountUI = null;
let customerPasswordResetUI = null;
let customerOrdersUnsubscribe = null;
let customerMessagesUnsubscribe = null;
let customerClientDocUnsubscribe = null;
let orderReceiptUI = null;
let customerProfileOrdersState = [];
let customerProfileMessagesState = [];

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizePhoneDigits(value) {
    const digits = String(value || '').replace(/\D+/g, '');
    // El placeholder del campo de telefono ("+57 300 000 0000") invita a escribir el indicativo
    // de pais -- sin quitarlo aqui, "+57 300 1234567" y "300 1234567" quedaban como dos numeros
    // distintos para el backend (mismo bug que corrige normalizeColombianPhoneDigits en
    // functions/index.js). Se quita el "57" solo cuando sobran exactamente esos 2 digitos y lo
    // que queda es un celular valido (empieza en 3).
    if (digits.length === 12 && digits.startsWith('573')) {
        return digits.slice(2);
    }
    return digits;
}

// Celular colombiano valido: exactamente 10 digitos y siempre empieza en 3 (300-350 aprox) --
// "0000000000" o un fijo de 10 digitos pasaban el viejo chequeo generico de "al menos 10
// digitos" sin ser un celular real capaz de recibir WhatsApp. Mismo criterio que
// isValidColombianMobile en functions/index.js (la autoridad real; esto es solo feedback
// inmediato antes del round-trip al servidor).
function isValidColombianMobile(digits) {
    return /^3\d{9}$/.test(String(digits || ''));
}

let _leafletPromise = null;
function _ensureLeaflet() {
    if (window.L) return Promise.resolve();
    if (_leafletPromise) return _leafletPromise;
    _leafletPromise = new Promise((resolve, reject) => {
        if (!document.querySelector('link[href*="leaflet"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            link.crossOrigin = '';
            document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.crossOrigin = '';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Leaflet no pudo cargar'));
        document.head.appendChild(script);
    });
    return _leafletPromise;
}

function normalizeCustomerPin(value) {
    return String(value || '').replace(/\D+/g, '').slice(0, 6);
}

// Rótulos de pantalla que NO son una dirección real (nunca se guardan como dirección del cliente).
const esRotuloDireccion = (t) => /^(sin direcci[oó]n registrada|recoge en el local|retira en el local|come en el local|comer en el local|no registrad[oa])$/i.test(String(t || '').trim());
function normalizeCustomerSavedAddresses(rawAddresses = [], primaryAddress = '') {
    const normalizedAddresses = [];
    const seen = new Set();
    let primaryFound = false;

    const appendAddressEntry = (entry) => {
        // Mismo cuidado que getCustomerSavedAddressLabel: si `entry` es un objeto sin
        // .address/.value/.label (ej. quedo guardado solo con coordenadas de un pin, sin
        // texto), NO caer al objeto completo -- String(objeto) da "[object Object]", que no
        // es vacio y se colaria como si fuera una direccion real guardada.
        const safeAddress = String((typeof entry === 'string' ? entry : (entry?.address || entry?.value || entry?.label)) || '').trim();
        const normalizedKey = safeAddress.toLowerCase();
        if (!safeAddress || esRotuloDireccion(safeAddress) || seen.has(normalizedKey)) {
            return;
        }

        seen.add(normalizedKey);
        // null o "" daban 0 (Number(null) === 0) y la dirección quedaba con pin en 0,0: "fuera de zona".
        const _coord = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) || Number(v) === 0) ? null : Number(v);
        let latitude = _coord(entry?.latitude);
        let longitude = _coord(entry?.longitude);
        if (latitude === null || longitude === null) { latitude = null; longitude = null; }
        const primary = Boolean(entry?.primary);

        if (primary) {
            primaryFound = true;
        }

        normalizedAddresses.push({
            address: safeAddress,
            latitude,
            longitude,
            primary
        });
    };

    // rawAddresses primero: si `primaryAddress` (texto suelto, sin coordenadas) coincide con una
    // entrada real que ya trae latitude/longitude, debe ganar la entrada real — si se agregara
    // primero el "stub" de primaryAddress, quedaria marcado como visto y la entrada real con
    // coordenadas se descartaria por duplicada, perdiendo silenciosamente la ubicacion guardada.
    if (Array.isArray(rawAddresses)) {
        rawAddresses.forEach((entry) => appendAddressEntry(entry));
    }

    if (primaryAddress) {
        appendAddressEntry({ address: primaryAddress, primary: true });
    }

    if (!primaryFound && normalizedAddresses.length > 0) {
        normalizedAddresses[0].primary = true;
    }

    return normalizedAddresses.slice(0, MAX_CUSTOMER_SAVED_ADDRESSES);
}

function appendCustomerSavedAddress(rawAddresses = [], newAddress = '') {
    const addresses = normalizeCustomerSavedAddresses(rawAddresses);
    const newEntry = typeof newAddress === 'string'
        ? { address: String(newAddress || '').trim(), latitude: null, longitude: null, primary: false }
        : { address: String(newAddress?.address || newAddress?.value || newAddress?.label || '').trim(), latitude: Number.isFinite(Number(newAddress?.latitude)) ? Number(newAddress.latitude) : null, longitude: Number.isFinite(Number(newAddress?.longitude)) ? Number(newAddress.longitude) : null, primary: Boolean(newAddress?.primary) };

    if (!newEntry.address) {
        return addresses;
    }

    return normalizeCustomerSavedAddresses([...addresses, newEntry], addresses[0]?.address || newEntry.address);
}

function getCustomerSavedAddresses(profile = {}) {
    return normalizeCustomerSavedAddresses(profile?.savedAddresses || profile?.addresses || [], profile?.address || profile?.deliveryAddress || '');
}

function getCustomerSavedAddressLabel(savedAddressEntry) {
    if (!savedAddressEntry) {
        return '';
    }
    // savedAddressEntry puede llegar como string suelto (formato viejo) o como objeto
    // {address, latitude, longitude, primary}. El bug real: cuando era un objeto SIN texto
    // de dirección (ej. guardado solo con coordenadas de un pin), `entry.address || entry`
    // caía al objeto completo y String(objeto) devolvía literalmente "[object Object]" —
    // eso se guardaba como la dirección del pedido y pasaba la validación de "no vacío"
    // porque la cadena no estaba vacía, solo era basura.
    if (typeof savedAddressEntry === 'string') {
        return savedAddressEntry.trim();
    }
    return String(savedAddressEntry.address || '').trim();
}

function getSelectedCheckoutSavedAddress() {
    if (!checkoutInfoUI || !Array.isArray(checkoutInfoUI.savedAddresses)) {
        return null;
    }

    const idx = Number(checkoutInfoUI.selectedAddressIndex ?? -1);
    if (!Number.isFinite(idx) || idx < 0 || idx >= checkoutInfoUI.savedAddresses.length) {
        return null;
    }

    return checkoutInfoUI.savedAddresses[idx] || null;
}


function normalizeCustomerProfile(raw = {}, fallbackId = '') {
    const customerPhone = String(raw.customerPhone || raw.phone || '').trim();
    const customerPhoneDigits = normalizePhoneDigits(raw.customerPhoneDigits || customerPhone);
    const savedAddresses = getCustomerSavedAddresses(raw);
    const address = String(savedAddresses[0]?.address || raw.address || raw.deliveryAddress || '').trim();
    const customerName = String(raw.customerName || raw.name || '').trim();

    if (!customerPhoneDigits) {
        return null;
    }

    return {
        id: String(raw.id || fallbackId || `phone_${customerPhoneDigits}`).trim(),
        customerName,
        customerPhone,
        customerPhoneDigits,
        address,
        savedAddresses,
        // El PIN ya no viaja al navegador (vive en clientes_credenciales, solo Admin SDK) —
        // las Cloud Functions devuelven `hasPassword` directo en vez de un hash para comparar.
        hasPassword: Boolean(raw.hasPassword) || Boolean(raw.passwordHash),
        privacyConsentAccepted: Boolean(raw.privacyConsentAccepted),
        marketingConsentAccepted: Boolean(raw.marketingConsentAccepted),
        fechaCumple: String(raw.fechaCumple || ''),
        consentAcceptedAt: raw.consentAcceptedAt || null,
        consentVersion: String(raw.consentVersion || '').trim(),
        totalOrders: Number(raw.totalOrders || 0),
        totalSpent: Number(raw.totalSpent || 0),
        puntosDisponibles: Math.max(0, Number(raw.puntosDisponibles) || 0),
        puntosAcumuladosTotal: Math.max(0, Number(raw.puntosAcumuladosTotal) || 0),
        lastOrderCode: String(raw.lastOrderCode || '').trim(),
        lastOrderId: String(raw.lastOrderId || '').trim(),
        lastOrderTotal: Number(raw.lastOrderTotal || 0),
        googleUid: String(raw.googleUid || '').trim(),
        googleEmail: String(raw.googleEmail || '').trim(),
        pendingDeletion: Boolean(raw.pendingDeletion),
        deletionScheduledAt: raw.deletionScheduledAt || null
    };
}

function loadStoredCustomerProfile() {
    try {
        const raw = window.localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
        if (!raw) {
            return null;
        }

        return normalizeCustomerProfile(JSON.parse(raw));
    } catch (error) {
        return null;
    }
}

function persistCustomerProfile(profile) {
    if (!profile) {
        window.localStorage.removeItem(CUSTOMER_PROFILE_STORAGE_KEY);
        return;
    }

    window.localStorage.setItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

function loadStoredPendingGoogleIdentity() {
    try {
        const raw = window.localStorage.getItem(PENDING_GOOGLE_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const googleUid = String(parsed?.googleUid || '').trim();
        if (!googleUid) return null;
        return {
            googleUid,
            googleEmail: String(parsed?.googleEmail || '').trim(),
            googleName: String(parsed?.googleName || '').trim()
        };
    } catch (error) {
        return null;
    }
}

function persistPendingGoogleIdentity(identity) {
    if (!identity) {
        window.localStorage.removeItem(PENDING_GOOGLE_STORAGE_KEY);
        return;
    }
    window.localStorage.setItem(PENDING_GOOGLE_STORAGE_KEY, JSON.stringify(identity));
}

function clearPendingGoogleIdentity() {
    pendingGoogleIdentity = null;
    persistPendingGoogleIdentity(null);
}

const LOYALTY_BANNER_DISMISSED_KEY = 'rb_loyalty_banner_dismissed_v1';

// Banner no invasivo (no fixed/sticky, dentro del flujo normal de la página) avisando que se
// pueden acumular puntos -- se puede cerrar, y vuelve a aparecer en la proxima sesion (pestaña
// nueva o navegador reabierto). sessionStorage en vez de localStorage a proposito: cerrarlo no
// debe ser "para siempre" en el dispositivo, solo por esta visita.
function initLoyaltyPointsBanner() {
    const banner = document.getElementById('loyaltyPointsBanner');
    if (!banner) return;
    if (!LOYALTY_UI_VISIBLE) {
        banner.hidden = true;
        banner.remove();
        checkoutPointsToRedeem = 0;
        return;
    }
    try {
        if (window.sessionStorage.getItem(LOYALTY_BANNER_DISMISSED_KEY) === '1') {
            return;
        }
    } catch (_) {}
    banner.hidden = false;
    document.getElementById('loyaltyPointsBannerClose')?.addEventListener('click', () => {
        banner.hidden = true;
        try { window.sessionStorage.setItem(LOYALTY_BANNER_DISMISSED_KEY, '1'); } catch (_) {}
    });
}

function updateCustomerSessionUI() {
    const button = document.getElementById('customerSessionButton');
    const kicker = document.getElementById('customerSessionKicker');
    const label = document.getElementById('customerSessionLabel');
    const guestRegisterBanner = document.getElementById('guestRegisterBanner');
    const bottomAuthNav = document.getElementById('bottomAuthNav');

    if (!(button instanceof HTMLButtonElement) || !kicker || !label) {
        return;
    }

    if (activeCustomerProfile) {
        const firstName = String(activeCustomerProfile.customerName || 'Mi perfil').trim().split(/\s+/)[0] || 'Mi perfil';
        button.classList.add('is-authenticated');
        kicker.textContent = 'Perfil abierto';
        label.textContent = firstName;
        if (guestRegisterBanner instanceof HTMLElement) {
            guestRegisterBanner.hidden = true;
        }
        document.body.classList.remove('has-guest-register-banner');
        document.body.classList.add('has-auth-nav');
    } else {
        button.classList.remove('is-authenticated');
        kicker.textContent = 'Mi cuenta';
        label.textContent = 'Iniciar sesión';
        // Banner de "Descuentos exclusivos / Registrate" desactivado a pedido — se deja oculto
        // siempre (antes se mostraba a cualquier invitado sin sesion).
        if (guestRegisterBanner instanceof HTMLElement) {
            guestRegisterBanner.hidden = true;
        }
        document.body.classList.remove('has-guest-register-banner');
        document.body.classList.remove('has-auth-nav');
    }
}

function getDynamicGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '¡Buenos días';
    if (hour >= 12 && hour < 18) return '¡Buenas tardes';
    return '¡Buenas noches';
}

function showWelcomeGreeting(profile) {
    if (!profile?.customerName) return;

    const firstName = profile.customerName.split(/\s+/)[0] || '';
    if (!firstName) return;

    const greeting = getDynamicGreeting();
    const emojis = ['🎉', '🔥', '👋', '✨', '🎊'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

    const toast = document.createElement('div');
    toast.id = 'welcomeGreetingToast';
    toast.style.cssText = `
        position: fixed;
        top: 18px;
        left: 50%;
        transform: translateX(-50%) translateY(-130%);
        z-index: 999999;
        background: linear-gradient(135deg, #FE6B00, #FE6B00);
        color: #fff7ef;
        padding: 13px 24px;
        border-radius: 40px;
        font-family: 'Oswald', sans-serif;
        font-size: 1rem;
        line-height: 1.4;
        box-shadow: 0 8px 28px rgba(255, 90, 0, 0.4), 0 0 0 1px rgba(255,255,255,0.15);
        text-align: center;
        width: min(90vw, 400px);
        opacity: 0;
        transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.34, 1.3, 0.64, 1);
        pointer-events: none;
        user-select: none;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
    `;
    toast.innerHTML = `${randomEmoji} ${greeting}, <strong>${escapeHtml(firstName)}</strong>! Bienvenido a ROAL BURGER ${randomEmoji}`;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-130%)';
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

async function _applyServerSideCouponLocks(profile) {
    if (!profile?.customerPhoneDigits) return;
    try {
        const db = getPublicFirebaseDb();
        const snap = await db.collection(CLIENTS_COLLECTION).doc(`phone_${profile.customerPhoneDigits}`).get();
        if (!snap.exists) return;
        const locks = snap.data()?.cupones_bloqueados || {};
        const now = new Date();
        Object.entries(locks).forEach(([couponId, lock]) => {
            const expiresAt = lock.expiresAt?.toDate ? lock.expiresAt.toDate() : new Date(lock.expiresAt);
            if (expiresAt > now) _setRedeemLock(couponId);
        });
    } catch (_) {}
}

function setActiveCustomerProfile(profile) {
    activeCustomerProfile = profile ? normalizeCustomerProfile(profile) : null;
    setTimeout(() => { try { renderTemporadaPromoHome(); } catch (_) {} }, 0);
    persistCustomerProfile(activeCustomerProfile);
    if (activeCustomerProfile) {
        _applyServerSideCouponLocks(activeCustomerProfile);
        // Cualquier sesion real (login por telefono/PIN, registro, Google ya vinculado) invalida
        // una identidad de Google "pendiente" que hubiera quedado de una visita anterior — nunca
        // debe intentar auto-vincularse a un pedido de otra persona en el mismo dispositivo.
        clearPendingGoogleIdentity();
    }
    updateCustomerSessionUI();
    syncCustomerProfileRealtimeStreams();
    renderCustomerOrdersPanel();
    renderCustomerMessagesPanel();
    if (activeCustomerProfile) {
        showWelcomeGreeting(activeCustomerProfile);
    }
}

function clearActiveCustomerProfile() {
    activeCustomerProfile = null;
    setTimeout(() => { try { renderTemporadaPromoHome(); } catch (_) {} }, 0);
    persistCustomerProfile(null);
    clearPendingGoogleIdentity();
    updateCustomerSessionUI();
    syncCustomerProfileRealtimeStreams();
    customerProfileOrdersState = [];
    customerProfileMessagesState = [];
    renderCustomerOrdersPanel();
    renderCustomerMessagesPanel();
}

function getTimestampMillis(value) {
    if (value && typeof value.toMillis === 'function') {
        return value.toMillis();
    }
    if (value instanceof Date) {
        return value.getTime();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }

    const parsed = Date.parse(String(value || ''));
    return Number.isFinite(parsed) ? parsed : 0;
}

function formatProfileDateTime(value) {
    const millis = getTimestampMillis(value);
    if (!millis) {
        return 'Sin fecha';
    }

    return new Intl.DateTimeFormat('es-CO', {
        timeZone: 'America/Bogota',
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(new Date(millis));
}

function getPublicOrderStatusMeta(status = '', fulfillmentType = '') {
    const normalized = String(status || '').trim().toLowerCase();
    switch (normalized) {
        case 'pendiente':
            return { label: 'Pedido recibido', detail: 'Tu pedido fue recibido por el restaurante.', className: 'pending' };
        case 'preparacion':
            return { label: 'En preparacion', detail: 'Estamos preparando tu pedido.', className: 'preparing' };
        case 'esperando_domiciliario':
            return { label: 'Esperando domiciliario', detail: 'Tu pedido esta listo y esperando repartidor.', className: 'waiting' };
        case 'camino':
            return { label: 'En camino', detail: 'Tu pedido va en camino.', className: 'on-route' };
        case 'enviado':
            // Estado intermedio: el restaurante ya despachó el pedido. Pasa solo a 'entregado'
            // ~20 min después (barrido sweepEnviadoToEntregado en functions/index.js).
            return fulfillmentType === 'pickup'
                ? { label: 'Casi listo', detail: 'Tu pedido esta por quedar listo.', className: 'on-route' }
                : { label: 'Enviado', detail: 'Tu pedido ya salio hacia tu direccion.', className: 'on-route' };
        case 'listo_recoger':
            return { label: 'Pedido listo', detail: 'Tu pedido ya esta listo para recoger.', className: 'ready' };
        case 'entregado':
            return { label: 'Despachado', detail: fulfillmentType === 'pickup' ? 'Tu pedido fue despachado en el local.' : 'Tu pedido ya fue despachado.', className: 'delivered' };
        case 'cancelado':
            return { label: 'Cancelado', detail: 'Este pedido fue cancelado. Contáctanos si tienes dudas.', className: 'cancelled' };
        default:
            return { label: 'En proceso', detail: 'Estamos revisando tu pedido.', className: 'pending' };
    }
}

function unsubscribeCustomerProfileStreams() {
    if (typeof customerOrdersUnsubscribe === 'function') {
        customerOrdersUnsubscribe();
    }
    if (typeof customerMessagesUnsubscribe === 'function') {
        customerMessagesUnsubscribe();
    }
    if (typeof customerClientDocUnsubscribe === 'function') {
        customerClientDocUnsubscribe();
    }
    customerOrdersUnsubscribe = null;
    customerMessagesUnsubscribe = null;
    customerClientDocUnsubscribe = null;
}

function syncCustomerProfileRealtimeStreams() {
    unsubscribeCustomerProfileStreams();

    if (!activeCustomerProfile?.customerPhoneDigits) {
        return;
    }

    const db = getPublicFirebaseDb();
    const phoneDigits = activeCustomerProfile.customerPhoneDigits;

    const rawPhone = String(activeCustomerProfile.customerPhone || '').trim();
    // Buscar pedidos tanto por dígitos normalizados como por teléfono crudo (mayor compatibilidad)
    const _mergeOrderSnapshots = () => {
        const seen = new Set();
        const merged = [];
        for (const doc of (_ordersSnapshotByDigits || []).concat(_ordersSnapshotByPhone || [])) {
            if (!seen.has(doc.id)) { seen.add(doc.id); merged.push(doc); }
        }
        customerProfileOrdersState = merged.sort((a, b) => getTimestampMillis(b.createdAt || b.updatedAt) - getTimestampMillis(a.createdAt || a.updatedAt));
        renderCustomerOrdersPanel();
    };
    let _ordersSnapshotByDigits = [];
    let _ordersSnapshotByPhone  = [];

    const unsubDigits = db.collection(ORDERS_COLLECTION)
        .where('customerPhoneDigits', '==', phoneDigits)
        .onSnapshot((snap) => {
            _ordersSnapshotByDigits = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            _mergeOrderSnapshots();
        }, () => undefined);

    const unsubPhone = rawPhone ? db.collection(ORDERS_COLLECTION)
        .where('customerPhone', '==', rawPhone)
        .onSnapshot((snap) => {
            _ordersSnapshotByPhone = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            _mergeOrderSnapshots();
        }, () => undefined) : null;

    customerOrdersUnsubscribe = () => { unsubDigits(); if (unsubPhone) unsubPhone(); };

    // Puntos de lealtad: se acreditan/descuentan en segundo plano (Cloud Functions), sin que el
    // navegador haga ninguna escritura -- sin este listener, activeCustomerProfile.puntosDisponibles
    // quedaba fijo en lo que se leyó al iniciar sesión hasta el próximo login (bug reportado
    // 2026-09-11: un pedido se entregó y acreditó puntos en Firestore, pero el perfil abierto
    // seguía mostrando 0). Solo se sincronizan los 2 campos de puntos -- el resto del perfil
    // (nombre, dirección, etc.) se sigue actualizando únicamente vía los flujos explícitos de
    // guardado, para no pisar una edición en curso con un snapshot a mitad de escribir.
    customerClientDocUnsubscribe = db.collection(CLIENTS_COLLECTION).doc(`phone_${phoneDigits}`)
        .onSnapshot((snap) => {
            if (!snap.exists || !activeCustomerProfile) return;
            const data = snap.data() || {};
            const freshAvailable = Math.max(0, Number(data.puntosDisponibles) || 0);
            const freshTotal = Math.max(0, Number(data.puntosAcumuladosTotal) || 0);
            if (activeCustomerProfile.puntosDisponibles === freshAvailable && activeCustomerProfile.puntosAcumuladosTotal === freshTotal) {
                return;
            }
            activeCustomerProfile.puntosDisponibles = freshAvailable;
            activeCustomerProfile.puntosAcumuladosTotal = freshTotal;
            persistCustomerProfile(activeCustomerProfile);
            const heroPointsEl = document.querySelector('#perfilContent .cp-hero-points');
            if (heroPointsEl) {
                heroPointsEl.textContent = `${freshAvailable.toLocaleString('es-CO')} puntos disponibles`;
            }
        }, () => undefined);

    customerMessagesUnsubscribe = db.collection(MESSAGES_COLLECTION)
        .where('customerPhoneDigits', '==', phoneDigits)
        .onSnapshot((snapshot) => {
            customerProfileMessagesState = snapshot.docs
                .map((doc) => ({ id: doc.id, ...doc.data() }))
                .filter((message) => {
                    const type = String(message.type || '').trim();
                    return type === 'customer_direct_message' || type === 'admin_direct_reply';
                })
                .sort((a, b) => getTimestampMillis(a.createdAt || a.updatedAt) - getTimestampMillis(b.createdAt || b.updatedAt));
            renderCustomerMessagesPanel();
        }, () => undefined);
}

function renderCustomerOrdersPanel() {
    if (!customerAuthUI?.ordersCurrent || !customerAuthUI?.ordersHistory) {
        return;
    }

    const _doneStatuses = ['entregado', 'cancelado'];
    const currentOrder = customerProfileOrdersState.find((order) => !_doneStatuses.includes(String(order.status || '').trim().toLowerCase()));
    if (!currentOrder) {
        customerAuthUI.ordersCurrent.innerHTML = `
            <div class="customer-profile-empty-card">
                <strong>No tienes pedidos en curso.</strong>
                <p>Cuando hagas un pedido, aqui veras su estado actualizado en tiempo real.</p>
            </div>
        `;
    } else {
        const statusMeta = getPublicOrderStatusMeta(currentOrder.status, currentOrder.fulfillmentType);
        customerAuthUI.ordersCurrent.innerHTML = `
            <div class="customer-live-order-card ${escapeHtml(statusMeta.className)}">
                <div class="customer-live-order-head">
                    <div>
                        <strong>${escapeHtml(currentOrder.code || 'Pedido en curso')}</strong>
                        <span>${escapeHtml(formatProfileDateTime(currentOrder.createdAt || currentOrder.updatedAt))}</span>
                    </div>
                    <span class="customer-live-order-status ${escapeHtml(statusMeta.className)}">${escapeHtml(statusMeta.label)}</span>
                </div>
                <p>${escapeHtml(statusMeta.detail)}</p>
                <div class="customer-live-order-meta">
                    <span>${escapeHtml(currentOrder.fulfillmentType === 'pickup' ? 'Recoger en local' : currentOrder.fulfillmentType === 'mesa' ? 'Comer en el local' : 'Domicilio')}</span>
                    <span>${escapeHtml(formatCurrency(Number(currentOrder.total || 0)))}</span>
                    <span>${escapeHtml(`${Array.isArray(currentOrder.items) && currentOrder.items.length ? currentOrder.items.reduce((s, i) => s + (i.parentItemKey ? 0 : Number(i.quantity || 0)), 0) : Number(currentOrder.totalItems || currentOrder.itemCount || 0)} productos`)}</span>
                </div>
            </div>
        `;
    }

    const historyOrders = customerProfileOrdersState.filter((order) => _doneStatuses.includes(String(order.status || '').trim().toLowerCase()));

    if (!historyOrders.length) {
        customerAuthUI.ordersHistory.innerHTML = `
            <div class="customer-profile-empty-card">
                <strong>Aun no tienes historial.</strong>
                <p>Tus pedidos anteriores apareceran aqui con su informacion completa.</p>
            </div>
        `;
        return;
    }

    customerAuthUI.ordersHistory.innerHTML = historyOrders
        .map((order) => {
            const statusMeta = getPublicOrderStatusMeta(order.status, order.fulfillmentType);
            const totalItems = Array.isArray(order.items) && order.items.length ? order.items.reduce((sum, i) => sum + (i.parentItemKey ? 0 : Number(i.quantity || 0)), 0) : Number(order.totalItems || order.itemCount || 0);
            return `
                <article class="customer-order-history-card" data-order-id="${escapeHtml(order.id || '')}" role="button" tabindex="0">
                    <div class="customer-order-history-head">
                        <strong>${escapeHtml(order.code || 'Pedido')}</strong>
                        <span class="customer-live-order-status ${escapeHtml(statusMeta.className)}">${escapeHtml(statusMeta.label)}</span>
                    </div>
                    <p>${escapeHtml(formatProfileDateTime(order.createdAt || order.updatedAt))}</p>
                    <div class="customer-order-history-meta">
                        <span>${escapeHtml(order.fulfillmentType === 'pickup' ? 'Recoger en local' : order.fulfillmentType === 'mesa' ? 'Comer en el local' : 'Domicilio')}</span>
                        <span>${escapeHtml(formatCurrency(Number(order.total || 0)))}</span>
                        <span>${escapeHtml(`${totalItems} producto${totalItems === 1 ? '' : 's'}`)}</span>
                    </div>
                </article>
            `;
        })
        .join('');
}

// Comprobante de pedido — NO es una factura electronica (no cumple los requisitos
// legales de la DIAN: resolucion, numeracion autorizada, CUFE, firma digital, etc.),
// es solo un resumen visual del pedido, imprimible desde el navegador.
function openOrderReceiptModal(order) {
    closeOrderReceiptModal();

    const statusMeta = getPublicOrderStatusMeta(order.status, order.fulfillmentType);
    const items = Array.isArray(order.items) ? order.items : [];
    const fulfillmentLabel = order.fulfillmentType === 'pickup' ? 'Recoger en local' : order.fulfillmentType === 'mesa' ? 'Comer en el local' : 'Domicilio';
    const receivedAt = order.receivedAt || order.createdAt;
    const dispatchedAt = order.deliveredAt || null;
    const pmLabels = { efectivo: 'Efectivo', transferencia: 'Transferencia', nequi: 'Nequi', bancolombia: 'Bancolombia', daviplata: 'Daviplata', tarjeta: 'Tarjeta' };
    const pm = String(order.paymentMethod || '').trim().toLowerCase();
    const paymentLabel = pmLabels[pm] || (pm && pm !== 'pendiente' ? pm : 'Sin registrar');
    const subtotal = Number(order.subtotal ?? order.total ?? 0);
    const deliveryFee = Number(order.deliveryFee || 0);

    const modal = document.createElement('div');
    modal.id = 'orderReceiptModal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass order-receipt-card" role="dialog" aria-modal="true" aria-label="Comprobante de pedido">
            <button type="button" class="support-modal-close" aria-label="Cerrar comprobante">&times;</button>
            <p class="support-modal-kicker">Comprobante de pedido — no es factura</p>
            <h3 class="support-modal-title">${escapeHtml(order.code || 'Pedido')}</h3>
            <span class="customer-live-order-status ${escapeHtml(statusMeta.className)}">${escapeHtml(statusMeta.label)}</span>

            <div class="order-receipt-section">
                <div class="order-receipt-row"><span>Hora de recibido</span><strong>${escapeHtml(formatProfileDateTime(receivedAt))}</strong></div>
                ${dispatchedAt ? `<div class="order-receipt-row"><span>Hora de despachado</span><strong>${escapeHtml(formatProfileDateTime(dispatchedAt))}</strong></div>` : ''}
                <div class="order-receipt-row"><span>Tipo</span><strong>${escapeHtml(fulfillmentLabel)}</strong></div>
                ${order.deliveryAddress ? `<div class="order-receipt-row"><span>Direccion</span><strong>${escapeHtml(order.deliveryAddress)}</strong></div>` : ''}
                <div class="order-receipt-row"><span>Metodo de pago</span><strong>${escapeHtml(paymentLabel)}</strong></div>
            </div>

            <div class="order-receipt-items">
                ${items.map((item) => `
                    <div class="order-receipt-item">
                        <span class="order-receipt-item-qty">${escapeHtml(String(Number(item.quantity || 1)))}x</span>
                        <span class="order-receipt-item-name">${escapeHtml(item.productName || 'Producto')}${item.note ? `<em> — ${escapeHtml(item.note)}</em>` : ''}</span>
                        <span class="order-receipt-item-price">${escapeHtml(formatCurrency(Number(item.subtotal || 0)))}</span>
                    </div>
                `).join('')}
            </div>

            <div class="order-receipt-totals">
                <div class="order-receipt-row"><span>Subtotal</span><strong>${escapeHtml(formatCurrency(subtotal))}</strong></div>
                ${deliveryFee > 0 ? `<div class="order-receipt-row"><span>Domicilio</span><strong>${escapeHtml(formatCurrency(deliveryFee))}</strong></div>` : ''}
                <div class="order-receipt-row order-receipt-total-final"><span>Total</span><strong>${escapeHtml(formatCurrency(Number(order.total || 0)))}</strong></div>
            </div>

            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="orderReceiptCloseBtn">Cerrar</button>
                <button type="button" class="support-send-btn" id="orderReceiptPrintBtn">Imprimir</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    document.body.classList.add('has-order-receipt-open');

    orderReceiptUI = {
        modal,
        close: modal.querySelector('.support-modal-close'),
        closeButton: modal.querySelector('#orderReceiptCloseBtn'),
        printButton: modal.querySelector('#orderReceiptPrintBtn')
    };

    orderReceiptUI.close?.addEventListener('click', closeOrderReceiptModal);
    orderReceiptUI.closeButton?.addEventListener('click', closeOrderReceiptModal);
    orderReceiptUI.printButton?.addEventListener('click', () => window.print());

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeOrderReceiptModal();
        }
    });

    _pushModalState();
    syncBodyScrollLock();
}

function closeOrderReceiptModal() {
    if (!orderReceiptUI) {
        return;
    }
    orderReceiptUI.modal.remove();
    orderReceiptUI = null;
    document.body.classList.remove('has-order-receipt-open');
    if (!_closingByBackBtn) _popModalState();
    syncBodyScrollLock();
}

function renderCustomerMessagesPanel() {
    if (!customerAuthUI?.messagesThread) {
        return;
    }

    if (!customerProfileMessagesState.length) {
        customerAuthUI.messagesThread.innerHTML = `
            <div class="customer-messages-empty">
                <span>💬</span>
                <p>Aún no hay mensajes.<br>Escríbenos y te responderemos aquí.</p>
            </div>
        `;
        return;
    }

    customerAuthUI.messagesThread.innerHTML = customerProfileMessagesState
        .map((message) => {
            const isAdminReply = String(message.type || '').trim() === 'admin_direct_reply' || String(message.source || '').trim() === 'admin_panel';
            const authorLabel = isAdminReply ? _getRestaurantName() : 'Tú';
            return `
                <article class="customer-message-bubble ${isAdminReply ? 'is-admin' : 'is-customer'}">
                    <strong>${escapeHtml(authorLabel)}</strong>
                    <p>${escapeHtml(message.body || 'Sin mensaje.')}</p>
                    <span>${escapeHtml(formatProfileDateTime(message.createdAt || message.updatedAt))}</span>
                </article>
            `;
        })
        .join('');

    customerAuthUI.messagesThread.scrollTop = customerAuthUI.messagesThread.scrollHeight;
}

async function submitCustomerDirectMessage() {
    if (!activeCustomerProfile?.customerPhoneDigits || !customerAuthUI?.messageInput || !customerAuthUI?.messageFeedback) {
        return;
    }

    const body = String(customerAuthUI.messageInput.value || '').trim();
    customerAuthUI.messageFeedback.textContent = '';
    if (body.length < 3) {
        customerAuthUI.messageFeedback.textContent = 'Escribe un mensaje corto para comunicarte con el restaurante.';
        return;
    }

    try {
        const db = getPublicFirebaseDb();
        await db.collection(MESSAGES_COLLECTION).add({
            type: 'customer_direct_message',
            status: 'pending',
            subject: 'Mensaje desde perfil del cliente',
            body,
            customerName: String(activeCustomerProfile.customerName || '').trim() || 'Cliente sin nombre',
            customerPhone: String(activeCustomerProfile.customerPhone || '').trim() || activeCustomerProfile.customerPhoneDigits,
            customerPhoneDigits: activeCustomerProfile.customerPhoneDigits,
            customerAddress: String(activeCustomerProfile.address || '').trim(),
            source: 'public_web',
            createdAt: getPublicServerTimestamp(),
            updatedAt: getPublicServerTimestamp()
        });
        customerAuthUI.messageInput.value = '';
        customerAuthUI.messageFeedback.textContent = 'Tu mensaje fue enviado al restaurante.';
    } catch (error) {
        customerAuthUI.messageFeedback.textContent = error.message || 'No se pudo enviar el mensaje.';
    }
}

function getCheckoutFulfillmentType(value) {
    const normalized = String(value || '').trim().toLowerCase();
    if (normalized === 'pickup') return 'pickup';
    if (normalized === 'delivery') return 'delivery';
    if (normalized === 'dine_in' || normalized === 'mesa') return 'mesa';
    return '';
}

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
// SYNC: functions/agent/orderLogic.js — mismas dos funciones (ver tests/agent-order-logic-parity.test.js).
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
            // Domicilio jamás gratis: barrio sin tarifa cobra el mínimo de $6.000.
            return { nombre: String(barrio.nombre || '').trim(), tarifa: Number(barrio.tarifa) > 0 ? Number(barrio.tarifa) : DELIVERY_FEE_AMOUNT };
        }
    }
    return null;
}

function getCheckoutDeliveryFee(fulfillmentType) {
    if (getCheckoutFulfillmentType(fulfillmentType) !== 'delivery') return 0;
    // Mismo piso que cobra el servidor (functions/pricing.js): a domicilio nunca queda en $0.
    // Antes, sin zona (fuera de cobertura o pin sin confirmar) se mostraba $0 / "Gratis" y el
    // total sin domicilio, pero el pedido se guardaba con $6.000: el cliente veía otro total.
    const fee = Math.max(0, Number.isFinite(checkoutDeliveryFeeAmount) ? checkoutDeliveryFeeAmount : 0);
    return fee > 0 ? fee : DELIVERY_FEE_AMOUNT;
}

// El incremento de empaque aplica cuando el pedido es para recoger o a domicilio, no
// cuando es para comer en el local — mismo criterio que usa el POS del admin (orderType).
// Aviso corto y directo para el cliente: el +$2.000 de la promo 2×1 es EMPAQUE, no el domicilio.
function promo2x1EmpaqueNotaHtml() {
    return `<p class="promo-2x1-empaque">📦 Para llevar o domicilio se suma <strong>${formatCurrency(PROMO_2X1_INCREMENTO_AMOUNT)} de EMPAQUE</strong>. <strong>Eso no es el domicilio:</strong> el domicilio se cobra aparte y depende de tu dirección.</p>`;
}

function getCheckoutPromo2x1IncrementoFee(fulfillmentType) {
    const type = getCheckoutFulfillmentType(fulfillmentType);
    if (type !== 'pickup' && type !== 'delivery') return 0;
    return shoppingCart.reduce((sum, item) => {
        const opts = normalizeOrderOptions(item.orderOptions);
        return sum + (opts.promo2x1Incremento ? PROMO_2X1_INCREMENTO_AMOUNT * Number(item.quantity || 0) : 0);
    }, 0);
}

function getCheckoutOrderTotal(fulfillmentType) {
    return getCartTotalAmount() + getCheckoutDeliveryFee(fulfillmentType) + getCheckoutPromo2x1IncrementoFee(fulfillmentType) - getCheckoutPointsDiscountAmount() - getCheckoutGameCreditAmount();
}

function getCheckoutDiscountAmount() {
    return getCartDiscountTotalAmount();
}

// SYNC: functions/pricing.js LOYALTY_POINT_VALUE_COP — 1 punto = $50 COP (2027-01-02, regla de Johan: 5 % de vuelta).
const LOYALTY_POINT_VALUE_COP = 50;

// Interruptor de la parte VISIBLE del programa de puntos en el menú público (banner, saldo en el
// perfil y canje en el checkout). En false los puntos se siguen acumulando en segundo plano, pero
// el cliente no los ve ni los puede canjear. Para volver a mostrarlos: true.
const LOYALTY_UI_VISIBLE = true;
// SYNC: functions/pricing.js LOYALTY_MAX_REDEEM_PCT -- con puntos se paga máximo el 50 % del subtotal elegible.
const LOYALTY_MAX_REDEEM_PCT = 50;

// Los puntos solo se pueden CANJEAR en estas categorías (a pedido del negocio) -- combos,
// promociones (Recomendado del día/cupones) y el resto de categorías no aplican. No afecta cómo
// se GANAN los puntos, solo contra qué parte del subtotal se puede aplicar el descuento del canje.
// SYNC (parcial, a propósito): mismas keywords que functions/pricing.js
// LOYALTY_REDEEMABLE_CATEGORY_KEYWORDS, pero la verificación NO es idéntica -- esta versión
// cliente solo da un hint inmediato en la UI y confía en item.categoryName (el dato real que
// ya viene del catálogo cargado en el navegador para armar el carrito). El servidor
// (pricing.js: isLoyaltyEligibleItem) NUNCA confía en ese campo -- verifica siempre contra el
// catálogo real (findProductByName), precisamente porque un cliente modificado a mano podría
// mandar cualquier categoryName. Si alguien manipula esto en su propio navegador, lo único que
// logra es ver un tope de canje más alto en la UI que el servidor luego recorta -- nunca gastar
// de más de lo que su saldo real permite.
const LOYALTY_REDEEMABLE_CATEGORY_KEYWORDS = ['burger premium', 'burger clasicas', 'pepitos venezolanos', 'perros calientes', 'salchipapa'];
function isLoyaltyEligibleCartItem(item) {
    const categoryKey = normalizeCategoryKey(item?.categoryName);
    const categoryEligible = LOYALTY_REDEEMABLE_CATEGORY_KEYWORDS.some((kw) => categoryKey.includes(kw));
    if (!categoryEligible) return false;
    if (item?.isComboEspecial) return false;
    const orderOptions = normalizeOrderOptions(item?.orderOptions);
    if (orderOptions.type === 'combo') return false;
    if (orderOptions.recommendedDiscount) return false;
    if (orderOptions.couponId) return false;
    return true;
}

function getLoyaltyEligibleCartSubtotal() {
    return shoppingCart.reduce((total, item) => {
        if (!isLoyaltyEligibleCartItem(item)) return total;
        return total + getCartItemUnitPrice(item) * Number(item.quantity || 0);
    }, 0);
}

// Tope client-side, solo para feedback inmediato en el checkout -- el servidor (pricing.js:
// computeServerPricedOrder) es la autoridad real y re-clampa contra el saldo fresco.
function getCheckoutMaxRedeemablePoints() {
    if (!LOYALTY_UI_VISIBLE) return 0;
    const available = Math.max(0, Number(activeCustomerProfile?.puntosDisponibles) || 0);
    const maxByEligibleSubtotal = Math.floor(getLoyaltyEligibleCartSubtotal() * LOYALTY_MAX_REDEEM_PCT / 100 / LOYALTY_POINT_VALUE_COP);
    return Math.max(0, Math.min(available, maxByEligibleSubtotal));
}

function getCheckoutGameCreditAmount() {
    if (!checkoutUseGameCredit || !activeCustomerProfile) return 0;
    const base = Math.max(0, getCartTotalAmount() - getCheckoutPointsDiscountAmount());
    return Math.max(0, Math.min(Math.floor(gameCreditState.saldo || 0), Math.floor(base * (gameCreditState.topePct || 0) / 100)));
}
// Trae el saldo de créditos ROAL (juegoEstado). Silencioso: si falla o no hay sesión, simplemente no se ofrece.
async function refreshGameCredit() {
    if (!activeCustomerProfile) { gameCreditState = { saldo: 0, topePct: 0, at: 0 }; return; }
    if (Date.now() - gameCreditState.at < 30000) return;
    try {
        const fn = getPublicFirebaseFunctions();
        if (!fn) return;
        const r = await fn.httpsCallable('juegoEstado')({});
        gameCreditState = { saldo: Math.max(0, Number(r.data?.creditoJuego) || 0), topePct: r.data?.activo === false ? 0 : Math.max(0, Number(r.data?.topeCreditoPct) || 0), at: Date.now() };
        if (typeof updateCheckoutInfoModalState === 'function' && checkoutInfoUI) updateCheckoutInfoModalState();
    } catch (_) { /* sin crédito disponible */ }
}

function getCheckoutPointsDiscountAmount() {
    const clamped = Math.max(0, Math.min(Math.floor(checkoutPointsToRedeem || 0), getCheckoutMaxRedeemablePoints()));
    return clamped * LOYALTY_POINT_VALUE_COP;
}

function getCurrentOrderingMinutes(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: ORDERING_SCHEDULE.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(now);
    const hour = Number(parts.find((part) => part.type === 'hour')?.value || 0);
    const minute = Number(parts.find((part) => part.type === 'minute')?.value || 0);
    return (hour * 60) + minute;
}

// SYNC: functions/agent/orderLogic.js parseCierresProgramados.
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

// SYNC: functions/agent/orderLogic.js getActiveScheduledClosure. Devuelve el cierre activo
// ahora mismo (según hora Colombia) o null.
function getActiveScheduledClosure(now = new Date()) {
    if (!SCHEDULED_CLOSURES.length) return null;
    const todayStr = getTodayDateStringInScheduleTZ(now);
    const nowMin = getCurrentOrderingMinutes(now);
    for (const c of SCHEDULED_CLOSURES) {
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

// SYNC: functions/agent/orderLogic.js (parseDiasAbiertos / getWeekdayIndex / describeDiasAbiertos).
function parseDiasAbiertos(raw) {
    if (!Array.isArray(raw)) return [0, 1, 2, 3, 4, 5, 6];
    return [...new Set(raw.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))].sort((a, b) => a - b);
}

function getWeekdayIndexForDate(dateStr) {
    // Fecha 'YYYY-MM-DD' ya expresada en hora Colombia: el día de la semana no depende de la zona.
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay();
}

function getWeekdayIndexNow(now = new Date()) {
    return getWeekdayIndexForDate(getTodayDateStringInScheduleTZ(now));
}

function describeDiasAbiertos(dias) {
    if (dias.length === 7) return 'todos los días';
    if (!dias.length) return 'ningún día de la semana';
    const nombres = [1, 2, 3, 4, 5, 6, 0].filter((d) => dias.includes(d)).map((d) => DIAS_SEMANA_ES[d]);
    return nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

function getOrderingAvailability(now = new Date()) {
    if (TEMP_CLOSURE_ACTIVE) {
        return { isOpen: false, scheduleLabel: ORDERING_SCHEDULE.label, statusLabel: TEMP_CLOSURE_MESSAGE };
    }
    if (!ORDERING_SCHEDULE.diasAbiertos.includes(getWeekdayIndexNow(now))) {
        return {
            isOpen: false,
            scheduleLabel: ORDERING_SCHEDULE.label,
            statusLabel: `Hoy ${DIAS_SEMANA_ES[getWeekdayIndexNow(now)]} no abrimos. Atendemos ${describeDiasAbiertos(ORDERING_SCHEDULE.diasAbiertos)}. ¡Te esperamos!`,
            isClosedWeekday: true
        };
    }
    const closure = getActiveScheduledClosure(now);
    if (closure) {
        return {
            isOpen: false,
            scheduleLabel: ORDERING_SCHEDULE.label,
            statusLabel: closure.motivo || SCHEDULED_CLOSURE_DEFAULT_MESSAGE,
            isScheduledClosure: true
        };
    }
    const currentMinutes = getCurrentOrderingMinutes(now);
    const isWithinSchedule = currentMinutes >= ORDERING_SCHEDULE.startMinutes && currentMinutes < ORDERING_SCHEDULE.endMinutes;
    const isOpen = ALLOW_ORDERS_OUTSIDE_SCHEDULE_FOR_TESTS ? true : isWithinSchedule;

    return {
        isOpen,
        scheduleLabel: ORDERING_SCHEDULE.label,
        statusLabel: isOpen
            ? (ALLOW_ORDERS_OUTSIDE_SCHEDULE_FOR_TESTS ? 'Modo pruebas activo. Puedes hacer pedidos fuera del horario.' : ORDERING_SCHEDULE.openMessage)
            : ORDERING_SCHEDULE.closedMessage
    };
}

// ── Pedidos programados (fuera de horario) ──────────────────────────────────
// El menú público recibe pedidos las 24 horas: si el negocio está cerrado, en vez de
// bloquear el checkout se le ofrece al cliente programar la entrega para un horario en el
// que sí atendemos (mismo rango configurado en ORDERING_SCHEDULE).
const _SCHEDULE_MONTH_NAMES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function getTodayDateStringInScheduleTZ(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: ORDERING_SCHEDULE.timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value || '1970';
    const m = parts.find((p) => p.type === 'month')?.value || '01';
    const d = parts.find((p) => p.type === 'day')?.value || '01';
    return `${y}-${m}-${d}`;
}

function getOrderingScheduleWindowStrings() {
    const pad = (n) => String(n).padStart(2, '0');
    const toHM = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
    return { min: toHM(ORDERING_SCHEDULE.startMinutes), max: toHM(ORDERING_SCHEDULE.endMinutes) };
}

// Valida una fecha/hora elegida para un pedido programado: fecha hoy-o-futura, hora dentro
// del horario de atención, y que no sea un momento que ya pasó (si es hoy). Devuelve un
// mensaje de error o cadena vacía si es válido.
function validateScheduledOrderSelection(dateStr, timeStr) {
    if (!dateStr || !timeStr) {
        return 'Elige la fecha y la hora en que quieres tu pedido.';
    }

    const todayStr = getTodayDateStringInScheduleTZ();
    if (dateStr < todayStr) {
        return 'Elige una fecha válida, no puede ser en el pasado.';
    }
    const sched = getScheduleForDate(dateStr); // si ese día ya rige otro horario (cambio programado), se valida contra ese
    if (!sched.diasAbiertos.includes(getWeekdayIndexForDate(dateStr))) {
        return `Ese día no abrimos. Atendemos ${describeDiasAbiertos(sched.diasAbiertos)}. Elige otra fecha, por favor.`;
    }

    const [h, m] = timeStr.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) {
        return 'Elige una hora válida.';
    }
    const chosenMinutes = (h * 60) + m;
    if (chosenMinutes < sched.startMinutes || chosenMinutes >= sched.endMinutes) {
        return `Elige una hora dentro de nuestro horario de atención: ${sched.label}.`;
    }
    if (dateStr === todayStr && chosenMinutes <= getCurrentOrderingMinutes()) {
        return 'Elige una hora más adelante, esa ya pasó.';
    }

    // Cierres programados: no aceptar pedidos para un día (o franja) que el negocio marcó cerrado.
    const closureConflict = SCHEDULED_CLOSURES.find((c) => {
        if (dateStr < c.fechaInicio || dateStr > c.fechaFin) return false;
        if (c.todoElDia) return true;
        const [ih, im] = String(c.desde || '00:00').split(':').map(Number);
        const [fh, fm] = String(c.hasta || '23:59').split(':').map(Number);
        return chosenMinutes >= (ih || 0) * 60 + (im || 0) && chosenMinutes < (fh || 0) * 60 + (fm || 0);
    });
    if (closureConflict) {
        return closureConflict.motivo
            ? `Ese día estaremos cerrados: ${closureConflict.motivo} Elige otra fecha, por favor.`
            : 'Ese día el restaurante estará cerrado. Elige otra fecha, por favor.';
    }

    return '';
}

function formatScheduledLabel(dateStr, timeStr) {
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    const [h, min] = String(timeStr || '').split(':').map(Number);
    if (!y || !m || !d || !Number.isFinite(h) || !Number.isFinite(min)) {
        return '';
    }
    const monthName = _SCHEDULE_MONTH_NAMES_ES[m - 1] || '';
    const period = h < 12 ? 'a.m.' : 'p.m.';
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;
    const minStr = String(min).padStart(2, '0');
    return `${d} de ${monthName}, ${h12}:${minStr} ${period}`;
}

// Modal de confirmación cuando el negocio está cerrado: ofrece programar el pedido en vez
// de bloquear el checkout. Resuelve true si el cliente quiere continuar programando.
function showClosedScheduleConfirm(availability) {
    return new Promise((resolve) => {
        document.getElementById('closedScheduleModal')?.remove();

        const modal = document.createElement('div');
        modal.id = 'closedScheduleModal';
        modal.className = 'support-modal is-open';
        modal.innerHTML = `
            <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Estamos cerrados">
                <button type="button" class="support-modal-close" aria-label="Cerrar">&times;</button>
                <p class="support-modal-kicker">😴 Estamos cerrados</p>
                <h3 class="support-modal-title">${escapeHtml(availability.statusLabel)}</h3>
                <p class="support-modal-text">Nuestro horario es ${escapeHtml(availability.scheduleLabel)}. Si quieres, con mucho gusto programamos tu pedido para cuando volvamos a abrir.</p>
                <div class="support-actions split">
                    <button type="button" class="support-secondary-btn" id="closedScheduleCancelBtn">Cancelar</button>
                    <button type="button" class="support-send-btn" id="closedScheduleContinueBtn">📅 Programar mi pedido</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        syncBodyScrollLock();

        const finish = (result) => {
            modal.remove();
            _popGenericModal(closeOnBack);
            syncBodyScrollLock();
            resolve(result);
        };
        const closeOnBack = () => finish(false);

        modal.querySelector('.support-modal-close').addEventListener('click', () => finish(false));
        modal.querySelector('#closedScheduleCancelBtn').addEventListener('click', () => finish(false));
        modal.querySelector('#closedScheduleContinueBtn').addEventListener('click', () => finish(true));
        modal.addEventListener('click', (event) => {
            if (event.target === modal && _lastMousedownTarget === modal) finish(false);
        });
        _pushGenericModal(closeOnBack);
    });
}

function showStatusToast(message, durationMs = 2600) {
    let toast = document.getElementById('orderingStatusToast');

    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'orderingStatusToast';
        toast.className = 'ordering-status-toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('is-visible');

    if (orderingStatusToastTimer) {
        window.clearTimeout(orderingStatusToastTimer);
    }

    orderingStatusToastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
    }, durationMs);
}

function showOrderingClosedMessage() {
    showStatusToast(getOrderingAvailability().statusLabel);
}

let _activeOrderUnsubscribe = null;
let _lastKnownOrderStatus = null;

const ORDER_STATUS_MESSAGES = {
    pendiente:              { icon: '⏳', text: 'Recibimos tu pedido, lo estamos revisando.' },
    preparacion:            { icon: '👨‍🍳', text: '¡Confirmado! Tu pedido está en cocina.' },
    esperando_domiciliario: { icon: '✅', text: '¡Listo! Buscando domiciliario para tu pedido.' },
    listo_recoger:          { icon: '✅', text: '¡Tu pedido está listo! Puedes venir a recogerlo.' },
    camino:                 { icon: '🛵', text: '¡Tu pedido está en camino! Ya casi llega.' },
    enviado:                { icon: '🛵', text: '¡Tu pedido ya fue enviado!' },
    // No sabemos cuándo llega de verdad: "entregado" lo pone solo el sistema ~20 min después.
    entregado:              { icon: '🛵', text: 'Tu pedido ya fue despachado. ¡Buen provecho! 🍔' },
    cancelado:              { icon: '❌', text: 'Tu pedido fue cancelado. Contáctanos por WhatsApp.' },
};

async function requestOrderNotificationPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
        await Notification.requestPermission();
    }
}

function sendBrowserNotification(status, orderCode) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const info = ORDER_STATUS_MESSAGES[status];
    if (!info) return;

    const title = `${info.icon} ${_getRestaurantName()} — Pedido #${orderCode}`;
    const body  = info.text;
    const icon  = 'isotipo.png';

    try {
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then((reg) => {
                reg.showNotification(title, {
                    body,
                    icon,
                    badge: icon,
                    tag: `roal-order-${orderCode}`,
                    renotify: true,
                    vibrate: [200, 100, 200],
                });
            });
        } else {
            new Notification(title, { body, icon, tag: `roal-order-${orderCode}` });
        }
    } catch (_) {}
}

function showOrderStatusToast(status, orderCode) {
    const existing = document.getElementById('orderStatusToast');
    if (existing) existing.remove();

    const info = ORDER_STATUS_MESSAGES[status];
    if (!info) return;

    const toast = document.createElement('div');
    toast.id = 'orderStatusToast';
    toast.className = 'ost-toast' + (status === 'cancelado' ? ' ost-toast--cancel' : status === 'entregado' ? ' ost-toast--done' : '');
    toast.innerHTML = `
        <div class="ost-icon">${info.icon}</div>
        <div class="ost-body">
            <span class="ost-code">Pedido #${orderCode}</span>
            <span class="ost-msg">${info.text}</span>
        </div>
        <button class="ost-close" aria-label="Cerrar">✕</button>
    `;

    document.body.appendChild(toast);

    toast.querySelector('.ost-close').addEventListener('click', () => {
        toast.classList.add('ost-toast--out');
        setTimeout(() => toast.remove(), 350);
    });

    requestAnimationFrame(() => toast.classList.add('ost-toast--in'));

    if (status !== 'cancelado') {
        setTimeout(() => {
            if (toast.parentNode) {
                toast.classList.add('ost-toast--out');
                setTimeout(() => toast.remove(), 350);
            }
        }, 7000);
    }

    // Notificación del sistema (funciona con app en segundo plano)
    sendBrowserNotification(status, orderCode);
}

function subscribeToOrderStatusUpdates(orderId, orderCode) {
    if (_activeOrderUnsubscribe) {
        _activeOrderUnsubscribe();
        _activeOrderUnsubscribe = null;
    }
    _lastKnownOrderStatus = null;

    if (!orderId || typeof db === 'undefined') return;

    try {
        _activeOrderUnsubscribe = db.collection('pedidos').doc(orderId).onSnapshot((snap) => {
            if (!snap.exists) return;
            const data = snap.data();
            const rawStatus = String(data.status || '').trim().toLowerCase();

            let status = 'pendiente';
            if (rawStatus === 'esperando_domiciliario') status = 'esperando_domiciliario';
            else if (rawStatus === 'listo_recoger' || rawStatus === 'pedido_listo') status = 'listo_recoger';
            else if (rawStatus === 'preparacion' || rawStatus === 'confirmado' || rawStatus === 'cocina') status = 'preparacion';
            else if (rawStatus === 'camino' || rawStatus === 'en_camino') status = 'camino';
            else if (rawStatus === 'enviado' || rawStatus === 'en_envio') status = 'enviado';
            else if (rawStatus === 'entregado') status = 'entregado';
            else if (rawStatus === 'cancelado') status = 'cancelado';

            if (status === _lastKnownOrderStatus) return;
            _lastKnownOrderStatus = status;

            // Johan (19 dic): solo avisamos "enviado"; no sabemos cuándo se entrega de verdad.
            if (status === 'entregado') {
                if (_activeOrderUnsubscribe) { _activeOrderUnsubscribe(); _activeOrderUnsubscribe = null; }
                return;
            }

            showOrderStatusToast(status, orderCode);

            if (status === 'entregado' || status === 'cancelado') {
                if (_activeOrderUnsubscribe) {
                    _activeOrderUnsubscribe();
                    _activeOrderUnsubscribe = null;
                }
            }
        }, () => {});
    } catch (_) {}
}

function showOrderConfirmScreen(orderData = {}) {
    const screen = document.getElementById('orderConfirmScreen');
    if (!screen) return;

    const fmt = (n) => typeof window.formatCurrency === 'function' ? window.formatCurrency(n) : `$${Number(n).toLocaleString('es-CO')}`;

    // Código
    const ocCode = document.getElementById('ocOrderCode');
    if (ocCode) ocCode.textContent = String(orderData.code || orderData.id || '—');

    // Subtítulo + entrega programada
    const isScheduledOrder = Boolean(orderData.isScheduled && orderData.scheduledLabel);
    const ocSubtitle = document.getElementById('ocSubtitle');
    if (ocSubtitle) {
        ocSubtitle.textContent = isScheduledOrder
            ? 'Programamos tu pedido, lo prepararemos a la hora elegida'
            : 'Tu orden ya está en camino al restaurante';
    }
    const ocScheduleRow = document.getElementById('ocScheduleRow');
    const ocScheduleValue = document.getElementById('ocScheduleValue');
    if (ocScheduleRow) ocScheduleRow.style.display = isScheduledOrder ? '' : 'none';
    if (ocScheduleValue) ocScheduleValue.textContent = isScheduledOrder ? String(orderData.scheduledLabel) : '';

    // Tiempo estimado -- antes no se mostraba en ningun punto del flujo (CASH_PAYMENT_
    // CONFIRMATION_MESSAGE tenia el dato pero nunca se usaba en ningun lado). La incertidumbre de
    // "no se cuanto falta" genera mas ansiedad que la espera misma. No aplica en pedidos
    // programados (ya muestran su propia hora) ni en mesa (el cliente ya esta en el local).
    const ocEtaRow = document.getElementById('ocEtaRow');
    const ocEtaValue = document.getElementById('ocEtaValue');
    const ftForEta = String(orderData.fulfillmentType || '').toLowerCase();
    const isDineIn = ftForEta === 'mesa' || ftForEta === 'dine_in';
    const showEta = !isScheduledOrder && !isDineIn;
    if (ocEtaRow) ocEtaRow.style.display = showEta ? '' : 'none';
    if (ocEtaValue) ocEtaValue.textContent = showEta ? '50 min aproximadamente' : '';

    // Cliente
    const ocName = document.getElementById('ocCustomerName');
    if (ocName) ocName.textContent = String(orderData.customerName || '—');

    // Pago
    const ocPay = document.getElementById('ocPaymentMethod');
    if (ocPay) {
        const pm = String(orderData.paymentMethod || '').toLowerCase();
        const labels = { efectivo: 'Efectivo', transferencia: 'Transferencia', nequi: 'Nequi', bancolombia: 'Bancolombia', daviplata: 'Daviplata', tarjeta: 'Tarjeta' };
        ocPay.textContent = labels[pm] || String(orderData.paymentMethod || '—');
    }

    // Dirección
    const ocAddrRow = document.getElementById('ocAddressRow');
    const ocAddr = document.getElementById('ocAddress');
    const ft = String(orderData.fulfillmentType || '').toLowerCase();
    const isPickup = ft.includes('pickup') || ft.includes('local') || ft === 'mesa';
    if (ocAddrRow) ocAddrRow.style.display = isPickup ? 'none' : '';
    if (ocAddr) ocAddr.textContent = String(orderData.address || '—');

    // Items
    const ocList = document.getElementById('ocItemsList');
    if (ocList) {
        const items = Array.isArray(orderData.items) ? orderData.items : [];
        if (items.length === 0) {
            ocList.innerHTML = '<p style="color:rgba(255,235,210,0.40);font-size:0.82rem;margin:0;">Sin detalle de productos.</p>';
        } else {
            const burgerEmojis = ['🍔', '🥩', '🍟', '🌭', '🥗', '🥤', '🍦'];
            ocList.innerHTML = items.map((item, i) => {
                const emoji = burgerEmojis[i % burgerEmojis.length];
                const optLabel = item.optionLabel ? `<span class="oc-item-sub">${item.optionLabel}</span>` : '';
                return `<div class="oc-item">
                    <div class="oc-item-left">
                        <span class="oc-item-emoji">${emoji}</span>
                        <div class="oc-item-info">
                            <span class="oc-item-name">${item.productName || '—'}</span>
                            ${optLabel}
                        </div>
                    </div>
                    <span class="oc-item-price">x${item.quantity} · ${fmt(item.subtotal || 0)}</span>
                </div>`;
            }).join('');
        }
    }

    // Totales
    const subtotal = Number(orderData.subtotal || 0);
    const deliveryFee = Number(orderData.deliveryFee || 0);
    const total = Number(orderData.total || (subtotal + deliveryFee));

    const ocSub = document.getElementById('ocSubtotal');
    if (ocSub) ocSub.textContent = fmt(subtotal);

    const ocDelRow = document.getElementById('ocDeliveryRow');
    const ocDel = document.getElementById('ocDeliveryFee');
    if (ocDelRow) ocDelRow.style.display = isPickup ? 'none' : '';
    if (ocDel) ocDel.textContent = deliveryFee > 0 ? fmt(deliveryFee) : 'Gratis';

    // Sin esta línea, subtotal + domicilio no coincidía con el total cuando se usaban puntos --
    // el cliente veía una resta que no cuadraba, sin ninguna explicación en esta pantalla (el
    // checkout, el mensaje de WhatsApp y el ticket impreso sí la mostraban).
    const ocPointsDiscountRow = document.getElementById('ocPointsDiscountRow');
    const ocPointsDiscountValue = document.getElementById('ocPointsDiscountValue');
    const pointsDiscountAmount = Number(orderData.pointsDiscountAmount || 0);
    if (ocPointsDiscountRow) ocPointsDiscountRow.style.display = pointsDiscountAmount > 0 ? '' : 'none';
    if (ocPointsDiscountValue) ocPointsDiscountValue.textContent = fmt(pointsDiscountAmount);

    // Subtotal + domicilio − puntos no cuadraba con el total cuando había empaque de la promo 2×1: el cliente creía que
    // esos $2.000 eran el domicilio. Se muestra como su propia línea, con la aclaración.
    const _empaque = Math.max(0, total - subtotal - deliveryFee + pointsDiscountAmount);
    const ocPackRow = document.getElementById('ocPackagingRow');
    const ocPackVal = document.getElementById('ocPackagingValue');
    if (ocPackRow) ocPackRow.style.display = _empaque > 0 ? '' : 'none';
    if (ocPackVal) ocPackVal.textContent = fmt(_empaque);

    const ocTotal = document.getElementById('ocTotal');
    if (ocTotal) ocTotal.textContent = fmt(total);

    // Botón principal — confirma y abre WhatsApp
    const ocWaBtn = document.getElementById('ocWhatsAppBtn');
    if (ocWaBtn) {
        ocWaBtn.onclick = () => {
            openOrderConfirmationWhatsApp(orderData);
        };
    }

    // Botón volver al menú
    const ocClose = document.getElementById('ocCloseBtn');
    if (ocClose) {
        ocClose.onclick = () => {
            screen.hidden = true;
            syncBodyScrollLock();
        };
    }

    screen.hidden = false;
    screen.scrollTop = 0;
    syncBodyScrollLock();

    // Pedir permiso de notificaciones y activar listener de estado
    const orderId = String(orderData.id || '');
    const orderCode = String(orderData.code || orderData.id || '');
    if (orderId) {
        requestOrderNotificationPermission().finally(() => {
            subscribeToOrderStatusUpdates(orderId, orderCode);
        });
    }
}

function buildWhatsAppOrderConfirmationText(orderData = {}) {
    const orderCode = String(orderData.code || orderData.id || '').trim();
    const customerName = String(orderData.customerName || '').trim() || 'Cliente';
    const total = formatCurrency(Number(orderData.total || 0));
    const restaurantName = _getRestaurantName();
    const scheduleLine = (orderData.isScheduled && orderData.scheduledLabel)
        ? `\n🗓️ Entrega programada: ${orderData.scheduledLabel}`
        : '';

    // Que diga de una vez que esta pidiendo -- antes el mensaje solo traia el codigo, y quien
    // atendia por WhatsApp tenia que ir a buscar el pedido en el panel para saber que pidio.
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const itemsLines = items.map((item) => {
        const optLabel = item.optionLabel ? ` (${item.optionLabel})` : '';
        return `• ${item.quantity}x ${item.productName || '—'}${optLabel} — ${formatCurrency(item.subtotal || 0)}`;
    }).join('\n');
    const itemsBlock = itemsLines ? `\n\n🍽️ Pedido:\n${itemsLines}` : '';

    // Medio de pago -- en efectivo dice con cuanto paga (para que ya sepan si hay que alistar
    // cambio), y en cualquier medio electronico pide los datos de una vez en el mismo mensaje, en
    // vez de que sea un mensaje aparte despues.
    const pm = String(orderData.paymentMethod || '').trim().toLowerCase();
    const pmLabels = { efectivo: 'Efectivo', transferencia: 'Transferencia', nequi: 'Nequi', bancolombia: 'Bancolombia', daviplata: 'Daviplata', tarjeta: 'Tarjeta' };
    const pmLabel = pmLabels[pm] || String(orderData.paymentMethod || '').trim();

    // Solo los medios que de verdad son una transferencia piden los datos aqui -- "tarjeta" se
    // cobra con datafono en la entrega, no necesita que le compartan ninguna cuenta.
    const isTransferLike = ['transferencia', 'nequi', 'bancolombia', 'daviplata'].includes(pm);

    let paymentLine = '';
    if (pm === 'efectivo') {
        const tenderAmount = Number(orderData.cashTenderAmount || 0);
        paymentLine = orderData.cashChangeRequired && tenderAmount > 0
            ? `\n💵 Pago en efectivo con ${formatCurrency(tenderAmount)} (necesito cambio).`
            : '\n💵 Pago en efectivo, con el monto exacto.';
    } else if (isTransferLike) {
        paymentLine = `\n💳 Pago por ${pmLabel}. ¿Me comparten los datos para hacer la transferencia?`;
    } else if (pmLabel) {
        paymentLine = `\n💳 Medio de pago: ${pmLabel}.`;
    }

    return `¡Hola, ${restaurantName}! 🍔\n\nAcabo de hacer mi pedido desde la app. Aquí los detalles:\n\n📦 Pedido: ${orderCode}\n👤 Nombre: ${customerName}${itemsBlock}${paymentLine}\n💰 Total: ${total}${scheduleLine}\n\nQuedo pendiente de la confirmación. ¡Muchas gracias!`;
}

function openOrderConfirmationWhatsApp(orderData = {}) {
    const message = buildWhatsAppOrderConfirmationText(orderData);
    const url = buildWhatsAppUrl(WHATSAPP_NUMBER, message);
    const whatsappWindow = window.open(url, '_blank', 'noopener,noreferrer');

    if (!whatsappWindow) {
        window.location.href = url;
    }
}

function requestDeliveryQuote() {
    if (!checkoutInfoUI) return;

    const lat = checkoutInfoUI.deliveryLatitude;
    const lng = checkoutInfoUI.deliveryLongitude;
    const address = String(checkoutInfoUI.address?.value || '').trim();
    const coordsPart = (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) ? `Coordenadas: ${lat.toFixed(6)}, ${lng.toFixed(6)}` : '';
    const addressPart = address ? `Direccion: ${address}` : '';
    const text = `Hola, ${_getRestaurantName()}! Quisiera saber el costo de domicilio. ${addressPart} ${coordsPart}`.trim();
    const url = buildWhatsAppUrl(WHATSAPP_NUMBER, text);
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (!w) window.location.href = url;
}

function getPublicFirebaseDb() {
    if (publicFirebaseDbInstance) {
        return publicFirebaseDbInstance;
    }

    if (typeof initFirebaseServices !== 'function') {
        throw new Error('Firebase no esta disponible para guardar pedidos.');
    }

    publicFirebaseDbInstance = initFirebaseServices().db;
    return publicFirebaseDbInstance;
}

function getPublicFirebaseFunctions() {
    if (publicFirebaseFnInstance) {
        return publicFirebaseFnInstance;
    }
    if (typeof initFirebaseServices !== 'function') {
        return null;
    }
    publicFirebaseFnInstance = initFirebaseServices().functions || null;
    return publicFirebaseFnInstance;
}

function getPublicFirebaseAuth() {
    if (publicFirebaseAuthInstance) {
        return publicFirebaseAuthInstance;
    }
    if (typeof initFirebaseServices !== 'function') {
        return null;
    }
    publicFirebaseAuthInstance = initFirebaseServices().auth || null;
    return publicFirebaseAuthInstance;
}

// Flag temporal: UltraMsg (proveedor de WhatsApp) esta suspendido por falta de pago, asi que el
// envio de OTP no funciona -- mostrarle el paso al cliente solo hace que espere un codigo que
// nunca llega. Mientras se resuelve, los flujos de abajo (registro de contrasena olvidada) saltan
// directo a la verificacion manual por el admin (ver 'Mensajes' en el panel admin + Backend en
// functions/index.js: adminResetClientCredentials / RESET_AUTHORIZED_MAX_AGE_MS). El codigo de
// OTP no se borro: poner esto en true reactiva el flujo automatico sin tocar nada mas.
const OTP_DELIVERY_ENABLED = false;

async function callSendWhatsAppOtp(phoneDigits) {
    const fn = getPublicFirebaseFunctions();
    if (!fn) throw new Error('Servicio de verificacion no disponible.');
    const callable = fn.httpsCallable('sendWhatsAppOtp');
    const result   = await callable({ phone: phoneDigits });
    return result.data;
}

async function callVerifyWhatsAppOtp(phoneDigits, code) {
    const fn = getPublicFirebaseFunctions();
    if (!fn) throw new Error('Servicio de verificacion no disponible.');
    const callable = fn.httpsCallable('verifyWhatsAppOtp');
    const result   = await callable({ phone: phoneDigits, code });
    return result.data;
}

async function loadPublicUpgradesConfig() {
    try {
        const db = getPublicFirebaseDb();
        const doc = await db.collection('configuracion').doc('acompañamientos').get();
        const DEFAULT = {
            activo: true,
            categorias_aplica: ['BURGER CLASICAS', 'BURGER PREMIUM', 'PEPITOS VENEZOLANOS', 'PERROS CALIENTES', 'SALCHIPAPAS'],
            opciones: []
        };
        const raw = doc.exists ? { ...DEFAULT, ...doc.data() } : { ...DEFAULT };
        raw.opciones = (raw.opciones || []).map((o) => ({
            tiene_variantes: false, variantes: [], activo_pos: true, activo_menu: true, ...o
        }));
        publicUpgradesConfig = raw;
    } catch (_e) {
        publicUpgradesConfig = null;
    }
}

function _normalizeBebidaPublic(raw) {
    const rawPres = Array.isArray(raw.presentaciones) ? raw.presentaciones : [];
    return {
        id: raw.id,
        marca: String(raw.marca || '').trim(),
        image_url: String(raw.image_url || '').trim(),
        presentaciones: rawPres.map((p, i) => ({
            id: p.id || `p${i}`,
            nombre: String(p.nombre || '').trim(),
            precio: Number(p.precio) || 0,
            sabores: Array.isArray(p.sabores)
                ? p.sabores.map((s) => String(s).trim()).filter(Boolean)
                : (typeof p.sabores === 'string'
                    ? p.sabores.split(',').map((s) => s.trim()).filter(Boolean)
                    : [])
        })).filter((p) => p.nombre),
        mostrar_categoria: raw.mostrar_categoria !== false,
        mostrar_acompanante: raw.mostrar_acompanante !== false,
        estado: raw.estado === 'paused' ? 'paused' : 'active',
        orden: raw.orden != null ? Number(raw.orden) : 99
    };
}

function loadCatalogoVisibilidadPublic() {
    try {
        const db = getPublicFirebaseDb();
        db.collection('configuracion').doc('visibilidad_catalogo').onSnapshot((doc) => {
            if (doc.exists) {
                const d = doc.data();
                _catalogoVisibilidad = {
                    bebidas_menu: d.bebidas_menu !== false,
                    acompanantes_menu: d.acompanantes_menu !== false
                };
            } else {
                _catalogoVisibilidad = { bebidas_menu: true, acompanantes_menu: true };
            }
            renderCategoryExplorer();
        }, () => {});
    } catch (_) {}
}

function loadBebidasPublic() {
    try {
        const db = getPublicFirebaseDb();
        db.collection('bebidas').onSnapshot((snap) => {
            _latestBebidas = snap.docs
                .map((doc) => _normalizeBebidaPublic({ id: doc.id, ...doc.data() }))
                .sort((a, b) => a.orden - b.orden || a.marca.localeCompare(b.marca, 'es'));
            renderCategoryExplorer();
        }, () => {
            _latestBebidas = [];
        });
    } catch (_) {
        _latestBebidas = [];
    }
}

function loadAcompanantesPublic() {
    try {
        const db = getPublicFirebaseDb();
        db.collection('acompanantes').onSnapshot((snap) => {
            _latestAcompanantes = snap.docs
                .map((doc) => ({ id: doc.id, ...doc.data() }))
                .map((raw) => ({
                    id: raw.id,
                    nombre: String(raw.nombre || '').trim(),
                    cantidad: String(raw.cantidad || '').trim(),
                    precio: Number(raw.precio) || 0,
                    activo_menu: raw.activo_menu !== false,
                    estado: raw.estado === 'paused' ? 'paused' : 'active',
                    orden: raw.orden != null ? Number(raw.orden) : 99
                }))
                .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'));
        }, () => { _latestAcompanantes = []; });
    } catch (_) { _latestAcompanantes = []; }
}

function loadCombosPackPublic() {
    try {
        const db = getPublicFirebaseDb();
        db.collection('combospacks').onSnapshot((snap) => {
            _latestCombosPacks = snap.docs
                .map((doc) => ({ id: doc.id, ...doc.data() }))
                .map((raw) => ({
                    id: raw.id,
                    nombre: String(raw.nombre || '').trim(),
                    papas: String(raw.papas || '').trim(),
                    bebida_nombre: String(raw.bebida_nombre || '').trim(),
                    bebida_sabores: Array.isArray(raw.bebida_sabores) ? raw.bebida_sabores : [],
                    valor: Number(raw.valor) || 0,
                    activo_menu: raw.activo_menu !== false,
                    estado: raw.estado === 'paused' ? 'paused' : 'active',
                    orden: raw.orden != null ? Number(raw.orden) : 99
                }))
                .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'));
        }, () => { _latestCombosPacks = []; });
    } catch (_) { _latestCombosPacks = []; }
}

// ===== CAMBIOS DE HORARIO PROGRAMADOS =====
// configuracion/config_horario.cambiosHorario: [{ id, desde: 'YYYY-MM-DD', aperturaHora, aperturaMinuto, cierreHora,
// cierreMinuto, diasAbiertos, etiquetaHorario, mensajeCierre }]. Desde la fecha `desde` (hora Colombia) esos campos
// reemplazan los normales. Fodexa los pasa a los campos normales y los borra apenas llega el día.
// SYNC: src/js/admin.js (aplicarCambiosHorario) y functions/agent/orderLogic.js (aplicarCambiosHorario).
const CAMPOS_CAMBIO_HORARIO = ['aperturaHora', 'aperturaMinuto', 'cierreHora', 'cierreMinuto', 'diasAbiertos', 'etiquetaHorario', 'mensajeCierre'];
function aplicarCambiosHorario(d, fechaStr) {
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
let _horarioRaw = null;
function _horarioCampos(d) {
    const aH = Number.isFinite(Number(d.aperturaHora)) ? Number(d.aperturaHora) : 16;
    const aM = Number.isFinite(Number(d.aperturaMinuto)) ? Number(d.aperturaMinuto) : 0;
    const cH = Number.isFinite(Number(d.cierreHora)) ? Number(d.cierreHora) : 22;
    const cM = Number.isFinite(Number(d.cierreMinuto)) ? Number(d.cierreMinuto) : 0;
    return {
        startMinutes: aH * 60 + aM,
        endMinutes: cH * 60 + cM,
        diasAbiertos: parseDiasAbiertos(d.diasAbiertos),
        label: String(d.etiquetaHorario || ORDERING_SCHEDULE.label),
        closedMessage: String(d.mensajeCierre || ORDERING_SCHEDULE.closedMessage)
    };
}
// Horario que regirá en una fecha dada (para pedidos programados a otro día).
function getScheduleForDate(dateStr) {
    if (!_horarioRaw) return ORDERING_SCHEDULE;
    return { ...ORDERING_SCHEDULE, ..._horarioCampos(aplicarCambiosHorario(_horarioRaw, dateStr)) };
}
// Si la página queda abierta y cambia el día, vuelve a aplicar el horario que toca.
let _horarioDiaAplicado = null;
setInterval(() => {
    const hoy = getTodayDateStringInScheduleTZ();
    if (_horarioRaw && _horarioDiaAplicado && hoy !== _horarioDiaAplicado) {
        _horarioDiaAplicado = hoy;
        ORDERING_SCHEDULE = { ...ORDERING_SCHEDULE, ..._horarioCampos(aplicarCambiosHorario(_horarioRaw, hoy)) };
        renderAlmuerzoPromoHome();
        syncOrderingAvailabilityUI();
    }
}, 60000);

async function loadHorarioConfig() {
    try {
        const db = getPublicFirebaseDb();
        const doc = await db.collection('configuracion').doc('config_horario').get();
        if (!doc.exists) return;
        _horarioRaw = doc.data();
        const hoyStr = getTodayDateStringInScheduleTZ();
        // Cambios de horario programados (Admin → Configuración → Horario → "Aplicar desde"): el que ya llegó manda.
        const d = aplicarCambiosHorario(_horarioRaw, hoyStr);
        ORDERING_SCHEDULE = { ...ORDERING_SCHEDULE, ..._horarioCampos(d) };
        _horarioDiaAplicado = hoyStr;
        SCHEDULED_CLOSURES = parseCierresProgramados(d.cierresProgramados).filter((c) => c.fechaFin >= hoyStr);
        _almuerzoPromoCfg = d.almuerzoPromo && typeof d.almuerzoPromo === 'object' ? d.almuerzoPromo : null;
        renderAlmuerzoPromoHome();
        syncOrderingAvailabilityUI();
    } catch (_) {}
}

// ===== ANUNCIO DE ALMUERZOS (siempre de primero en el menú) =====
// Config en configuracion/config_horario.almuerzoPromo (Admin → Configuración → Horario).
// SYNC de los valores por defecto: src/js/admin.js (ALMUERZO_PROMO_DEFAULT).
const ALMUERZO_PROMO_DEFAULT = { activo: true, dias: [0, 1, 2, 4, 5, 6], desde: '12:00', hasta: '16:00', imagen: '/anuncios/almuerzo-combo-mediano.webp' };
let _almuerzoPromoCfg = null;

function _almuerzoPromoVisible(cfg, now = new Date()) {
    if (!cfg || cfg.activo === false) return false;
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: ORDERING_SCHEDULE.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now);
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.find((x) => x.type === 'weekday')?.value);
    const min = (Number(p.find((x) => x.type === 'hour')?.value) % 24) * 60 + Number(p.find((x) => x.type === 'minute')?.value || 0);
    if (!Array.isArray(cfg.dias) || !cfg.dias.map(Number).includes(dia)) return false;
    const [dh, dm] = String(cfg.desde || '12:00').split(':').map(Number);
    const extra = cfg.extraHoy && cfg.extraHoy.fecha === getTodayDateStringInScheduleTZ(now) ? cfg.extraHoy.hasta : null;
    const [hh, hm] = String(extra || cfg.hasta || '16:00').split(':').map(Number);
    return min >= (dh || 0) * 60 + (dm || 0) && min < (hh || 0) * 60 + (hm || 0);
}

function renderAlmuerzoPromoHome() {
    const slot = document.getElementById('almuerzoPromoHome');
    if (!slot) return;
    // Enero 2027: Roal abre a las 4 p. m., el anuncio del almuerzo ya no sale.
    slot.hidden = true; slot.innerHTML = ''; return;
    const cfg = { ...ALMUERZO_PROMO_DEFAULT, ...(_almuerzoPromoCfg || {}) };
    // Si hay un cierre programado activo (p. ej. corte de agua) o hoy no se abre, el anuncio no sale.
    // Y solo mientras el negocio está abierto: con el horario de 4 p. m. a 10 p. m. el anuncio (12 m.–4 p. m.) ya no sale nunca.
    const visible = _almuerzoPromoVisible(cfg) && getOrderingAvailability().isOpen;
    if (!visible) { slot.hidden = true; slot.innerHTML = ''; return; }
    const src = String(cfg.imagen || ALMUERZO_PROMO_DEFAULT.imagen);
    if (!slot.hidden && slot.dataset.src === src) return; // ya pintado
    slot.dataset.src = src;
    slot.innerHTML = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'almuerzo-promo-btn';
    btn.setAttribute('aria-label', 'Combo de almuerzo: ver combos');
    const img = document.createElement('img');
    img.alt = 'Combo de almuerzo: burger mediana de 1 carne + papas + bebida';
    img.src = src;
    btn.appendChild(img);
    btn.addEventListener('click', () => { _hapticTap(); pedirAlmuerzoPromo(); });
    slot.appendChild(btn);
    slot.hidden = false;
}
// Al tocar el anuncio: Burger Normal Mediana | 1 carne ($17.000) + combo (papas y bebida de 250 ml, +$7.000)
// y pregunta el sabor de la bebida de una vez. Si algo no se encuentra, cae a la pantalla de combos.
function pedirAlmuerzoPromo() {
    const burger = latestProducts.find((p) => {
        const cat = normalizeCategoryKey(p.categoria || p.category || '');
        const nom = normalizeCategoryKey(p.nombre || p.name || '');
        return cat.includes('burger clasicas') && nom.includes('normal');
    });
    const packs = _latestCombosPacks.filter((c) => c.estado === 'active' && c.activo_menu);
    const pack = packs.find((c) => /250/.test(c.bebida_nombre || '') && Number(c.valor) === 7000)
        || packs.find((c) => /250/.test(c.bebida_nombre || ''));
    if (!burger || !pack) { openCombosScreen(); return; }
    const nombre = String(burger.nombre || burger.name || 'Burger Normal').trim();
    const categoria = String(burger.categoria || burger.category || '').trim();
    addItemToCart(`${nombre} - Mediana | 1 carne`, categoria, { type: 'solo', staticPrice: 17000 }, 'almuerzo-promo');
    if (!_publicUpgradePending) return; // se agregó directo (sin hoja de combos)
    const sabores = Array.isArray(pack.bebida_sabores) ? pack.bebida_sabores.filter(Boolean) : [];
    if (sabores.length) _renderPublicUpgradeComboSabor(pack, sabores);
    else _renderPublicUpgradeCombos();
}

// ===== ANUNCIO BURGER DE TEMPORADA (mismo lugar y estilo que el de almuerzos) =====
// Visible mientras el producto `burger-premium-temporada` esté activo en el catálogo (desactivarlo lo oculta).
const TEMPORADA_PROMO_ID = 'burger-premium-temporada';
const TEMPORADA_PROMO_IMG = '/anuncios/burger-temporada-banner.webp?v=5';

function _temporadaProducto() {
    const p = latestProducts.find((x) => x.id === TEMPORADA_PROMO_ID);
    return p && String(p.estado || 'active') === 'active' ? p : null;
}

// 24 dic 2026, Johan: arriba del menú ya no va el anuncio de la +58 sino el "Sugerido del día":
// cada día sale uno de hamburguesas, pepitos, perros calientes o salchipapas (rota por día) y el
// producto también cambia según el día. Es el mismo para todos ese día (hora de Colombia).
const SUGERIDO_DEL_DIA_ACTIVO = true;
const _SUG_GRUPOS = [/burger/, /pepito/, /perro/, /salchi/];
function _sugeridoDelDia(evitarNombres = []) {
    const prods = (latestProducts || []).filter((p) => String(p.estado || 'active') !== 'paused' && String(p.estado || 'active') === 'active');
    const { year, month, day } = getCurrentBogotaDateParts();
    const dia = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
    const evitar = new Set(evitarNombres.map((n) => String(n || '').trim().toLowerCase()));
    for (let g = 0; g < _SUG_GRUPOS.length; g++) {
        const grupo = _SUG_GRUPOS[(dia + g) % _SUG_GRUPOS.length];
        const cand = prods.filter((p) => {
            const k = normalizeCategoryKey(String(p.categoria || ''));
            const n = String(p.nombre || '');
            return grupo.test(k) && !/combo|novena/.test(k) && !/\+58|trif[aá]sica/i.test(n) && resolveProductDisplayPrice(p) > 0;
        }).sort((a, b) => String(a.id).localeCompare(String(b.id)));
        if (!cand.length) continue;
        const inicio = (dia * 7 + 3) % cand.length;
        for (let k = 0; k < cand.length; k++) {
            const p = cand[(inicio + k) % cand.length];
            if (!evitar.has(String(p.nombre || '').trim().toLowerCase())) return p;
        }
        return cand[inicio];
    }
    return null;
}

function _sugeridoCard(p, opciones = {}) {
    const card = document.createElement('div');
    card.className = 'wm-sug' + (opciones.enModal ? ' wm-sug-modal' : '') + (opciones.cabecera ? ' wm-sug-cab' : '');
    const precio = resolveProductDisplayPrice(p);
    const desc = String(p.descripcion || p.description || '').trim();
    card.innerHTML =
        '<span class="wm-sug-tag">⭐ Sugerido del día</span>' +
        '<div class="wm-sug-row">' +
            `<img class="wm-sug-img" src="${escapeXml(String(p.imagen_url || p.image_url || '').trim() || _IMG_FINAL_FALLBACK)}" alt="${escapeXml(p.nombre || '')}">` +
            '<div class="wm-sug-txt">' +
                `<p class="wm-sug-name">${escapeXml(p.nombre || '')}</p>` +
                (desc ? `<p class="wm-sug-desc">${escapeXml(desc)}</p>` : '') +
                (precio ? `<p class="wm-sug-price">$${precio.toLocaleString('es-CO')}</p>` : '') +
            '</div>' +
        '</div>' +
        '<button type="button" class="wm-sug-btn">¡Lo quiero! 🔥</button>';
    card.querySelector('img').onerror = function () { this.src = _IMG_FINAL_FALLBACK; };
    card.querySelector('.wm-sug-btn').addEventListener('click', () => {
        if (opciones.alPedir) opciones.alPedir();
        startProductOrderFlow(p.nombre || '', p.categoria || '', 'sugerido-del-dia');
    });
    return card;
}

// 26 dic 2026, Johan: quien pide sin cuenta queda recordado en SU celular (nombre, WhatsApp y
// último pedido), para saludarlo y ofrecerle "Repetir". No se guarda nada en el servidor por esto;
// la dirección ya la recuerda WM_LOC_KEY. "¿No eres tú?" borra estos datos del celular.
const INVITADO_RECORDAR_ACTIVO = true;
const WM_INVITADO_KEY = 'roal-invitado-v1';
function _leerInvitado() {
    if (!INVITADO_RECORDAR_ACTIVO) return null;
    try { const d = JSON.parse(localStorage.getItem(WM_INVITADO_KEY) || 'null'); return d && d.nombre ? d : null; } catch (_) { return null; }
}
function _guardarInvitado(datos) {
    if (!INVITADO_RECORDAR_ACTIVO) return;
    try { localStorage.setItem(WM_INVITADO_KEY, JSON.stringify(datos)); } catch (_) {}
}
function _olvidarInvitado() { try { localStorage.removeItem(WM_INVITADO_KEY); } catch (_) {} }
function _itemsParaRecordar(items) {
    return (items || []).map((it) => ({
        itemKey: it.itemKey, parentItemKey: it.parentItemKey || null,
        productName: it.productName, categoryName: it.categoryName,
        quantity: it.quantity, unitPrice: it.unitPrice,
        orderOptions: { ...(it.orderOptions || {}), imagePath: '' },
        ...(Array.isArray(it.comboItems) ? { comboItems: it.comboItems } : {})
    }));
}

function renderTemporadaPromoHome() {
    const slot = document.getElementById('temporadaPromoHome');
    if (!slot) return;
    if (!SUGERIDO_DEL_DIA_ACTIVO) { _renderTemporadaPromoViejo(slot); return; }
    if (!latestProducts.length) return; // sin productos aún: conservar el hueco reservado en CSS
    // 26 dic 2026, Johan: el sugerido va como cabecera dentro del menú (sin ventana emergente).
    // Al cliente con cuenta, la misma cabecera lo saluda y le ofrece repetir su último pedido.
    const cliente = activeCustomerProfile;
    const invitado = cliente ? null : _leerInvitado();
    const p = _sugeridoDelDia();
    if (!p && !cliente && !invitado) { slot.hidden = true; slot.innerHTML = ''; return; }
    const clave = `${p ? p.id : '-'}|${cliente ? cliente.customerPhoneDigits : (invitado ? 'inv-' + (invitado.fecha || '') : 'visitante')}`;
    if (!slot.hidden && slot.dataset.sugId === clave) return; // ya pintado
    slot.innerHTML = '';
    slot.dataset.sugId = clave;
    slot.setAttribute('aria-label', 'Sugerido del día');
    const cab = document.createElement('div');
    cab.className = 'wm-cab';
    if (cliente) {
        const nombre = String(cliente.customerName || '').trim().split(/\s+/)[0] || '';
        const hola = document.createElement('p');
        hola.className = 'wm-cab-hola';
        hola.textContent = `¡Hola${nombre ? ', ' + nombre : ''}! 👋`;
        cab.appendChild(hola);
        const rep = document.createElement('div');
        rep.className = 'wm-cab-rep';
        rep.hidden = true;
        cab.appendChild(rep);
        _ultimoPedidoCliente().then((ultimo) => {
            if (!ultimo || slot.dataset.sugId !== clave) return;
            const resumen = ultimo.items.filter((it) => !it.parentItemKey)
                .map((it) => `${Number(it.quantity || 1)} × ${String(it.productName || '').trim()}`).join(', ');
            rep.innerHTML = '<div class="wm-cab-rep-txt"><b>¿Repetimos tu último pedido?</b>' +
                `<span>${escapeXml(resumen)}</span></div><button type="button" class="wm-cab-rep-btn">Repetir</button>`;
            rep.querySelector('button').addEventListener('click', () => _repetirPedido(ultimo));
            rep.hidden = false;
        });
    }
    if (invitado) {
        const nombre = String(invitado.nombre || '').trim().split(/\s+/)[0] || '';
        const hola = document.createElement('p');
        hola.className = 'wm-cab-hola';
        hola.textContent = `¡Hola${nombre ? ', ' + nombre : ''}! 👋 `;
        const noSoy = document.createElement('button');
        noSoy.type = 'button';
        noSoy.className = 'wm-cab-nosoy';
        noSoy.textContent = '¿No eres tú?';
        noSoy.addEventListener('click', () => { _olvidarInvitado(); slot.dataset.sugId = ''; renderTemporadaPromoHome(); });
        hola.appendChild(noSoy);
        cab.appendChild(hola);
        const items = Array.isArray(invitado.items) ? invitado.items : [];
        const resumen = items.filter((it) => !it.parentItemKey)
            .map((it) => `${Number(it.quantity || 1)} × ${String(it.productName || '').trim()}`).join(', ');
        if (resumen) {
            const rep = document.createElement('div');
            rep.className = 'wm-cab-rep';
            rep.innerHTML = '<div class="wm-cab-rep-txt"><b>¿Repetimos tu último pedido?</b>' +
                `<span>${escapeXml(resumen)}</span></div><button type="button" class="wm-cab-rep-btn">Repetir</button>`;
            rep.querySelector('button').addEventListener('click', () => _repetirPedido({ items }));
            cab.appendChild(rep);
        }
    }
    if (p) cab.appendChild(_sugeridoCard(p, { cabecera: true }));
    slot.appendChild(cab);
    slot.hidden = false;
}

async function _ultimoPedidoCliente() {
    const cliente = activeCustomerProfile;
    if (!cliente) return null;
    const pedidos = await _esperarPedidosCliente();
    let ultimo = pedidos.find((o) => Array.isArray(o.items) && o.items.length && !/cancel/i.test(String(o.status || '')));
    if (!ultimo && cliente.lastOrderId) {
        try {
            const doc = await getPublicFirebaseDb().collection(ORDERS_COLLECTION).doc(cliente.lastOrderId).get();
            const d = doc.exists ? { id: doc.id, ...doc.data() } : null;
            if (d && Array.isArray(d.items) && d.items.length && !/cancel/i.test(String(d.status || ''))) ultimo = d;
        } catch (_) {}
    }
    return ultimo || null;
}

// Anuncio viejo de la Burger de Temporada (+58). Queda guardado por si se vuelve a usar.
function _renderTemporadaPromoViejo(slot) {
    if (!_temporadaProducto()) { slot.hidden = true; slot.innerHTML = ''; return; }
    if (!slot.hidden && slot.firstChild) return; // ya pintado
    slot.innerHTML = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'almuerzo-promo-btn';
    btn.setAttribute('aria-label', 'Burger de temporada: pedir');
    const img = document.createElement('img');
    img.alt = 'Burger de temporada +58';
    img.src = TEMPORADA_PROMO_IMG;
    btn.appendChild(img);
    btn.addEventListener('click', () => { _hapticTap(); pedirTemporadaPromo(); });
    slot.appendChild(btn);
    slot.hidden = false;
}

function pedirTemporadaPromo() {
    const p = _temporadaProducto();
    if (!p) return;
    const nombre = String(p.nombre || p.name || 'Burger de Temporada +58').trim();
    const categoria = String(p.categoria || p.category || 'BURGER PREMIUM').trim();
    addItemToCart(nombre, categoria, { type: 'solo', staticPrice: Number(p.precio || 0) }, 'temporada-promo');
}

// Re-evalúa cada minuto para que aparezca/desaparezca solo al llegar la hora.
setInterval(renderAlmuerzoPromoHome, 60000);
document.addEventListener('DOMContentLoaded', renderAlmuerzoPromoHome);

async function loadCustomerPaymentMethods() {
    try {
        const db = getPublicFirebaseDb();
        const doc = await db.collection('configuracion').doc('metodos_pago').get();
        if (doc.exists && Array.isArray(doc.data()?.methods)) {
            // "Solo POS" queda oculto para el cliente; el resto (ambos o sin definir) se muestra.
            _customerPaymentMethods = doc.data().methods.filter((m) => m.enabled !== false && m.visibility !== 'pos');
        } else {
            _customerPaymentMethods = [
                { id: 'efectivo',       label: 'Efectivo',       icon: '💵' },
                { id: 'transferencia',  label: 'Transferencia',  icon: '🏦' },
            ];
        }
    } catch (_) {}
}

// Barrios a los que el domiciliario no entra (configuracion/barrios_especiales, editable desde
// el admin). Cuando la dirección de un pedido a domicilio menciona uno, tarifa fija + el cliente
// debe confirmar que sale a recibir (ver updateCheckoutInfoModalState / submitCheckoutInfo).
let _barriosEspeciales = [];

async function loadBarriosEspeciales() {
    try {
        const db = getPublicFirebaseDb();
        const doc = await db.collection('configuracion').doc('barrios_especiales').get();
        const list = doc.exists && Array.isArray(doc.data()?.barrios) ? doc.data().barrios : [];
        _barriosEspeciales = list;
    } catch (_) {
        _barriosEspeciales = [];
    }
}

function _getPublicCategoryData(categoryName) {
    const key = normalizeCategoryKey(String(categoryName || '').trim());
    return (Array.isArray(activeCategoryMeta) ? activeCategoryMeta : [])
        .find((c) => c.key === key) || null;
}

function _shouldShowPublicUpgrade(categoryName) {
    const catData = _getPublicCategoryData(categoryName);
    const catAcompMenu  = catData ? catData.acompanantes_menu !== false : false;
    const catBebMenu    = catData ? catData.bebidas_menu      !== false : false;
    const catCombosMenu = catData ? catData.combos_menu       !== false : false;
    const hayAcomp   = catAcompMenu  && _latestAcompanantes.some((a) => a.estado === 'active' && a.activo_menu);
    const hayBebida  = catBebMenu    && _latestBebidas.some((b) => b.estado === 'active' && b.mostrar_acompanante);
    const hayCombos  = catCombosMenu && _latestCombosPacks.some((c) => c.estado === 'active' && c.activo_menu);
    return hayAcomp || hayBebida || hayCombos;
}

function getPublicServerTimestamp() {
    if (window.firebase?.firestore?.FieldValue?.serverTimestamp) {
        return window.firebase.firestore.FieldValue.serverTimestamp();
    }

    return new Date();
}

function buildClientDocumentId(customerInfo = {}) {
    const phoneDigits = String(customerInfo.customerPhoneDigits || customerInfo.customerPhone || '').replace(/\D+/g, '');
    if (phoneDigits) {
        return `phone_${phoneDigits}`;
    }

    const nameKey = normalizeCategoryKey(customerInfo.customerName || 'cliente').replace(/[^a-z0-9]+/g, '_');
    const addressKey = normalizeCategoryKey(customerInfo.deliveryAddress || customerInfo.fulfillmentType || 'sin_direccion').replace(/[^a-z0-9]+/g, '_');
    return `client_${nameKey}_${addressKey}`.replace(/_+/g, '_');
}

// Ya no lee el documento antes de escribir (transaction.get): un invitado sin sesion no tiene
// permiso de lectura sobre /clientes bajo las reglas nuevas (ver firestore.rules). En vez de
// leer el total anterior para sumarle 1, se usa FieldValue.increment (atomico, no necesita
// lectura previa). firstOrderAt/createdAt se fijan con un create() aparte que solo prospera la
// primera vez (si el doc ya existe, create() falla y se ignora) — asi quedan fijos para siempre
// sin tener que leer si ya existian.
async function upsertClientProfile(db, customerInfo = {}, orderInfo = {}) {
    const clientId = buildClientDocumentId(customerInfo);
    const clientRef = db.collection(CLIENTS_COLLECTION).doc(clientId);
    const customerPhone = String(customerInfo.customerPhone || '').trim();

    await clientRef.create({
        customerPhone,
        source: 'web',
        firstOrderAt: getPublicServerTimestamp(),
        createdAt: getPublicServerTimestamp()
    }).catch(() => {});

    // Solo direcciones reales: "Recoge en el local" / "Sin direccion registrada" son rótulos de pantalla y antes se
    // guardaban como dirección del cliente (aparecían luego como dirección de entrega). Si no hay dirección real,
    // no se escribe el campo y se conserva la que el cliente ya tuviera (merge).
    const realAddressRaw = String(customerInfo.profileAddress || customerInfo.deliveryAddress || '').trim();
    const realAddress = esRotuloDireccion(realAddressRaw) ? '' : realAddressRaw;
    const savedAddresses = normalizeCustomerSavedAddresses(customerInfo.savedAddresses || [], realAddress);
    const resolvedAddress = String(savedAddresses[0]?.address || realAddress).trim();

    await clientRef.set({
        customerName: String(customerInfo.customerName || '').trim(),
        customerPhone,
        customerPhoneDigits: String(customerInfo.customerPhoneDigits || '').replace(/\D+/g, ''),
        ...(resolvedAddress ? { address: resolvedAddress } : {}),
        ...(savedAddresses.length ? { savedAddresses } : {}),
        lastOrderCode: String(orderInfo.code || '').trim(),
        lastOrderId: String(orderInfo.id || '').trim(),
        lastOrderTotal: Number(orderInfo.total || 0),
        totalOrders: firebase.firestore.FieldValue.increment(1),
        totalSpent: firebase.firestore.FieldValue.increment(Number(orderInfo.total || 0)),
        updatedAt: getPublicServerTimestamp(),
        lastOrderAt: getPublicServerTimestamp()
    }, { merge: true });
}

// El PIN ya no se lee ni se compara en el navegador: customerLoginWithPin (Cloud Function,
// Admin SDK) es la unica que toca clientes_credenciales, y devuelve un Custom Token de Firebase
// Auth (uid = clientId) que deja al navegador con una sesion real para el resto del recorrido.
async function fetchClientProfileByPhone(phoneValue, pinValue = '') {
    const phoneDigits = normalizePhoneDigits(phoneValue);
    if (!isValidColombianMobile(phoneDigits)) {
        throw new Error('Escribe un número de WhatsApp válido.');
    }

    const fn = getPublicFirebaseFunctions();
    if (!fn) throw new Error('Servicio de inicio de sesión no disponible.');

    let result;
    try {
        result = await fn.httpsCallable('customerLoginWithPin')({ phone: phoneDigits, pin: normalizeCustomerPin(pinValue) });
    } catch (error) {
        if (error?.details?.resetRequired) {
            const resetError = new Error(error.message || 'Tu contraseña fue reiniciada. Crea una nueva para volver a entrar.');
            resetError.code = 'PASSWORD_RESET_REQUIRED';
            resetError.profile = error.details.profile || null;
            throw resetError;
        }
        throw new Error(error?.message || 'No se pudo iniciar sesión.');
    }

    if (!result?.data?.profile) {
        return null;
    }

    const auth = getPublicFirebaseAuth();
    if (auth && result.data.customToken) {
        await auth.signInWithCustomToken(result.data.customToken);
    }

    const profile = normalizeCustomerProfile(result.data.profile, result.data.profile.id);
    // Entro con la contrasena provisional que genero adminResetClientCredentials -- submitCustomerLookup
    // usa esto para forzar la pantalla de crear clave nueva antes de dejarlo seguir.
    profile.mustChangePassword = Boolean(result.data.mustChangePassword);
    return profile;
}

async function fetchClientProfileByGoogleUid(googleUid) {
    if (!googleUid) return null;
    // /clientes ya no es legible sin sesion (ver firestore.rules) — googleAuthLogin (Cloud
    // Function, Admin SDK) resuelve el puntero google_links -> clientes y devuelve, si hay
    // match, un Custom Token que deja al navegador con una sesion real (uid == clientId).
    const fn = getPublicFirebaseFunctions();
    if (!fn) return null;
    const result = await fn.httpsCallable('googleAuthLogin')({ googleUid });
    if (!result?.data?.profile) return null;

    const auth = getPublicFirebaseAuth();
    if (auth && result.data.customToken) {
        await auth.signInWithCustomToken(result.data.customToken);
    }
    return normalizeCustomerProfile(result.data.profile, result.data.profile.id);
}

// signInWithRedirect resulto no confiable en la practica: en toda una sesion de pruebas nunca
// completo el login ni una vez (escritorio, Safari normal, app instalada) — auth.getRedirectResult()
// siempre volvia vacio, aparentemente porque el estado que Firebase necesita para reconocer el
// regreso de Google no sobrevive el viaje de ida y vuelta completo entre dominios en estos
// entornos. Popup evita ese problema de raiz: todo ocurre dentro de la misma pestaña/ejecucion,
// sin depender de que el estado persista a traves de una navegacion completa. El COOP header
// (Cross-Origin-Opener-Policy: same-origin-allow-popups, ver vercel.json) ya esta puesto para que
// el sondeo interno de Firebase sobre el cierre del popup funcione en Chrome/Edge/Brave.
async function _signInWithGooglePopup() {
    const auth = getPublicFirebaseAuth();
    if (!auth || typeof firebase?.auth?.GoogleAuthProvider !== 'function') {
        throw new Error('El inicio de sesión con Google no está disponible en este momento.');
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    return auth.signInWithPopup(provider);
}

// Para "Vincular con Google" (ya logueado por telefono/PIN) NO se puede usar signInWithPopup: eso
// reemplazaria la sesion activa (uid == phone_X) por una sesion nueva con el uid de Google, y
// googleLinkAccount (Cloud Function) necesita justo esa sesion de telefono para autorizar la
// vinculacion. currentUser.linkWithPopup mantiene la sesion de telefono intacta y solo agrega
// Google como metodo de acceso adicional a ese mismo usuario.
async function _linkGooglePopupToCurrentSession() {
    const auth = getPublicFirebaseAuth();
    if (!auth?.currentUser || typeof firebase?.auth?.GoogleAuthProvider !== 'function') {
        throw new Error('Inicia sesión con tu número de WhatsApp antes de vincular Google.');
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    let result;
    try {
        result = await auth.currentUser.linkWithPopup(provider);
    } catch (error) {
        if (error?.code === 'auth/credential-already-in-use') {
            throw new Error('Esa cuenta de Google ya está en uso con otra sesión. Cierra sesión ahí e intenta de nuevo.');
        }
        throw error;
    }
    const googleProviderData = result.user.providerData.find((p) => p.providerId === 'google.com');
    return {
        googleUid: googleProviderData?.uid || '',
        googleEmail: googleProviderData?.email || result.additionalUserInfo?.profile?.email || ''
    };
}

// Se llama al confirmar la vinculacion desde el perfil ("Vincular con Google").
async function linkGoogleAccount() {
    if (!activeCustomerProfile?.customerPhoneDigits) {
        throw new Error('Inicia sesión con tu número de WhatsApp antes de vincular Google.');
    }
    const { googleUid, googleEmail } = await _linkGooglePopupToCurrentSession();
    if (!googleUid) return;
    await _completeGoogleLink(googleUid, googleEmail);
}

// googleLinkAccount (Cloud Function) exige una sesion real (request.auth.uid == clientId) para
// vincular — la comprobacion de "esa cuenta de Google ya esta vinculada a otro perfil" y la
// escritura ocurren ahi con el Admin SDK, ya no leyendo /clientes de otro cliente desde aqui.
async function _completeGoogleLink(googleUid, googleEmail) {
    try {
        const fn = getPublicFirebaseFunctions();
        if (!fn) throw new Error('Servicio no disponible.');
        const result = await fn.httpsCallable('googleLinkAccount')({ googleUid, googleEmail });
        if (result?.data?.profile) {
            setActiveCustomerProfile(normalizeCustomerProfile(result.data.profile, result.data.profile.id));
        }
        openCustomerAuthModal();
    } catch (error) {
        openCustomerAuthModal();
        if (customerAuthUI?.feedback) {
            customerAuthUI.feedback.textContent = error.message || 'No se pudo vincular la cuenta de Google.';
            customerAuthUI.feedback.className = 'support-feedback support-feedback--error';
        }
    }
}

// unlinkGoogleAccount (Cloud Function) exige sesion real (request.auth.uid == clientId) y hace
// las dos escrituras (limpiar /clientes, borrar google_links) con el Admin SDK -- google_links
// ya no acepta ninguna escritura directa del navegador (ver firestore.rules).
async function unlinkGoogleAccount() {
    if (!activeCustomerProfile?.customerPhoneDigits) return;
    const fn = getPublicFirebaseFunctions();
    if (!fn) throw new Error('Servicio no disponible.');
    await fn.httpsCallable('unlinkGoogleAccount')({});
    setActiveCustomerProfile({ ...activeCustomerProfile, googleUid: '', googleEmail: '' });
}

// Boton principal "Continuar con Google".
async function loginWithGoogle() {
    const result = await _signInWithGooglePopup();
    const googleUid = result?.user?.uid || '';
    if (!googleUid) return;
    const googleEmail = result?.user?.email || '';
    const googleName = result?.user?.displayName || '';
    const auth = getPublicFirebaseAuth();
    try { await auth.signOut(); } catch (_) {}
    await _completeGoogleLogin(googleUid, googleEmail, googleName);
}

async function _completeGoogleLogin(googleUid, googleEmail, googleName) {
    const profile = await fetchClientProfileByGoogleUid(googleUid);
    if (!profile) {
        // Primera vez que este Google entra: todavia no hay clientes/phone_X (no sabemos el
        // telefono). Se guarda como identidad "pendiente" para prellenar el checkout y vincular
        // automaticamente en cuanto el pedido se confirme (ver createOrderFromCart).
        pendingGoogleIdentity = { googleUid, googleEmail, googleName };
        persistPendingGoogleIdentity(pendingGoogleIdentity);
        openCustomerAuthModal();
        return;
    }
    setActiveCustomerProfile(profile);
    openCustomerAuthModal();
}

// customerRegisterOrUpdateProfile (Cloud Function) hace todo lo que antes hacia esta funcion
// directo contra Firestore: valida, guarda el PIN con sal en clientes_credenciales (Admin SDK,
// nunca visible desde el navegador), geocodifica direcciones sin GPS, y escribe el perfil. Si
// ya existe una cuenta con PIN para ese telefono, exige que quien llama ya este autenticado
// como esa cuenta (Custom Token de un login previo) — si no, la Cloud Function la rechaza.
async function saveCustomerProfile(profileInput = {}) {
    const customerPhoneDigits = normalizePhoneDigits(profileInput.customerPhone || '');
    // El nombre NO se valida aqui -- submitCustomerNewPassword (crear clave tras un reset) llama
    // esta funcion sin nombre a proposito: checkPhoneRegistered nunca lo devuelve (evita enumerar
    // clientes sin autenticacion), asi que ese flujo no tiene forma de reenviarlo. Con el chequeo
    // aqui, "Guardar" fallaba siempre en el cliente sin ni siquiera llamar al servidor. El
    // servidor (customerRegisterOrUpdateProfile) sigue exigiendolo cuando de verdad hace falta
    // (cuenta nueva sin nombre previo guardado) y ese mensaje llega igual al catch de abajo.
    if (customerPhoneDigits.length < 10) {
        throw new Error('Escribe un número de WhatsApp válido.');
    }

    const fn = getPublicFirebaseFunctions();
    if (!fn) throw new Error('Servicio no disponible.');

    let result;
    try {
        result = await fn.httpsCallable('customerRegisterOrUpdateProfile')({
            phone: customerPhoneDigits,
            customerName: String(profileInput.customerName || '').trim(),
            customerPhone: String(profileInput.customerPhone || '').trim(),
            address: String(profileInput.address || '').trim(),
            savedAddresses: profileInput.savedAddresses || [],
            pin: normalizeCustomerPin(profileInput.pin || ''),
            confirmPin: normalizeCustomerPin(profileInput.confirmPin || ''),
            acceptedDataPolicy: Boolean(profileInput.acceptedDataPolicy),
            // Se manda tal cual (puede ser undefined) -- flujos que no muestran la casilla de
            // marketing (ej. submitCustomerNewPassword) no deben mandar nada aqui, para que el
            // servidor sepa que no hay que tocar el valor ya guardado (ver hasOwnProperty en
            // customerRegisterOrUpdateProfile).
            acceptedMarketing: profileInput.acceptedMarketing,
            // Solo viaja cuando el formulario lo muestra (undefined = el servidor conserva el guardado).
            fechaCumple: profileInput.fechaCumple
        });
    } catch (error) {
        const wrapped = new Error(error?.message || 'No se pudo guardar el perfil.');
        // Marca distintiva para que submitCustomerProfileForm pueda ofrecer el registro manual
        // en vez de mostrar este error tal cual -- ver customerRegisterOrUpdateProfile en
        // functions/index.js, el unico lugar que lanza este mensaje exacto.
        if (String(error?.message || '').includes('Verifica tu número por WhatsApp antes de crear tu cuenta')) {
            wrapped.code = 'ACCOUNT_NOT_AUTHORIZED';
        }
        throw wrapped;
    }

    const auth = getPublicFirebaseAuth();
    if (auth && result?.data?.customToken) {
        await auth.signInWithCustomToken(result.data.customToken);
    }

    return normalizeCustomerProfile(result.data.profile, result.data.profile.id);
}

function closeCustomerAuthModal() {
    closeCustomerConsentDocument();
    closeCustomerDeleteAccountModal();
    closeCustomerPasswordResetModal();

    if (!customerAuthUI) return;

    const screen  = document.getElementById('perfilScreen');
    const content = document.getElementById('perfilContent');
    if (screen)  { screen.classList.remove('is-open'); screen.hidden = true; }
    if (content) content.innerHTML = '';

    customerAuthUI = null;
    _exitScreen();
    syncBodyScrollLock();
}

function bindCustomerPinField(input) {
    if (!(input instanceof HTMLInputElement)) {
        return;
    }

    input.addEventListener('input', () => {
        const normalized = normalizeCustomerPin(input.value);
        if (input.value !== normalized) {
            input.value = normalized;
        }
    });
}

function getPasswordToggleIcon(isVisible = false) {
    return isVisible
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.28 2.22 2.22 3.28l4.1 4.1C4.33 8.83 2.86 10.79 2 12c2.73 3.84 6.68 6 10 6 1.94 0 3.82-.62 5.47-1.75l3.25 3.25 1.06-1.06ZM9.53 10.6l3.87 3.87A2.98 2.98 0 0 1 9.53 10.6Zm2.47-4.6c-1.2 0-2.39.24-3.49.68l1.65 1.65A2.98 2.98 0 0 1 15.67 14l1.73 1.73c1.75-1.08 3.39-2.73 4.6-4.43-2.73-3.84-6.68-5.3-10-5.3Z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5c-5 0-8.84 3.48-10 7 1.16 3.52 5 7 10 7s8.84-3.48 10-7c-1.16-3.52-5-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-2.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/></svg>';
}

function attachPasswordToggle(input) {
    if (!(input instanceof HTMLInputElement) || input.dataset.passwordToggleReady === '1') {
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'support-password-wrap';
    input.parentNode?.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'support-password-toggle';
    toggleButton.setAttribute('aria-label', 'Mostrar contraseña');
    toggleButton.innerHTML = getPasswordToggleIcon(false);

    toggleButton.addEventListener('click', () => {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        toggleButton.classList.toggle('is-visible', isPassword);
        toggleButton.innerHTML = getPasswordToggleIcon(isPassword);
        toggleButton.setAttribute('aria-label', isPassword ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });

    wrapper.appendChild(toggleButton);
    input.dataset.passwordToggleReady = '1';
}

function getCustomerProfileFormUI() {
    if (customerRegisterUI) {
        return customerRegisterUI;
    }

    if (customerAuthUI?.name || customerAuthUI?.registerPhone) {
        return customerAuthUI;
    }

    return null;
}

function closeCustomerRegisterModal() {
    closeCustomerConsentDocument();
    closeCustomerDeleteAccountModal();
    closeCustomerPasswordResetModal();

    if (!customerRegisterUI) {
        return;
    }

    customerRegisterUI.modal.remove();
    customerRegisterUI = null;
    _popGenericModal(closeCustomerRegisterModal);
    syncBodyScrollLock();
}

function closeCustomerConsentDocument() {
    if (!customerConsentDocumentUI) {
        return;
    }

    customerConsentDocumentUI.modal.remove();
    customerConsentDocumentUI = null;
    document.body.classList.remove('has-consent-doc-open');
    _popGenericModal(closeCustomerConsentDocument);
    syncBodyScrollLock();
}

function applyCustomerConsentState(isAuthorized = false) {
    const formUI = getCustomerProfileFormUI();
    if (!formUI?.consent) {
        return;
    }

    const hasPreviousConsent = Boolean(formUI.hasPreviousConsent);
    const isApproved = Boolean(isAuthorized) || hasPreviousConsent;

    formUI.consent.checked = isApproved;
    formUI.consent.disabled = hasPreviousConsent;
    formUI.consentViewed = isApproved;

    if (formUI.consentStatus) {
        formUI.consentStatus.textContent = hasPreviousConsent
            ? 'Esta autorización ya fue registrada en tu perfil.'
            : (isApproved
                ? 'Autorización aceptada. Ya puedes continuar.'
                : 'Marca la casilla para aceptar la autorización y continuar.');
    }

    if (formUI.reviewConsentButton) {
        formUI.reviewConsentButton.textContent = hasPreviousConsent || isApproved
            ? 'Volver a ver autorizacion'
            : 'Leer autorizacion de tratamiento de datos';
    }

    if (formUI.save) {
        formUI.save.classList.toggle('is-disabled', !isApproved);
        formUI.save.disabled = !isApproved;
        formUI.save.setAttribute('aria-disabled', isApproved ? 'false' : 'true');
        formUI.save.title = isApproved ? '' : 'Marca la casilla de autorización de datos para continuar.';
    }
}

function _buildRegStepDots(current) {
    // current: 1 | 2 | 3
    return `
        <div class="reg-steps" aria-hidden="true">
            <span class="reg-step-dot ${current > 1 ? 'is-done' : 'is-active'}"></span>
            <span class="reg-step-divider"></span>
            <span class="reg-step-dot ${current > 2 ? 'is-done' : current === 2 ? 'is-active' : ''}"></span>
            <span class="reg-step-divider"></span>
            <span class="reg-step-dot ${current === 3 ? 'is-active' : ''}"></span>
        </div>`;
}

function _buildRegPhoneStepHTML(prefillPhone = '') {
    // Google entra sin OTP (linkPendingGoogleAfterOrder vincula el telefono recien al confirmar
    // el primer pedido, no aqui) -- es la via automatica que sigue funcionando igual con
    // OTP_DELIVERY_ENABLED en false, asi que se ofrece primero. "o con tu WhatsApp" sigue siendo
    // manual (con o sin OTP) para quien prefiera no usar Google.
    return `
        <p class="support-modal-kicker">Crear cuenta</p>
        <h3 class="support-modal-title">Empecemos</h3>
        <p class="support-modal-text">La forma más rápida es con tu cuenta de Google, sin formularios.</p>
        ${_buildRegStepDots(1)}
        <div class="support-actions stack">
            <button type="button" class="support-send-btn" id="regGoogleContinue" style="display:flex;align-items:center;justify-content:center;gap:0.5rem;">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.47c-.28 1.5-1.13 2.78-2.4 3.63v3.02h3.88c2.27-2.09 3.57-5.17 3.57-8.84z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 010-4.54V6.62H1.27a12 12 0 000 10.76l4-3.11z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.11C6.22 6.88 8.87 4.77 12 4.77z"/></svg>
                Continuar con Google
            </button>
        </div>
        <p class="support-field-hint" style="text-align:center;">o con tu número de WhatsApp</p>
        <label class="support-field" id="regPhoneField">
            <span>Número de WhatsApp</span>
            <input type="tel" id="regPhoneInput" placeholder="+57 300 000 0000" inputmode="tel" autocomplete="tel" value="${escapeHtml(prefillPhone)}">
        </label>
        <p class="support-feedback" id="regGoogleFeedback"></p>
        <div class="support-actions">
            <button type="button" class="support-send-btn" id="regPhoneNext">Continuar</button>
        </div>`;
}

function _buildRegOtpStepHTML(phone) {
    const display = escapeHtml(String(phone || '').replace(/(\d{2})(\d{3})(\d{3})(\d{4})/, '+$1 $2 $3 $4') || phone);
    return `
        <p class="support-modal-kicker">Verificación</p>
        <h3 class="support-modal-title">Revisa tu WhatsApp</h3>
        <p class="support-modal-text">Enviamos un código de 6 dígitos a <strong>${display}</strong>. Puede tardar unos segundos.</p>
        ${_buildRegStepDots(2)}
        <label class="support-field" id="regOtpField">
            <span>Código de verificación</span>
            <input type="text" id="regOtpInput" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code" style="letter-spacing:0.25em; font-size:1.4rem; text-align:center;">
        </label>
        <div class="support-actions stack">
            <button type="button" class="support-send-btn" id="regOtpVerify">Verificar código</button>
            <button type="button" class="support-secondary-btn" id="regOtpResend">¿No llegó? Reenviar código</button>
            <button type="button" class="support-secondary-btn" id="regOtpBack">← Cambiar número</button>
        </div>`;
}

function _buildRegProfileStepHTML(profile = {}, saveLabel = 'Crear cuenta', isEditMode = false, addressesOnly = false) {
    const hasConsent = Boolean(profile.privacyConsentAccepted);
    const hasMarketingConsent = Boolean(profile.marketingConsentAccepted);
    const consentMarkup = `${escapeHtml(getCustomerConsentCopy())} <a href="${CUSTOMER_CONSENT_POLICY_URL}" target="_blank" rel="noopener noreferrer">Ver politica de tratamiento de datos personales</a>.`;
    // En "Editar perfil" el PIN queda detras de un boton "Actualizar contraseña" en vez de dos
    // campos siempre abiertos — la mayoria de las veces que se edita el perfil no es para
    // cambiar la contraseña, y mostrarla abierta (aunque sea vacia) se sentia como un campo de
    // seguridad expuesto sin necesidad.
    const pinFieldsMarkup = `
        <label class="support-field">
            <span>${isEditMode ? 'Nueva contraseña de 6 dígitos' : 'Crea tu contraseña de 6 dígitos'}</span>
            <input type="password" id="customerRegisterPin" inputmode="numeric" maxlength="6" placeholder="Solo números">
            <p class="support-field-hint">La usarás junto con tu WhatsApp para entrar a tu cuenta.</p>
        </label>
        <label class="support-field">
            <span>Confirmar contraseña</span>
            <input type="password" id="customerConfirmPin" inputmode="numeric" maxlength="6" placeholder="Repite la contraseña">
        </label>`;
    // Modo "Mis direcciones": mismo formulario de edicion de perfil, pero nombre/telefono/PIN/
    // confirmar PIN/consentimiento quedan ocultos (no se quitan del DOM: sus valores ya vienen
    // precargados del perfil activo, asi que submitCustomerProfileForm() los sigue leyendo igual
    // y el guardado no cambia nada de eso) para que la tarea de agregar/editar una direccion no
    // obligue a pasar por 4 campos que no tienen nada que ver.
    const accountFieldsMarkup = `
        <label class="support-field">
            <span>Nombre</span>
            <input type="text" id="customerRegisterName" value="${escapeHtml(profile.customerName || '')}" placeholder="Escribe tu nombre" autocomplete="name">
        </label>
        ${isEditMode ? `
        <label class="support-field">
            <span>Número de WhatsApp</span>
            <input type="tel" id="customerRegisterPhone" value="${escapeHtml(profile.customerPhone || '')}" placeholder="Número de WhatsApp">
        </label>` : `
        <input type="hidden" id="customerRegisterPhone" value="${escapeHtml(profile.customerPhone || '')}">
        `}
        ${isEditMode ? `
        <div class="support-field" id="customerPinToggleWrap">
            <button type="button" class="support-secondary-btn" id="customerPinToggleButton">🔒 Actualizar contraseña</button>
        </div>
        <div id="customerPinFieldsWrap" hidden>${pinFieldsMarkup}</div>
        ` : pinFieldsMarkup}
        <div class="support-field">
            <label for="customerBirthDay">🎂 Tu cumpleaños (opcional)</label>
            <div style="display:flex;gap:8px">
                <select id="customerBirthDay" aria-label="Día de tu cumpleaños"><option value="">Día</option>${Array.from({ length: 31 }, (_, i) => { const v = String(i + 1).padStart(2, '0'); return `<option value="${v}"${String(profile.fechaCumple || '').slice(3, 5) === v ? ' selected' : ''}>${i + 1}</option>`; }).join('')}</select>
                <select id="customerBirthMonth" aria-label="Mes de tu cumpleaños"><option value="">Mes</option>${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'].map((m, i) => { const v = String(i + 1).padStart(2, '0'); return `<option value="${v}"${String(profile.fechaCumple || '').slice(0, 2) === v ? ' selected' : ''}>${m}</option>`; }).join('')}</select>
            </div>
            <p class="support-field-hint">Para sorprenderte en tu día. Solo guardamos día y mes.</p>
        </div>
        <div class="support-consent-box">
            <button type="button" class="support-secondary-btn" id="customerReviewConsentButton">Ver autorización de tratamiento de datos</button>
            <p class="support-field-hint" id="customerConsentStatus">${hasConsent ? 'Esta autorización ya fue registrada en tu perfil.' : 'Marca la casilla para aceptar la autorización y continuar.'}</p>
        </div>
        <label class="support-check" for="customerDataConsent">
            <input type="checkbox" id="customerDataConsent" ${hasConsent ? 'checked disabled' : ''}>
            <span>${consentMarkup}</span>
        </label>
        <label class="support-check" for="customerMarketingConsent">
            <input type="checkbox" id="customerMarketingConsent" ${hasMarketingConsent ? 'checked' : ''}>
            <span>${escapeHtml(getCustomerMarketingConsentCopy())} (opcional)</span>
        </label>`;
    // El bloque de direcciones solo aparece en el registro inicial (para poder agregar una de
    // una vez) y en el modo "Mis direcciones" -- en "Editar perfil" ya no se repite, porque
    // "Mis direcciones" es ahora el unico lugar donde se gestionan (mostrarlas en los dos lados
    // se sentia duplicado y desordenado).
    const showAddresses = addressesOnly || !isEditMode;
    const addressesMarkup = showAddresses ? `
        <div class="support-field">
            <span>Direcciones guardadas ${addressesOnly ? '' : '<small style="font-weight:400;opacity:0.7">(opcional)</small>'}</span>
            <div id="customerRegisterSavedAddressesList" class="support-address-list"></div>
            <button type="button" class="support-secondary-btn" id="customerRegisterAddAddress">+ Agregar dirección</button>
            <p class="support-field-hint">Toca el icono 🌍 para anclar tu GPS a esa dirección.</p>
        </div>
    ` : '';
    return `
        <p class="support-modal-kicker">${addressesOnly ? 'Mi cuenta' : (isEditMode ? 'Mi cuenta' : 'Crear cuenta')}</p>
        <h3 class="support-modal-title">${addressesOnly ? 'Mis direcciones' : (isEditMode ? 'Editar perfil' : '¿Cómo te llamamos?')}</h3>
        ${!isEditMode ? _buildRegStepDots(3) : ''}
        ${addressesOnly ? `<div hidden>${accountFieldsMarkup}</div>` : accountFieldsMarkup}
        ${addressesMarkup}
        <button type="button" class="support-send-btn" id="customerRegisterSave">${saveLabel}</button>`;
}

function openCustomerRegisterModal(profile = {}, options = {}) {
    closeCustomerRegisterModal();

    const saveLabel  = String(options.saveLabel || 'Crear cuenta').trim();
    // isEditMode = edición de perfil existente (no el flujo de nuevo registro)
    const isEditMode = Boolean(options.isEditMode || profile?.customerPhoneDigits);
    // addressesOnly = variante liviana del mismo formulario, solo para "Mis direcciones"
    const addressesOnly = Boolean(options.addressesOnly);
    const initialStep = isEditMode ? 'profile' : 'phone';

    // Si venimos de Cuenta (editar perfil / mis direcciones), el cierre se rotula igual que el
    // resto de los paneles de Cuenta ("← Cuenta") en vez de una X generica -- antes este modal
    // era la unica parte de toda la seccion que se cerraba con X mientras el resto (Mis pedidos,
    // Mensajes) usa "volver". En el registro nuevo (sin Cuenta a la que volver todavia) se
    // mantiene la X, que sigue siendo lo correcto ahi.
    const closeButtonMarkup = (isEditMode || addressesOnly)
        ? `<button type="button" class="cp-panel-back" id="customerRegisterClose" aria-label="Volver a Cuenta">
            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            Cuenta
        </button>`
        : `<button type="button" class="support-modal-close" id="customerRegisterClose" aria-label="Cerrar registro">&times;</button>`;

    const modal = document.createElement('div');
    modal.id        = 'customerRegisterModal';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Crear cuenta">
            ${closeButtonMarkup}
            <div id="regStepContent"></div>
            <p class="support-feedback" id="customerAuthFeedback"></p>
        </div>
    `;

    document.body.appendChild(modal);

    const hasConsent = Boolean(profile.privacyConsentAccepted) && Boolean(profile.marketingConsentAccepted);

    customerRegisterUI = {
        modal,
        close:        modal.querySelector('#customerRegisterClose'),
        feedback:     modal.querySelector('#customerAuthFeedback'),
        stepContent:  modal.querySelector('#regStepContent'),
        step:         initialStep,
        isEditMode,
        addressesOnly,
        baseProfile:  profile,
        saveLabel,
        options,
        pendingPhone: String(profile.customerPhone || '').trim(),
        hasPreviousConsent: hasConsent,
        consentViewed:      hasConsent,
        savedAddressesData: getCustomerSavedAddresses(profile),
        // form fields — poblados en _mountRegProfileStep
        name: null, registerPhone: null, registerPin: null,
        confirmPin: null, reviewConsentButton: null,
        consentStatus: null, consent: null, save: null,
        savedAddressesList: null, addAddressButton: null
    };

    customerRegisterUI.close.addEventListener('click', closeCustomerRegisterModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal && _lastMousedownTarget === modal) closeCustomerRegisterModal();
    });

    _renderRegStep();
    syncBodyScrollLock();
    _pushGenericModal(closeCustomerRegisterModal);
}

function _renderRegStep() {
    if (!customerRegisterUI) return;
    const { step, stepContent, feedback } = customerRegisterUI;
    feedback.textContent = '';
    feedback.className   = 'support-feedback';

    if (step === 'phone') {
        const prefill = String(customerRegisterUI.baseProfile?.customerPhone || '').trim();
        stepContent.innerHTML = _buildRegPhoneStepHTML(prefill);
        const input = stepContent.querySelector('#regPhoneInput');
        const next  = stepContent.querySelector('#regPhoneNext');
        input?.focus();
        const _go = () => _handleRegPhoneNext();
        next?.addEventListener('click', _go);
        input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); _go(); } });
        stepContent.querySelector('#regGoogleContinue')?.addEventListener('click', _handleRegGoogleContinue);

    } else if (step === 'otp') {
        stepContent.innerHTML = _buildRegOtpStepHTML(customerRegisterUI.pendingPhone);
        const otpInput = stepContent.querySelector('#regOtpInput');
        otpInput?.focus();
        stepContent.querySelector('#regOtpVerify')?.addEventListener('click', _handleRegOtpVerify);
        stepContent.querySelector('#regOtpResend')?.addEventListener('click', _handleRegOtpResend);
        stepContent.querySelector('#regOtpBack')?.addEventListener('click', () => {
            customerRegisterUI.step = 'phone';
            _renderRegStep();
        });
        otpInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); _handleRegOtpVerify(); } });

    } else if (step === 'profile') {
        _mountRegProfileStep();
    }
}

function _mountRegProfileStep() {
    if (!customerRegisterUI) return;
    const { stepContent, baseProfile, saveLabel, isEditMode, addressesOnly } = customerRegisterUI;
    // Incorporar teléfono verificado al perfil base para el formulario
    const profileForForm = {
        ...baseProfile,
        customerPhone: customerRegisterUI.pendingPhone || baseProfile.customerPhone || ''
    };
    stepContent.innerHTML = _buildRegProfileStepHTML(profileForForm, saveLabel, isEditMode, addressesOnly);

    // Poblar referencias de campos
    customerRegisterUI.name               = stepContent.querySelector('#customerRegisterName');
    customerRegisterUI.registerPhone      = stepContent.querySelector('#customerRegisterPhone');
    customerRegisterUI.registerPin        = stepContent.querySelector('#customerRegisterPin');
    customerRegisterUI.confirmPin         = stepContent.querySelector('#customerConfirmPin');
    customerRegisterUI.reviewConsentButton = stepContent.querySelector('#customerReviewConsentButton');
    customerRegisterUI.consentStatus      = stepContent.querySelector('#customerConsentStatus');
    customerRegisterUI.consent            = stepContent.querySelector('#customerDataConsent');
    customerRegisterUI.marketingConsent   = stepContent.querySelector('#customerMarketingConsent');
    customerRegisterUI.birthDay           = stepContent.querySelector('#customerBirthDay');
    customerRegisterUI.birthMonth         = stepContent.querySelector('#customerBirthMonth');
    customerRegisterUI.save               = stepContent.querySelector('#customerRegisterSave');
    customerRegisterUI.savedAddressesList = stepContent.querySelector('#customerRegisterSavedAddressesList');
    customerRegisterUI.addAddressButton   = stepContent.querySelector('#customerRegisterAddAddress');

    const { hasPreviousConsent } = customerRegisterUI;

    stepContent.querySelector('#customerPinToggleButton')?.addEventListener('click', () => {
        stepContent.querySelector('#customerPinToggleWrap')?.setAttribute('hidden', '');
        const fieldsWrap = stepContent.querySelector('#customerPinFieldsWrap');
        fieldsWrap?.removeAttribute('hidden');
        fieldsWrap?.querySelector('#customerRegisterPin')?.focus();
    });

    customerRegisterUI.reviewConsentButton?.addEventListener('click', openCustomerConsentDocument);
    customerRegisterUI.consent?.addEventListener('change', () => {
        const isChecked = Boolean(customerRegisterUI?.consent?.checked);
        applyCustomerConsentState(isChecked);
    });
    customerRegisterUI.save?.addEventListener('click', submitCustomerProfileForm);
    customerRegisterUI.addAddressButton?.addEventListener('click', () => {
        if (!customerRegisterUI) return;
        if (customerRegisterUI.savedAddressesData.length >= MAX_CUSTOMER_SAVED_ADDRESSES) {
            customerRegisterUI.feedback.textContent = `Puedes guardar hasta ${MAX_CUSTOMER_SAVED_ADDRESSES} direcciones.`;
            return;
        }
        customerRegisterUI.savedAddressesData.push({ address: '', latitude: null, longitude: null, primary: false });
        renderCustomerRegisterSavedAddresses();
    });
    customerRegisterUI.savedAddressesList?.addEventListener('input',  handleSavedAddressEditorInput);
    customerRegisterUI.savedAddressesList?.addEventListener('click',  handleSavedAddressEditorAction);

    bindCustomerPinField(customerRegisterUI.registerPin);
    bindCustomerPinField(customerRegisterUI.confirmPin);
    attachPasswordToggle(customerRegisterUI.registerPin);
    attachPasswordToggle(customerRegisterUI.confirmPin);
    applyCustomerConsentState(hasPreviousConsent);
    renderCustomerRegisterSavedAddresses();
    customerRegisterUI.name?.focus();
}

// "Continuar con Google" desde el registro nuevo -- reusa loginWithGoogle (el mismo boton que
// ya existe en el login) en vez de duplicar la logica de popup/identidad pendiente. Nunca pasa
// por OTP: el telefono se pide recien al confirmar el primer pedido (linkPendingGoogleAfterOrder,
// ver createOrderFromCart), asi que sigue funcionando igual con OTP_DELIVERY_ENABLED en false.
async function _handleRegGoogleContinue() {
    const btn = customerRegisterUI?.stepContent.querySelector('#regGoogleContinue');
    const feedback = customerRegisterUI?.stepContent.querySelector('#regGoogleFeedback');
    if (btn) { btn.disabled = true; }
    try {
        await loginWithGoogle();
        closeCustomerRegisterModal();
    } catch (err) {
        if (feedback) {
            feedback.textContent = err?.message || 'No se pudo continuar con Google.';
            feedback.className = 'support-feedback support-feedback--error';
        }
        if (btn) { btn.disabled = false; }
    }
}

async function _handleRegPhoneNext() {
    if (!customerRegisterUI) return;
    const { feedback } = customerRegisterUI;
    const input  = customerRegisterUI.stepContent.querySelector('#regPhoneInput');
    const phone  = String(input?.value || '').trim();
    const digits = normalizePhoneDigits(phone);

    if (!isValidColombianMobile(digits)) {
        feedback.textContent = 'Escribe un número de celular colombiano válido (10 dígitos, empieza en 3).';
        feedback.className   = 'support-feedback support-feedback--error';
        input?.focus();
        return;
    }

    const btn = customerRegisterUI.stepContent.querySelector('#regPhoneNext');
    if (btn) { btn.disabled = true; btn.textContent = 'Verificando…'; }
    feedback.textContent = '';

    // Si el teléfono ya está registrado, abrir el login en lugar de continuar con el registro
    try {
        const existingProfile = await fetchClientProfileForRecovery(phone);
        if (existingProfile) {
            closeCustomerRegisterModal();
            openCustomerAuthModal();
            if (customerAuthUI?.lookupPhone) customerAuthUI.lookupPhone.value = phone;
            if (customerAuthUI?.feedback) {
                customerAuthUI.feedback.textContent = 'Ya tienes una cuenta. Ingresa tu contraseña para continuar. Si no la recuerdas, usa "Olvidé contraseña" y te respondemos a la brevedad.';
                customerAuthUI.feedback.className = 'support-feedback';
            }
            setTimeout(() => customerAuthUI?.lookupPin?.focus(), 100);
            return;
        }
    } catch (_) {}

    // El servidor (customerRegisterOrUpdateProfile) exige un OTP verificado para reclamar un
    // numero sin cuenta todavia -- si el envio falla, ya no se puede saltar al perfil, porque
    // el guardado final fallaria igual (y antes de este cambio, ni siquiera se validaba del
    // lado del servidor: cualquiera podia reclamar un telefono ajeno sin haber recibido nada).
    if (!OTP_DELIVERY_ENABLED) {
        // Sin OTP: pasar directo al formulario de perfil. Si el numero no fue autorizado antes
        // por el admin, submitCustomerProfileForm lo detecta al guardar (ACCOUNT_NOT_AUTHORIZED)
        // y manda la solicitud manual en su lugar, sin que el cliente tenga que saberlo de
        // antemano.
        customerRegisterUI.pendingPhone = phone;
        customerRegisterUI.step = 'profile';
        _renderRegStep();
        return;
    }

    if (btn) btn.textContent = 'Enviando código…';
    try {
        await callSendWhatsAppOtp(digits);
    } catch (err) {
        feedback.textContent = err?.message || 'No pudimos enviarte el código por WhatsApp. Verifica el número e intenta de nuevo.';
        feedback.className   = 'support-feedback support-feedback--error';
        if (btn) { btn.disabled = false; btn.textContent = 'Continuar'; }
        return;
    }
    customerRegisterUI.pendingPhone = phone;
    customerRegisterUI.step = 'otp';
    _renderRegStep();
}

async function _handleRegOtpVerify() {
    if (!customerRegisterUI) return;
    const { feedback } = customerRegisterUI;
    const input  = customerRegisterUI.stepContent.querySelector('#regOtpInput');
    const code   = String(input?.value || '').replace(/\D/g, '');
    const digits = (customerRegisterUI.pendingPhone || '').replace(/\D/g, '');

    if (code.length !== 6) {
        feedback.textContent = 'El código debe tener 6 dígitos.';
        feedback.className   = 'support-feedback support-feedback--error';
        input?.focus();
        return;
    }

    const btn = customerRegisterUI.stepContent.querySelector('#regOtpVerify');
    if (btn) { btn.disabled = true; btn.textContent = 'Verificando…'; }
    feedback.textContent = '';

    try {
        await callVerifyWhatsAppOtp(digits, code);
        customerRegisterUI.step = 'profile';
        _renderRegStep();
    } catch (err) {
        feedback.textContent = err?.message || 'Código incorrecto. Intenta de nuevo.';
        feedback.className   = 'support-feedback support-feedback--error';
        if (btn) { btn.disabled = false; btn.textContent = 'Verificar código'; }
        input?.select();
    }
}

async function _handleRegOtpResend() {
    if (!customerRegisterUI) return;
    const { feedback } = customerRegisterUI;
    const digits = (customerRegisterUI.pendingPhone || '').replace(/\D/g, '');
    const btn    = customerRegisterUI.stepContent.querySelector('#regOtpResend');
    if (btn) { btn.disabled = true; btn.textContent = 'Reenviando…'; }
    feedback.textContent = '';
    try {
        await callSendWhatsAppOtp(digits);
        feedback.textContent = 'Código reenviado. Revisa tu WhatsApp.';
        feedback.className   = 'support-feedback';
    } catch (err) {
        feedback.textContent = err?.message || 'No se pudo reenviar. Intenta de nuevo.';
        feedback.className   = 'support-feedback support-feedback--error';
    }
    if (btn) { btn.disabled = false; btn.textContent = '¿No llegó? Reenviar código'; }
}

function renderCustomerRegisterSavedAddresses() {
    // En "Editar perfil" (isEditMode && !addressesOnly) el bloque de direcciones ya no existe
    // en el DOM -- solo se muestra en el registro inicial y en "Mis direcciones" (ver
    // _buildRegProfileStepHTML). Sin este chequeo, esta funcion truena al intentar setear
    // innerHTML sobre un elemento que no esta.
    if (!customerRegisterUI?.savedAddressesList) {
        return;
    }

    const addresses = customerRegisterUI.savedAddressesData || [];
    if (addresses.length === 0) {
        customerRegisterUI.savedAddressesList.innerHTML = `
            <p class="support-field-hint">No hay direcciones guardadas. Agrega una.</p>
        `;
        return;
    }

    customerRegisterUI.savedAddressesList.innerHTML = addresses.map((entry, index) => {
        const hasLoc = entry.latitude !== null && entry.longitude !== null;
        return `
            <div class="support-address-entry-simple" data-address-index="${index}">
                <input type="text" class="customerSavedAddressInput" data-address-index="${index}" value="${escapeHtml(entry.address || '')}" placeholder="Ej: Calle 5 #10-20, Barrio La Castellana">
                <div class="support-address-simple-actions">
                    <button type="button" class="customerSavedAddressLocationButton customer-address-icon-btn ${hasLoc ? 'is-set' : ''}" data-address-index="${index}">
                        ${hasLoc ? '📍 Ubicación guardada' : '📍 Compartir ubicación actual'}
                    </button>
                    <button type="button" class="customerSavedAddressRemoveButton customer-address-icon-btn" aria-label="Eliminar dirección" title="Eliminar dirección" data-address-index="${index}">✕</button>
                </div>
            </div>
        `;
    }).join('');
}

function getCustomerSavedAddressesFromEditor() {
    if (!customerRegisterUI) {
        return [];
    }

    return normalizeCustomerSavedAddresses(customerRegisterUI.savedAddressesData || []);
}

function getCustomerPrimarySavedAddressFromEditor() {
    const addresses = getCustomerSavedAddressesFromEditor();
    return addresses.find((entry) => entry.primary) || addresses[0] || null;
}

function handleSavedAddressEditorInput(event) {
    const target = event.target;
    if (!customerRegisterUI || !target.matches('.customerSavedAddressInput')) {
        return;
    }

    const index = Number(target.dataset.addressIndex);
    const addresses = customerRegisterUI.savedAddressesData || [];
    if (Number.isNaN(index) || !addresses[index]) {
        return;
    }

    addresses[index].address = String(target.value || '').trim();
}

function handleSavedAddressEditorAction(event) {
    if (!customerRegisterUI) {
        return;
    }

    const button = event.target.closest('button[data-address-index]');
    if (!button) {
        return;
    }

    const index = Number(button.dataset.addressIndex);
    const addresses = customerRegisterUI.savedAddressesData || [];
    if (Number.isNaN(index) || !addresses[index]) {
        return;
    }

    if (button.classList.contains('customerSavedAddressRemoveButton')) {
        addresses.splice(index, 1);
        renderCustomerRegisterSavedAddresses();
        return;
    }

    if (button.classList.contains('customerSavedAddressLocationButton')) {
        handleSavedAddressShareLocation(index);
        return;
    }
}

// Botón "Compartir ubicación actual" de una dirección guardada: captura el GPS del navegador
// directo (sin mapa, sin modal) y lo guarda en esa entrada.
function handleSavedAddressShareLocation(index) {
    const addresses = customerRegisterUI?.savedAddressesData || [];
    const entry = addresses[index];
    if (!entry) return;

    if (!navigator.geolocation) {
        customerRegisterUI.feedback.textContent = 'Tu navegador no permite compartir ubicación.';
        return;
    }

    const btn = customerRegisterUI.savedAddressesList?.querySelector(`.customerSavedAddressLocationButton[data-address-index="${index}"]`);
    if (btn) { btn.disabled = true; btn.textContent = 'Obteniendo ubicación...'; }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            entry.latitude = position.coords.latitude;
            entry.longitude = position.coords.longitude;
            renderCustomerRegisterSavedAddresses();
        },
        () => {
            if (btn) { btn.disabled = false; btn.textContent = '📍 Compartir ubicación actual'; }
            if (customerRegisterUI?.feedback) {
                customerRegisterUI.feedback.textContent = 'No pudimos obtener tu ubicación. Puedes intentar de nuevo o dejar la dirección solo con el texto.';
            }
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

function closeCustomerDeleteAccountModal() {
    if (!customerDeleteAccountUI) {
        return;
    }

    customerDeleteAccountUI.modal.remove();
    customerDeleteAccountUI = null;
    _popGenericModal(closeCustomerDeleteAccountModal);
    syncBodyScrollLock();
}

// force=true es la unica forma de cerrar este modal cuando es obligatorio (contrasena
// provisional sin cambiar todavia) -- lo pasa explicitamente submitCustomerNewPassword tras
// guardar una clave real. Sin este guard, cualquiera de las vias normales de cerrar un modal (X,
// click afuera, boton atras del telefono via _genericModalStack, o el cierre en cascada de
// closeCustomerAuthModal/closeCustomerRegisterModal) dejaba al cliente con sesion activa pero
// todavia con la clave provisional, sin haber pasado por la pantalla obligatoria.
function closeCustomerPasswordResetModal(force = false) {
    if (!customerPasswordResetUI) {
        return;
    }
    if (customerPasswordResetUI.mandatory && !force) {
        return;
    }

    customerPasswordResetUI.modal.remove();
    customerPasswordResetUI = null;
    _popGenericModal(closeCustomerPasswordResetModal);
    syncBodyScrollLock();
}

// /clientes ya no es legible sin sesion — checkPhoneRegistered (Cloud Function) solo devuelve
// si existe cuenta con ese telefono y si ya tiene contrasena, nunca el perfil completo.
async function fetchClientProfileForRecovery(phoneValue = '') {
    const phoneDigits = normalizePhoneDigits(phoneValue);
    if (!isValidColombianMobile(phoneDigits)) {
        throw new Error('Escribe un número de WhatsApp válido.');
    }

    const fn = getPublicFirebaseFunctions();
    if (!fn) return null;
    const result = await fn.httpsCallable('checkPhoneRegistered')({ phone: phoneDigits });
    if (!result?.data?.exists) return null;

    return normalizeCustomerProfile({
        id: result.data.id,
        customerName: result.data.customerName,
        customerPhone: result.data.customerPhone,
        customerPhoneDigits: result.data.customerPhoneDigits,
        hasPassword: result.data.hasPassword
    }, result.data.id);
}

// customerRegisterOrUpdateProfile (Cloud Function) exige un OTP verificado y reciente para
// reclamar credenciales nuevas (ver fix del hueco de toma de cuenta) -- este modal antes iba
// directo al PIN sin ningun paso de verificacion, lo cual funcionaba porque el servidor tampoco
// lo exigia. Ahora hace falta un paso de OTP real antes de dejar guardar la nueva contrasena.
async function submitCustomerNewPassword() {
    if (!customerPasswordResetUI?.feedback) {
        return;
    }

    const profile = customerPasswordResetUI.profile;
    const pinValue = String(customerPasswordResetUI.pin?.value || '').trim();
    const confirmPinValue = String(customerPasswordResetUI.confirmPin?.value || '').trim();
    customerPasswordResetUI.feedback.textContent = '';
    customerPasswordResetUI.feedback.className = 'support-feedback';
    const saveBtn = customerPasswordResetUI.stepContent?.querySelector('#customerResetSaveButton');
    if (saveBtn) { if (saveBtn.disabled) return; saveBtn.disabled = true; }

    try {
        const savedProfile = await saveCustomerProfile({
            customerName: profile?.customerName || '',
            customerPhone: profile?.customerPhone || profile?.customerPhoneDigits || '',
            address: profile?.address || '',
            pin: pinValue,
            confirmPin: confirmPinValue,
            acceptedDataPolicy: true
        });

        setActiveCustomerProfile(savedProfile);
        // force=true: si este modal era obligatorio (contrasena provisional), ya se guardo una
        // clave real -- customerRegisterOrUpdateProfile ya limpio mustChangePassword del lado del
        // servidor, asi que aqui es seguro cerrarlo de una vez sin esperar a que el guard lo deje.
        closeCustomerPasswordResetModal(true);
        closeCustomerAuthModal();
    } catch (error) {
        // Este modal se abre asumiendo que ya hay una autorizacion vigente (reset reciente del
        // admin), pero eso no es cierto para una cuenta que quedo sin contrasena por otro motivo
        // (migracion vieja, o una autorizacion que ya vencio a los 7 dias) -- sin este respaldo el
        // cliente quedaba atascado viendo un error tecnico sin ninguna salida. Se manda la
        // solicitud al admin en su lugar, igual que "Olvidé contraseña" para una cuenta con clave.
        if (error?.code === 'ACCOUNT_NOT_AUTHORIZED') {
            try {
                const fn = getPublicFirebaseFunctions();
                if (!fn) throw new Error('Servicio no disponible.');
                await fn.httpsCallable('submitPasswordResetRequest')({ phone: profile?.customerPhoneDigits });
                customerPasswordResetUI.feedback.textContent = 'Necesitamos confirmar tu identidad primero. Ya avisamos al restaurante: te contactaremos por WhatsApp para activarte el acceso.';
                customerPasswordResetUI.feedback.className = 'support-feedback';
            } catch (reqError) {
                customerPasswordResetUI.feedback.textContent = reqError.message || 'No se pudo enviar tu solicitud. Intenta de nuevo.';
                customerPasswordResetUI.feedback.className = 'support-feedback support-feedback--error';
            }
            return;
        }
        customerPasswordResetUI.feedback.textContent = error.message || 'No se pudo actualizar la contraseña.';
        customerPasswordResetUI.feedback.className = 'support-feedback support-feedback--error';
    } finally {
        // Si el modal se cerró (éxito) el botón ya no está en el DOM; si no, se rehabilita.
        if (saveBtn && saveBtn.isConnected) saveBtn.disabled = false;
    }
}

async function _handleResetOtpVerify() {
    if (!customerPasswordResetUI) return;
    const { profile, otpInput, feedback } = customerPasswordResetUI;
    const code = String(otpInput?.value || '').replace(/\D/g, '');
    if (code.length !== 6) {
        feedback.textContent = 'El código debe tener 6 dígitos.';
        feedback.className = 'support-feedback support-feedback--error';
        return;
    }
    const btn = customerPasswordResetUI.stepContent.querySelector('#resetOtpVerify');
    if (btn) { btn.disabled = true; btn.textContent = 'Verificando…'; }
    try {
        await callVerifyWhatsAppOtp(profile.customerPhoneDigits, code);
        customerPasswordResetUI.step = 'pin';
        _renderResetStep();
    } catch (err) {
        feedback.textContent = err?.message || 'Código incorrecto. Intenta de nuevo.';
        feedback.className = 'support-feedback support-feedback--error';
        if (btn) { btn.disabled = false; btn.textContent = 'Verificar'; }
        otpInput?.select();
    }
}

async function _handleResetOtpResend() {
    if (!customerPasswordResetUI) return;
    const { profile, feedback } = customerPasswordResetUI;
    const btn = customerPasswordResetUI.stepContent.querySelector('#resetOtpResend');
    if (btn) { btn.disabled = true; btn.textContent = 'Reenviando…'; }
    try {
        await callSendWhatsAppOtp(profile.customerPhoneDigits);
        feedback.textContent = 'Código reenviado. Revisa tu WhatsApp.';
        feedback.className = 'support-feedback';
    } catch (err) {
        feedback.textContent = err?.message || 'No se pudo reenviar. Intenta de nuevo.';
        feedback.className = 'support-feedback support-feedback--error';
    }
    if (btn) { btn.disabled = false; btn.textContent = '¿No llegó? Reenviar código'; }
}

function _renderResetStep() {
    if (!customerPasswordResetUI) return;
    const { step, stepContent, profile } = customerPasswordResetUI;

    if (step === 'otp') {
        stepContent.innerHTML = `
            <p class="support-modal-kicker">Verificación</p>
            <h3 class="support-modal-title">Tu contraseña fue reiniciada</h3>
            <p class="support-modal-text">Te enviamos un código por WhatsApp al ${escapeHtml(profile.customerPhone || profile.customerPhoneDigits)}.</p>
            <label class="support-field">
                <span>Código de 6 dígitos</span>
                <input type="text" id="resetOtpInput" inputmode="numeric" maxlength="6" placeholder="000000">
            </label>
            <p class="support-feedback" id="resetFeedback"></p>
            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="resetOtpResend">¿No llegó? Reenviar código</button>
                <button type="button" class="support-send-btn" id="resetOtpVerify">Verificar</button>
            </div>
        `;
        customerPasswordResetUI.feedback = stepContent.querySelector('#resetFeedback');
        customerPasswordResetUI.otpInput = stepContent.querySelector('#resetOtpInput');
        stepContent.querySelector('#resetOtpVerify')?.addEventListener('click', _handleResetOtpVerify);
        stepContent.querySelector('#resetOtpResend')?.addEventListener('click', _handleResetOtpResend);
        customerPasswordResetUI.otpInput?.focus();
    } else {
        const { mandatory } = customerPasswordResetUI;
        const introText = mandatory
            ? 'Entraste con una contraseña provisional de un solo uso. Crea tu contraseña definitiva para continuar.'
            : `${OTP_DELIVERY_ENABLED ? 'Número verificado' : 'Cuenta verificada por el restaurante'}: ${escapeHtml(profile.customerPhone || profile.customerPhoneDigits)}.`;
        stepContent.innerHTML = `
            <p class="support-modal-kicker">Nueva contraseña</p>
            <h3 class="support-modal-title">Crea tu nueva contraseña</h3>
            <p class="support-modal-text">${introText}</p>
            <label class="support-field">
                <span>Nueva contraseña de 6 dígitos</span>
                <input type="password" id="customerResetPin" inputmode="numeric" maxlength="6" placeholder="Crea tu nueva contraseña">
            </label>
            <label class="support-field">
                <span>Confirmar nueva contraseña</span>
                <input type="password" id="customerResetConfirmPin" inputmode="numeric" maxlength="6" placeholder="Confirma tu nueva contraseña">
            </label>
            <p class="support-feedback" id="resetFeedback"></p>
            <div class="support-actions split">
                ${mandatory ? '' : '<button type="button" class="support-secondary-btn" id="customerResetCancelButton">Cancelar</button>'}
                <button type="button" class="support-send-btn" id="customerResetSaveButton">Guardar contraseña</button>
            </div>
        `;
        customerPasswordResetUI.feedback = stepContent.querySelector('#resetFeedback');
        customerPasswordResetUI.pin = stepContent.querySelector('#customerResetPin');
        customerPasswordResetUI.confirmPin = stepContent.querySelector('#customerResetConfirmPin');
        stepContent.querySelector('#customerResetCancelButton')?.addEventListener('click', () => closeCustomerPasswordResetModal());
        stepContent.querySelector('#customerResetSaveButton')?.addEventListener('click', submitCustomerNewPassword);
        bindCustomerPinField(customerPasswordResetUI.pin);
        bindCustomerPinField(customerPasswordResetUI.confirmPin);
        attachPasswordToggle(customerPasswordResetUI.pin);
        attachPasswordToggle(customerPasswordResetUI.confirmPin);
        customerPasswordResetUI.pin?.focus();
    }
}

function openCustomerPasswordResetModal(profile = {}, options = {}) {
    closeCustomerPasswordResetModal(true);

    const resolvedProfile = normalizeCustomerProfile(profile, String(profile.id || ''));
    if (!resolvedProfile?.customerPhoneDigits) {
        return;
    }

    const mandatory = Boolean(options.mandatory);

    const modal = document.createElement('div');
    modal.id = 'customerPasswordResetModal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Crear nueva contraseña">
            <button type="button" class="support-modal-close" aria-label="Cerrar nueva contraseña" ${mandatory ? 'hidden' : ''}>&times;</button>
            <div id="resetStepContent"></div>
        </div>
    `;

    document.body.appendChild(modal);

    customerPasswordResetUI = {
        modal,
        profile: resolvedProfile,
        // Contrasena provisional (adminResetClientCredentials) usada para entrar -- no se puede
        // cerrar este modal ni salir de el sin guardar una clave real primero (ver el guard en
        // closeCustomerPasswordResetModal).
        mandatory,
        // Sin OTP_DELIVERY_ENABLED no tiene sentido mostrar el paso de codigo -- nunca va a
        // llegar. Se salta directo a crear la nueva clave (el admin ya verifico a este cliente a
        // mano antes de resetearlo, ver adminResetClientCredentials).
        step: OTP_DELIVERY_ENABLED ? 'otp' : 'pin',
        stepContent: modal.querySelector('#resetStepContent'),
        close: modal.querySelector('.support-modal-close'),
        feedback: null, otpInput: null, pin: null, confirmPin: null
    };

    // Envuelto en una funcion sin argumentos a proposito: addEventListener le pasaria el Event
    // como primer parametro, y closeCustomerPasswordResetModal(event) tomaria ese Event (siempre
    // truthy) como el "force" que se salta el guard obligatorio -- cerraria igual aunque
    // mandatory sea true. Mismo motivo para el listener de click afuera, de abajo.
    customerPasswordResetUI.close?.addEventListener('click', () => closeCustomerPasswordResetModal());
    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeCustomerPasswordResetModal();
        }
    });

    _renderResetStep();
    syncBodyScrollLock();
    _pushGenericModal(closeCustomerPasswordResetModal);

    if (OTP_DELIVERY_ENABLED) {
        // Ya sabemos el numero (viene de un intento de login fallido con resetRequired) -- se
        // manda el primer codigo de una vez para no obligar a pulsar "reenviar" innecesariamente.
        // El limite de frecuencia de sendWhatsAppOtp protege igual si el modal se reabre varias
        // veces seguidas. Si este envio falla hay que avisarle al cliente en el momento -- antes
        // el catch quedaba vacio y el modal seguia diciendo "Te enviamos un codigo" aunque nunca
        // hubiera salido nada.
        callSendWhatsAppOtp(resolvedProfile.customerPhoneDigits).catch((err) => {
            if (customerPasswordResetUI?.step === 'otp' && customerPasswordResetUI.feedback) {
                customerPasswordResetUI.feedback.textContent = err?.message || 'No se pudo enviar el código. Pulsa "Reenviar código".';
                customerPasswordResetUI.feedback.className = 'support-feedback support-feedback--error';
            }
        });
    }
}

async function createCustomerDeleteAccountRequest(reasonValue = '', profile = activeCustomerProfile) {
    const resolvedProfile = normalizeCustomerProfile(profile || activeCustomerProfile || {});
    if (!resolvedProfile?.customerPhoneDigits) {
        throw new Error('No encontramos un perfil válido para eliminar.');
    }

    const reason = String(reasonValue || '').trim();
    if (reason.length < 10) {
        throw new Error('Cuéntanos brevemente por qué deseas eliminar la cuenta.');
    }

    const db = getPublicFirebaseDb();
    const body = [
        'El cliente solicito eliminar su cuenta desde la app web.',
        `Motivo: ${reason}`,
        `Nombre: ${resolvedProfile.customerName || 'Cliente sin nombre'}`,
        `WhatsApp: ${resolvedProfile.customerPhone || resolvedProfile.customerPhoneDigits}`,
        `Direccion: ${resolvedProfile.address || 'Sin direccion registrada'}`
    ].join('\n');

    await db.collection(MESSAGES_COLLECTION).add({
        type: 'account_delete_request',
        status: 'pending',
        subject: 'Solicitud de eliminacion de cuenta',
        body,
        customerName: String(resolvedProfile.customerName || '').trim() || 'Cliente sin nombre',
        customerPhone: String(resolvedProfile.customerPhone || '').trim() || resolvedProfile.customerPhoneDigits,
        customerPhoneDigits: resolvedProfile.customerPhoneDigits,
        customerAddress: String(resolvedProfile.address || '').trim(),
        source: 'public_web',
        createdAt: getPublicServerTimestamp(),
        updatedAt: getPublicServerTimestamp()
    });
}

async function submitCustomerDeleteAccountRequest() {
    if (!customerDeleteAccountUI?.feedback || !customerDeleteAccountUI?.reason) {
        return;
    }

    const profile = activeCustomerProfile ? { ...activeCustomerProfile } : null;
    const reasonValue = String(customerDeleteAccountUI.reason.value || '').trim();
    customerDeleteAccountUI.feedback.textContent = '';

    try {
        await createCustomerDeleteAccountRequest(reasonValue, profile);
        // deleteCustomerAccount (Cloud Function) ya no borra nada al instante -- marca la cuenta
        // "pendiente de eliminar" con una ventana de gracia de 7 dias (ver la funcion en
        // functions/index.js). Las credenciales quedan intactas: si el cliente vuelve a iniciar
        // sesion antes de esa fecha, submitCustomerLookup le ofrece cancelar la eliminacion.
        const fn = getPublicFirebaseFunctions();
        let deletionScheduledAt = null;
        if (fn) {
            const result = await fn.httpsCallable('deleteCustomerAccount')({});
            deletionScheduledAt = result?.data?.deletionScheduledAt || null;
        }
        clearActiveCustomerProfile();
        closeCustomerDeleteAccountModal();
        closeCustomerAuthModal();
        openAccountDeletionScheduledModal(deletionScheduledAt);
    } catch (error) {
        customerDeleteAccountUI.feedback.textContent = error.message || 'No se pudo eliminar la cuenta.';
    }
}

// Reemplaza el alert() nativo del navegador que se mostraba antes en este mismo punto -- el
// unico lugar de todo el flujo de cliente que no usaba un modal propio, justo en el momento mas
// sensible (confirmar que la cuenta se va a eliminar).
function openAccountDeletionScheduledModal(deletionScheduledAt) {
    const modal = document.createElement('div');
    modal.id = 'accountDeletionScheduledModal';
    modal.className = 'support-modal is-open';
    const dateText = (() => {
        const d = deletionScheduledAt ? new Date(deletionScheduledAt) : null;
        return d && !Number.isNaN(d.getTime())
            ? d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
            : 'en 7 dias';
    })();
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Eliminacion programada">
            <button type="button" class="support-modal-close" aria-label="Cerrar">&times;</button>
            <p class="support-modal-kicker">Solicitud registrada</p>
            <h3 class="support-modal-title">Tu cuenta se eliminará el ${escapeHtml(dateText)}</h3>
            <p class="support-modal-text">Si cambias de opinión, solo tenés que iniciar sesión de nuevo con tu número de WhatsApp antes de esa fecha y te ofrecemos cancelar la eliminación.</p>
            <div class="support-actions">
                <button type="button" class="support-send-btn" id="accountDeletionScheduledOkButton">Entendido</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    const close = () => { modal.remove(); _popGenericModal(close); syncBodyScrollLock(); };
    modal.querySelector('.support-modal-close')?.addEventListener('click', close);
    modal.querySelector('#accountDeletionScheduledOkButton')?.addEventListener('click', close);
    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) close();
    });
    syncBodyScrollLock();
    _pushGenericModal(close);
}

// Se muestra cuando un cliente con una eliminacion pendiente (ver openAccountDeletionScheduledModal)
// vuelve a iniciar sesion dentro de la ventana de gracia de 7 dias -- le ofrece cancelarla y
// seguir usando su cuenta normalmente.
function openCancelAccountDeletionModal(deletionScheduledAt) {
    const modal = document.createElement('div');
    modal.id = 'cancelAccountDeletionModal';
    modal.className = 'support-modal is-open';
    const dateText = (() => {
        const d = deletionScheduledAt ? new Date(deletionScheduledAt) : null;
        return d && !Number.isNaN(d.getTime())
            ? d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
            : 'en unos dias';
    })();
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Cancelar eliminacion de cuenta">
            <button type="button" class="support-modal-close" aria-label="Cerrar">&times;</button>
            <p class="support-modal-kicker">Cuenta pendiente de eliminar</p>
            <h3 class="support-modal-title">Tu cuenta se eliminará el ${escapeHtml(dateText)}</h3>
            <p class="support-modal-text">Pediste eliminar tu cuenta hace poco. Si cambiaste de opinión, podés cancelar la eliminación y seguir usándola con normalidad.</p>
            <p class="support-feedback" id="cancelAccountDeletionFeedback"></p>
            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="cancelAccountDeletionDismissButton">Dejarla eliminarse</button>
                <button type="button" class="support-send-btn" id="cancelAccountDeletionConfirmButton">Cancelar eliminación</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    const close = () => { modal.remove(); _popGenericModal(close); syncBodyScrollLock(); };
    const feedback = modal.querySelector('#cancelAccountDeletionFeedback');
    modal.querySelector('.support-modal-close')?.addEventListener('click', close);
    modal.querySelector('#cancelAccountDeletionDismissButton')?.addEventListener('click', close);
    modal.querySelector('#cancelAccountDeletionConfirmButton')?.addEventListener('click', async () => {
        try {
            const fn = getPublicFirebaseFunctions();
            if (!fn) throw new Error('Servicio no disponible.');
            await fn.httpsCallable('cancelAccountDeletion')({});
            if (activeCustomerProfile) {
                setActiveCustomerProfile({ ...activeCustomerProfile, pendingDeletion: false, deletionScheduledAt: null });
            }
            close();
        } catch (error) {
            if (feedback) {
                feedback.textContent = error?.message || 'No se pudo cancelar la eliminación.';
                feedback.className = 'support-feedback support-feedback--error';
            }
        }
    });
    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) close();
    });
    syncBodyScrollLock();
    _pushGenericModal(close);
}

function openCustomerDeleteAccountModal() {
    closeCustomerDeleteAccountModal();

    const profile = activeCustomerProfile;
    if (!profile) {
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'customerDeleteAccountModal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Eliminar cuenta">
            <button type="button" class="support-modal-close" aria-label="Cerrar eliminacion de cuenta">&times;</button>
            <p class="support-modal-kicker">Eliminar cuenta</p>
            <h3 class="support-modal-title">Antes de eliminar tu cuenta</h3>
            <p class="support-modal-text">Cuéntanos por qué deseas eliminarla. Esta información llegará al centro de mensajes del admin.</p>
            <div class="customer-profile-summary">
                <strong>${escapeHtml(profile.customerName)}</strong>
                <span>WhatsApp: ${escapeHtml(profile.customerPhone)}</span>
                <p>${escapeHtml(profile.address || 'Sin direccion principal registrada')}</p>
            </div>
            <label class="support-field">
                <span>Motivo de eliminacion</span>
                <textarea id="customerDeleteReason" rows="5" placeholder="Cuéntanos por qué deseas eliminar tu cuenta"></textarea>
            </label>
            <p class="support-feedback" id="customerDeleteFeedback"></p>
            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="customerDeleteCancelButton">Cancelar</button>
                <button type="button" class="support-danger-btn" id="customerDeleteConfirmButton">Eliminar cuenta</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    customerDeleteAccountUI = {
        modal,
        close: modal.querySelector('.support-modal-close'),
        cancel: modal.querySelector('#customerDeleteCancelButton'),
        confirm: modal.querySelector('#customerDeleteConfirmButton'),
        reason: modal.querySelector('#customerDeleteReason'),
        feedback: modal.querySelector('#customerDeleteFeedback')
    };

    customerDeleteAccountUI.close?.addEventListener('click', closeCustomerDeleteAccountModal);
    customerDeleteAccountUI.cancel?.addEventListener('click', closeCustomerDeleteAccountModal);
    customerDeleteAccountUI.confirm?.addEventListener('click', submitCustomerDeleteAccountRequest);

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeCustomerDeleteAccountModal();
        }
    });

    syncBodyScrollLock();
    customerDeleteAccountUI.reason?.focus();
    _pushGenericModal(closeCustomerDeleteAccountModal);
}

function activateCustomerProfileTab(tabKey = 'info') {
    if (!customerAuthUI?.tabButtons?.length || !customerAuthUI?.tabPanels?.length) {
        return;
    }

    customerAuthUI.activeTab = tabKey;
    customerAuthUI.tabButtons.forEach((button) => {
        const isActive = button.dataset.profileTab === tabKey;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    customerAuthUI.tabPanels.forEach((panel) => {
        panel.hidden = panel.dataset.profilePanel !== tabKey;
    });
}

function openCustomerConsentDocument() {
    closeCustomerConsentDocument();

    const modal = document.createElement('div');
    modal.id = 'customerConsentDocumentModal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass support-consent-modal-card" role="dialog" aria-modal="true" aria-label="Autorizacion de tratamiento de datos">
            <button type="button" class="support-modal-close" aria-label="Cerrar autorizacion">&times;</button>
            <p class="support-modal-kicker">Autorizacion de datos</p>
            <h3 class="support-modal-title">Lee este documento antes de continuar</h3>
            <p class="support-modal-text">Para crear tu perfil debes conocer y autorizar expresamente el tratamiento de tus datos personales por parte de ${escapeHtml(_getRestaurantName())}.</p>
            <div class="support-consent-document-frame-wrap">
                <iframe src="${CUSTOMER_CONSENT_POLICY_URL}" title="Politica de tratamiento de datos personales" class="support-consent-document-frame"></iframe>
            </div>
            <p class="support-field-hint">Si prefieres abrirlo aparte, <a href="${CUSTOMER_CONSENT_POLICY_URL}" target="_blank" rel="noopener noreferrer">puedes verlo en una pestaña nueva</a>.</p>
            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="customerConsentCloseButton">Cerrar</button>
                <button type="button" class="support-send-btn" id="customerConsentAcceptButton">He leido y autorizo</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    document.body.classList.add('has-consent-doc-open');

    customerConsentDocumentUI = {
        modal,
        close: modal.querySelector('.support-modal-close'),
        closeButton: modal.querySelector('#customerConsentCloseButton'),
        acceptButton: modal.querySelector('#customerConsentAcceptButton')
    };

    customerConsentDocumentUI.close?.addEventListener('click', closeCustomerConsentDocument);
    customerConsentDocumentUI.closeButton?.addEventListener('click', closeCustomerConsentDocument);
    customerConsentDocumentUI.acceptButton?.addEventListener('click', () => {
        applyCustomerConsentState(true);
        closeCustomerConsentDocument();
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeCustomerConsentDocument();
        }
    });

    syncBodyScrollLock();
    _pushGenericModal(closeCustomerConsentDocument);
}

async function requestPublicNotificationPermission() {
    const installHint = document.getElementById('installShortcutHint');
    if (typeof Notification === 'undefined') {
        if (installHint) {
            installHint.hidden = false;
            installHint.textContent = 'Tu navegador no permite activar notificaciones desde este dispositivo.';
        }
        return 'unsupported';
    }

    if (Notification.permission === 'granted') {
        if (installHint) {
            installHint.hidden = false;
            installHint.textContent = `Notificaciones activadas para novedades y promociones de ${_getRestaurantName()}.`;
        }
        return 'granted';
    }

    if (Notification.permission === 'denied') {
        if (installHint) {
            installHint.hidden = false;
            installHint.textContent = 'Las notificaciones estan bloqueadas. Si luego quieres activarlas, puedes hacerlo desde la configuracion del navegador.';
        }
        return 'denied';
    }

    try {
        const permission = await Notification.requestPermission();
        if (installHint) {
            installHint.hidden = false;
            installHint.textContent = permission === 'granted'
                ? `Notificaciones activadas para novedades y promociones de ${_getRestaurantName()}.`
                : 'Puedes seguir usando la app sin notificaciones. Si cambias de opinion, podras activarlas mas adelante.';
        }
        return permission;
    } catch (error) {
        if (installHint) {
            installHint.hidden = false;
            installHint.textContent = 'No pudimos solicitar permisos de notificacion en este momento.';
        }
        return 'error';
    }
}

// submitPasswordResetRequest (Cloud Function) exige un OTP verificado y reciente antes de crear
// el mensaje para el admin -- firestore.rules ya no permite que el navegador cree directo un
// mensaje de tipo 'password_reset_request'. Antes cualquiera podia pedir el reinicio de la
// cuenta de otra persona sin demostrar ser su dueno (y el nombre real que veia el admin, sacado
// de checkPhoneRegistered sin autenticacion, hacia la solicitud falsa creible).
let customerResetRequestUI = null;

function closePasswordResetRequestModal() {
    if (!customerResetRequestUI) return;
    customerResetRequestUI.modal.remove();
    customerResetRequestUI = null;
    _popGenericModal(closePasswordResetRequestModal);
    syncBodyScrollLock();
}

function openPasswordResetRequestModal(phoneDigits, onSuccess) {
    closePasswordResetRequestModal();

    const modal = document.createElement('div');
    modal.id = 'customerResetRequestModal';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Verificar número">
            <button type="button" class="support-modal-close" aria-label="Cerrar">&times;</button>
            <p class="support-modal-kicker">Verificación</p>
            <h3 class="support-modal-title">Confirma que el número es tuyo</h3>
            <p class="support-modal-text">Te enviamos un código por WhatsApp para avisarle al restaurante que de verdad quieres reiniciar esta cuenta.</p>
            <label class="support-field">
                <span>Código de 6 dígitos</span>
                <input type="text" id="resetRequestOtpInput" inputmode="numeric" maxlength="6" placeholder="000000">
            </label>
            <p class="support-feedback" id="resetRequestFeedback"></p>
            <div class="support-actions split">
                <button type="button" class="support-secondary-btn" id="resetRequestOtpResend">¿No llegó? Reenviar código</button>
                <button type="button" class="support-send-btn" id="resetRequestOtpVerify">Verificar y enviar</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    customerResetRequestUI = {
        modal,
        close: modal.querySelector('.support-modal-close'),
        feedback: modal.querySelector('#resetRequestFeedback'),
        otpInput: modal.querySelector('#resetRequestOtpInput'),
        verifyBtn: modal.querySelector('#resetRequestOtpVerify'),
        resendBtn: modal.querySelector('#resetRequestOtpResend')
    };

    customerResetRequestUI.close.addEventListener('click', closePasswordResetRequestModal);
    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) closePasswordResetRequestModal();
    });

    customerResetRequestUI.verifyBtn.addEventListener('click', async () => {
        const { feedback, otpInput, verifyBtn } = customerResetRequestUI;
        const code = String(otpInput?.value || '').replace(/\D/g, '');
        if (code.length !== 6) {
            feedback.textContent = 'El código debe tener 6 dígitos.';
            feedback.className = 'support-feedback support-feedback--error';
            return;
        }
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verificando…';
        try {
            await callVerifyWhatsAppOtp(phoneDigits, code);
            const fn = getPublicFirebaseFunctions();
            if (!fn) throw new Error('Servicio no disponible.');
            await fn.httpsCallable('submitPasswordResetRequest')({ phone: phoneDigits });
            closePasswordResetRequestModal();
            if (typeof onSuccess === 'function') onSuccess();
        } catch (err) {
            feedback.textContent = err?.message || 'Código incorrecto. Intenta de nuevo.';
            feedback.className = 'support-feedback support-feedback--error';
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verificar y enviar';
            otpInput?.select();
        }
    });

    customerResetRequestUI.resendBtn.addEventListener('click', async () => {
        const { feedback, resendBtn } = customerResetRequestUI;
        resendBtn.disabled = true;
        resendBtn.textContent = 'Reenviando…';
        try {
            await callSendWhatsAppOtp(phoneDigits);
            feedback.textContent = 'Código reenviado. Revisa tu WhatsApp.';
            feedback.className = 'support-feedback';
        } catch (err) {
            feedback.textContent = err?.message || 'No se pudo reenviar. Intenta de nuevo.';
            feedback.className = 'support-feedback support-feedback--error';
        }
        resendBtn.disabled = false;
        resendBtn.textContent = '¿No llegó? Reenviar código';
    });

    syncBodyScrollLock();
    customerResetRequestUI.otpInput?.focus();
    // Mismo caso que en openCustomerPasswordResetModal: si el envio automatico falla hay que
    // mostrarlo ya, no dejar que el cliente espere un codigo que nunca salio.
    callSendWhatsAppOtp(phoneDigits).catch((err) => {
        if (customerResetRequestUI?.feedback) {
            customerResetRequestUI.feedback.textContent = err?.message || 'No se pudo enviar el código. Pulsa "Reenviar código".';
            customerResetRequestUI.feedback.className = 'support-feedback support-feedback--error';
        }
    });
    _pushGenericModal(closePasswordResetRequestModal);
}

// Evita solicitudes duplicadas al admin por doble toque en "Olvidé contraseña".
let _passwordResetRequestBusy = false;

async function requestCustomerPasswordReset() {
    if (!customerAuthUI?.feedback && !customerRegisterUI?.feedback) {
        return;
    }

    const feedbackTarget = customerAuthUI?.feedback || customerRegisterUI?.feedback;
    const phoneInput = customerAuthUI?.lookupPhone || customerRegisterUI?.registerPhone || customerAuthUI?.registerPhone;
    const phoneValue = String(phoneInput?.value || '').trim();
    const phoneDigits = normalizePhoneDigits(phoneValue);
    feedbackTarget.textContent = '';
    phoneInput?.closest('.support-field')?.classList.remove('support-field--error');
    if (_passwordResetRequestBusy) return;

    if (!isValidColombianMobile(phoneDigits)) {
        feedbackTarget.textContent = 'Escribe tu número de WhatsApp para solicitar el reinicio.';
        // El mensaje se pinta en #customerAuthFeedback, arriba de la sección de Google y lejos
        // del botón — solo con eso el cliente no entiende que debe llenar el teléfono y volver
        // a tocar "Olvidé contraseña". Llevarlo directo al input: scroll + foco + borde rojo.
        if (phoneInput) {
            phoneInput.closest('.support-field')?.classList.add('support-field--error');
            phoneInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            phoneInput.focus({ preventScroll: true }); // preventScroll: no pelear con el scroll suave
        }
        return;
    }

    _passwordResetRequestBusy = true;
    try {
        const profile = await fetchClientProfileForRecovery(phoneValue);
        if (profile && !profile.hasPassword) {
            openCustomerPasswordResetModal(profile);
            feedbackTarget.textContent = 'Tu contraseña ya fue reiniciada. Crea una nueva para continuar.';
            return;
        }

        if (OTP_DELIVERY_ENABLED) {
            openPasswordResetRequestModal(phoneDigits, () => {
                feedbackTarget.textContent = 'Tu solicitud fue enviada al restaurante. En breve te contactaremos por WhatsApp para reiniciar tu contraseña.';
            });
        } else {
            // Sin OTP no tiene sentido pedirle un codigo que nunca va a llegar -- la solicitud se
            // manda directo al admin (panel Mensajes), que verifica al cliente a mano por WhatsApp
            // antes de resetear (ver submitPasswordResetRequest en functions/index.js).
            const fn = getPublicFirebaseFunctions();
            if (!fn) throw new Error('Servicio no disponible.');
            await fn.httpsCallable('submitPasswordResetRequest')({ phone: phoneDigits });
            feedbackTarget.textContent = 'Tu solicitud fue enviada. En breve te contactaremos por WhatsApp para reiniciar tu contraseña.';
        }
    } catch (error) {
        feedbackTarget.textContent = error.message || 'No se pudo enviar la solicitud.';
    } finally {
        _passwordResetRequestBusy = false;
    }
}

async function submitCustomerLookup() {
    if (!customerAuthUI?.lookupPhone || !customerAuthUI?.lookupPin) {
        return;
    }

    // Feedback DEDICADO del login por teléfono (junto al botón "Entrar"). El
    // #customerAuthFeedback compartido queda arriba, junto a la sección de Google, lejos
    // de este formulario. Fallback al compartido por si el elemento nuevo no está.
    const feedback   = customerAuthUI.lookupFeedback || customerAuthUI.feedback;
    if (!feedback) return;
    const btn        = customerAuthUI.lookupButton;
    const phoneField = customerAuthUI.lookupPhone;
    const pinField   = customerAuthUI.lookupPin;

    const phoneValue = String(phoneField.value || '').trim();
    const pinValue   = String(pinField.value || '').trim();

    // Limpiar estado previo
    feedback.textContent = '';
    feedback.className = 'support-feedback';
    phoneField.closest('.support-field')?.classList.remove('support-field--error');
    pinField.closest('.support-field')?.classList.remove('support-field--error');

    // Helper de error (definido antes de usarlo)
    const _showError = (msg, field) => {
        feedback.textContent = msg;
        feedback.className = 'support-feedback support-feedback--error';
        void feedback.offsetWidth; // forzar reflow para reiniciar la animación
        feedback.classList.add('support-feedback--shake');
        feedback.addEventListener('animationend', () => feedback.classList.remove('support-feedback--shake'), { once: true });
        if (field) field.closest('.support-field')?.classList.add('support-field--error');
        feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (btn) { btn.disabled = false; btn.textContent = 'Entrar'; }
    };

    // Validación local inmediata (evita round-trip al servidor)
    const phoneDigits = normalizePhoneDigits(phoneValue);
    if (!isValidColombianMobile(phoneDigits)) {
        _showError('Escribe un número de celular colombiano válido (10 dígitos, empieza en 3).', phoneField);
        return;
    }
    if (!pinValue) {
        _showError('Escribe tu contraseña de 6 dígitos.', pinField);
        return;
    }

    // Estado de carga — botón bloqueado mientras consulta Firebase
    if (btn) { btn.disabled = true; btn.textContent = 'Verificando…'; }

    try {
        const profile = await fetchClientProfileByPhone(phoneValue, pinValue);
        if (!profile) {
            _showError('No encontramos una cuenta con ese número. Si no tienes cuenta, pulsa Registrarse.', phoneField);
            return;
        }
        setActiveCustomerProfile(profile);
        closeCustomerAuthModal();
        if (profile.mustChangePassword) {
            // Entro con la contrasena provisional del admin -- sesion ya activa (acceso
            // automatico), pero no puede seguir usando la cuenta sin crear una clave real
            // primero (obligatorio: el modal no se puede cerrar hasta guardar una nueva).
            openCustomerPasswordResetModal(profile, { mandatory: true });
            return;
        }
        if (profile.pendingDeletion) {
            openCancelAccountDeletionModal(profile.deletionScheduledAt);
        }
    } catch (error) {
        if (error?.code === 'PASSWORD_RESET_REQUIRED') {
            if (btn) { btn.disabled = false; btn.textContent = 'Entrar'; }
            openCustomerPasswordResetModal(error.profile || { customerPhone: phoneValue });
            feedback.textContent = error.message || 'Debes crear una nueva contraseña para continuar.';
            feedback.className = 'support-feedback support-feedback--error';
            return;
        }
        const errMsg = String(error.message || '');
        const isWrongPin = errMsg.toLowerCase().includes('contrase');
        const isPermission = errMsg.toLowerCase().includes('permission') || error?.code === 'permission-denied';
        const displayMsg = isPermission
            ? 'No se pudo verificar tu cuenta. Intentalo de nuevo.'
            : (errMsg || 'No se pudo abrir el perfil. Intentalo de nuevo.');
        _showError(displayMsg, isWrongPin ? pinField : phoneField);
    }
}

async function submitCustomerProfileForm() {
    const formUI = getCustomerProfileFormUI();
    if (!formUI?.feedback) {
        return;
    }
    const wasEditMode = Boolean(formUI.isEditMode);

    if (!formUI.consent?.checked && !formUI.hasPreviousConsent) {
        formUI.feedback.textContent = 'Marca la casilla de autorización de datos para continuar.';
        formUI.consent?.focus();
        return;
    }

    const nameValue = String(formUI.name?.value || activeCustomerProfile?.customerName || '').trim();
    const savedAddressesValue = getCustomerSavedAddressesFromEditor();
    const primaryAddressEntry = getCustomerPrimarySavedAddressFromEditor();
    const addressValue = String(primaryAddressEntry?.address || activeCustomerProfile?.address || '').trim();
    const phoneValue = String(formUI.registerPhone?.value || activeCustomerProfile?.customerPhone || '').trim();
    const pinValue = String(formUI.registerPin?.value || '').trim();
    const confirmPinValue = String(formUI.confirmPin?.value || '').trim();
    const acceptedDataPolicy = Boolean(formUI.consent?.checked);
    // Casilla independiente y opcional -- ya no se deriva de acceptedDataPolicy (antes ambas
    // viajaban juntas, obligando a aceptar publicidad para poder simplemente guardar el perfil).
    const acceptedMarketing = Boolean(formUI.marketingConsent?.checked);
    // Cumpleaños: solo cuenta si eligió día Y mes ('' = sin cumpleaños; si el formulario no lo trae, no se toca).
    const fechaCumple = formUI.birthDay && formUI.birthMonth
        ? (formUI.birthDay.value && formUI.birthMonth.value ? `${formUI.birthMonth.value}-${formUI.birthDay.value}` : '')
        : undefined;

    formUI.feedback.textContent = '';

    try {
        const profile = await saveCustomerProfile({
            customerName: nameValue,
            customerPhone: phoneValue,
            address: addressValue,
            savedAddresses: savedAddressesValue,
            pin: pinValue,
            confirmPin: confirmPinValue,
            acceptedDataPolicy,
            acceptedMarketing,
            fechaCumple
        });

        setActiveCustomerProfile(profile);
        closeCustomerRegisterModal();
        if (wasEditMode) {
            openCustomerAuthModal();
        } else {
            closeCustomerAuthModal();
        }
    } catch (error) {
        // Cuenta nueva sin OTP disponible (ver OTP_DELIVERY_ENABLED) y todavia sin autorizar por
        // el admin -- en vez de mostrar el error crudo, se manda la solicitud para que el admin
        // la vea en Mensajes (mismo patron que el reinicio de contraseña) y confirme al cliente
        // por WhatsApp antes de aprobarlo.
        if (!wasEditMode && error?.code === 'ACCOUNT_NOT_AUTHORIZED') {
            try {
                const fn = getPublicFirebaseFunctions();
                if (!fn) throw new Error('Servicio no disponible.');
                await fn.httpsCallable('submitNewAccountRequest')({
                    phone: normalizePhoneDigits(phoneValue),
                    customerName: nameValue
                });
                formUI.feedback.textContent = 'Recibimos tus datos. Te contactaremos por WhatsApp para confirmar y activar tu cuenta.';
            } catch (reqError) {
                formUI.feedback.textContent = reqError.message || 'No se pudo enviar tu solicitud. Intenta de nuevo.';
            }
            return;
        }
        formUI.feedback.textContent = error.message || 'No se pudo guardar el perfil.';
    }
}

function openCustomerAuthModal() {
    const screen  = document.getElementById('perfilScreen');
    const contentEl = document.getElementById('perfilContent');
    if (!screen || !contentEl) return;

    // Si la pantalla ya esta abierta (esta funcion tambien se usa para "refrescar" Cuenta tras
    // guardar el perfil, vincular Google, etc.), no hay que cerrarla y volver a abrirla — eso
    // dispara un history.back() (de _exitScreen, dentro de closeCustomerAuthModal) seguido
    // inmediatamente de un history.pushState() (de _enterScreen) en la misma pasada, y esos dos
    // cambios de historial en carrera podian desincronizar el boton atras (a veces hacia falta
    // presionarlo dos veces, o de plano saltaba fuera de la app). Si ya esta abierta, solo se
    // reconstruye el contenido en el lugar.
    const alreadyOpen = !screen.hidden;
    if (!alreadyOpen) {
        closeCustomerAuthModal();
    }

    const profile = activeCustomerProfile;
    const savedAddresses = getCustomerSavedAddresses(profile);
    const hasConsent = Boolean(profile?.privacyConsentAccepted) && Boolean(profile?.marketingConsentAccepted);
    const consentMarkup = `${escapeHtml(getCustomerConsentCopy())} <a href="${CUSTOMER_CONSENT_POLICY_URL}" target="_blank" rel="noopener noreferrer">Ver politica de tratamiento de datos personales</a>.`;

    const titleEl = document.getElementById('perfilScreenTitle');
    if (titleEl) titleEl.textContent = profile ? 'Cuenta' : 'Mi Perfil';

    if (!alreadyOpen) {
        _enterScreen('perfilScreen');
    }
    screen.hidden = false;
    screen.classList.add('is-open');

    const modal = contentEl;
    const _rawName  = String(profile?.customerName || '').trim();
    const _nameIsPhone = /^\d+$/.test(_rawName);
    const _name    = escapeHtml(_nameIsPhone || !_rawName ? 'Mi perfil' : _rawName);
    const _phone   = escapeHtml(profile?.customerPhone || '');
    const _avatarIcon = `<svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36" aria-hidden="true"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>`;
    const _chevron = `<svg class="cp-menu-chevron" viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>`;
    const _back    = `<button type="button" class="cp-panel-back" data-profile-tab="info" aria-label="Volver a Cuenta">
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Cuenta
    </button>`;

    modal.innerHTML = profile
        ? `
            <div class="cp-wrap" role="main" aria-label="Perfil de cuenta">

                <!-- Panel principal: menú de cuenta -->
                <div class="customer-profile-panel" data-profile-panel="info">
                    <!-- Hero -->
                    <div class="cp-hero liquid-glass">
                        <div class="cp-avatar">${_avatarIcon}</div>
                        <div class="cp-hero-info">
                            <span class="cp-hero-name">${_name}</span>
                            ${_phone ? `<span class="cp-hero-phone">${_phone}</span>` : ''}
                            ${LOYALTY_UI_VISIBLE ? `<span class="cp-hero-points">${Math.max(0, Number(profile?.puntosDisponibles) || 0).toLocaleString('es-CO')} puntos disponibles</span>` : ''}
                        </div>
                    </div>

                    <!-- Lista de opciones -->
                    <div class="cp-menu-card liquid-glass">
                        <button type="button" class="cp-menu-item" data-profile-tab="pedidos">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5 14H7v-2h6v2zm3-4H7v-2h9v2zm0-4H7V6h9v2z"/></svg>
                            </span>
                            <span class="cp-menu-label">Mis pedidos</span>
                            ${_chevron}
                        </button>
                        <button type="button" class="cp-menu-item" id="customerEditProfileButtonAlt">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                            </span>
                            <span class="cp-menu-label">Editar perfil</span>
                            ${_chevron}
                        </button>
                        <button type="button" class="cp-menu-item" id="customerReviewAddressesButton">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                            </span>
                            <span class="cp-menu-label">Mis direcciones</span>
                            ${_chevron}
                        </button>
                        <button type="button" class="cp-menu-item" data-profile-tab="mensajes">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
                            </span>
                            <span class="cp-menu-label">Mensajes</span>
                            ${_chevron}
                        </button>
                        <button type="button" class="cp-menu-item" id="customerReviewConsentButton">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
                            </span>
                            <span class="cp-menu-label">Tratamiento de datos${!hasConsent ? ' <span style="color:#F2C500;font-size:0.72rem;font-weight:700;">● Pendiente</span>' : ''}</span>
                            ${_chevron}
                        </button>
                        <button type="button" class="cp-menu-item" id="customerGoogleLinkButton">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.47c-.28 1.5-1.13 2.78-2.4 3.63v3.02h3.88c2.27-2.09 3.57-5.17 3.57-8.84z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 010-4.54V6.62H1.27a12 12 0 000 10.76l4-3.11z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.11C6.22 6.88 8.87 4.77 12 4.77z"/></svg>
                            </span>
                            <span class="cp-menu-label">${profile?.googleEmail ? `Google vinculado <span style="opacity:.7;font-weight:400;">(${escapeHtml(profile.googleEmail)})</span>` : 'Vincular con Google'}</span>
                            ${_chevron}
                        </button>
                    </div>

                    <!-- Cerrar sesión -->
                    <div class="cp-menu-card liquid-glass">
                        <button type="button" class="cp-menu-item cp-menu-item--danger" id="customerLogoutButton">
                            <span class="cp-menu-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                            </span>
                            <span class="cp-menu-label">Cerrar sesión</span>
                        </button>
                    </div>

                    <button type="button" class="cp-delete-link" id="customerDeleteAccountButton">Eliminar cuenta</button>
                    <p class="support-feedback" id="customerAuthFeedback"></p>
                </div>

                <!-- Panel: Mis pedidos -->
                <div class="customer-profile-panel" data-profile-panel="pedidos" hidden>
                    ${_back}
                    <div class="customer-profile-section-title">
                        <strong>Pedido en curso</strong>
                        <span>Seguimiento en tiempo real segun los movimientos del admin.</span>
                    </div>
                    <div id="customerOrdersCurrent"></div>
                    <div class="customer-profile-section-title">
                        <strong>Historial de pedidos</strong>
                        <span>Aquí ves todos tus pedidos con el detalle principal.</span>
                    </div>
                    <div class="customer-order-history-list" id="customerOrdersHistory"></div>
                </div>

                <!-- Panel: Mensajes -->
                <div class="customer-profile-panel" data-profile-panel="mensajes" hidden>
                    ${_back}
                    <div class="customer-chat-panel">
                        <div class="customer-chat-header">
                            <div class="customer-chat-avatar">R</div>
                            <div class="customer-chat-header-info">
                                <div class="customer-chat-header-name">${escapeHtml(_getRestaurantName())}</div>
                                <div class="customer-chat-header-status">Respondemos por aquí y por WhatsApp</div>
                            </div>
                        </div>
                        <div class="customer-messages-thread" id="customerMessagesThread"></div>
                        <p class="customer-chat-feedback" id="customerMessageFeedback"></p>
                        <div class="customer-chat-reply-bar">
                            <textarea class="customer-chat-input" id="customerMessageInput" rows="1" placeholder="Escribe un mensaje…" maxlength="500"></textarea>
                            <button type="button" class="customer-chat-send-btn" id="customerSendMessageButton" title="Enviar">➤</button>
                        </div>
                    </div>
                </div>

            </div>
        `
        : `
            <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Iniciar sesión o registrarte">
                <p class="support-modal-kicker">Mi cuenta</p>
                ${pendingGoogleIdentity ? `
                <h3 class="support-modal-title">¡Listo${pendingGoogleIdentity.googleName ? `, ${escapeHtml(pendingGoogleIdentity.googleName.split(' ')[0])}` : ''}!</h3>
                <p class="support-modal-text">Ya puedes navegar y armar tu pedido. Te pediremos tu número de WhatsApp solo al confirmarlo, para avisarte cuando salga.</p>
                <p class="support-feedback" id="customerAuthFeedback" role="alert" aria-live="polite"></p>
                <div class="support-actions stack">
                    <button type="button" class="support-secondary-btn" id="customerShowPhoneLoginButton" style="opacity:.75;">¿Prefieres tu número de WhatsApp?</button>
                    <button type="button" class="support-secondary-btn" id="customerCancelPendingGoogleButton" style="opacity:.6;">No era yo / usar otra cuenta</button>
                </div>
                ` : `
                <h3 class="support-modal-title">Entra en un toque</h3>
                <p class="support-modal-text">Continúa con tu cuenta de Google, sin llenar formularios. Tu número de WhatsApp solo se pide una vez, al confirmar tu primer pedido.</p>
                <p class="support-feedback" id="customerAuthFeedback" role="alert" aria-live="polite"></p>
                <div class="support-actions stack">
                    <button type="button" class="support-send-btn" id="customerGoogleLoginButton" style="display:flex;align-items:center;justify-content:center;gap:0.5rem;">
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.47c-.28 1.5-1.13 2.78-2.4 3.63v3.02h3.88c2.27-2.09 3.57-5.17 3.57-8.84z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 010-4.54V6.62H1.27a12 12 0 000 10.76l4-3.11z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.11C6.22 6.88 8.87 4.77 12 4.77z"/></svg>
                        Continuar con Google
                    </button>
                    <button type="button" class="support-secondary-btn" id="customerShowPhoneLoginButton" style="opacity:.75;">¿Prefieres tu número de WhatsApp?</button>
                </div>
                `}
                <div id="customerPhoneLoginPanel" hidden>
                    <label class="support-field">
                        <span>Ingresar con WhatsApp</span>
                        <input type="tel" id="customerLookupPhone" placeholder="Escribe tu número de WhatsApp">
                    </label>
                    <label class="support-field">
                        <span>Contraseña de 6 dígitos</span>
                        <input type="password" id="customerLookupPin" inputmode="numeric" maxlength="6" placeholder="Escribe tu contraseña">
                    </label>
                    <!-- Feedback DEDICADO del login por teléfono, junto al botón "Entrar". El
                         #customerAuthFeedback de arriba es compartido con los flujos de Google
                         (login/vincular/desvincular) y queda lejos de este formulario. -->
                    <p class="support-feedback" id="customerLookupFeedback" role="alert" aria-live="polite"></p>
                    <div class="support-actions stack">
                        <button type="button" class="support-send-btn" id="customerLookupButton">Entrar</button>
                        <div class="support-actions split">
                            <button type="button" class="support-secondary-btn" id="customerForgotPasswordButton">Olvidé contraseña</button>
                            <button type="button" class="support-secondary-btn" id="customerRegisterToggle">Registrarse</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

    customerAuthUI = {
        modal: screen,
        close: null,
        feedback: modal.querySelector('#customerAuthFeedback'),
        lookupFeedback: modal.querySelector('#customerLookupFeedback'),
        lookupPhone: modal.querySelector('#customerLookupPhone'),
        lookupPin: modal.querySelector('#customerLookupPin'),
        lookupButton: modal.querySelector('#customerLookupButton'),
        forgotPasswordButton: modal.querySelector('#customerForgotPasswordButton'),
        registerToggle: modal.querySelector('#customerRegisterToggle'),
        reviewConsentButton: modal.querySelector('#customerReviewConsentButton'),
        editProfileButton: modal.querySelector('#customerEditProfileButton'),
        editProfileButtonAlt: modal.querySelector('#customerEditProfileButtonAlt'),
        reviewAddressesButton: modal.querySelector('#customerReviewAddressesButton'),
        deleteAccountButton: modal.querySelector('#customerDeleteAccountButton'),
        googleLoginButton: modal.querySelector('#customerGoogleLoginButton'),
        showPhoneLoginButton: modal.querySelector('#customerShowPhoneLoginButton'),
        phoneLoginPanel: modal.querySelector('#customerPhoneLoginPanel'),
        cancelPendingGoogleButton: modal.querySelector('#customerCancelPendingGoogleButton'),
        googleLinkButton: modal.querySelector('#customerGoogleLinkButton'),
        tabButtons: Array.from(modal.querySelectorAll('[data-profile-tab]')),
        tabPanels: Array.from(modal.querySelectorAll('[data-profile-panel]')),
        ordersCurrent: modal.querySelector('#customerOrdersCurrent'),
        ordersHistory: modal.querySelector('#customerOrdersHistory'),
        messagesThread: modal.querySelector('#customerMessagesThread'),
        messageInput: modal.querySelector('#customerMessageInput'),
        sendMessageButton: modal.querySelector('#customerSendMessageButton'),
        messageFeedback: modal.querySelector('#customerMessageFeedback'),
        logout: modal.querySelector('#customerLogoutButton'),
        hasPreviousConsent: hasConsent,
        consentViewed: hasConsent
    };

    // El botón de cierre es perfilCloseBtn en el cds-header, wired en el init
    customerAuthUI.lookupButton?.addEventListener('click', submitCustomerLookup);
    customerAuthUI.forgotPasswordButton?.addEventListener('click', requestCustomerPasswordReset);
    customerAuthUI.registerToggle?.addEventListener('click', () => openCustomerRegisterModal({ customerPhone: customerAuthUI.lookupPhone?.value || '' }));
    customerAuthUI.showPhoneLoginButton?.addEventListener('click', () => {
        const panel = customerAuthUI.phoneLoginPanel;
        const btn = customerAuthUI.showPhoneLoginButton;
        if (!panel) return;
        panel.hidden = !panel.hidden;
        if (btn) btn.style.display = panel.hidden ? '' : 'none';
    });
    customerAuthUI.cancelPendingGoogleButton?.addEventListener('click', () => {
        clearPendingGoogleIdentity();
        openCustomerAuthModal();
    });
    customerAuthUI.reviewConsentButton?.addEventListener('click', openCustomerConsentDocument);
    const openEditProfile = () => {
        const currentProfile = activeCustomerProfile ? { ...activeCustomerProfile } : {};
        openCustomerRegisterModal(currentProfile, {
            saveLabel: 'Guardar perfil',
            isEditMode: true
        });
    };
    // "Mis direcciones" abre el mismo formulario pero en modo liviano (solo direcciones) para no
    // obligar a pasar por nombre/telefono/PIN cuando lo unico que se quiere es agregar/editar una
    // direccion — ver _buildRegProfileStepHTML.
    const openAddressesOnlyEditor = () => {
        const currentProfile = activeCustomerProfile ? { ...activeCustomerProfile } : {};
        openCustomerRegisterModal(currentProfile, {
            saveLabel: 'Guardar direcciones',
            isEditMode: true,
            addressesOnly: true
        });
    };
    customerAuthUI.editProfileButton?.addEventListener('click', openEditProfile);
    customerAuthUI.editProfileButtonAlt?.addEventListener('click', openEditProfile);
    customerAuthUI.reviewAddressesButton?.addEventListener('click', openAddressesOnlyEditor);
    customerAuthUI.deleteAccountButton?.addEventListener('click', openCustomerDeleteAccountModal);
    customerAuthUI.sendMessageButton?.addEventListener('click', submitCustomerDirectMessage);
    customerAuthUI.ordersHistory?.addEventListener('click', (event) => {
        const card = event.target.closest('[data-order-id]');
        if (!card) return;
        const order = customerProfileOrdersState.find((o) => o.id === card.dataset.orderId);
        if (order) openOrderReceiptModal(order);
    });
    customerAuthUI.googleLoginButton?.addEventListener('click', async () => {
        const btn = customerAuthUI.googleLoginButton;
        const feedback = customerAuthUI.feedback;
        if (btn) { btn.disabled = true; }
        if (feedback) {
            feedback.textContent = '';
            feedback.className = 'support-feedback';
        }
        try {
            await loginWithGoogle();
        } catch (error) {
            console.error('[Google login] fallo signInWithPopup:', error);
            if (feedback) {
                feedback.textContent = `${error.code || ''} ${error.message || 'No se pudo iniciar sesión con Google.'}`.trim();
                feedback.className = 'support-feedback support-feedback--error';
            }
        } finally {
            if (btn) { btn.disabled = false; }
        }
    });
    customerAuthUI.googleLinkButton?.addEventListener('click', async () => {
        const btn = customerAuthUI.googleLinkButton;
        const feedback = customerAuthUI.feedback;
        if (activeCustomerProfile?.googleEmail) {
            if (!window.confirm(`¿Desvincular la cuenta de Google (${activeCustomerProfile.googleEmail})?`)) return;
            try {
                await unlinkGoogleAccount();
                openCustomerAuthModal();
            } catch (error) {
                if (feedback) {
                    feedback.textContent = error.message || 'No se pudo desvincular la cuenta de Google.';
                    feedback.className = 'support-feedback support-feedback--error';
                }
            }
            return;
        }
        if (btn) { btn.disabled = true; }
        try {
            await linkGoogleAccount();
        } catch (error) {
            if (feedback) {
                feedback.textContent = error.message || 'No se pudo vincular la cuenta de Google.';
                feedback.className = 'support-feedback support-feedback--error';
            }
        } finally {
            if (btn) { btn.disabled = false; }
        }
    });
    customerAuthUI.tabButtons?.forEach((button) => {
        button.addEventListener('click', () => activateCustomerProfileTab(button.dataset.profileTab || 'info'));
    });
    customerAuthUI.logout?.addEventListener('click', () => {
        clearActiveCustomerProfile();
        closeCustomerAuthModal();
    });
    bindCustomerPinField(customerAuthUI.lookupPin);
    attachPasswordToggle(customerAuthUI.lookupPin);

    // Enter en cualquiera de los dos campos dispara el login
    const _onLoginEnter = (e) => { if (e.key === 'Enter') { e.preventDefault(); submitCustomerLookup(); } };
    customerAuthUI.lookupPhone?.addEventListener('keydown', _onLoginEnter);
    customerAuthUI.lookupPin?.addEventListener('keydown', _onLoginEnter);

    // Pantalla completa — sin handler de clic-fuera

    syncBodyScrollLock();
    if (profile) {
        activateCustomerProfileTab('info');
        renderCustomerOrdersPanel();
        renderCustomerMessagesPanel();
    }
    // Foco inicial: campo de teléfono si no hay sesión, nada si ya hay perfil (evita teclado inesperado en mobile)
    if (!profile) {
        setTimeout(() => customerAuthUI?.lookupPhone?.focus(), 80);
    }
}

function syncBusinessHoursStatus() {
    const availability = getOrderingAvailability();
    const hoursText = document.getElementById('businessHoursText');
    const statusText = document.getElementById('businessHoursStatus');

    if (hoursText) {
        hoursText.textContent = availability.scheduleLabel;
    }

    if (statusText) {
        statusText.textContent = availability.statusLabel;
        statusText.classList.toggle('is-open', availability.isOpen);
        statusText.classList.toggle('is-closed', !availability.isOpen);
    }
}

function setOrderControlAvailability(control) {
    if (!control) {
        return;
    }
    if (control.dataset.locked) return;

    const availability = getOrderingAvailability();
    const openLabel = control.dataset.openLabel || control.textContent.trim();

    if (!control.dataset.openLabel) {
        control.dataset.openLabel = openLabel;
    }

    control.textContent = control.dataset.openLabel;
    control.classList.toggle('is-ordering-closed', !availability.isOpen);
    // Aceptamos pedidos las 24 horas: fuera de horario el botón sigue siendo clickeable,
    // solo se ofrece programar la entrega — el tooltip refleja eso en vez de sonar bloqueado.
    control.title = availability.isOpen ? '' : `${availability.statusLabel} Puedes programar tu pedido.`;

    if (control.tagName === 'BUTTON') {
        control.disabled = control.classList.contains('cart-checkout-btn') ? !shoppingCart.length : false;
        return;
    }

    if (!control.dataset.orderHref && control.getAttribute('href')) {
        control.dataset.orderHref = control.getAttribute('href');
    }

    control.setAttribute('href', control.dataset.orderHref || '#');
    control.setAttribute('aria-disabled', 'false');
    control.tabIndex = 0;
}

function syncOrderingAvailabilityUI() {
    syncBusinessHoursStatus();
    document.querySelectorAll('.mobile-order-btn, .category-order-btn, .category-hero-order-btn, .cart-checkout-btn, .promo-btn-order').forEach((control) => {
        setOrderControlAvailability(control);
    });
}

function getSelectedCategoryName() {
    const categories = ensurePinnedExplorerCategories(ensureForcedExplorerCategories(getExplorerCategories()));
    const selectedCategory = categories.find((item) => item.key === selectedCategoryKey);
    return selectedCategory?.name || 'NUESTROS PRODUCTOS';
}

const COMBO_EXTRA_PRICE = 7000;
const COMBO_MEAL_SMALL_DRINK_OPTIONS = ['Pepsi Zero', 'Colombia', 'Manzana'];
const COMBO_MEAL_LARGE_DRINK_OPTIONS = ['Pepsi Zero', 'Colombia', 'Manzana', 'Naranja', 'Uva', 'Toronja', 'Pepsi Original'];
// Día (Bogotá) del último carrito visto: si cambió, se sacan las líneas con descuento del día
// anterior (Código del día / cupones), ver checkAndPurgeStaleRecommendedCartItems.
const RECOMMENDED_DAY_SERIAL_KEY = 'roalburger-recommended-day-serial';
const COMBOS_CON_PAPAS_IMAGE_PRICES = {
    './combosconpapasybebidas/comboburgernormal.png': { 1: 21000, 2: 38000, 3: 57000, 4: 73000 },
    './combosconpapasybebidas/comboburgerpapuda.png': { 1: 27000, 2: 48000, 3: 70000, 4: 91000 },
    './combosconpapasybebidas/comboburgersuper.png': { 1: 26000, 2: 46000, 3: 68000, 4: 87000 },
    './combosconpapasybebidas/comboperronormal.png': { 1: 17000, 2: 25000, 3: 38000, 4: 49000 }
};

const _supportsWebP = (() => {
    try {
        const c = document.createElement('canvas');
        return c.toDataURL('image/webp').startsWith('data:image/webp');
    } catch { return false; }
})();

function normalizeImageAssetPath(value) {
    const normalized = String(value || '').trim().replace(/\\/g, '/');
    if (!normalized) return '';

    // URLs externas, data URIs y blobs — no tocar
    if (/^(https?:)?\/\//i.test(normalized) || normalized.startsWith('data:') || normalized.startsWith('blob:')) {
        return normalized;
    }

    let local;
    if (normalized.startsWith('/'))  local = normalized;
    else if (normalized.startsWith('./')) local = normalized;
    else local = `./${normalized.replace(/^\.?\//, '')}`;

    // Si el browser soporta WebP, servir la versión .webp de imágenes locales
    if (_supportsWebP && /\.(png|jpg|jpeg)$/i.test(local)) {
        return local.replace(/\.(png|jpg|jpeg)$/i, '.webp');
    }
    return local;
}

function buildParentRelativeImagePath(value) {
    const normalized = String(value || '').trim().replace(/\\/g, '/');
    if (!normalized || /^(https?:)?\/\//i.test(normalized) || normalized.startsWith('data:') || normalized.startsWith('blob:')) {
        return '';
    }

    if (normalized.startsWith('../')) {
        return `../${normalized}`;
    }

    if (normalized.startsWith('./')) {
        return `../${normalized.slice(2)}`;
    }

    if (normalized.startsWith('/')) {
        return `..${normalized}`;
    }

    return `../${normalized}`;
}

const _IMG_FINAL_FALLBACK = '/isotipo.png';

function applyImageFallback(imageElement) {
    if (!(imageElement instanceof HTMLImageElement)) return;
    if (imageElement.dataset.roalFallbackApplied === '2') return;

    const currentSource = imageElement.getAttribute('src') || '';

    if (imageElement.dataset.roalFallbackApplied !== '1') {
        const fallbackSource = buildParentRelativeImagePath(currentSource);
        if (fallbackSource && fallbackSource !== currentSource) {
            imageElement.dataset.roalFallbackApplied = '1';
            imageElement.src = fallbackSource;
            return;
        }
    }

    // Fallback final: isotipo de la marca
    if (currentSource !== _IMG_FINAL_FALLBACK) {
        imageElement.dataset.roalFallbackApplied = '2';
        imageElement.src = _IMG_FINAL_FALLBACK;
    }
}

function installImageFallbackHandler() {
    if (window.__roalBurgerImageFallbackInstalled) {
        return;
    }

    window.__roalBurgerImageFallbackInstalled = true;

    document.addEventListener('error', (event) => {
        applyImageFallback(event.target);
    }, true);

    document.querySelectorAll('img').forEach((imageElement) => {
        if (imageElement.complete && imageElement.naturalWidth === 0) {
            applyImageFallback(imageElement);
        }
    });
}

installImageFallbackHandler();

let deferredInstallPrompt = null;

function getOfficialMenuUrl() {
    return document.querySelector('link[rel="canonical"]')?.href || window.location.href;
}

function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
}

// true cuando la página corre como app instalada (PWA en pantalla de inicio: el manifest usa
// display:standalone) y no en una pestaña del navegador. Ahí ofrecer "Descargar app" no tiene sentido.
function isRunningAsInstalledApp() {
    try {
        if (window.matchMedia) {
            const modes = ['standalone', 'fullscreen', 'minimal-ui'];
            if (modes.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)) return true;
        }
    } catch (_) { /* matchMedia no disponible */ }
    if (window.navigator.standalone === true) return true; // iOS: agregada a pantalla de inicio
    return String(document.referrer || '').startsWith('android-app://'); // Android (TWA)
}

function isIOSDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function updateShortcutInstallUI() {
    const button = document.getElementById('installShortcutButton');
    const text = document.getElementById('installShortcutButtonText');
    const hint = document.getElementById('installShortcutHint');
    if (!button || !text || !hint) {
        return;
    }

    hint.hidden = true;

    if (deferredInstallPrompt) {
        text.textContent = 'Instalar acceso directo';
        return;
    }

    if (isMobileDevice()) {
        text.textContent = 'Guardar en tu movil';
        return;
    }

    text.textContent = 'Descargar acceso directo';
}

function downloadDesktopShortcut() {
    const url = getOfficialMenuUrl();
    const iconUrl = new URL('/isotipo.png', url).href;
    const shortcutContent = `[InternetShortcut]\r\nURL=${url}\r\nIconFile=${iconUrl}\r\nIconIndex=0\r\n`;
    const blob = new Blob([shortcutContent], { type: 'application/internet-shortcut' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${_getRestaurantName()}.url`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
}

function showPwaInstallSheet() {
    const overlay = document.getElementById('pwaInstallOverlay');
    const steps = document.getElementById('pwaInstallSteps');
    const closeBtn = document.getElementById('pwaInstallCloseBtn');
    if (!overlay || !steps) return;

    const ios = isIOSDevice();

    const iosShareSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><path d="M16 5l-1.42 1.42-1.59-1.59V16h-1.98V4.83L9.42 6.42 8 5l4-4 4 4zm4 5v11c0 1.1-.9 2-2 2H6c-1.11 0-2-.9-2-2V10c0-1.11.89-2 2-2h3v2H6v11h12V10h-3V8h3c1.1 0 2 .89 2 2z"/></svg>`;
    const androidMenuSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>`;
    const addHomeSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`;

    steps.innerHTML = ios
        ? `<li class="pwa-install-step">
                <div class="pwa-install-step-num">1</div>
                <div class="pwa-install-step-icon">${iosShareSvg}</div>
                <p class="pwa-install-step-text"><strong>Toca el botón Compartir</strong>En la barra inferior de Safari</p>
           </li>
           <li class="pwa-install-step">
                <div class="pwa-install-step-num">2</div>
                <div class="pwa-install-step-icon">${addHomeSvg}</div>
                <p class="pwa-install-step-text"><strong>Toca "Agregar a pantalla de inicio"</strong>Desplaza el menú hasta encontrarlo</p>
           </li>`
        : `<li class="pwa-install-step">
                <div class="pwa-install-step-num">1</div>
                <div class="pwa-install-step-icon">${androidMenuSvg}</div>
                <p class="pwa-install-step-text"><strong>Abre el menú del navegador</strong>Toca los 3 puntos en la esquina</p>
           </li>
           <li class="pwa-install-step">
                <div class="pwa-install-step-num">2</div>
                <div class="pwa-install-step-icon">${addHomeSvg}</div>
                <p class="pwa-install-step-text"><strong>Toca "Agregar a pantalla de inicio"</strong>o "Instalar aplicación"</p>
           </li>`;

    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));

    function closePwaSheet() {
        overlay.classList.remove('is-open');
        overlay.addEventListener('transitionend', () => { overlay.hidden = true; }, { once: true });
        overlay.removeEventListener('click', onOverlayClick);
        if (closeBtn) closeBtn.removeEventListener('click', closePwaSheet);
    }

    function onOverlayClick(e) {
        if (e.target === overlay) closePwaSheet();
    }

    if (closeBtn) closeBtn.addEventListener('click', closePwaSheet);
    overlay.addEventListener('click', onOverlayClick);
}

async function handleShortcutInstall() {
    if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choiceResult = await deferredInstallPrompt.userChoice.catch(() => null);
        deferredInstallPrompt = null;
        updateShortcutInstallUI();
        if (choiceResult?.outcome === 'accepted') {
            await requestPublicNotificationPermission();
        }
        return;
    }

    if (!isMobileDevice()) {
        downloadDesktopShortcut();
        await requestPublicNotificationPermission();
        return;
    }

    showPwaInstallSheet();
}

function initShortcutInstallUI() {
    const button = document.getElementById('installShortcutButton');
    if (!button || button.dataset.shortcutReady === '1') {
        updateShortcutInstallUI();
        return;
    }

    button.dataset.shortcutReady = '1';
    button.addEventListener('click', handleShortcutInstall);
    updateShortcutInstallUI();
}

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateShortcutInstallUI();
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateShortcutInstallUI();
});

function isCombosConPapasCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    return normalizedCategory.includes('combos con papas y bebida');
}

function isCombosMixtosCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    return normalizedCategory.includes('combos mixtos');
}

function isEntradasCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    return normalizedCategory.includes('entradas');
}

function isBebidasYAdicionalesCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    return normalizedCategory.includes('bebidas') || normalizedCategory.includes('adicionales');
}

function isComboCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    if (!normalizedCategory) {
        return false;
    }

    return normalizedCategory.includes('burger')
        || normalizedCategory.includes('pepito')
        || ((normalizedCategory.includes('perro') || normalizedCategory.includes('perros')) && !normalizedCategory.includes('salchipapa'));
}

function getComboButtonCopy(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);

    if (normalizedCategory.includes('pepito')) {
        return {
            solo: 'Solo el pepito',
            combo: 'Lo quiero en combo'
        };
    }

    if (normalizedCategory.includes('burger')) {
        return {
            solo: 'Solo la burger',
            combo: 'La quiero en combo'
        };
    }

    if (normalizedCategory.includes('perro') || normalizedCategory.includes('perros')) {
        return {
            solo: 'Solo el perro',
            combo: 'Lo quiero en combo'
        };
    }

    return {
        solo: 'Producto solo',
        combo: 'Quiero combo'
    };
}


const CART_STORAGE_KEY = 'roalburger-cart-v1';
let shoppingCart = [];
let cartUI = null;
let checkoutInfoUI = null;
let cartToastTimeout = null;

function syncBodyScrollLock() {
    const menuModal = document.getElementById('menuModal');
    const isMenuOpen = Boolean(menuModal && menuModal.style.display === 'block');
    const isCartOpen = Boolean(cartUI && cartUI.drawer.classList.contains('is-open'));
    const isCheckoutOpen = Boolean(checkoutInfoUI && checkoutInfoUI.modal.classList.contains('is-open'));
    const isPaymentFlowOpen = Boolean(paymentFlowUI && paymentFlowUI.modal.classList.contains('is-open'));
    const isCustomerAuthOpen = Boolean(customerAuthUI && customerAuthUI.modal.classList.contains('is-open'));
    const isCustomerRegisterOpen = Boolean(customerRegisterUI && customerRegisterUI.modal.classList.contains('is-open'));
    const isCustomerConsentOpen = Boolean(customerConsentDocumentUI && customerConsentDocumentUI.modal.classList.contains('is-open'));
    const isCustomerDeleteOpen = Boolean(customerDeleteAccountUI && customerDeleteAccountUI.modal.classList.contains('is-open'));
    const isCustomerPasswordResetOpen = Boolean(customerPasswordResetUI && customerPasswordResetUI.modal.classList.contains('is-open'));
    // Cubre cualquier overlay que reutilice la clase .support-modal (registro, mapa de
    // dirección, etc.) — no solo el modal de soporte viejo, que ya no existe.
    const hasAnyOpenModal = Boolean(document.querySelector('.support-modal.is-open'));
    document.body.style.overflow = isMenuOpen || isCartOpen || isCheckoutOpen || isPaymentFlowOpen || isCustomerAuthOpen || isCustomerRegisterOpen || isCustomerConsentOpen || isCustomerDeleteOpen || isCustomerPasswordResetOpen || hasAnyOpenModal ? 'hidden' : 'auto';
}

const ALMUERZO_CATS_PUB = ['proteina', 'contorno', 'ensalada', 'bebida'];
function _normalizarAlmuerzoSel(v) {
    if (!v || typeof v !== 'object') return null;
    const out = {};
    ALMUERZO_CATS_PUB.forEach((k) => { const x = v[k]; if (x && x.id && x.nombre) out[k] = { id: String(x.id).slice(0, 60), nombre: String(x.nombre).slice(0, 80) }; });
    return Object.keys(out).length ? out : null;
}

function normalizeOrderOptions(orderOptions = { type: 'solo' }) {
    const rawStatic = Number(orderOptions.staticPrice);
    return {
        type: String(orderOptions.type || 'solo'),
        drink: String(orderOptions.drink || '').trim(),
        flavor: String(orderOptions.flavor || '').trim(),
        drinks: Array.isArray(orderOptions.drinks) ? orderOptions.drinks.map((item) => String(item || '').trim()).filter(Boolean) : [],
        peopleCount: Number(orderOptions.peopleCount || 0),
        comment: String(orderOptions.comment || '').trim(),
        imagePath: normalizeImageAssetPath(orderOptions.imagePath || ''),
        recommendedDiscount: orderOptions.recommendedDiscount === true,
        discountRate: Number.isFinite(Number(orderOptions.discountRate)) ? Math.max(0, Math.min(1, Number(orderOptions.discountRate))) : 0,
        allowClosedOrder: orderOptions.allowClosedOrder === true,
        staticPrice: Number.isFinite(rawStatic) && rawStatic > 0 ? rawStatic : null,
        promoLabel: String(orderOptions.promoLabel || '').trim(),
        promo2x1: orderOptions.promo2x1 === true,
        promo2x1Incremento: orderOptions.promo2x1Incremento === true,
        comboGroupId: String(orderOptions.comboGroupId || '').trim(),
        isComboChild: orderOptions.isComboChild === true,
        // Identifica que linea vino de un boton "Redimir cupon" (mismo id que dataset.couponId:
        // desc_/2x1_/2x1p_/ce_ + id de la promo) -- submitPublicOrder lo usa para exigir el
        // bloqueo real de 24h server-side en vez de confiar solo en localStorage (ver
        // _RDM_LOCK_PREFIX). Solo se aplica hoy para desc_/ce_ (descuento real); 2x1 no tiene
        // una fórmula de precio propia que se pueda verificar asi.
        couponId: String(orderOptions.couponId || '').trim(),
        // Código del día (functions/codigoDia.js): la palabra que el cliente escribió. El servidor
        // la vuelve a validar y consume el cupo al crear el pedido; el descuento real lo pone él.
        codigoDia: String(orderOptions.codigoDia || '').trim().toUpperCase().slice(0, 24),
        // Almuerzo Ejecutivo: lo elegido en cada categoría ({proteina:{id,nombre},...}). El servidor lo revalida contra el menú del día.
        almuerzo: _normalizarAlmuerzoSel(orderOptions.almuerzo)
    };
}

function getCartItemKey(productName, categoryName, orderOptions = { type: 'solo' }) {
    const normalized = normalizeOrderOptions(orderOptions);
    return JSON.stringify({
        productName: String(productName || '').trim(),
        categoryName: String(categoryName || '').trim(),
        type: normalized.type,
        drink: normalized.drink,
        flavor: normalized.flavor,
        drinks: normalized.drinks,
        peopleCount: normalized.peopleCount,
        comment: normalized.comment,
        imagePath: normalized.imagePath,
        recommendedDiscount: normalized.recommendedDiscount,
        discountRate: normalized.discountRate,
        allowClosedOrder: normalized.allowClosedOrder,
        promoLabel: normalized.promoLabel,
        comboGroupId: normalized.comboGroupId,
        isComboChild: normalized.isComboChild,
        codigoDia: normalized.codigoDia,
        almuerzo: normalized.almuerzo
    });
}

function getWhatsAppOrderDetail(categoryName, orderOptions = { type: 'solo' }) {
    const normalized = normalizeOrderOptions(orderOptions);
    const parts = [];

    if (normalized.almuerzo) {
        parts.push(ALMUERZO_CATS_PUB.map((k) => normalized.almuerzo[k]?.nombre).filter(Boolean).join(' + ') + ' + Arroz');
    }

    if (normalized.type === 'combo-mixed') {
        parts.push('Combo mixto');
        if (normalized.drink) {
            parts.push(`Bebida 1L: ${normalized.drink}`);
        }
    } else if (normalized.type === 'combo-meal') {
        const peopleCount = Number(normalized.peopleCount || 1);
        const drinkText = normalized.drinks.join(', ');
        parts.push(`${peopleCount} persona${peopleCount === 1 ? '' : 's'}`);
        if (drinkText) {
            parts.push(`Bebidas: ${drinkText}`);
        }
    } else if (normalized.type === 'combo') {
        parts.push('Combo');
        if (normalized.drink) {
            parts.push(`Bebida: ${normalized.drink}`);
        }
    }

    if (normalized.flavor) {
        parts.push(`Sabor: ${normalized.flavor}`);
    }

    if (normalized.recommendedDiscount && normalized.discountRate > 0) {
        const discountPercent = Math.round(normalized.discountRate * 100);
        parts.push(normalized.codigoDia ? `Código del día -${discountPercent}%` : `Descuento -${discountPercent}%`);
    }

    if (normalized.promo2x1Incremento) {
        parts.push(`Empaque 2×1 (llevar/domicilio): +${formatCurrency(PROMO_2X1_INCREMENTO_AMOUNT)}`);
    }

    return parts.join(' | ');
}

function loadCartState() {
    try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        shoppingCart = raw ? JSON.parse(raw) : [];
    } catch (error) {
        shoppingCart = [];
    }
    checkAndPurgeStaleRecommendedCartItems();
}

function checkAndPurgeStaleRecommendedCartItems() {
    try {
        const { year, month, day } = getCurrentBogotaDateParts();
        const todaySerial = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
        const storedSerial = Number(window.localStorage.getItem(RECOMMENDED_DAY_SERIAL_KEY) || 0);

        if (storedSerial && storedSerial !== todaySerial) {
            const before = shoppingCart.length;
            shoppingCart = shoppingCart.filter((item) => !(item.orderOptions && item.orderOptions.recommendedDiscount));
            if (shoppingCart.length < before) {
                saveCartState();
                _checkSoftLockReleases();
                setTimeout(() => {
                    showCartAddedToast('Carrito actualizado', 'El descuento del día anterior fue removido');
                }, 2500);
            }
        }

        window.localStorage.setItem(RECOMMENDED_DAY_SERIAL_KEY, String(todaySerial));
    } catch (_e) {}
}

function saveCartState() {
    try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(shoppingCart));
    } catch (error) {
        // Ignorar si el navegador bloquea storage.
    }
}

function playCartAddSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
            return;
        }

        if (!window.__roalBurgerCartAudioContext) {
            window.__roalBurgerCartAudioContext = new AudioContext();
        }

        const audioContext = window.__roalBurgerCartAudioContext;
        if (audioContext.state === 'suspended') {
            audioContext.resume().catch(() => {});
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.12, audioContext.currentTime);

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);
    } catch (error) {
        // Silence fallback for browsers without Web Audio support.
    }
}

// 27 dic 2026, Johan: el contador cuenta solo productos. Las adiciones y complementos que van
// dentro de un producto (papas y bebida, carne extra…) no suman: Burger Caracas + papas y bebida
// + carne = 1 producto.
function getCartProductCount() {
    return shoppingCart.reduce((total, item) => total + (item.parentKey ? 0 : Number(item.quantity || 0)), 0);
}

function parseLocalizedPrice(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }

    const digits = String(value || '').replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
}

function formatCurrency(value) {
    return `$ ${Number(value || 0).toLocaleString('es-CO')}`;
}

function resolveProductDisplayPrice(product) {
    const raw = product.precio ?? product.price ?? null;
    return raw !== null ? parseLocalizedPrice(raw) : 0;
}

function findLatestProductPrice(productName, categoryName) {
    const normalizedProductName = normalizeCategoryKey(productName);
    const normalizedCategoryName = normalizeCategoryKey(categoryName);

    const exactMatch = latestProducts.find((product) => {
        const productNameKey = normalizeCategoryKey(product.nombre || product.name || '');
        const categoryKey = normalizeCategoryKey(product.categoria || product.category || '');
        return productNameKey === normalizedProductName && categoryKey === normalizedCategoryName;
    });

    if (exactMatch) {
        return parseLocalizedPrice(exactMatch.precio ?? exactMatch.price ?? 0);
    }

    const fallbackByName = latestProducts.find((product) => {
        const productNameKey = normalizeCategoryKey(product.nombre || product.name || '');
        return productNameKey === normalizedProductName;
    });

    return fallbackByName ? parseLocalizedPrice(fallbackByName.precio ?? fallbackByName.price ?? 0) : 0;
}

function resolveStaticOptionPrice(productName, categoryName) {
    const normalizedCategoryName = normalizeCategoryKey(categoryName);
    const normalizedProductName = normalizeCategoryKey(productName);

    if (normalizedCategoryName.includes('entradas')) {
        const options = getEntradaOptions(productName);
        const matched = options.find((item) => normalizedProductName.includes(normalizeCategoryKey(item.label)));
        const fallback = options[0];
        return parseLocalizedPrice((matched || fallback)?.price ?? null);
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

function getBurgerClasicasOptions(productName) {
    const normalizedProduct = normalizeCategoryKey(productName);

    if (!normalizedProduct || !normalizedProduct.includes('normal')) {
        return [];
    }

    return [
        { label: 'Pequeña | 1 carne', price: '14.000' },
        { label: 'Pequeña | 2 carnes', price: '18.000' },
        { label: 'Mediana | 1 carne', price: '17.000' },
        { label: 'Mediana | 2 carnes', price: '22.000' }
    ];
}

function getSalchipapaOptions(productName) {
    const normalizedProduct = normalizeCategoryKey(productName);

    if (!normalizedProduct || !normalizedProduct.includes('super')) {
        return [];
    }

    return [
        { label: 'Pequeña', price: '19.000' },
        { label: 'Grande', price: '34.000' }
    ];
}

function resolveManualImagePrice(productName, orderOptions = { type: 'solo' }) {
    const normalizedOptions = normalizeOrderOptions(orderOptions);
    let imagePath = normalizedOptions.imagePath;
    if (!imagePath) {
        return null;
    }

    // Firebase Storage URLs (https://firebasestorage.googleapis.com/…/o/path%2Ffile.png?…)
    // must be resolved to their local-relative path so map lookups work.
    if (/^https?:\/\//i.test(imagePath)) {
        try {
            const oMatch = imagePath.match(/\/o\/([^?#]+)/i);
            if (oMatch) imagePath = decodeURIComponent(oMatch[1]);
        } catch (_) {}
    }

    const normalizedProductName = normalizeCategoryKey(productName);
    // Normalize to forward-slash lowercase for all map lookups
    const normalizedPath = normalizeImageAssetPath(imagePath).toLowerCase();

    const papaKey = Object.keys(COMBOS_CON_PAPAS_IMAGE_PRICES).find(
        (k) => normalizeImageAssetPath(k).toLowerCase() === normalizedPath
    );
    if (papaKey) {
        const peopleCount = Number(normalizedOptions.peopleCount || 0);
        const comboPrice = COMBOS_CON_PAPAS_IMAGE_PRICES[papaKey][peopleCount];
        return comboPrice === undefined ? null : Number(comboPrice);
    }

    if (normalizedOptions.type === 'combo-meal' && normalizedOptions.peopleCount > 0) {
        const normName = normalizeAssetLookup(normalizedProductName);
        let comboKey = null;
        if (normName.includes('papuda')) {
            comboKey = './combosconpapasybebidas/comboburgerpapuda.png';
        } else if (normName.includes('super')) {
            comboKey = './combosconpapasybebidas/comboburgersuper.png';
        } else if (normName.includes('perro')) {
            comboKey = './combosconpapasybebidas/comboperronormal.png';
        } else if (normName.includes('burger') || normName.includes('normal')) {
            comboKey = './combosconpapasybebidas/comboburgernormal.png';
        }
        if (comboKey) {
            const comboPrice = COMBOS_CON_PAPAS_IMAGE_PRICES[comboKey][normalizedOptions.peopleCount];
            if (comboPrice !== undefined) return Number(comboPrice);
        }
    }

    if (normalizedPath === normalizeImageAssetPath('./burgerclasicas/burgernormal.png').toLowerCase()) {
        if (normalizedProductName.includes('pequena') && normalizedProductName.includes('2 carne')) {
            return 18000;
        }
        if (normalizedProductName.includes('mediana') && normalizedProductName.includes('2 carne')) {
            return 22000;
        }
        if (normalizedProductName.includes('pequena')) {
            return 14000;
        }
        return 17000;
    }

    if (normalizedPath === normalizeImageAssetPath('./salchipapas/salchisuper.png').toLowerCase()) {
        if (normalizedProductName.includes('grande')) {
            return 34000;
        }
        return 19000;
    }

    return null;
}

function resolveCartUnitPrice(productName, categoryName, orderOptions = { type: 'solo' }) {
    const normalizedOptions = normalizeOrderOptions(orderOptions);
    const applyDiscount = (price) => {
        if (!normalizedOptions.recommendedDiscount || !(normalizedOptions.discountRate > 0)) {
            return price;
        }
        return Math.round(Number(price || 0) * (1 - normalizedOptions.discountRate));
    };

    if (normalizedOptions.staticPrice !== null) {
        return applyDiscount(normalizedOptions.staticPrice);
    }

    const manualImagePrice = resolveManualImagePrice(productName, normalizedOptions);

    if (manualImagePrice !== null && manualImagePrice !== undefined) {
        const resolvedPrice = normalizedOptions.type === 'combo' ? manualImagePrice + COMBO_EXTRA_PRICE : manualImagePrice;
        return applyDiscount(resolvedPrice);
    }

    // Name-based fallback for combos mixtos (when imagePath is a Storage URL or missing)
    if (isCombosMixtosCategory(categoryName)) {
        const normName = normalizeCategoryKey(productName);
        if (normName.includes('de la casa') || normName.includes('delacasa')) return applyDiscount(49000);
        if (normName.includes('emparejados')) return applyDiscount(45000);
        if (normName.includes('familiar') && (normName.includes('3') || normName.includes('tres'))) return applyDiscount(48000);
        if (normName.includes('familiar') && (normName.includes('4') || normName.includes('cuatro'))) return applyDiscount(44000);
    }

    const staticOptionPrice = resolveStaticOptionPrice(productName, categoryName);
    if (staticOptionPrice !== null && staticOptionPrice !== undefined) {
        return applyDiscount(staticOptionPrice);
    }

    const basePrice = findLatestProductPrice(productName, categoryName);

    if (normalizedOptions.type === 'combo') {
        return applyDiscount(basePrice + COMBO_EXTRA_PRICE);
    }

    return applyDiscount(basePrice);
}

function getCartItemUnitPrice(item) {
    const hasStoredPrice = item && item.unitPrice !== null && item.unitPrice !== undefined && item.unitPrice !== '';
    const storedPrice = Number(item?.unitPrice ?? 0);
    if (hasStoredPrice && storedPrice > 0 && Number.isFinite(storedPrice)) {
        return storedPrice;
    }

    const recalculated = resolveCartUnitPrice(item?.productName, item?.categoryName, item?.orderOptions);
    // Heal items stored with price=0 (e.g. before price resolution was fixed)
    if (item && recalculated > 0) {
        item.unitPrice = recalculated;
        item.subtotal = recalculated * Number(item.quantity || 1);
        saveCartState();
    }
    return recalculated;
}

function getCartItemOriginalUnitPrice(item) {
    if (item?.isComboEspecial) return Number(item.originalUnitPrice || item.unitPrice || 0);
    const normalizedOptions = normalizeOrderOptions(item?.orderOptions);
    if (!normalizedOptions.recommendedDiscount) {
        return getCartItemUnitPrice(item);
    }
    return resolveCartUnitPrice(item?.productName, item?.categoryName, {
        ...normalizedOptions,
        recommendedDiscount: false,
        discountRate: 0
    });
}

function getCartItemDiscountAmount(item) {
    const quantity = Number(item?.quantity || 0);
    const originalUnitPrice = getCartItemOriginalUnitPrice(item);
    const currentUnitPrice = getCartItemUnitPrice(item);
    return Math.max(0, (originalUnitPrice - currentUnitPrice) * quantity);
}

function getCartDiscountTotalAmount() {
    return shoppingCart.reduce((total, item) => total + getCartItemDiscountAmount(item), 0);
}

function getCartTotalAmount() {
    return shoppingCart.reduce((total, item) => total + (getCartItemUnitPrice(item) * Number(item.quantity || 0)), 0);
}

function getCartOptionLabel(categoryName, orderOptions = { type: 'solo' }, options = {}) {
    const normalized = normalizeOrderOptions(orderOptions);
    const includeComment = options.includeComment !== false;
    let optionLabel = '';

    if (normalized.type === 'combo-mixed') {
        optionLabel = `Combo mixto | Bebida 1 litro | ${normalized.drink}`;
    } else if (normalized.type === 'combo-meal') {
        const peopleCount = Number(normalized.peopleCount || 1);
        const drinkText = normalized.drinks.join(', ');
        optionLabel = `${peopleCount} persona${peopleCount === 1 ? '' : 's'} | ${peopleCount >= 3 ? '1 bebida 1000ML' : `${peopleCount} bebida${peopleCount === 1 ? '' : 's'} 250ML`} | ${drinkText}`;
    } else if (normalized.type === 'combo') {
        optionLabel = `${getComboButtonCopy(categoryName).combo} | ${normalized.drink}`;
    }

    if (normalized.almuerzo) {
        optionLabel = ALMUERZO_CATS_PUB.map((k) => normalized.almuerzo[k]?.nombre).filter(Boolean).join(' + ') + ' + Arroz';
    }

    if (normalized.promoLabel) {
        optionLabel = [`🏷 ${normalized.promoLabel}`, optionLabel].filter(Boolean).join(' | ');
    }

    if (normalized.promo2x1Incremento) {
        optionLabel = [optionLabel, `+${formatCurrency(PROMO_2X1_INCREMENTO_AMOUNT)} de empaque si es para llevar o domicilio`].filter(Boolean).join(' | ');
    }

    if (normalized.recommendedDiscount && normalized.discountRate > 0) {
        const discountPercent = Math.round(normalized.discountRate * 100);
        optionLabel = normalized.codigoDia
            ? [optionLabel, `Código del día ${normalized.codigoDia} -${discountPercent}%`].filter(Boolean).join(' | ')
            : [optionLabel, `Descuento -${discountPercent}%`].filter(Boolean).join(' | ');
    }

    if (normalized.flavor) {
        optionLabel = [optionLabel, `Sabor: ${normalized.flavor}`].filter(Boolean).join(' | ');
    }

    // Sin opción especial no se muestra nada (antes decía "Producto solo").
    if (includeComment && normalized.comment) {
        return [optionLabel, `Comentario: ${normalized.comment}`].filter(Boolean).join(' | ');
    }

    return optionLabel;
}

function buildCartCheckoutMessage(customerInfo = {}) {
    const header = 'PEDIDO';
    const customerName = String(customerInfo.name || '').trim();
    const deliveryAddress = String(customerInfo.address || '').trim();
    const fulfillmentType = getCheckoutFulfillmentType(customerInfo.fulfillmentType);
    const deliveryFee = Number.isFinite(Number(customerInfo.deliveryFee)) ? Number(customerInfo.deliveryFee) : getCheckoutDeliveryFee(fulfillmentType);
    const incrementoFee = getCheckoutPromo2x1IncrementoFee(fulfillmentType);
    const discountAmount = getCheckoutDiscountAmount();
    const paymentMethod = String(customerInfo.paymentMethod || '').trim().toLowerCase();
    const cashChangeRequired = customerInfo.cashChangeRequired === true;
    const cashTenderAmount = Number(customerInfo.cashTenderAmount || 0);
    const pointsToRedeem = Math.max(0, Math.floor(Number(customerInfo.pointsToRedeem) || 0));
    const pointsDiscountAmount = Number.isFinite(Number(customerInfo.pointsDiscountAmount)) ? Number(customerInfo.pointsDiscountAmount) : pointsToRedeem * LOYALTY_POINT_VALUE_COP;
    const orderTotal = getCartTotalAmount() + deliveryFee + incrementoFee - pointsDiscountAmount;
    const lines = shoppingCart.map((item, index) => {
        const details = [
            `${index + 1}. ${item.productName} x${item.quantity}`,
            `   Categoria: ${item.categoryName}`
        ];
        if (item.isComboEspecial && Array.isArray(item.comboItems) && item.comboItems.length) {
            details.push(`   Incluye: ${item.comboItems.join(', ')}`);
        } else {
            const optionLabel = getWhatsAppOrderDetail(item.categoryName, item.orderOptions);
            if (optionLabel) details.push(`   Detalle: ${optionLabel}`);
        }
        if (item.orderOptions?.comment) {
            details.push(`   Nota: ${item.orderOptions.comment}`);
        }
        return details.join('\n');
    });

    const customerDetails = [
        customerName ? `Cliente: ${customerName}` : '',
        `Entrega: ${fulfillmentType === 'delivery' ? 'Domicilio' : fulfillmentType === 'mesa' ? 'Comer en el local' : 'Recoger en el restaurante'}`,
        deliveryAddress ? `Direccion: ${deliveryAddress}` : '',
        customerInfo.deliveryZone ? `Zona: ${customerInfo.deliveryZone}` : '',
        (customerInfo.isScheduled && customerInfo.scheduledLabel) ? `Programado para: ${customerInfo.scheduledLabel}` : '',
        paymentMethod && paymentMethod !== 'pendiente' ? (() => {
            if (paymentMethod === 'efectivo') {
                return `Pago: Efectivo${cashChangeRequired && cashTenderAmount > 0 ? ` | Paga con: ${formatCurrency(cashTenderAmount)}` : ' | Lleva completo'}`;
            }
            const pmDef = (_customerPaymentMethods || []).find((m) => m.id === paymentMethod);
            const pmLabel = pmDef ? pmDef.label : paymentMethod;
            return `Pago: ${pmLabel}`;
        })() : ''
    ].filter(Boolean);

    const domicilioLine = fulfillmentType === 'delivery'
        ? (customerInfo.deliveryFeePending ? `\nDomicilio: ${formatCurrency(deliveryFee > 0 ? deliveryFee : DELIVERY_FEE_AMOUNT)} (por confirmar, asesor contactará)` : `\nDomicilio: ${formatCurrency(deliveryFee)}`)
        : '';
    const incrementoLine = incrementoFee > 0 ? `\n📦 Empaque 2×1 (no es el domicilio): ${formatCurrency(incrementoFee)}` : '';
    const totalDisplay = fulfillmentType === 'delivery' && !(deliveryFee > 0)
        ? formatCurrency(orderTotal + DELIVERY_FEE_AMOUNT)
        : formatCurrency(orderTotal);
    const pointsLine = pointsDiscountAmount > 0 ? `\nPuntos usados: ${pointsToRedeem.toLocaleString('es-CO')} (${formatCurrency(pointsDiscountAmount)})` : '';
    return `${header}\n${customerDetails.join('\n')}${customerDetails.length ? '\n' : ''}\n${lines.join('\n\n')}\n\nTotal items: ${getCartProductCount()}\nSubtotal: ${formatCurrency(getCartTotalAmount())}${discountAmount > 0 ? `\nDescuento: ${formatCurrency(discountAmount)}` : ''}${domicilioLine}${incrementoLine}${pointsLine}\nTotal: ${totalDisplay}`;
}

// Firestore rechaza un documento entero si pasa 1MiB. Las fotos normales de producto son
// URLs cortas de Storage, pero una imagen local que no pudo subirse cae a un data: URI
// embebido (cientos de KB) — eso nunca debe guardarse dentro de un pedido, o el pedido
// completo falla al guardarse (aunque el resto del carrito sea liviano).
function _stripHeavyImageForOrder(imagePath) {
    return String(imagePath || '').startsWith('data:') ? '' : imagePath;
}

function buildCartOrderItems() {
    return shoppingCart.map((item, index) => {
        const quantity = Number(item.quantity || 0);
        const unitPrice = getCartItemUnitPrice(item);
        const originalUnitPrice = getCartItemOriginalUnitPrice(item);
        let optionLabel = getCartOptionLabel(item.categoryName, item.orderOptions, { includeComment: false });
        if (item.isComboEspecial && Array.isArray(item.comboItems) && item.comboItems.length) {
            // Mismo formato que usa el POS del admin (comboItems.join(' + ')) para que el
            // ticket y los mensajes muestren el detalle igual sin importar dónde se creó el pedido.
            optionLabel = item.comboItems.join(' + ');
        }
        const note = String(item.orderOptions?.comment || '').trim();
        const discountAmount = Math.max(0, (originalUnitPrice - unitPrice) * quantity);
        const normalizedOrderOptions = normalizeOrderOptions(item.orderOptions);

        return {
            index: index + 1,
            itemKey: item.itemKey,
            // Vínculo adicional/combo → producto base: el ticket del admin lo usa para anidarlo en su cuadro.
            parentItemKey: item.parentKey || null,
            productName: String(item.productName || '').trim(),
            categoryName: String(item.categoryName || '').trim(),
            quantity,
            unitPrice,
            originalUnitPrice: originalUnitPrice !== unitPrice ? originalUnitPrice : null,
            subtotal: unitPrice * quantity,
            discountAmount: discountAmount > 0 ? discountAmount : null,
            optionLabel,
            note,
            orderOptions: {
                ...normalizedOrderOptions,
                imagePath: _stripHeavyImageForOrder(normalizedOrderOptions.imagePath)
            },
            ...(item.isComboEspecial && Array.isArray(item.comboItems) ? { comboItems: item.comboItems } : {})
        };
    });
}

async function createOrderFromCart(customerInfo = {}) {
    const db = getPublicFirebaseDb();
    const items = buildCartOrderItems();
    const subtotal = getCartTotalAmount();
    const customerName = String(customerInfo.name || '').trim();
    const fulfillmentType = getCheckoutFulfillmentType(customerInfo.fulfillmentType);
    // Este total/tarifa/etc. calculado acá es solo para la UI optimista (recibo antes de que
    // responda el servidor) y como referencia informativa (`clientReportedTotal`) — el precio
    // que de verdad se cobra lo recalcula `submitPublicOrder` (functions/pricing.js) contra el
    // catálogo real; el navegador ya no escribe /pedidos directo (ver firestore.rules).
    let deliveryFee = Number.isFinite(Number(customerInfo.deliveryFee)) ? Number(customerInfo.deliveryFee) : getCheckoutDeliveryFee(fulfillmentType);
    const deliveryLatitude = (customerInfo.deliveryLatitude !== null && customerInfo.deliveryLatitude !== undefined && Number.isFinite(Number(customerInfo.deliveryLatitude)))
        ? Number(customerInfo.deliveryLatitude) : null;
    const deliveryLongitude = (customerInfo.deliveryLongitude !== null && customerInfo.deliveryLongitude !== undefined && Number.isFinite(Number(customerInfo.deliveryLongitude)))
        ? Number(customerInfo.deliveryLongitude) : null;
    if (fulfillmentType === 'delivery' && !(deliveryFee > 0)) {
        deliveryFee = DELIVERY_FEE_AMOUNT;
    }

    const promo2x1IncrementoFee = getCheckoutPromo2x1IncrementoFee(fulfillmentType);
    // Clampado local solo para la UI optimista/el mensaje de WhatsApp -- el servidor
    // (pricing.js: computeServerPricedOrder) es la autoridad real, releyendo el saldo fresco.
    const pointsToRedeem = Math.max(0, Math.min(Math.floor(Number(customerInfo.pointsToRedeem) || 0), getCheckoutMaxRedeemablePoints()));
    const pointsDiscountAmount = pointsToRedeem * LOYALTY_POINT_VALUE_COP;
    const gameCredit = Math.max(0, Math.floor(Number(customerInfo.gameCredit) || 0));
    const clientReportedTotal = subtotal + deliveryFee + promo2x1IncrementoFee - pointsDiscountAmount - gameCredit;
    const deliveryAddress = String(customerInfo.address || '').trim();
    const customerPhone = String(customerInfo.phone || '').trim();
    const customerPhoneDigits = customerPhone.replace(/\D+/g, '');
    const paymentMethod = String(customerInfo.paymentMethod || '').trim().toLowerCase();
    const cashChangeRequired = customerInfo.cashChangeRequired === true;
    const cashTenderAmount = cashChangeRequired ? Number(customerInfo.cashTenderAmount || 0) : null;
    const profileAddress = String(customerInfo.profileAddress || '').trim();
    const savedAddresses = normalizeCustomerSavedAddresses(customerInfo.savedAddresses || [], profileAddress || deliveryAddress);

    const fn = getPublicFirebaseFunctions();
    if (!fn) {
        throw new Error('No se pudo conectar con el servidor para confirmar el pedido. Intenta de nuevo.');
    }
    const submitResult = await fn.httpsCallable('submitPublicOrder')({
        items,
        customerInfo: {
            name: customerName,
            phone: customerPhone,
            fulfillmentType: customerInfo.fulfillmentType,
            address: deliveryAddress,
            paymentMethod,
            cashChangeRequired,
            cashTenderAmount,
            deliveryFee,
            deliveryLatitude,
            deliveryLongitude,
            deliveryZone: customerInfo.deliveryZone || null,
            salirARecibirConfirmado: customerInfo.salirARecibirConfirmado === true,
            promo2x1IncrementoFee,
            pointsToRedeem,
            gameCredit,
            clientRequestId: String(customerInfo.clientRequestId || ''),
            isScheduled: Boolean(customerInfo.isScheduled),
            scheduledDate: customerInfo.isScheduled ? String(customerInfo.scheduledDate || '') : null,
            scheduledTime: customerInfo.isScheduled ? String(customerInfo.scheduledTime || '') : null,
            scheduledLabel: customerInfo.isScheduled ? String(customerInfo.scheduledLabel || '') : null,
            summaryMessage: buildCartCheckoutMessage({
                name: customerName,
                fulfillmentType,
                address: deliveryAddress,
                paymentMethod,
                cashChangeRequired,
                cashTenderAmount,
                deliveryZone: customerInfo.deliveryZone || null,
                deliveryFee,
                isScheduled: customerInfo.isScheduled,
                scheduledLabel: customerInfo.scheduledLabel,
                pointsToRedeem,
                pointsDiscountAmount
            }),
            clientReportedTotal
        }
    });

    const orderRef = { id: submitResult.data.id };
    const orderCode = submitResult.data.code;
    const total = submitResult.data.total;
    // El servidor es quien decide cuántos puntos se descontaron DE VERDAD (puede ser menos de lo
    // pedido si el saldo cambió entre medio) -- se usa este valor, no el `pointsToRedeem` local,
    // para que el saldo que se muestra en el perfil quede exacto y no optimista.
    const actualPointsRedeemed = Math.max(0, Number(submitResult.data.pointsRedeemed) || 0);

    // Profile update is non-critical: order is already saved; don't let quota/network errors here surface as order failure
    // Tampoco hace falta esperarla para mostrar la confirmación al cliente (antes sumaba una transacción de espera)
    try {
        upsertClientProfile(db, {
            customerName,
            customerPhone,
            customerPhoneDigits,
            deliveryAddress,
            profileAddress: profileAddress || deliveryAddress,
            savedAddresses,
            fulfillmentType
        }, {
            id: orderRef.id,
            code: orderCode,
            total
        }).catch(() => {});
    } catch (_profileErr) {
        // Silently ignore — order was already saved successfully
    }

    if (activeCustomerProfile && activeCustomerProfile.customerPhoneDigits === customerPhoneDigits) {
        setActiveCustomerProfile({
            ...activeCustomerProfile,
            customerName,
            customerPhone,
            customerPhoneDigits,
            address: profileAddress || activeCustomerProfile.address,
            savedAddresses,
            lastOrderCode: orderCode,
            lastOrderId: orderRef.id,
            lastOrderTotal: total,
            totalOrders: Number(activeCustomerProfile.totalOrders || 0) + 1,
            totalSpent: Number(activeCustomerProfile.totalSpent || 0) + total,
            puntosDisponibles: Math.max(0, Number(activeCustomerProfile.puntosDisponibles || 0) - actualPointsRedeemed)
        });
    } else if (!activeCustomerProfile && pendingGoogleIdentity) {
        // Identidad de Google pendiente (entro con Google antes de saber su telefono): se vincula
        // automaticamente SOLO si el numero que acaba de escribir en el checkout no es ya una
        // cuenta reclamada por otra persona o vinculada a otra cuenta de Google — evita que
        // alguien quede vinculado a la cuenta de otro por escribir un numero ajeno. Las
        // credenciales ya no viven en /clientes (ver clientes_credenciales), asi que esta
        // comprobacion tiene que resolverse en linkPendingGoogleAfterOrder (Admin SDK).
        // Nunca debe bloquear el pedido, que ya se guardo bien arriba, si algo aqui falla.
        try {
            const fn = getPublicFirebaseFunctions();
            const result = fn ? await fn.httpsCallable('linkPendingGoogleAfterOrder')({
                phone: customerPhoneDigits,
                googleUid: pendingGoogleIdentity.googleUid,
                googleEmail: pendingGoogleIdentity.googleEmail
            }) : null;
            if (result?.data?.linked && result.data.profile) {
                const auth = getPublicFirebaseAuth();
                if (auth && result.data.customToken) {
                    await auth.signInWithCustomToken(result.data.customToken);
                }
                setActiveCustomerProfile(normalizeCustomerProfile(result.data.profile, result.data.profile.id));
            }
        } catch (_googleLinkErr) {
            // Silently ignore — order was already saved successfully
        }
    }

    return {
        id: orderRef.id,
        code: orderCode,
        customerName,
        total,
        pointsRedeemed: actualPointsRedeemed,
        pointsDiscountAmount: actualPointsRedeemed * LOYALTY_POINT_VALUE_COP
    };
}

// Cierra cualquier otro overlay "de pantalla completa" que haya quedado abierto antes de
// abrir el carrito — con un tap/clic normal el z-index del selector de combo (100001, por
// encima de la barra inferior a 9000) impide llegar al botón de carrito, pero por teclado,
// lector de pantalla o algún flujo programático sí es alcanzable, y antes dejaba dos
// modales apilados e interactivos al mismo tiempo. Cada close* ya se protege si su modal
// no está abierto, así que llamarlos todos aquí es seguro.
function _closeOtherOverlaysBeforeCart() {
    closeComboChoiceModal();
    closeCheckoutInfoModal();
    closePaymentFlowModal();
    closeCustomerAuthModal();
    closeCustomerRegisterModal();
    closePublicUpgradeSheet();
    closeMenuModal();
    closePromoScreen();
}

function openCartDrawer() {
    _closeOtherOverlaysBeforeCart();
    if (!cartUI) {
        initCartUI();
        if (!cartUI) {
            return;
        }
    }
    cartUI.drawer.classList.add('is-open');
    cartUI.overlay.classList.add('is-open');
    _pushModalState();
    syncBodyScrollLock();
}

function closeCartDrawer() {
    if (!cartUI) {
        return;
    }
    cartUI.drawer.classList.remove('is-open');
    cartUI.overlay.classList.remove('is-open');
    if (!_closingByBackBtn) _popModalState();
    syncBodyScrollLock();
}

function updateCartItemQuantity(itemKey, delta) {
    const item = shoppingCart.find((entry) => entry.itemKey === itemKey);
    if (!item) {
        return;
    }

    let newQty = Number(item.quantity || 0) + delta;
    if (item.orderOptions?.codigoDia && newQty > 1) {
        showStatusToast('El código del día aplica a 1 unidad por pedido. Si quieres más, agrégalas desde el menú a precio normal.', 5000);
        return;
    }
    item.quantity = newQty;
    if (newQty <= 0) shoppingCart = shoppingCart.filter((entry) => entry.parentKey !== itemKey);
    shoppingCart = shoppingCart.filter((entry) => Number(entry.quantity || 0) > 0);
    saveCartState();
    renderCartUI();
    _checkSoftLockReleases();
}

// Deja la línea del código del día a precio normal (sin código ni descuento).
function _quitarCodigoDiaDelCarrito() {
    const item = _codigoDiaLineaEnCarrito();
    if (!item) return false;
    const opts = normalizeOrderOptions({
        ...item.orderOptions,
        codigoDia: '',
        recommendedDiscount: false,
        discountRate: 0,
        couponId: ''
    });
    item.orderOptions = opts;
    item.unitPrice = resolveCartUnitPrice(item.productName, item.categoryName, opts);
    item.itemKey = getCartItemKey(item.productName, item.categoryName, opts);
    saveCartState();
    renderCartUI();
    updatePromoModalContent();
    return true;
}

function clearCart() {
    _softLockedCoupons.clear();
    shoppingCart = [];
    saveCartState();
    renderCartUI();
}

async function checkoutCart() {
    if (!shoppingCart.length) {
        return;
    }

    // Red de seguridad final: addItemToCart ya bloquea productos con precio no resuelto,
    // pero un carrito guardado de una sesión anterior (localStorage) podría traer un ítem
    // en $0 de antes de este fix — no dejar pasar un pedido así al checkout.
    if (getCartTotalAmount() <= 0) {
        showStatusToast('Hay un problema con el precio de tu pedido. Vacía el carrito e intenta de nuevo, o escríbenos por WhatsApp.');
        return;
    }

    const availability = getOrderingAvailability();
    if (!PUBLIC_SCHEDULED_ORDERS_VISIBLE) {
        checkoutIsScheduled = false;
        checkoutScheduledDate = '';
        checkoutScheduledTime = '';
    }
    if (!availability.isOpen) {
        // Cierre temporal por adecuaciones (indefinido, no es el horario diario): no tiene
        // sentido ofrecer programar una entrega, seguimos bloqueando como antes.
        if (TEMP_CLOSURE_ACTIVE) {
            showOrderingClosedMessage();
            return;
        }
        if (!PUBLIC_SCHEDULED_ORDERS_VISIBLE) {
            showOrderingClosedMessage();
            return;
        }
        const wantsToSchedule = await showClosedScheduleConfirm(availability);
        if (!wantsToSchedule) {
            return;
        }
        checkoutIsScheduled = true;
        checkoutScheduledDate = '';
        checkoutScheduledTime = '';
    } else {
        checkoutIsScheduled = false;
        checkoutScheduledDate = '';
        checkoutScheduledTime = '';
    }

    _hapticTap();
    openCheckoutInfoModal();
}

function closeCheckoutInfoModal() {
    if (!checkoutInfoUI) {
        return;
    }

    checkoutInfoUI.modal.remove();
    checkoutInfoUI = null;
    _popGenericModal(closeCheckoutInfoModal);
    syncBodyScrollLock();
}

function closePaymentFlowModal() {
    if (!paymentFlowUI) {
        return;
    }

    paymentFlowUI.modal.remove();
    paymentFlowUI = null;
    if (!_closingByBackBtn) _popModalState();
    syncBodyScrollLock();
}

function formatDeliveryZoneMessage(zone) {
    if (!zone) {
        return 'Sin tarifa calculada. Usa tu ubicación para definir el costo de domicilio.';
    }
    const icons = { amarilla: '🟡', azul: '🔵', roja: '🔴', negra: '⬛' };
    const icon = icons[zone.name] || '📍';
    return `${icon} ${zone.label} — Domicilio: ${formatCurrency(zone.fee)}`;
}

function setCheckoutDeliveryLocation(latitude, longitude) {
    if (!checkoutInfoUI) {
        return;
    }

    checkoutDeliveryLocation = {
        latitude: Number(latitude),
        longitude: Number(longitude)
    };

    const zone = findDeliveryZoneForLocation(checkoutDeliveryLocation);
    checkoutDeliveryZone = zone?.name || null;
    checkoutDeliveryFeeAmount = zone ? zone.fee : 0;
    checkoutDeliveryFeePending = !zone;
    checkoutInfoUI.deliveryZone = checkoutDeliveryZone;
    checkoutInfoUI.deliveryLatitude = checkoutDeliveryLocation.latitude;
    checkoutInfoUI.deliveryLongitude = checkoutDeliveryLocation.longitude;

    const selectedSavedAddressEntry = getSelectedCheckoutSavedAddress();
    const selectedSavedAddressLabel = getCustomerSavedAddressLabel(selectedSavedAddressEntry);
    const needsSavedAddressCoords = selectedSavedAddressEntry
        && (selectedSavedAddressEntry.latitude == null || !Number.isFinite(Number(selectedSavedAddressEntry.latitude)))
        && (selectedSavedAddressEntry.longitude == null || !Number.isFinite(Number(selectedSavedAddressEntry.longitude)))
        && selectedSavedAddressLabel;

    if (needsSavedAddressCoords) {
        selectedSavedAddressEntry.latitude = checkoutDeliveryLocation.latitude;
        selectedSavedAddressEntry.longitude = checkoutDeliveryLocation.longitude;
        if (activeCustomerProfile) {
            setActiveCustomerProfile({
                ...activeCustomerProfile,
                savedAddresses: checkoutInfoUI.savedAddresses || getCustomerSavedAddresses(activeCustomerProfile)
            });
        }
    }

    if (checkoutInfoUI.deliveryFeeValue) {
        checkoutInfoUI.deliveryFeeValue.textContent = zone ? formatCurrency(checkoutDeliveryFeeAmount) : `${formatCurrency(DELIVERY_FEE_AMOUNT)} (por confirmar)`;
    }

    if (checkoutInfoUI.deliveryZoneStatus) {
        checkoutInfoUI.deliveryZoneStatus.textContent = zone
            ? formatDeliveryZoneMessage(zone)
            : '📋 Tu dirección está fuera de nuestra zona de cobertura. Puedes enviar el pedido y uno de nuestros asesores te confirmará el valor del domicilio.';
        checkoutInfoUI.deliveryZoneStatus.classList.toggle('is-outside-zone', !zone);
    }

    if (checkoutInfoUI.deliveryMapMarker) {
        checkoutInfoUI.deliveryMapMarker.setLatLng([checkoutDeliveryLocation.latitude, checkoutDeliveryLocation.longitude]);
    }

    if (checkoutInfoUI.deliveryMap) {
        checkoutInfoUI.deliveryMap.setView([checkoutDeliveryLocation.latitude, checkoutDeliveryLocation.longitude], 15);
    }

    if (checkoutInfoUI.requestQuoteButton) {
        checkoutInfoUI.requestQuoteButton.style.display = 'none';
    }

}

// Cualquier acción manual sobre el pin (arrastrar, tocar el mapa, geolocalizarse) confirma
// la ubicación al instante — antes había que tocar un botón "Confirmar ubicación" aparte,
// un paso extra que no aportaba nada ya que mover el pin ya es una acción intencional.
async function _confirmCheckoutDeliveryLocation() {
    checkoutDeliveryLocationConfirmed = true;
    if (activeCustomerProfile && checkoutDeliveryLocation && Array.isArray(checkoutInfoUI?.savedAddresses)) {
        await _persistSavedAddressCoords(activeCustomerProfile, checkoutInfoUI.savedAddresses);
    }
    updateCheckoutInfoModalState();
}

async function initializeCheckoutDeliveryMap() {
    if (!checkoutInfoUI) return;

    if (checkoutInfoUI.deliveryMap) {
        // Si el mapa ya existe, invalidar tamaño para que Leaflet recalcule las dimensiones del contenedor
        setTimeout(() => {
            checkoutInfoUI.deliveryMap.invalidateSize();
        }, 50);
        return;
    }

    try { await _ensureLeaflet(); } catch (e) { return; }

    const map = L.map('deliveryMap', {
        zoomControl: false,
        attributionControl: false
    }).setView(DELIVERY_CENTER_COORDINATES, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Antes se dibujaban los poligonos de DELIVERY_GEOFENCE_ZONES sobre el mapa -- exponia al
    // cliente el limite exacto de cada zona de tarifa (informacion interna del negocio), algo
    // que ninguna app de delivery de referencia muestra. El calculo de tarifa por zona sigue
    // igual (findDeliveryZoneForLocation, matematica pura, no depende de que se dibujen o no).
    const marker = L.marker(DELIVERY_CENTER_COORDINATES, {
        draggable: true,
        title: 'Arrastra para ajustar tu direccion'
    }).addTo(map);

    marker.on('dragend', () => {
        const latlng = marker.getLatLng();
        setCheckoutDeliveryLocation(latlng.lat, latlng.lng);
        _confirmCheckoutDeliveryLocation();
    });

    map.on('click', (event) => {
        setCheckoutDeliveryLocation(event.latlng.lat, event.latlng.lng);
        _confirmCheckoutDeliveryLocation();
    });

    checkoutInfoUI.deliveryMap = map;
    checkoutInfoUI.deliveryMapMarker = marker;

    // Si ya hay coordenadas pre-calculadas (dirección guardada), colocar el pin allí
    if (checkoutDeliveryLocation && Number.isFinite(checkoutDeliveryLocation.latitude) && Number.isFinite(checkoutDeliveryLocation.longitude)) {
        marker.setLatLng([checkoutDeliveryLocation.latitude, checkoutDeliveryLocation.longitude]);
        map.setView([checkoutDeliveryLocation.latitude, checkoutDeliveryLocation.longitude], 16);
    }

    // Invalidar tamaño después de que el mapa se haya agregado al DOM visible
    setTimeout(() => {
        map.invalidateSize();
        if (checkoutDeliveryLocation && Number.isFinite(checkoutDeliveryLocation.latitude)) {
            map.setView([checkoutDeliveryLocation.latitude, checkoutDeliveryLocation.longitude], 16);
        }
    }, 100);
}

function requestCheckoutGeolocation() {
    if (!checkoutInfoUI) {
        return;
    }

    if (!navigator.geolocation) {
        checkoutInfoUI.deliveryZoneStatus.textContent = 'Tu navegador no soporta geolocalizacion. Usa el mapa para ubicar tu pedido manualmente.';
        return;
    }

    checkoutInfoUI.deliveryZoneStatus.textContent = 'Obteniendo tu ubicacion...';
    navigator.geolocation.getCurrentPosition(
        (position) => {
            setCheckoutDeliveryLocation(position.coords.latitude, position.coords.longitude);
            _confirmCheckoutDeliveryLocation();
        },
        (error) => {
            checkoutInfoUI.deliveryZoneStatus.textContent = 'No se pudo obtener la ubicacion. Usa el mapa para ajustar el punto de entrega.';
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000
        }
    );
}

function updatePaymentFlowState() {
    if (!paymentFlowUI) {
        return;
    }

    const paymentMethod = String(paymentFlowUI.method.value || '').trim().toLowerCase();
    const cashChoice = String(paymentFlowUI.cashChoice.value || '').trim().toLowerCase();
    const needsCashChoice = paymentMethod === 'efectivo';
    const needsTenderAmount = needsCashChoice && cashChoice === 'cambio';

    paymentFlowUI.cashOptions.hidden = !needsCashChoice;
    paymentFlowUI.cashChoice.required = needsCashChoice;
    paymentFlowUI.tenderField.hidden = !needsTenderAmount;
    paymentFlowUI.tenderAmount.required = needsTenderAmount;
    paymentFlowUI.tenderAmount.disabled = !needsTenderAmount;

    if (!needsCashChoice) {
        paymentFlowUI.cashChoice.value = '';
    }

    if (!needsTenderAmount) {
        paymentFlowUI.tenderAmount.value = '';
    }
}

async function submitPaymentFlow() {
    if (!paymentFlowUI) {
        return;
    }

    const paymentMethod = String(paymentFlowUI.method.value || '').trim().toLowerCase();
    const cashChoice = String(paymentFlowUI.cashChoice.value || '').trim().toLowerCase();
    const orderTotal = Number(paymentFlowUI.orderData.total || 0);
    const tenderAmountValue = String(paymentFlowUI.tenderAmount.value || '').trim();
    const tenderAmount = Number(tenderAmountValue.replace(/\D+/g, ''));

    if (!paymentMethod) {
        paymentFlowUI.feedback.textContent = 'Escoge el medio de pago para continuar.';
        paymentFlowUI.method.focus();
        return;
    }

    if (paymentMethod === 'efectivo' && !cashChoice) {
        paymentFlowUI.feedback.textContent = `Indica si tienes los ${formatCurrency(orderTotal)} completos o si necesitas cambio.`;
        paymentFlowUI.cashChoice.focus();
        return;
    }

    if (paymentMethod === 'efectivo' && cashChoice === 'cambio') {
        if (!Number.isFinite(tenderAmount) || tenderAmount <= 0) {
            paymentFlowUI.feedback.textContent = 'Escribe la cantidad con la que vas a pagar.';
            paymentFlowUI.tenderAmount.focus();
            return;
        }

        if (tenderAmount < orderTotal) {
            paymentFlowUI.feedback.textContent = `La cantidad debe ser igual o mayor a ${formatCurrency(orderTotal)}.`;
            paymentFlowUI.tenderAmount.focus();
            return;
        }
    }

    // El horario se revisa al abrir el checkout; si el cliente se demora y en el medio cerramos
    // (o empieza un cierre programado), el pedido no puede salir como "para ya".
    if (!paymentFlowUI.orderData?.isScheduled && !getOrderingAvailability().isOpen) {
        paymentFlowUI.feedback.textContent = 'Acabamos de cerrar y tu pedido no se envió. Cierra esta ventana y toca otra vez "Enviar pedido" para programarlo.';
        return;
    }

    paymentFlowUI.feedback.textContent = '';
    paymentFlowUI.send.disabled = true;
    paymentFlowUI.send.textContent = 'Guardando pedido...';

    try {
        const capturedItems = buildCartOrderItems();
        const capturedSubtotal = getCartTotalAmount();
        const capturedOrderData = paymentFlowUI.orderData;

        const savedOrder = await createOrderFromCart({
            ...capturedOrderData,
            paymentMethod,
            cashChangeRequired: paymentMethod === 'efectivo' ? cashChoice === 'cambio' : false,
            cashTenderAmount: paymentMethod === 'efectivo' && cashChoice === 'cambio' ? tenderAmount : null
        });

        paymentFlowUI.send.textContent = 'Pedido recibido...';
        if (!activeCustomerProfile && String(capturedOrderData?.name || '').trim()) {
            _guardarInvitado({
                nombre: String(capturedOrderData.name || '').trim(),
                telefono: String(capturedOrderData.phone || '').trim(),
                direccion: getCheckoutFulfillmentType(capturedOrderData.fulfillmentType) === 'delivery' ? String(capturedOrderData.address || '').trim() : (_leerInvitado()?.direccion || ''),
                items: _itemsParaRecordar(capturedItems),
                fecha: Date.now()
            });
            setTimeout(() => { try { renderTemporadaPromoHome(); } catch (_) {} }, 0);
        }

        _convertSoftLocksToHardLocks();
        closePaymentFlowModal();
        clearCart();
        closeCartDrawer();

        showOrderConfirmScreen({
            ...savedOrder,
            items: capturedItems,
            subtotal: capturedSubtotal,
            deliveryFee: Number(capturedOrderData.deliveryFee || 0),
            fulfillmentType: capturedOrderData.fulfillmentType || '',
            address: capturedOrderData.address || '',
            paymentMethod,
            cashChangeRequired: paymentMethod === 'efectivo' ? cashChoice === 'cambio' : false,
            cashTenderAmount: paymentMethod === 'efectivo' && cashChoice === 'cambio' ? tenderAmount : null,
            isScheduled: Boolean(capturedOrderData.isScheduled),
            scheduledLabel: capturedOrderData.scheduledLabel || ''
        });
    } catch (error) {
        // El servidor rechazó el código del día (agotado en el último segundo, celular que ya lo
        // usó hoy, código que cambió...). El pedido NO se creó: la línea vuelve a precio normal y
        // el cliente revisa el nuevo total antes de confirmar de nuevo.
        const codigoDiaError = error?.details?.codigoDia;
        if (codigoDiaError) {
            _quitarCodigoDiaDelCarrito();
            closePaymentFlowModal();
            openCartDrawer();
            showStatusToast(`${codigoDiaError.mensaje || 'El código del día no se pudo aplicar.'} Tu carrito quedó a precio normal: revisa el total y confirma de nuevo.`, 9000);
            return;
        }
        const isNetworkOrQuota = /quota|network|offline|failed to fetch|unavailable/i.test(error.message || '');
        // El servidor detecto que este MISMO intento de checkout (mismo clientRequestId) ya se
        // esta procesando en paralelo (ver submitPublicOrder) -- no es un error de verdad, solo
        // hay que esperar a que termine, no reintentar de inmediato.
        const isAlreadyProcessing = String(error.code || '').includes('already-exists');
        paymentFlowUI.feedback.textContent = isAlreadyProcessing
            ? 'Tu pedido ya se esta procesando, espera un momento antes de volver a intentar.'
            : isNetworkOrQuota
                ? 'No se pudo conectar al servidor. Verifica tu conexión e intenta de nuevo.'
                : `No se pudo enviar el pedido: ${error.message || 'error inesperado.'}`;
        paymentFlowUI.send.disabled = false;
        paymentFlowUI.send.textContent = 'Confirmar pedido';
    }
}

function openPaymentFlowModal(orderData) {
    closePaymentFlowModal();

    // Un solo clientRequestId por intento de checkout -- se genera acá (al abrir el modal de
    // pago) y NO se vuelve a generar si el cliente reintenta tocando "Confirmar pedido" de nuevo
    // dentro del MISMO modal ya abierto (submitPaymentFlow reusa este mismo orderData). El
    // servidor (submitPublicOrder) usa este id para detectar un reintento y devolver el pedido
    // ya creado en vez de duplicarlo. Mismo patrón crypto.randomUUID()+fallback ya usado en
    // admin.js (_meseroFormSave).
    if (orderData && !orderData.clientRequestId) {
        orderData.clientRequestId = window.crypto?.randomUUID
            ? window.crypto.randomUUID()
            : `req_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    }

    const total = Number(orderData?.total || 0);
    // Web moderna (19 dic 2026, decisión de Johan): en la web solo dos medios -- Efectivo o
    // Transferencia (Llave Bre-B, desde cualquier banco). Fodexa/POS siguen con todos los suyos.
    const _pmList = [
        { id: 'efectivo',      label: 'Efectivo',      icon: '💵' },
        { id: 'transferencia', label: 'Transferencia (Llave Bre-B)', icon: '🏦' },
    ];
    const _pmOptionsHtml = _pmList.map((m) => `<option value="${m.id}">${m.icon ? m.icon + ' ' : ''}${m.label}</option>`).join('');
    const modal = document.createElement('div');
    modal.id = 'paymentFlowModal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Medio de pago">
            <button type="button" class="support-modal-close" aria-label="Cerrar medio de pago">&times;</button>
            <p class="support-modal-kicker">Medio de pago</p>
            <h3 class="support-modal-title">Como vas a pagar tu pedido</h3>
            <p class="support-modal-text">Total a pagar: ${formatCurrency(total)}</p>
            <label class="support-field">
                <span>Selecciona el medio de pago</span>
                <select id="paymentMethodSelect">
                    <option value="" selected disabled>Escoge aca tu medio de pago</option>
                    ${_pmOptionsHtml}
                </select>
            </label>
            <div class="support-field" id="paymentCashOptions" hidden>
                <span>Pago en efectivo</span>
                <select id="paymentCashChoice">
                    <option value="" selected disabled>Escoge una opción</option>
                    <option value="completo">Tengo completo</option>
                    <option value="cambio">Necesito cambio</option>
                </select>
            </div>
            <label class="support-field" id="paymentTenderField" hidden>
                <span>Con cuánto vas a pagar</span>
                <input type="text" id="paymentTenderAmount" inputmode="numeric" placeholder="Ej: 50.000">
            </label>
            <p class="support-feedback" id="paymentFlowFeedback"></p>
            <div class="support-actions">
                <button type="button" class="support-send-btn">Confirmar pedido</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    _pushModalState();

    paymentFlowUI = {
        modal,
        orderData,
        close: modal.querySelector('.support-modal-close'),
        method: modal.querySelector('#paymentMethodSelect'),
        cashOptions: modal.querySelector('#paymentCashOptions'),
        cashChoice: modal.querySelector('#paymentCashChoice'),
        tenderField: modal.querySelector('#paymentTenderField'),
        tenderAmount: modal.querySelector('#paymentTenderAmount'),
        feedback: modal.querySelector('#paymentFlowFeedback'),
        send: modal.querySelector('.support-send-btn')
    };

    paymentFlowUI.close.addEventListener('click', closePaymentFlowModal);
    paymentFlowUI.method.addEventListener('change', updatePaymentFlowState);
    paymentFlowUI.cashChoice.addEventListener('change', updatePaymentFlowState);
    paymentFlowUI.tenderAmount.addEventListener('input', () => {
        const el = paymentFlowUI.tenderAmount;
        const raw = el.value.replace(/\D/g, '');
        if (raw === '') { el.value = ''; return; }
        el.value = Number(raw).toLocaleString('es-CO');
    });
    paymentFlowUI.send.addEventListener('click', submitPaymentFlow);

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closePaymentFlowModal();
        }
    });

    syncBodyScrollLock();
    updatePaymentFlowState();
    _wmPaymentCards(modal);
}

async function submitCheckoutInfo() {
    if (!checkoutInfoUI) {
        return;
    }

    if (!LOYALTY_UI_VISIBLE) checkoutPointsToRedeem = 0;

    let scheduledLabel = '';
    checkoutIsScheduled = PUBLIC_SCHEDULED_ORDERS_VISIBLE
        ? Boolean(checkoutInfoUI.scheduleToggle?.checked)
        : false;
    if (checkoutIsScheduled) {
        const scheduleDateValue = String(checkoutInfoUI.scheduleDate?.value || '').trim();
        const scheduleTimeValue = String(checkoutInfoUI.scheduleTime?.value || '').trim();
        const scheduleError = validateScheduledOrderSelection(scheduleDateValue, scheduleTimeValue);
        if (scheduleError) {
            checkoutInfoUI.feedback.textContent = scheduleError;
            (checkoutInfoUI.scheduleDate?.value ? checkoutInfoUI.scheduleTime : checkoutInfoUI.scheduleDate)?.focus();
            return;
        }
        checkoutScheduledDate = scheduleDateValue;
        checkoutScheduledTime = scheduleTimeValue;
        scheduledLabel = formatScheduledLabel(scheduleDateValue, scheduleTimeValue);
    }

    const profile = activeCustomerProfile;
    const customerName = profile ? String(profile.customerName || '').trim() : String(checkoutInfoUI.name?.value || '').trim();
    const fulfillmentType = getCheckoutFulfillmentType(checkoutInfoUI.fulfillmentType.value);
    const savedAddresses = profile ? getCustomerSavedAddresses(profile) : [];
    const selectedAddressIndex = Number(checkoutInfoUI.selectedAddressIndex ?? -1);
    const selectedSavedAddressEntry = selectedAddressIndex >= 0 ? savedAddresses[selectedAddressIndex] || null : null;
    const savedAddressValue = selectedSavedAddressEntry ? getCustomerSavedAddressLabel(selectedSavedAddressEntry) : '';
    const typedDeliveryAddress = String(checkoutInfoUI.address.value || '').trim();
    const deliveryAddress = fulfillmentType === 'delivery'
        ? (savedAddressValue || typedDeliveryAddress)
        : '';
    const shouldSaveNewAddress = Boolean(
        profile
        && fulfillmentType === 'delivery'
        && !savedAddressValue
        && typedDeliveryAddress
        && checkoutInfoUI.saveAddressToggle?.checked
        && savedAddresses.length < MAX_CUSTOMER_SAVED_ADDRESSES
    );
    const customerPhone = profile ? String(profile.customerPhone || '').trim() : String(checkoutInfoUI.phone?.value || '').trim();
    const phoneDigits = normalizePhoneDigits(customerPhone);

    if (!customerName) {
        checkoutInfoUI.feedback.textContent = 'Escribe el nombre de quien recibe el pedido.';
        checkoutInfoUI.name?.focus();
        return;
    }

    if (!fulfillmentType) {
        checkoutInfoUI.feedback.textContent = 'Escoge como deseas recibir tu pedido.';
        checkoutInfoUI.fulfillmentType.focus();
        return;
    }

    // Cinturón de seguridad además del fix de raíz en getCustomerSavedAddressLabel: si por
    // cualquier otro bug futuro la dirección terminara siendo un objeto mal convertido a texto
    // (ej. "[object Object]") o algo demasiado corto para ser una dirección real, bloquear el
    // envío en vez de guardar un pedido a domicilio sin forma de saber a dónde llevarlo.
    const deliveryAddressLooksInvalid = fulfillmentType === 'delivery'
        && (!deliveryAddress || deliveryAddress.length < 5 || /^\[object /i.test(deliveryAddress));
    if (deliveryAddressLooksInvalid) {
        checkoutInfoUI.feedback.textContent = 'Escoge una dirección guardada o escribe una nueva para el domicilio.';
        checkoutInfoUI.address?.focus();
        return;
    }

    if (fulfillmentType === 'delivery' && !checkoutDeliveryLocationConfirmed) {
        // El cliente no fijó el pin en el mapa (nunca lo abrió, o lo abrió pero no llegó a
        // tocar/arrastrar el marcador para que apareciera el botón de confirmar). Antes esto
        // bloqueaba el pedido con un error si el mapa seguía abierto, dejando al cliente
        // atascado sin forma de continuar — perdiendo la venta. El domicilio jamás puede
        // quedar en $0, así que en vez de bloquear se usa la tarifa plana por defecto como
        // piso y se deja pasar el pedido; un asesor confirma la zona real por WhatsApp.
        if (!(checkoutDeliveryFeeAmount > 0)) {
            checkoutDeliveryFeeAmount = DELIVERY_FEE_AMOUNT;
        }
        checkoutDeliveryFeePending = true;
        checkoutDeliveryLocationConfirmed = true;
    }

    // Barrio especial: sin la confirmación de "salgo a recibir" no se puede procesar el pedido
    // (el servidor lo vuelve a validar en submitPublicOrder).
    const barrioEspecial = fulfillmentType === 'delivery'
        ? findBarrioEspecial(deliveryAddress, _barriosEspeciales)
        : null;
    if (barrioEspecial && !checkoutInfoUI.salirARecibir?.checked) {
        checkoutInfoUI.feedback.textContent = `Para pedidos a ${barrioEspecial.nombre} debes confirmar que puedes salir a un punto acordado a recibir el pedido.`;
        checkoutInfoUI.salirARecibir?.focus();
        return;
    }

    if (!isValidColombianMobile(phoneDigits)) {
        checkoutInfoUI.feedback.textContent = 'Escribe un número de celular colombiano válido (10 dígitos, empieza en 3).';
        checkoutInfoUI.phone?.focus();
        return;
    }


    checkoutInfoUI.feedback.textContent = '';
    checkoutInfoUI.send.disabled = true;
    checkoutInfoUI.send.textContent = 'Enviando pedido...';

    try {
        trackButtonClick('btn-cart-checkout', 'Checkout carrito');
        const makeNewPrimary = Boolean(checkoutInfoUI.setPrimaryToggle?.checked);
        const newSavedAddressEntry = {
            address: typedDeliveryAddress,
            latitude: Number.isFinite(Number(checkoutInfoUI.deliveryLatitude)) ? Number(checkoutInfoUI.deliveryLatitude) : null,
            longitude: Number.isFinite(Number(checkoutInfoUI.deliveryLongitude)) ? Number(checkoutInfoUI.deliveryLongitude) : null,
            primary: makeNewPrimary
        };

        const orderData = {
            name: customerName,
            fulfillmentType,
            address: fulfillmentType === 'delivery' ? deliveryAddress : '',
            phone: customerPhone,
            profileAddress: profile?.address || '',
            savedAddresses: shouldSaveNewAddress
                ? appendCustomerSavedAddress(savedAddresses, newSavedAddressEntry)
                : savedAddresses,
            deliveryZone: checkoutInfoUI.deliveryZone || null,
            barrioEspecial: barrioEspecial ? barrioEspecial.nombre : null,
            salirARecibirConfirmado: barrioEspecial ? Boolean(checkoutInfoUI.salirARecibir?.checked) : false,
            deliveryLatitude: checkoutInfoUI.deliveryLatitude || null,
            deliveryLongitude: checkoutInfoUI.deliveryLongitude || null,
            deliveryFee: barrioEspecial ? barrioEspecial.tarifa : getCheckoutDeliveryFee(fulfillmentType),
            deliveryFeePending: fulfillmentType === 'delivery' && !barrioEspecial ? checkoutDeliveryFeePending : false,
            isScheduled: checkoutIsScheduled,
            scheduledDate: checkoutIsScheduled ? checkoutScheduledDate : '',
            scheduledTime: checkoutIsScheduled ? checkoutScheduledTime : '',
            scheduledLabel: checkoutIsScheduled ? scheduledLabel : '',
            pointsToRedeem: Math.max(0, Math.min(Math.floor(checkoutPointsToRedeem || 0), getCheckoutMaxRedeemablePoints())),
            gameCredit: getCheckoutGameCreditAmount()
        };

        if (profile && shouldSaveNewAddress) {
            setActiveCustomerProfile({
                ...profile,
                savedAddresses: appendCustomerSavedAddress(savedAddresses, newSavedAddressEntry)
            });
        }

        // Abrir el modal de pago PRIMERO; si falla, el catch puede rehabilitar el botón de checkout.
        openPaymentFlowModal({
            ...orderData,
            total: getCheckoutOrderTotal(fulfillmentType)
        });
        closeCheckoutInfoModal();
    } catch (error) {
        if (checkoutInfoUI) {
            checkoutInfoUI.feedback.textContent = `No se pudo enviar el pedido: ${error.message || 'error inesperado.'}`;
            checkoutInfoUI.send.disabled = false;
            checkoutInfoUI.send.textContent = 'Enviar pedido';
        }
    }
}

// Consulta pura a Nominatim (OpenStreetMap) — sin efectos secundarios de checkout. La usan
// geocodeAddress() (abajo, checkout), el guardado silencioso de direcciones sin GPS
// (saveCustomerProfile) y el fallback de tarifa por texto cuando una dirección guardada no tiene
// coordenadas (updateCheckoutInfoModalState).
function _geocodeAddressText(addressText) {
    const address = String(addressText || '').trim();
    if (!address || address.length < 5) {
        return Promise.resolve(null);
    }

    // Agregar contexto de Armenia, Quindio para mejorar resultados
    const searchQuery = `${address}, Armenia, Quindio, Colombia`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`;

    return fetch(url, {
        headers: {
            'Accept-Language': 'es',
            'User-Agent': 'RoalBurgerApp/1.0'
        }
    })
    .then((response) => {
        if (!response.ok) {
            throw new Error('Error al geocodificar');
        }
        return response.json();
    })
    .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
            return null;
        }

        const result = data[0];
        const latitude = parseFloat(result.lat);
        const longitude = parseFloat(result.lon);

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            return null;
        }

        return { latitude, longitude, displayName: result.display_name };
    })
    .catch(() => null);
}

function geocodeAddress(addressText) {
    if (!checkoutInfoUI) {
        return Promise.resolve(null);
    }

    if (checkoutInfoUI.deliveryZoneStatus) {
        checkoutInfoUI.deliveryZoneStatus.textContent = 'Cotizando valor de domicilio...';
    }

    return _geocodeAddressText(addressText).then((result) => {
        if (!result) {
            if (checkoutInfoUI.deliveryZoneStatus) {
                checkoutInfoUI.deliveryZoneStatus.textContent = '📍 No reconocimos la dirección. Arrastra el pin en el mapa de abajo hasta tu ubicación.';
            }
            return null;
        }

        // Una vez tenemos coordenadas, actualizar ubicación, zona y confirmar
        setCheckoutDeliveryLocation(result.latitude, result.longitude);
        _confirmCheckoutDeliveryLocation();

        return result;
    });
}

let geocodeDebounceTimer = null;

function handleCheckoutAddressInput() {
    if (!checkoutInfoUI) {
        return;
    }

    if (geocodeDebounceTimer) {
        clearTimeout(geocodeDebounceTimer);
    }

    const address = String(checkoutInfoUI.address?.value || '').trim();

    // Barrio especial: la advertencia + checkbox de "salgo a recibir" debe aparecer apenas el
    // cliente escribe el nombre del barrio, sin esperar al geocoding.
    updateCheckoutInfoModalState();

    if (address.length < 8) {
        return;
    }

    if (checkoutInfoUI.deliveryZoneStatus) {
        checkoutInfoUI.deliveryZoneStatus.textContent = 'Cotizando valor de domicilio...';
    }

    geocodeDebounceTimer = setTimeout(() => {
        geocodeAddress(address);
    }, 1200);
}

function updateCheckoutInfoModalState() {
    if (!checkoutInfoUI) {
        return;
    }

    // Cualquier mensaje de error previo (ej. "confirma tu ubicación en el mapa") queda obsoleto
    // en cuanto el cliente vuelve a tocar el formulario — si no se limpia aquí, se queda pegado
    // en pantalla aunque ya no aplique y confunde al cliente sobre por qué no puede continuar.
    if (checkoutInfoUI.feedback) {
        checkoutInfoUI.feedback.textContent = '';
    }

    const fulfillmentType = getCheckoutFulfillmentType(checkoutInfoUI.fulfillmentType.value);
    const isDineIn = fulfillmentType === 'mesa';
    const requiresAddress = fulfillmentType === 'delivery';
    
    if (fulfillmentType !== 'delivery') {
        checkoutDeliveryLocationConfirmed = false;
        checkoutDeliveryLocation = null;
        checkoutDeliveryZone = null;
        checkoutDeliveryFeeAmount = 0;
        checkoutDeliveryFeePending = false;
    }
    const savedAddresses = Array.isArray(checkoutInfoUI.savedAddresses) ? checkoutInfoUI.savedAddresses : [];
    const hasSavedAddresses = savedAddresses.length > 0;
    const selectedAddressIdx = Number(checkoutInfoUI.selectedAddressIndex ?? -1);
    const usingSavedAddress = requiresAddress && hasSavedAddresses && selectedAddressIdx >= 0;
    const selectedSavedAddressEntry = usingSavedAddress ? getSelectedCheckoutSavedAddress() : null;
    const addressHasLocation = selectedSavedAddressEntry && selectedSavedAddressEntry.latitude != null && selectedSavedAddressEntry.longitude != null && selectedSavedAddressEntry.latitude !== '' && selectedSavedAddressEntry.longitude !== '' && Number.isFinite(Number(selectedSavedAddressEntry.latitude)) && Number.isFinite(Number(selectedSavedAddressEntry.longitude)) && Number(selectedSavedAddressEntry.latitude) !== 0 && Number(selectedSavedAddressEntry.longitude) !== 0;
    const discountAmount = getCheckoutDiscountAmount();

    // Panel de tarjetas de dirección guardada
    if (checkoutInfoUI.savedAddressField) {
        checkoutInfoUI.savedAddressField.hidden = !requiresAddress || !hasSavedAddresses;
        if (requiresAddress && hasSavedAddresses) renderCheckoutAddressCards();
    }
    // Panel de nueva dirección
    if (checkoutInfoUI.newAddrPanel) {
        checkoutInfoUI.newAddrPanel.hidden = requiresAddress && usingSavedAddress;
    }
    if (checkoutInfoUI.addressField) {
        checkoutInfoUI.addressField.hidden = !requiresAddress || usingSavedAddress;
    }
    if (checkoutInfoUI.address) {
        checkoutInfoUI.address.required  = requiresAddress && !usingSavedAddress;
        checkoutInfoUI.address.disabled  = !requiresAddress || usingSavedAddress;
        if (usingSavedAddress) checkoutInfoUI.address.value = '';
    }

    if (usingSavedAddress && addressHasLocation) {
        // Dirección guardada CON coordenadas: calcular zona y marcar como confirmada automáticamente
        const lat = selectedSavedAddressEntry.latitude;
        const lng = selectedSavedAddressEntry.longitude;
        const zone = findDeliveryZoneForLocation({ latitude: lat, longitude: lng });
        checkoutDeliveryZone = zone?.name || null;
        checkoutDeliveryFeeAmount = zone ? zone.fee : 0;
        checkoutDeliveryFeePending = !zone;
        checkoutDeliveryLocation = { latitude: lat, longitude: lng };
        checkoutDeliveryLocationConfirmed = true;
        checkoutInfoUI.deliveryZone = checkoutDeliveryZone;
        checkoutInfoUI.deliveryLatitude = lat;
        checkoutInfoUI.deliveryLongitude = lng;
        if (checkoutInfoUI.deliveryZoneStatus) {
            checkoutInfoUI.deliveryZoneStatus.textContent = zone
                ? `📍 Tu pin está en ${zone.label} — ${formatCurrency(zone.fee)}. Puedes ajustarlo en el mapa de abajo si es necesario.`
                : '📋 Tu pin está fuera de la zona de cobertura. Ajústalo en el mapa de abajo si es necesario.';
        }
    }

    if (usingSavedAddress && !addressHasLocation) {
        // Dirección guardada SIN coordenadas: antes de pedir que asigne ubicación a mano, se
        // intenta adivinar la zona/tarifa a partir del texto (barrio/sector) con el mismo
        // geocodificador gratuito que ya usa el checkout para direcciones escritas frescas.
        checkoutDeliveryLocation = null;
        checkoutDeliveryZone = null;
        checkoutDeliveryFeeAmount = 0;
        checkoutDeliveryFeePending = false;
        checkoutDeliveryLocationConfirmed = false;
        checkoutInfoUI.deliveryZone = null;
        checkoutInfoUI.deliveryLatitude = null;
        checkoutInfoUI.deliveryLongitude = null;
        if (checkoutInfoUI.deliveryZoneStatus) {
            checkoutInfoUI.deliveryZoneStatus.textContent = 'Cotizando valor de domicilio por la dirección guardada...';
        }
        const requestToken = (checkoutInfoUI._addressGeocodeToken = (checkoutInfoUI._addressGeocodeToken || 0) + 1);
        // 1) El pin que el cliente ya confirmó en el menú ("¿A dónde te lo llevamos?") en este
        //    teléfono; 2) la dirección completa; 3) solo el barrio (sin manzana, casa ni número),
        //    porque el mapa gratis casi nunca encuentra "mz R casa 13".
        const _locMenu = (typeof _wm !== 'undefined' && _wm && _wm.loc) ? _wm.loc : null;
        const _barrioSolo = String(selectedSavedAddressEntry.address || '').split(/\b(?:mz|manzana|casa|apto|apartamento|torre|bloque|lote)\b|#|,/i)[0].trim();
        const _geoPromise = (_locMenu && Number(_locMenu.latitude) && Number(_locMenu.longitude))
            ? Promise.resolve({ latitude: Number(_locMenu.latitude), longitude: Number(_locMenu.longitude) })
            : _geocodeAddressText(selectedSavedAddressEntry.address).then((g) => g || (_barrioSolo && _barrioSolo.length >= 5 && _barrioSolo !== String(selectedSavedAddressEntry.address || '').trim() ? _geocodeAddressText(_barrioSolo) : null)).catch(() => (_barrioSolo ? _geocodeAddressText(_barrioSolo).catch(() => null) : null));
        _geoPromise.then((geo) => {
            if (!checkoutInfoUI || checkoutInfoUI._addressGeocodeToken !== requestToken) return; // el cliente ya cambio de direccion
            if (geo) {
                setCheckoutDeliveryLocation(geo.latitude, geo.longitude);
                _confirmCheckoutDeliveryLocation();
            } else if (checkoutInfoUI.deliveryZoneStatus) {
                checkoutInfoUI.deliveryZoneStatus.textContent = '📍 Usa el botón "Usar mi ubicación actual" o toca el mapa de abajo para colocar el pin en tu dirección.';
            }
        });
    }

    // Barrio especial (domiciliario no entra): si la dirección menciona uno, tarifa fija (gana
    // sobre la de zona/GPS) y hay que mostrar la advertencia + checkbox de "salgo a recibir".
    const currentAddrText = requiresAddress
        ? (usingSavedAddress ? String(selectedSavedAddressEntry?.address || '') : String(checkoutInfoUI.address?.value || ''))
        : '';
    const barrioEspecial = requiresAddress ? findBarrioEspecial(currentAddrText, _barriosEspeciales) : null;
    checkoutInfoUI._barrioEspecial = barrioEspecial;
    if (barrioEspecial) {
        checkoutDeliveryFeeAmount = barrioEspecial.tarifa;
        checkoutDeliveryFeePending = false;
        checkoutDeliveryLocationConfirmed = true;
    }
    if (checkoutInfoUI.barrioWarning) {
        checkoutInfoUI.barrioWarning.hidden = !barrioEspecial;
        if (barrioEspecial && checkoutInfoUI.barrioWarningText) {
            checkoutInfoUI.barrioWarningText.textContent =
                `⚠️ El domiciliario no entra a ${barrioEspecial.nombre}. El domicilio a ese barrio cuesta ${formatCurrency(barrioEspecial.tarifa)} y tienes que salir a un punto acordado a recibir el pedido.`;
        }
        if (!barrioEspecial && checkoutInfoUI.salirARecibir) checkoutInfoUI.salirARecibir.checked = false;
    }

    // Recalcular deliveryFee y orderTotal después de actualizar checkoutDeliveryFeeAmount
    const deliveryFee = getCheckoutDeliveryFee(fulfillmentType);
    const orderTotal = getCheckoutOrderTotal(fulfillmentType);

    // El mapa se muestra apenas se elige "Domicilio" — antes quedaba escondido detrás de un
    // botón "Asignar ubicación" que el cliente tenía que descubrir y tocar aparte.
    const shouldShowDeliveryMap = requiresAddress;

    if (checkoutInfoUI.deliveryMapPanel) {
        checkoutInfoUI.deliveryMapPanel.hidden = !shouldShowDeliveryMap;
        if (shouldShowDeliveryMap) {
            window.setTimeout(initializeCheckoutDeliveryMap, 0);
        }
    }

    if (checkoutInfoUI.saveAddressField && checkoutInfoUI.saveAddressToggle) {
        const canSaveMoreAddresses = savedAddresses.length < MAX_CUSTOMER_SAVED_ADDRESSES;
        const usingNewAddr = requiresAddress && !usingSavedAddress;
        const showSaveOption = usingNewAddr && Boolean(activeCustomerProfile) && canSaveMoreAddresses;
        checkoutInfoUI.saveAddressField.hidden = !showSaveOption;
        if (!showSaveOption) checkoutInfoUI.saveAddressToggle.checked = false;
        checkoutInfoUI.saveAddressToggle.disabled = !showSaveOption;
    }

    if (checkoutInfoUI.deliveryFeeRow) {
        checkoutInfoUI.deliveryFeeRow.hidden = !requiresAddress;
    }

    if (checkoutInfoUI.deliveryFeeValue && requiresAddress) {
        if (checkoutDeliveryLocationConfirmed && !checkoutDeliveryFeePending) {
            checkoutInfoUI.deliveryFeeValue.textContent = formatCurrency(deliveryFee);
        } else if (checkoutDeliveryFeePending) {
            checkoutInfoUI.deliveryFeeValue.textContent = `${formatCurrency(deliveryFee)} (por confirmar)`;
        } else {
            checkoutInfoUI.deliveryFeeValue.textContent = `${formatCurrency(DELIVERY_FEE_AMOUNT)} (est.)`;
        }
    }

    if (checkoutInfoUI.discountRow && checkoutInfoUI.discountValue) {
        checkoutInfoUI.discountRow.hidden = discountAmount <= 0;
        checkoutInfoUI.discountValue.textContent = formatCurrency(discountAmount);
    }

    const maxRedeemablePoints = LOYALTY_UI_VISIBLE ? getCheckoutMaxRedeemablePoints() : 0;
    checkoutPointsToRedeem = LOYALTY_UI_VISIBLE ? checkoutPointsToRedeem : 0;
    if (checkoutInfoUI.pointsField) {
        checkoutInfoUI.pointsField.hidden = true;
        checkoutInfoUI.pointsField.remove();
    }
    if (checkoutInfoUI.pointsInput) {
        if (checkoutPointsToRedeem > maxRedeemablePoints) {
            checkoutPointsToRedeem = maxRedeemablePoints;
        }
        checkoutInfoUI.pointsInput.max = String(maxRedeemablePoints);
        if (document.activeElement !== checkoutInfoUI.pointsInput) {
            checkoutInfoUI.pointsInput.value = checkoutPointsToRedeem > 0 ? String(checkoutPointsToRedeem) : '';
        }
    }
    if (checkoutInfoUI.pointsHint) {
        checkoutInfoUI.pointsHint.textContent = `Tienes ${maxRedeemablePoints.toLocaleString('es-CO')} puntos disponibles para usar (${formatCurrency(maxRedeemablePoints * LOYALTY_POINT_VALUE_COP)}). Solo aplican en hamburguesas, perros calientes, pepitos y salchipapas — combos y promociones no aplican.`;
    }
    const pointsDiscountAmount = getCheckoutPointsDiscountAmount();
    if (checkoutInfoUI.pointsDiscountRow && checkoutInfoUI.pointsDiscountValue) {
        checkoutInfoUI.pointsDiscountRow.hidden = pointsDiscountAmount <= 0;
        checkoutInfoUI.pointsDiscountValue.textContent = formatCurrency(pointsDiscountAmount);
    }

    // Créditos ROAL (minijuego): solo con compra y hasta el tope % del pedido (el servidor re-calcula).
    const gameCreditMax = (activeCustomerProfile && gameCreditState.saldo > 0 && gameCreditState.topePct > 0)
        ? Math.max(0, Math.min(Math.floor(gameCreditState.saldo), Math.floor(Math.max(0, getCartTotalAmount() - pointsDiscountAmount) * gameCreditState.topePct / 100)))
        : 0;
    if (checkoutInfoUI.gameField) checkoutInfoUI.gameField.hidden = gameCreditMax <= 0;
    if (gameCreditMax <= 0) checkoutUseGameCredit = false;
    if (checkoutInfoUI.gameToggle) checkoutInfoUI.gameToggle.checked = checkoutUseGameCredit;
    if (checkoutInfoUI.gameHint) checkoutInfoUI.gameHint.textContent = `Tienes ${formatCurrency(gameCreditState.saldo)}. En este pedido puedes usar hasta ${formatCurrency(gameCreditMax)} (máx. ${gameCreditState.topePct}% del pedido, sin domicilio).`;
    const gameCreditAmount = getCheckoutGameCreditAmount();
    if (checkoutInfoUI.gameRow && checkoutInfoUI.gameValue) {
        checkoutInfoUI.gameRow.hidden = gameCreditAmount <= 0;
        checkoutInfoUI.gameValue.textContent = formatCurrency(gameCreditAmount);
    }

    const _empaqueVisible = getCheckoutPromo2x1IncrementoFee(fulfillmentType);
    if (checkoutInfoUI.packagingRow) checkoutInfoUI.packagingRow.hidden = _empaqueVisible <= 0;
    if (checkoutInfoUI.packagingValue) checkoutInfoUI.packagingValue.textContent = formatCurrency(_empaqueVisible);

    if (checkoutInfoUI.orderTotalValue) {
        const incrementoFeeForDisplay = getCheckoutPromo2x1IncrementoFee(fulfillmentType);
        let displayTotal;
        if (!requiresAddress) {
            displayTotal = getCartTotalAmount() + incrementoFeeForDisplay;
        } else if (checkoutDeliveryFeePending) {
            displayTotal = getCartTotalAmount() + deliveryFee + incrementoFeeForDisplay;
        } else {
            const feeForDisplay = checkoutDeliveryLocationConfirmed ? deliveryFee : DELIVERY_FEE_AMOUNT;
            displayTotal = getCartTotalAmount() + feeForDisplay + incrementoFeeForDisplay;
        }
        displayTotal -= pointsDiscountAmount + gameCreditAmount;
        checkoutInfoUI.orderTotalValue.textContent = formatCurrency(displayTotal);
    }
}

function renderCheckoutAddressCards() {
    if (!checkoutInfoUI?.addrCards) return;

    const addresses = checkoutInfoUI.savedAddresses || [];
    const selected  = Number(checkoutInfoUI.selectedAddressIndex ?? 0);

    checkoutInfoUI.addrCards.innerHTML = addresses.map((entry, idx) => {
        const label    = escapeHtml(getCustomerSavedAddressLabel(entry));
        const isPrimary = Boolean(entry.primary);
        const isSelected = idx === selected;
        return `
            <button type="button"
                class="checkout-addr-card${isSelected ? ' is-selected' : ''}"
                data-addr-idx="${idx}"
                aria-pressed="${isSelected}">
                <span class="checkout-addr-card-icon">${isPrimary ? '⭐' : '📍'}</span>
                <span class="checkout-addr-card-text">${label}</span>
                ${isSelected ? '<span class="checkout-addr-card-check">✓</span>' : ''}
            </button>`;
    }).join('');

    checkoutInfoUI.addrCards.querySelectorAll('.checkout-addr-card').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.addrIdx);
            checkoutInfoUI.selectedAddressIndex = idx;
            checkoutDeliveryLocationConfirmed = false;
            updateCheckoutInfoModalState();
        });
    });
}

async function _persistSavedAddressCoords(profile, savedAddresses) {
    try {
        const db = getPublicFirebaseDb();
        const phoneDigits = normalizePhoneDigits(String(profile.customerPhone || ''));
        if (!phoneDigits || phoneDigits.length < 10) return;
        await db.collection(CLIENTS_COLLECTION).doc(`phone_${phoneDigits}`).update({ savedAddresses });
        // Reflejar en el perfil local también
        setActiveCustomerProfile({ ...profile, savedAddresses });
    } catch (_e) {
        // Silent — coords ya quedaron en localStorage
    }
}

function openCheckoutInfoModal() {
    closeCheckoutInfoModal();

    checkoutDeliveryZone = null;
    checkoutDeliveryFeeAmount = 0;
    checkoutDeliveryLocation = null;
    checkoutDeliveryLocationConfirmed = false;
    checkoutDeliveryFeePending = false;
    checkoutPointsToRedeem = 0;
    checkoutUseGameCredit = false;
    gameCreditState.at = 0; // saldo fresco cada vez que se abre el checkout
    refreshGameCredit();

    const profile = activeCustomerProfile;
    const savedAddresses = profile ? getCustomerSavedAddresses(profile) : [];
    const profileSummaryMarkup = profile
        ? `
            <div class="customer-profile-summary">
                <strong>${escapeHtml(profile.customerName)}</strong>
                <span>WhatsApp: ${escapeHtml(profile.customerPhone)}</span>
            </div>
        `
        : '';
    const introText = profile
        ? ''
        : 'Selecciona cómo deseas recibir tu pedido y completa tus datos de contacto.';

    const modal = document.createElement('div');
    modal.id = 'checkout-info-modal';
    modal.className = 'support-modal';
    modal.classList.add('is-open');
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass" role="dialog" aria-modal="true" aria-label="Confirmar pedido">
            <button type="button" class="support-modal-close" aria-label="Cerrar confirmación de pedido">&times;</button>
            <p class="support-modal-kicker">Confirma tu pedido</p>
            <h3 class="support-modal-title">Finaliza tu pedido</h3>
            ${introText ? `<p class="support-modal-text">${introText}</p>` : ''}
            ${profileSummaryMarkup}
            ${profile ? '' : `
            <label class="support-field">
                <span>Nombre de quien recibe</span>
                <input type="text" id="checkoutCustomerName" placeholder="Escribe el nombre" value="${pendingGoogleIdentity?.googleName ? escapeHtml(pendingGoogleIdentity.googleName) : ''}">
            </label>`}
            <label class="support-field">
                <span>Como deseas recibir tu pedido</span>
                <select id="checkoutFulfillmentType">
                    <option value="delivery">🛵 Domicilio</option>
                    <option value="pickup">🥡 Recoger en el restaurante</option>
                    <option value="dine_in">🍽️ Comer en el local</option>
                </select>
            </label>
            ${PUBLIC_SCHEDULED_ORDERS_VISIBLE ? `
            <label class="support-check" style="margin:10px 0">
                <input type="checkbox" id="checkoutScheduleToggle" ${checkoutIsScheduled ? 'checked' : ''}>
                <span>📅 Programar entrega</span>
            </label>
            <div class="checkout-schedule-panel" id="checkoutSchedulePanel" ${checkoutIsScheduled ? '' : 'hidden'}>
                <p class="support-modal-kicker" style="margin:0 0 0.4rem">📅 Programa tu pedido</p>
                <p class="support-modal-text" style="margin:0 0 0.6rem">Elige la fecha y hora en que quieres recibir tu pedido, dentro de nuestro horario: ${escapeHtml(ORDERING_SCHEDULE.label)}.</p>
                <div class="checkout-schedule-row">
                    <label class="support-field">
                        <span>Fecha</span>
                        <input type="date" id="checkoutScheduleDate" min="${getTodayDateStringInScheduleTZ()}">
                    </label>
                    <label class="support-field">
                        <span>Hora</span>
                        <input type="time" id="checkoutScheduleTime" min="${getOrderingScheduleWindowStrings().min}" max="${getOrderingScheduleWindowStrings().max}">
                    </label>
                </div>
            </div>` : ''}
            ${profile && savedAddresses.length ? `
            <div id="checkoutSavedAddressField" class="checkout-addr-section" hidden>
                <p class="support-modal-kicker" style="margin:0 0 0.6rem">¿A dónde te enviamos?</p>
                <div id="checkoutAddrCards" class="checkout-addr-cards"></div>
                <button type="button" class="checkout-addr-add-btn" id="checkoutAddNewAddrBtn">+ Usar otra dirección</button>
            </div>` : ''}
            <div id="checkoutNewAddrPanel" ${profile && savedAddresses.length ? 'hidden' : ''}>
                ${profile && savedAddresses.length ? `
                <button type="button" class="checkout-addr-back-btn" id="checkoutAddrBackBtn">← Volver a mis direcciones</button>` : ''}
                <label class="support-field" id="checkoutDeliveryAddressField">
                    <span>Dirección de entrega</span>
                    <textarea id="checkoutDeliveryAddress" rows="3" placeholder="Calle, carrera, número, barrio, referencia..."></textarea>
                </label>
                ${profile ? `
                <label class="support-check" id="checkoutSaveAddressField">
                    <input type="checkbox" id="checkoutSaveAddressToggle">
                    <span>Guardar en mi perfil para futuros pedidos</span>
                </label>
                <label class="support-check" id="checkoutSetPrimaryField" style="display:none">
                    <input type="checkbox" id="checkoutSetPrimaryToggle">
                    <span>Establecer como dirección principal</span>
                </label>` : ''}
            </div>
            <div class="checkout-map-panel" id="checkoutDeliveryMapPanel" hidden>
                <div class="checkout-map-actions">
                    <button type="button" id="checkoutUseLocationButton" class="support-send-btn checkout-map-button">📍 Usar mi ubicación actual</button>
                    <span id="checkoutDeliveryZoneStatus" class="checkout-zone-status">Toca el mapa o arrastra el pin hasta tu dirección — queda confirmado al soltarlo.</span>
                    <button type="button" id="checkoutRequestQuoteButton" class="checkout-map-button" style="display:none;">📩 Solicitar cotización</button>
                </div>
                <div id="deliveryMap" class="checkout-map-area"></div>
            </div>
            <div id="checkoutBarrioWarning" class="checkout-barrio-warning" hidden>
                <p class="checkout-barrio-warning-text" id="checkoutBarrioWarningText"></p>
                <label class="support-check">
                    <input type="checkbox" id="checkoutSalirARecibir">
                    <span>Confirmo que puedo salir a un punto acordado a recibir el pedido.</span>
                </label>
            </div>
            ${profile ? '' : `
            <label class="support-field">
                <span>Telefono</span>
                <input type="tel" id="checkoutCustomerPhone" placeholder="Escribe el telefono de contacto">
            </label>`}
            <div class="checkout-points-field" id="checkoutPointsField" hidden>
                <label class="support-field">
                    <span>¿Cuántos puntos quieres usar?</span>
                    <input type="number" id="checkoutPointsInput" min="0" step="1" placeholder="0">
                </label>
                <p class="checkout-points-hint" id="checkoutPointsHint"></p>
            </div>
            <div class="checkout-points-field" id="checkoutGameField" hidden>
                <label class="checkout-game-toggle" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer">
                    <input type="checkbox" id="checkoutGameCredit" style="margin-top:3px">
                    <span><strong>🎮 Usar mis créditos ROAL</strong><br><small id="checkoutGameHint"></small></span>
                </label>
            </div>
            <div class="customer-profile-summary customer-profile-summary-grid checkout-summary-grid">
                <div id="checkoutDeliveryFeeRow" hidden>
                    <span>Costo de envío (domicilio)</span>
                    <strong id="checkoutDeliveryFeeValue">${formatCurrency(checkoutDeliveryFeeAmount)}</strong>
                </div>
                <div id="checkoutPackagingRow" hidden>
                    <span>📦 Empaque (no es el domicilio)</span>
                    <strong id="checkoutPackagingValue">${formatCurrency(0)}</strong>
                </div>
                <div id="checkoutDiscountRow" hidden>
                    <span>Descuento</span>
                    <strong id="checkoutDiscountValue">${formatCurrency(getCheckoutDiscountAmount())}</strong>
                </div>
                <div id="checkoutPointsDiscountRow" hidden>
                    <span>Descuento por puntos</span>
                    <strong id="checkoutPointsDiscountValue">${formatCurrency(0)}</strong>
                </div>
                <div id="checkoutGameRow" hidden>
                    <span>Crédito ROAL</span>
                    <strong id="checkoutGameValue">${formatCurrency(0)}</strong>
                </div>
                <div>
                    <span>Total</span>
                    <strong id="checkoutOrderTotalValue">${formatCurrency(getCheckoutOrderTotal('pickup'))}</strong>
                </div>
            </div>
            <p class="support-feedback" id="checkoutInfoFeedback"></p>
            <div class="support-actions stack">
                <button type="button" class="support-send-btn" id="checkoutSubmitButton">Finalizar pedido</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    checkoutInfoUI = {
        modal,
        close: modal.querySelector('.support-modal-close'),
        name: modal.querySelector('#checkoutCustomerName'),
        fulfillmentType: modal.querySelector('#checkoutFulfillmentType'),
        scheduleToggle: modal.querySelector('#checkoutScheduleToggle'),
        schedulePanel: modal.querySelector('#checkoutSchedulePanel'),
        scheduleDate: modal.querySelector('#checkoutScheduleDate'),
        scheduleTime: modal.querySelector('#checkoutScheduleTime'),
        savedAddressField: modal.querySelector('#checkoutSavedAddressField'),
        addrCards: modal.querySelector('#checkoutAddrCards'),
        addNewAddrBtn: modal.querySelector('#checkoutAddNewAddrBtn'),
        newAddrPanel: modal.querySelector('#checkoutNewAddrPanel'),
        addrBackBtn: modal.querySelector('#checkoutAddrBackBtn'),
        addressField: modal.querySelector('#checkoutDeliveryAddressField'),
        address: modal.querySelector('#checkoutDeliveryAddress'),
        saveAddressField: modal.querySelector('#checkoutSaveAddressField'),
        saveAddressToggle: modal.querySelector('#checkoutSaveAddressToggle'),
        setPrimaryField: modal.querySelector('#checkoutSetPrimaryField'),
        setPrimaryToggle: modal.querySelector('#checkoutSetPrimaryToggle'),
        addressBookHint: modal.querySelector('#checkoutAddressBookHint'),
        phone: modal.querySelector('#checkoutCustomerPhone'),
        deliveryMapPanel: modal.querySelector('#checkoutDeliveryMapPanel'),
        useLocationButton: modal.querySelector('#checkoutUseLocationButton'),
        deliveryZoneStatus: modal.querySelector('#checkoutDeliveryZoneStatus'),
        requestQuoteButton: modal.querySelector('#checkoutRequestQuoteButton'),
        deliveryFeeRow: modal.querySelector('#checkoutDeliveryFeeRow'),
        deliveryFeeValue: modal.querySelector('#checkoutDeliveryFeeValue'),
        packagingRow: modal.querySelector('#checkoutPackagingRow'),
        packagingValue: modal.querySelector('#checkoutPackagingValue'),
        barrioWarning: modal.querySelector('#checkoutBarrioWarning'),
        barrioWarningText: modal.querySelector('#checkoutBarrioWarningText'),
        salirARecibir: modal.querySelector('#checkoutSalirARecibir'),
        discountRow: modal.querySelector('#checkoutDiscountRow'),
        discountValue: modal.querySelector('#checkoutDiscountValue'),
        pointsField: modal.querySelector('#checkoutPointsField'),
        pointsInput: modal.querySelector('#checkoutPointsInput'),
        pointsHint: modal.querySelector('#checkoutPointsHint'),
        gameField: modal.querySelector('#checkoutGameField'),
        gameToggle: modal.querySelector('#checkoutGameCredit'),
        gameHint: modal.querySelector('#checkoutGameHint'),
        gameRow: modal.querySelector('#checkoutGameRow'),
        gameValue: modal.querySelector('#checkoutGameValue'),
        pointsDiscountRow: modal.querySelector('#checkoutPointsDiscountRow'),
        pointsDiscountValue: modal.querySelector('#checkoutPointsDiscountValue'),
        orderTotalValue: modal.querySelector('#checkoutOrderTotalValue'),
        feedback: modal.querySelector('#checkoutInfoFeedback'),
        send: modal.querySelector('#checkoutSubmitButton'),
        savedAddresses,
        // -1 = nueva dirección, 0..n = índice en savedAddresses
        selectedAddressIndex: savedAddresses.length ? 0 : -1,
        deliveryMap: null,
        deliveryMapMarker: null,
        deliveryZone: null,
        deliveryLatitude: null,
        deliveryLongitude: null
    };

    if (!profile) {
        const inv = _leerInvitado();
        if (inv) {
            if (checkoutInfoUI.name && !checkoutInfoUI.name.value) checkoutInfoUI.name.value = inv.nombre || '';
            if (checkoutInfoUI.phone && !checkoutInfoUI.phone.value) checkoutInfoUI.phone.value = inv.telefono || '';
            if (checkoutInfoUI.address && !checkoutInfoUI.address.value && inv.direccion) checkoutInfoUI.address.value = inv.direccion;
        }
    }
    checkoutInfoUI.close.addEventListener('click', closeCheckoutInfoModal);
    checkoutInfoUI.send.addEventListener('click', submitCheckoutInfo);
    checkoutInfoUI.fulfillmentType.addEventListener('change', () => {
        updateCheckoutInfoModalState();
    });
    checkoutInfoUI.scheduleToggle?.addEventListener('change', () => {
        checkoutIsScheduled = checkoutInfoUI.scheduleToggle.checked;
        if (checkoutInfoUI.schedulePanel) checkoutInfoUI.schedulePanel.hidden = !checkoutIsScheduled;
        if (checkoutIsScheduled) checkoutInfoUI.scheduleDate?.focus();
    });
    checkoutInfoUI.addNewAddrBtn?.addEventListener('click', () => {
        checkoutInfoUI.selectedAddressIndex = -1;
        checkoutDeliveryLocationConfirmed = false;
        updateCheckoutInfoModalState();
        checkoutInfoUI.address?.focus();
    });
    checkoutInfoUI.addrBackBtn?.addEventListener('click', () => {
        checkoutInfoUI.selectedAddressIndex = 0;
        checkoutDeliveryLocationConfirmed = false;
        updateCheckoutInfoModalState();
    });
    checkoutInfoUI.useLocationButton?.addEventListener('click', () => {
        initializeCheckoutDeliveryMap();
        requestCheckoutGeolocation();
    });
    checkoutInfoUI.requestQuoteButton?.addEventListener('click', requestDeliveryQuote);
    checkoutInfoUI.address?.addEventListener('input', handleCheckoutAddressInput);
    checkoutInfoUI.saveAddressToggle?.addEventListener('change', () => {
        // Mostrar "Establecer como principal" solo si ya tiene 2+ direcciones guardadas
        const canShowPrimary = (checkoutInfoUI.savedAddresses?.length || 0) >= 2;
        if (checkoutInfoUI.setPrimaryField) {
            checkoutInfoUI.setPrimaryField.style.display =
                checkoutInfoUI.saveAddressToggle.checked && canShowPrimary ? '' : 'none';
        }
    });
    checkoutInfoUI.gameToggle?.addEventListener('change', () => {
        checkoutUseGameCredit = checkoutInfoUI.gameToggle.checked;
        updateCheckoutInfoModalState();
    });
    checkoutInfoUI.pointsInput?.addEventListener('input', () => {
        checkoutPointsToRedeem = Math.max(0, Math.floor(Number(checkoutInfoUI.pointsInput.value) || 0));
        updateCheckoutInfoModalState();
    });
    checkoutInfoUI.salirARecibir?.addEventListener('change', () => {
        if (checkoutInfoUI.feedback) checkoutInfoUI.feedback.textContent = '';
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeCheckoutInfoModal();
        }
    });

    syncBodyScrollLock();
    if (profile && checkoutInfoUI.address && !savedAddresses.length) {
        checkoutInfoUI.address.value = profile.address || '';
    }
    if (checkoutInfoUI.fulfillmentType) {
        checkoutInfoUI.fulfillmentType.value = 'delivery';
    }
    updateCheckoutInfoModalState();
    if (!_wmPrefillCheckout()) (checkoutInfoUI.address || checkoutInfoUI.name)?.focus();
    _pushGenericModal(closeCheckoutInfoModal);
}

function getProductToastCopy(categoryName, productName) {
    const safeCategoryName = String(categoryName || '').trim();
    const safeProductName = String(productName || 'producto').trim() || 'producto';
    const normalizedLabel = normalizeCategoryKey(`${safeCategoryName} ${safeProductName}`);
    const feminineTerms = [
        'burger',
        'hamburguesa',
        'salchipapa',
        'salchi',
        'bebida',
        'gaseosa',
        'postobon',
        'cocacola',
        'agua',
        'malta',
        'frescolita',
        'golden'
    ];

    const usesFeminine = feminineTerms.some((term) => normalizedLabel.includes(term));
    return {
        article: usesFeminine ? 'Una' : 'Un',
        adjective: usesFeminine ? 'agregada' : 'agregado'
    };
}

function showCartAddedToast(categoryName, productName) {
    const safeCategoryName = String(categoryName || '').trim();
    const safeProductName = String(productName || 'Producto').trim() || 'Producto';
    const toastCopy = getProductToastCopy(safeCategoryName, safeProductName);
    let toast = document.getElementById('cartAddedToast');

    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'cartAddedToast';
        toast.className = 'cart-added-toast';
        document.body.appendChild(toast);
    }

    toast.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;color:#ff9d1a"><polyline points="20 6 9 17 4 12"/></svg><span>${toastCopy.article} <b>${escapeHtml(safeProductName)}</b> ${toastCopy.adjective} al carrito</span>`;
    toast.classList.add('is-visible');

    if (cartToastTimeout) {
        window.clearTimeout(cartToastTimeout);
    }

    cartToastTimeout = window.setTimeout(() => {
        toast.classList.remove('is-visible');
    }, 2000);
}

function addItemToCart(productName, categoryName, orderOptions = { type: 'solo' }, buttonId, initialQuantity = 1, parentKey = null) {
    if (_avisoMenuActualizando()) return;
    // Almuerzo Ejecutivo: NUNCA entra al carrito sin elegir proteína, contorno, ensalada y bebida (cualquier ruta que llegue aquí pregunta primero).
    if (normalizeCategoryKey(categoryName) === 'almuerzos' && !(orderOptions && orderOptions.almuerzo)) {
        if (_almPub.listo && !_almPubDisponible()) { showStatusToast('Hoy no hay almuerzo disponible. Vuelve pronto.'); return; }
        abrirModalAlmuerzo(String(productName || 'Almuerzo Ejecutivo').split(' - ')[0], '', categoryName);
        return;
    }
    if (_esTrifasicaAgotada(productName)) { _avisoTrifasicaAgotada(); return; }
    _hapticTap();
    // Interceptar para mostrar upgrades si corresponde
    const upgradeExtra = Number(orderOptions?.upgradeExtra || 0);
    const upgradeHandled = !!(orderOptions?.upgradeHandled);
    if (!upgradeHandled) {
        if (!parentKey && _fichaAplica(categoryName, orderOptions)) {
            _abrirFichaProducto(productName, categoryName, buttonId, { ...(orderOptions || {}) });
            return;
        }
        if (_shouldShowPublicUpgrade(categoryName)) {
            _publicUpgradePending = { productName, categoryName, orderOptions, buttonId, extras: [] };
            openPublicUpgradeSheet();
            return;
        }
    }

    const normalizedOptions = normalizeOrderOptions(orderOptions);

    if (buttonId) {
        trackProductInterest(productName, buttonId);
    }

    const safeProductName = String(productName || 'producto').trim() || 'producto';
    const safeCategoryName = String(categoryName || getSelectedCategoryName()).trim() || 'NUESTROS PRODUCTOS';
    const unitPrice = resolveCartUnitPrice(safeProductName, safeCategoryName, normalizedOptions) + upgradeExtra;

    // Si el nombre/categoría no coincide con ningún producto real (ej. cambió en el admin,
    // o quedó un botón con datos viejos), resolveCartUnitPrice devuelve 0 — antes esto
    // agregaba igual el producto al carrito mostrando "$0", sin ningún aviso al cliente.
    if (!(unitPrice > 0)) {
        console.warn(`[Carrito] No se pudo calcular el precio de "${safeProductName}" (${safeCategoryName}) — no se agregó al carrito.`);
        showStatusToast('No pudimos calcular el precio de este producto. Intenta de nuevo o escríbenos por WhatsApp.');
        return;
    }

    // Los hijos de combo (extras/bebidas) llevan el parentKey al frente de su clave: sin esto,
    // dos "Pepito" distintos con el mismo extra (ej. ambos con Coca-Cola) colisionaban en la
    // misma clave y sus cantidades terminaban fusionadas bajo un solo padre.
    const baseItemKey = getCartItemKey(safeProductName, safeCategoryName, normalizedOptions);
    const itemKey = parentKey ? `${parentKey}::${baseItemKey}` : baseItemKey;
    const existingItem = shoppingCart.find((item) => item.itemKey === itemKey);

    let qty = Math.max(1, Number(initialQuantity) || 1);
    if (existingItem) {
        const newQty = Number(existingItem.quantity || 0) + qty;
        existingItem.quantity = newQty;
        existingItem.unitPrice = unitPrice;
    } else {
        shoppingCart.push({
            itemKey,
            productName: safeProductName,
            categoryName: safeCategoryName,
            orderOptions: normalizedOptions,
            unitPrice,
            quantity: qty,
            parentKey: parentKey || null
        });
    }

    saveCartState();
    renderCartUI();
    // El aviso nombra el producto, no la adición que va dentro de él (27 dic 2026).
    if (!parentKey) { playCartAddSound(); showCartAddedToast(safeCategoryName, safeProductName); }
}

function addComboEspecialToCart(combo, prods) {
    const precioOrig  = Number(combo.precio_original || 0) || prods.reduce((s, p) => s + Number(p.precio || 0), 0);
    const precioCombo = Number(combo.precio_combo || precioOrig);
    const itemKey = `ce-${combo.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const comboItems = prods.map(p => String(p.nombre || '').trim()).filter(Boolean);
    shoppingCart.push({
        itemKey,
        productName: String(combo.titulo || 'Cupón Exclusivo').trim(),
        categoryName: 'CUPONES EXCLUSIVOS',
        isComboEspecial: true,
        comboItems,
        unitPrice: precioCombo,
        originalUnitPrice: precioOrig,
        quantity: 1,
        parentKey: null,
        orderOptions: normalizeOrderOptions({
            type: 'solo',
            promoLabel: combo.titulo,
            staticPrice: precioCombo,
            allowClosedOrder: true,
            couponId: combo.id ? `ce_${combo.id}` : ''
        })
    });
    saveCartState();
    renderCartUI();
    playCartAddSound();
    showCartAddedToast('CUPONES EXCLUSIVOS', String(combo.titulo || 'Cupón Exclusivo').trim());
}

function renderComboEspecialCartRow(item) {
    const unitPrice  = Number(item.unitPrice || 0);
    const origPrice  = Number(item.originalUnitPrice || unitPrice);
    const qty        = Number(item.quantity || 1);
    const finalPrice = unitPrice * qty;
    const origTotal  = origPrice * qty;
    const discountPct = origPrice > unitPrice ? Math.round((1 - unitPrice / origPrice) * 100) : 0;
    const savings    = Math.max(0, origTotal - finalPrice);

    const row = document.createElement('div');
    row.className = 'cart-item cart-item-combo-especial';

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const badge = document.createElement('span');
    badge.className = 'cart-item-combo-badge';
    badge.textContent = '⭐ Cupón Exclusivo';

    const title = document.createElement('strong');
    title.className = 'cart-item-title-editable';
    title.style.fontSize = '0.92rem';
    title.textContent = item.productName;

    const comboList = document.createElement('p');
    comboList.className = 'cart-item-combo-list';
    comboList.textContent = Array.isArray(item.comboItems) ? item.comboItems.join(' + ') : '';

    const price = document.createElement('div');
    price.className = 'cart-item-price-row';
    if (discountPct > 0) {
        price.innerHTML = `
            <s class="cart-item-orig-price">${formatCurrency(origTotal)}</s>
            <span class="cart-item-discount-pill">-${discountPct}%</span>
            <span class="cart-item-final-price">${formatCurrency(finalPrice)}</span>
            <span class="cart-item-savings">Ahorras ${formatCurrency(savings)}</span>`;
    } else {
        price.innerHTML = `<span class="cart-item-final-price">${formatCurrency(finalPrice)}</span>`;
    }

    info.appendChild(badge);
    info.appendChild(title);
    info.appendChild(comboList);
    info.appendChild(price);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'cart-remove-btn';
    remove.setAttribute('aria-label', 'Quitar cupón exclusivo');
    remove.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`;
    remove.addEventListener('click', () => updateCartItemQuantity(item.itemKey, -qty));

    controls.appendChild(remove);
    row.appendChild(info);
    row.appendChild(controls);
    return row;
}

function renderCartUI() {
    if (!cartUI) {
        initCartUI();
        if (!cartUI) {
            return;
        }
    }

    const totalItems = getCartProductCount();
    const prevCount = Number(cartUI.badge?.textContent) || 0;
    if (cartUI.badge) {
        cartUI.badge.textContent = String(totalItems);
        cartUI.badge.hidden = totalItems === 0;
        if (totalItems > prevCount) {
            cartUI.badge.classList.remove('badge-bounce');
            requestAnimationFrame(() => cartUI.badge?.classList.add('badge-bounce'));
        }
    }
    if (cartUI.pill) {
        cartUI.pill.classList.toggle('is-visible', totalItems > 0);
    }
    // Badge del icono de carrito en la barra superior (Fase 5, reemplaza la pildora flotante).
    const topCartBadge = document.getElementById('topCartBadge');
    if (topCartBadge) {
        topCartBadge.textContent = String(totalItems);
        topCartBadge.hidden = totalItems === 0;
    }
    if (cartUI.pillLabel) {
        cartUI.pillLabel.textContent = `${totalItems} producto${totalItems === 1 ? '' : 's'}`;
    }
    if (cartUI.pillTotal) {
        cartUI.pillTotal.textContent = formatCurrency(getCartTotalAmount());
    }
    document.body.classList.toggle('has-cart-pill', totalItems > 0);
    _wmSync();
    cartUI.list.innerHTML = '';

    if (!shoppingCart.length) {
        const empty = document.createElement('p');
        empty.className = 'cart-empty';
        empty.textContent = 'Todavía no has agregado productos al carrito.';
        cartUI.list.appendChild(empty);
        cartUI.summary.textContent = 'Tu carrito está vacío.';
        cartUI.checkout.disabled = true;
        cartUI.clear.disabled = true;
        syncOrderingAvailabilityUI();
        return;
    }

    const topItems = shoppingCart.filter((i) => !i.parentKey);
    const subItemsOf = (key) => shoppingCart.filter((i) => i.parentKey === key);

    const renderCartSubItem = (item) => {
        const row = document.createElement('div');
        row.className = 'cart-item-extra';
        const isComboChild = Boolean(normalizeOrderOptions(item.orderOptions).isComboChild);
        const arrow = document.createElement('span');
        arrow.className = 'cart-item-extra-arrow';
        arrow.textContent = '↳';
        const name = document.createElement('span');
        name.className = 'cart-item-extra-name';
        name.textContent = item.productName;
        const price = document.createElement('span');
        price.className = 'cart-item-extra-price';
        if (isComboChild) {
            const unitPrice = getCartItemUnitPrice(item);
            price.textContent = unitPrice > 0 ? formatCurrency(unitPrice) : 'incluido';
        } else {
            price.textContent = item.unitPrice > 0 ? `+${formatCurrency(item.unitPrice)}` : 'incluido';
        }
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'cart-remove-btn cart-item-extra-del';
        del.setAttribute('aria-label', isComboChild ? 'Quitar combo completo' : 'Quitar extra');
        del.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`;
        if (isComboChild) {
            del.addEventListener('click', () => {
                const parentItem = shoppingCart.find((i) => i.itemKey === item.parentKey);
                if (parentItem) updateCartItemQuantity(item.parentKey, -Number(parentItem.quantity || 1));
            });
        } else {
            del.addEventListener('click', () => updateCartItemQuantity(item.itemKey, -Number(item.quantity || 1)));
        }
        row.appendChild(arrow);
        row.appendChild(name);
        row.appendChild(price);
        row.appendChild(del);
        return row;
    };

    const _cart27 = document.documentElement.classList.contains('wm-modelo');
    topItems.forEach((item) => {
        if (item.isComboEspecial) { cartUI.list.appendChild(renderComboEspecialCartRow(item)); return; }
        const unitPrice = getCartItemUnitPrice(item);
        const originalUnitPrice = getCartItemOriginalUnitPrice(item);
        const subtotal = unitPrice * Number(item.quantity || 0);
        const discountAmount = getCartItemDiscountAmount(item);
        const row = document.createElement('div');
        row.className = 'cart-item';

        const info = document.createElement('div');
        info.className = 'cart-item-info';

        const title = document.createElement('strong');
        title.textContent = item.productName;
        title.className = 'cart-item-title-editable';
        title.title = 'Toca para editar';
        title.addEventListener('click', () => openCartItemEditor(item.itemKey));

        const normalizedType = normalizeOrderOptions(item.orderOptions).type;
        const optionText = getCartOptionLabel(item.categoryName, item.orderOptions, { includeComment: false });
        const option = document.createElement('p');
        option.className = 'cart-item-option';
        const _almSel = normalizeOrderOptions(item.orderOptions).almuerzo;
        if (normalizedType !== 'solo' || _almSel) {
            // Almuerzo: cada elección en su línea (proteína, contorno, ensalada, bebida y arroz)
            option.textContent = _almSel ? optionText.split(' + ').join('\n') : optionText;
            if (_almSel) option.classList.add('cart-item-option-alm');
        }

        const price = document.createElement('div');
        price.className = 'cart-item-price-row';
        if (discountAmount > 0) {
            const origSubtotal = originalUnitPrice * Number(item.quantity || 0);
            const discountPct = Math.round((1 - unitPrice / originalUnitPrice) * 100);
            price.innerHTML = `
                <s class="cart-item-orig-price">${formatCurrency(origSubtotal)}</s>
                <span class="cart-item-discount-pill">-${discountPct}%</span>
                <span class="cart-item-final-price">${formatCurrency(subtotal)}</span>
                <span class="cart-item-savings">Ahorras ${formatCurrency(discountAmount)}</span>`;
        } else {
            // Un solo precio: con 1 unidad solo el valor; con más, "2 × $14.000" y el total aparte.
            price.innerHTML = Number(item.quantity) > 1
                ? `<span class="cart-item-unit">${item.quantity} × ${formatCurrency(unitPrice)}</span><span class="cart-item-final-price">${formatCurrency(subtotal)}</span>`
                : `<span class="cart-item-final-price">${formatCurrency(subtotal)}</span>`;
        }

        const existingComment = String(item.orderOptions?.comment || '').trim();
        const commentBadge = document.createElement('p');
        commentBadge.className = 'cart-item-comment-badge';
        if (existingComment) {
            commentBadge.textContent = `💬 ${existingComment}`;
        } else {
            commentBadge.textContent = '✏️ Personalizar (ej: sin vegetales, salsas aparte)';
            commentBadge.classList.add('cart-item-comment-empty');
        }
        commentBadge.addEventListener('click', () => openCartItemEditor(item.itemKey));

        info.appendChild(title);

        const promoLabel = String(item.orderOptions?.promoLabel || '').trim();
        if (promoLabel) {
            const promoBadge = document.createElement('span');
            promoBadge.className = 'cart-item-promo-badge';
            promoBadge.textContent = `🏷 ${promoLabel}`;
            info.appendChild(promoBadge);
        }
        if (normalizeOrderOptions(item.orderOptions).promo2x1) {
            const avisoBadge = document.createElement('span');
            avisoBadge.className = 'cart-item-promo-badge cart-item-increment-badge';
            avisoBadge.textContent = 'El 2×1 es solo de la hamburguesa: papas y bebida se pagan completas';
            info.appendChild(avisoBadge);
        }
        if (normalizeOrderOptions(item.orderOptions).promo2x1Incremento) {
            const incrementoBadge = document.createElement('span');
            incrementoBadge.className = 'cart-item-promo-badge cart-item-increment-badge';
            incrementoBadge.textContent = `📦 +${formatCurrency(PROMO_2X1_INCREMENTO_AMOUNT)} de empaque (no es el domicilio)`;
            info.appendChild(incrementoBadge);
        }

        if (normalizedType !== 'solo' || _almSel) info.appendChild(option);
        info.appendChild(price);
        info.appendChild(commentBadge);

        const controls = document.createElement('div');
        controls.className = 'cart-item-controls';

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'cart-remove-btn';
        remove.setAttribute('aria-label', 'Quitar producto');
        remove.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`;
        remove.addEventListener('click', () => {
            updateCartItemQuantity(item.itemKey, -Number(item.quantity || 1));
        });

        const qtyRow = document.createElement('div');
        qtyRow.className = 'cart-qty-row';

        const qtyStep = 1;

        const minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'cart-qty-btn';
        minus.textContent = '-';
        minus.addEventListener('click', () => {
            const is2x1_local = normalizeOrderOptions(item.orderOptions).promo2x1 === true;
            if (is2x1_local && Number(item.quantity || 0) <= 2) {
                updateCartItemQuantity(item.itemKey, -Number(item.quantity || 2));
            } else {
                updateCartItemQuantity(item.itemKey, -qtyStep);
            }
        });

        const quantitySpan = document.createElement('span');
        quantitySpan.className = 'cart-qty-value';
        quantitySpan.textContent = String(item.quantity);

        const plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'cart-qty-btn';
        plus.textContent = '+';
        plus.addEventListener('click', () => {
            updateCartItemQuantity(item.itemKey, qtyStep);
        });

        qtyRow.appendChild(minus);
        qtyRow.appendChild(quantitySpan);
        qtyRow.appendChild(plus);

        controls.appendChild(remove);
        controls.appendChild(qtyRow);

        row.appendChild(info);
        row.appendChild(controls);
        // Adiciones y salsas dentro de la misma tarjeta del producto (Johan, 27 dic)
        const _subs = subItemsOf(item.itemKey);
        if (_subs.length) {
            const subsWrap = document.createElement('div');
            subsWrap.className = 'cart-item-subs';
            _subs.forEach((sub) => subsWrap.appendChild(renderCartSubItem(sub)));
            row.appendChild(subsWrap);
        }
        if (_cart27) _cart27ArmarFila(row, item, { info, price, controls, qtyRow, remove, commentBadge, option, existingComment });
        cartUI.list.appendChild(row);
    });
    if (_cart27) _cart27Sugeridos(topItems);

    const cartDiscountTotal = getCartDiscountTotalAmount();
    const refCount = topItems.length;
    // Resumen claro: productos, domicilio (si es a domicilio) y total que de verdad se cobra.
    const _cartSub = getCartTotalAmount();
    const _esDom = !(typeof _wm !== 'undefined' && _wm && _wm.mode === 'pickup');
    const _feeConocida = _esDom && typeof _wm !== 'undefined' && _wm && _wm.loc && typeof _wmFee === 'function' ? _wmFee(_wm.loc) : null;
    const _feeCart = _esDom ? (_feeConocida > 0 ? _feeConocida : DELIVERY_FEE_AMOUNT) : 0;
    const _lineas = [
        `<span>${totalItems} producto${totalItems === 1 ? '' : 's'}</span><b>${formatCurrency(_cartSub)}</b>`,
        cartDiscountTotal > 0 ? `<span>Descuento</span><b>-${formatCurrency(cartDiscountTotal)}</b>` : '',
        _esDom ? `<span>Domicilio${_feeConocida > 0 ? '' : ' (aprox.)'}</span><b>${formatCurrency(_feeCart)}</b>` : `<span>Recoges en el local</span><b>$ 0</b>`,
        `<span class="cs-tot">Total</span><b class="cs-tot">${formatCurrency(_cartSub + _feeCart)}</b>`
    ].filter(Boolean);
    cartUI.summary.classList.add('cart-sum-2027');
    cartUI.summary.innerHTML = _lineas.map((l) => `<span class="cs-row">${l}</span>`).join('');
    if (_cart27) _cart27Cabecera(totalItems, _esDom, _cartSub + _feeCart);
    cartUI.checkout.disabled = !shoppingCart.length;
    cartUI.clear.disabled = false;
    syncOrderingAvailabilityUI();
}

/* ===== CARRITO 27 DIC 2026 (Johan aprobó la vista previa "así como está") =====
   Cabecera marrón con la dirección, foto de cada producto, adiciones bajo el nombre,
   fila de abajo con cantidad, nota y papelera, "¿Le sumas algo?" y total grande. */
function _cart27Foto(item) {
    const nombre = String(item.productName || '');
    const prods = latestProducts || [];
    const k = (t) => normalizeCategoryKey(t || '');
    const cands = [nombre, nombre.split(' - ')[0], nombre.split('+')[0], nombre.split('|')[0]].map((t) => k(String(t).trim()));
    let prod = null;
    for (const c of cands) {
        prod = prods.find((p) => k(p.nombre) === c && k(p.categoria) === k(item.categoryName)) || prods.find((p) => k(p.nombre) === c);
        if (prod) break;
    }
    return prod ? String(prod.imagen_url || prod.image_url || '').trim() : '';
}

// 27 dic 2026, Johan: las salsas para llevar y la nota del cliente van separadas. Las salsas se
// guardan cortas ("Para llevar: BBQ, Ajo") y la nota aparte; el ticket de Fodexa las pone en
// renglones distintos porque van unidas con " | ".
const _RE_SALSAS_LLEVAR = /^\s*(?:salsas\s+(?:artesanales\s+)?)?para\s+llevar:\s*/i;
function _separarNotaSalsas(comment) {
    const partes = String(comment || '').split(/\s+(?:\||·)\s+/).map((x) => x.trim()).filter(Boolean);
    let salsas = '';
    const resto = [];
    partes.forEach((x) => { if (!salsas && _RE_SALSAS_LLEVAR.test(x)) salsas = x.replace(_RE_SALSAS_LLEVAR, '').trim(); else resto.push(x); });
    return { salsas, nota: resto.join(' · ') };
}
function _unirNotaSalsas(salsas, nota) {
    return [salsas ? `Para llevar: ${salsas}` : '', String(nota || '').trim()].filter(Boolean).join(' | ');
}

function _cart27ArmarFila(row, item, parts) {
    const { info, price, controls, qtyRow, remove, commentBadge, existingComment } = parts;
    row.classList.add('ci27');
    const top = document.createElement('div');
    top.className = 'ci27-top';
    const src = _cart27Foto(item);
    if (src) {
        const img = document.createElement('img');
        img.className = 'ci27-img';
        img.alt = '';
        img.loading = 'lazy';
        img.src = src;
        img.onerror = () => img.remove();
        top.appendChild(img);
    }
    // 27 dic 2026, Johan: las adiciones van en su propia franja debajo del producto, una por
    // línea, con el precio en la misma columna que el precio del producto.
    const subs = row.querySelector(':scope > .cart-item-subs');
    if (subs) subs.classList.add('ci27-subs');
    if (price && price.parentNode === info) info.removeChild(price);
    top.appendChild(info);
    price.classList.add('ci27-price');
    top.appendChild(price);
    const { salsas, nota } = _separarNotaSalsas(existingComment);
    if (salsas || (!item.parentKey && _fichaAplica(item.categoryName, item.orderOptions))) {
        const sl = document.createElement('span');
        sl.className = 'ci27-llevar' + (salsas ? '' : ' ci27-llevar-vacio');
        sl.textContent = salsas ? `🥫 Para llevar: ${salsas}` : '🥫 Elegir salsas para llevar';
        sl.setAttribute('role', 'button');
        sl.tabIndex = 0;
        // 27 dic 2026, Johan: tocar "Para llevar" abre la ventana de salsas, no la de nota.
        const abrir = (ev) => { ev.stopPropagation(); ev.preventDefault(); _abrirSalsasLlevar(item.itemKey); };
        sl.addEventListener('click', abrir);
        sl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') abrir(ev); });
        info.appendChild(sl);
    }
    // 27 dic 2026, Johan: "Nota" pasa a "Personalizar" (quitar vegetales, salsas aparte, etc.).
    commentBadge.textContent = nota ? `✏️ ${nota}` : '✏️ Personalizar';
    commentBadge.classList.toggle('cart-item-comment-empty', !nota);
    commentBadge.classList.add('ci27-nota');
    controls.classList.add('ci27-bot');
    controls.innerHTML = '';
    controls.appendChild(qtyRow);
    controls.appendChild(commentBadge);
    controls.appendChild(remove);
    row.innerHTML = '';
    row.appendChild(top);
    if (subs) row.appendChild(subs);
    row.appendChild(controls);
}

function _cart27Sugeridos(topItems) {
    const k = (t) => normalizeCategoryKey(t || '');
    const enCarrito = (shoppingCart || []).map((i) => k(i.productName) + ' ' + k(i.categoryName)).join(' | ');
    const yaPapas = /papas/.test(enCarrito) || (topItems || []).some((i) => /papas/.test(k(getCartOptionLabel(i.categoryName, i.orderOptions, { includeComment: false }))));
    const yaBebida = /bebida|coca|postobon|hit|agua|golden|maltin/.test(enCarrito);
    const activos = (latestProducts || []).filter((p) => String(p.estado || '').trim() !== 'paused' && resolveProductDisplayPrice(p) > 0);
    const sug = [];
    if (!yaPapas) {
        const papas = activos.filter((p) => /papas/.test(k(p.nombre)) && isEntradasCategory(p.categoria || '')).sort((a, b) => resolveProductDisplayPrice(a) - resolveProductDisplayPrice(b))[0];
        if (papas) sug.push({ p: papas, e: '🍟' });
    }
    if (!yaBebida) {
        const beb = activos.filter((p) => /bebida/.test(k(p.categoria)));
        const coca = beb.find((p) => /coca/.test(k(p.nombre)) && /400/.test(k(p.nombre))) || beb.sort((a, b) => resolveProductDisplayPrice(a) - resolveProductDisplayPrice(b)).find((p) => resolveProductDisplayPrice(p) >= 4000);
        if (coca) sug.push({ p: coca, e: '🥤' });
    }
    if (!sug.length || !(shoppingCart || []).length) return;
    const box = document.createElement('div');
    box.className = 'ci27-more';
    box.innerHTML = '<p class="ci27-more-t">¿Le sumas algo?</p><div class="ci27-more-rw"></div>';
    const rw = box.querySelector('.ci27-more-rw');
    sug.forEach(({ p, e }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ci27-mini';
        b.innerHTML = `<span class="ci27-mini-e">${e}</span><span class="ci27-mini-t">${escapeXml(String(p.nombre || ''))}<b>${formatCurrency(resolveProductDisplayPrice(p))}</b></span><span class="ci27-mini-a">+</span>`;
        b.addEventListener('click', () => {
            _hapticTap();
            closeCartDrawer();
            // Se abre igual que desde el menú: mismo botón +, misma ventana del producto.
            setTimeout(() => {
                const nombre = String(p.nombre || '');
                const btn = Array.from(document.querySelectorAll('#menuCarouselScreen .pcm-add-btn')).find((x) => x.getAttribute('aria-label') === 'Agregar ' + nombre);
                if (btn) btn.click();
                else _abrirFichaProducto(nombre, String(p.categoria || ''), null, {});
            }, 260);
        });
        rw.appendChild(b);
    });
    cartUI.list.appendChild(box);
}

function _cart27Cabecera(totalItems, esDom, total) {
    const title = cartUI.drawer.querySelector('.cart-drawer-title');
    if (title) title.textContent = 'Tu pedido';
    if (cartUI.hdrSub) cartUI.hdrSub.textContent = totalItems ? `${totalItems} producto${totalItems === 1 ? '' : 's'}` : 'Aún no tienes productos';
    const d = cartUI.hdrDeliv;
    if (d) {
        let txt;
        if (!esDom) txt = `🥡 <b>Recoges en el restaurante</b>`;
        else if (typeof _wm !== 'undefined' && _wm && _wm.loc) txt = `🛵 <b>Domicilio a ${escapeXml([_wm.loc.address || 'tu ubicación', _wm.loc.barrio].filter(Boolean).join(', '))}</b><em>Cambiar</em>`;
        else if (typeof _wm !== 'undefined' && _wm && _wm.textOnly) txt = `🛵 <b>Domicilio a ${escapeXml(String(_wm.textOnly.address || ''))}</b><em>Cambiar</em>`;
        else txt = `🛵 <b>Toca para poner tu dirección</b><em>Poner</em>`;
        d.innerHTML = txt;
        d.hidden = !(typeof _wm !== 'undefined' && _wm && _wm.ui);
        if (!d.dataset.bound) {
            d.dataset.bound = '1';
            d.addEventListener('click', () => {
                if (!(_wm && _wm.ui) || _wm.mode !== 'delivery') return;
                closeCartDrawer();
                setTimeout(() => _wm.ui.loc.click(), 260);
            });
        }
    }
    if (cartUI.checkout) cartUI.checkout.dataset.openLabel = shoppingCart.length ? `Enviar pedido · ${formatCurrency(total)}` : 'Enviar pedido';
    const cont = cartUI.continue && cartUI.continue.querySelector('.cbtn-lbl');
    if (cont) cont.textContent = 'Seguir comprando';
    const clr = cartUI.clear && cartUI.clear.querySelector('.cbtn-lbl');
    if (clr) clr.textContent = 'Vaciar carrito';
}

/* ===== EDITOR DE ITEM DEL CARRITO ===== */

function _getCartItemProductData(productName) {
    const baseName = String(productName || '').split('+')[0].trim().toLowerCase();
    return (latestProducts || []).find(p =>
        String(p.nombre || p.name || '').trim().toLowerCase() === baseName
    ) || null;
}

// 27 dic 2026, Johan: cambios típicos que el cliente marca en "Personalizar".
// Solo salen los que aplican según lo que lleva el producto (su descripción del menú).
// Roal no usa cebolla, así que no hay "Sin cebolla". La salsa de tomate no cuenta como tomate.
const MODS_PERSONALIZAR = ['Sin vegetales', 'Sin lechuga', 'Sin tomate', 'Sin salsas', 'Salsas aparte'];
const MODS_SEP = ' · ';
function _productoDeItem(item) {
    const nombre = String(item && item.productName || '').split('+')[0].trim().toLowerCase();
    const cat = normalizeCategoryKey(item && item.categoryName || '');
    const lista = latestProducts || [];
    const igual = (p, n) => String(p.nombre || p.name || '').trim().toLowerCase() === n;
    const base = nombre.split(' - ')[0].trim();
    return lista.find((p) => igual(p, nombre) && (!cat || normalizeCategoryKey(p.categoria || '') === cat))
        || lista.find((p) => igual(p, nombre))
        || lista.find((p) => igual(p, base) && (!cat || normalizeCategoryKey(p.categoria || '') === cat))
        || lista.find((p) => igual(p, base)) || null;
}
function _modsDelProducto(item) {
    const p = _productoDeItem(item);
    const d = String((p && (p.descripcion || p.description)) || '').toLowerCase();
    const mods = [];
    if (/vegetal|lechuga/.test(d)) mods.push('Sin vegetales', 'Sin lechuga', 'Sin tomate');
    if (/salsa|mayonesa/.test(d)) {
        mods.push('Sin salsas');
        if (!/salsas? aparte/.test(d)) mods.push('Salsas aparte');
    }
    return mods;
}
function _separarMods(nota) {
    const partes = String(nota || '').split(MODS_SEP).map((s) => s.trim()).filter(Boolean);
    const mods = [];
    const resto = [];
    partes.forEach((s) => {
        const m = MODS_PERSONALIZAR.find((x) => x.toLowerCase() === s.toLowerCase());
        if (m && !mods.includes(m)) mods.push(m); else resto.push(s);
    });
    return { mods, texto: resto.join(MODS_SEP) };
}
// Une las casillas de cambios: "Sin vegetales" incluye lechuga y tomate; "Sin salsas" y "Salsas aparte" no van juntas.
function _ligarCasillasMods(boxes) {
    const val = (m) => boxes.find((b) => b.value === m);
    const on = (m) => !!(val(m) && val(m).checked);
    const sync = (cambio) => {
        if (cambio && cambio.checked && cambio.value === 'Sin salsas' && val('Salsas aparte')) val('Salsas aparte').checked = false;
        if (cambio && cambio.checked && cambio.value === 'Salsas aparte' && val('Sin salsas')) val('Sin salsas').checked = false;
        if (on('Sin vegetales')) ['Sin lechuga', 'Sin tomate'].forEach((m) => { if (val(m)) val(m).checked = false; });
        boxes.forEach((b) => {
            b.disabled = on('Sin vegetales') && (b.value === 'Sin lechuga' || b.value === 'Sin tomate');
            const lab = b.closest('label');
            if (lab) { lab.classList.toggle('on', b.checked); lab.classList.toggle('off', b.disabled); }
        });
    };
    boxes.forEach((b) => b.addEventListener('change', () => sync(b)));
    sync(null);
}
function _unirMods(mods, texto) {
    const orden = MODS_PERSONALIZAR.filter((m) => (mods || []).includes(m));
    return orden.concat(String(texto || '').trim() ? [String(texto).trim()] : []).join(MODS_SEP);
}

function openCartItemEditor(itemKey) {
    const item = shoppingCart.find(e => e.itemKey === itemKey);
    if (!item) return;

    // Si el producto tiene variantes → abrir selector de variantes en lugar del editor de comentario
    const baseProductName = String(item.productName || '').trim();
    const baseCategoryName = String(item.categoryName || '').trim();
    const prodEntry = latestProducts.find((p) =>
        normalizeCategoryKey(p.nombre || '') === normalizeCategoryKey(baseProductName) &&
        normalizeCategoryKey(p.categoria || '') === normalizeCategoryKey(baseCategoryName)
    );
    if (prodEntry && Array.isArray(prodEntry.variantes) && prodEntry.variantes.length > 0) {
        openPublicVariantesModal(baseProductName, baseCategoryName, null, prodEntry.variantes, normalizeOrderOptions(item.orderOptions), itemKey);
        return;
    }
    const _biEdit = prodEntry?.bebida_incluida;
    if (_biEdit?.activo && _biEdit?.bebida_ref_id) {
        openPublicBebidaModal(baseProductName, baseCategoryName, null, _biEdit, normalizeOrderOptions(item.orderOptions), itemKey);
        return;
    }

    const productData = _getCartItemProductData(item.productName);
    const prodAcomp = productData && productData.acompanantes;
    const hasAcomp = prodAcomp && prodAcomp.activo && Array.isArray(prodAcomp.ids) && prodAcomp.ids.length > 0;

    // Obtener opciones de acompañantes disponibles para este producto
    let acompOptions = [];
    if (hasAcomp) {
        const cfg = publicUpgradesConfig || null;
        if (cfg && Array.isArray(cfg.opciones)) {
            acompOptions = cfg.opciones.filter(o => o.activo && prodAcomp.ids.includes(o.id));
        }
    }

    // Eliminar sheet previo si existe
    const existing = document.getElementById('cartItemEditorSheet');
    if (existing) existing.remove();

    const _notaSal = _separarNotaSalsas(item.orderOptions?.comment);
    const currentComment = _notaSal.nota;
    // Cambios marcados que ya traía + los que aplican a este producto (siempre se muestran los ya marcados).
    const _modsAct = _separarMods(currentComment);
    const _modsDisp = MODS_PERSONALIZAR.filter((m) => _modsDelProducto(item).includes(m) || _modsAct.mods.includes(m));

    // Detectar acompañante actualmente seleccionado (si el nombre contiene "+")
    const currentUpgradeNote = item.productName.includes('+')
        ? item.productName.split('+').slice(1).join('+').trim()
        : '';

    const sheet = document.createElement('div');
    sheet.id = 'cartItemEditorSheet';
    sheet.className = 'cie-overlay';
    sheet.innerHTML = `
        <div class="cie-sheet">
            <div class="cie-header">
                <span class="cie-product-name">Personaliza tu ${escapeHtml(String(item.productName || '').split('+')[0].split(' - ')[0].trim())}</span>
                <button type="button" class="cie-close-btn" id="cieCloseBtn">✕</button>
            </div>
            <div class="cie-body">
                ${acompOptions.length > 0 ? `
                <div class="cie-section">
                    <p class="cie-section-label">Acompañante</p>
                    <div class="cie-acomp-list" id="cieAcompList">
                        <label class="cie-acomp-item ${!currentUpgradeNote ? 'is-selected' : ''}">
                            <input type="radio" name="cieAcomp" value="" ${!currentUpgradeNote ? 'checked' : ''}>
                            <span class="cie-acomp-name">Sin acompañante</span>
                            <span class="cie-acomp-price">—</span>
                        </label>
                        ${acompOptions.map(o => {
                            const sel = currentUpgradeNote && currentUpgradeNote.toLowerCase().includes(String(o.nombre || '').toLowerCase());
                            return `<label class="cie-acomp-item ${sel ? 'is-selected' : ''}">
                                <input type="radio" name="cieAcomp" value="${o.id}" data-nombre="${escapeHtml(o.nombre)}" data-precio="${o.precio || 0}" ${sel ? 'checked' : ''}>
                                <span class="cie-acomp-name">${escapeHtml(o.nombre)}</span>
                                <span class="cie-acomp-price">${Number(o.precio || 0) > 0 ? '+' + formatCurrency(Number(o.precio)) : 'Incluido'}</span>
                            </label>`;
                        }).join('')}
                    </div>
                </div>` : ''}
                ${_modsDisp.length ? `
                <div class="cie-section">
                    <p class="cie-section-label">¿Cómo lo quieres? <span>(marca los cambios)</span></p>
                    <div class="cie-mods" id="cieMods">
                        ${_modsDisp.map((m) => `<label class="cie-mod${_modsAct.mods.includes(m) ? ' on' : ''}"><input type="checkbox" value="${escapeHtml(m)}"${_modsAct.mods.includes(m) ? ' checked' : ''}><span>${escapeHtml(m)}</span></label>`).join('')}
                    </div>
                </div>` : ''}
                <div class="cie-section">
                    <p class="cie-section-label">¿Otro cambio? <span>(opcional)</span></p>
                    <textarea id="cieCommentTA" class="cie-comment-ta" maxlength="120" placeholder="Ej: bien cocida, extra picante">${escapeHtml(_modsAct.texto)}</textarea>
                    <p class="cie-char-count" id="cieCharCount">${_modsAct.texto.length}/120</p>
                </div>
            </div>
            <div class="cie-footer">
                <button type="button" class="cie-save-btn" id="cieSaveBtn">Guardar cambios</button>
            </div>
        </div>
    `;

    document.body.appendChild(sheet);
    requestAnimationFrame(() => sheet.classList.add('is-open'));

    // Highlight radio seleccionado al cambiar
    sheet.querySelectorAll('input[name="cieAcomp"]').forEach(radio => {
        radio.addEventListener('change', () => {
            sheet.querySelectorAll('.cie-acomp-item').forEach(el => el.classList.remove('is-selected'));
            radio.closest('.cie-acomp-item').classList.add('is-selected');
        });
    });

    // Casillas de cambios (misma lógica que en la ventana del producto)
    const modBoxes = Array.from(sheet.querySelectorAll('#cieMods input'));
    _ligarCasillasMods(modBoxes);

    // Contador de caracteres
    const ta = sheet.querySelector('#cieCommentTA');
    const charCount = sheet.querySelector('#cieCharCount');
    if (ta && charCount) {
        ta.addEventListener('input', () => { charCount.textContent = `${ta.value.length}/120`; });
    }

    // Cerrar
    const closeSheet = () => {
        sheet.classList.remove('is-open');
        _popGenericModal(closeSheet);
        setTimeout(() => sheet.remove(), 280);
    };
    sheet.querySelector('#cieCloseBtn').addEventListener('click', closeSheet);
    sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

    // Guardar
    sheet.querySelector('#cieSaveBtn').addEventListener('click', () => {
        const modsMarcados = modBoxes.filter((b) => b.checked).map((b) => b.value);
        const newComment = _unirNotaSalsas(_notaSal.salsas, _unirMods(modsMarcados, ta ? ta.value.trim() : ''));
        const selectedRadio = sheet.querySelector('input[name="cieAcomp"]:checked');
        const newAcompId = selectedRadio ? selectedRadio.value : '';
        const newAcompNombre = selectedRadio ? (selectedRadio.dataset.nombre || '') : '';
        const newAcompPrecio = selectedRadio ? Number(selectedRadio.dataset.precio || 0) : 0;

        _saveCartItemEdit(itemKey, newComment, newAcompId, newAcompNombre, newAcompPrecio);
        closeSheet();
    });
    _pushGenericModal(closeSheet);
}

function _saveCartItemEdit(itemKey, newComment, newAcompId, newAcompNombre, newAcompPrecio) {
    const idx = shoppingCart.findIndex(e => e.itemKey === itemKey);
    if (idx === -1) return;
    const item = shoppingCart[idx];
    const savedQty = Number(item.quantity || 1);

    // Reconstruir nombre base (sin acompañante previo)
    const baseName = String(item.productName || '').split('+')[0].trim();
    const newProductName = newAcompId && newAcompNombre
        ? `${baseName} + ${newAcompNombre}`
        : baseName;

    const newOptions = {
        ...item.orderOptions,
        comment: newComment,
        upgradeHandled: Boolean(newAcompId),
        upgradeExtra: newAcompPrecio
    };

    const baseUnitPrice = resolveCartUnitPrice(baseName, item.categoryName, newOptions);
    const newUnitPrice = baseUnitPrice + newAcompPrecio;
    const newKey = getCartItemKey(newProductName, item.categoryName, newOptions);

    // Verificar si ya existe un item con la misma clave (evitar duplicado)
    const existingDup = shoppingCart.find((e, i) => e.itemKey === newKey && i !== idx);
    if (existingDup) {
        existingDup.quantity = Number(existingDup.quantity || 0) + savedQty;
        shoppingCart.splice(idx, 1);
    } else {
        shoppingCart[idx] = {
            ...item,
            itemKey: newKey,
            productName: newProductName,
            orderOptions: newOptions,
            unitPrice: newUnitPrice
        };
    }
    _moverAdiciones(itemKey, existingDup ? existingDup.itemKey : newKey);

    saveCartState();
    renderCartUI();
}

// 27 dic 2026: si la clave de un producto cambia (nota, salsas), sus adiciones lo siguen.
function _moverAdiciones(viejaKey, nuevaKey) {
    if (!viejaKey || !nuevaKey || viejaKey === nuevaKey) return;
    shoppingCart.forEach((e) => {
        if (e.parentKey !== viejaKey) return;
        e.parentKey = nuevaKey;
        if (String(e.itemKey || '').startsWith(viejaKey + '::')) e.itemKey = nuevaKey + e.itemKey.slice(viejaKey.length);
    });
}

// 27 dic 2026, Johan: ventana propia para elegir o cambiar las salsas para llevar de un producto
// del carrito (la misma de la ficha del producto: hasta 2, gratis). La nota no se toca.
function _abrirSalsasLlevar(itemKey) {
    const item = shoppingCart.find((e) => e.itemKey === itemKey);
    if (!item) return;
    document.getElementById('wmSalsasLlevar')?.remove();
    const actual = _separarNotaSalsas(item.orderOptions?.comment);
    const elegidas = actual.salsas ? actual.salsas.split(/\s*,\s*/).filter((x) => FICHA_SALSAS.includes(x)) : [];
    const ov = document.createElement('div');
    ov.id = 'wmSalsasLlevar';
    ov.className = 'wm-ficha';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Salsas para llevar');
    ov.innerHTML = `
        <div class="wf-fondo" data-cerrar></div>
        <div class="wf-panel">
            <button type="button" class="wf-x" data-cerrar aria-label="Cerrar">×</button>
            <h3 class="wf-tit">Salsas para llevar</h3>
            <p class="wf-desc">${escapeHtml(String(item.productName || ''))} · Elige hasta ${FICHA_SALSAS_MAX}, son gratis.</p>
            <div class="wf-salsas">${FICHA_SALSAS.map((x) => `<label class="wf-opt wf-salsa"><input type="checkbox" data-salsa="${escapeHtml(x)}"><span class="wf-opt-nom">${escapeHtml(x)}</span><span class="wf-opt-pre">Gratis</span></label>`).join('')}</div>
            <div class="wf-pie"><button type="button" class="wf-agregar" data-guardar>Guardar salsas</button></div>
        </div>`;
    const pintar = () => {
        const llenas = elegidas.length >= FICHA_SALSAS_MAX;
        ov.querySelectorAll('[data-salsa]').forEach((c) => {
            c.checked = elegidas.includes(c.dataset.salsa);
            c.disabled = !c.checked && llenas;
            c.closest('.wf-opt').classList.toggle('on', c.checked);
            c.closest('.wf-opt').classList.toggle('off', c.disabled);
        });
    };
    ov.querySelectorAll('[data-salsa]').forEach((c) => c.addEventListener('change', () => {
        const i = elegidas.indexOf(c.dataset.salsa);
        if (c.checked && i < 0 && elegidas.length < FICHA_SALSAS_MAX) elegidas.push(c.dataset.salsa);
        if (!c.checked && i >= 0) elegidas.splice(i, 1);
        pintar();
    }));
    let cerrado = false;
    const cerrar = () => {
        if (cerrado) return; cerrado = true;
        ov.classList.add('sale');
        setTimeout(() => ov.remove(), 220);
        _popGenericModal(cerrar);
        syncBodyScrollLock();
    };
    ov.querySelectorAll('[data-cerrar]').forEach((el) => el.addEventListener('click', cerrar));
    ov.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(); });
    ov.querySelector('[data-guardar]').addEventListener('click', () => {
        const idx = shoppingCart.findIndex((e) => e.itemKey === itemKey);
        if (idx >= 0) {
            const it = shoppingCart[idx];
            const opts = { ...it.orderOptions, comment: _unirNotaSalsas(elegidas.join(', '), actual.nota) };
            const nuevaKey = getCartItemKey(it.productName, it.categoryName, opts);
            const dup = shoppingCart.find((e, i) => e.itemKey === nuevaKey && i !== idx);
            if (dup) { dup.quantity = Number(dup.quantity || 0) + Number(it.quantity || 1); shoppingCart.splice(idx, 1); }
            else shoppingCart[idx] = { ...it, itemKey: nuevaKey, orderOptions: opts };
            _moverAdiciones(itemKey, dup ? dup.itemKey : nuevaKey);
            saveCartState();
            renderCartUI();
        }
        cerrar();
    });
    document.body.appendChild(ov);
    _pushGenericModal(cerrar);
    syncBodyScrollLock();
    pintar();
}

/* ===== FIN EDITOR DE ITEM DEL CARRITO ===== */

function initCartUI() {
    if (cartUI) {
        renderCartUI();
        return;
    }

    loadCartState();

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'cart-pill';
    pill.setAttribute('aria-label', 'Ver carrito');
    pill.innerHTML = `
        <span class="cart-pill-left">
            <span class="cart-pill-badge">0</span>
            <span class="cart-pill-label">0 productos</span>
        </span>
        <span class="cart-pill-total">$0</span>
    `;
    // La pildora flotante ya no se agrega al DOM (Fase 5: el contador de productos ahora vive en
    // el icono de carrito de la barra superior, #topCartBadge) — se sigue construyendo el objeto
    // "pill" y sus referencias por si algo mas los usa, pero nunca queda visible.

    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';

    const drawer = document.createElement('aside');
    drawer.className = 'cart-drawer liquid-glass';
    drawer.innerHTML = `
        <div class="cart-drawer-header">
            <div>
                <h3 class="cart-drawer-title">Tu carrito</h3>
                <small class="cart-hdr-sub" id="cartHdrSub"></small>
            </div>
            <button type="button" class="cart-close-btn" aria-label="Cerrar carrito">&times;</button>
            <button type="button" class="cart-hdr-deliv" id="cartHdrDeliv" hidden></button>
        </div>
        <div class="cart-items" id="cartItems"></div>
        <div class="cart-drawer-footer">
            <p class="cart-summary" id="cartSummary"></p>
            <div class="cart-action-bar">
                <button type="button" class="cart-continue-btn" id="cartContinueBtn">
                    <svg class="cbtn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                    <span class="cbtn-lbl">Menú</span>
                </button>
                <button type="button" class="cart-checkout-btn" id="cartCheckoutBtn">
                    <svg class="cbtn-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.115.549 4.1 1.51 5.833L0 24l6.334-1.494A11.927 11.927 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>
                    <span class="cbtn-lbl">Enviar pedido</span>
                </button>
                <button type="button" class="cart-clear-btn" id="cartClearBtn">
                    <svg class="cbtn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                    <span class="cbtn-lbl">Vaciar</span>
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    cartUI = {
        pill,
        badge: pill.querySelector('.cart-pill-badge'),
        pillLabel: pill.querySelector('.cart-pill-label'),
        pillTotal: pill.querySelector('.cart-pill-total'),
        overlay,
        drawer,
        close: drawer.querySelector('.cart-close-btn'),
        list: drawer.querySelector('#cartItems'),
        summary: drawer.querySelector('#cartSummary'),
        continue: drawer.querySelector('#cartContinueBtn'),
        checkout: drawer.querySelector('#cartCheckoutBtn'),
        clear: drawer.querySelector('#cartClearBtn'),
        hdrSub: drawer.querySelector('#cartHdrSub'),
        hdrDeliv: drawer.querySelector('#cartHdrDeliv')
    };

    pill.addEventListener('click', openCartDrawer);
    overlay.addEventListener('click', closeCartDrawer);
    cartUI.close.addEventListener('click', closeCartDrawer);
    cartUI.continue.addEventListener('click', closeCartDrawer);
    cartUI.checkout.addEventListener('click', checkoutCart);
    cartUI.clear.addEventListener('click', clearCart);

    renderCartUI();
}

function closeComboChoiceModal() {
    const modal = document.getElementById('combo-choice-modal');
    if (modal) {
        modal.remove();
        _popGenericModal(closeComboChoiceModal);
    }
    document.body.style.overflow = 'auto';
}

function createOrderCommentField(productName = '', categoryName = '') {
    const wrap = document.createElement('label');
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '8px';

    const title = document.createElement('span');
    title.textContent = 'Comentario para tu pedido';
    title.style.color = '#1B120B';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '0.98rem';

    const textarea = document.createElement('textarea');
    textarea.rows = 3;
    // La categoría mezcla bebidas y adicionales, y hay combos con bebida: exigir ambas cosas.
    const productKey = normalizeCategoryKey(productName);
    const isBeverage = isBebidasYAdicionalesCategory(categoryName)
        && !productKey.includes('adicion')
        && /\b(bebidas?|jugos?|gaseosas?|aguas?|hit)\b/.test(productKey);
    textarea.placeholder = isBeverage
        ? 'Ej: sin azúcar, bien frío'
        : 'Ej: sin salsas, sin vegetales, bien tostado';
    textarea.style.width = '100%';
    textarea.style.padding = '12px 14px';
    textarea.style.borderRadius = '12px';
    textarea.style.border = '1px solid rgba(140, 90, 44, 0.24)';
    textarea.style.background = '#fffdfa';
    textarea.style.color = '#1B120B';
    textarea.style.fontSize = '0.96rem';
    textarea.style.fontFamily = 'Roboto, sans-serif';
    textarea.style.resize = 'vertical';
    textarea.style.minHeight = '84px';

    wrap.appendChild(title);
    wrap.appendChild(textarea);

    return { wrap, textarea };
}

function openImageOptionModal(productName, categoryName, buttonId, extraOptions = {}, modalConfig = {}) {
    const optionItems = Array.isArray(modalConfig.optionItems) ? modalConfig.optionItems : [];
    if (!optionItems.length) {
        openProductCommentModal(productName, categoryName, buttonId, extraOptions);
        return;
    }

    closeComboChoiceModal();

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 460px)';
    card.style.maxHeight = '86vh';
    card.style.overflowY = 'auto';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar seleccion de opcion');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const description = document.createElement('p');
    description.textContent = modalConfig.description || 'Selecciona la opcion que quieres agregar a tu carrito.';
    description.style.margin = '0';
    description.style.textAlign = 'center';
    description.style.lineHeight = '1.45';
    description.style.color = '#1B120B';

    const optionButtons = document.createElement('div');
    optionButtons.style.display = 'grid';
    optionButtons.style.gridTemplateColumns = '1fr';
    optionButtons.style.gap = '10px';

    const commentField = createOrderCommentField(productName, categoryName);

    optionItems.forEach((optionItem) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${optionItem.label} - ${optionItem.price}`;
        button.style.minHeight = '50px';
        button.style.padding = '10px 14px';
        button.style.borderRadius = '12px';
        button.style.border = '1px solid rgba(140, 90, 44, 0.24)';
        button.style.background = 'rgba(255, 247, 235, 0.92)';
        button.style.color = '#1B120B';
        button.style.fontFamily = 'Oswald, sans-serif';
        button.style.fontSize = '0.95rem';
        button.style.lineHeight = '1.2';
        button.style.cursor = 'pointer';
        button.addEventListener('click', () => {
            closeComboChoiceModal();
            addItemToCart(`${productName} - ${optionItem.label}`, categoryName, {
                ...extraOptions,
                type: 'solo',
                staticPrice: parseLocalizedPrice(optionItem.price),
                comment: commentField.textarea.value
            }, buttonId);
        });
        optionButtons.appendChild(button);
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(optionButtons);
    card.appendChild(commentField.wrap);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function openProductCommentModal(productName, categoryName, buttonId, extraOptions = {}) {
    closeComboChoiceModal();

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 430px)';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar comentario del pedido');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const category = document.createElement('p');
    category.textContent = categoryName;
    category.style.margin = '-4px 0 0';
    category.style.textAlign = 'center';
    category.style.fontFamily = 'Oswald, sans-serif';
    category.style.fontSize = '0.95rem';
    category.style.letterSpacing = '0.08em';
    category.style.textTransform = 'uppercase';
    category.style.color = '#8b5527';

    const description = document.createElement('p');
    description.textContent = 'Si quieres, agrega una indicacion especial para este producto.';
    description.style.margin = '0';
    description.style.textAlign = 'center';
    description.style.lineHeight = '1.45';
    description.style.color = '#1B120B';

    const commentField = createOrderCommentField(productName, categoryName);

    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.textContent = 'Enviar a mi carrito';
    confirmButton.style.minHeight = '52px';
    confirmButton.style.borderRadius = '14px';
    confirmButton.style.border = 'none';
    confirmButton.style.background = 'linear-gradient(135deg, #FE6B00, #FE6B00)';
    confirmButton.style.color = '#fff7ef';
    confirmButton.style.fontFamily = 'Oswald, sans-serif';
    confirmButton.style.fontSize = '1.02rem';
    confirmButton.style.cursor = 'pointer';
    confirmButton.addEventListener('click', () => {
        closeComboChoiceModal();
        addItemToCart(productName, categoryName, {
            ...extraOptions,
            type: 'solo',
            comment: commentField.textarea.value
        }, buttonId);
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(category);
    card.appendChild(description);
    card.appendChild(commentField.wrap);
    card.appendChild(confirmButton);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function getEntradaOptions(productName) {
    const normalizedProduct = normalizeCategoryKey(productName);

    if (normalizedProduct.includes('papas')) {
        return [
            { label: 'Pequeña (150 gr.)', price: '7.000' },
            { label: 'Mediana (300 gr.)', price: '11.000' },
            { label: 'Grande (450 gr.)', price: '16.000' }
        ];
    }

    if (normalizedProduct.includes('teque')) {
        return [
            { label: 'X5 unidades', price: '11.000' },
            { label: 'X10 unidades', price: '20.000' }
        ];
    }

    return [];
}

function getBebidasYAdicionalesOptions(productName) {
    const normalizedProduct = normalizeCategoryKey(productName);

    if (normalizedProduct.includes('adicion')) {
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

    if (normalizedProduct.includes('bebida')) {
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

function getBebidaFlavorOptions(optionLabel) {
    const normalizedOption = normalizeCategoryKey(optionLabel);

    if (normalizedOption.includes('postobon 250')) {
        return ['Pepsi Zero', 'Colombiana', 'Manzana'];
    }

    if (normalizedOption.includes('postobon 450')) {
        return ['Pepsi Original', 'Colombiana', 'Naranja', 'Manzana'];
    }

    if (normalizedOption.includes('postobon 1000')) {
        return ['Pepsi Original', 'Pepsi Zero', 'Colombiana', 'Naranja', 'Uva', 'Toronja', 'Manzana'];
    }

    if (normalizedOption.includes('hit 500') || normalizedOption.includes('hit 1000')) {
        return ['Naranja/Pina', 'Mora', 'Mango', 'Frutas tropicales', 'Lulo'];
    }

    if (normalizedOption.includes('golden 355')) {
        return ['Manzana'];
    }

    return [];
}

function openBebidasYAdicionalesOptionsModal(productName, categoryName, buttonId, extraOptions = {}) {
    closeComboChoiceModal();

    const productOptions = getBebidasYAdicionalesOptions(productName);
    if (!productOptions.length) {
        openProductCommentModal(productName, categoryName, buttonId);
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 460px)';
    card.style.maxHeight = '86vh';
    card.style.overflowY = 'auto';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar seleccion de opcion');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const description = document.createElement('p');
    description.textContent = 'Selecciona la opcion que quieres agregar a tu carrito.';
    description.style.margin = '0';
    description.style.textAlign = 'center';
    description.style.lineHeight = '1.45';
    description.style.color = '#1B120B';

    const optionButtons = document.createElement('div');
    optionButtons.style.display = 'grid';
    optionButtons.style.gridTemplateColumns = '1fr';
    optionButtons.style.gap = '10px';

    const commentField = createOrderCommentField(productName, categoryName);

    function addBebidaOptionToCart(optionItem, flavor = '') {
        closeComboChoiceModal();
        addItemToCart(`${productName} - ${optionItem.label}`, categoryName, {
            ...extraOptions,
            type: 'solo',
            flavor,
            comment: commentField.textarea.value
        }, buttonId);
    }

    function createSelectionButton(label, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.style.minHeight = '50px';
        button.style.padding = '10px 14px';
        button.style.borderRadius = '12px';
        button.style.border = '1px solid rgba(140, 90, 44, 0.24)';
        button.style.background = 'rgba(255, 247, 235, 0.92)';
        button.style.color = '#1B120B';
        button.style.fontFamily = 'Oswald, sans-serif';
        button.style.fontSize = '0.95rem';
        button.style.lineHeight = '1.2';
        button.style.cursor = 'pointer';
        button.addEventListener('click', onClick);
        return button;
    }

    function renderMainOptions() {
        optionButtons.innerHTML = '';
        description.textContent = 'Selecciona la opcion que quieres agregar a tu carrito.';

        productOptions.forEach((optionItem) => {
            const button = createSelectionButton(`${optionItem.label} - ${optionItem.price}`, () => {
                const flavors = getBebidaFlavorOptions(optionItem.label);
                if (!flavors.length) {
                    addBebidaOptionToCart(optionItem);
                    return;
                }

                renderFlavorOptions(optionItem, flavors);
            });
            optionButtons.appendChild(button);
        });
    }

    function renderFlavorOptions(optionItem, flavors) {
        optionButtons.innerHTML = '';
        description.textContent = `Selecciona el sabor para ${optionItem.label}.`;

        flavors.forEach((flavorName) => {
            const flavorButton = createSelectionButton(flavorName, () => {
                addBebidaOptionToCart(optionItem, flavorName);
            });
            optionButtons.appendChild(flavorButton);
        });

        const backButton = createSelectionButton('Volver a las bebidas', () => {
            renderMainOptions();
        });
        optionButtons.appendChild(backButton);
    }

    renderMainOptions();

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(optionButtons);
    card.appendChild(commentField.wrap);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function openEntradasOptionsModal(productName, categoryName, buttonId, extraOptions = {}) {
    closeComboChoiceModal();

    const entradaOptions = getEntradaOptions(productName);
    if (!entradaOptions.length) {
        openProductCommentModal(productName, categoryName, buttonId);
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 430px)';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar seleccion de entrada');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const description = document.createElement('p');
    description.textContent = 'Selecciona la opcion que quieres agregar a tu carrito.';
    description.style.margin = '0';
    description.style.textAlign = 'center';
    description.style.lineHeight = '1.45';
    description.style.color = '#1B120B';

    const optionButtons = document.createElement('div');
    optionButtons.style.display = 'grid';
    optionButtons.style.gridTemplateColumns = '1fr';
    optionButtons.style.gap = '10px';

    const commentField = createOrderCommentField(productName, categoryName);

    entradaOptions.forEach((optionItem) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${optionItem.label} - ${optionItem.price}`;
        button.style.minHeight = '50px';
        button.style.padding = '10px 14px';
        button.style.borderRadius = '12px';
        button.style.border = '1px solid rgba(140, 90, 44, 0.24)';
        button.style.background = 'rgba(255, 247, 235, 0.92)';
        button.style.color = '#1B120B';
        button.style.fontFamily = 'Oswald, sans-serif';
        button.style.fontSize = '0.95rem';
        button.style.lineHeight = '1.2';
        button.style.cursor = 'pointer';
        button.addEventListener('click', () => {
            closeComboChoiceModal();
            addItemToCart(`${productName} - ${optionItem.label}`, categoryName, {
                ...extraOptions,
                type: 'solo',
                comment: commentField.textarea.value
            }, buttonId);
        });
        optionButtons.appendChild(button);
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(optionButtons);
    card.appendChild(commentField.wrap);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function openCombosMixtosModal(productName, categoryName, buttonId, extraOptions = {}) {
    closeComboChoiceModal();

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 430px)';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar seleccion de bebida');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const category = document.createElement('p');
    category.textContent = categoryName;
    category.style.margin = '-4px 0 0';
    category.style.textAlign = 'center';
    category.style.fontFamily = 'Oswald, sans-serif';
    category.style.fontSize = '0.95rem';
    category.style.letterSpacing = '0.08em';
    category.style.textTransform = 'uppercase';
    category.style.color = '#8b5527';

    const description = document.createElement('p');
    description.textContent = 'Selecciona el sabor de la bebida de 1 litro que quieres para este combo.';
    description.style.margin = '0';
    description.style.textAlign = 'center';
    description.style.lineHeight = '1.45';
    description.style.color = '#1B120B';

    const drinkSelect = document.createElement('select');
    drinkSelect.style.minHeight = '48px';
    drinkSelect.style.padding = '0 14px';
    drinkSelect.style.borderRadius = '12px';
    drinkSelect.style.border = '1px solid rgba(140, 90, 44, 0.24)';
    drinkSelect.style.background = '#fffdfa';
    drinkSelect.style.color = '#1B120B';
    drinkSelect.style.fontSize = '0.98rem';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Elige sabor de 1 litro';
    drinkSelect.appendChild(placeholder);

    COMBO_MEAL_LARGE_DRINK_OPTIONS.forEach((drinkName) => {
        const option = document.createElement('option');
        option.value = drinkName;
        option.textContent = drinkName;
        drinkSelect.appendChild(option);
    });

    const commentField = createOrderCommentField(productName, categoryName);

    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.textContent = 'Enviar a mi carrito';
    confirmButton.disabled = true;
    confirmButton.style.minHeight = '52px';
    confirmButton.style.borderRadius = '14px';
    confirmButton.style.border = 'none';
    confirmButton.style.background = 'linear-gradient(135deg, #FE6B00, #FE6B00)';
    confirmButton.style.color = '#fff7ef';
    confirmButton.style.fontFamily = 'Oswald, sans-serif';
    confirmButton.style.fontSize = '1.02rem';
    confirmButton.style.cursor = 'pointer';
    confirmButton.style.opacity = '0.5';

    drinkSelect.addEventListener('change', () => {
        const enabled = Boolean(drinkSelect.value);
        confirmButton.disabled = !enabled;
        confirmButton.style.opacity = enabled ? '1' : '0.5';
    });

    confirmButton.addEventListener('click', () => {
        if (!drinkSelect.value) {
            return;
        }
        closeComboChoiceModal();
        addItemToCart(productName, categoryName, {
            ...extraOptions,
            type: 'combo-mixed',
            drink: drinkSelect.value,
            comment: commentField.textarea.value
        }, buttonId);
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(category);
    card.appendChild(description);
    card.appendChild(drinkSelect);
    card.appendChild(commentField.wrap);
    card.appendChild(confirmButton);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function openCombosConPapasModal(productName, categoryName, buttonId, extraOptions = {}) {
    closeComboChoiceModal();
    const normalizedProductName = normalizeCategoryKey(productName);
    const comboHeaderNote = normalizedProductName.includes('perro')
        ? 'Cada perro lleva un servicio de papas a la francesa de 75 gr.'
        : 'Cada burger lleva un servicio de papas a la francesa de 75 gr.';

    const modal = document.createElement('div');
    modal.id = 'combo-choice-modal';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '100001';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';
    modal.style.background = 'rgba(31, 18, 10, 0.76)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.style.webkitBackdropFilter = 'blur(8px)';

    const card = document.createElement('div');
    card.style.width = 'min(92vw, 430px)';
    card.style.position = 'relative';
    card.style.padding = '22px';
    card.style.borderRadius = '20px';
    card.style.background = 'linear-gradient(180deg, rgba(255,248,236,0.98), rgba(245,221,188,0.92))';
    card.style.boxShadow = '0 20px 48px rgba(67, 37, 23, 0.28)';
    card.style.border = '1px solid rgba(255, 180, 108, 0.55)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar seleccion de combo');
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.width = '38px';
    closeButton.style.height = '38px';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '999px';
    closeButton.style.background = 'rgba(90, 58, 27, 0.14)';
    closeButton.style.color = '#1B120B';
    closeButton.style.fontSize = '1.7rem';
    closeButton.style.cursor = 'pointer';
    closeButton.addEventListener('click', closeComboChoiceModal);

    const title = document.createElement('h3');
    title.textContent = productName;
    title.style.margin = '0';
    title.style.textAlign = 'center';
    title.style.fontFamily = 'Oswald, sans-serif';
    title.style.fontSize = '1.85rem';
    title.style.lineHeight = '1';
    title.style.textTransform = 'uppercase';
    title.style.color = '#1B120B';

    const category = document.createElement('p');
    category.textContent = categoryName;
    category.style.margin = '-4px 0 0';
    category.style.textAlign = 'center';
    category.style.fontFamily = 'Oswald, sans-serif';
    category.style.fontSize = '0.95rem';
    category.style.letterSpacing = '0.08em';
    category.style.textTransform = 'uppercase';
    category.style.color = '#8b5527';

    const topNote = document.createElement('p');
    topNote.textContent = comboHeaderNote;
    topNote.style.margin = '0';
    topNote.style.textAlign = 'center';
    topNote.style.lineHeight = '1.45';
    topNote.style.color = '#1B120B';
    topNote.style.fontWeight = '700';

    const peopleLabel = document.createElement('label');
    peopleLabel.textContent = 'Para cuantas personas';
    peopleLabel.style.color = '#1B120B';
    peopleLabel.style.fontFamily = 'Oswald, sans-serif';
    peopleLabel.style.fontSize = '1rem';

    const peopleButtonsWrap = document.createElement('div');
    peopleButtonsWrap.style.display = 'grid';
    peopleButtonsWrap.style.gridTemplateColumns = '1fr';
    peopleButtonsWrap.style.gap = '10px';

    let selectedPeopleCount = 0;
    const peopleButtons = [];

    function setPeopleSelection(nextCount) {
        selectedPeopleCount = Number(nextCount || 0);
        peopleButtons.forEach(({ count, button }) => {
            const isActive = count === selectedPeopleCount;
            button.style.background = isActive ? 'linear-gradient(135deg, #FE6B00, #FE6B00)' : 'rgba(255, 247, 235, 0.92)';
            button.style.color = isActive ? '#fff7ef' : '#1B120B';
            button.style.borderColor = isActive ? 'transparent' : 'rgba(140, 90, 44, 0.24)';
            button.style.boxShadow = isActive ? '0 12px 28px rgba(200, 75, 0, 0.18)' : 'none';
        });
        if (selectedPeopleCount) {
            peopleLabel.style.display = 'none';
            peopleButtonsWrap.style.display = 'none';
        }
        refreshDrinkSelectors(selectedPeopleCount);
    }

    [
        { count: 1, label: '1 PERSONA = 1 BEBIDA 250ML' },
        { count: 2, label: '2 PERSONAS = 2 BEBIDAS 250ML' },
        { count: 3, label: '3 PERSONAS = 1 BEBIDA 1000ML' },
        { count: 4, label: '4 PERSONAS = 1 BEBIDA 1000ML' }
    ].forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.label;
        button.style.minHeight = '50px';
        button.style.padding = '10px 14px';
        button.style.borderRadius = '12px';
        button.style.border = '1px solid rgba(140, 90, 44, 0.24)';
        button.style.background = 'rgba(255, 247, 235, 0.92)';
        button.style.color = '#1B120B';
        button.style.fontFamily = 'Oswald, sans-serif';
        button.style.fontSize = '0.95rem';
        button.style.lineHeight = '1.2';
        button.style.cursor = 'pointer';
        button.addEventListener('click', () => {
            setPeopleSelection(item.count);
        });
        peopleButtons.push({ count: item.count, button });
        peopleButtonsWrap.appendChild(button);
    });

    const drinksWrap = document.createElement('div');
    drinksWrap.style.display = 'flex';
    drinksWrap.style.flexDirection = 'column';
    drinksWrap.style.gap = '10px';
    drinksWrap.style.padding = '14px';
    drinksWrap.style.borderRadius = '16px';
    drinksWrap.style.background = 'rgba(255, 253, 248, 0.7)';
    drinksWrap.style.border = '1px solid rgba(140, 90, 44, 0.16)';
    drinksWrap.hidden = true;

    const drinksTitle = document.createElement('p');
    drinksTitle.style.margin = '0';
    drinksTitle.style.color = '#1B120B';
    drinksTitle.style.fontFamily = 'Oswald, sans-serif';
    drinksTitle.style.fontSize = '0.98rem';

    const commentField = createOrderCommentField(productName, categoryName);

    const drinkSelectsContainer = document.createElement('div');
    drinkSelectsContainer.style.display = 'flex';
    drinkSelectsContainer.style.flexDirection = 'column';
    drinkSelectsContainer.style.gap = '10px';

    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.textContent = 'Enviar a mi carrito';
    confirmButton.disabled = true;
    confirmButton.style.minHeight = '52px';
    confirmButton.style.borderRadius = '14px';
    confirmButton.style.border = 'none';
    confirmButton.style.background = 'linear-gradient(135deg, #FE6B00, #FE6B00)';
    confirmButton.style.color = '#fff7ef';
    confirmButton.style.fontFamily = 'Oswald, sans-serif';
    confirmButton.style.fontSize = '1.02rem';
    confirmButton.style.cursor = 'pointer';
    confirmButton.style.opacity = '0.5';

    function refreshDrinkSelectors(peopleCount) {
        const count = Number(peopleCount || 0);
        drinkSelectsContainer.innerHTML = '';
        drinksWrap.hidden = !count;
        drinksWrap.style.display = count ? 'flex' : 'none';
        confirmButton.disabled = true;
        confirmButton.style.opacity = '0.5';

        if (!count) {
            return;
        }

        const isLargeDrink = count >= 3;
        const requiredSelects = isLargeDrink ? 1 : count;
        const drinkOptions = isLargeDrink ? COMBO_MEAL_LARGE_DRINK_OPTIONS : COMBO_MEAL_SMALL_DRINK_OPTIONS;
        drinksTitle.textContent = isLargeDrink
            ? 'Selecciona el sabor de la bebida de 1 litro'
            : `Selecciona ${requiredSelects} bebida${requiredSelects === 1 ? '' : 's'} de 250 ml`;

        const selects = [];

        for (let index = 0; index < requiredSelects; index += 1) {
            const select = document.createElement('select');
            select.style.minHeight = '48px';
            select.style.padding = '0 14px';
            select.style.borderRadius = '12px';
            select.style.border = '1px solid rgba(140, 90, 44, 0.24)';
            select.style.background = '#fffdfa';
            select.style.color = '#1B120B';
            select.style.fontSize = '0.98rem';

            const placeholder = document.createElement('option');
            placeholder.value = '';
            placeholder.textContent = isLargeDrink ? 'Elige sabor de 1 litro' : `Elige bebida ${index + 1}`;
            select.appendChild(placeholder);

            drinkOptions.forEach((drinkName) => {
                const option = document.createElement('option');
                option.value = drinkName;
                option.textContent = drinkName;
                select.appendChild(option);
            });

            select.addEventListener('change', () => {
                const enabled = selects.every((item) => Boolean(item.value));
                confirmButton.disabled = !enabled;
                confirmButton.style.opacity = enabled ? '1' : '0.5';
            });

            selects.push(select);
            drinkSelectsContainer.appendChild(select);
        }

        confirmButton.onclick = () => {
            const drinkValues = selects.map((select) => select.value).filter(Boolean);
            if (drinkValues.length !== requiredSelects) {
                return;
            }

            if (buttonId) {
                trackProductInterest(`${productName} - ${count} personas - ${drinkValues.join(', ')}`, buttonId);
            }

            const normName = normalizeAssetLookup(normalizeCategoryKey(productName));
            let comboKey = './combosconpapasybebidas/comboburgernormal.png';
            if (normName.includes('papuda')) comboKey = './combosconpapasybebidas/comboburgerpapuda.png';
            else if (normName.includes('super')) comboKey = './combosconpapasybebidas/comboburgersuper.png';
            else if (normName.includes('perro')) comboKey = './combosconpapasybebidas/comboperronormal.png';
            const comboPrices = COMBOS_CON_PAPAS_IMAGE_PRICES[comboKey];
            const comboStaticPrice = comboPrices && comboPrices[count] !== undefined ? comboPrices[count] : null;

            closeComboChoiceModal();
            addItemToCart(productName, categoryName, {
                ...extraOptions,
                type: 'combo-meal',
                peopleCount: count,
                drinks: drinkValues,
                staticPrice: comboStaticPrice,
                comment: commentField.textarea.value
            }, buttonId);
        };
    }

    drinksWrap.appendChild(drinksTitle);
    drinksWrap.appendChild(drinkSelectsContainer);
    drinksWrap.appendChild(commentField.wrap);
    drinksWrap.appendChild(confirmButton);

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            closeComboChoiceModal();
        }
    });

    card.appendChild(closeButton);
    card.appendChild(title);
    card.appendChild(category);
    card.appendChild(topNote);
    card.appendChild(peopleLabel);
    card.appendChild(peopleButtonsWrap);
    card.appendChild(drinksWrap);
    modal.appendChild(card);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    _pushGenericModal(closeComboChoiceModal);
}

function startProductOrderFlow(productName, categoryName, buttonId, extraOptions = {}) {
    if (_avisoMenuActualizando()) return;
    if (_esTrifasicaAgotada(productName)) { _avisoTrifasicaAgotada(); return; }
    _hapticTap();

    const safeCategoryName = String(categoryName || getSelectedCategoryName()).trim() || 'NUESTROS PRODUCTOS';
    const normalizedOptions = normalizeOrderOptions(extraOptions);

    if (normalizeCategoryKey(safeCategoryName).includes('burger clasicas')) {
        const burgerOptions = getBurgerClasicasOptions(productName);
        if (burgerOptions.length) {
            openImageOptionModal(productName, safeCategoryName, buttonId, normalizedOptions, {
                optionItems: burgerOptions,
                description: 'Selecciona el tamaño y la cantidad de carne que ves en la imagen.'
            });
            return;
        }
    }

    // Si el producto tiene variantes configuradas en Firestore → usar modal nuevo
    const _prodVarianteEntry = latestProducts.find((p) =>
        normalizeCategoryKey(p.nombre || '') === normalizeCategoryKey(productName) &&
        normalizeCategoryKey(p.categoria || '') === normalizeCategoryKey(safeCategoryName)
    );
    if (_prodVarianteEntry && Array.isArray(_prodVarianteEntry.variantes) && _prodVarianteEntry.variantes.length > 0) {
        openPublicVariantesModal(productName, safeCategoryName, buttonId, _prodVarianteEntry.variantes, normalizedOptions);
        return;
    }

    // Bebida incluida → pedir sabor directo
    const _bi = _prodVarianteEntry?.bebida_incluida;
    if (_bi?.activo) {
        // Si tiene referencia a bebida específica → usar esa
        if (_bi.bebida_ref_id) {
            openPublicBebidaModal(productName, safeCategoryName, buttonId, _bi, normalizedOptions);
            return;
        }
        // Activo pero sin referencia → auto-seleccionar primera bebida activa con sabores
        const _biFallback = _latestBebidas.find((b) => b.estado === 'active' && (b.presentaciones || []).some((p) => (p.sabores || []).length > 0));
        if (_biFallback) {
            const _biPres = _biFallback.presentaciones.find((p) => (p.sabores || []).length > 0);
            openPublicBebidaModal(productName, safeCategoryName, buttonId, {
                activo: true,
                bebida_ref_id: _biFallback.id,
                bebida_pres_id: _biPres?.id || null,
                bebida_nombre: `${_biFallback.marca} ${_biPres?.nombre || ''}`.trim(),
                cantidad: _bi.cantidad || 1
            }, normalizedOptions);
            return;
        }
        // Sin bebidas activas → caer al modal de combo con papas si aplica
    }

    if (isCombosConPapasCategory(safeCategoryName)) {
        openCombosConPapasModal(productName, safeCategoryName, buttonId, normalizedOptions);
        return;
    }

    if (isCombosMixtosCategory(safeCategoryName)) {
        // Buscar bebida en _latestBebidas: preferir 1L, fallback a cualquiera con sabores
        let _cmBeb = null, _cmPres = null;
        for (const b of _latestBebidas) {
            if (b.estado !== 'active') continue;
            const p1L = (b.presentaciones || []).find((pr) => /1\s*l(itro)?/i.test(pr.nombre) && Array.isArray(pr.sabores) && pr.sabores.length > 0);
            if (p1L) { _cmBeb = b; _cmPres = p1L; break; }
        }
        if (!_cmBeb) {
            for (const b of _latestBebidas) {
                if (b.estado !== 'active') continue;
                const pAny = (b.presentaciones || []).find((pr) => Array.isArray(pr.sabores) && pr.sabores.length > 0);
                if (pAny) { _cmBeb = b; _cmPres = pAny; break; }
            }
        }
        if (_cmBeb && _cmPres) {
            openPublicBebidaModal(productName, safeCategoryName, buttonId, {
                activo: true,
                bebida_ref_id: _cmBeb.id,
                bebida_pres_id: _cmPres.id,
                bebida_nombre: `${_cmBeb.marca} ${_cmPres.nombre}`,
                cantidad: 1
            }, normalizedOptions);
        } else {
            openCombosMixtosModal(productName, safeCategoryName, buttonId, normalizedOptions);
        }
        return;
    }

    if (isEntradasCategory(safeCategoryName)) {
        openEntradasOptionsModal(productName, safeCategoryName, buttonId, normalizedOptions);
        return;
    }

    if (isBebidasYAdicionalesCategory(safeCategoryName)) {
        openBebidasYAdicionalesOptionsModal(productName, safeCategoryName, buttonId, normalizedOptions);
        return;
    }

    addItemToCart(productName, safeCategoryName, normalizedOptions, buttonId);
}
let featuredCarouselAnimationFrame = null;
let featuredCarouselLastTimestamp = 0;

const DEFAULT_PUBLIC_BUTTONS = {
    'btn-menu': {
        id: 'btn-menu',
        label: 'VER NUESTRO MENU DIGITAL',
        icon: '📱',
        actionType: 'menu-modal',
        link: '',
        buttonType: 'neon',
        color: '#FE6B00',
        size: 'xl',
        soundEnabled: true,
        volume: 0.1,
        estado: 'active',
        visible: true,
        order: 1
    },
    'btn-whatsapp-main': {
        id: 'btn-whatsapp-main',
        label: 'PIDE TU DOMICILIO AQUI',
        icon: '📱',
        actionType: 'external',
        link: 'https://api.whatsapp.com/send?phone=573144689509&text=Hola%20ROAL%20BURGER!%20Quisiera%20realizar%20un%20pedido%20por%20favor',
        buttonType: 'solid',
        color: '#25d366',
        size: 'lg',
        soundEnabled: true,
        volume: 0.1,
        estado: 'active',
        visible: true,
        order: 2
    },
    'btn-instagram': {
        id: 'btn-instagram',
        label: 'MOMENTOS ROAL EN INSTAGRAM',
        icon: '📷',
        actionType: 'external',
        link: 'https://www.instagram.com/roalburger',
        buttonType: 'glass',
        color: '#e1306c',
        size: 'md',
        soundEnabled: true,
        volume: 0.08,
        estado: 'active',
        visible: true,
        order: 3
    },
    'btn-tiktok': {
        id: 'btn-tiktok',
        label: 'SABOR REAL EN TIKTOK',
        icon: '🎵',
        actionType: 'external',
        link: 'https://www.tiktok.com/@roalburger',
        buttonType: 'glass',
        color: '#00f2ea',
        size: 'md',
        soundEnabled: true,
        volume: 0.08,
        estado: 'active',
        visible: true,
        order: 4
    },
    'btn-facebook': {
        id: 'btn-facebook',
        label: 'COMUNIDAD ROAL EN FACEBOOK',
        icon: '👥',
        actionType: 'external',
        link: 'https://www.facebook.com/share/17ukpFaQz3/?mibextid=wwXIfr',
        buttonType: 'minimal',
        color: '#1877f2',
        size: 'md',
        soundEnabled: false,
        volume: 0.05,
        estado: 'active',
        visible: true,
        order: 5
    }
};

const DEFAULT_BRANDING = {
    restaurantName: 'Roal Burger',
    slogan: 'Comida rapida con acento venezolano',
    logoUrl: '/isotipo.png',
    primaryColor: '#2f6fdd',
    secondaryColor: '#5f95ea',
    accentColor: '#43c09c',
    template: 'fodexa',
    bgColor: '#0e1420',
    buttonBorderColor: '#8ca9da',
    fontFamily: 'Roboto, sans-serif',
    fontSizeBase: 16,
    interactionVolume: 0.1,
    animationSpeed: 1
};

const BRANDING_THEMES = ['fodexa', 'slate', 'ivory', 'cobalt', 'ember', 'mono'];
let globalInteractionVolume = DEFAULT_BRANDING.interactionVolume;


const CATEGORY_BUTTON_PRIORITY = [
    'burger premium',
    'burger clasicas',
    'burger clasica',
    'pepitos venezolanos',
    'pepitos',
    'perros y salchipapas',
    'perros calientes y salchipapas',
    'entradas',
    'combos burger',
    'combos perros',
    'combos perros y express',
    'combos de perros y express',
    'combos familiares',
    'combos de temporada',
    'combos de temporadas',
    'bebidas y adicionales',
    'adicionales'
];

const FORCED_CATEGORY_BUTTONS = [
    { key: 'pepitos venezolanos', name: 'PEPITOS VENEZOLANOS' },
    { key: 'combos burger', name: 'COMBOS BURGER' },
    { key: 'combos perros', name: 'COMBOS PERROS' },
    { key: 'combos familiares', name: 'COMBOS FAMILIARES' },
    { key: 'combos de temporada', name: 'COMBOS DE TEMPORADA' },
    { key: 'bebidas y adicionales', name: 'BEBIDAS Y ADICIONALES' },
    { key: 'perros y salchipapas', name: 'PERROS CALIENTES' },
    { key: 'salchipapas', name: 'SALCHIPAPAS' }
];


const PINNED_CATEGORY_BUTTONS = [
    { key: 'burger premium', name: 'BURGER PREMIUM', matchKeys: ['burger premium'] },
    { key: 'burger clasicas', name: 'BURGER CLASICAS', matchKeys: ['burger clasicas', 'burger clasica'] },
    { key: 'pepitos venezolanos', name: 'PEPITOS VENEZOLANOS', matchKeys: ['pepitos venezolanos', 'pepitos'] },
    { key: 'perros y salchipapas', name: 'PERROS CALIENTES', matchKeys: ['perros y salchipapas', 'perros calientes', 'perros calientes y salchipapas'] },
    { key: 'entradas', name: 'ENTRADAS', matchKeys: ['entradas'] },
    { key: 'combos burger', name: 'COMBOS BURGER', matchKeys: ['combos burger', 'combo burger', 'combos de burger'] },
    { key: 'combos perros', name: 'COMBOS PERROS', matchKeys: ['combos perros', 'combos perros y express', 'combos de perros y express', 'combos de perros', 'combos express'] },
    { key: 'combos familiares', name: 'COMBOS FAMILIARES', matchKeys: ['combos familiares', 'combo familiar'] },
    { key: 'salchipapas', name: 'SALCHIPAPAS', matchKeys: ['salchipapas', 'salchipapa'] },
    { key: 'combos con papas y bebida', name: 'COMBOS CON PAPAS Y BEBIDA', matchKeys: ['combos con papas y bebida'] },
    { key: 'combos mixtos', name: 'COMBOS MIXTOS', matchKeys: ['combos mixtos'] },
    { key: 'nuestras salsas', name: 'NUESTRAS SALSAS', matchKeys: ['nuestras salsas'] },
    { key: 'combos de temporada', name: 'COMBOS DE TEMPORADA', matchKeys: ['combos de temporada', 'combos de temporadas', 'combos temporada'] },
    { key: 'bebidas y adicionales', name: 'BEBIDAS Y ADICIONALES', matchKeys: ['bebidas y adicionales', 'adicionales', 'bebidas'] }
];

const SECTION_CATEGORY_KEYS = {
    'menu-burger-premium': 'burger premium',
    'menu-burger-clasicas': 'burger clasicas',
    'menu-perros-salchipapas': 'perros y salchipapas',
    'menu-entradas': 'entradas',
    'menu-combos-burger': 'combos',
    'menu-combos-perros': 'combos',
    'menu-combos-familiares': 'combos',
    'menu-combos-temporada': 'combos'
};

const HIDDEN_PRODUCT_KEYS = new Set(['empanadas', 'empanada']);
const HIDDEN_PRODUCT_NAME_PARTS = [];

function normalizeCategoryKey(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function normalizeAssetLookup(value) {
    return normalizeCategoryKey(value).replace(/[^a-z0-9]+/g, '');
}

function shouldHideProductByName(name) {
    const key = normalizeCategoryKey(name);
    if (!key) {
        return false;
    }

    if (HIDDEN_PRODUCT_KEYS.has(key)) {
        return true;
    }

    return HIDDEN_PRODUCT_NAME_PARTS.some((part) => key.includes(part));
}

function resolveProductImage(product) {
    const remote = String(product?.image_url || '').trim();
    return remote || _IMG_FINAL_FALLBACK;
}

function isCategoryAllowed(categoryName) {
    if (!activeCategories || !activeCategories.size) {
        return true;
    }

    const key = normalizeCategoryKey(categoryName);
    if (!key) {
        return true;
    }

    if (activeCategories.has(key)) {
        return true;
    }

    if (key.startsWith('combos') && activeCategories.has('combos')) {
        return true;
    }

    for (const activeKey of activeCategories) {
        if (key.includes(activeKey) || activeKey.includes(key)) {
            return true;
        }
    }

    return false;
}

function normalizeButtonConfig(raw, id) {
    return {
        id: String(id || raw.id || '').trim(),
        label: String(raw.label || 'Boton').trim(),
        icon: String(raw.icon || '🔗').trim(),
        actionType: raw.actionType === 'menu-modal' ? 'menu-modal' : 'external',
        link: String(raw.link || '').trim(),
        buttonType: ['neon', 'solid', 'glass', 'minimal'].includes(raw.buttonType) ? raw.buttonType : 'neon',
        color: String(raw.color || '#FE6B00').trim(),
        size: ['sm', 'md', 'lg', 'xl'].includes(raw.size) ? raw.size : 'md',
        soundEnabled: raw.soundEnabled !== false,
        volume: Number.isFinite(Number(raw.volume)) ? Math.max(0, Math.min(1, Number(raw.volume))) : 0.1,
        estado: raw.estado === 'paused' ? 'paused' : 'active',
        visible: raw.visible !== false,
        order: Number.isFinite(Number(raw.order)) ? Number(raw.order) : 99
    };
}

function normalizeBranding(raw) {
    const normalizedFontSize = Number(raw.fontSizeBase);
    const normalizedInteraction = Number(raw.interactionVolume);
    const normalizedSpeed = Number(raw.animationSpeed);

    return {
        restaurantName: String(raw.restaurantName || DEFAULT_BRANDING.restaurantName),
        slogan: String(raw.slogan || DEFAULT_BRANDING.slogan),
        logoUrl: String(raw.logoUrl || DEFAULT_BRANDING.logoUrl),
        primaryColor: String(raw.primaryColor || DEFAULT_BRANDING.primaryColor),
        secondaryColor: String(raw.secondaryColor || DEFAULT_BRANDING.secondaryColor),
        accentColor: String(raw.accentColor || DEFAULT_BRANDING.accentColor),
        template: BRANDING_THEMES.includes(raw.template) ? raw.template : DEFAULT_BRANDING.template,
        bgColor: String(raw.bgColor || DEFAULT_BRANDING.bgColor),
        buttonBorderColor: String(raw.buttonBorderColor || DEFAULT_BRANDING.buttonBorderColor),
        fontFamily: String(raw.fontFamily || DEFAULT_BRANDING.fontFamily),
        fontSizeBase: Number.isFinite(normalizedFontSize) ? Math.max(14, Math.min(22, normalizedFontSize)) : DEFAULT_BRANDING.fontSizeBase,
        interactionVolume: Number.isFinite(normalizedInteraction) ? Math.max(0, Math.min(1, normalizedInteraction)) : DEFAULT_BRANDING.interactionVolume,
        animationSpeed: Number.isFinite(normalizedSpeed) ? Math.max(0.6, Math.min(1.8, normalizedSpeed)) : DEFAULT_BRANDING.animationSpeed
    };
}

function applyCategoryVisibility() {
    if (!activeCategories) {
        return;
    }

    Object.entries(SECTION_CATEGORY_KEYS).forEach(([sectionId, categoryKey]) => {
        const section = document.getElementById(sectionId);
        const navLink = document.querySelector(`.menu-nav-link[data-target="${sectionId}"]`);
        const visible = activeCategories.has(categoryKey);

        if (section) {
            section.style.display = visible ? '' : 'none';
        }

        if (navLink) {
            navLink.style.display = visible ? '' : 'none';
        }
    });

    const activeLink = document.querySelector('.menu-nav-link.active');
    if (activeLink && activeLink.style.display === 'none') {
        const firstVisible = Array.from(document.querySelectorAll('.menu-nav-link')).find((link) => link.style.display !== 'none');
        if (firstVisible) {
            const targetId = firstVisible.dataset.target;
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                const sectionName = targetSection.dataset.sectionName || targetSection.querySelector('.menu-section-title')?.textContent?.trim() || 'PORTADA';
                updateDynamicWhatsAppLink(sectionName);
                setActiveMenuNavLink(targetId);
            }
        }
    }
}

function renderDynamicCategorySections() {
    const container = document.querySelector('.menu-images-container');
    if (!container || !activeCategories) {
        return;
    }

    container.querySelectorAll('.dynamic-category-section').forEach((node) => node.remove());

    const staticCategoryKeys = new Set(Object.values(SECTION_CATEGORY_KEYS).map((value) => normalizeCategoryKey(value)));

    // DocumentFragment: arma las secciones de las ~10 categorías fuera del DOM y las inserta al
    // container en UNA sola operación al final, en vez de un container.appendChild(section) por
    // categoría (10 reflows en vez de 1). Medido en producción: la creación/inserción de los
    // ~100+ nodos DOM (no los estilos ni las funciones auxiliares, ya perfilado) es el costo real.
    const fragment = document.createDocumentFragment();

    const grouped = new Map();
    latestProducts.forEach((product) => {
        const nombre = product.nombre || product.name || 'Producto';
        const precio = resolveProductDisplayPrice(product);
        const categoria = product.categoria || product.category || '';
        if (shouldHideProductByName(nombre)) {
            return;
        }
        const key = normalizeCategoryKey(categoria);
        if (!key || !activeCategories.has(key) || staticCategoryKeys.has(key)) {
            return;
        }

        if (!grouped.has(key)) {
            grouped.set(key, { displayName: categoria, products: [] });
        }

        grouped.get(key).products.push({
            nombre,
            precio,
            image_url: resolveProductImage(product),
            estado: product.estado || (product.paused ? 'paused' : 'active'),
            order: product.order != null ? Number(product.order) : undefined
        });
    });

    activeCategoryMeta
        .filter((category) => !staticCategoryKeys.has(category.key))
        .forEach((category) => {
            const data = grouped.get(category.key) || { displayName: category.name, products: [] };
            const section = document.createElement('section');
            section.className = 'menu-section dynamic-category-section';
            section.dataset.sectionName = category.name;

            const title = document.createElement('h3');
            title.className = 'menu-section-title';
            title.textContent = category.name;
            section.appendChild(title);

            const visibleProducts = data.products
                .filter((product) => product.estado !== 'paused')
                .sort((a, b) => {
                    const oa = a.order ?? 9999;
                    const ob = b.order ?? 9999;
                    if (oa !== ob) return oa - ob;
                    return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es');
                });

            const categoriaSeleccionada = category.name;
            const catNormalizada = typeof categoriaSeleccionada === 'string' ? categoriaSeleccionada.trim().toUpperCase() : '';

            // --- SALCHIPAPAS ---
            if (catNormalizada.includes("SALCHIPAPA")) {
                const contenedorMenu = document.getElementById("products-container") || document.querySelector(".products-grid") || document.getElementById("categoryProductsPanel") || document.querySelector(".menu-images-container");
                if (contenedorMenu) contenedorMenu.innerHTML = '';
                const salchiProds = latestProducts.filter(p => normalizeCategoryKey(p.categoria || '').includes('salchipapa'));
                if (contenedorMenu && salchiProds.length) {
                    let galeriaHTML = '<div class="bebidas-gallery-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:15px;padding:20px;">';
                    salchiProds.forEach(p => {
                        const img = p.image_url || _IMG_FINAL_FALLBACK;
                        const nombre = p.nombre || '';
                        galeriaHTML += `<div class="card-pequena" style="cursor:pointer;" onclick="abrirModalBebida('${nombre}','${img}')"><img src="${img}" loading="lazy" onerror="this.src='${_IMG_FINAL_FALLBACK}'" style="width:100%;border-radius:8px;" alt="${nombre}"><p style="text-align:center;font-weight:bold;margin-top:5px;color:#000;">${nombre}</p></div>`;
                    });
                    galeriaHTML += '</div>';
                    contenedorMenu.insertAdjacentHTML('beforeend', galeriaHTML);
                }
                return;
            }

            // --- BEBIDAS Y ADICIONALES ---
            if (catNormalizada.includes("BEBIDAS") || catNormalizada.includes("ADICIONALES")) {
                const contenedorMenu = document.getElementById("products-container") || document.querySelector(".products-grid") || document.getElementById("categoryProductsPanel") || document.querySelector(".menu-images-container");
                if (contenedorMenu) contenedorMenu.innerHTML = '';
                const bebidaProds = latestProducts.filter(p => {
                    const cat = normalizeCategoryKey(p.categoria || '');
                    return cat.includes('bebida') || cat.includes('adicional');
                });
                if (contenedorMenu && bebidaProds.length) {
                    let galeriaHTML = '<div class="bebidas-gallery-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:15px;padding:20px;">';
                    bebidaProds.forEach(p => {
                        const img = p.image_url || _IMG_FINAL_FALLBACK;
                        const nombre = p.nombre || '';
                        galeriaHTML += `<div class="card-pequena" style="cursor:pointer;" onclick="abrirModalBebida('${nombre}','${img}')"><img src="${img}" loading="lazy" onerror="this.src='${_IMG_FINAL_FALLBACK}'" style="width:100%;border-radius:8px;" alt="${nombre}"><p style="text-align:center;font-weight:bold;margin-top:5px;color:#000;">${nombre}</p></div>`;
                    });
                    galeriaHTML += '</div>';
                    contenedorMenu.insertAdjacentHTML('beforeend', galeriaHTML);
                }
                return;
            }

            // --- PERROS CALIENTES ---
            else if ((catNormalizada.includes("PERROS") || catNormalizada.includes("PERRO")) && !catNormalizada.includes("SALCHIPAPA")) {
                // Aquí va el renderizado de perros calientes, si existe
                // ...
            }
            // ...resto de categorías normales...
            if (!visibleProducts.length) {
                const empty = document.createElement('p');
                empty.textContent = 'No hay productos cargados en esta categoria.';
                empty.style.color = '#b6b6b6';
                empty.style.fontSize = '0.95rem';
                section.appendChild(empty);
            } else {
                visibleProducts.forEach((product) => {
                    const rutaImagen = product.image_url || '';

                    const card = document.createElement('div');
                    card.className = 'dyn-cat-card';

                    const img = document.createElement('img');
                    img.className = 'dyn-cat-card-img';
                    img.loading = 'lazy';
                    img.decoding = 'async';
                    img.src = normalizeImageAssetPath(rutaImagen) || _IMG_FINAL_FALLBACK;
                    img.alt = product.nombre;
                    img.onerror = () => { img.src = _IMG_FINAL_FALLBACK; };

                    const name = document.createElement('div');
                    name.className = 'dyn-cat-card-name';
                    name.textContent = product.nombre;

                    const price = document.createElement('div');
                    price.className = 'dyn-cat-card-price';
                    price.textContent = `$ ${resolveProductDisplayPrice(product).toLocaleString('es-CO')}`;

                    card.appendChild(img);
                    card.appendChild(name);
                    card.appendChild(price);
                    section.appendChild(card);
                });
            }
            fragment.appendChild(section);
        });

    container.appendChild(fragment);
}

function renderFeaturedCards(carousel, items) {
        if (!carousel) return;
        // Si no se pasan items, usar productos con es_destacado:true de Firestore
        let effectiveItems = items;
        if (!Array.isArray(effectiveItems) || !effectiveItems.length) {
            const firestoreFeatured = (Array.isArray(latestProducts) ? latestProducts : [])
                .filter((p) => p.es_destacado === true && p.estado !== 'paused' && !isExcludedRecommendedCategory(p.categoria || p.category || ''))
                .sort((a, b) => {
                    const oa = a.order ?? 9999;
                    const ob = b.order ?? 9999;
                    if (oa !== ob) return oa - ob;
                    return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es');
                });
            if (firestoreFeatured.length) effectiveItems = firestoreFeatured;
        }

        const rawItems = Array.isArray(effectiveItems) && effectiveItems.length ? effectiveItems : [];
        const resolvedItems = rawItems.map((item) => {
            const safeName = String(item?.nombre || item?.name || item?.title || '').trim() || 'Producto';
            const displaySrc = normalizeImageAssetPath(item?.src || item?.image_url || '');
            const explicitCategory = String(item?.category || item?.categoria || '').trim();
            const normalizedName = normalizeCategoryKey(safeName);
            const safeCategory = explicitCategory
                || (normalizedName.includes('combo burger') || normalizedName.includes('combo perro')
                    ? 'COMBOS CON PAPAS Y BEBIDA'
                    : 'COMBOS MIXTOS');
            const orderImageSrc = normalizeImageAssetPath(item?.order_image_url || displaySrc);

            return {
                name: safeName,
                src: displaySrc,
                category: safeCategory,
                orderImageSrc
            };
        }).filter((item) => item.src);
        carousel.innerHTML = '';
        resolvedItems.forEach((item, index) => {
            const safeName = item.name;
            const featuredCategoryName = item.category;
            const buttonId = `btn-featured-${index + 1}`;
            const card = document.createElement('div');
            card.className = 'product-card-mobile';
            const imageWrap = document.createElement('div');
            imageWrap.className = 'card-image-wrapper';
            imageWrap.style.cursor = 'zoom-in';
            const image = document.createElement('img');
            image.className = 'product-image-mobile';
            image.alt = safeName;
            image.loading = 'lazy';
            image.decoding = 'async';
            image.src = item.src;
            _bindLightboxTap(imageWrap, image);
            const button = document.createElement('button');
            button.className = 'mobile-order-btn';
            button.id = buttonId;
            button.type = 'button';
            button.textContent = '¡Lo Quiero!';
            button.addEventListener('click', (event) => {
                event.preventDefault();
                startProductOrderFlow(safeName, featuredCategoryName, buttonId, { imagePath: item.orderImageSrc });
            });
            imageWrap.appendChild(image);
            card.appendChild(imageWrap);
            card.appendChild(button);
            carousel.appendChild(card);
        });
        carousel.scrollLeft = 0;
        syncOrderingAvailabilityUI();
        setupFeaturedCarouselAutoplay(carousel);
}

function stopFeaturedCarouselAutoplay() {
    const carousel = document.querySelector('.featured-section .mobile-carousel');
    if (carousel) {
        carousel.classList.remove('is-auto-playing');
    }

    if (featuredCarouselAnimationFrame) {
        cancelAnimationFrame(featuredCarouselAnimationFrame);
        featuredCarouselAnimationFrame = null;
    }

    featuredCarouselLastTimestamp = 0;
}

function updateFeaturedCarouselToggleLabel() {
    const toggle = document.getElementById('featuredCarouselToggle');
    if (!toggle) {
        return;
    }

    toggle.textContent = featuredCarouselUserPaused ? 'Reanudar carrusel' : 'Pausar carrusel';
    toggle.setAttribute('aria-pressed', featuredCarouselUserPaused ? 'true' : 'false');
}

function startFeaturedCarouselAutoplay(carousel) {
    if (!carousel || featuredCarouselUserPaused) {
        return;
    }

    const cards = carousel.querySelectorAll('.product-card-mobile');
    if (!cards.length) {
        return;
    }

    stopFeaturedCarouselAutoplay();
    carousel.classList.add('is-auto-playing');

    const isMobileViewport = window.matchMedia('(max-width: 768px)').matches;
    const speedPxPerSecond = isMobileViewport ? 24 : 34;

    const animate = (timestamp) => {
        if (featuredCarouselUserPaused) {
            stopFeaturedCarouselAutoplay();
            return;
        }

        const segmentWidth = carousel.scrollWidth / 3;
        if (!segmentWidth || segmentWidth <= carousel.clientWidth) {
            featuredCarouselAnimationFrame = requestAnimationFrame(animate);
            return;
        }

        if (!featuredCarouselLastTimestamp) {
            featuredCarouselLastTimestamp = timestamp;
        }

        const deltaSeconds = Math.max(0, Math.min((timestamp - featuredCarouselLastTimestamp) / 1000, 0.1));
        featuredCarouselLastTimestamp = timestamp;

        // Solo escribir scrollLeft si el desplazamiento es perceptible (≥0.5px)
        // — evita forzar layout en frames donde el delta es mínimo
        const delta = speedPxPerSecond * deltaSeconds;
        if (delta >= 0.5) {
            const next = carousel.scrollLeft + delta;
            carousel.scrollLeft = next >= segmentWidth * 2 ? next - segmentWidth : next;
        }

        featuredCarouselAnimationFrame = requestAnimationFrame(animate);
    };

    featuredCarouselAnimationFrame = requestAnimationFrame(animate);
}

function setupFeaturedCarouselAutoplay(carousel) {
    const section = carousel?.closest('.featured-section');
    if (!section) {
        return;
    }

    let controls = section.querySelector('.featured-carousel-controls');
    if (!controls) {
        controls = document.createElement('div');
        controls.className = 'featured-carousel-controls';

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.id = 'featuredCarouselToggle';
        toggle.className = 'featured-carousel-toggle';
        toggle.addEventListener('click', () => {
            featuredCarouselUserPaused = !featuredCarouselUserPaused;
            updateFeaturedCarouselToggleLabel();
            if (featuredCarouselUserPaused) {
                stopFeaturedCarouselAutoplay();
                return;
            }
            startFeaturedCarouselAutoplay(carousel);
        });

        controls.appendChild(toggle);
        carousel.insertAdjacentElement('afterend', controls);
    }

    updateFeaturedCarouselToggleLabel();

    if (carousel.dataset.autoplayBound !== 'true') {
        carousel.addEventListener('touchstart', () => {
            stopFeaturedCarouselAutoplay();
            if (featuredCarouselResumeTimer) {
                clearTimeout(featuredCarouselResumeTimer);
                featuredCarouselResumeTimer = null;
            }
        }, { passive: true });

        carousel.addEventListener('touchend', () => {
            if (featuredCarouselUserPaused) {
                return;
            }
            if (featuredCarouselResumeTimer) {
                clearTimeout(featuredCarouselResumeTimer);
            }
            featuredCarouselResumeTimer = setTimeout(() => {
                startFeaturedCarouselAutoplay(carousel);
            }, 1200);
        }, { passive: true });

        carousel.dataset.autoplayBound = 'true';
    }

    startFeaturedCarouselAutoplay(carousel);
}

function getButtonConfigByPlatform(platform) {
    if (platform === 'menu') {
        return buttonConfigsMap.get('btn-menu') || DEFAULT_PUBLIC_BUTTONS['btn-menu'];
    }
    if (platform === 'instagram') {
        return buttonConfigsMap.get('btn-instagram') || DEFAULT_PUBLIC_BUTTONS['btn-instagram'];
    }
    if (platform === 'tiktok') {
        return buttonConfigsMap.get('btn-tiktok') || DEFAULT_PUBLIC_BUTTONS['btn-tiktok'];
    }
    if (platform === 'facebook') {
        return buttonConfigsMap.get('btn-facebook') || DEFAULT_PUBLIC_BUTTONS['btn-facebook'];
    }
    if (platform === 'whatsapp') {
        return buttonConfigsMap.get('btn-whatsapp-main') || DEFAULT_PUBLIC_BUTTONS['btn-whatsapp-main'];
    }
    return null;
}

function playClickSound(volume = 0.1) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';

        const safeVolume = Math.max(0, Math.min(1, (Number(volume) || 0.1) * (Number(globalInteractionVolume) || 0.1)));
        gainNode.gain.setValueAtTime(safeVolume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
        // Ignore audio failures on restricted devices.
    }
}

function createOrGetPublicButton(buttonConfig) {
    const container = document.querySelector('.links-container');
    if (!container) {
        return null;
    }

    let button = document.getElementById(buttonConfig.id);
    if (!button) {
        button = document.createElement('a');
        button.id = buttonConfig.id;
        button.className = 'neon-button config-btn';

        const icon = document.createElement('span');
        icon.className = 'button-icon';

        const text = document.createElement('span');
        text.className = 'button-text';

        const border = document.createElement('div');
        border.className = 'neon-border';

        button.appendChild(icon);
        button.appendChild(text);
        button.appendChild(border);

        container.appendChild(button);
    }

    return button;
}

function applyButtonStyles(button, cfg) {
    button.classList.add('config-btn');
    button.classList.remove('btn-type-neon', 'btn-type-solid', 'btn-type-glass', 'btn-type-minimal');
    button.classList.remove('btn-size-sm', 'btn-size-md', 'btn-size-lg', 'btn-size-xl');
    button.classList.remove('pulse-animation', 'featured-button', 'whatsapp-button', 'instagram-button', 'tiktok-button', 'facebook-button', 'mega-button');

    button.classList.add(`btn-type-${cfg.buttonType}`);
    button.classList.add(`btn-size-${cfg.size}`);

    button.style.setProperty('--btn-custom-color', cfg.color || '#FE6B00');
    button.style.opacity = cfg.estado === 'paused' ? '0.45' : '1';

    const iconEl = button.querySelector('.button-icon');
    const textEl = button.querySelector('.button-text');

    if (iconEl) {
        iconEl.textContent = cfg.icon || '🔗';
    }

    if (textEl) {
        textEl.textContent = cfg.label || 'BOTON';
    }
}

function bindButtonAction(button, cfg) {
    const clone = button.cloneNode(true);
    button.parentNode.replaceChild(clone, button);

    clone.removeAttribute('onclick');

    if (!cfg.visible) {
        clone.style.display = 'none';
        return clone;
    }

    clone.style.display = '';

    clone.addEventListener('click', (event) => {
        event.preventDefault();

        trackButtonClick(cfg.id, cfg.label || cfg.id);

        if (cfg.soundEnabled) {
            playClickSound(cfg.volume);
        }

        if (cfg.estado === 'paused') {
            return;
        }

        if (cfg.actionType === 'menu-modal') {
            openMenuModal();
            trackMenuModal();
            return;
        }

        const safeLink = cfg.link || '#';
        window.open(safeLink, '_blank', 'noopener,noreferrer');
    });

    return clone;
}

function renderConfiguredButtons() {
    const container = document.querySelector('.links-container');
    if (!container) {
        renderSocialMiniLinks();
        return;
    }

    const mergedButtons = new Map();
    Object.values(DEFAULT_PUBLIC_BUTTONS).forEach((item) => {
        mergedButtons.set(item.id, { ...item });
    });
    buttonConfigsMap.forEach((value, key) => {
        mergedButtons.set(key, { ...value });
    });

    const ordered = Array.from(mergedButtons.values()).sort((a, b) => a.order - b.order);

    const excludedButtons = new Set(['btn-menu', 'btn-whatsapp-main', 'btn-instagram', 'btn-tiktok', 'btn-facebook']);

    ordered.forEach((cfg) => {
        if (excludedButtons.has(cfg.id)) {
            return;
        }

        const button = createOrGetPublicButton(cfg);
        if (!button) {
            return;
        }

        applyButtonStyles(button, cfg);
        const bound = bindButtonAction(button, cfg);
        container.appendChild(bound);
    });

    renderSocialMiniLinks();
}

function renderSocialMiniLinks() {
    const map = {
        instagram: document.getElementById('social-instagram'),
        tiktok: document.getElementById('social-tiktok'),
        facebook: document.getElementById('social-facebook')
    };

    Object.entries(map).forEach(([platform, anchor]) => {
        if (!anchor) {
            return;
        }

        const cfg = getButtonConfigByPlatform(platform);
        if (!cfg || cfg.visible === false || cfg.estado === 'paused') {
            anchor.style.display = 'none';
            return;
        }

        anchor.style.display = '';
        anchor.href = cfg.link || '#';
    });
}

function getExplorerCategories() {
    const uniqueMap = new Map();
    const keys = new Set();
    const sourceCategories = Array.isArray(activeCategoryMeta) && activeCategoryMeta.length
        ? activeCategoryMeta
        : allCategoryMeta;


    // Excluir combos de temporada, familiares, perros, burger y variantes
    const EXCLUDE_KEYS = new Set([
        'adicionales',
        'combos',
        'combos de temporada', 'combos de temporadas', 'combos temporada',
        'combos familiares', 'combo familiar',
        'combos perros', 'combos de perros', 'combos perros y express', 'combos de perros y express', 'combos express',
        'combos burger', 'combo burger', 'combos de burger'
    ]);

    // Build order map from Firestore category data
    const firestoreOrderMap = new Map();
    sourceCategories.forEach((item) => {
        const key = normalizeCategoryKey(String(item?.name || '').trim());
        if (key && item.order != null) firestoreOrderMap.set(key, Number(item.order));
    });

    sourceCategories.forEach((item) => {
        const name = item?.name;
        const cleanName = String(name || '').trim();
        const key = normalizeCategoryKey(cleanName);
        if (!cleanName || !key || keys.has(key) || EXCLUDE_KEYS.has(key)) {
            return;
        }
        keys.add(key);
        uniqueMap.set(key, { name: cleanName, key, order: item.order });
    });

    latestProducts.forEach((product) => {
        const name = product.categoria || product.category || '';
        const cleanName = String(name || '').trim();
        const key = normalizeCategoryKey(cleanName);
        if (!cleanName || !key || keys.has(key) || EXCLUDE_KEYS.has(key)) {
            return;
        }
        keys.add(key);
        uniqueMap.set(key, { name: cleanName, key, order: firestoreOrderMap.get(key) });
    });

    FORCED_CATEGORY_BUTTONS.forEach((item) => {
        const key = normalizeCategoryKey(item.key);
        const name = String(item.name || '').trim();
        if (!key || !name) {
            return;
        }

        if (!isCategoryAllowed(name)) {
            return;
        }

        uniqueMap.set(key, { key, name, order: firestoreOrderMap.get(key) });
    });

    // Merge entries that share matchKeys (e.g. 'perros calientes' + 'perros y salchipapas' → one entry)
    // Also attach matchKeys so getCategoryProducts can find products by any alias
    PINNED_CATEGORY_BUTTONS.forEach((pinned) => {
        const canonicalKey = normalizeCategoryKey(pinned.key);
        const allMatchKeys = (pinned.matchKeys || [pinned.key]).map((mk) => normalizeCategoryKey(mk));
        let canonicalEntry = uniqueMap.get(canonicalKey);
        allMatchKeys.forEach((mk) => {
            if (mk === canonicalKey) return;
            const dup = uniqueMap.get(mk);
            if (!dup) return;
            if (!canonicalEntry) {
                canonicalEntry = { key: canonicalKey, name: pinned.name || dup.name, order: dup.order };
                uniqueMap.set(canonicalKey, canonicalEntry);
            } else if (dup.order != null && (canonicalEntry.order == null || dup.order < canonicalEntry.order)) {
                canonicalEntry.order = dup.order;
            }
            uniqueMap.delete(mk);
        });
        if (canonicalEntry) canonicalEntry.matchKeys = allMatchKeys;
    });

    const priorityIndex = new Map(CATEGORY_BUTTON_PRIORITY.map((item, index) => [item, index]));

    const sorted = Array.from(uniqueMap.values()).sort((a, b) => {
        const aOrder = a.order ?? null;
        const bOrder = b.order ?? null;
        if (aOrder !== null && bOrder !== null) return aOrder - bOrder;
        if (aOrder !== null) return -1;
        if (bOrder !== null) return 1;
        const aPriority = priorityIndex.has(a.key) ? priorityIndex.get(a.key) : 999;
        const bPriority = priorityIndex.has(b.key) ? priorityIndex.get(b.key) : 999;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return a.name.localeCompare(b.name, 'es');
    });

    // Inject bebidas virtual category when enabled and any active bebida has mostrar_categoria: true
    const hasBebidasCat = _catalogoVisibilidad.bebidas_menu && _latestBebidas.some((b) => b.estado === 'active' && b.mostrar_categoria);
    if (hasBebidasCat && !uniqueMap.has('bebidas')) {
        sorted.push({ key: 'bebidas', name: 'Bebidas', order: undefined });
    }

    return sorted;
}

function ensureForcedExplorerCategories(categories) {
    const byKey = new Map(categories.map((item) => [normalizeCategoryKey(item.key), item]));

    const COMBO_EXCLUDE = new Set([
        'combos de temporada', 'combos de temporadas', 'combos temporada',
        'combos familiares', 'combo familiar',
        'combos perros', 'combos de perros', 'combos perros y express', 'combos de perros y express', 'combos express',
        'combos burger', 'combo burger', 'combos de burger'
    ]);

    FORCED_CATEGORY_BUTTONS.forEach((item) => {
        const key = normalizeCategoryKey(item.key);
        const name = String(item.name || '').trim();
        if (!key || !name || !isCategoryAllowed(name) || COMBO_EXCLUDE.has(key)) return;
        if (!byKey.has(key)) byKey.set(key, { key, name });
    });

    const hasFirestoreOrder = Array.from(byKey.values()).some((c) => c.order != null);
    if (hasFirestoreOrder) {
        return Array.from(byKey.values()).sort((a, b) => {
            const oa = a.order ?? 9999;
            const ob = b.order ?? 9999;
            if (oa !== ob) return oa - ob;
            return String(a.name || '').localeCompare(String(b.name || ''), 'es');
        });
    }

    const priorityIndex = new Map(CATEGORY_BUTTON_PRIORITY.map((item, index) => [normalizeCategoryKey(item), index]));
    return Array.from(byKey.values()).sort((a, b) => {
        const aKey = normalizeCategoryKey(a.key);
        const bKey = normalizeCategoryKey(b.key);
        const aPriority = priorityIndex.has(aKey) ? priorityIndex.get(aKey) : 999;
        const bPriority = priorityIndex.has(bKey) ? priorityIndex.get(bKey) : 999;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return a.name.localeCompare(b.name, 'es');
    });
}

function ensurePinnedExplorerCategories(categories) {
    const hasFirestoreOrder = (categories || []).some((c) => c.order != null);
    if (hasFirestoreOrder) {
        return (categories || []).sort((a, b) => {
            const oa = a.order ?? 9999;
            const ob = b.order ?? 9999;
            if (oa !== ob) return oa - ob;
            return String(a.name || '').localeCompare(String(b.name || ''), 'es');
        });
    }

    const inputMap = new Map((categories || []).map((item) => [normalizeCategoryKey(item.key), item]));
    const pinnedList = [];

    const COMBO_EXCLUDE = new Set([
        'combos de temporada', 'combos de temporadas', 'combos temporada',
        'combos familiares', 'combo familiar',
        'combos perros', 'combos de perros', 'combos perros y express', 'combos de perros y express', 'combos express',
        'combos burger', 'combo burger', 'combos de burger'
    ]);

    PINNED_CATEGORY_BUTTONS.forEach((item) => {
        const key = normalizeCategoryKey(item.key);
        if (!key || COMBO_EXCLUDE.has(key)) return;
        const existing = inputMap.get(key);
        pinnedList.push({
            key,
            name: existing?.name || item.name,
            matchKeys: (item.matchKeys || [item.key]).map((value) => normalizeCategoryKey(value))
        });
    });

    const pinnedKeys = new Set(pinnedList.map((item) => normalizeCategoryKey(item.key)));
    const pinnedMatchKeys = new Set();
    pinnedList.forEach((item) => {
        (item.matchKeys || []).forEach((mk) => pinnedMatchKeys.add(normalizeCategoryKey(mk)));
    });

    const dynamicRemainder = Array.from(inputMap.values())
        .filter((item) => {
            const k = normalizeCategoryKey(item.key);
            return !pinnedKeys.has(k) && !pinnedMatchKeys.has(k);
        })
        .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'));

    return [...pinnedList, ...dynamicRemainder];
}

function getCategoryProducts(category, options = {}) {
    const includePaused = options.includePaused === true;
    const selectedKeys = new Set((category?.matchKeys || [category?.key || '']).map((value) => normalizeCategoryKey(value)).filter(Boolean));

    return latestProducts
        .map((product) => {
            const nombre = product.nombre || product.name || 'Producto';
            const precio = resolveProductDisplayPrice(product);
            const estado = String(product.estado || (product.paused ? 'paused' : 'active')).toLowerCase();
            const categoria = String(product.categoria || product.category || '').trim();
            return {
                nombre,
                precio,
                categoria,
                image_url: resolveProductImage(product),
                estado,
                order: product.order != null ? Number(product.order) : undefined
            };
        })
        .filter((product) => {
            if (!includePaused && product.estado === 'paused') {
                return false;
            }

            if (shouldHideProductByName(product.nombre)) {
                return false;
            }

            const key = normalizeCategoryKey(product.categoria);
            if (!key) {
                return false;
            }

            return selectedKeys.has(key);
        })
        .sort((a, b) => {
            const oa = a.order ?? 9999;
            const ob = b.order ?? 9999;
            if (oa !== ob) return oa - ob;
            return a.nombre.localeCompare(b.nombre, 'es');
        });
}

function renderManualCategoryGallery(panel, categoryName, _cards, visibleProducts, allProducts) {
    if (!panel || !categoryName) {
        return false;
    }

    const hasCatalogProducts = Array.isArray(allProducts) && allProducts.length > 0;

    if (hasCatalogProducts && !(visibleProducts || []).length) {
        panel.innerHTML = '<p class="category-empty">No hay productos cargados en esta categoria.</p>';
        return true;
    }

    // Renderizar directamente desde los productos de Firestore (fuente de verdad: el admin)
    const finalCards = (visibleProducts || []).map((product) => ({
        name: product.nombre,
        image: product.image_url || _IMG_FINAL_FALLBACK,
        orderImagePath: product.image_url || _IMG_FINAL_FALLBACK,
        fallbackImage: _IMG_FINAL_FALLBACK
    }));

    if (!finalCards.length) {
        return false;
    }

    panel.innerHTML = '';

    const gallery = document.createElement('div');
    gallery.className = 'bebidas-gallery-grid';
    gallery.style.display = 'grid';
    gallery.style.gridTemplateColumns = finalCards.length === 1 ? '1fr' : '1fr 1fr';
    gallery.style.gap = '15px';
    gallery.style.padding = '20px';

    if (finalCards.length === 1) {
        gallery.style.maxWidth = '420px';
        gallery.style.margin = '0 auto';
    }

    finalCards.forEach((card) => {
        const item = document.createElement('div');
        item.className = 'card-pequena';
        item.style.cursor = 'pointer';
        item.addEventListener('click', () => {
            abrirModalBebida(card.name, card.image, categoryName, { orderImagePath: card.orderImagePath || card.image });
        });

        const image = document.createElement('img');
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = card.image;
        image.alt = card.name;
        image.style.width = '100%';
        image.style.borderRadius = '8px';
        image.addEventListener('error', () => {
            if (image.src !== window.location.origin + _IMG_FINAL_FALLBACK) {
                image.src = _IMG_FINAL_FALLBACK;
            }
        });

        const label = document.createElement('p');
        label.textContent = card.name;
        label.style.textAlign = 'center';
        label.style.fontWeight = 'bold';
        label.style.marginTop = '5px';
        label.style.color = '#000';

        item.appendChild(image);
        item.appendChild(label);
        gallery.appendChild(item);
    });

    panel.appendChild(gallery);
    return true;
}

let _renderCatExplorerTimer = null;
function renderCategoryExplorer(nextKey, options = {}) {
    const grid = document.getElementById('categoryGrid');
    const panel = document.getElementById('categoryProductsPanel');
    if (!grid || !panel) {
        return;
    }

    // Debounce automático para evitar render storms cuando múltiples listeners disparan simultáneamente.
    // Las interacciones del usuario y las llamadas directas (fromUserClick / immediate) pasan sin espera.
    if (!options.fromUserClick && !options.immediate) {
        clearTimeout(_renderCatExplorerTimer);
        _renderCatExplorerTimer = setTimeout(() => renderCategoryExplorer(nextKey, { ...options, immediate: true }), 60);
        return;
    }

    const categories = ensurePinnedExplorerCategories(ensureForcedExplorerCategories(getExplorerCategories()))
        .filter((category) => isCategoryAllowed(category.name || category.key));
    grid.innerHTML = '';

    if (!categories.length) {
        panel.innerHTML = '<p class="category-empty">No hay categorias disponibles por ahora.</p>';
        return;
    }

    if (nextKey) {
        selectedCategoryKey = nextKey;
    }

    if (!selectedCategoryKey || !categories.some((item) => item.key === selectedCategoryKey)) {
        selectedCategoryKey = categories[0].key;
    }

    categories.forEach((category) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `category-chip${category.key === selectedCategoryKey ? ' active' : ''}`;

        const label = document.createElement('span');
        label.className = 'category-chip-label';
        label.textContent = category.name;

        button.appendChild(label);
        button.addEventListener('click', () => {
            selectedCategoryKey = category.key;
            renderCategoryExplorer(category.key, { fromUserClick: true });
        });
        grid.appendChild(button);
    });

    const selectedCategory = categories.find((item) => item.key === selectedCategoryKey) || categories[0];
    const products = getCategoryProducts(selectedCategory);
    const allCategoryProducts = getCategoryProducts(selectedCategory, { includePaused: true });
    const focusProductsPanel = () => {
        if (!options.fromUserClick) {
            return;
        }

        panel.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        panel.classList.remove('focus-highlight');
        void panel.offsetWidth;
        panel.classList.add('focus-highlight');
    };

    // Almuerzo Ejecutivo: tarjeta "Almuerzo de hoy" con lo que hay disponible y botón para armarlo
    if (normalizeCategoryKey(selectedCategory.key) === 'almuerzos') {
        _almPubIniciar();
        renderAlmuerzosPublicPanel(panel);
        focusProductsPanel();
        syncOrderingAvailabilityUI();
        return;
    }

    // Custom renderer for the bebidas collection
    if (normalizeCategoryKey(selectedCategory.key) === 'bebidas') {
        renderBebidasPublicPanel(panel);
        focusProductsPanel();
        syncOrderingAvailabilityUI();
        return;
    }

    const rendered = renderManualCategoryGallery(
        panel,
        selectedCategory.name,
        [],
        products,
        allCategoryProducts
    );

    if (!rendered) {
        panel.innerHTML = '<p class="category-empty">No hay productos cargados en esta categoria.</p>';
    }

    focusProductsPanel();

    syncOrderingAvailabilityUI();
}
// --- BEBIDAS COLLECTION — PUBLIC MENU ---

function renderBebidasPublicPanel(panel) {
    if (!panel) return;
    panel.innerHTML = '';

    const activeBebidas = _latestBebidas.filter((b) => b.estado === 'active' && b.mostrar_categoria);

    if (!activeBebidas.length) {
        panel.innerHTML = '<p class="category-empty">No hay bebidas disponibles por ahora.</p>';
        return;
    }

    const gallery = document.createElement('div');
    gallery.className = 'bebidas-gallery-grid';
    gallery.style.display = 'grid';
    gallery.style.gridTemplateColumns = activeBebidas.length === 1 ? '1fr' : '1fr 1fr';
    gallery.style.gap = '15px';
    gallery.style.padding = '20px';
    if (activeBebidas.length === 1) {
        gallery.style.maxWidth = '420px';
        gallery.style.margin = '0 auto';
    }

    activeBebidas.forEach((bev) => {
        const item = document.createElement('div');
        item.className = 'card-pequena';
        item.style.cursor = 'pointer';
        item.addEventListener('click', () => openBebidaPublicPickerModal(bev));

        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = bev.image_url || _IMG_FINAL_FALLBACK;
        img.alt = bev.marca;
        img.style.width = '100%';
        img.style.borderRadius = '8px';
        img.addEventListener('error', () => {
            if (img.src !== window.location.origin + _IMG_FINAL_FALLBACK) img.src = _IMG_FINAL_FALLBACK;
        });

        const label = document.createElement('p');
        label.textContent = bev.marca;
        label.style.textAlign = 'center';
        label.style.fontWeight = 'bold';
        label.style.marginTop = '5px';
        label.style.color = '#000';

        item.appendChild(img);
        item.appendChild(label);
        gallery.appendChild(item);
    });

    panel.appendChild(gallery);
}

function openBebidaPublicPickerModal(bev) {
    const prev = document.getElementById('bebida-pub-picker-modal');
    if (prev) prev.remove();

    const overlay = document.createElement('div');
    overlay.id = 'bebida-pub-picker-modal';
    overlay.className = 'bebidas-modal-overlay';

    const card = document.createElement('div');
    card.className = 'bebidas-modal-card liquid-glass';
    card.style.maxWidth = '360px';
    card.style.width = '92vw';

    // Header
    const img = document.createElement('img');
    img.className = 'bebidas-modal-image';
    img.src = bev.image_url || _IMG_FINAL_FALLBACK;
    img.alt = bev.marca;
    img.addEventListener('error', () => { if (img.src !== window.location.origin + _IMG_FINAL_FALLBACK) img.src = _IMG_FINAL_FALLBACK; });

    const title = document.createElement('div');
    title.className = 'bebidas-modal-title';
    title.textContent = bev.marca;

    // Presentación label
    const presLabel = document.createElement('p');
    presLabel.style.cssText = 'margin:14px 0 6px;font-size:0.82rem;color:rgba(255,255,255,0.6);text-align:left;width:100%;padding:0 4px;';
    presLabel.textContent = 'Elige tu presentación:';

    // Presentación chips
    const presChips = document.createElement('div');
    presChips.className = 'combo-sabor-chips';
    presChips.style.justifyContent = 'flex-start';

    // Sabor section (hidden until presentación chosen)
    const saborSection = document.createElement('div');
    saborSection.style.cssText = 'width:100%;display:none;';

    const saborLabel = document.createElement('p');
    saborLabel.style.cssText = 'margin:14px 0 6px;font-size:0.82rem;color:rgba(255,255,255,0.6);text-align:left;padding:0 4px;';
    saborLabel.textContent = 'Elige el sabor:';

    const saborChips = document.createElement('div');
    saborChips.className = 'combo-sabor-chips';
    saborChips.style.justifyContent = 'flex-start';

    saborSection.appendChild(saborLabel);
    saborSection.appendChild(saborChips);

    let selectedPres = null;
    let selectedSabor = null;

    const renderSaborChips = () => {
        saborChips.innerHTML = '';
        if (!selectedPres || !selectedPres.sabores.length) {
            saborSection.style.display = 'none';
            return;
        }
        saborSection.style.display = '';
        selectedPres.sabores.forEach((sabor) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'combo-sabor-chip' + (selectedSabor === sabor ? ' active' : '');
            chip.textContent = sabor;
            chip.addEventListener('click', () => {
                selectedSabor = sabor;
                renderSaborChips();
            });
            saborChips.appendChild(chip);
        });
    };

    const renderPresChips = () => {
        presChips.innerHTML = '';
        bev.presentaciones.forEach((pres) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'combo-sabor-chip' + (selectedPres?.id === pres.id ? ' active' : '');
            const precioFmt = pres.precio ? ` — $${pres.precio.toLocaleString('es-CO')}` : '';
            chip.textContent = `${pres.nombre}${precioFmt}`;
            chip.addEventListener('click', () => {
                selectedPres = pres;
                selectedSabor = null;
                renderPresChips();
                renderSaborChips();
            });
            presChips.appendChild(chip);
        });
    };

    renderPresChips();

    const close = () => { overlay.remove(); _popGenericModal(close); };

    // Actions
    const actions = document.createElement('div');
    actions.className = 'bebidas-modal-actions';
    actions.style.marginTop = '18px';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'bebidas-modal-btn bebidas-modal-btn-secondary';
    closeBtn.textContent = 'Regresar';
    closeBtn.addEventListener('click', close);

    const orderBtn = document.createElement('button');
    orderBtn.type = 'button';
    orderBtn.className = 'bebidas-modal-btn bebidas-modal-btn-primary';
    orderBtn.textContent = 'Agregar al pedido';
    orderBtn.addEventListener('click', () => {
        if (!selectedPres) {
            presChips.classList.add('combo-sabor-shake');
            presChips.addEventListener('animationend', () => presChips.classList.remove('combo-sabor-shake'), { once: true });
            return;
        }
        if (selectedPres.sabores.length && !selectedSabor) {
            saborChips.classList.add('combo-sabor-shake');
            saborChips.addEventListener('animationend', () => saborChips.classList.remove('combo-sabor-shake'), { once: true });
            return;
        }
        close();
        let itemName = bev.marca;
        if (selectedPres) itemName += ` ${selectedPres.nombre}`;
        if (selectedSabor) itemName += ` (${selectedSabor})`;
        const price = selectedPres ? selectedPres.precio : 0;
        addItemToCart(itemName, 'Bebidas', { type: 'solo', staticPrice: price, upgradeHandled: true }, null);
    });

    actions.appendChild(closeBtn);
    actions.appendChild(orderBtn);

    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(presLabel);
    card.appendChild(presChips);
    card.appendChild(saborSection);
    card.appendChild(actions);
    overlay.appendChild(card);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay && _lastMousedownTarget === overlay) close();
    });

    document.body.appendChild(overlay);
    _pushGenericModal(close);
}

// --- FUNCIÓN GLOBAL MODAL BEBIDAS ---
function abrirModalBebida(nombre, ruta, categoria, options = {}) {
    if (normalizeCategoryKey(categoria) === 'almuerzos') { abrirModalAlmuerzo(nombre, ruta, categoria); return; }
    const prev = document.getElementById('bebidas-modal');
    if (prev) prev.remove();

    const modal = document.createElement('div');
    modal.id = 'bebidas-modal';
    modal.className = 'bebidas-modal-overlay';

    const card = document.createElement('div');
    card.className = 'bebidas-modal-card liquid-glass';

    const image = document.createElement('img');
    image.className = 'bebidas-modal-image';
    image.src = ruta;
    image.alt = nombre;

    const title = document.createElement('div');
    title.className = 'bebidas-modal-title';
    title.textContent = nombre;

    const actions = document.createElement('div');
    actions.className = 'bebidas-modal-actions';

    const close = () => { modal.remove(); _popGenericModal(close); };

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'bebidas-modal-btn bebidas-modal-btn-secondary';
    closeButton.textContent = 'Regresar';
    closeButton.addEventListener('click', close);

    const orderButton = document.createElement('button');
    const safeCategory = categoria || getSelectedCategoryName();
    const normalizedName = normalizeCategoryKey(nombre);
    const normalizedCategory = normalizeCategoryKey(safeCategory);
    const buttonId = `btn-modal-${normalizeAssetLookup(safeCategory)}-${normalizeAssetLookup(nombre)}`;
    orderButton.type = 'button';
    orderButton.className = 'bebidas-modal-btn bebidas-modal-btn-primary';
    orderButton.textContent = normalizedCategory.includes('combos mixtos') || normalizedCategory.includes('combos con papas y bebida')
        ? 'Seleccionar combo'
        : normalizedName.includes('adicion')
        ? 'Seleccionar adicion'
        : normalizedName.includes('bebida')
            ? 'Seleccionar bebida'
            : 'Pedir este producto';
    orderButton.addEventListener('click', () => {
        close();
        startProductOrderFlow(nombre, safeCategory, buttonId, { imagePath: options.orderImagePath || ruta });
    });

    actions.appendChild(closeButton);
    actions.appendChild(orderButton);

    card.appendChild(image);
    card.appendChild(title);
    card.appendChild(actions);
    modal.appendChild(card);

    modal.addEventListener('click', (event) => {
        if (event.target === modal && _lastMousedownTarget === modal) {
            close();
        }
    });

    document.body.appendChild(modal);
    _pushGenericModal(close);
}

function focusMenuSection(targetSection, targetId) {
    if (!targetSection) {
        return;
    }

    const sectionName = targetSection.dataset.sectionName || targetSection.querySelector('.menu-section-title')?.textContent?.trim() || 'PORTADA';
    updateDynamicWhatsAppLink(sectionName);
    setActiveMenuNavLink(targetId);

    targetSection.classList.remove('focus-highlight');
    void targetSection.offsetWidth;
    targetSection.classList.add('focus-highlight');
    targetSection.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
}

function _getRestaurantName() {
    return _publicBrandingConfig.restaurantName || 'Roal Burger';
}

function applyBrandingConfig(configRaw) {
    const config = normalizeBranding(configRaw || {});
    _publicBrandingConfig = config;

    const root = document.documentElement;
    root.style.setProperty('--brand-primary', config.primaryColor);
    root.style.setProperty('--brand-secondary', config.secondaryColor);
    root.style.setProperty('--brand-accent', config.accentColor);
    root.style.setProperty('--landing-bg-color', config.bgColor);
    root.style.setProperty('--landing-button-border-color', config.buttonBorderColor);
    root.style.setProperty('--landing-font-family', config.fontFamily);
    root.style.setProperty('--landing-font-size-base', `${config.fontSizeBase}px`);
    root.style.setProperty('--landing-animation-speed', String(config.animationSpeed));

    ensureLandingGoogleFont(config.fontFamily);

    globalInteractionVolume = config.interactionVolume;

    document.body.dataset.theme = config.template;
    document.title = 'Roal Burger | Hamburguesas, pepitos y salchipapas en Armenia';

    const footer = document.querySelector('.footer p');
    if (footer) {
        footer.textContent = `${config.restaurantName} - ${config.slogan}`;
    }

    const carouselTitleEl = document.querySelector('.home-section-title');
    if (carouselTitleEl && configRaw && configRaw.carousel_title) {
        carouselTitleEl.textContent = configRaw.carousel_title;
    }
}

function ensureLandingGoogleFont(fontFamily) {
    const family = String(fontFamily || '').toLowerCase();
    const familyParamMap = {
        // roboto: no se carga; marca-2027.css la reemplaza por Poppins.
        manrope: 'Manrope:wght@400;500;700;800',
        'plus jakarta sans': 'Plus+Jakarta+Sans:wght@400;600;700',
        'space grotesk': 'Space+Grotesk:wght@400;500;700'
    };

    const key = Object.keys(familyParamMap).find((item) => family.includes(item));
    if (!key) {
        return;
    }

    let link = document.getElementById('dynamicLandingFont');
    if (!link) {
        link = document.createElement('link');
        link.id = 'dynamicLandingFont';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
    }

    link.href = `https://fonts.googleapis.com/css2?family=${familyParamMap[key]}&display=swap`;
}

// Suscribe en tiempo real, pero si el canal realtime de Firestore nunca llega a conectar
// (bloqueado por el navegador embebido de WhatsApp/Instagram, redes corporativas, etc.) el
// error quedaba silenciado (segundo callback vacío `() => {}`) y el menú público se quedaba
// en blanco para siempre — sin reintento ni mensaje, el cliente solo veía el fondo. Ante un
// error de conexión se hace una lectura única (.get(), HTTPS normal en vez de WebChannel
// persistente) para que el contenido igual cargue aunque el realtime no logre conectar.
//
// Encontrado 2026-08-25: en Safari/WebKit real (celular) el canal WebChannel responde 200 OK
// a nivel de red pero el callback de datos JAMAS se dispara -- ni onData ni el error de abajo,
// se queda colgado para siempre sin ningun aviso. El error-callback no alcanza a cubrir este
// caso porque no hay ningun error, solo silencio. Se agrega un timeout: si a los 6s no llego
// ningun snapshot real, se fuerza el mismo fallback de lectura unica (.get()) igual que ante un
// error explicito -- cubre tanto "el canal murio con error" como "el canal nunca respondio nada".
function _liveOrOnceSnapshot(ref, onData) {
    let received = false;
    const wrappedOnData = (snapshot) => {
        received = true;
        clearTimeout(stallTimer);
        onData(snapshot);
    };
    const stallTimer = setTimeout(() => {
        if (!received) {
            ref.get().then(wrappedOnData).catch(() => {});
        }
    }, 6000);
    const unsubscribe = ref.onSnapshot(wrappedOnData, () => {
        clearTimeout(stallTimer);
        ref.get().then(wrappedOnData).catch(() => {});
    });
    return () => {
        clearTimeout(stallTimer);
        unsubscribe();
    };
}

// productos y categorias son 2 listeners independientes que llegan casi al mismo tiempo en cada
// carga de página (mismo round-trip de red) -- sin esto, cada uno dispara por su cuenta el
// renderizado completo del menú (renderDynamicCategorySections/renderFeaturedCards, el costo más
// pesado del archivo, ya perfilado en ~66-70ms), duplicando el trabajo para cada visitante. Mismo
// patrón de debounce de 60ms ya usado en renderCategoryExplorer (línea ~9223) para el mismo
// problema -- coalesce ambos disparos en un solo render.
let _menuRenderDebounceTimer = null;
function _scheduleFullMenuRerender(carousel) {
    clearTimeout(_menuRenderDebounceTimer);
    _menuRenderDebounceTimer = setTimeout(() => {
        renderDynamicCategorySections();
        renderFeaturedCards(carousel);
    }, 60);
}

// Último menú guardado en el celular: se pinta al volver, mientras llega el actual de la base
// (patrón stale-while-revalidate, web.dev). Es solo para MIRAR: no se puede agregar al carrito
// hasta que lleguen los productos en vivo, para nunca cobrar un precio viejo.
const MENU_GUARDADO_KEY = 'roalburger-menu-v1';
const MENU_GUARDADO_MAX_MS = 7 * 24 * 60 * 60 * 1000;
let _menuEsGuardado = false;
let _categoriasCrudas = [];

function _leerMenuGuardado() {
    try {
        const m = JSON.parse(localStorage.getItem(MENU_GUARDADO_KEY) || 'null');
        if (!m || !Array.isArray(m.productos) || !m.productos.length || !Array.isArray(m.categorias) || !m.categorias.length) return null;
        return Date.now() - m.t < MENU_GUARDADO_MAX_MS ? m : null;
    } catch (_) { return null; }
}

function _guardarMenu() {
    if (_menuEsGuardado || !latestProducts.length || !_categoriasCrudas.length) return;
    try {
        // Sin fotos incrustadas (data:), que llenarían el espacio del navegador.
        localStorage.setItem(MENU_GUARDADO_KEY, JSON.stringify(
            { t: Date.now(), productos: latestProducts, categorias: _categoriasCrudas },
            (k, v) => (typeof v === 'string' && v.startsWith('data:') ? '' : v)
        ));
    } catch (_) { /* sin espacio o modo privado: se carga como siempre */ }
}

function _avisoMenuActualizando() {
    if (!_menuEsGuardado) return false;
    showStatusToast('Actualizando precios… toca de nuevo en un momento.');
    return true;
}

function _aplicarCategorias(list) {
    const catSort = (a, b) => {
        const oa = a.order ?? 9999;
        const ob = b.order ?? 9999;
        if (oa !== ob) return oa - ob;
        return String(a.name || '').localeCompare(String(b.name || ''), 'es');
    };
    const toMeta = (category) => ({
        name: category.name,
        key: normalizeCategoryKey(category.name),
        image_url: String(category.image_url || '').trim(),
        order: category.order != null ? Number(category.order) : undefined
    });

    _categoriasCrudas = list;
    allCategoryMeta = list.map(toMeta).filter((category) => category.name && category.key).sort(catSort);

    activeCategoryMeta = list
        .filter((category) => category.active !== false)
        .map((category) => ({
            ...toMeta(category),
            bebidas_menu: category.bebidas_menu !== false,
            acompanantes_menu: category.acompanantes_menu !== false,
            combos_menu: category.combos_menu !== false
        }))
        .sort(catSort);
    activeCategories = new Set(activeCategoryMeta.map((item) => item.key));
}

function _mostrarMenuGuardado(carousel) {
    const m = _leerMenuGuardado();
    if (!m || latestProducts.length) return;
    try {
        _menuEsGuardado = true;
        latestProducts = m.productos;
        _aplicarCategorias(m.categorias);
        applyCategoryVisibility();
        renderTemporadaPromoHome();
        _scheduleFullMenuRerender(carousel);
        renderCategoryExplorer();
        refreshCatalogScreenIfNeeded();
    } catch (_) {
        latestProducts = [];
    }
}

async function renderPublicFeaturedFromAdmin() {
    // #featured-carousel-dynamic se borro (era el carrusel del #main-menu muerto, ver limpieza
    // del 2026-08-24) -- "carousel" puede quedar null a proposito de aca en adelante.
    // renderFeaturedCards ya tolera un carousel null (guard agregado en esa misma limpieza), asi
    // que NO hay que cortar la funcion entera aca: esta funcion engancha los 4 listeners reales
    // del menu publico (productos/categorias/botones/branding) -- cortar temprano por un elemento
    // visual muerto dejaba el catalogo entero sin cargar nunca (bug real encontrado 2026-08-25).
    const carousel = document.getElementById('featured-carousel-dynamic');

    if (typeof initFirebaseServices !== 'function') {
        return;
    }

    let firebaseDb;
    try {
        firebaseDb = initFirebaseServices().db;
    } catch (error) {
        return;
    }

    if (featuredProductsUnsubscribe || categoriesUnsubscribe || buttonsUnsubscribe || brandingUnsubscribe) {
        return;
    }

    _mostrarMenuGuardado(carousel);

    featuredProductsUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('productos'), (snapshot) => {
        _menuEsGuardado = false;
        latestProducts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        latestProducts.forEach((p) => { const d = _descMenu(p.nombre, p.descripcion || p.description); if (d) { p.descripcion = d; if (p.description) p.description = d; } });
        _guardarMenu();
        renderTemporadaPromoHome();
        _promoProductsReady = true;
        _scheduleFullMenuRerender(carousel);
        renderCategoryExplorer();
        updatePromoModalContent();
        renderExtraPromoCards();
        render2x1Cards();
        if (_promoModalPendingOpen) {
            _promoModalPendingOpen = false;
            openPromoScreen();
        }
        refreshCatalogScreenIfNeeded();
        // 27 dic 2026: con los productos ya cargados, el carrito muestra fotos y "¿Le sumas algo?".
        if (cartUI && document.documentElement.classList.contains('wm-modelo')) { try { renderCartUI(); } catch (e) { /* nada */ } }
    });

    categoriesUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('categorias'), (snapshot) => {
        _aplicarCategorias(snapshot.docs.map((doc) => doc.data()));
        _guardarMenu();
        if (typeof _almPubRefrescar === 'function') _almPubRefrescar();
        applyCategoryVisibility();
        _scheduleFullMenuRerender(carousel);
        renderCategoryExplorer();
        updatePromoModalContent();
        refreshCatalogScreenIfNeeded();
    });

    buttonsUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('botones'), (snapshot) => {
        buttonConfigsMap = new Map();
        snapshot.docs.forEach((doc) => {
            buttonConfigsMap.set(doc.id, normalizeButtonConfig(doc.data(), doc.id));
        });
        renderConfiguredButtons();
    });

    brandingUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('configuracion').doc('config_landing'), (doc) => {
        applyBrandingConfig(doc.exists ? doc.data() : DEFAULT_BRANDING);
    });

    recomendadoOverrideUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('codigo_dia_publico').doc('hoy'), (doc) => {
        _codigoDiaPublico = doc.exists ? doc.data() : null;
        if (_promoProductsReady) updatePromoModalContent();
    });

    promocionesUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('promociones'), (snap) => {
        _promosData = snap.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((p) => p.activo !== false)
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
        renderExtraPromoCards();
    });

    combosEspecialesListenerUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('combos_especiales'), (snap) => {
        _combosEspecialesData = snap.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((c) => c.activo !== false)
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
        renderCombosEspeciales();
    });

    promos2x1Unsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('promos_2x1'), (snap) => {
        _promos2x1Data = snap.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((p) => p.activo !== false)
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
        render2x1Cards();
        renderFestivalHome();
    });

    openingAdUnsubscribe = _liveOrOnceSnapshot(firebaseDb.collection('configuracion').doc('anuncio_apertura'), (doc) => {
        _openingAdConfig = doc.exists ? doc.data() : null;
        maybeShowOpeningAd();
    });
}

function updateDynamicWhatsAppLink(sectionName) {
    if (sectionName) {
        activeMenuSection = sectionName;
    }
}

function setActiveMenuNavLink(targetId) {
    const navLinks = document.querySelectorAll('.menu-nav-link');
    navLinks.forEach((link) => {
        const isActive = link.dataset.target === targetId;
        link.classList.toggle('active', isActive);
    });
}

function openDrawerMenu() {
    const drawer = document.getElementById('menuDrawer');
    const overlay = document.getElementById('drawerOverlay');
    if (drawer) {
        drawer.classList.add('open');
    }
    if (overlay) {
        overlay.classList.add('show');
    }
    _pushGenericModal(closeDrawerMenu);
}

function closeDrawerMenu() {
    const drawer = document.getElementById('menuDrawer');
    const overlay = document.getElementById('drawerOverlay');
    const wasOpen = Boolean(drawer?.classList.contains('open'));
    if (drawer) {
        drawer.classList.remove('open');
    }
    if (overlay) {
        overlay.classList.remove('show');
    }
    if (wasOpen) _popGenericModal(closeDrawerMenu);
}

// Panel de secciones (Combos/Cupones/Ayuda) que abre el ☰ de la barra superior — reemplaza a la
// barra inferior retirada. Calcado del mismo patron open/close de openDrawerMenu/closeDrawerMenu.
function openSectionsDrawer() {
    document.getElementById('sectionsDrawer')?.classList.add('open');
    const overlay = document.getElementById('sectionsDrawerOverlay');
    if (overlay) overlay.hidden = false;
    _pushGenericModal(closeSectionsDrawer);
}

function closeSectionsDrawer() {
    const drawer = document.getElementById('sectionsDrawer');
    const wasOpen = Boolean(drawer?.classList.contains('open'));
    drawer?.classList.remove('open');
    const overlay = document.getElementById('sectionsDrawerOverlay');
    if (overlay) overlay.hidden = true;
    if (wasOpen) _popGenericModal(closeSectionsDrawer);
}

function setupMenuNavigation() {
    const modalContent = document.querySelector('#menuModal .modal-content');
    const navLinks = document.querySelectorAll('.menu-nav-link');
    const menuSections = document.querySelectorAll('.menu-section');
    const drawerToggle = document.getElementById('drawerToggle');
    const drawerClose = document.getElementById('drawerClose');
    const drawerOverlay = document.getElementById('drawerOverlay');

    if (!modalContent || navLinks.length === 0 || menuSections.length === 0) {
        return;
    }

    if (drawerToggle) {
        drawerToggle.addEventListener('click', openDrawerMenu);
    }

    if (drawerClose) {
        drawerClose.addEventListener('click', closeDrawerMenu);
    }

    if (drawerOverlay) {
        drawerOverlay.addEventListener('click', closeDrawerMenu);
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = link.dataset.target;
            const targetSection = document.getElementById(targetId);

            if (!targetSection) {
                return;
            }

            link.classList.remove('click-feedback');
            void link.offsetWidth;
            link.classList.add('click-feedback');
            closeDrawerMenu();
            focusMenuSection(targetSection, targetId);
        });
    });

    const firstSection = menuSections[0];
    if (firstSection) {
        const firstSectionName = firstSection.dataset.sectionName || 'PORTADA';
        updateDynamicWhatsAppLink(firstSectionName);
        setActiveMenuNavLink(firstSection.id);
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                const section = entry.target;
                const sectionName = section.dataset.sectionName || section.querySelector('.menu-section-title')?.textContent?.trim() || 'PORTADA';
                updateDynamicWhatsAppLink(sectionName);
                setActiveMenuNavLink(section.id);
            });
        }, {
            root: modalContent,
            threshold: 0.6
        });

        menuSections.forEach((section) => observer.observe(section));
    }

}

function openLink(platform) {
    const config = getButtonConfigByPlatform(platform);
    if (!config) {
        return;
    }

    if (config.soundEnabled) {
        playClickSound(config.volume);
    }

    if (config.estado === 'paused') {
        return;
    }

    if (config.actionType === 'menu-modal') {
        openMenuModal();
        trackMenuModal();
        return;
    }

    if (config.link) {
        window.open(config.link, '_blank', 'noopener,noreferrer');
    }
}

function resolveMenuSectionImage(section) {
    if (!section) return '';
    const sectionKey = normalizeCategoryKey(section.id || '');
    const sectionNameKey = normalizeCategoryKey(section.dataset.sectionName || section.querySelector('.menu-section-title')?.textContent || '');
    const targetKey = normalizeCategoryKey(SECTION_CATEGORY_KEYS[section.id] || sectionNameKey);

    const catMeta = (Array.isArray(allCategoryMeta) ? allCategoryMeta : [])
        .concat(Array.isArray(activeCategoryMeta) ? activeCategoryMeta : []);

    const matchedCategory = catMeta.find((category) => {
        const categoryKey = normalizeCategoryKey(category?.key || category?.name || '');
        if (!categoryKey) return false;
        if (categoryKey === targetKey || categoryKey === sectionNameKey) return true;
        if (targetKey === 'combos' && categoryKey.includes('combo')) return true;
        if (targetKey === 'perros y salchipapas' && (categoryKey.includes('perro') || categoryKey.includes('salchipapa'))) return true;
        if (sectionNameKey.includes(categoryKey) || categoryKey.includes(sectionNameKey)) return true;
        return false;
    });
    if (matchedCategory?.image_url) return matchedCategory.image_url;

    const fallbackProduct = (latestProducts || []).find((product) => {
        const productCategory = normalizeCategoryKey(product.categoria || product.category || '');
        if (!productCategory) return false;
        if (productCategory === targetKey || productCategory === sectionNameKey) return true;
        if (targetKey === 'combos' && productCategory.includes('combo')) return true;
        if (targetKey === 'perros y salchipapas' && (productCategory.includes('perro') || productCategory.includes('salchipapa'))) return true;
        if (sectionNameKey.includes(productCategory) || productCategory.includes(sectionNameKey)) return true;
        return false;
    });
    return String(fallbackProduct?.imagen_url || fallbackProduct?.image_url || '').trim();
}

function openMenuModal() {
    const modal = document.getElementById('menuModal');
    if (!modal) return;

    modal.querySelectorAll('.menu-section[data-section-name]').forEach(section => {
        const sectionKey = normalizeCategoryKey(section.dataset.sectionName || '');
        if (!sectionKey || sectionKey === normalizeCategoryKey('PORTADA')) return;
        const resolvedImage = resolveMenuSectionImage(section);
        if (resolvedImage) {
            const img = section.querySelector('img.menu-image');
            if (img) {
                img.src = resolvedImage;
                img.onerror = () => { if (img.src !== window.location.origin + _IMG_FINAL_FALLBACK) img.src = _IMG_FINAL_FALLBACK; };
            }
        }
    });

    modal.style.display = 'block';
    syncBodyScrollLock();
    updateDynamicWhatsAppLink(activeMenuSection);
    _pushGenericModal(closeMenuModal);
}

function closeMenuModal() {
    const modal = document.getElementById('menuModal');
    if (!modal) {
        return;
    }

    const wasOpen = modal.style.display !== 'none' && modal.style.display !== '';
    modal.style.display = 'none';
    closeDrawerMenu();
    syncBodyScrollLock();
    if (wasOpen) _popGenericModal(closeMenuModal);
}



// ===== CÓDIGO DEL DÍA (antes "Recomendado del día") =====
// El producto del día, su precio con descuento y los cupos los decide el SERVIDOR
// (functions/codigoDia.js) y se leen de codigo_dia_publico/hoy -- que nunca trae la palabra. El
// cliente ya no calcula nada: sin código válido el producto se vende a precio normal, y con
// código el servidor lo vuelve a validar y consume el cupo al crear el pedido.
const CODIGO_DIA_INSTAGRAM_URL = 'https://www.instagram.com/roalburger/';
const CODIGO_DIA_INSTAGRAM_HANDLE = '@roalburger';
let _codigoDiaPublico = null;
let _promoProductsReady = false;
let _promoModalPendingOpen = false;
let _promosData = [];
let _combosEspecialesData = [];
let _promos2x1Data = [];
let _openingAdConfig = null;
let _openingAdShown = false;

function getCurrentBogotaDateParts(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: ORDERING_SCHEDULE.timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(now);

    return {
        year: Number(parts.find((part) => part.type === 'year')?.value || 0),
        month: Number(parts.find((part) => part.type === 'month')?.value || 1),
        day: Number(parts.find((part) => part.type === 'day')?.value || 1)
    };
}

// Categorías que no van en "destacados" (bebidas, adicionales, salsas, entradas y combos).
const FEATURED_EXCLUDED_CATEGORY_PARTS = ['bebidas y adicionales', 'adicionales', 'bebidas', 'nuestras salsas', 'entradas'];
function isExcludedRecommendedCategory(categoryName) {
    const normalizedCategory = normalizeCategoryKey(categoryName);
    if (normalizedCategory.includes('combo')) return true;
    return FEATURED_EXCLUDED_CATEGORY_PARTS.some((part) => normalizedCategory.includes(part));
}

function _codigoDiaHoyKey() {
    const { year, month, day } = getCurrentBogotaDateParts();
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// La vista pública de HOY, o null si no hay código hoy (miércoles, cierre, inactivo, o el doc
// quedó de ayer porque la programación de medianoche todavía no corrió).
function getCodigoDiaHoy() {
    const v = _codigoDiaPublico;
    if (!v || v.activo !== true || v.fecha !== _codigoDiaHoyKey() || !v.productoNombre) return null;
    const raw = latestProducts.find((p) => p.id === v.productoId)
        || latestProducts.find((p) => normalizeCategoryKey(p.nombre || p.name) === normalizeCategoryKey(v.productoNombre));
    if (raw && String(raw.estado || (raw.paused ? 'paused' : 'active')).toLowerCase() === 'paused') return null;
    return {
        ...v,
        nombre: String(raw?.nombre || raw?.name || v.productoNombre).trim(),
        categoria: String(raw?.categoria || raw?.category || v.categoria || '').trim(),
        image_url: normalizeImageAssetPath(v.foto || (raw ? resolveProductImage(raw) : '') || _IMG_FINAL_FALLBACK),
        precioNormal: Number(v.precioNormal) || (raw ? resolveProductDisplayPrice(raw) : 0),
        precioConDescuento: Number(v.precioConDescuento) || 0,
        porcentaje: Number(v.porcentaje) || 0,
        cupos: Number(v.cupos) || 0,
        cuposRestantes: Math.max(0, Number(v.cuposRestantes) || 0),
        // Pasada la hora de cierre (10 p. m. por defecto, hora Colombia) el servidor ya no lo acepta: se muestra igual que agotado.
        agotado: v.agotado === true || Number(v.cuposRestantes) <= 0 || _codigoDiaPasoElCierre(v.horaCierre)
    };
}

function _codigoDiaPasoElCierre(horaCierre) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(horaCierre || ''));
    if (!m) return false;
    const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const minutosAhora = Number(partes.find((p) => p.type === 'hour').value) * 60 + Number(partes.find((p) => p.type === 'minute').value);
    return minutosAhora >= Number(m[1]) * 60 + Number(m[2]);
}

function _codigoDiaLineaEnCarrito() {
    return shoppingCart.find((item) => item.orderOptions?.codigoDia);
}

function _codigoDiaCuposTexto(hoy) {
    return hoy.agotado ? 'Agotado por hoy' : `Quedan ${hoy.cuposRestantes} de ${hoy.cupos}`;
}

// Una sola tarjeta para el inicio del menú y la pantalla Cupones.
function buildCodigoDiaCard(hoy, origen) {
    const card = document.createElement('article');
    card.className = 'codigo-dia-card liquid-glass';
    card.dataset.codigoDiaCard = origen;
    const yaEnCarrito = Boolean(_codigoDiaLineaEnCarrito());
    const inputId = `codigoDiaInput-${origen}`;

    card.innerHTML = `
        <div class="codigo-dia-top">
            <span class="codigo-dia-kicker">⭐ Recomendado del día</span>
            <span class="codigo-dia-badge">-${hoy.porcentaje}% con código</span>
        </div>
        <div class="codigo-dia-main">
            <div class="codigo-dia-img-wrap"><img class="codigo-dia-img" alt="" loading="lazy"></div>
            <div class="codigo-dia-info">
                <strong class="codigo-dia-name"></strong>
                <div class="codigo-dia-prices">
                    <s class="codigo-dia-orig">${formatCurrency(hoy.precioNormal)}</s>
                    <span class="codigo-dia-price">${formatCurrency(hoy.precioConDescuento)}</span>
                </div>
                <span class="codigo-dia-cupos${hoy.agotado ? ' is-agotado' : ''}">${_codigoDiaCuposTexto(hoy)}</span>
            </div>
        </div>
        ${hoy.agotado ? `
        <p class="codigo-dia-agotado" role="status">Se acabaron los de hoy ✅ Mañana a las 12, nuevo código</p>
        ` : `
        <form class="codigo-dia-form" novalidate>
            <label class="codigo-dia-label" for="${inputId}">Código del día</label>
            <div class="codigo-dia-row">
                <input type="text" id="${inputId}" class="codigo-dia-input" maxlength="20" placeholder="Ej. CHAMO27"
                       autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done">
                <button type="submit" class="codigo-dia-apply">${yaEnCarrito ? 'En tu carrito ✓' : 'Aplicar'}</button>
            </div>
            <p class="codigo-dia-msg" role="status" aria-live="polite"></p>
        </form>
        <p class="codigo-dia-hint">¿Tienes el código del día? Búscalo hoy en nuestras historias de Instagram 👀</p>
        `}
        <div class="codigo-dia-actions">
            <a class="codigo-dia-ig" href="${CODIGO_DIA_INSTAGRAM_URL}" target="_blank" rel="noopener">${CODIGO_DIA_INSTAGRAM_HANDLE}</a>
            <button type="button" class="codigo-dia-normal">Pedir a precio normal</button>
        </div>`;

    const img = card.querySelector('.codigo-dia-img');
    img.src = hoy.image_url;
    img.alt = hoy.nombre;
    img.addEventListener('error', () => { img.src = _IMG_FINAL_FALLBACK; }, { once: true });
    card.querySelector('.codigo-dia-name').textContent = hoy.nombre;

    card.querySelector('.codigo-dia-normal').addEventListener('click', () => {
        _hapticTap();
        startProductOrderFlow(hoy.nombre, hoy.categoria, `codigo-dia-normal-${origen}`);
    });

    const form = card.querySelector('.codigo-dia-form');
    if (form) {
        const input = form.querySelector('.codigo-dia-input');
        const btn = form.querySelector('.codigo-dia-apply');
        const msg = form.querySelector('.codigo-dia-msg');
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
            msg.textContent = '';
            msg.classList.remove('is-ok', 'is-err');
        });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            _aplicarCodigoDia(hoy, input, btn, msg, origen);
        });
    }
    return card;
}

async function _aplicarCodigoDia(hoy, input, btn, msg, origen) {
    _hapticTap();
    const setMsg = (text, ok) => {
        msg.textContent = text;
        msg.classList.toggle('is-ok', ok === true);
        msg.classList.toggle('is-err', ok === false);
    };
    if (_codigoDiaLineaEnCarrito()) {
        setMsg('Ya tienes el código del día en tu carrito ✓', true);
        return;
    }
    const codigo = String(input.value || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (codigo.length < 4) {
        setMsg('Escribe el código que viste en nuestras historias de Instagram.', false);
        input.focus();
        return;
    }
    // Igual que los demás cupones: redimir exige cuenta (el celular de la cuenta es el que
    // queda con el candado de un uso por día).
    if (!activeCustomerProfile) {
        openPromoRegistrationPrompt();
        return;
    }
    const fn = getPublicFirebaseFunctions();
    if (!fn) { setMsg('No pudimos conectar. Revisa tu conexión e intenta de nuevo.', false); return; }

    btn.disabled = true;
    const labelPrev = btn.textContent;
    btn.textContent = 'Validando…';
    try {
        const res = (await fn.httpsCallable('validarCodigoDia')({ codigo })).data || {};
        if (res.estado !== 'valido') {
            setMsg(res.mensaje || 'Ese código no es válido hoy.', false);
            if (res.estado === 'agotado' && _codigoDiaPublico) {
                _codigoDiaPublico = { ..._codigoDiaPublico, agotado: true, cuposRestantes: 0 };
                setTimeout(updatePromoModalContent, 2500);
            }
            return;
        }
        const porcentaje = Number(res.porcentaje) || hoy.porcentaje;
        addItemToCart(hoy.nombre, hoy.categoria, {
            type: 'solo',
            imagePath: hoy.image_url,
            recommendedDiscount: true,
            discountRate: porcentaje / 100,
            couponId: 'codigo_dia',
            codigoDia: codigo,
            upgradeHandled: true
        }, `codigo-dia-${origen}`);
        if (typeof trackButtonClick === 'function') trackButtonClick('btn-codigo-dia', `Código del día - ${hoy.nombre}`);
        setMsg(`¡Listo! ${hoy.nombre} con ${porcentaje}% quedó en tu carrito. El cupo se confirma al enviar el pedido.`, true);
        btn.textContent = 'En tu carrito ✓';
    } catch (err) {
        console.error('validarCodigoDia:', err);
        setMsg(String(err?.code || '').includes('resource-exhausted')
            ? (err.message || 'Demasiados intentos. Espera unos minutos.')
            : 'No pudimos validar el código. Intenta de nuevo.', false);
    } finally {
        btn.disabled = false;
        if (btn.textContent === 'Validando…') btn.textContent = labelPrev;
    }
}

// Tarjeta fija al INICIO del menú (encima del catálogo, fuera de menuCarouselBody que se
// reconstruye entero en cada render).
function renderCodigoDiaHome() {
    const slot = document.getElementById('codigoDiaHome');
    if (!slot) return;
    const hoy = getCodigoDiaHoy();
    // No pisar lo que el cliente está escribiendo cuando llega un eco de Firestore (cupos).
    const escribiendo = slot.contains(document.activeElement) && document.activeElement.classList.contains('codigo-dia-input');
    if (escribiendo && hoy && !hoy.agotado) {
        const cupos = slot.querySelector('.codigo-dia-cupos');
        if (cupos) cupos.textContent = _codigoDiaCuposTexto(hoy);
        return;
    }
    slot.innerHTML = '';
    slot.hidden = !hoy;
    if (hoy) slot.appendChild(buildCodigoDiaCard(hoy, 'inicio'));
}

// ===== BURGER TRIFÁSICA (Festival Sabe a Quindío) =====
// Tarjeta al inicio del menú hasta el 08/11/2026 23:59 (hora Colombia). Se pide como cualquier
// producto del catálogo: NO usa código, cupón ni canal "usar en local".
const FESTIVAL_TRIFASICA_HASTA = Date.parse('2026-11-08T23:59:59-05:00');
// Bloqueo manual (2026-11-08): la Burger Trifásica se agotó. La tarjeta queda con la banda AGOTADO
// y no se puede pedir (ni desde la tarjeta ni desde el catálogo). Poner en false para reabrir.
const FESTIVAL_TRIFASICA_AGOTADA = true;

function _esTrifasicaAgotada(productName) {
    return FESTIVAL_TRIFASICA_AGOTADA && normalizeCategoryKey(String(productName || '')).includes('trifasica');
}

function _avisoTrifasicaAgotada() {
    _showLockedToast('🍔 La Burger Trifásica está agotada');
}

function renderFestivalHome() {
    const slot = document.getElementById('festivalHome');
    if (!slot) return;
    const raw = Date.now() <= FESTIVAL_TRIFASICA_HASTA
        ? latestProducts.find((p) => normalizeCategoryKey(p.nombre || p.name || '').includes('trifasica')
            && String(p.estado || (p.paused ? 'paused' : 'active')).toLowerCase() !== 'paused')
        : null;
    slot.innerHTML = '';
    slot.hidden = !raw;
    if (!raw) return;

    const nombre = String(raw.nombre || raw.name || 'Burger Trifásica').trim();
    const categoria = String(raw.categoria || raw.category || '').trim();
    // ¿La burger está en 2x1? (ficha del producto o promo de la colección). Si sí, la tarjeta
    // suma el 2x1 directo al carrito: sin cupón, sin código y sin canal "usar en local".
    const promoColeccion = (Array.isArray(_promos2x1Data) ? _promos2x1Data : []).find((p) => p.producto_id === raw.id && p.activo !== false);
    const es2x1 = raw.promo2x1?.activo === true || Boolean(promoColeccion);
    const incremento = raw.promo2x1?.incremento === true || promoColeccion?.incremento === true;
    const unitPrice = resolveProductDisplayPrice(raw);
    const imgSrc = normalizeImageAssetPath((es2x1 && raw.promo2x1?.image_url) || resolveProductImage(raw) || _IMG_FINAL_FALLBACK);
    const precios = es2x1
        ? `<s class="codigo-dia-orig">${formatCurrency(unitPrice * 2)}</s>
           <span class="codigo-dia-price">${formatCurrency(unitPrice)}</span>`
        : `<span class="codigo-dia-price">${formatCurrency(unitPrice)}</span>`;
    const card = document.createElement('article');
    const agotada = FESTIVAL_TRIFASICA_AGOTADA;
    card.className = 'codigo-dia-card liquid-glass' + (agotada ? ' festival-agotado' : '');
    card.innerHTML = `
        ${agotada ? '<div class="festival-agotado-banda" role="status">AGOTADO</div>' : ''}
        <div class="codigo-dia-top">
            <span class="codigo-dia-kicker">🏆 Festival Sabe a Quindío</span>
            <span class="codigo-dia-badge">${es2x1 ? '2×1 · hasta el 8 de nov.' : 'Hasta el 8 de nov.'}</span>
        </div>
        <div class="codigo-dia-main">
            <div class="codigo-dia-img-wrap"><img class="codigo-dia-img" alt="" loading="lazy"></div>
            <div class="codigo-dia-info">
                <strong class="codigo-dia-name"></strong>
                <div class="codigo-dia-prices">${precios}</div>
                <span class="codigo-dia-cupos">Tres proteínas, un solo antojo</span>
                ${es2x1 ? '<span class="codigo-dia-cupos">Llévate 2 por el precio de 1</span>' : ''}
            </div>
        </div>
        <div class="codigo-dia-actions">
            <button type="button" class="codigo-dia-ig festival-info">Información</button>
            <button type="button" class="codigo-dia-normal festival-pedir"><span class="festival-mano" aria-hidden="true">👉</span> Pedir ahora</button>
        </div>`;
    const img = card.querySelector('.codigo-dia-img');
    img.src = imgSrc;
    img.alt = nombre;
    img.addEventListener('error', () => { img.src = _IMG_FINAL_FALLBACK; }, { once: true });
    card.querySelector('.codigo-dia-name').textContent = nombre;
    if (agotada) {
        const btnPedir = card.querySelector('.festival-pedir');
        btnPedir.disabled = true;
        btnPedir.textContent = 'Agotado';
        card.querySelector('.festival-info')?.remove(); // el aviso está suspendido: no hay información que abrir
    }
    card.querySelector('.festival-pedir').addEventListener('click', () => {
        _hapticTap();
        if (agotada) { _avisoTrifasicaAgotada(); return; }
        if (es2x1) {
            addItemToCart(nombre, categoria, {
                type: 'solo',
                imagePath: imgSrc,
                promoLabel: `PROMOCIÓN 2×1 — ${nombre} (incluye 2)`,
                promo2x1: true,
                promo2x1Incremento: incremento
            }, 'festival-trifasica-2x1', 1);
        } else {
            startProductOrderFlow(nombre, categoria, 'festival-trifasica');
        }
    });
    card.querySelector('.festival-info')?.addEventListener('click', () => {
        if (typeof window.abrirFestivalInfo === 'function') window.abrirFestivalInfo();
    });
    slot.appendChild(card);
}

function updatePromoModalContent() {
    renderCodigoDiaHome();
    renderFestivalHome();
    const body = document.getElementById('promoCarouselBody');
    const screen = document.getElementById('promoCarouselScreen');
    if (body && screen && !screen.hidden && !body.contains(document.activeElement)) renderPromoCarousels();
}

function _applyPromoCarousel(container) {
    const items = [...container.children];
    if (items.length <= 1) return;

    container.innerHTML = '';

    const carousel = document.createElement('div');
    carousel.className = 'promo-carousel';

    const track = document.createElement('div');
    track.className = 'promo-carousel-track';

    items.forEach((item) => {
        const slide = document.createElement('div');
        slide.className = 'promo-carousel-slide';
        slide.appendChild(item);
        track.appendChild(slide);
    });

    const dotsEl = document.createElement('div');
    dotsEl.className = 'promo-carousel-dots';
    let activeIdx = 0;

    const dotBtns = items.map((_, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'promo-carousel-dot' + (i === 0 ? ' active' : '');
        btn.setAttribute('aria-label', `Slide ${i + 1}`);
        btn.addEventListener('click', () => {
            const slides = [...track.children];
            if (slides[i]) track.scrollTo({ left: slides[i].offsetLeft, behavior: 'smooth' });
        });
        dotsEl.appendChild(btn);
        return btn;
    });

    let _scrollRaf = 0;
    track.addEventListener('scroll', () => {
        if (_scrollRaf) return;
        _scrollRaf = requestAnimationFrame(() => {
            _scrollRaf = 0;
            const w = track.clientWidth;
            if (!w) return;
            const idx = Math.min(Math.round(track.scrollLeft / w), items.length - 1);
            if (idx !== activeIdx) {
                dotBtns[activeIdx]?.classList.remove('active');
                dotBtns[idx]?.classList.add('active');
                activeIdx = idx;
            }
        });
    }, { passive: true });

    carousel.appendChild(track);
    carousel.appendChild(dotsEl);
    container.appendChild(carousel);
}

function renderExtraPromoCards() {
    const container = document.getElementById('extraPromoCards');
    if (!container) return;

    container.innerHTML = '';

    const productMap = new Map(latestProducts.map((p) => [p.id, p]));
    const frag = document.createDocumentFragment();

    _promosData.forEach((promo) => {
        const product = productMap.get(promo.producto_id);
        if (!product) return;

        const raw = resolveProductDisplayPrice(product);
        const rate = Math.min(Math.max(Number(promo.descuento || 0), 0), 100) / 100;
        const discounted = rate > 0 ? Math.round(raw * (1 - rate)) : raw;
        const img = product.image_url || _IMG_FINAL_FALLBACK;
        const nombre = product.nombre || promo.producto_nombre || '';
        const kicker = promo.kicker || 'Promo Especial';
        const badge = promo.badge || '';

        const section = document.createElement('section');
        section.className = 'home-rec-banner';
        section.setAttribute('aria-label', nombre);

        const origPriceHTML = raw > discounted
            ? `<div class="home-rec-price-block">
                   <span class="home-rec-price-tag">Normal</span>
                   <span class="home-rec-price-orig">$${raw.toLocaleString('es-CO')}</span>
               </div>`
            : '';

        section.innerHTML = `
            <div class="home-rec-top-bar">
                <span class="home-rec-kicker">${escapeHtml(kicker)}</span>
                <span class="home-rec-discount-badge">${escapeHtml(badge)}</span>
            </div>
            <div class="home-rec-content">
                <div class="home-rec-img-wrap">
                    <img class="home-rec-img" src="${img}" alt="${escapeHtml(nombre)}" loading="lazy" onerror="this.src='/isotipo.png'">
                </div>
                <div class="home-rec-body">
                    <strong class="home-rec-name"></strong>
                    <div class="home-rec-price-row">
                        ${origPriceHTML}
                        <div class="home-rec-price-block home-rec-price-block--hot">
                            <span class="home-rec-price-tag">Hoy</span>
                            <span class="home-rec-price">$${discounted.toLocaleString('es-CO')}</span>
                        </div>
                    </div>
                    <button class="home-rec-btn promo-btn-order" type="button">Redimir cupón 🎟️</button>
                </div>
            </div>`;

        section.querySelector('.home-rec-name').textContent = nombre;

        const btn = section.querySelector('.promo-btn-order');
        btn.dataset.couponId = 'desc_' + promo.id;
        const _descRem = _getRedeemRemaining(btn.dataset.couponId);
        if (_descRem > 0) {
            _applyBtnLockUI(btn, _descRem);
        } else if (_softLockedCoupons.has(btn.dataset.couponId)) {
            _softLockedCoupons.get(btn.dataset.couponId).btn = btn;
            _applyBtnSoftLockUI(btn);
        }
        btn.addEventListener('click', () => {
            if (!activeCustomerProfile) {
                closePromoScreen();
                openPromoRegistrationPrompt();
                return;
            }
            _openChannelModal({
                couponId: btn.dataset.couponId,
                couponTitle: nombre,
                couponMeta: { type: 'descuento', promoId: promo.id, productId: product.id, productNombre: nombre, discountRate: rate },
                redeemBtn: btn,
                onDelivery: () => {
                    closePromoScreen();
                    addItemToCart(nombre, product.categoria || '', {
                        type: 'solo',
                        imagePath: img,
                        recommendedDiscount: rate > 0,
                        discountRate: rate,
                        couponId: btn.dataset.couponId
                    }, `btn-promo-extra-${promo.id}`);
                }
            });
        });

        frag.appendChild(section);
    });

    container.appendChild(frag);
    _applyPromoCarousel(container);
}

// ===== PROMOCIONES 2x1 (MENÚ PÚBLICO) =====

function render2x1Cards() {
    const container = document.getElementById('promos2x1Cards');
    if (!container) return;
    container.innerHTML = '';

    const hasProductPromos2x1 = latestProducts.some((p) => p.promo2x1?.activo === true);
    if (!_promos2x1Data.length && !hasProductPromos2x1) return;

    const productMap2x1 = new Map(latestProducts.map((p) => [p.id, p]));
    const frag2x1 = document.createDocumentFragment();

    _promos2x1Data.forEach((promo) => {
        const product = productMap2x1.get(promo.producto_id);
        if (!product) return;

        const img = product.image_url || _IMG_FINAL_FALLBACK;
        const nombre = product.nombre || promo.producto_nombre || '';
        const kicker = promo.kicker || '¡Oferta Especial!';
        const descripcion = promo.descripcion || '¡Lleva 2 por el precio de 1!';

        const section = document.createElement('section');
        section.className = 'home-rec-banner home-rec-banner--2x1';
        section.setAttribute('aria-label', nombre + ' 2x1');

        section.innerHTML = `
            <div class="home-rec-top-bar">
                <span class="home-rec-kicker">${escapeHtml(kicker)}</span>
                <span class="home-rec-discount-badge promo-2x1-badge">2×1</span>
            </div>
            <div class="home-rec-content">
                <div class="home-rec-img-wrap">
                    <img class="home-rec-img" src="${img}" alt="${escapeHtml(nombre)}" loading="lazy" onerror="this.src='/isotipo.png'">
                </div>
                <div class="home-rec-body">
                    <strong class="home-rec-name"></strong>
                    <p class="promo-2x1-desc"></p>
                    ${(promo.incremento === true || product.promo2x1?.incremento === true) ? promo2x1EmpaqueNotaHtml() : ''}
                    <button class="home-rec-btn promo-btn-order" type="button">Redimir cupón 🎟️</button>
                </div>
            </div>`;

        section.querySelector('.home-rec-name').textContent = nombre;
        section.querySelector('.promo-2x1-desc').textContent = descripcion;

        const btn2x1 = section.querySelector('.promo-btn-order');
        btn2x1.dataset.couponId = '2x1_' + promo.id;
        const _2x1Rem = _getRedeemRemaining(btn2x1.dataset.couponId);
        if (_2x1Rem > 0) {
            _applyBtnLockUI(btn2x1, _2x1Rem);
        } else if (_softLockedCoupons.has(btn2x1.dataset.couponId)) {
            _softLockedCoupons.get(btn2x1.dataset.couponId).btn = btn2x1;
            _applyBtnSoftLockUI(btn2x1);
        }
        btn2x1.addEventListener('click', () => {
            if (!activeCustomerProfile) {
                closePromoScreen();
                openPromoRegistrationPrompt();
                return;
            }
            _openChannelModal({
                couponId: btn2x1.dataset.couponId,
                couponTitle: `2×1 ${nombre}`,
                couponMeta: { type: '2x1', promoId: promo.id, productId: product.id, productNombre: nombre },
                redeemBtn: btn2x1,
                onDelivery: () => {
                    closePromoScreen();
                    addItemToCart(nombre, product.categoria || '', {
                        type: 'solo',
                        imagePath: img,
                        promoLabel: `PROMO 2×1 — ${promo.kicker || nombre} (incluye 2)`,
                        promo2x1: true,
                        promo2x1Incremento: promo.incremento === true || product.promo2x1?.incremento === true
                    }, `btn-2x1-${promo.id}`, 1);
                }
            });
        });

        frag2x1.appendChild(section);
    });

    // ── 2×1 activado directamente en la ficha del producto (Admin > Artículos) ──
    latestProducts
        .filter((p) => p.promo2x1?.activo === true)
        .forEach((product) => {
            const img = product.promo2x1?.image_url || product.image_url || _IMG_FINAL_FALLBACK;
            const nombre = product.nombre || '';
            const unitPrice = resolveProductDisplayPrice(product);
            const fullPrice = unitPrice * 2;

            const section = document.createElement('section');
            section.className = 'home-rec-banner home-rec-banner--2x1';
            section.setAttribute('aria-label', nombre + ' 2x1');

            section.innerHTML = `
                <div class="home-rec-content">
                    <div class="home-rec-img-wrap">
                        <img class="home-rec-img" src="${img}" alt="${nombre}" loading="lazy" onerror="this.src='/isotipo.png'">
                    </div>
                    <div class="home-rec-body">
                        <span class="promo-2x1-big-title">PROMOCIÓN 2×1</span>
                        <strong class="home-rec-name"></strong>
                        <div class="home-rec-price-row">
                            <div class="home-rec-price-block">
                                <span class="home-rec-price-tag">Full</span>
                                <span class="home-rec-price-orig">$${fullPrice.toLocaleString('es-CO')}</span>
                            </div>
                            <div class="home-rec-price-block home-rec-price-block--hot">
                                <span class="home-rec-price-tag">Promo</span>
                                <span class="home-rec-price">$${unitPrice.toLocaleString('es-CO')}</span>
                            </div>
                        </div>
                        ${product.promo2x1?.incremento === true ? promo2x1EmpaqueNotaHtml() : ''}
                        <button class="home-rec-btn promo-btn-order" type="button">Redimir cupón 🎟️</button>
                    </div>
                </div>`;

            section.querySelector('.home-rec-name').textContent = nombre;

            const btnP = section.querySelector('.promo-btn-order');
            btnP.dataset.couponId = '2x1p_' + product.id;
            const _remP = _getRedeemRemaining(btnP.dataset.couponId);
            if (_remP > 0) {
                _applyBtnLockUI(btnP, _remP);
            } else if (_softLockedCoupons.has(btnP.dataset.couponId)) {
                _softLockedCoupons.get(btnP.dataset.couponId).btn = btnP;
                _applyBtnSoftLockUI(btnP);
            }
            btnP.addEventListener('click', () => {
                if (!activeCustomerProfile) {
                    closePromoScreen();
                    openPromoRegistrationPrompt();
                    return;
                }
                _openChannelModal({
                    couponId: btnP.dataset.couponId,
                    couponTitle: `2×1 ${nombre}`,
                    couponMeta: { type: '2x1', productId: product.id, productNombre: nombre },
                    redeemBtn: btnP,
                    onDelivery: () => {
                        closePromoScreen();
                        addItemToCart(nombre, product.categoria || '', {
                            type: 'solo',
                            imagePath: img,
                            promoLabel: `PROMOCIÓN 2×1 — ${nombre} (incluye 2)`,
                            promo2x1: true,
                            promo2x1Incremento: product.promo2x1?.incremento === true
                        }, `btn-2x1p-${product.id}`, 1);
                    }
                });
            });

            frag2x1.appendChild(section);
        });

    container.appendChild(frag2x1);
    _applyPromoCarousel(container);
}

// ===== ANUNCIO DE APERTURA (popup promocional al abrir el menú) =====

const OPENING_AD_SEEN_KEY = 'roal_opening_ad_last_seen';

function _openingAdSeenToday() {
    try {
        const { year, month, day } = getCurrentBogotaDateParts();
        return localStorage.getItem(OPENING_AD_SEEN_KEY) === `${year}-${month}-${day}`;
    } catch (_) {
        return false;
    }
}

function _markOpeningAdSeenToday() {
    try {
        const { year, month, day } = getCurrentBogotaDateParts();
        localStorage.setItem(OPENING_AD_SEEN_KEY, `${year}-${month}-${day}`);
    } catch (_) {}
}

function maybeShowOpeningAd() {
    if (_openingAdShown) return;
    if (SUGERIDO_DEL_DIA_ACTIVO) return; // 26 dic 2026: sin ventana al entrar; el sugerido va en la cabecera del menú
    if (!_openingAdConfig || _openingAdConfig.activo === false) return;
    if (!_openingAdConfig.image_url) return;
    if (_openingAdSeenToday()) return;

    // El home viejo quedo retirado — el catalogo continuo (Menú) es la pantalla base ahora.
    const menuScreen = document.getElementById('menuCarouselScreen');
    const splashEl = document.getElementById('splashScreen');
    const splashIsVisible = Boolean(splashEl && !splashEl.dataset.hidden);
    if (splashIsVisible || !menuScreen || menuScreen.hidden) return;

    const overlay = document.getElementById('openingAdOverlay');
    const image = document.getElementById('openingAdImage');
    if (!overlay || !image) return;

    // Las imágenes .webp se guardan un año en el celular: la versión obliga a bajar la nueva
    // cuando se cambia el archivo sin cambiar su nombre (24 dic 2026: anuncio sin "pana").
    const _adUrl = String(_openingAdConfig.image_url);
    image.src = _adUrl.includes('?') ? _adUrl : _adUrl + '?v=20261224';
    // Botón del anuncio: por defecto "Ver cupón" (abre promos). Con cta_accion:'menu' (ej. burger de
    // temporada) solo dice cta_texto y cierra el anuncio, dejando al cliente en el menú.
    const ctaBtn = document.getElementById('openingAdCtaBtn');
    if (ctaBtn) ctaBtn.textContent = _openingAdConfig.cta_texto || 'Ver cupón 🎟️';
    overlay.hidden = false;
    overlay.style.display = 'flex';
    _openingAdShown = true;
    _markOpeningAdSeenToday();
    _pushGenericModal(closeOpeningAd);
}

const SUGERIDO_VISTO_KEY = 'roal_sugerido_visto';
const SALUDO_VISTO_KEY = 'roal_saludo_visita';
let _bienvenidaIntentos = 0;

function _esperarPedidosCliente() {
    // Los pedidos del cliente llegan unos segundos después de abrir (se escuchan en vivo).
    return new Promise((resolve) => {
        const inicio = Date.now();
        const mirar = () => {
            if ((customerProfileOrdersState || []).length || Date.now() - inicio > 3500) return resolve(customerProfileOrdersState || []);
            setTimeout(mirar, 250);
        };
        mirar();
    });
}

async function _abrirVentanaBienvenida() {
    const menuScreen = document.getElementById('menuCarouselScreen');
    const splashEl = document.getElementById('splashScreen');
    const splashIsVisible = Boolean(splashEl && !splashEl.dataset.hidden);
    if (splashIsVisible || !menuScreen || menuScreen.hidden) return;
    if (!latestProducts.length) {
        if (_bienvenidaIntentos++ < 20) setTimeout(_abrirVentanaBienvenida, 500);
        return;
    }
    const cliente = activeCustomerProfile;
    const hoy = (() => { const { year, month, day } = getCurrentBogotaDateParts(); return `${year}-${month}-${day}`; })();
    try {
        if (cliente) { if (sessionStorage.getItem(SALUDO_VISTO_KEY)) return; }
        else if (localStorage.getItem(SUGERIDO_VISTO_KEY) === hoy) return;
    } catch (_) {}
    _openingAdShown = true;

    const pedidos = cliente ? await _esperarPedidosCliente() : [];
    let ultimo = pedidos.find((o) => Array.isArray(o.items) && o.items.length && !/cancel/i.test(String(o.status || '')));
    // Si la lista de pedidos no llegó, se abre directo el último pedido guardado en la cuenta
    // (abrir un pedido por su código interno está permitido; listar todos no).
    if (!ultimo && cliente && cliente.lastOrderId) {
        try {
            const doc = await getPublicFirebaseDb().collection(ORDERS_COLLECTION).doc(cliente.lastOrderId).get();
            const d = doc.exists ? { id: doc.id, ...doc.data() } : null;
            if (d && Array.isArray(d.items) && d.items.length && !/cancel/i.test(String(d.status || ''))) ultimo = d;
        } catch (_) {}
    }
    const nombresUltimo = ultimo ? ultimo.items.map((it) => it.productName) : [];
    const sug = _sugeridoDelDia(nombresUltimo);
    if (!sug && !ultimo) return;

    const overlay = document.getElementById('openingAdOverlay');
    const card = overlay && overlay.querySelector('.opening-ad-card');
    if (!overlay || !card) return;
    card.classList.add('wm-bienvenida');
    card.querySelectorAll('.wm-bv-dyn').forEach((n) => n.remove());
    const img = document.getElementById('openingAdImage');
    const cta = document.getElementById('openingAdCtaBtn');
    if (img) { img.hidden = true; img.style.display = 'none'; }
    if (cta) { cta.hidden = true; cta.style.display = 'none'; }

    const caja = document.createElement('div');
    caja.className = 'wm-bv-dyn';
    if (cliente) {
        const nombre = String(cliente.customerName || '').trim().split(/\s+/)[0] || '';
        const hola = document.createElement('p');
        hola.className = 'wm-bv-hola';
        hola.textContent = `¡Hola${nombre ? ', ' + nombre : ''}! 👋`;
        caja.appendChild(hola);
        if (ultimo) {
            const resumen = ultimo.items
                .filter((it) => !it.parentItemKey)
                .map((it) => `${Number(it.quantity || 1)} × ${String(it.productName || '').trim()}`)
                .join(', ');
            const pregunta = document.createElement('div');
            pregunta.className = 'wm-bv-repetir';
            pregunta.innerHTML = '<p class="wm-bv-q">¿Repetimos tu último pedido?</p>' +
                `<p class="wm-bv-items">${escapeXml(resumen)}</p>` +
                '<button type="button" class="wm-bv-rep-btn">Repetir mi pedido</button>';
            pregunta.querySelector('button').addEventListener('click', () => { closeOpeningAd(); _repetirPedido(ultimo); });
            caja.appendChild(pregunta);
        } else {
            const q = document.createElement('p');
            q.className = 'wm-bv-q';
            q.textContent = '¿Qué se te antoja hoy?';
            caja.appendChild(q);
        }
    }
    if (sug) caja.appendChild(_sugeridoCard(sug, { enModal: true, alPedir: closeOpeningAd }));
    const ver = document.createElement('button');
    ver.type = 'button';
    ver.className = 'wm-bv-menu';
    ver.textContent = 'Ver el menú';
    ver.addEventListener('click', () => closeOpeningAd());
    caja.appendChild(ver);
    card.appendChild(caja);

    overlay.hidden = false;
    overlay.style.display = 'flex';
    try {
        if (cliente) sessionStorage.setItem(SALUDO_VISTO_KEY, '1');
        else localStorage.setItem(SUGERIDO_VISTO_KEY, hoy);
    } catch (_) {}
    _pushGenericModal(closeOpeningAd);
}

// Pone en el carrito lo mismo del pedido anterior, con los precios de hoy. Se saltan cupones,
// descuentos, 2×1, almuerzos y combos especiales (esos dependen del día) y lo que ya no esté en
// el menú; si algo no se pudo agregar, se le avisa al cliente.
function _repetirPedido(pedido) {
    const items = Array.isArray(pedido?.items) ? pedido.items : [];
    const saltados = new Set();
    const faltan = [];
    let agregados = 0;
    items.forEach((it) => {
        const nombre = String(it.productName || '').trim();
        const cat = String(it.categoryName || '').trim();
        const o = it.orderOptions || {};
        const padre = it.parentItemKey || null;
        if (padre && saltados.has(padre)) { saltados.add(it.itemKey); return; }
        const especial = it.isComboEspecial || Array.isArray(it.comboItems) || o.promo2x1 || o.almuerzo || o.couponId || o.codigoDia || o.recommendedDiscount;
        const opts = normalizeOrderOptions(o);
        const precioHoy = especial ? 0 : resolveCartUnitPrice(nombre, cat, opts);
        if (!nombre || !(precioHoy > 0) || _esTrifasicaAgotada(nombre)) {
            saltados.add(it.itemKey);
            if (nombre && !padre) faltan.push(nombre);
            return;
        }
        const viejo = Number(it.unitPrice || 0);
        const unitPrice = viejo > precioHoy ? viejo : precioHoy;
        const itemKey = String(it.itemKey || getCartItemKey(nombre, cat, opts));
        const qty = Math.max(1, Number(it.quantity) || 1);
        const ya = shoppingCart.find((x) => x.itemKey === itemKey);
        if (ya) ya.quantity = Number(ya.quantity || 0) + qty;
        else shoppingCart.push({ itemKey, productName: nombre, categoryName: cat, orderOptions: opts, unitPrice, quantity: qty, parentKey: padre });
        agregados++;
    });
    if (!agregados) { showStatusToast('No pudimos repetir ese pedido: sus productos ya no están en el menú.'); return; }
    saveCartState();
    renderCartUI();
    playCartAddSound();
    if (faltan.length) showStatusToast(`Listo. No agregamos: ${faltan.join(', ')} (ya no está disponible).`, 4200);
    openCartDrawer();
}

function closeOpeningAd() {
    const overlay = document.getElementById('openingAdOverlay');
    if (!overlay) return;
    const wasOpen = !overlay.hidden;
    overlay.hidden = true;
    overlay.style.display = 'none';
    if (wasOpen) _popGenericModal(closeOpeningAd);
}

// ===== COMBOS ESPECIALES (MENÚ PÚBLICO) =====

function _isComboActivoAhora(horario) {
    if (!horario || horario.tipo === 'siempre') return true;
    const now = new Date();
    const { year, month, day } = getCurrentBogotaDateParts(now);
    const tz = (typeof ORDERING_SCHEDULE !== 'undefined' && ORDERING_SCHEDULE.timeZone) || 'America/Bogota';
    const timeParts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(now);
    const hour = Number(timeParts.find((p) => p.type === 'hour')?.value || 0);
    const minute = Number(timeParts.find((p) => p.type === 'minute')?.value || 0);
    const weekdayStr = timeParts.find((p) => p.type === 'weekday')?.value || 'Sun';
    const DOW_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dow = DOW_MAP[weekdayStr] ?? now.getDay();

    if (horario.tipo === 'rango_fechas') {
        const todayStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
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

function renderCombosEspeciales() {
    const container = document.getElementById('combosEspecialesCards');
    if (!container) return;
    container.innerHTML = '';

    const activos = _combosEspecialesData.filter((c) => _isComboActivoAhora(c.horario));
    if (!activos.length) return;

    activos.forEach((combo) => {
        const productos = combo.productos || [];
        const precioOrig = combo.precio_original || productos.reduce((s, p) => s + Number(p.precio || 0), 0);
        const precioCombo = combo.precio_combo || precioOrig;
        const descuento = combo.descuento || 0;

        const iconsHTML = productos.slice(0, 5).map((p) => `
            <button type="button" class="combo-public-icon-btn" data-product-id="${p.id}" title="${escapeXml(p.nombre || '')}">
                <img src="${escapeXml(p.imagen || p.image_url || '/isotipo.png')}" alt="${escapeXml(p.nombre || '')}" loading="lazy" onerror="this.src='/isotipo.png'">
                <span>${escapeXml(p.nombre || '')}</span>
            </button>`).join('');

        const nombresHTML = productos.map((p) => `<span>${escapeXml(p.nombre || '')}</span>`).join('<span class="combo-plus">+</span>');

        const section = document.createElement('section');
        section.className = 'combo-especial-banner';
        section.setAttribute('aria-label', combo.titulo || 'Combo especial');

        const discountRate = precioOrig > 0 ? Math.max(0, Math.min(1, 1 - precioCombo / precioOrig)) : 0;

        section.innerHTML = `
            <div class="combo-especial-header">
                <span class="combo-especial-badge">⭐ ${escapeXml(combo.titulo || 'Cupón Exclusivo')}</span>
                ${descuento > 0 ? `<span class="combo-especial-pct">-${descuento}%</span>` : ''}
            </div>
            <div class="combo-especial-icons">${iconsHTML}</div>
            <div class="combo-especial-names">${nombresHTML}</div>
            <div class="combo-especial-price-row">
                ${precioOrig > precioCombo ? `<span class="combo-especial-orig">$${precioOrig.toLocaleString('es-CO')}</span>` : ''}
                <span class="combo-especial-price">$${precioCombo.toLocaleString('es-CO')}</span>
            </div>
            <button type="button" class="combo-order-btn">Redimir cupón 🎟️</button>`;

        section.querySelectorAll('.combo-public-icon-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const img = btn.querySelector('img');
                if (img) openImageLightbox(img.src, img.alt);
            });
        });

        const comboOrderBtn = section.querySelector('.combo-order-btn');
        comboOrderBtn.dataset.couponId = `ce_${combo.id}`;
        const _ceBannerRem = _getRedeemRemaining(comboOrderBtn.dataset.couponId);
        if (_ceBannerRem > 0) {
            _applyBtnLockUI(comboOrderBtn, _ceBannerRem);
        } else if (_softLockedCoupons.has(comboOrderBtn.dataset.couponId)) {
            _softLockedCoupons.get(comboOrderBtn.dataset.couponId).btn = comboOrderBtn;
            _applyBtnSoftLockUI(comboOrderBtn);
        }
        comboOrderBtn.addEventListener('click', () => {
            if (!activeCustomerProfile) {
                closePromoScreen();
                openPromoRegistrationPrompt();
                return;
            }
            const _doAddCombo = () => {
                closePromoScreen();
                const activeProds = productos.map((p) => latestProducts.find((x) => x.id === p.id)).filter(Boolean);
                if (!activeProds.length) return;
                const comboGroupId = `cgid-${combo.id}-${Date.now()}`;
                const comboLabel = combo.titulo || 'Cupón Exclusivo';
                const mkOpts = (isChild) => ({
                    type: 'solo',
                    recommendedDiscount: discountRate > 0,
                    discountRate,
                    upgradeHandled: true,
                    promoLabel: comboLabel,
                    comboGroupId,
                    isComboChild: isChild,
                    couponId: comboOrderBtn.dataset.couponId
                });
                const firstProd = activeProds[0];
                const parentOpts = { ...mkOpts(false), imagePath: firstProd.image_url || _IMG_FINAL_FALLBACK };
                const parentKey = getCartItemKey(firstProd.nombre, firstProd.categoria || '', parentOpts);
                addItemToCart(firstProd.nombre, firstProd.categoria || '', parentOpts, `btn-combo-${combo.id}-0`);
                activeProds.slice(1).forEach((prod, i) => {
                    const childOpts = { ...mkOpts(true), imagePath: prod.image_url || _IMG_FINAL_FALLBACK };
                    setTimeout(() => {
                        addItemToCart(prod.nombre, prod.categoria || '', childOpts, `btn-combo-${combo.id}-${i + 1}`, 1, parentKey);
                    }, (i + 1) * 60);
                });
            };
            _openChannelModal({
                couponId: comboOrderBtn.dataset.couponId,
                couponTitle: combo.titulo || 'Cupón Exclusivo',
                couponMeta: { type: 'combo', comboId: combo.id, comboTitulo: combo.titulo, productos: combo.productos, precioCombo, discountRate },
                redeemBtn: comboOrderBtn,
                onDelivery: _doAddCombo
            });
        });

        container.appendChild(section);
    });

    _applyPromoCarousel(container);
}

function escapeXml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setPublicTopbarVisible(visible) {
    const topbar = document.querySelector('.public-topbar');
    if (topbar) topbar.style.display = visible ? '' : 'none';
}

// ── Redeem Effect — partículas + stamp + haptic ──────────────────────────────
function _playRedeemSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!window.__roalBurgerCartAudioContext) {
            window.__roalBurgerCartAudioContext = new AudioContext();
        }
        const ctx = window.__roalBurgerCartAudioContext;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        // Arpegio ascendente "cha-ching" — 3 notas festivas
        const notes = [659.25, 880, 1318.5]; // E5, A5, E6
        const startGain = 0.14;
        notes.forEach((freq, i) => {
            const t0 = ctx.currentTime + i * 0.08;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(startGain, t0);
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.22);
        });
    } catch (_) {
        // Silencio en navegadores sin Web Audio
    }
}

function _playRedeemEffect(btn) {
    if (!btn) return;

    // Haptic en móvil
    try { navigator.vibrate?.([80, 40, 120]); } catch (_) {}
    _playRedeemSound();

    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Flash verde en el botón
    const prevBg  = btn.style.background;
    const prevTxt = btn.textContent;
    btn.style.transition = 'background 0.15s, transform 0.15s';
    btn.style.background  = 'linear-gradient(135deg, #22c55e, #16a34a)';
    btn.style.transform   = 'scale(0.95)';
    btn.textContent = '✓ ¡Canjeado!';
    setTimeout(() => {
        btn.style.background  = prevBg;
        btn.style.transform   = '';
        btn.textContent = prevTxt;
        setTimeout(() => { btn.style.transition = ''; }, 200);
    }, 750);

    // Stamp flotante sobre el botón
    const stamp = document.createElement('div');
    stamp.className = 'redeem-stamp';
    stamp.textContent = '✓ ¡Cupón aplicado!';
    stamp.style.left = `${cx}px`;
    stamp.style.top  = `${cy - 52}px`;
    document.body.appendChild(stamp);
    setTimeout(() => stamp.remove(), 1200);

    // Partículas
    const colors = ['#FE6B00', '#ffb830', '#ff5500', '#fff700', '#ffffff', '#22c55e', '#ff3d3d'];
    const count  = 16;
    for (let i = 0; i < count; i++) {
        const angle  = (360 / count) * i + Math.random() * 15;
        const dist   = 55 + Math.random() * 55;
        const size   = 5 + Math.random() * 7;
        const color  = colors[Math.floor(Math.random() * colors.length)];
        const delay  = Math.random() * 80;
        const p = document.createElement('span');
        p.className = 'redeem-particle';
        p.style.cssText = [
            `left:${cx}px`,
            `top:${cy}px`,
            `width:${size}px`,
            `height:${size}px`,
            `background:${color}`,
            `--dx:${(Math.cos(angle * Math.PI / 180) * dist).toFixed(1)}px`,
            `--dy:${(Math.sin(angle * Math.PI / 180) * dist).toFixed(1)}px`,
            `animation-delay:${delay}ms`,
        ].join(';');
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 800 + delay);
    }
}

// ── Redeem lock — dos estados: soft (en carrito) y hard (pedido enviado, 24h) ────────────
const _RDM_LOCK_PREFIX = 'rb_rdm_';
const _RDM_LOCK_MS = 24 * 60 * 60 * 1000;

// soft locks: cid → { btn, itemKeys[] } — vive solo en memoria (se limpia al recargar)
const _softLockedCoupons = new Map();

function _setRedeemLock(id) {
    try { localStorage.setItem(_RDM_LOCK_PREFIX + id, Date.now().toString()); } catch (_) {}
}
function _getRedeemRemaining(id) {
    try {
        const ts = localStorage.getItem(_RDM_LOCK_PREFIX + id);
        if (!ts) return 0;
        const rem = _RDM_LOCK_MS - (Date.now() - +ts);
        return rem > 0 ? rem : 0;
    } catch (_) { return 0; }
}
function _fmtRedeemTime(ms) {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return h >= 1 ? `${h}h ${m}min` : `${m} min`;
}

// Hard lock UI (24h conteo)
function _applyBtnLockUI(btn, remaining) {
    if (!btn) return;
    btn.dataset.locked = 'hard';
    btn._origStyle = btn._origStyle ?? (btn.getAttribute('style') || '');
    btn._origText  = btn._origText  ?? btn.textContent;
    btn.style.cssText = btn._origStyle + ';background:rgba(80,80,80,0.4)!important;opacity:0.6;cursor:not-allowed;';
    btn.textContent = `🔒 Disponible en ${_fmtRedeemTime(remaining)}`;
}
// Soft lock UI (cupón en carrito)
function _applyBtnSoftLockUI(btn) {
    if (!btn) return;
    btn.dataset.locked = 'soft';
    btn._origStyle = btn._origStyle ?? (btn.getAttribute('style') || '');
    btn._origText  = btn._origText  ?? btn.textContent;
    btn.style.cssText = btn._origStyle + ';background:linear-gradient(135deg,rgba(59,130,246,0.6),rgba(37,99,235,0.6))!important;opacity:0.82;cursor:not-allowed;';
    btn.textContent = '🛒 Cupón en carrito';
}
// Liberar soft lock (item eliminado del carrito)
function _releaseSoftLockUI(btn) {
    if (!btn) return;
    delete btn.dataset.locked;
    btn.setAttribute('style', btn._origStyle || '');
    btn.textContent = btn._origText || 'Redimir cupón 🎟️';
    delete btn._origStyle;
    delete btn._origText;
}

// Aplicar soft lock al registro y al botón
function _softLockCoupon(cid, btn, itemKeys) {
    _softLockedCoupons.set(cid, { btn, itemKeys });
    _applyBtnSoftLockUI(btn);
}

// Verificar si algún ítem fue eliminado del carrito y liberar el soft lock correspondiente
function _checkSoftLockReleases() {
    const currentKeys = new Set(shoppingCart.map(i => i.itemKey));
    for (const [cid, lock] of _softLockedCoupons) {
        if (lock.itemKeys.every(k => !currentKeys.has(k))) {
            _releaseSoftLockUI(lock.btn);
            _softLockedCoupons.delete(cid);
        }
    }
}

// Convertir todos los soft locks activos en hard locks (al enviar pedido)
function _convertSoftLocksToHardLocks() {
    for (const [cid] of _softLockedCoupons) {
        _setRedeemLock(cid);
    }
    _softLockedCoupons.clear();
}

function _showLockedToast(msg) {
    const t = document.createElement('div');
    t.className = 'redeem-locked-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
}

// Listener global — intercepta click en botones de redención, reproduce animación y luego
// re-dispara el click para que el flujo normal de pedido ocurra después de la animación.
let _redeemFiring = false;
document.addEventListener('click', (e) => {
    if (_redeemFiring) return;
    const btn = e.target.closest(
        '#homeRecBtn, #promoOrderButton, .promo-btn-order, .combo-order-btn, [data-redeem]'
    );
    if (!btn) return;
    const cid = btn.dataset.couponId;
    if (cid) {
        // Bloqueo duro (24h conteo activo)
        const rem = _getRedeemRemaining(cid);
        if (rem > 0) {
            e.stopPropagation();
            _showLockedToast(`🔒 Cupón ya redimido · disponible en ${_fmtRedeemTime(rem)}`);
            return;
        }
        // Bloqueo suave (ya está en carrito)
        if (_softLockedCoupons.has(cid)) {
            e.stopPropagation();
            _showLockedToast('🛒 Este cupón ya está en tu carrito');
            return;
        }
    }
    e.stopPropagation();
    _playRedeemEffect(btn);
    setTimeout(() => {
        // Capturar keys del carrito antes del click para detectar qué ítems se agregan
        const prevKeys = new Set(shoppingCart.map(i => i.itemKey));
        _redeemFiring = true;
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        _redeemFiring = false;
        if (cid) {
            const newKeys = shoppingCart
                .filter(i => !prevKeys.has(i.itemKey))
                .map(i => i.itemKey);
            if (newKeys.length) _softLockCoupon(cid, btn, newKeys);
        }
    }, 700);
}, true);

// ── Image Lightbox — overlay creado dinámicamente (sin depender de HTML/CSS externos) ─
function openImageLightbox(src, alt, extra) {
    const existing = document.getElementById('_roalLightbox');
    if (existing) existing.remove();

    const ov = document.createElement('div');
    ov.id = '_roalLightbox';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.92);' +
        'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        'padding:20px;cursor:pointer;-webkit-tap-highlight-color:transparent;';

    const img = document.createElement('img');
    img.src = src;
    img.alt = alt || '';
    img.draggable = false;
    img.style.cssText = 'max-width:92vw;max-height:66vh;width:auto;height:auto;' +
        'object-fit:contain;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.65);' +
        'pointer-events:none;-webkit-user-select:none;user-select:none;display:block;';

    const caption = document.createElement('p');
    caption.textContent = alt || '';
    caption.style.cssText = 'color:rgba(255,255,255,0.88);font-family:Oswald,sans-serif;' +
        'font-size:0.95rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;' +
        'margin-top:14px;text-align:center;max-width:88vw;line-height:1.3;pointer-events:none;';

    // Info adicional (descripcion, precio, boton de agregar) — mismo contenido de la tarjeta del
    // catalogo, para que el visor ampliado no muestre solo la foto y el nombre.
    let descEl = null;
    let priceEl = null;
    let addBtn = null;
    if (extra?.description) {
        descEl = document.createElement('p');
        descEl.textContent = extra.description;
        descEl.style.cssText = 'color:rgba(255,255,255,0.65);font-family:Roboto,sans-serif;' +
            'font-size:0.85rem;line-height:1.4;margin-top:8px;text-align:center;max-width:88vw;pointer-events:none;';
    }
    if (extra?.price) {
        priceEl = document.createElement('p');
        priceEl.textContent = extra.price;
        priceEl.style.cssText = 'color:#FE6B00;font-family:Oswald,sans-serif;font-size:1.15rem;' +
            'font-weight:700;margin-top:10px;text-align:center;pointer-events:none;';
    }
    if (typeof extra?.onAdd === 'function') {
        addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.textContent = 'Agregar al carrito';
        addBtn.style.cssText = 'margin-top:16px;padding:12px 32px;border:none;border-radius:999px;' +
            'background:linear-gradient(135deg,#ff5200,#e83000);color:#fff;font-family:Oswald,sans-serif;' +
            'font-size:0.95rem;font-weight:700;text-transform:uppercase;letter-spacing:0.03em;' +
            'cursor:pointer;-webkit-tap-highlight-color:transparent;';
    }

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&#x2715;';
    closeBtn.setAttribute('aria-label', 'Cerrar');
    closeBtn.style.cssText = 'position:fixed;top:max(16px,env(safe-area-inset-top,16px));right:16px;' +
        'width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.14);' +
        'border:1.5px solid rgba(255,255,255,0.3);color:#fff;font-size:1.25rem;' +
        'display:flex;align-items:center;justify-content:center;cursor:pointer;' +
        '-webkit-tap-highlight-color:transparent;';

    ov.appendChild(img);
    ov.appendChild(caption);
    if (descEl) ov.appendChild(descEl);
    if (priceEl) ov.appendChild(priceEl);
    if (addBtn) ov.appendChild(addBtn);
    ov.appendChild(closeBtn);
    document.body.appendChild(ov);

    const close = () => { ov.remove(); _popGenericModal(close); };

    if (addBtn) {
        addBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            extra.onAdd();
            close();
        });
        addBtn.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });
    }

    // Delay el handler de click para evitar que el click sintético de Android
    // (que se genera justo cuando el overlay aparece) lo cierre inmediatamente.
    setTimeout(() => {
        if (!document.getElementById('_roalLightbox')) return;
        ov.addEventListener('click', close);
    }, 80);

    // Swipe-down cierra (sin delay). Botón X también por touchend.
    let _sy = 0;
    ov.addEventListener('touchstart', e => { _sy = e.touches[0].clientY; }, { passive: true });
    ov.addEventListener('touchend', e => {
        if (e.changedTouches[0].clientY - _sy > 70) close();
    }, { passive: true });
    closeBtn.addEventListener('touchend', e => { e.stopPropagation(); close(); }, { passive: true });

    const onKey = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); } };
    document.addEventListener('keydown', onKey);
    _pushGenericModal(close);
}

function _bindLightboxTap(wrapEl, imgEl, extra) {
    wrapEl.style.cursor = 'zoom-in';
    let _sx = 0, _sy = 0, _tapped = false;
    wrapEl.addEventListener('touchstart', e => {
        _sx = e.touches[0].clientX;
        _sy = e.touches[0].clientY;
    }, { passive: true });
    wrapEl.addEventListener('touchend', e => {
        const dx = Math.abs(e.changedTouches[0].clientX - _sx);
        const dy = Math.abs(e.changedTouches[0].clientY - _sy);
        if (dx < 12 && dy < 12) {
            _tapped = true;
            setTimeout(() => { _tapped = false; }, 600);
            openImageLightbox(imgEl.src, imgEl.alt, extra);
        }
    }, { passive: true });
    wrapEl.addEventListener('click', () => {
        if (_tapped) return;
        openImageLightbox(imgEl.src, imgEl.alt, extra);
    });
}
// ─────────────────────────────────────────────────────────────────────────────

// ===== FIN HOME SCREEN =====

// ── Pantalla de Combos con dos carruseles ────────────────────────────────────

function openCombosScreen() {
    const screen = document.getElementById('combosScreen');
    if (!screen) return;
    _enterScreen('combosScreen');
    screen.hidden = false;
    screen.scrollTop = 0;
    renderCombosCarousels();
}

function _makeComboCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card-mobile';

    const wrap = document.createElement('div');
    wrap.className = 'card-image-wrapper';
    const img = document.createElement('img');
    img.className = 'product-image-mobile';
    img.src = String(product.imagen_url || product.image_url || '').trim() || _IMG_FINAL_FALLBACK;
    img.alt = product.nombre || '';
    img.loading = 'lazy';
    img.onerror = () => { img.src = _IMG_FINAL_FALLBACK; };
    wrap.appendChild(img);
    _bindLightboxTap(wrap, img);

    const nameEl = document.createElement('p');
    nameEl.className = 'combo-card-name';
    nameEl.textContent = product.nombre || '';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mobile-order-btn';
    btn.textContent = '¡Lo Quiero! 🔥';
    btn.addEventListener('click', () => startProductOrderFlow(product.nombre || '', product.categoria || '', 'combos-screen-btn'));

    card.appendChild(wrap);
    card.appendChild(nameEl);
    card.appendChild(btn);
    return card;
}

function _fillComboCarousel(carouselId, products) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) return;
    carousel.innerHTML = '';

    if (!products.length) {
        // Datos aún no llegaron de Firestore → mostrar skeleton
        if (!latestProducts.length) {
            for (let i = 0; i < 3; i++) {
                const sk = document.createElement('div');
                sk.className = 'product-card-mobile skel-card';
                carousel.appendChild(sk);
            }
            return;
        }
        const empty = document.createElement('p');
        empty.className = 'combos-empty-msg';
        empty.textContent = 'Sin combos disponibles por el momento.';
        carousel.appendChild(empty);
        return;
    }

    // 24 dic 2026: mismas tarjetas y cuadrícula del menú (foto, descripción, precio y +).
    carousel.className = 'catalog-section-grid';
    products.forEach(p => carousel.appendChild(_makeMenuCarouselCard(p)));
    syncOrderingAvailabilityUI();
}

function renderCombosCarousels() {
    const all = (latestProducts || []).filter(p => String(p.estado || '').trim() !== 'paused');
    const catKey = p => normalizeCategoryKey(String(p.categoria || ''));

    const papasBebida = all.filter(p => catKey(p) === 'combos con papas y bebida');
    const mixtos      = all.filter(p => catKey(p) === 'combos mixtos');

    _fillComboCarousel('combosPapasBebidaCarousel', papasBebida);
    _fillComboCarousel('combosMixtosCarousel', mixtos);
}

// ── Pantalla Menú con carruseles por categoría ──────────────────────────────

// Los listeners de productos/categorias pueden actualizar despues de que el catalogo ya se
// abrio (p. ej. la app ahora abre directo en Menú al cargar, antes de que Firestore responda) —
// si la pantalla esta visible, se vuelve a pintar con los datos que acaban de llegar.
function refreshCatalogScreenIfNeeded() {
    const screen = document.getElementById('menuCarouselScreen');
    if (!screen || screen.hidden) return;
    renderCatalogChips();
    renderMenuCarousels();
    observeCatalogSections();
}

function openMenuCarouselScreen() {
    const screen = document.getElementById('menuCarouselScreen');
    if (!screen) return;
    // Entrar al menú (carga inicial, botón atrás, nav "Inicio") siempre muestra el
    // catálogo completo: se descarta cualquier búsqueda activa y se colapsa el input.
    _catalogSearchQuery = '';
    const _si = document.getElementById('topSearchInput');
    const _sc = document.getElementById('topSearchClose');
    const _sd = document.getElementById('topSearchDisplay');
    if (_si) { _si.value = ''; _si.hidden = true; }
    if (_sc) _sc.hidden = true;
    if (_sd) _sd.hidden = false;
    _enterScreen('menuCarouselScreen');
    screen.hidden = false;
    screen.scrollTop = 0;
    renderCatalogChips();
    renderMenuCarousels();
    observeCatalogSections();
}

// 26 dic 2026, Johan: el menú toma el modelo de "Menú Emprendedor" (lista con foto pequeña,
// sugerido compacto, barra de categorías en texto, ventanas desde abajo). Estilos en modelo-2027.css.
const MODELO_EMPRENDEDOR_ACTIVO = true;
if (MODELO_EMPRENDEDOR_ACTIVO) document.documentElement.classList.add('wm-modelo');
// 26 dic 2026, Johan: el cambio a 180 g todavía no va. Mientras esté apagado, la portada de enero
// ("Más carne, mismo precio") no se muestra. Para encenderlo, poner GRAMOS_ENERO_ACTIVO = true.
const GRAMOS_ENERO_ACTIVO = false;
if (!GRAMOS_ENERO_ACTIVO && !/[?&]prueba-2ene\b/.test(location.search)) document.documentElement.classList.add('wm-sin180');

// 26 dic 2026, Johan: la ventana del producto como el modelo de Menú Emprendedor.
// Al elegir una hamburguesa, pepito, perro o salchipapa sale una ventana con: salsas para llevar
// (hasta 2 por producto), "Agrégale papas y bebida" por $9.000 (papas 150 g + bebida 400 ml) y
// 4 sugerencias de adicionales, la lista de adiciones (bebidas, papas solas y adicionales),
// nota, cantidad y "Agregar $total". Reemplaza la ventana "¿Quieres acompañarlo?" solo en esas
// categorías; combos, cupones, 2×1 y almuerzos siguen con su flujo de siempre.
const FICHA_SALSAS = ['Ahumada', 'BBQ', 'Rosada', 'Ajo', 'Tártara'];
const FICHA_SALSAS_MAX = 2;
const FICHA_PAPAS_BEBIDA_PRECIO = 9000;
// Por si Fodexa no ha cargado los adicionales/bebidas: precios del catálogo de WhatsApp (sep 2026).
const FICHA_ADICIONALES_RESPALDO = [
    { id: 'r-carne-med', nombre: 'Carne de burger mediana', precio: 7000 },
    { id: 'r-queso', nombre: 'Queso tipo mozzarella', precio: 3000 },
    { id: 'r-tocineta', nombre: 'Tocineta ahumada', precio: 4000 },
    { id: 'r-huevo', nombre: 'Huevo de gallina', precio: 2000 },
    { id: 'r-pollo', nombre: 'Filete de pollo mediano', precio: 7000 },
    { id: 'r-chorizo', nombre: 'Chorizo de cerdo (porción)', precio: 5000 },
    { id: 'r-codorniz', nombre: 'Huevos de codorniz (5 und)', precio: 4000 },
    { id: 'r-salchicha', nombre: 'Salchicha americana', precio: 4000 },
    { id: 'r-chuleta', nombre: 'Chuleta ahumada', precio: 9000 }
];

function _fichaAplica(categoryName, opts) {
    if (!MODELO_EMPRENDEDOR_ACTIVO) return false;
    const k = normalizeCategoryKey(categoryName || '');
    if (!/burger|pepito|perro|salchi/.test(k) || /combo|novena|cupon|adicional|bebida/.test(k)) return false;
    const o = opts || {};
    if (o.promo2x1 || o.promo2x1Incremento || o.couponId || o.codigoDia || o.recommendedDiscount || o.almuerzo || o.isComboChild || o.comboGroupId) return false;
    return true;
}

function _fichaIcono(nombre) {
    const n = normalizeCategoryKey(nombre || '');
    if (/carne|res/.test(n)) return '🥩';
    if (/queso/.test(n)) return '🧀';
    if (/tocineta|chuleta/.test(n)) return '🥓';
    if (/codorniz|huevo/.test(n)) return '🍳';
    if (/pollo/.test(n)) return '🍗';
    if (/chorizo|salchicha/.test(n)) return '🌭';
    return '➕';
}

function _fichaAdicionales() {
    const vivos = (_latestAcompanantes || []).filter((a) => a.estado === 'active' && a.activo_menu && a.precio > 0);
    const vistos = new Set();
    // Sin repetidos: "huevos de codorniz" dos veces o "Huevo de gallina (frito)" cuentan como uno.
    const unicos = vivos.filter((a) => {
        const k = normalizeCategoryKey(String(a.nombre || '').replace(/\(.*?\)/g, ''));
        if (!k || vistos.has(k)) return false;
        vistos.add(k); return true;
    });
    return unicos.length ? unicos : FICHA_ADICIONALES_RESPALDO;
}

// 4 sugerencias: carne, queso, tocineta y un huevo/pollo/chorizo; si falta alguno, se completa con el resto.
function _fichaSugerencias(adicionales) {
    const orden = [/carne/, /queso/, /tocineta/, /huevo|pollo|chorizo|codorniz/];
    const elegidas = [];
    orden.forEach((re) => {
        const a = adicionales.find((x) => re.test(normalizeCategoryKey(x.nombre)) && !elegidas.includes(x));
        if (a) elegidas.push(a);
    });
    adicionales.forEach((a) => { if (elegidas.length < 4 && !elegidas.includes(a)) elegidas.push(a); });
    return elegidas.slice(0, 4);
}

// Bebida de 400 ml para el combo de $9.000 (la primera de Fodexa con 400 ml y sabores).
function _fichaBebida400() {
    for (const b of (_latestBebidas || [])) {
        if (b.estado !== 'active') continue;
        const p = (b.presentaciones || []).find((pr) => /400/.test(pr.nombre));
        if (p) return { nombre: `${b.marca} ${p.nombre}`.trim(), sabores: [...new Set((p.sabores || []).filter(Boolean))] };
    }
    return { nombre: 'Bebida 400 ml', sabores: [] };
}

function _fichaBebidasLista() {
    const filas = [];
    (_latestBebidas || []).filter((b) => b.estado === 'active' && b.mostrar_acompanante !== false).forEach((b) => {
        (b.presentaciones || []).forEach((p) => {
            if (!(Number(p.precio) > 0)) return;
            filas.push({ id: `beb-${b.id}-${p.id}`, nombre: `${b.marca} ${p.nombre}`.trim(), precio: Number(p.precio), sabores: [...new Set((p.sabores || []).filter(Boolean))] });
        });
    });
    return filas;
}

function _fichaPapasLista() {
    return (latestProducts || [])
        .filter((p) => String(p.estado || '').trim() !== 'paused' && /papas/.test(normalizeCategoryKey(p.nombre || '')) && isEntradasCategory(p.categoria || ''))
        .map((p) => ({ id: `papas-${p.id}`, nombre: String(p.nombre || '').trim(), precio: resolveProductDisplayPrice(p) }))
        .filter((p) => p.precio > 0)
        .sort((a, b) => a.precio - b.precio);
}

function _abrirFichaProducto(productName, categoryName, buttonId, orderOptions) {
    document.getElementById('wmFicha')?.remove();
    const opts = normalizeOrderOptions(orderOptions);
    const base = resolveCartUnitPrice(productName, categoryName, opts);
    if (!(base > 0)) { addItemToCart(productName, categoryName, { ...orderOptions, upgradeHandled: true }, buttonId); return; }
    const nk = normalizeCategoryKey(productName);
    const prod = (latestProducts || []).find((p) => normalizeCategoryKey(p.nombre || '') === nk && normalizeCategoryKey(p.categoria || '') === normalizeCategoryKey(categoryName))
        || (latestProducts || []).find((p) => normalizeCategoryKey(p.nombre || '') === nk)
        // Con tamaño elegido ("Burger Normal - Mediana | 1 carne") se busca el producto base para la foto.
        || (latestProducts || []).find((p) => normalizeCategoryKey(p.nombre || '') === normalizeCategoryKey(String(productName).split(' - ')[0])) || {};
    const desc = String(prod.descripcion || prod.description || '').trim();
    const img = String(prod.imagen_url || prod.image_url || '').trim();

    // 27 dic 2026, Johan: el mismo "Personalizar" del carrito, con las casillas que aplican a este producto.
    const modsFicha = _modsDelProducto({ productName, categoryName });
    const adicionales = _fichaAdicionales();
    const sugerencias = _fichaSugerencias(adicionales);
    const beb400 = _fichaBebida400();
    const papas = _fichaPapasLista();
    const papasImg = (() => { const p = (latestProducts || []).find((x) => /papas/.test(normalizeCategoryKey(x.nombre || '')) && String(x.imagen_url || x.image_url || '').trim()); return p ? String(p.imagen_url || p.image_url).trim() : ''; })();
    const bebidas = _fichaBebidasLista();

    // Estado: salsas elegidas, extras (id → {nombre, precio, sabor}) y cantidad.
    const salsas = [];
    const extras = new Map();
    let cantidad = 1;
    const precio = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

    const ov = document.createElement('div');
    ov.id = 'wmFicha';
    ov.className = 'wm-ficha';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', productName);

    const filaCheck = (id, nombre, monto, sabores) => `
        <label class="wf-opt" data-id="${escapeHtml(id)}">
            <input type="checkbox" data-extra="${escapeHtml(id)}">
            <span class="wf-opt-nom">${escapeHtml(nombre)}</span>
            <span class="wf-opt-pre">+${precio(monto)}</span>
        </label>
        ${sabores && sabores.length ? `<div class="wf-sabores" data-sabores-de="${escapeHtml(id)}" hidden><span class="wf-sabores-tit">Elige el sabor:</span>${sabores.map((s) => `<button type="button" class="wf-sabor" data-sabor="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}</div>` : ''}`;

    const catalogoExtras = new Map();
    const registrar = (id, nombre, monto, sabores) => catalogoExtras.set(id, { nombre, precio: monto, sabores: sabores || [] });
    registrar('pb9000', 'Papas (150 g) + Bebida (400 ml)', FICHA_PAPAS_BEBIDA_PRECIO, beb400.sabores);
    sugerencias.forEach((a) => registrar(`adi-${a.id}`, a.nombre, a.precio));
    adicionales.forEach((a) => registrar(`adi-${a.id}`, a.nombre, a.precio));
    bebidas.forEach((b) => registrar(b.id, b.nombre, b.precio, b.sabores));
    papas.forEach((p) => registrar(p.id, p.nombre, p.precio));

    // 26 dic 2026, Johan: las adiciones van en una ventana aparte ("Buscar adiciones"),
    // por categoría y cada una cerrada hasta que el cliente la toque.
    const esProteina = (n) => /carne|pollo|pechuga|chorizo|chuleta|salchicha|tocineta|cerdo|res\b/.test(normalizeCategoryKey(n));
    const grupos = [
        { clave: 'prot', titulo: '🥩 Proteínas', filas: adicionales.filter((a) => esProteina(a.nombre)).map((a) => ({ id: `adi-${a.id}`, nombre: a.nombre, precio: a.precio })) },
        { clave: 'beb', titulo: '🥤 Bebidas', filas: bebidas.map((b) => ({ id: b.id, nombre: b.nombre, precio: b.precio, sabores: b.sabores })) },
        { clave: 'papas', titulo: '🍟 Papas', filas: papas.map((p) => ({ id: p.id, nombre: p.nombre, precio: p.precio })) },
        { clave: 'otros', titulo: '➕ Otros', filas: adicionales.filter((a) => !esProteina(a.nombre)).map((a) => ({ id: `adi-${a.id}`, nombre: a.nombre, precio: a.precio })) }
    ].filter((g) => g.filas.length);

    ov.innerHTML = `
        <div class="wf-fondo" data-cerrar></div>
        <div class="wf-panel">
            <button type="button" class="wf-x" data-cerrar aria-label="Cerrar">×</button>
            ${img ? `<img class="wf-img" src="${escapeHtml(img)}" alt="${escapeHtml(productName)}">` : ''}
            <h3 class="wf-tit">${escapeHtml(productName)}</h3>
            ${desc ? `<p class="wf-desc">${escapeHtml(desc)}</p>` : ''}
            <p class="wf-precio">${precio(base)}</p>

            <p class="wf-bloque">Salsas artesanales para llevar <small>Elige hasta ${FICHA_SALSAS_MAX}</small></p>
            <div class="wf-salsas">${FICHA_SALSAS.map((s) => `<label class="wf-opt wf-salsa"><input type="checkbox" data-salsa="${escapeHtml(s)}"><span class="wf-opt-nom">${escapeHtml(s)}</span><span class="wf-opt-pre">Gratis</span></label>`).join('')}</div>

            <p class="wf-bloque">Te recomendamos con tu pedido</p>
            <div class="wf-sugs">
                <button type="button" class="wf-sug wf-sug-pb" data-sug="pb9000">
                    <span class="wf-sug-tag">Más pedido</span>
                    ${papasImg ? `<img src="${escapeHtml(papasImg)}" alt="">` : '<span class="wf-sug-ico">🍟🥤</span>'}
                    <b>Agrégale papas y bebida</b>
                    <small>Papas 150 g + bebida 400 ml</small>
                    <span class="wf-sug-pre">+ ${precio(FICHA_PAPAS_BEBIDA_PRECIO)}</span>
                </button>
                ${sugerencias.map((a) => `
                <button type="button" class="wf-sug" data-sug="adi-${escapeHtml(a.id)}">
                    <span class="wf-sug-ico">${_fichaIcono(a.nombre)}</span>
                    <b>${escapeHtml(a.nombre)}</b>
                    <span class="wf-sug-pre">+ ${precio(a.precio)}</span>
                </button>`).join('')}
            </div>
            ${beb400.sabores.length ? `<div class="wf-sabores" data-sabores-de="pb9000" hidden><span class="wf-sabores-tit">Elige el sabor de la bebida:</span>${beb400.sabores.map((s) => `<button type="button" class="wf-sabor" data-sabor="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}</div>` : ''}

            <p class="wf-bloque">Adiciones</p>
            <button type="button" class="wf-adi-btn" data-abrir-adi><span>➕ Buscar adiciones</span><b class="wf-adi-n" hidden></b><span class="wf-adi-fle">›</span></button>
            <p class="wf-adi-res" hidden></p>

            ${modsFicha.length ? `<p class="wf-bloque">Personaliza tu pedido <small>Marca los cambios</small></p>
            <div class="wf-salsas wf-mods">${modsFicha.map((m) => `<label class="wf-opt"><input type="checkbox" value="${escapeHtml(m)}"><span class="wf-opt-nom">${escapeHtml(m)}</span></label>`).join('')}</div>
            <p class="wf-sub">¿Otro cambio?</p>` : '<p class="wf-bloque">Personaliza tu pedido</p>'}
            <textarea class="wf-nota" maxlength="120" placeholder="Ej: bien tostado, sin ripio"></textarea>

            <div class="wf-pie">
                <p class="wf-falta" role="alert" hidden></p>
                <div class="wf-qty"><button type="button" data-menos aria-label="Quitar uno">−</button><b>1</b><button type="button" data-mas aria-label="Agregar uno">+</button></div>
                <button type="button" class="wf-agregar">Agregar ${precio(base)}</button>
            </div>
        </div>
        <div class="wf-adi" hidden>
            <div class="wf-adi-panel" role="dialog" aria-label="Adiciones">
                <div class="wf-adi-cab"><button type="button" class="wf-adi-volver" data-cerrar-adi aria-label="Volver">‹</button><h4>Adiciones</h4></div>
                ${grupos.map((g) => `
                <details class="wf-grupo" data-grupo="${g.clave}">
                    <summary><span>${g.titulo}</span><b class="wf-grupo-n" hidden></b><i>⌄</i></summary>
                    <div class="wf-grupo-lista">${g.filas.map((f) => filaCheck(f.id, f.nombre, f.precio, f.sabores)).join('')}</div>
                </details>`).join('')}
                <div class="wf-adi-pie"><p class="wf-falta" role="alert" hidden></p><button type="button" class="wf-agregar" data-cerrar-adi>Listo</button></div>
            </div>
        </div>`;

    const total = () => (base + [...extras.values()].reduce((s, e) => s + e.precio, 0)) * cantidad;
    const pintar = () => {
        ov.querySelector('.wf-agregar').textContent = `Agregar ${precio(total())}`;
        ov.querySelector('.wf-qty b').textContent = String(cantidad);
        ov.querySelectorAll('[data-extra]').forEach((c) => { c.checked = extras.has(c.dataset.extra); c.closest('.wf-opt').classList.toggle('on', c.checked); });
        ov.querySelectorAll('[data-sug]').forEach((b) => b.classList.toggle('on', extras.has(b.dataset.sug)));
        ov.querySelectorAll('[data-sabores-de]').forEach((d) => { d.hidden = !extras.has(d.dataset.saboresDe); });
        let nAdi = 0;
        ov.querySelectorAll('.wf-grupo').forEach((g) => {
            const n = g.querySelectorAll('[data-extra]:checked').length; nAdi += n;
            const b = g.querySelector('.wf-grupo-n'); b.hidden = !n; b.textContent = String(n);
        });
        const nb = ov.querySelector('.wf-adi-n'); nb.hidden = !nAdi; nb.textContent = String(nAdi);
        const elegidas = [...extras.entries()].filter(([id]) => id !== 'pb9000').map(([, e]) => e.sabor ? `${e.nombre} (${e.sabor})` : e.nombre);
        const res = ov.querySelector('.wf-adi-res'); res.hidden = !elegidas.length; res.textContent = elegidas.join(' · ');
        const listo = ov.querySelector('.wf-adi-pie .wf-agregar'); if (listo) listo.textContent = `Listo · ${precio(total())}`;
        const llenas = salsas.length >= FICHA_SALSAS_MAX;
        ov.querySelectorAll('[data-salsa]').forEach((c) => { c.checked = salsas.includes(c.dataset.salsa); c.disabled = !c.checked && llenas; c.closest('.wf-opt').classList.toggle('on', c.checked); c.closest('.wf-opt').classList.toggle('off', c.disabled); });
    };
    const alternar = (id) => {
        if (extras.has(id)) { extras.delete(id); pintar(); return; }
        const e = catalogoExtras.get(id); if (!e) return;
        // 27 dic 2026, Johan: nunca queda un sabor elegido de una vez; el cliente lo escoge.
        extras.set(id, { nombre: e.nombre, precio: e.precio, sabor: '', sabores: e.sabores });
        _hapticTap();
        pintar();
    };

    ov.querySelectorAll('[data-salsa]').forEach((c) => c.addEventListener('change', () => {
        const s = c.dataset.salsa;
        const i = salsas.indexOf(s);
        if (c.checked && i < 0 && salsas.length < FICHA_SALSAS_MAX) salsas.push(s);
        if (!c.checked && i >= 0) salsas.splice(i, 1);
        pintar();
    }));
    ov.querySelectorAll('[data-extra]').forEach((c) => c.addEventListener('change', () => alternar(c.dataset.extra)));
    ov.querySelectorAll('[data-sug]').forEach((b) => b.addEventListener('click', () => alternar(b.dataset.sug)));
    ov.querySelectorAll('[data-sabores-de]').forEach((d) => d.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-sabor]'); if (!btn) return;
        const e = extras.get(d.dataset.saboresDe); if (!e) return;
        e.sabor = btn.dataset.sabor;
        d.querySelectorAll('[data-sabor]').forEach((x) => x.classList.toggle('on', x === btn));
        d.classList.remove('wf-pide');
        if (!_faltaSabor()) ov.querySelectorAll('.wf-falta').forEach((f) => { f.hidden = true; });
        pintar();
    }));
    ov.querySelector('[data-menos]').addEventListener('click', () => { cantidad = Math.max(1, cantidad - 1); pintar(); });
    ov.querySelector('[data-mas]').addEventListener('click', () => { cantidad = Math.min(20, cantidad + 1); pintar(); });

    const adi = ov.querySelector('.wf-adi');
    const cerrarAdi = () => { if (adi.hidden) return; adi.hidden = true; _popGenericModal(cerrarAdi); };
    ov.querySelector('[data-abrir-adi]').addEventListener('click', () => { adi.hidden = false; adi.querySelector('.wf-adi-panel').scrollTop = 0; _pushGenericModal(cerrarAdi); _hapticTap(); });
    ov.querySelectorAll('[data-cerrar-adi]').forEach((b) => b.addEventListener('click', cerrarAdi));
    // Solo una categoría abierta a la vez (26 dic, Johan).
    const gruposEl = [...ov.querySelectorAll('.wf-grupo')];
    gruposEl.forEach((g) => g.addEventListener('toggle', () => {
        if (!g.open) return;
        gruposEl.forEach((o) => { if (o !== g && o.open) o.open = false; });
        setTimeout(() => g.scrollIntoView({ block: 'start', behavior: 'smooth' }), 30);
    }));

    let cerrado = false;
    const cerrar = () => {
        if (cerrado) return; cerrado = true;
        cerrarAdi();
        ov.classList.add('sale');
        setTimeout(() => ov.remove(), 220);
        _popGenericModal(cerrar);
        syncBodyScrollLock();
    };
    ov.querySelectorAll('[data-cerrar]').forEach((el) => el.addEventListener('click', cerrar));
    ov.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrar(); });

    // Lo que falta por elegir (hoy: el sabor de cada bebida marcada). Devuelve [id, extra] o null.
    function _faltaSabor() { return [...extras.entries()].find(([, e]) => e.sabores && e.sabores.length && !e.sabor) || null; }
    ov.querySelector('.wf-agregar').addEventListener('click', () => {
        const falta = _faltaSabor();
        if (falta) {
            const [fid, fe] = falta;
            const nom = fid === 'pb9000' ? `de la bebida de papas y bebida (${beb400.nombre})` : `de ${fe.nombre}`;
            ov.querySelectorAll('.wf-falta').forEach((aviso) => { aviso.textContent = `Te falta elegir el sabor ${nom}.`; aviso.hidden = false; });
            const caja = ov.querySelector(`[data-sabores-de="${CSS.escape(fid)}"]`);
            if (caja) {
                // Si la bebida está en "Buscar adiciones", se abre esa ventana en su grupo.
                const grupo = caja.closest('.wf-grupo');
                if (grupo) { if (adi.hidden) { adi.hidden = false; _pushGenericModal(cerrarAdi); } grupo.open = true; }
                caja.classList.remove('wf-pide'); void caja.offsetWidth; caja.classList.add('wf-pide');
                setTimeout(() => caja.scrollIntoView({ block: 'center', behavior: 'smooth' }), 40);
            }
            if (navigator.vibrate) { try { navigator.vibrate(60); } catch (_) {} }
            return;
        }
        const modsMarcados = [...ov.querySelectorAll('.wf-mods input')].filter((b) => b.checked).map((b) => b.value);
        const nota = _unirMods(modsMarcados, String(ov.querySelector('.wf-nota').value || '').trim());
        const comment = _unirNotaSalsas(salsas.join(', '), nota);
        const mainOpts = { ...orderOptions, upgradeHandled: true, comment };
        const mainKey = getCartItemKey(productName, categoryName, normalizeOrderOptions(mainOpts));
        addItemToCart(productName, categoryName, mainOpts, buttonId, cantidad);
        extras.forEach((e) => {
            const sab = e.sabor ? e.sabor.charAt(0).toUpperCase() + e.sabor.slice(1) : '';
            const nombre = sab ? `${e.nombre} ${sab}` : e.nombre;
            addItemToCart(nombre, 'ADICIONALES', { type: 'solo', upgradeHandled: true, staticPrice: e.precio }, null, cantidad, mainKey);
        });
        cerrar();
    });

    _ligarCasillasMods([...ov.querySelectorAll('.wf-mods input')]);
    document.body.appendChild(ov);
    _pushGenericModal(cerrar);
    syncBodyScrollLock();
    pintar();
    setTimeout(() => ov.querySelector('.wf-x')?.focus(), 50);
}

function _makeMenuCarouselCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card-mobile';
    card.dataset.productId = product.id || '';
    card.dataset.wmName = product.nombre || '';
    card.dataset.wmCat = product.categoria || '';

    const wrap = document.createElement('div');
    wrap.className = 'card-image-wrapper';
    const img = document.createElement('img');
    img.className = 'product-image-mobile';
    img.src = String(product.imagen_url || product.image_url || '').trim() || _IMG_FINAL_FALLBACK;
    img.alt = product.nombre || '';
    img.loading = 'lazy';
    img.onerror = () => { img.src = _IMG_FINAL_FALLBACK; };
    wrap.appendChild(img);

    const nameEl = document.createElement('p');
    nameEl.className = 'combo-card-name';
    nameEl.textContent = product.nombre || '';

    // Misma descripcion que ya usa el agente de IA para describir el producto (functions/agent/
    // tools.js, campo `descripcion`) — ahora tambien se muestra en la tarjeta del catalogo.
    const description = _gramosEnero(String(product.descripcion || product.description || '').trim());
    const descEl = document.createElement('p');
    descEl.className = 'pcm-description';
    descEl.textContent = description;
    // Almuerzo Ejecutivo: en vez de una descripción fija, la tarjeta lista lo que hay HOY (se actualiza en vivo)
    const esAlm = product.almuerzoConfigurable === true || normalizeCategoryKey(product.categoria || product.category) === 'almuerzos';
    if (esAlm) {
        _almPubIniciar();
        descEl.classList.add('pcm-alm-hoy');
        descEl.textContent = _almPubResumenTexto();
    }

    const price = resolveProductDisplayPrice(product);
    const priceEl = document.createElement('p');
    priceEl.className = 'menu-carousel-card-price';
    priceEl.textContent = price ? '$' + price.toLocaleString('es-CO') : '';

    const addToCart = () => startProductOrderFlow(product.nombre || '', product.categoria || '', 'menu-carousel-btn');

    // El visor de imagen ampliada (lightbox) tambien muestra descripcion, precio y un boton de
    // agregar — no solo la foto y el nombre — para que "ampliar" traiga toda la info consigo.
    if (esAlm) { wrap.style.cursor = 'pointer'; wrap.addEventListener('click', _almPubMenuDia); } else _bindLightboxTap(wrap, img, {
        description: description || undefined,
        price: price ? '$' + price.toLocaleString('es-CO') : undefined,
        onAdd: addToCart
    });

    // Fila inferior tipo "apps de cadenas grandes": nombre+descripcion+precio agrupados a la
    // izquierda, boton compacto de agregar a la derecha (en vez del boton ancho "Lo Quiero" de antes).
    const infoText = document.createElement('div');
    infoText.className = 'pcm-info-text';
    if (esAlm) { infoText.style.cursor = 'pointer'; infoText.addEventListener('click', _almPubMenuDia); }
    infoText.appendChild(nameEl);
    if (description || esAlm) infoText.appendChild(descEl);
    if (price) infoText.appendChild(priceEl);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pcm-add-btn';
    btn.setAttribute('aria-label', 'Agregar ' + (product.nombre || 'producto'));
    btn.textContent = '+';
    btn.addEventListener('click', addToCart);

    const infoRow = document.createElement('div');
    infoRow.className = 'pcm-info-row';
    infoRow.appendChild(infoText);
    infoRow.appendChild(btn);

    card.appendChild(wrap);
    card.appendChild(infoRow);
    return card;
}

// 24 dic 2026, Johan: al que entra como visitante (sin cuenta) el menú le sale cada vez en otro
// orden, para que no vean siempre lo mismo de primero. Arranca con una categoría fuerte al azar
// (hamburguesas, pepitos, perros o salchipapas), el resto se mezcla y las bebidas van al final.
// El orden se sortea una vez por visita (al abrir la página) y no cambia mientras navega.
// El cliente con cuenta ve el orden normal de siempre.
let _ordenVisitaCats = null;
function _catsParaMostrar() {
    // 26 dic 2026, Johan: rota para todos (visitantes y clientes con cuenta). La barra de
    // categorías de arriba no usa esta función: queda siempre en el orden normal.
    const cats = activeCategoryMeta || [];
    if (!_ordenVisitaCats) {
        const mezclar = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const keys = cats.map((c) => c.key);
        if (!keys.length) return cats;
        const fuerte = (k) => /burger|pepito|perro|salchi/.test(k) && !/combo|novena/.test(k);
        const bebida = (k) => /bebida/.test(k) && !/combo/.test(k);
        _ordenVisitaCats = [
            ...mezclar(keys.filter(fuerte)),
            ...mezclar(keys.filter((k) => !fuerte(k) && !bebida(k))),
            ...keys.filter(bebida)
        ];
    }
    const pos = (k) => { const i = _ordenVisitaCats.indexOf(k); return i < 0 ? 999 : i; };
    return cats.slice().sort((a, b) => pos(a.key) - pos(b.key));
}

function renderMenuCarousels() {
    const body = document.getElementById('menuCarouselBody');
    if (!body) return;
    body.innerHTML = '';

    const cats = _catsParaMostrar();
    const allProds = (latestProducts || []).filter(p => String(p.estado || '').trim() !== 'paused');

    // Datos aún no llegaron → mostrar secciones skeleton
    if (!latestProducts.length) {
        const skelCount = cats.length || 3;
        for (let s = 0; s < skelCount; s++) {
            const section = document.createElement('section');
            section.className = 'combos-carousel-section';
            const carousel = document.createElement('div');
            carousel.className = 'mobile-carousel';
            for (let i = 0; i < 3; i++) {
                const sk = document.createElement('div');
                sk.className = 'product-card-mobile skel-card';
                carousel.appendChild(sk);
            }
            section.appendChild(carousel);
            body.appendChild(section);
        }
        return;
    }

    // Búsqueda activa (>=2 chars) → filtrar a las coincidencias y ordenarlas por score
    // dentro de cada sección. La franja de estado y la visibilidad de los chips se
    // actualizan acá mismo. Con 0-1 chars, searchRes queda null y se pinta todo.
    const searchRes = _catalogSearchActive() ? _catalogSearchScores(_catalogSearchQuery.trim()) : null;
    _updateCatalogSearchUI(searchRes ? searchRes.total : 0);

    if (searchRes && searchRes.total === 0) {
        const empty = document.createElement('div');
        empty.className = 'catalog-search-empty liquid-glass';
        empty.innerHTML =
            '<p class="cse-icon" aria-hidden="true">🔍</p>' +
            `<p class="cse-title">Sin resultados para «${escapeXml(_catalogSearchQuery.trim())}»</p>` +
            '<p class="cse-hint">Probá con otra palabra.</p>' +
            '<button type="button" class="cse-btn" id="catalogSearchEmptyBtn">Ver todo el menú</button>';
        body.appendChild(empty);
        document.getElementById('catalogSearchEmptyBtn')?.addEventListener('click', _clearCatalogSearch);
        syncOrderingAvailabilityUI();
        return;
    }

    cats.forEach(cat => {
        let products = allProds.filter(p =>
            normalizeCategoryKey(String(p.categoria || '')) === cat.key
        );
        if (searchRes) {
            products = products
                .filter(p => searchRes.scores.has(p.id))
                .sort((a, b) => searchRes.scores.get(b.id) - searchRes.scores.get(a.id));
        }
        if (!products.length) return;

        const section = document.createElement('section');
        section.className = 'combos-carousel-section';
        section.id = 'cat-section-' + cat.key;

        const title = document.createElement('h3');
        title.className = 'combos-section-title';
        title.textContent = cat.name;

        const grid = document.createElement('div');
        grid.className = 'catalog-section-grid';

        products.forEach(p => grid.appendChild(p.promo2x1?.activo === true ? _makeProductPromo2x1Card(p) : _makeMenuCarouselCard(p)));

        section.appendChild(title);
        section.appendChild(grid);
        body.appendChild(section);
    });

    // Pulso breve sobre la mejor coincidencia para que el ojo aterrice.
    if (searchRes && searchRes.bestId) {
        requestAnimationFrame(() => {
            const cardEl = body.querySelector(`[data-product-id="${searchRes.bestId}"]`);
            if (!cardEl) return;
            cardEl.classList.add('pcm-search-highlight');
            setTimeout(() => cardEl.classList.remove('pcm-search-highlight'), 1500);
        });
    }

    syncOrderingAvailabilityUI();
    _wmSync();
}

// Chips de categoria pegajosos arriba de #menuCarouselScreen: uno por cada categoria con
// productos (mismo criterio que renderMenuCarousels), para saltar directo a su seccion.
function renderCatalogChips() {
    const bar = document.getElementById('catalogChipsBar');
    if (!bar) return;
    bar.innerHTML = '';

    const cats = activeCategoryMeta || []; // orden fijo: quien conoce el menú va directo
    const allProds = (latestProducts || []).filter(p => String(p.estado || '').trim() !== 'paused');

    cats.forEach(cat => {
        const hasProducts = allProds.some(p => normalizeCategoryKey(String(p.categoria || '')) === cat.key);
        if (!hasProducts) return;

        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'catalog-chip';
        // Web moderna: cada chip lleva la foto del primer producto de su categoría (como El Corral).
        const _chipProd = allProds.find(p => normalizeCategoryKey(String(p.categoria || '')) === cat.key && String(p.imagen_url || p.image_url || '').trim());
        if (_chipProd && !MODELO_EMPRENDEDOR_ACTIVO) {
            chip.classList.add('wm-chip-foto');
            const _ci = document.createElement('img');
            _ci.src = String(_chipProd.imagen_url || _chipProd.image_url).trim();
            _ci.alt = '';
            _ci.loading = 'lazy';
            _ci.onerror = () => _ci.remove();
            chip.appendChild(_ci);
        }
        const _ct = document.createElement('span');
        _ct.textContent = cat.name;
        chip.appendChild(_ct);
        chip.dataset.target = 'cat-section-' + cat.key;
        chip.addEventListener('click', () => {
            // Resaltar al instante en vez de esperar a que el IntersectionObserver (threshold
            // 0.6) reaccione — durante un scroll suave puede no disparar limpio y el resaltado
            // se quedaba pegado en la categoría anterior. El observer sigue igual para el
            // scroll orgánico.
            setActiveCatalogChip(chip.dataset.target);
            document.getElementById(chip.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        bar.appendChild(chip);
    });
}

// Calco de setActiveMenuNavLink (usado en #menuModal) para el nuevo IntersectionObserver de
// #menuCarouselScreen.
function setActiveCatalogChip(targetId) {
    document.querySelectorAll('.catalog-chip').forEach((chip) => {
        chip.classList.toggle('is-active', chip.dataset.target === targetId);
    });
}

// Resalta el chip de la categoria visible mientras se hace scroll por el catalogo continuo,
// igual que el IntersectionObserver ya existente en openMenuModal() para #menuModal.
let _catalogSectionsObserver = null;
function observeCatalogSections() {
    const screen = document.getElementById('menuCarouselScreen');
    const sections = document.querySelectorAll('#menuCarouselBody > .combos-carousel-section');
    if (!screen || !sections.length || !('IntersectionObserver' in window)) return;

    if (_catalogSectionsObserver) _catalogSectionsObserver.disconnect();

    _catalogSectionsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            setActiveCatalogChip(entry.target.id);
        });
    }, {
        root: screen,
        threshold: 0.6
    });

    sections.forEach((section) => _catalogSectionsObserver.observe(section));
}

// ── Pantalla Promos con carruseles ──────────────────────────────────────────

function openPromoCarouselScreen() {
    const screen = document.getElementById('promoCarouselScreen');
    if (!screen) return;
    _enterScreen('promoCarouselScreen');
    screen.hidden = false;
    screen.scrollTop = 0;
    renderPromoCarousels();
}


function _buildPromoSection(title, cards) {
    if (!cards.length) return null;
    const section = document.createElement('section');
    section.className = 'combos-carousel-section';

    const h = document.createElement('h3');
    h.className = 'combos-section-title';
    h.textContent = title;

    const carousel = document.createElement('div');
    carousel.className = 'catalog-section-grid';
    cards.forEach(c => carousel.appendChild(c));

    section.appendChild(h);
    section.appendChild(carousel);
    return section;
}

function _makeProductPromo2x1Card(product) {
    const card = _makeComboCard({
        nombre: product.nombre || '',
        imagen_url: product.promo2x1?.image_url || product.image_url,
        categoria: product.categoria || ''
    });

    const imgWrap = card.querySelector('.card-image-wrapper');
    if (imgWrap) {
        imgWrap.style.position = 'relative';
        const badge = document.createElement('span');
        badge.className = 'x2-carousel-badge';
        badge.textContent = '2×1';
        imgWrap.appendChild(badge);
    }

    const nameEl = card.querySelector('.combo-card-name');
    if (nameEl) {
        const title = document.createElement('span');
        title.className = 'x2-carousel-title';
        title.textContent = 'PROMOCIÓN 2×1';
        nameEl.insertAdjacentElement('beforebegin', title);
    }

    const rawPrice = resolveProductDisplayPrice(product);
    if (nameEl && rawPrice > 0) {
        const fullPrice = rawPrice * 2;
        const priceRow = document.createElement('div');
        priceRow.className = 'x2-carousel-price-row';
        priceRow.innerHTML = `<span class="x2-carousel-orig">$${fullPrice.toLocaleString('es-CO')}</span><span class="x2-carousel-disc">$${rawPrice.toLocaleString('es-CO')}</span>`;
        nameEl.insertAdjacentElement('afterend', priceRow);
    }

    const origBtn = card.querySelector('.mobile-order-btn');
    if (origBtn) {
        const btn = origBtn.cloneNode(true);
        origBtn.parentNode.replaceChild(btn, origBtn);

        const couponId = '2x1p_' + product.id;
        btn.dataset.couponId = couponId;
        btn.textContent = 'Redimir cupón 🎟️';

        const _remP = _getRedeemRemaining(couponId);
        if (_remP > 0) {
            _applyBtnLockUI(btn, _remP);
        } else if (_softLockedCoupons.has(couponId)) {
            _softLockedCoupons.get(couponId).btn = btn;
            _applyBtnSoftLockUI(btn);
        }

        btn.addEventListener('click', () => {
            if (!activeCustomerProfile) { openPromoRegistrationPrompt(); return; }
            _openChannelModal({
                couponId,
                couponTitle: `2×1 ${product.nombre || ''}`,
                couponMeta: { type: '2x1', productId: product.id, productNombre: product.nombre },
                redeemBtn: btn,
                onDelivery: () => {
                    addItemToCart(product.nombre || '', product.categoria || '', {
                        type: 'solo',
                        imagePath: product.promo2x1?.image_url || product.image_url,
                        promoLabel: `PROMOCIÓN 2×1 — ${product.nombre || ''} (incluye 2)`,
                        promo2x1: true,
                        promo2x1Incremento: product.promo2x1?.incremento === true
                    }, `carousel-2x1p-${product.id}`, 1);
                }
            });
        });
    }
    return card;
}

function _makeComboEspecialCarouselCard(combo) {
    const card = document.createElement('div');
    card.className = 'ce-carousel-card';

    // Encabezado: título + badge
    const header = document.createElement('div');
    header.className = 'ce-carousel-header';

    const title = document.createElement('p');
    title.className = 'ce-carousel-title';
    title.textContent = combo.titulo || 'Cupón Exclusivo';
    header.appendChild(title);

    if (combo.descuento > 0) {
        const badge = document.createElement('span');
        badge.className = 'ce-carousel-badge';
        badge.textContent = `-${combo.descuento}%`;
        header.appendChild(badge);
    }
    card.appendChild(header);

    // Miniaturas cuadradas de cada producto
    const productos = combo.productos || [];
    if (productos.length) {
        const thumbsRow = document.createElement('div');
        thumbsRow.className = 'ce-carousel-thumbs';

        productos.forEach(p => {
            const thumb = document.createElement('div');
            thumb.className = 'ce-carousel-thumb';

            const img = document.createElement('img');
            img.src = p.imagen || _IMG_FINAL_FALLBACK;
            img.alt = p.nombre || '';
            img.loading = 'lazy';
            img.onerror = () => { img.src = _IMG_FINAL_FALLBACK; };

            const name = document.createElement('span');
            name.className = 'ce-carousel-thumb-name';
            name.textContent = p.nombre || '';

            thumb.appendChild(img);
            thumb.appendChild(name);
            thumbsRow.appendChild(thumb);
        });
        card.appendChild(thumbsRow);

        const desc = document.createElement('p');
        desc.className = 'ce-carousel-desc';
        desc.textContent = productos.map(p => p.nombre || '').filter(Boolean).join(' + ');
        card.appendChild(desc);
    }

    // Precio
    const precioOrig  = combo.precio_original || 0;
    const precioCombo = combo.precio_combo || precioOrig;
    if (precioCombo > 0) {
        const priceRow = document.createElement('div');
        priceRow.className = 'ce-carousel-price-row';

        if (precioOrig > precioCombo) {
            const orig = document.createElement('span');
            orig.className = 'ce-carousel-orig';
            orig.textContent = '$' + precioOrig.toLocaleString('es-CO');
            priceRow.appendChild(orig);
        }

        const disc = document.createElement('span');
        disc.className = 'ce-carousel-disc';
        disc.textContent = '$' + precioCombo.toLocaleString('es-CO');
        priceRow.appendChild(disc);
        card.appendChild(priceRow);
    }

    // Botón
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mobile-order-btn';
    btn.dataset.redeem = '1';
    btn.dataset.couponId = 'ce_' + combo.id;
    btn.textContent = 'Redimir cupón 🎟️';
    const _ceRem = _getRedeemRemaining(btn.dataset.couponId);
    if (_ceRem > 0) {
        _applyBtnLockUI(btn, _ceRem);
    } else if (_softLockedCoupons.has(btn.dataset.couponId)) {
        _softLockedCoupons.get(btn.dataset.couponId).btn = btn;
        _applyBtnSoftLockUI(btn);
    }
    btn.addEventListener('click', () => {
        if (!activeCustomerProfile) { openPromoRegistrationPrompt(); return; }
        const prods = productos.map(p => latestProducts.find(x => x.id === p.id)).filter(Boolean);
        if (!prods.length) return;
        _openChannelModal({
            couponId: btn.dataset.couponId,
            couponTitle: combo.titulo || 'Cupón Exclusivo',
            couponMeta: { type: 'combo', comboId: combo.id, comboTitulo: combo.titulo, productos: combo.productos, precioCombo: combo.precio_combo, discountRate: precioOrig > 0 ? Math.max(0, Math.min(1, 1 - (combo.precio_combo || precioOrig) / precioOrig)) : 0 },
            redeemBtn: btn,
            onDelivery: () => addComboEspecialToCart(combo, prods)
        });
    });
    card.appendChild(btn);

    return card;
}

function renderPromoCarousels() {
    const body = document.getElementById('promoCarouselBody');
    if (!body) return;
    body.innerHTML = '';

    // ── 1. Código del día (el "Recomendado del día" con código de Instagram) ──
    const codigoHoy = getCodigoDiaHoy();
    if (codigoHoy) {
        const recSection = document.createElement('section');
        recSection.className = 'combos-carousel-section';
        const recTitle = document.createElement('h3');
        recTitle.className = 'combos-section-title';
        recTitle.textContent = '⭐ Código del día';
        recSection.appendChild(recTitle);
        recSection.appendChild(buildCodigoDiaCard(codigoHoy, 'cupones'));
        body.appendChild(recSection);
    }

    const productMap = new Map((latestProducts || []).map(p => [p.id, p]));

    // ── 2. Descuentos (si los hay) ──
    const descCards = (_promosData || []).map(promo => {
        const product = productMap.get(promo.producto_id);
        if (!product) return null;
        const card = _makeComboCard({
            nombre: product.nombre || promo.producto_nombre || '',
            imagen_url: product.image_url,
            categoria: product.categoria || ''
        });
        const origDBtn = card.querySelector('.mobile-order-btn');
        if (origDBtn) {
            const dBtn = origDBtn.cloneNode(true);
            origDBtn.parentNode.replaceChild(dBtn, origDBtn);
            const dCouponId = 'desc_' + promo.id;
            const dRate = Math.min(Math.max(Number(promo.descuento || 0), 0), 100) / 100;
            dBtn.textContent = 'Redimir cupón 🎟️';
            dBtn.dataset.couponId = dCouponId;
            const dRem = _getRedeemRemaining(dCouponId);
            if (dRem > 0) {
                _applyBtnLockUI(dBtn, dRem);
            } else if (_softLockedCoupons.has(dCouponId)) {
                _softLockedCoupons.get(dCouponId).btn = dBtn;
                _applyBtnSoftLockUI(dBtn);
            }
            dBtn.addEventListener('click', () => {
                if (!activeCustomerProfile) { openPromoRegistrationPrompt(); return; }
                _openChannelModal({
                    couponId: dCouponId,
                    couponTitle: product.nombre || promo.producto_nombre || '',
                    couponMeta: { type: 'descuento', promoId: promo.id, productId: product.id, productNombre: product.nombre, discountRate: dRate },
                    redeemBtn: dBtn,
                    onDelivery: () => {
                        addItemToCart(product.nombre || '', product.categoria || '', {
                            type: 'solo',
                            imagePath: product.image_url,
                            recommendedDiscount: dRate > 0,
                            discountRate: dRate
                        }, `carousel-desc-${promo.id}`);
                    }
                });
            });
        }
        return card;
    }).filter(Boolean);

    // ── 3. Combos Especiales (si los hay) ──
    const ceCards = (_combosEspecialesData || [])
        .filter(c => _isComboActivoAhora(c.horario))
        .map(combo => _makeComboEspecialCarouselCard(combo));

    // ── 4. 2×1 (si los hay) ──
    const x2Cards = (_promos2x1Data || []).map(promo => {
        const product = productMap.get(promo.producto_id);
        if (!product) return null;
        const card = _makeComboCard({
            nombre: product.nombre || promo.producto_nombre || '',
            imagen_url: product.image_url,
            categoria: product.categoria || ''
        });
        const origX2Btn = card.querySelector('.mobile-order-btn');
        if (origX2Btn) {
            const x2Btn = origX2Btn.cloneNode(true);
            origX2Btn.parentNode.replaceChild(x2Btn, origX2Btn);
            const x2CouponId = '2x1_' + promo.id;
            x2Btn.textContent = 'Redimir cupón 🎟️';
            x2Btn.dataset.couponId = x2CouponId;
            const x2Rem = _getRedeemRemaining(x2CouponId);
            if (x2Rem > 0) {
                _applyBtnLockUI(x2Btn, x2Rem);
            } else if (_softLockedCoupons.has(x2CouponId)) {
                _softLockedCoupons.get(x2CouponId).btn = x2Btn;
                _applyBtnSoftLockUI(x2Btn);
            }
            x2Btn.addEventListener('click', () => {
                if (!activeCustomerProfile) { openPromoRegistrationPrompt(); return; }
                _openChannelModal({
                    couponId: x2CouponId,
                    couponTitle: `2×1 ${product.nombre || promo.producto_nombre || ''}`,
                    couponMeta: { type: '2x1', promoId: promo.id, productId: product.id, productNombre: product.nombre },
                    redeemBtn: x2Btn,
                    onDelivery: () => {
                        addItemToCart(product.nombre || '', product.categoria || '', {
                            type: 'solo',
                            imagePath: product.image_url,
                            promoLabel: `PROMO 2×1 — ${promo.kicker || product.nombre} (incluye 2)`,
                            promo2x1: true,
                            promo2x1Incremento: promo.incremento === true || product.promo2x1?.incremento === true
                        }, `carousel-2x1-${promo.id}`, 1);
                    }
                });
            });
        }
        return card;
    }).filter(Boolean);

    // ── 4b. 2×1 activado directamente en la ficha del producto ──
    const x2ProductCards = (latestProducts || [])
        .filter(p => p.promo2x1?.activo === true)
        .map(p => _makeProductPromo2x1Card(p));

    const s1 = _buildPromoSection('🔥 Descuentos', descCards);
    const s2 = _buildPromoSection('🎁 Cupones Exclusivos', ceCards);
    const s3 = _buildPromoSection('2×1 Especiales', [...x2Cards, ...x2ProductCards]);

    if (s1) body.appendChild(s1);
    if (s2) body.appendChild(s2);
    if (s3) body.appendChild(s3);

    if (!body.children.length) {
        const vacio = document.createElement('div');
        vacio.className = 'wm-vacio';
        vacio.innerHTML = '<p class="wm-vacio-ico" aria-hidden="true">🎟️</p><p class="wm-vacio-t">Hoy no hay cupones activos</p><p class="wm-vacio-s">Síguenos en Instagram: ahí salen los códigos del día.</p><button type="button" class="wm-vacio-btn">Ver el menú</button>';
        vacio.querySelector('button').addEventListener('click', () => document.getElementById('promoCarouselCloseBtn')?.click());
        body.appendChild(vacio);
    }

    syncOrderingAvailabilityUI();
}

// ── Buscador inteligente: normalización, sinónimos y coincidencia difusa ──
function _searchNorm(s) {
    return String(s || '').toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

const _SEARCH_SYNS = {
    burger:     ['hamburguesa', 'hamburger'],
    hamburger:  ['hamburguesa', 'burger'],
    refresco:   ['bebida', 'gaseosa', 'cola'],
    soda:       ['bebida', 'gaseosa', 'refresco'],
    gaseosa:    ['bebida', 'refresco', 'cola'],
    fries:      ['papas', 'fritas'],
    chicken:    ['pollo'],
    cheese:     ['queso'],
    shake:      ['malteada', 'milkshake'],
    malteada:   ['shake', 'milkshake'],
    juice:      ['jugo'],
    water:      ['agua'],
    double:     ['doble'],
    doble:      ['double'],
    combo:      ['especial', 'combinado'],
};

function _editDist(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const row = [...Array(b.length + 1).keys()];
    for (let i = 0; i < a.length; i++) {
        let prev = row[0];
        row[0] = i + 1;
        for (let j = 0; j < b.length; j++) {
            const tmp = row[j + 1];
            row[j + 1] = a[i] === b[j] ? prev : 1 + Math.min(prev, row[j], row[j + 1]);
            prev = tmp;
        }
    }
    return row[b.length];
}

function _matchQWord(qw, tokens) {
    for (const t of tokens) if (t === qw || t.includes(qw) || qw.includes(t)) return 3;
    if (qw.length >= 3) for (const t of tokens) if (t.startsWith(qw) || qw.startsWith(t)) return 2;
    if (qw.length >= 4) {
        const maxD = qw.length >= 6 ? 2 : 1;
        for (const t of tokens)
            if (Math.abs(t.length - qw.length) <= maxD + 1 && _editDist(qw, t) <= maxD) return 1;
    }
    return 0;
}

function _scoreProduct(rawQ, p) {
    const q = _searchNorm(rawQ);
    if (!q) return 0;
    const name   = _searchNorm(p.nombre);
    const cat    = _searchNorm(p.categoria);
    const desc   = _searchNorm(p.descripcion || p.description || '');
    const full   = `${name} ${cat} ${desc}`;

    // Coincidencia exacta de frase → máxima prioridad
    if (name.includes(q)) return 1000;
    if (full.includes(q)) return 900;

    const tokens = full.split(' ').filter(Boolean);
    const qWords = q.split(' ').filter(Boolean);

    // Sinónimos por cada palabra de la consulta
    const syns = new Set();
    for (const w of qWords) for (const s of (_SEARCH_SYNS[w] || [])) syns.add(s);
    const synWords = [...syns].filter(s => !qWords.includes(s));

    let score = 0;
    let hits  = 0;
    for (const w of qWords) {
        const ms = _matchQWord(w, tokens);
        if (ms) hits++;
        score += ms * 10;
    }
    for (const w of synWords) score += _matchQWord(w, tokens) * 5;
    if (hits === qWords.length && qWords.length > 0) score += 30;
    return score;
}

// ── Búsqueda en la barra superior: filtra el catálogo continuo EN EL LUGAR ───────
// Antes solo "saltaba al mejor" (buscador de pantalla completa retirado). Ahora el
// catálogo (#menuCarouselBody) se re-pinta mostrando TODAS las coincidencias,
// agrupadas por su categoría, ordenadas por score dentro de cada sección. Reutiliza
// _scoreProduct y el mismo umbral (>=10) que usaba el "salto al mejor". Con la query
// en 0-1 caracteres el filtro NO se activa (evita ruido con una sola letra).
const _CATALOG_SEARCH_MIN_SCORE = 10;
let _catalogSearchQuery = '';

function _catalogSearchActive() {
    return _catalogSearchQuery.trim().length >= 2;
}

// { scores: Map(id -> score), total, bestId } de los productos que superan el umbral.
function _catalogSearchScores(rawQ) {
    const scores = new Map();
    let bestId = null;
    let bestScore = 0;
    const pool = (latestProducts || []).filter(p => String(p.estado || '').trim() !== 'paused');
    for (const p of pool) {
        const s = _scoreProduct(rawQ, p);
        if (s >= _CATALOG_SEARCH_MIN_SCORE) {
            scores.set(p.id, s);
            if (s > bestScore) { bestScore = s; bestId = p.id; }
        }
    }
    return { scores, total: scores.size, bestId };
}

// Franja de estado bajo la barra de chips + visibilidad de los chips según haya búsqueda.
function _updateCatalogSearchUI(total) {
    const chipsBar = document.getElementById('catalogChipsBar');
    const statusEl = document.getElementById('catalogSearchStatus');
    const active = _catalogSearchActive();
    if (chipsBar) chipsBar.hidden = active;
    // Mientras se busca, la tarjeta del código del día se esconde (vuelve al limpiar la búsqueda).
    const codigoSlot = document.getElementById('codigoDiaHome');
    if (codigoSlot) codigoSlot.classList.toggle('is-searching', active);
    const festivalSlot = document.getElementById('festivalHome');
    if (festivalSlot) festivalSlot.classList.toggle('is-searching', active);
    const almuerzoSlot = document.getElementById('almuerzoPromoHome');
    if (almuerzoSlot) almuerzoSlot.classList.toggle('is-searching', active);
    const temporadaSlot = document.getElementById('temporadaPromoHome');
    if (temporadaSlot) temporadaSlot.classList.toggle('is-searching', active);
    if (!statusEl) return;
    if (!active) { statusEl.hidden = true; statusEl.innerHTML = ''; return; }
    const q = _catalogSearchQuery.trim();
    const label = total === 1 ? '1 resultado' : `${total} resultados`;
    statusEl.innerHTML =
        `<span class="cs-status-text">«${escapeXml(q)}» — ${label}</span>` +
        `<button type="button" class="cs-clear-btn" id="catalogSearchClearBtn">Ver todo</button>`;
    statusEl.hidden = false;
    document.getElementById('catalogSearchClearBtn')?.addEventListener('click', _clearCatalogSearch);
}

// Vuelve al catálogo completo: limpia la query, colapsa el input de la barra superior,
// re-pinta y sube al tope. Lo llaman el ✕, "Ver todo" y "Ver todo el menú".
function _clearCatalogSearch() {
    _catalogSearchQuery = '';
    const input = document.getElementById('topSearchInput');
    const closeBtn = document.getElementById('topSearchClose');
    const display = document.getElementById('topSearchDisplay');
    if (input) { input.value = ''; input.hidden = true; }
    if (closeBtn) closeBtn.hidden = true;
    if (display) display.hidden = false;
    renderCatalogChips();
    renderMenuCarousels();
    observeCatalogSections();
    const screen = document.getElementById('menuCarouselScreen');
    if (screen) screen.scrollTop = 0;
}

// Oculta home y TODAS las demás pantallas secundarias, marca el nav activo y empuja historial
function _enterScreen(screenId) {
    // Cerrar todas las demás pantallas secundarias abiertas para evitar que se vean detrás
    // (son transparentes, si quedan visibles sangran a través de la nueva pantalla)
    _SECONDARY_SCREENS.forEach(id => {
        if (id !== screenId) {
            const el = document.getElementById(id);
            if (el) {
                el.style.transform = '';
                el.style.transition = '';
                el.hidden = true;
            }
        }
    });
    const hs = document.getElementById('homeScreen');
    if (hs) hs.hidden = true;
    setPublicTopbarVisible(false);
    _setNavCurrent(screenId);
    if (!_screenHistoryPushed && !_closingByBackBtn) {
        history.pushState({ roalMenuScreen: true }, '');
        _screenHistoryPushed = true;
    }
    // Slide-in: el elemento se pre-posiciona fuera del viewport (aún hidden),
    // el caller hace hidden=false, y en el siguiente frame arranca la transición.
    // Usar inline styles + rAF en vez de animation-fill-mode para evitar el bug
    // de Android donde el from-state queda fijo y la animación nunca corre.
    const newEl = document.getElementById(screenId);
    if (newEl) {
        newEl.style.transition = 'none';
        newEl.style.transform = 'translateX(100%)';
        requestAnimationFrame(() => {
            void newEl.getBoundingClientRect();
            newEl.style.transition = 'transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            newEl.style.transform = 'translateX(0)';
            newEl.addEventListener('transitionend', () => {
                newEl.style.transform = '';
                newEl.style.transition = '';
            }, { once: true });
        });
    }
}

// Si ya no hay ninguna pantalla secundaria visible, restaura el catálogo continuo (Menú, la
// pantalla base actual — el home viejo con carruseles cortos quedó retirado) y el topbar.
function _exitScreen() {
    const anyOpen = _SECONDARY_SCREENS.some(id => {
        if (id === 'menuCarouselScreen') return false; // es la pantalla base, no cuenta como "abierta encima"
        const el = document.getElementById(id);
        return el && !el.hidden;
    });
    if (!anyOpen) {
        openMenuCarouselScreen(); // ya deja el topbar oculto y el nav marcado (ver _enterScreen)
        if (_screenHistoryPushed && !_closingByBackBtn) {
            _screenHistoryPushed = false;
            _skipNextPopstate = true;
            history.back();
        } else {
            _screenHistoryPushed = false;
        }
    } else {
        const openId = _SECONDARY_SCREENS.find(id => {
            const el = document.getElementById(id);
            return el && !el.hidden;
        });
        _setNavCurrent(openId || null);
    }
}

// Marca el ítem de la barra de navegación correspondiente a la pantalla activa
function _setNavCurrent(screenId) {
    const navMap = {
        menuCarouselScreen:   'bnavInicio',
        combosScreen:         'bnavCombos',
        promoScreen:          'bnavPromo',
        promoCarouselScreen:  'bnavPromo',
        perfilScreen:         'bnavPerfil',
        ayudaScreen:          'bnavAyuda',
    };
    document.querySelectorAll('.ban-item').forEach(btn => btn.classList.remove('is-current'));
    const btnId = screenId ? navMap[screenId] : 'bnavInicio';
    if (btnId) document.getElementById(btnId)?.classList.add('is-current');
}

function openPromoScreen() {
    const screen = document.getElementById('promoScreen');
    if (!screen) return;

    _enterScreen('promoScreen');
    if (_promoProductsReady) updatePromoModalContent();
    screen.hidden = false;
    screen.scrollTop = 0;
}

function closePromoScreen() {
    const screen = document.getElementById('promoScreen');
    if (screen) screen.hidden = true;
    _exitScreen();
}

function initPromoModal() {
    if (IS_ADMIN_PREVIEW) {
        return;
    }

    setTimeout(function () {
        if (_promoProductsReady) {
            openPromoScreen();
        } else {
            _promoModalPendingOpen = true;
        }
    }, 2000);
}

function openPromoRegistrationPrompt() {
    const existing = document.getElementById('promoRegistrationPrompt');
    if (existing) existing.remove();

    // "Descargar app" solo tiene sentido si el cliente está en la web (navegador); dentro de la
    // app instalada ya la tiene.
    const canOfferDownload = !isRunningAsInstalledApp();

    const modal = document.createElement('div');
    modal.id = 'promoRegistrationPrompt';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass promo-reg-card" role="dialog" aria-modal="true" aria-label="Inicia sesión para promos exclusivas">
            <button type="button" class="support-modal-close" id="promoRegClose" aria-label="Cerrar">&times;</button>
            <p class="support-modal-kicker">Promos exclusivas</p>
            <h3 class="support-modal-title">Esta oferta es solo para miembros</h3>
            <p class="support-modal-text">Para disfrutar de <strong>esta y todas nuestras promos exclusivas</strong> inicia sesión con tu cuenta de ${escapeHtml(_getRestaurantName())}.${canOfferDownload ? ' ¡También puedes descargar la app directo en tu dispositivo!' : ''}</p>
            <div class="promo-reg-actions">
                <button type="button" class="promo-reg-btn promo-reg-btn--register" id="promoRegLogin">
                    <span class="promo-reg-btn-icon">&#10140;</span> Iniciar sesión
                </button>
                <button type="button" class="promo-reg-btn promo-reg-btn--signup" id="promoRegRegister">
                    ¿No tienes usuario? Regístrate
                </button>
                ${canOfferDownload ? `<button type="button" class="promo-reg-btn promo-reg-btn--download" id="promoRegDownload">
                    <span class="promo-reg-btn-icon">&#8659;</span> Descargar app
                </button>` : ''}
                <button type="button" class="promo-reg-btn promo-reg-btn--guest" id="promoRegGuest">
                    Continuar como visitante
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    syncBodyScrollLock();

    modal.addEventListener('click', (e) => { if (e.target === modal) closePromoRegistrationPrompt(); });
    document.getElementById('promoRegClose')?.addEventListener('click', closePromoRegistrationPrompt);
    document.getElementById('promoRegDownload')?.addEventListener('click', () => { handleShortcutInstall(); });
    // Quien ya tiene cuenta pero no inició sesión NO debe verse forzado a registrarse de nuevo:
    // primero "Iniciar sesión"; registrarse queda como segunda opción para quien no tiene usuario.
    document.getElementById('promoRegLogin')?.addEventListener('click', () => {
        closePromoRegistrationPrompt();
        openCustomerAuthModal();
    });
    document.getElementById('promoRegRegister')?.addEventListener('click', () => {
        closePromoRegistrationPrompt();
        openCustomerRegisterModal();
    });
    document.getElementById('promoRegGuest')?.addEventListener('click', closePromoRegistrationPrompt);
    _pushGenericModal(closePromoRegistrationPrompt);
}

function closePromoRegistrationPrompt() {
    const modal = document.getElementById('promoRegistrationPrompt');
    if (modal) { modal.remove(); syncBodyScrollLock(); _popGenericModal(closePromoRegistrationPrompt); }
}

// ── REDENCIÓN EN LOCAL — código temporal + modal ─────────────────────────────

function _generateLocalCode() {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin 0,O,1,I,L
    let c = '';
    for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return c;
}

function _openChannelModal({ couponId, couponTitle, couponMeta, redeemBtn, onDelivery }) {
    const existing = document.getElementById('cuponChannelModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'cuponChannelModal';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass cupon-channel-card" role="dialog" aria-modal="true" aria-label="Cómo quieres usar tu cupón">
            <button type="button" class="support-modal-close" id="cuponChClose" aria-label="Cerrar">&times;</button>
            <p class="support-modal-kicker">🎟️ ${escapeHtml(couponTitle || 'Cupón')}</p>
            <h3 class="support-modal-title">¿Cómo lo usas?</h3>
            <div class="cupon-channel-grid">
                <button type="button" class="cupon-channel-btn cupon-channel-btn--delivery" id="cuponChDelivery">
                    <span class="cupon-channel-btn-icon">🛵</span>
                    Usar online
                </button>
                <button type="button" class="cupon-channel-btn cupon-channel-btn--local" id="cuponChLocal">
                    <span class="cupon-channel-btn-icon">🍽️</span>
                    Usar en local
                </button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    syncBodyScrollLock();

    const close = () => { modal.remove(); _popGenericModal(close); syncBodyScrollLock(); };
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.getElementById('cuponChClose')?.addEventListener('click', close);

    document.getElementById('cuponChDelivery')?.addEventListener('click', () => {
        close();
        const prevKeys = new Set(shoppingCart.map(i => i.itemKey));
        onDelivery();
        if (couponId && redeemBtn) {
            const newKeys = shoppingCart.filter(i => !prevKeys.has(i.itemKey)).map(i => i.itemKey);
            if (newKeys.length) _softLockCoupon(couponId, redeemBtn, newKeys);
        }
    });

    document.getElementById('cuponChLocal')?.addEventListener('click', () => {
        close();
        _generarCodigoLocal(couponId, couponTitle, couponMeta, redeemBtn);
    });
    _pushGenericModal(close);
}

async function _generarCodigoLocal(couponId, couponTitle, couponMeta, redeemBtn) {
    if (!activeCustomerProfile) { openPromoRegistrationPrompt(); return; }

    const rem = _getRedeemRemaining(couponId);
    if (rem > 0) { _showLockedToast(`🔒 Cupón ya redimido · disponible en ${_fmtRedeemTime(rem)}`); return; }
    if (_softLockedCoupons.has(couponId)) { _showLockedToast('🛒 Este cupón ya está en uso'); return; }

    const db = getPublicFirebaseDb();
    const code = _generateLocalCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const docRef = db.collection('codigos_cupon').doc(code);

    try {
        await docRef.set({
            code,
            userId: activeCustomerProfile.id || '',
            userName: activeCustomerProfile.customerName || '',
            userPhone: activeCustomerProfile.customerPhoneDigits || '',
            couponId: couponId || '',
            couponTitle: couponTitle || 'Cupón',
            couponMeta: couponMeta || {},
            expiresAt,
            status: 'pending',
            createdAt: getPublicServerTimestamp()
        });

        if (redeemBtn) {
            _softLockedCoupons.set(couponId, { btn: redeemBtn, itemKeys: [], isLocal: true });
            redeemBtn._origText = redeemBtn._origText ?? redeemBtn.textContent;
            redeemBtn._origStyle = redeemBtn._origStyle ?? (redeemBtn.getAttribute('style') || '');
            redeemBtn.dataset.locked = 'soft';
            redeemBtn.style.cssText = redeemBtn._origStyle + ';background:linear-gradient(135deg,rgba(59,130,246,0.55),rgba(37,99,235,0.55))!important;opacity:0.82;cursor:not-allowed;';
            redeemBtn.textContent = '🍽️ Código generado';
        }

        _showCodigoLocalModal(code, couponTitle, expiresAt, docRef, couponId, redeemBtn);
    } catch (err) {
        console.error('Error generando código local:', err);
        _showLockedToast('Error al generar el código. Intenta de nuevo.');
    }
}

function _showCodigoLocalModal(code, couponTitle, expiresAt, docRef, couponId, redeemBtn) {
    const existing = document.getElementById('cuponCodigoModal');
    if (existing) existing.remove();

    const codeHTML = code.split('').map((c, i) =>
        (i === 3 ? `<span class="cupon-code-sep">·</span>` : '') +
        `<span class="cupon-code-char">${c}</span>`
    ).join('');

    const modal = document.createElement('div');
    modal.id = 'cuponCodigoModal';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass cupon-code-card" role="dialog" aria-modal="true" aria-label="Código de cupón para usar en el local">
            <p class="support-modal-kicker">🍽️ Muéstrale esto al cajero</p>
            <h3 class="support-modal-title">${escapeHtml(couponTitle || 'Cupón')}</h3>
            <div class="cupon-code-display">${codeHTML}</div>
            <p class="cupon-code-timer" id="cuponCodTimer">⏱️ Expira en 10:00</p>
            <button type="button" class="cupon-code-cancel" id="cuponCodCancel">Cancelar código</button>
        </div>`;
    document.body.appendChild(modal);
    syncBodyScrollLock();

    let pollRef = null;
    let unsubSnap = null;
    let redeemed = false;

    const releaseLocalLock = () => {
        if (couponId && _softLockedCoupons.has(couponId)) {
            const lock = _softLockedCoupons.get(couponId);
            if (lock.isLocal) {
                _releaseSoftLockUI(lock.btn);
                _softLockedCoupons.delete(couponId);
            }
        }
    };

    const cleanup = (deleteDoc) => {
        clearInterval(tid);
        clearInterval(pollRef);
        if (unsubSnap) { unsubSnap(); unsubSnap = null; }
        modal.remove();
        // Referencia a closeAndDelete (no cleanup) porque es la que se registra en la pila del
        // botón atrás -- ver push al final de esta función.
        _popGenericModal(closeAndDelete);
        syncBodyScrollLock();
        if (deleteDoc) { try { docRef.delete(); } catch (_) {} }
    };

    const closeAndDelete = () => { cleanup(true); releaseLocalLock(); };

    const onRedeemed = () => {
        if (redeemed) return;
        redeemed = true;
        cleanup(false);
        releaseLocalLock();
        if (couponId) _setRedeemLock(couponId);
        _showCuponRedimidoModal(couponTitle);
    };

    const timerEl = document.getElementById('cuponCodTimer');
    const tid = setInterval(() => {
        const rem = expiresAt.getTime() - Date.now();
        if (rem <= 0) {
            cleanup(true);
            releaseLocalLock();
            _showLockedToast('⏱️ El código expiró. Genera uno nuevo.');
            return;
        }
        const m = Math.floor(rem / 60000);
        const s = Math.floor((rem % 60000) / 1000);
        if (timerEl) {
            timerEl.textContent = `⏱️ Expira en ${m}:${String(s).padStart(2, '0')}`;
            timerEl.className = 'cupon-code-timer' + (m < 2 ? ' urgent' : '');
        }
    }, 1000);

    // Polling cada 3s — principal en móvil (más confiable que WebSocket)
    pollRef = setInterval(async () => {
        try {
            const snap = await docRef.get();
            if (snap.exists && snap.data()?.status === 'used') onRedeemed();
        } catch (_) {}
    }, 3000);

    // onSnapshot como refuerzo en tiempo real cuando la conexión lo permite
    try {
        unsubSnap = docRef.onSnapshot(
            snap => { if (snap.exists && snap.data()?.status === 'used') onRedeemed(); },
            _ => {}
        );
    } catch (_) {}

    document.getElementById('cuponCodCancel')?.addEventListener('click', closeAndDelete);
    _pushGenericModal(closeAndDelete);
}

function _playBellSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 1.6);
    } catch (_) {}
}

function _launchConfetti() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10000';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#ff922b','#c77dff','#f06595'];
    const pieces = Array.from({length: 90}, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 80,
        w: Math.random() * 10 + 6,
        h: Math.random() * 5 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 5,
        vy: Math.random() * 3 + 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.15,
        g: 0.05
    }));
    let frame;
    const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        pieces.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
            p.x += p.vx; p.y += p.vy; p.vy += p.g; p.angle += p.spin;
            if (p.y < canvas.height + 30) alive = true;
        });
        if (alive) { frame = requestAnimationFrame(draw); } else { canvas.remove(); }
    };
    frame = requestAnimationFrame(draw);
    setTimeout(() => { cancelAnimationFrame(frame); canvas.remove(); }, 5000);
}

function _showCuponRedimidoModal(couponTitle) {
    _playBellSound();
    _launchConfetti();
    const modal = document.createElement('div');
    modal.id = 'cuponRedimidoModal';
    modal.className = 'support-modal is-open';
    modal.innerHTML = `
        <div class="support-modal-card liquid-glass cupon-code-card cupon-redimido-card" role="dialog" aria-modal="true" aria-label="Cupón canjeado">
            <div class="cupon-redimido-icon">✅</div>
            <h3 class="support-modal-title cupon-redimido-title">¡Cupón canjeado!</h3>
            <p class="cupon-redimido-sub">${escapeHtml(couponTitle || 'Cupón')} aplicado en tu pedido.</p>
            <button type="button" class="cupon-code-cancel cupon-redimido-close" id="cuponRedClose">Cerrar</button>
        </div>`;
    document.body.appendChild(modal);
    syncBodyScrollLock();
    const close = () => { modal.remove(); _popGenericModal(close); syncBodyScrollLock(); };
    document.getElementById('cuponRedClose')?.addEventListener('click', close);
    setTimeout(close, 7000);
    _pushGenericModal(close);
}

document.addEventListener('click', function(event) {
    const menuModal = document.getElementById('menuModal');
    if (event.target === menuModal) {
        closeMenuModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeMenuModal();
        closePromoScreen();
        closeCustomerAuthModal();
    }
});

// Ventana con datos escritos (registro, comentario de un producto…): tocar fuera de ella o
// pulsar Escape pide confirmación antes de descartar lo que el cliente ya escribió.
(function guardiaCierreVentanas() {
    const sucios = new Set();
    let escConfirmado = false;
    const visible = (el) => {
        if (!el.isConnected || !el.getClientRects().length) return false;
        const cs = getComputedStyle(el);
        return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.01;
    };
    const fondoDe = (node) => {
        for (let el = node; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
            if (getComputedStyle(el).position !== 'fixed') continue;
            const alto = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : Infinity);
            if (el.offsetWidth >= window.innerWidth * 0.95 && el.offsetHeight >= alto * 0.9) return el;
        }
        return null;
    };
    const marcar = (fondo) => {
        // El carrito guarda lo que tiene: cerrarlo no pierde nada, así que no pregunta.
        if (fondo.classList && fondo.classList.contains('cart-drawer')) return;
        if (sucios.has(fondo)) return;
        sucios.add(fondo);
        const obs = new MutationObserver(() => { if (!visible(fondo)) { sucios.delete(fondo); obs.disconnect(); } });
        obs.observe(fondo, { attributes: true, attributeFilter: ['class', 'hidden', 'style', 'aria-hidden'] });
        obs.observe(fondo.parentNode || document.body, { childList: true });
    };
    const alEditar = (e) => {
        if (!e.isTrusted) return;
        const t = e.target;
        if (!(t instanceof HTMLElement) || !t.matches('input, textarea, select') || t.type === 'search') return;
        const fondo = fondoDe(t);
        if (fondo) marcar(fondo);
    };
    document.addEventListener('input', alEditar, true);
    document.addEventListener('change', alEditar, true);
    // Elegir opciones (sabores, variantes, cantidades) sin escribir nada también cuenta como cambio.
    document.addEventListener('click', (e) => {
        if (!e.isTrusted || !(e.target instanceof Element)) return;
        const el = e.target.closest('[class]');
        const clase = el ? String(el.getAttribute('class') || '') : '';
        if (/chip|sabor|opcion|option|variant|pill|stepper|qty|cantidad/i.test(clase) && !/close|cancel|cerrar|secondary|back|volver/i.test(clase)) {
            const f = fondoDe(el); if (f) marcar(f);
        }
    }, true);
    window._ventanaConCambios = () => [...sucios].some(visible);

    const preguntar = () => new Promise((resolve) => {
        const ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:16px;';
        ov.innerHTML = '<div role="alertdialog" aria-modal="true" style="background:#1B120B;color:#fff;border:1.5px solid rgba(255,255,255,.14);border-radius:18px;padding:24px 20px;max-width:340px;width:100%;text-align:center;font-family:inherit">'
            + '<div style="font-size:30px;margin-bottom:8px">✋</div>'
            + '<h3 style="margin:0 0 6px;font-size:18px">¿Cerrar sin guardar?</h3>'
            + '<p style="margin:0 0 16px;font-size:14px;line-height:1.45;opacity:.75">Escribiste información en esta ventana. Si la cierras, se pierde.</p>'
            + '<div style="display:flex;gap:10px"><button type="button" data-r="0" style="flex:1;padding:12px;border-radius:10px;border:1.5px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:14px">Seguir editando</button>'
            + '<button type="button" data-r="1" style="flex:1;padding:12px;border-radius:10px;border:0;background:#e53935;color:#fff;font-size:14px;font-weight:700">Sí, cerrar</button></div></div>';
        ov.addEventListener('click', (e) => {
            const b = e.target.closest('[data-r]');
            if (!b && e.target !== ov) return;
            ov.remove();
            resolve(!!b && b.dataset.r === '1');
        });
        document.body.appendChild(ov);
    });
    window._preguntarCierre = preguntar;

    document.addEventListener('click', (e) => {
        const fondo = e.target;
        if (!sucios.has(fondo)) return;
        if (!visible(fondo)) { sucios.delete(fondo); return; }
        if (fondo.dataset.cierreConfirmado) { delete fondo.dataset.cierreConfirmado; sucios.delete(fondo); return; }
        e.stopImmediatePropagation();
        e.preventDefault();
        preguntar().then((ok) => {
            if (!ok) return;
            fondo.dataset.cierreConfirmado = '1';
            fondo.click();
            setTimeout(() => { delete fondo.dataset.cierreConfirmado; }, 0);
        });
    }, true);

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (escConfirmado) { escConfirmado = false; return; }
        const activo = [...sucios].filter(visible).pop();
        if (!activo) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        preguntar().then((ok) => {
            if (!ok) return;
            escConfirmado = true;
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            setTimeout(() => { escConfirmado = false; }, 0);
        });
    }, true);
})();

// Con productos en el carrito, jalar la pantalla hacia abajo (pull-to-refresh) no debe recargar
// la página: se perdería el pedido que el cliente está armando.
(function bloquearRecargaConCarrito() {
    const estilo = document.createElement('style');
    estilo.textContent = 'html.sin-recarga, html.sin-recarga body { overscroll-behavior-y: none !important; }';
    document.head.appendChild(estilo);
    document.addEventListener('touchstart', () => {
        let hayCarrito = false;
        try { hayCarrito = getCartProductCount() > 0; } catch (_) { /* carrito aún no listo */ }
        document.documentElement.classList.toggle('sin-recarga', hayCarrito);
    }, { capture: true, passive: true });
})();

window.addEventListener('beforeunload', () => {
    if (typeof featuredProductsUnsubscribe === 'function') featuredProductsUnsubscribe();
    if (typeof categoriesUnsubscribe === 'function') categoriesUnsubscribe();
    if (typeof buttonsUnsubscribe === 'function') buttonsUnsubscribe();
    if (typeof brandingUnsubscribe === 'function') brandingUnsubscribe();
    if (typeof recomendadoOverrideUnsubscribe === 'function') recomendadoOverrideUnsubscribe();
    if (typeof promocionesUnsubscribe === 'function') promocionesUnsubscribe();
    if (typeof combosEspecialesListenerUnsubscribe === 'function') combosEspecialesListenerUnsubscribe();
    if (typeof promos2x1Unsubscribe === 'function') promos2x1Unsubscribe();
    if (typeof openingAdUnsubscribe === 'function') openingAdUnsubscribe();
    unsubscribeCustomerProfileStreams();
});

// ── Modal de Variantes Público ────────────────────────────────────────────
function openPublicVariantesModal(productName, categoryName, buttonId, variantes, baseOptions, replaceItemKey = null) {
    const existing = document.getElementById('pubVarModal');
    if (existing) existing.remove();

    let selectedVariante = null;
    let selectedSabores = [];

    function _getSabores(v) {
        if (!v.con_bebida || !v.bebida_ref_id || !v.bebida_pres_id) return [];
        const beb = _latestBebidas.find((b) => b.id === v.bebida_ref_id);
        const pres = beb?.presentaciones?.find((p) => p.id === v.bebida_pres_id);
        return pres?.sabores || [];
    }

    const overlay = document.createElement('div');
    overlay.id = 'pubVarModal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,6,3,0.6);';

    const card = document.createElement('div');
    card.style.cssText = 'background:#f9f3e9;border:0;border-radius:24px;font-family:Poppins,sans-serif;padding:22px 20px 18px;width:100%;max-width:420px;max-height:88vh;overflow-y:auto;box-shadow:0 -10px 40px rgba(0,0,0,0.35);';

    // Header
    card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
            <div>
                <div style="font-family:'Anton','Oswald',sans-serif;font-size:1.6rem;font-weight:400;line-height:1.1;text-transform:uppercase;color:#1B120B;letter-spacing:.3px;">${escapeHtml(productName)}</div>
                <div style="font-size:0.72rem;color:#7a6a5c;margin-top:2px;">${escapeHtml(categoryName)}</div>
            </div>
            <button id="pubVarClose" style="background:#fff;border:none;border-radius:50%;width:40px;height:40px;color:#1B120B;font-size:1.4rem!important;box-shadow:0 4px 12px rgba(27,18,11,.15);cursor:pointer;font-size:1rem;flex-shrink:0;">×</button>
        </div>
        <div style="font-size:0.95rem;font-weight:700;color:#1B120B;margin-bottom:8px;">Selecciona una opción</div>
        <div id="pubVarGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px;"></div>
        <div id="pubVarSaborSection" hidden>
            <div style="font-size:0.95rem;font-weight:700;color:#1B120B;margin-bottom:8px;">Sabor de la bebida</div>
            <div id="pubVarSaborGrid" style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;"></div>
        </div>
        <textarea id="pubVarComment" rows="2" placeholder="Nota (opcional): sin vegetales, salsas aparte..." style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1.5px solid #e8dcc8;background:#fff;color:#1B120B;font-family:'Poppins',sans-serif;font-size:0.83rem;resize:none;margin-bottom:12px;"></textarea>
        <button id="pubVarConfirm" disabled style="width:100%;padding:14px;border-radius:14px;border:none;background:#d9cbb8;color:#fff;font-family:'Poppins',sans-serif;font-size:1rem;font-weight:700;letter-spacing:.5px;cursor:not-allowed;transition:all .2s;">SELECCIONA UNA OPCIÓN</button>`;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const closeVarModal = () => { overlay.remove(); _popGenericModal(closeVarModal); };

    const grid = card.querySelector('#pubVarGrid');
    const saborSection = card.querySelector('#pubVarSaborSection');
    const saborGrid = card.querySelector('#pubVarSaborGrid');
    const confirmBtn = card.querySelector('#pubVarConfirm');

    function refreshConfirm() {
        if (!selectedVariante) return;
        const sabores = _getSabores(selectedVariante);
        const filled = selectedSabores.filter(Boolean).length;
        const total = selectedSabores.length;
        const ready = !sabores.length || filled === total;
        confirmBtn.disabled = !ready;
        confirmBtn.style.background = ready ? '#1B120B' : '#d9cbb8';
        confirmBtn.style.color = ready ? '#fff' : '#fff';
        confirmBtn.style.cursor = ready ? 'pointer' : 'not-allowed';
        confirmBtn.textContent = ready
            ? `AGREGAR — $${Number(selectedVariante.precio || 0).toLocaleString('es-CO')}`
            : (total > 1 ? `SELECCIONA SABORES (${filled}/${total})` : 'SELECCIONA EL SABOR');
    }

    function renderSabores(v) {
        const sabores = _getSabores(v);
        saborSection.hidden = !sabores.length;
        saborGrid.innerHTML = '';
        if (!sabores.length) return;
        const cant = Math.max(1, Number(v.cantidad_bebidas) || 1);
        selectedSabores = new Array(cant).fill(null);
        for (let i = 0; i < cant; i++) {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;gap:7px;';
            if (cant > 1) {
                const lbl = document.createElement('span');
                lbl.style.cssText = 'font-size:0.68rem;color:#7a6a5c;min-width:20px;text-align:right;flex-shrink:0;';
                lbl.textContent = `${i + 1}.`;
                row.appendChild(lbl);
            }
            const chips = document.createElement('div');
            chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;flex:1;';
            const slotIdx = i;
            const slotBtns = [];
            sabores.forEach((s) => {
                const sb = document.createElement('button');
                sb.type = 'button';
                sb.style.cssText = 'padding:7px 12px;border-radius:20px;border:1.5px solid #e8dcc8;background:#fff;color:#1B120B;cursor:pointer;font-size:0.8rem;transition:all .15s;white-space:nowrap;';
                sb.textContent = s;
                sb.addEventListener('click', () => {
                    selectedSabores[slotIdx] = s;
                    slotBtns.forEach((b) => { b.style.background = '#fff'; b.style.borderColor = '#e8dcc8'; b.style.color = '#1B120B'; });
                    sb.style.background = '#fff4ea';
                    sb.style.borderColor = '#FE6B00';
                    sb.style.color = '#1B120B';
                    refreshConfirm();
                });
                slotBtns.push(sb);
                chips.appendChild(sb);
            });
            row.appendChild(chips);
            saborGrid.appendChild(row);
        }
    }

    // Botones de variantes
    const varBtns = [];
    variantes.forEach((v) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.cssText = 'padding:13px 10px;border-radius:14px;border:1.5px solid #e8dcc8;background:#fff;color:#1B120B;cursor:pointer;text-align:center;line-height:1.4;transition:all .15s;';
        const bebLine = v.con_bebida && v.bebida_nombre
            ? `<span style="display:block;font-size:0.7rem;color:#7a6a5c;margin-top:3px;">🥤 ${escapeHtml(v.bebida_nombre)}${v.cantidad_bebidas > 1 ? ` ×${v.cantidad_bebidas}` : ''}</span>`
            : '';
        btn.innerHTML = `<strong style="display:block;font-family:'Poppins',sans-serif;font-weight:600;font-size:0.95rem;color:#1B120B;">${escapeHtml(v.nombre || 'Opción')}</strong><span style="color:#c95300;font-weight:700;font-size:0.95rem;">$${Number(v.precio || 0).toLocaleString('es-CO')}</span>${bebLine}`;
        btn.addEventListener('click', () => {
            selectedVariante = v;
            selectedSabores = [];
            varBtns.forEach((b) => { b.style.background = '#fff'; b.style.borderColor = '#e8dcc8'; });
            btn.style.background = '#fff4ea';
            btn.style.borderColor = '#FE6B00';
            renderSabores(v);
            refreshConfirm();
        });
        varBtns.push(btn);
        grid.appendChild(btn);
    });

    confirmBtn.addEventListener('click', () => {
        if (!selectedVariante || confirmBtn.disabled) return;
        const comment = card.querySelector('#pubVarComment').value.trim();
        const saboresLabel = selectedSabores.filter(Boolean).join(', ');
        const cant = Number(selectedVariante.cantidad_bebidas) || 0;
        const bebInfo = selectedVariante.con_bebida && selectedVariante.bebida_nombre
            ? ` + ${selectedVariante.bebida_nombre}${saboresLabel ? ` (${saboresLabel})` : ''}${cant > 1 ? ` ×${cant}` : ''}`
            : '';
        const fullComment = `${selectedVariante.nombre}${bebInfo}${comment ? ` | ${comment}` : ''}`;
        closeVarModal();
        if (replaceItemKey) {
            shoppingCart = shoppingCart.filter((e) => e.itemKey !== replaceItemKey && e.parentKey !== replaceItemKey);
        }
        addItemToCart(productName, categoryName,
            { ...baseOptions, upgradeHandled: true, staticPrice: Number(selectedVariante.precio || 0), comment: fullComment },
            buttonId
        );
    });

    card.querySelector('#pubVarClose').addEventListener('click', closeVarModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeVarModal(); });
    _pushGenericModal(closeVarModal);
}

function openPublicBebidaModal(productName, categoryName, buttonId, bebidaConfig, baseOptions, replaceItemKey = null) {
    document.getElementById('pubBebModal')?.remove();
    const beb = _latestBebidas.find((b) => b.id === bebidaConfig.bebida_ref_id);
    const pres = beb?.presentaciones?.find((p) => p.id === bebidaConfig.bebida_pres_id);
    const saboresDisp = pres?.sabores || [];
    const cant = Math.max(1, Number(bebidaConfig.cantidad) || 1);

    if (!saboresDisp.length) {
        const opts = Object.assign({}, baseOptions || {}, { upgradeHandled: true, comment: bebidaConfig.bebida_nombre ? `🥤 ${bebidaConfig.bebida_nombre}` : '' });
        if (replaceItemKey) shoppingCart = shoppingCart.filter((i) => i.itemKey !== replaceItemKey);
        addItemToCart(productName, categoryName, opts, buttonId);
        return;
    }

    let selectedSabores = new Array(cant).fill(null);

    const overlay = document.createElement('div');
    overlay.id = 'pubBebModal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;background:rgba(10,6,3,0.6);padding:16px;';

    const card = document.createElement('div');
    card.style.cssText = 'background:#f9f3e9;border:0;border-radius:24px;font-family:Poppins,sans-serif;padding:20px 16px 16px;width:100%;max-width:360px;display:flex;flex-direction:column;gap:14px;';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;';
    header.innerHTML = `<div><div style="font-family:'Anton','Oswald',sans-serif;font-size:1.6rem;line-height:1.1;text-transform:uppercase;color:#1B120B;">${escapeHtml(productName)}</div>
        <div style="font-size:0.78rem;color:#7a6a5c;margin-top:2px;">🥤 ${escapeHtml(bebidaConfig.bebida_nombre || 'Bebida incluida')}</div></div>
        <button id="pubBebClose" style="background:#fff;border:none;border-radius:50%;width:40px;height:40px;color:#1B120B;font-size:1.4rem;cursor:pointer;line-height:1;padding:0;flex-shrink:0;box-shadow:0 4px 12px rgba(27,18,11,.15);">×</button>`;

    const saborLabel = document.createElement('div');
    saborLabel.style.cssText = 'font-size:0.95rem;font-weight:700;color:#1B120B;';
    saborLabel.textContent = cant > 1 ? `Elige ${cant} sabores` : 'Sabor de la bebida';

    const saborGrid = document.createElement('div');
    saborGrid.style.cssText = 'display:flex;flex-direction:column;gap:7px;';

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.style.cssText = 'width:100%;padding:13px;border-radius:12px;border:none;background:#1B120B;color:#fff;font-family:Poppins,sans-serif;font-weight:700;font-size:0.95rem;cursor:pointer;transition:opacity .15s;';
    confirmBtn.disabled = true;
    confirmBtn.style.opacity = '0.45';
    confirmBtn.textContent = cant > 1 ? `Selecciona sabores (0/${cant})` : 'Selecciona el sabor';

    function refreshConfirm() {
        const filled = selectedSabores.filter((s) => s !== null).length;
        const ready = filled === cant;
        confirmBtn.disabled = !ready;
        confirmBtn.style.opacity = ready ? '1' : '0.45';
        confirmBtn.textContent = ready ? 'Confirmar' : (cant > 1 ? `Selecciona sabores (${filled}/${cant})` : 'Selecciona el sabor');
    }

    for (let i = 0; i < cant; i++) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:7px;';
        if (cant > 1) {
            const lbl = document.createElement('span');
            lbl.style.cssText = 'font-size:0.68rem;color:#7a6a5c;min-width:18px;text-align:right;flex-shrink:0;';
            lbl.textContent = `${i + 1}.`;
            row.appendChild(lbl);
        }
        const chips = document.createElement('div');
        chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;flex:1;';
        const slotIdx = i;
        const slotBtns = [];
        saboresDisp.forEach((s) => {
            const sb = document.createElement('button');
            sb.type = 'button';
            sb.style.cssText = 'padding:6px 10px;border-radius:8px;border:1.5px solid #e8dcc8;background:#fff;color:#1B120B;cursor:pointer;font-size:0.8rem;transition:background .15s;white-space:nowrap;';
            sb.textContent = s;
            sb.addEventListener('click', () => {
                selectedSabores[slotIdx] = s;
                slotBtns.forEach((b) => { b.style.background = '#fff'; b.style.borderColor = '#e8dcc8'; });
                sb.style.background = '#fff4ea';
                sb.style.borderColor = '#FE6B00';
                refreshConfirm();
            });
            slotBtns.push(sb);
            chips.appendChild(sb);
        });
        row.appendChild(chips);
        saborGrid.appendChild(row);
    }

    const closeBebModal = () => { overlay.remove(); _popGenericModal(closeBebModal); };

    confirmBtn.addEventListener('click', () => {
        const saborNote = selectedSabores.filter(Boolean).join(', ');
        const comment = `🥤 ${bebidaConfig.bebida_nombre}${saborNote ? ' — ' + saborNote : ''}`;
        const opts = Object.assign({}, baseOptions || {}, { upgradeHandled: true, comment });
        closeBebModal();
        if (replaceItemKey) shoppingCart = shoppingCart.filter((i) => i.itemKey !== replaceItemKey);
        addItemToCart(productName, categoryName, opts, buttonId);
    });

    card.appendChild(header);
    card.appendChild(saborLabel);
    card.appendChild(saborGrid);
    card.appendChild(confirmBtn);
    overlay.appendChild(card);
    card.querySelector('#pubBebClose').addEventListener('click', closeBebModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBebModal(); });
    document.body.appendChild(overlay);
    _pushGenericModal(closeBebModal);
}

// ── Public Upgrade Sheet ──────────────────────────────────────────────────
function openPublicUpgradeSheet() {
    const overlay = document.getElementById('publicUpgradeOverlay');
    if (!overlay || !_publicUpgradePending) return;
    overlay.hidden = false;
    overlay.style.display = 'flex';
    _pushModalState();
    const nameEl = document.getElementById('publicUpgradeProductName');
    if (nameEl) nameEl.textContent = _publicUpgradePending.productName;
    const commentEl = document.getElementById('publicUpgradeComment');
    if (commentEl) commentEl.value = String(_publicUpgradePending.orderOptions?.comment || '').trim();
    const addBtn = document.getElementById('publicUpgradeAddBtn');
    if (addBtn) {
        addBtn.onclick = () => {
            if (!_publicUpgradePending) return;
            const { productName, categoryName, orderOptions, buttonId, extras } = _publicUpgradePending;
            const comment = String(document.getElementById('publicUpgradeComment')?.value || '').trim();
            const safeCategory = String(categoryName || '').trim() || 'NUESTROS PRODUCTOS';
            const mainOpts = normalizeOrderOptions({ ...orderOptions, comment });
            const mainKey = getCartItemKey(productName, safeCategory, mainOpts);
            addItemToCart(productName, categoryName, { ...orderOptions, upgradeHandled: true, comment }, buttonId);
            (extras || []).forEach((e) => {
                addItemToCart(e.name, 'ADICIONALES', { type: 'solo', upgradeHandled: true, staticPrice: e.price }, null, 1, mainKey);
            });
            closePublicUpgradeSheet();
        };
    }
    renderPublicUpgradeStep1();
    _pubUpgUpdateAddBtn();
}

function closePublicUpgradeSheet() {
    const overlay = document.getElementById('publicUpgradeOverlay');
    if (overlay) { overlay.hidden = true; overlay.style.display = 'none'; }
    _publicUpgradePending = null;
    if (!_closingByBackBtn) _popModalState();
}

function _pubUpgBody() { return document.getElementById('publicUpgradeBody'); }
function _pubUpgTitle() { return document.getElementById('publicUpgradeTitle'); }

function _pubUpgUpdateAddBtn() {
    const btn = document.getElementById('publicUpgradeAddBtn');
    if (!btn) return;
    const hasExtras = (_publicUpgradePending?.extras || []).length > 0;
    btn.textContent = hasExtras ? 'AGREGAR AL PEDIDO' : 'AGREGAR SOLO';
}

function _pubUpgRenderExtrasList() {
    const extras = _publicUpgradePending?.extras || [];
    if (!extras.length) return '';
    return `<div class="pub-extras-list">
        ${extras.map((e, i) => `
        <div class="pub-extra-row">
            <span class="pub-extra-name">${escapeHtml(e.name)}</span>
            <span class="pub-extra-price">+$${Number(e.price || 0).toLocaleString('es-CO')}</span>
            <button type="button" class="pub-extra-del" data-idx="${i}">✕</button>
        </div>`).join('')}
    </div>`;
}

function _pubUpgBindExtrasDel(onUpdate) {
    _pubUpgBody()?.querySelectorAll('.pub-extra-del').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.idx);
            if (_publicUpgradePending) _publicUpgradePending.extras.splice(idx, 1);
            onUpdate();
        });
    });
}

// Aviso del 2×1: el descuento es solo de la hamburguesa; papas, bebida y adicionales se pagan completos.
function _pubUpg2x1Aviso() {
    return _publicUpgradePending?.orderOptions?.promo2x1 === true
        ? '<div class="pub-upgrade-2x1-aviso">🏷 <strong>El 2×1 es solo de la hamburguesa.</strong> Papas, bebida y adicionales se pagan completos.</div>'
        : '';
}

function renderPublicUpgradeStep1() {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = '¿Quieres acompañarlo?';

    const catData = _getPublicCategoryData(_publicUpgradePending.categoryName);
    const hayAcomp  = (catData ? catData.acompanantes_menu !== false : false) && _latestAcompanantes.some((a) => a.estado === 'active' && a.activo_menu);
    const hayBebida = (catData ? catData.bebidas_menu      !== false : false) && _latestBebidas.some((b) => b.estado === 'active' && b.mostrar_acompanante);
    const hayCombos = (catData ? catData.combos_menu       !== false : false) && _latestCombosPacks.some((c) => c.estado === 'active' && c.activo_menu);

    body.innerHTML = `
        ${_pubUpg2x1Aviso()}
        <div class="pub-home-btns">
            ${hayCombos ? `<button type="button" class="pub-cat-btn" id="pubBtnCombo"><span class="pub-cat-btn-label">🍔 Combo</span><span class="pub-cat-btn-hint">Con papas y bebida</span></button>` : ''}
            ${hayAcomp  ? `<button type="button" class="pub-cat-btn" id="pubBtnAcomp"><span class="pub-cat-btn-label">🥗 Adicional</span><span class="pub-cat-btn-hint">Ej: pollo, tocineta, queso</span></button>` : ''}
            ${hayBebida ? `<button type="button" class="pub-cat-btn" id="pubBtnBebida"><span class="pub-cat-btn-label">🥤 Bebida</span><span class="pub-cat-btn-hint">Solo una bebida aparte</span></button>` : ''}
        </div>
        ${_pubUpgRenderExtrasList()}`;

    body.querySelector('#pubBtnCombo')?.addEventListener('click', _renderPublicUpgradeCombos);
    body.querySelector('#pubBtnAcomp')?.addEventListener('click', _renderPublicUpgradeAdicionales);
    body.querySelector('#pubBtnBebida')?.addEventListener('click', _renderPublicUpgradeBebidas);
    _pubUpgBindExtrasDel(renderPublicUpgradeStep1);
    _pubUpgUpdateAddBtn();
}

function _renderPublicUpgradeCombos() {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = 'Elige un combo';
    const items = _latestCombosPacks.filter((c) => c.estado === 'active' && c.activo_menu);

    body.innerHTML = `
        <div class="pub-upgrade-opts">
            ${items.map((c) => {
                const saboresLabel = c.bebida_sabores.length ? ` · ${c.bebida_sabores.join(' / ')}` : '';
                const meta = [c.papas ? `🍟 ${c.papas}` : '', c.bebida_nombre ? `🥤 ${c.bebida_nombre}${saboresLabel}` : ''].filter(Boolean).join(' · ');
                return `
                <button type="button" class="pub-upgrade-opt pub-upgrade-opt--combo" data-combo-id="${c.id}">
                    <span class="pub-upgrade-opt-left">
                        <span class="pub-upgrade-opt-name">${escapeHtml(c.nombre)}</span>
                        ${meta ? `<span class="pub-upgrade-opt-meta">${escapeHtml(meta)}</span>` : ''}
                    </span>
                    <span class="pub-upgrade-opt-price">+$${Number(c.valor || 0).toLocaleString('es-CO')}</span>
                </button>`;
            }).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;

    body.querySelectorAll('[data-combo-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const c = items.find((x) => x.id === btn.dataset.comboId);
            if (!c || !_publicUpgradePending) return;
            const sabores = Array.isArray(c.bebida_sabores) ? c.bebida_sabores.filter(Boolean) : [];
            if (_publicUpgradePending.orderOptions?.promo2x1 === true) {
                _renderPublicUpgradeCombo2x1Scope(c, sabores);
            } else if (sabores.length > 0) {
                _renderPublicUpgradeComboSabor(c, sabores);
            } else {
                _publicUpgradePending.extras.push({ id: 'combo_' + c.id, name: `Combo: ${c.nombre}`, price: c.valor });
                renderPublicUpgradeStep1();
            }
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', renderPublicUpgradeStep1);
}

// Promo 2×1 = 2 hamburguesas en una sola línea: si el cliente elige un combo (papas + bebida), hay que
// saber si lo quiere en las dos o solo en una. Sin esta pregunta el combo se sumaba una sola vez y quedaba ambiguo.
function _renderPublicUpgradeCombo2x1Scope(combo, sabores) {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = 'Tu 2×1 trae 2 hamburguesas';
    const v = Number(combo.valor || 0);
    body.innerHTML = `
        ${_pubUpg2x1Aviso()}
        <p class="pub-upgrade-2x1-q">¿Quieres el combo (papas y bebida) en las <strong>dos hamburguesas</strong> o solo en <strong>una</strong>?</p>
        <div class="pub-upgrade-opts">
            <button type="button" class="pub-upgrade-opt pub-upgrade-opt--combo" data-veces="2">
                <span class="pub-upgrade-opt-left"><span class="pub-upgrade-opt-name">Combo en las dos</span><span class="pub-upgrade-opt-meta">${escapeHtml(combo.nombre)} ×2</span></span>
                <span class="pub-upgrade-opt-price">+$${(v * 2).toLocaleString('es-CO')}</span>
            </button>
            <button type="button" class="pub-upgrade-opt pub-upgrade-opt--combo" data-veces="1">
                <span class="pub-upgrade-opt-left"><span class="pub-upgrade-opt-name">Combo solo en una</span><span class="pub-upgrade-opt-meta">La otra va sola</span></span>
                <span class="pub-upgrade-opt-price">+$${v.toLocaleString('es-CO')}</span>
            </button>
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;
    body.querySelectorAll('[data-veces]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!_publicUpgradePending) return;
            const n = Number(btn.dataset.veces) === 2 ? 2 : 1;
            if (sabores.length > 0) {
                _renderPublicUpgradeComboSabor(combo, sabores, n, n);
            } else {
                for (let i = 0; i < n; i += 1) _publicUpgradePending.extras.push({ id: 'combo_' + combo.id, name: `Combo: ${combo.nombre}`, price: combo.valor });
                renderPublicUpgradeStep1();
            }
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', _renderPublicUpgradeCombos);
}

function _renderPublicUpgradeComboSabor(combo, sabores, restantes = 1, total = 1) {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = total > 1 ? `Sabor de la bebida · combo ${total - restantes + 1} de ${total}` : 'Elige el sabor de la bebida';

    body.innerHTML = `
        <div class="pub-upgrade-opts">
            ${sabores.map((s) => `
            <button type="button" class="pub-upgrade-opt pub-upgrade-opt--combo" data-sabor="${escapeHtml(s)}">
                <span class="pub-upgrade-opt-name">${escapeHtml(s)}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;

    body.querySelectorAll('[data-sabor]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!_publicUpgradePending) return;
            const nombre = `Combo: ${combo.nombre} (${btn.dataset.sabor})`;
            _publicUpgradePending.extras.push({ id: `combo_${combo.id}_${btn.dataset.sabor}`, name: nombre, price: combo.valor });
            if (restantes > 1) _renderPublicUpgradeComboSabor(combo, sabores, restantes - 1, total);
            else renderPublicUpgradeStep1();
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', _renderPublicUpgradeCombos);
}

function _renderPublicUpgradeAdicionales() {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = 'Elige un adicional';
    const items = _latestAcompanantes.filter((a) => a.estado === 'active' && a.activo_menu);
    body.innerHTML = `
        <div class="pub-upgrade-opts">
            ${items.map((a) => `
            <button type="button" class="pub-upgrade-opt" data-acomp-id="${a.id}">
                <span class="pub-upgrade-opt-name">${escapeHtml(a.nombre)}${a.cantidad ? ` (${escapeHtml(String(a.cantidad))})` : ''}</span>
                <span class="pub-upgrade-opt-price">+$${Number(a.precio || 0).toLocaleString('es-CO')}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;
    body.querySelectorAll('[data-acomp-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const a = items.find((x) => x.id === btn.dataset.acompId);
            if (a && _publicUpgradePending) {
                _publicUpgradePending.extras.push({ id: a.id, name: a.nombre, price: a.precio });
            }
            renderPublicUpgradeStep1();
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', renderPublicUpgradeStep1);
}

function _renderPublicUpgradeBebidas() {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body || !_publicUpgradePending) return;
    if (titleEl) titleEl.textContent = 'Elige una bebida';
    const items = _latestBebidas.filter((b) => b.estado === 'active' && b.mostrar_acompanante);
    body.innerHTML = `
        <div class="pub-upgrade-opts">
            ${items.map((b) => `
            <button type="button" class="pub-upgrade-opt" data-beb-id="${b.id}">
                <span class="pub-upgrade-opt-name">${escapeHtml(b.marca)}</span>
                <span class="pub-upgrade-opt-price">${b.presentaciones.length === 1 ? `+$${b.presentaciones[0].precio.toLocaleString('es-CO')}` : 'Ver opciones'}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;
    body.querySelectorAll('[data-beb-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const b = items.find((x) => x.id === btn.dataset.bebId);
            if (!b) return;
            if (b.presentaciones.length === 1 && !b.presentaciones[0].sabores.length) {
                const p = b.presentaciones[0];
                if (_publicUpgradePending) _publicUpgradePending.extras.push({ id: b.id + '_' + p.id, name: `${b.marca} ${p.nombre}`, price: p.precio });
                renderPublicUpgradeStep1();
            } else {
                _renderPublicUpgradeBebidaPresentaciones(b);
            }
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', renderPublicUpgradeStep1);
}

function _renderPublicUpgradeBebidaPresentaciones(bebida) {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body) return;
    if (titleEl) titleEl.textContent = `${bebida.marca} — presentación`;
    body.innerHTML = `
        <div class="pub-upgrade-opts">
            ${bebida.presentaciones.map((p) => `
            <button type="button" class="pub-upgrade-opt" data-pres-id="${p.id}">
                <span class="pub-upgrade-opt-name">${escapeHtml(p.nombre)}</span>
                <span class="pub-upgrade-opt-price">+$${Number(p.precio || 0).toLocaleString('es-CO')}</span>
            </button>`).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;
    bebida.presentaciones.forEach((p) => {
        body.querySelector(`[data-pres-id="${p.id}"]`)?.addEventListener('click', () => {
            if (p.sabores.length > 0) {
                _renderPublicUpgradeBebidaSabores(bebida, p);
            } else {
                if (_publicUpgradePending) _publicUpgradePending.extras.push({ id: bebida.id + '_' + p.id, name: `${bebida.marca} ${p.nombre}`, price: p.precio });
                renderPublicUpgradeStep1();
            }
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', _renderPublicUpgradeBebidas);
}

function _renderPublicUpgradeBebidaSabores(bebida, presentacion) {
    const body = _pubUpgBody(); const titleEl = _pubUpgTitle();
    if (!body) return;
    if (titleEl) titleEl.textContent = `${presentacion.nombre} — sabor`;
    body.innerHTML = `
        <div class="pub-flavors-grid">
            ${presentacion.sabores.map((s) => `
            <button type="button" class="pub-flavor-btn" data-sabor="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
        </div>
        <button type="button" class="pub-upgrade-back" id="pubUpgradeBack">← Volver</button>`;
    body.querySelectorAll('.pub-flavor-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const s = btn.dataset.sabor;
            if (_publicUpgradePending) _publicUpgradePending.extras.push({ id: `${bebida.id}_${presentacion.id}_${s}`, name: `${bebida.marca} ${presentacion.nombre} (${s})`, price: presentacion.precio });
            renderPublicUpgradeStep1();
        });
    });
    body.querySelector('#pubUpgradeBack')?.addEventListener('click', () => _renderPublicUpgradeBebidaPresentaciones(bebida));
}

function showTempClosureBanner() {
    if (!TEMP_CLOSURE_ACTIVE || document.getElementById('temp-closure-banner')) return;

    const style = document.createElement('style');
    style.textContent = `
        #temp-closure-banner {
            position: fixed;
            top: 0; left: 0; right: 0;
            z-index: 99998;
            background: linear-gradient(135deg, #7a1a1a 0%, #b02020 100%);
            color: #fff7f0;
            padding: 13px 20px 11px;
            text-align: center;
            font-family: 'Oswald', 'Roboto', sans-serif;
            letter-spacing: 0.03em;
            line-height: 1.45;
            box-shadow: 0 3px 16px rgba(80,0,0,0.35);
        }
        #temp-closure-banner .tcb-title {
            display: block;
            font-size: 1.05rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
        }
        #temp-closure-banner .tcb-sub {
            display: block;
            font-family: 'Roboto', sans-serif;
            font-size: 0.88rem;
            opacity: 0.88;
            margin-top: 2px;
        }
    `;
    document.head.appendChild(style);

    const banner = document.createElement('div');
    banner.id = 'temp-closure-banner';
    banner.setAttribute('role', 'alert');
    banner.innerHTML = `
        <span class="tcb-title">Cerrado momentáneamente</span>
        <span class="tcb-sub">Adecuaciones en el local &mdash; ¡Pronto volvemos con todo!</span>
    `;
    document.body.insertBefore(banner, document.body.firstChild);

    window.requestAnimationFrame(() => {
        const h = banner.offsetHeight;
        if (h > 0) document.body.style.paddingTop = h + 'px';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('has-auth-nav');
    setActiveCustomerProfile(loadStoredCustomerProfile());
    pendingGoogleIdentity = loadStoredPendingGoogleIdentity();

    // Sesiones guardadas en localStorage de antes de este cambio (o cuyo Custom Token ya no es
    // valido) no tienen una sesion real de Firebase Auth detras — cualquier accion que dependa
    // de request.auth.uid (editar perfil, agregar direccion, vincular/desvincular Google) fallaria
    // en silencio con el perfil "fantasma" cacheado. Se revisa una sola vez el estado real de
    // Firebase Auth al arrancar; si no coincide, se cierra la sesion cacheada para que el cliente
    // vuelva a entrar con su PIN (sus datos siguen intactos en Firestore, es solo un re-login).
    try {
        const auth = getPublicFirebaseAuth();
        if (auth && activeCustomerProfile?.customerPhoneDigits) {
            const expectedUid = `phone_${activeCustomerProfile.customerPhoneDigits}`;
            const unsubscribe = auth.onAuthStateChanged((user) => {
                unsubscribe();
                if (!user || user.uid !== expectedUid) {
                    clearActiveCustomerProfile();
                }
            });
        }
    } catch (_) {}

    // Registrar visita al menú para métricas de tráfico
    try {
        const _vdb = getPublicFirebaseDb();
        if (typeof trackVisita === 'function') trackVisita(_vdb);
        window.__roalCid = () => activeCustomerProfile?.id || ''; // el admin ve quién es (solo si tiene cuenta)
        if (typeof startPresencia === 'function') startPresencia(_vdb);
    } catch(e) {}


    // Garantía: cualquier ruta que cierre el splash también abre el catálogo continuo.
    // El failsafe de 4s en el inline script re-lee window.__roalHideSplash, que ya es
    // este wrapper, así que también abre openMenuCarouselScreen() en ese caso.
    const _origHideSplash = window.__roalHideSplash;
    window.__roalHideSplash = function () {
        const splashEl = document.getElementById('splashScreen');
        const splashIsVisible = Boolean(splashEl && !splashEl.dataset.hidden);
        if (_origHideSplash) _origHideSplash();
        // La app ahora abre directo en el catalogo continuo (pestaña Menú) en vez de Inicio.
        if (splashIsVisible) openMenuCarouselScreen();
        maybeShowOpeningAd();
    };

    // Auto-dismiss del splash: el menú se muestra directamente sin requerir interacción.
    // 1 500 ms de animación de marca antes de entrar al menú. Quien vuelve y ya tiene menú
    // guardado entra de una, sin espera ni desvanecido.
    const vuelveConMenu = !!_leerMenuGuardado();
    setTimeout(() => {
        window.__roalHideSplash?.();
        if (vuelveConMenu) document.getElementById('splashScreen')?.remove();
    }, vuelveConMenu ? 0 : 1500);
    document.getElementById('customerSessionButton')?.addEventListener('click', openCustomerAuthModal);
    // El banner ofrecía solo "Registrarme": quien ya tiene cuenta y no inició sesión quedaba forzado a
    // registrarse de nuevo. Ahora abre "Mi cuenta" (iniciar sesión primero, con opción de registrarse).
    document.getElementById('guestRegisterBannerBtn')?.addEventListener('click', () => openCustomerAuthModal());
    initLoyaltyPointsBanner();

    // Barra de navegación superior — acciones (reemplaza la barra inferior retirada)
    document.getElementById('topProfileBtn')?.addEventListener('click', () => openCustomerAuthModal());
    document.getElementById('topCartBtn')?.addEventListener('click', () => openCartDrawer());

    // Buscador en vivo de la barra superior: al tocarlo se convierte en un input real;
    // al escribir (>=2 chars) filtra el catálogo continuo EN EL LUGAR mostrando todas
    // las coincidencias (ver renderMenuCarousels / _catalogSearch*).
    (function setupTopSearchBar() {
        const display = document.getElementById('topSearchDisplay');
        const input = document.getElementById('topSearchInput');
        const closeBtn = document.getElementById('topSearchClose');
        if (!display || !input || !closeBtn) return;

        const activate = () => {
            display.hidden = true;
            input.hidden = false;
            closeBtn.hidden = false;
            input.focus();
        };

        display.addEventListener('click', activate);
        // El ✕ limpia la búsqueda y vuelve al catálogo completo (colapsa el input,
        // re-pinta, sube al tope) — ver _clearCatalogSearch.
        closeBtn.addEventListener('click', _clearCatalogSearch);

        let _topSearchTimer = null;
        input.addEventListener('input', (e) => {
            clearTimeout(_topSearchTimer);
            const query = e.target.value;
            _topSearchTimer = setTimeout(() => {
                _catalogSearchQuery = query;
                const screen = document.getElementById('menuCarouselScreen');
                if (screen && screen.hidden) screen.hidden = false; // defensivo: el input solo se ve en el catálogo
                renderMenuCarousels();                 // filtra, o re-pinta completo si <2 chars
                if (!_catalogSearchActive()) observeCatalogSections(); // re-activar highlight de chips al volver a todo
                if (screen) screen.scrollTop = 0;
            }, 180);
        });
    })();

    // Panel de secciones (☰): Combos, Cupones, Ayuda
    document.getElementById('sectionsDrawerToggle')?.addEventListener('click', () => openSectionsDrawer());
    document.getElementById('sectionsDrawerClose')?.addEventListener('click', () => closeSectionsDrawer());
    document.getElementById('sectionsDrawerOverlay')?.addEventListener('click', () => closeSectionsDrawer());
    document.getElementById('drawerCombosBtn')?.addEventListener('click', () => { closeSectionsDrawer(); openCombosScreen(); });
    document.getElementById('drawerPromoBtn')?.addEventListener('click', () => { closeSectionsDrawer(); openPromoCarouselScreen(); });
    document.getElementById('drawerAyudaBtn')?.addEventListener('click', () => { closeSectionsDrawer(); openAyudaScreen(); });

    document.getElementById('combosCloseBtn')?.addEventListener('click', () => {
        const screen = document.getElementById('combosScreen');
        if (screen) screen.hidden = true;
        _exitScreen();
    });
    document.getElementById('promoCarouselCloseBtn')?.addEventListener('click', () => {
        const screen = document.getElementById('promoCarouselScreen');
        if (screen) screen.hidden = true;
        _exitScreen();
    });
    document.getElementById('promoCloseBtn')?.addEventListener('click', () => closePromoScreen());
    document.getElementById('perfilCloseBtn')?.addEventListener('click', () => closeCustomerAuthModal());
    document.getElementById('ayudaCloseBtn')?.addEventListener('click', () => closeAyudaScreen());
    document.getElementById('openingAdCloseBtn')?.addEventListener('click', () => closeOpeningAd());
    document.getElementById('openingAdCtaBtn')?.addEventListener('click', () => {
        closeOpeningAd();
        if (_openingAdConfig && _openingAdConfig.cta_accion === 'menu') return;
        openPromoCarouselScreen();
    });

    // Botón enviar de la pantalla Ayuda
    document.getElementById('ayudaWaSendBtn')?.addEventListener('click', function () {
        const textarea = document.getElementById('ayudaWaTextarea');
        const feedback = document.getElementById('ayudaWaFeedback');
        const msg = (textarea?.value || '').trim();
        if (!msg) { textarea?.focus(); if (textarea) textarea.style.borderColor = 'rgba(255,96,0,0.75)'; return; }
        if (textarea) textarea.style.borderColor = '';
        const waText = msg + `\n\n_(Enviado desde el menú digital de ${_getRestaurantName()})_`;
        window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, waText), '_blank', 'noopener,noreferrer');
        this.disabled = true; this.style.opacity = '0.6';
        if (feedback) { feedback.textContent = '¡Mensaje enviado! Será atendido a la brevedad posible.'; feedback.hidden = false; }
        setTimeout(() => closeAyudaScreen(), 3000);
    });
    // Botones de la pantalla splash (fallback manual si el auto-dismiss es lento)
    document.getElementById('splashContinueBtn')?.addEventListener('click', () => {
        document.activeElement?.blur();
        window.__roalHideSplash?.();
    });
    document.getElementById('splashGuestBtn')?.addEventListener('click', () => {
        document.activeElement?.blur();
        window.__roalHideSplash?.();
    });

    // Diferir carga de fondos pesados (fondo.png 3.9 MB + fondo-vertical.png 3 MB)
    // hasta que la página sea interactiva — ahorra ancho de banda en carga inicial.
    const _triggerBgLoad = () => document.body.classList.add('bg-loaded');
    if ('requestIdleCallback' in window) {
        requestIdleCallback(_triggerBgLoad, { timeout: 1200 });
    } else {
        setTimeout(_triggerBgLoad, 100);
    }

    initCartUI();
    // initPromoModal(); — desactivado: el recomendado se muestra fijo en el banner del home screen
    initShortcutInstallUI();
    setupMenuNavigation();
    updateDynamicWhatsAppLink(activeMenuSection);
    showTempClosureBanner();
    syncOrderingAvailabilityUI();
    // Pausar el interval cuando el tab está en segundo plano (ahorra batería y CPU)
    let _syncInterval = window.setInterval(syncOrderingAvailabilityUI, 60000);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            clearInterval(_syncInterval);
        } else {
            syncOrderingAvailabilityUI();
            _syncInterval = window.setInterval(syncOrderingAvailabilityUI, 60000);
        }
    }, { once: false });
    // Carrusel de destacados: fallback local inmediato, luego Firestore si responde
    const featuredCarousel = document.getElementById('featured-carousel-dynamic');
    // Array local con rutas en la raíz del proyecto
    const localFeatured = [
        { nombre: 'Combo Burger Normal', image_url: 'losmaspedidos/comboburgernormal.webp', categoria: 'COMBOS CON PAPAS Y BEBIDA' },
        { nombre: 'Combo Burger Papuda', image_url: 'losmaspedidos/comboburgerpapuda.webp', categoria: 'COMBOS CON PAPAS Y BEBIDA' },
        { nombre: 'Combo Burger Super', image_url: 'losmaspedidos/comboburgersuper.webp', categoria: 'COMBOS CON PAPAS Y BEBIDA' },
        { nombre: 'Combo Perro Normal', image_url: 'losmaspedidos/comboperronormal.webp', categoria: 'COMBOS CON PAPAS Y BEBIDA' },
        { nombre: 'Combo De La Casa', image_url: 'losmaspedidos/combodelacasa.webp', categoria: 'COMBOS MIXTOS' },
        { nombre: 'Combo Emparejados', image_url: 'losmaspedidos/comboemparejados.webp', categoria: 'COMBOS MIXTOS' },
        { nombre: 'Combo Familiar 3', image_url: 'losmaspedidos/combofamiliar3.webp', categoria: 'COMBOS MIXTOS' },
        { nombre: 'Combo Familiar 4', image_url: 'losmaspedidos/combofamiliar4.webp', categoria: 'COMBOS MIXTOS' }
    ];
    if (featuredCarousel) {
        renderFeaturedCards(featuredCarousel, localFeatured);
        // Este carrusel se controla con la galeria local de /losmaspedidos
        // para evitar que destacados antiguos de Firestore sobrescriban imagenes rotas.
    }

    applyBrandingConfig(DEFAULT_BRANDING);
    buttonConfigsMap = new Map(
        Object.values(DEFAULT_PUBLIC_BUTTONS).map((button) => [button.id, { ...button }])
    );
    renderPublicFeaturedFromAdmin();
    renderConfiguredButtons();
    renderCategoryExplorer();
    loadPublicUpgradesConfig();
    loadHorarioConfig();
    loadCatalogoVisibilidadPublic();
    _almPubIniciar();
    loadBebidasPublic();
    loadAcompanantesPublic();
    loadCombosPackPublic();
    loadCustomerPaymentMethods();
    loadBarriosEspeciales();

    // ── Detector de conexión offline / online ──────────────────────────────
    (function _setupOfflineBanner() {
        const banner = document.getElementById('offlineBanner');
        const textEl = banner?.querySelector('.offline-text');
        let _onlineTimer = null;
        function _showOffline() {
            document.body.classList.add('is-offline');
            if (banner) {
                clearTimeout(_onlineTimer);
                if (textEl) textEl.textContent = 'Sin conexión — mostrando menú guardado';
                banner.hidden = false;
            }
        }
        function _hideOffline() {
            document.body.classList.remove('is-offline');
            if (banner) {
                if (textEl) textEl.textContent = 'Conexión restaurada';
                _onlineTimer = setTimeout(() => { banner.hidden = true; }, 2000);
            }
        }
        window.addEventListener('offline', _showOffline);
        window.addEventListener('online', _hideOffline);
        if (!navigator.onLine) _showOffline();
    })();

    // Cerrar anuncio de apertura al tocar fuera de la tarjeta
    document.getElementById('openingAdOverlay')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeOpeningAd();
    });

    // Cerrar upgrade sheet público
    document.getElementById('publicUpgradeOverlay')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closePublicUpgradeSheet();
    });
    document.getElementById('publicUpgradeCloseBtn')?.addEventListener('click', closePublicUpgradeSheet);

    // ── Botón ATRÁS de Android: cierra el overlay activo en vez de salir de la app ──
    window.addEventListener('popstate', () => {
        if (_skipNextPopstate) { _skipNextPopstate = false; return; }
        // Atrás con una ventana que tiene datos escritos/opciones elegidas: preguntar antes de descartarla.
        if (_modalHistoryDepth > 0 && !window._atrasConfirmado && window._ventanaConCambios && window._ventanaConCambios()) {
            _modalHistoryDepth++;
            history.pushState({ roalModal: _modalHistoryDepth }, '');
            window._preguntarCierre().then((ok) => {
                if (!ok) return;
                window._atrasConfirmado = true;
                history.back();
                setTimeout(() => { window._atrasConfirmado = false; }, 800);
            });
            return;
        }
        if (_modalHistoryDepth > 0) {
            // Modales tienen mayor prioridad (z-index superior)
            _modalHistoryDepth--;
            _closingByBackBtn = true;
            try {
                if (orderReceiptUI) { closeOrderReceiptModal(); return; }
                if (paymentFlowUI) { closePaymentFlowModal(); return; }
                const upgradeOverlay = document.getElementById('publicUpgradeOverlay');
                if (upgradeOverlay && !upgradeOverlay.hidden) { closePublicUpgradeSheet(); return; }
                if (_genericModalStack.length) { _genericModalStack[_genericModalStack.length - 1](); return; }
                if (cartUI?.drawer.classList.contains('is-open')) { closeCartDrawer(); return; }
            } finally {
                _closingByBackBtn = false;
            }
        } else if (_screenHistoryPushed) {
            // Pantallas de menú (promos, cuenta, ayuda, combos)
            _screenHistoryPushed = false;
            _closingByBackBtn = true;
            try {
                // Cierra de más anidado a menos anidado
                if (!document.getElementById('perfilScreen')?.hidden)        { closeCustomerAuthModal();   return; }
                if (!document.getElementById('promoScreen')?.hidden)         { closePromoScreen();         return; }
                if (!document.getElementById('ayudaScreen')?.hidden)         { closeAyudaScreen();         return; }
                if (!document.getElementById('combosScreen')?.hidden) {
                    document.getElementById('combosScreen').hidden = true;
                    _exitScreen();
                    return;
                }
                if (!document.getElementById('promoCarouselScreen')?.hidden) {
                    document.getElementById('promoCarouselScreen').hidden = true;
                    _exitScreen();
                    return;
                }
                // El home viejo quedo retirado — el catalogo continuo (Menú) es la pantalla base ahora.
                if (document.getElementById('menuCarouselScreen')?.hidden) openMenuCarouselScreen();
            } finally {
                _closingByBackBtn = false;
            }
        }
    });

    // Re-render del home cuando el tab vuelve a primer plano tras inactividad
    let _lastHiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            _lastHiddenAt = Date.now();
        } else if (document.visibilityState === 'visible') {
            const hiddenMs = Date.now() - _lastHiddenAt;
            const menuScreen = document.getElementById('menuCarouselScreen');
            // El home viejo quedo retirado (siempre oculto) — este chequeo ahora es sobre
            // menuCarouselScreen, que es la pantalla base actual.
            if (menuScreen && menuScreen.hidden && !document.getElementById('splashScreen')) {
                const _secondaryIds = ['promoScreen'];
                const _anySecondaryOpen = _secondaryIds.some(id => { const el = document.getElementById(id); return el && !el.hidden; });
                if (!_anySecondaryOpen) openMenuCarouselScreen();
                return;
            }
            // Si estuvo oculto más de 30 segundos, forzar re-render del catalogo
            if (_lastHiddenAt > 0 && hiddenMs > 30000) {
                if (menuScreen && !menuScreen.hidden && menuScreen.style.display !== 'none') {
                    refreshCatalogScreenIfNeeded();
                }
            }
        }
    });

    // ── Scroll vertical en Android Chrome para carruseles horizontales ────────
    // Android Chrome "latchea" el toque al elemento con overflow-x:auto antes de
    // analizar la dirección del gesto, bloqueando el scroll vertical del padre.
    // iOS lo resuelve nativamente; este parche solo actúa en Android.
    if (/android/i.test(navigator.userAgent)) {
        const CAROUSEL_SEL = '.mobile-carousel, .menu-carousel, .promo-carousel-track, .search-filter-cats, .search-filter-prices';

        function _findScrollParent(el) {
            let node = el.parentElement;
            while (node && node !== document.documentElement) {
                const oy = window.getComputedStyle(node).overflowY;
                if (oy === 'auto' || oy === 'scroll') return node;
                node = node.parentElement;
            }
            return null;
        }

        let _ct = null; // estado del toque activo sobre un carrusel

        document.addEventListener('touchstart', (e) => {
            const carousel = e.target.closest(CAROUSEL_SEL);
            if (!carousel) { _ct = null; return; }
            _ct = {
                x0: e.touches[0].clientX,
                y0: e.touches[0].clientY,
                prevY: e.touches[0].clientY,
                decided: false,
                vertical: false,
                parent: _findScrollParent(carousel),
            };
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            if (!_ct) return;
            const t = e.touches[0];
            if (!_ct.decided) {
                const dx = Math.abs(t.clientX - _ct.x0);
                const dy = Math.abs(t.clientY - _ct.y0);
                if (dx > 8 || dy > 8) {
                    _ct.decided = true;
                    _ct.vertical = dy > dx;
                }
            }
            if (_ct.vertical) {
                e.preventDefault(); // evitar que el carrusel scrollee en diagonal
                if (_ct.parent) _ct.parent.scrollTop += _ct.prevY - t.clientY;
            }
            _ct.prevY = t.clientY;
        }, { passive: false }); // passive:false necesario para poder llamar preventDefault

        document.addEventListener('touchend',    () => { _ct = null; }, { passive: true });
        document.addEventListener('touchcancel', () => { _ct = null; }, { passive: true });
    }

    // Señal para la red de seguridad de arranque de index.html: si llegamos hasta aquí, el
    // bundle parseó y su init síncrono corrió sin lanzar — no hay pantalla negra que rescatar.
    window.__roalBooted = true;
    try { if (typeof window.__roalCancelBootWatchdog === 'function') window.__roalCancelBootWatchdog(); } catch (_e) {}
});

/* ===== PANTALLA AYUDA / CONTACTO WHATSAPP ===== */
function openAyudaScreen() {
    const screen   = document.getElementById('ayudaScreen');
    const textarea = document.getElementById('ayudaWaTextarea');
    const feedback = document.getElementById('ayudaWaFeedback');
    const sendBtn  = document.getElementById('ayudaWaSendBtn');
    if (!screen) return;

    _enterScreen('ayudaScreen');
    screen.hidden = false;

    if (textarea) { textarea.value = ''; textarea.style.borderColor = ''; }
    if (feedback) feedback.hidden = true;
    if (sendBtn)  { sendBtn.disabled = false; sendBtn.style.opacity = ''; }

    requestAnimationFrame(() => textarea?.focus());
}

function closeAyudaScreen() {
    const screen = document.getElementById('ayudaScreen');
    if (screen) screen.hidden = true;
    _exitScreen();
}


// ── Almuerzo Ejecutivo (menú público): se elige paso a paso entre lo que está ACTIVO hoy ──────────────────────
// Los componentes viven en almuerzo_componentes (lectura pública, sin costos). El servidor (submitPublicOrder) vuelve a validar
// que cada opción siga activa y le pone al pedido los costos de ese momento; el precio sale del producto del catálogo.
// Todas las rutas (tarjeta, "+", franja, carrito) abren el mismo menú del día seleccionable (_almPubMenuDia).
function abrirModalAlmuerzo() { _almPubIniciar(); _almPubMenuDia(); }

// ── "Almuerzo de hoy": lo disponible se lee en vivo de almuerzo_componentes (lo que se enciende en Artículos → Almuerzos) ──
const _almPub = { comps: [], listo: false, iniciado: false };
function _almPubProducto() {
    // Si el admin desactivó la categoría ALMUERZOS o pausó el producto, el almuerzo no se ofrece en ningún lado (franja, tarjeta, menú del día, carrito)
    if (activeCategories && activeCategories.size && !activeCategories.has('almuerzos')) return null;
    const p = (latestProducts || []).find((x) => x.almuerzoConfigurable === true || normalizeCategoryKey(x.categoria || x.category) === 'almuerzos') || null;
    return p && String(p.estado || 'active').toLowerCase() !== 'paused' ? p : null;
}
function _almPubPorCategoria() {
    const out = {};
    ALMUERZO_CATS_PUB.forEach((k) => { out[k] = _almPub.comps.filter((c) => c.categoria === k && c.activo !== false && c.disponible === true).map((c) => c.nombre); });
    return out;
}
function _almPubDisponible() { if (!_almPubProducto()) return false; const m = _almPubPorCategoria(); return ALMUERZO_CATS_PUB.every((k) => m[k].length > 0); }
function _almPubIniciar() {
    if (_almPub.iniciado) return;
    let db;
    try { db = getPublicFirebaseDb(); } catch (_) { return; }
    if (!db) return;
    _almPub.iniciado = true;
    db.collection('almuerzo_componentes').onSnapshot((snap) => {
        _almPub.comps = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'));
        _almPub.listo = true;
        _almPubRefrescar();
    }, () => { _almPub.iniciado = false; });
}
/** Repinta la franja superior y, si la categoría ALMUERZOS está abierta, su panel. */
function _almPubRefrescar() {
    document.querySelectorAll('.pcm-alm-hoy').forEach((e) => { e.textContent = _almPubResumenTexto(); });
    _almPubFranja();
    const panel = document.getElementById('categoryProductsPanel');
    if (panel && panel.querySelector('.alm-hoy')) renderAlmuerzosPublicPanel(panel);
}
function _almPubAbrir() { _almPubMenuDia(); }
function _almPubFranja() {
    const grid = document.getElementById('categoryGrid') || document.getElementById('menuCarouselBody');
    if (!grid || !grid.parentElement) return;
    let el = document.getElementById('almuerzoHoyFranja');
    const p = _almPubProducto();
    if (!_almPub.listo || !p || p.estado === 'paused' || !_almPubDisponible()) { if (el) el.remove(); return; }
    const prot = _almPubPorCategoria().proteina;
    const txt = prot.slice(0, 3).join(', ') + (prot.length > 3 ? '…' : '');
    if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.id = 'almuerzoHoyFranja';
        el.className = 'alm-franja liquid-glass';
        el.addEventListener('click', _almPubMenuDia);
        grid.parentElement.insertBefore(el, grid);
    }
    el.innerHTML = '<span class="alm-franja-i">🍽️</span><span class="alm-franja-t"><b>Hoy hay almuerzo · ' + escapeHtml(formatCurrency(Number(p.precio) || 0)) + '</b><small>' + escapeHtml(txt) + ' y más</small></span><span class="alm-franja-f">›</span>';
}
function renderAlmuerzosPublicPanel(panel) {
    if (!panel) return;
    const p = _almPubProducto();
    const precio = p ? formatCurrency(Number(p.precio) || 0) : '';
    const filas = [['proteina', '🍗', 'Proteína'], ['contorno', '🍟', 'Contorno'], ['ensalada', '🥗', 'Ensalada'], ['bebida', '🥤', 'Bebida']];
    if (!_almPub.listo) { panel.innerHTML = '<div class="alm-hoy liquid-glass"><p class="alm-hoy-v">Cargando el menú de hoy…</p></div>'; return; }
    const m = _almPubPorCategoria();
    if (!p || p.estado === 'paused' || !_almPubDisponible()) {
        panel.innerHTML = '<div class="alm-hoy liquid-glass"><div class="alm-hoy-h"><b>🍽️ Almuerzo Ejecutivo</b></div><p class="alm-hoy-v">Hoy no hay almuerzo disponible. Vuelve pronto.</p></div>';
        return;
    }
    panel.innerHTML = '<div class="alm-hoy liquid-glass"><div class="alm-hoy-h"><b>🍽️ ' + escapeHtml(p.nombre) + '</b><span>' + escapeHtml(precio) + ' · arroz incluido</span></div>'
        + '<p class="alm-hoy-s">Elige 1 de cada una. Esto es lo que hay hoy:</p>'
        + filas.map((f) => '<div class="alm-hoy-f"><span class="k">' + f[1] + ' ' + f[2] + '</span><span class="v">' + m[f[0]].map(escapeHtml).join(' · ') + '</span></div>').join('')
        + '<button type="button" class="alm-pub-b alm-hoy-b" data-armar>Armar mi almuerzo</button></div>';
    panel.querySelector('[data-armar]').addEventListener('click', _almPubAbrir);
}

/** Línea corta para la tarjeta del catálogo; el detalle completo se ve al tocarla (menú del día). */
function _almPubResumenTexto() {
    if (!_almPub.listo) return 'Cargando el menú de hoy…';
    if (!_almPubDisponible()) return 'Hoy no hay almuerzo disponible.';
    const m = _almPubPorCategoria();
    return 'Arroz + proteína + contorno + ensalada + bebida\n👆 Toca para elegir tu almuerzo (' + (m.proteina.length + m.contorno.length + m.ensalada.length + m.bebida.length) + ' opciones)';
}

/** Menú del día SELECCIONABLE: un bloque por categoría, una ficha por opción (se toca 1 por bloque) y "Agregar al carrito". */
function _almPubMenuDia() {
    document.getElementById('almuerzo-menu-modal')?.remove();
    const p = _almPubProducto();
    const nombre = p ? p.nombre : 'Almuerzo Ejecutivo';
    const modal = document.createElement('div');
    modal.id = 'almuerzo-menu-modal';
    modal.className = 'bebidas-modal-overlay';
    const card = document.createElement('div');
    card.className = 'bebidas-modal-card liquid-glass alm-pub alm-menu';
    modal.appendChild(card);
    document.body.appendChild(modal);
    const cerrar = () => { clearInterval(obs); modal.remove(); _popGenericModal(cerrar); };
    modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); });
    try { _pushGenericModal(cerrar); } catch (_) { /* sin historial */ }
    const colores = { proteina: '#ff9a50', contorno: '#ffd479', ensalada: '#7ee2a8', bebida: '#7ec8ff' };
    const filas = [['proteina', '🍗', 'Proteína'], ['contorno', '🍟', 'Contorno'], ['ensalada', '🥗', 'Ensalada'], ['bebida', '🥤', 'Bebida']];
    const sel = {}; // { categoria: { id, nombre } }
    let ultimo = '', ultimaCat = '', listoAnim = false; // para animar lo recién tocado
    const pintar = () => {
        const precio = p ? formatCurrency(Number(p.precio) || 0) : '';
        const cabeza = '<div class="bebidas-modal-title">' + escapeHtml(nombre) + '</div>';
        if (!_almPub.listo) { card.innerHTML = cabeza + '<p class="alm-pub-q">Cargando el menú de hoy…</p>'; return; }
        if (!p || p.estado === 'paused' || !_almPubDisponible()) {
            card.innerHTML = cabeza + '<p class="alm-pub-q">Hoy no hay almuerzo disponible</p><p class="alm-pub-r">Vuelve pronto o escríbenos por WhatsApp.</p><div class="alm-pub-fila"><button type="button" class="alm-pub-b sec" data-x>Cerrar</button></div>';
            return;
        }
        const activos = _almPub.comps.filter((x) => x.activo !== false && x.disponible === true);
        filas.forEach((f) => { if (sel[f[0]] && !activos.some((x) => x.id === sel[f[0]].id)) delete sel[f[0]]; }); // se apagó mientras elegía
        const faltan = filas.filter((f) => !sel[f[0]]).map((f) => f[2].toLowerCase());
        const completo = faltan.length === 0;
        card.innerHTML = cabeza + '<p class="alm-menu-p">' + escapeHtml(precio) + ' · arroz incluido</p><p class="alm-pub-paso">Toca 1 opción de cada bloque</p>'
            + filas.map((f) => {
                const ops = activos.filter((x) => x.categoria === f[0]).sort((x, y) => String(x.nombre || '').localeCompare(String(y.nombre || ''), 'es'));
                return '<div class="alm-menu-sec' + (sel[f[0]] ? ' hecho' : '') + (ultimaCat === f[0] && ultimo ? ' flash' : '') + '" style="--c:' + colores[f[0]] + '"><div class="alm-menu-t">' + f[1] + ' ' + f[2]
                    + '<small>' + (sel[f[0]] ? '✓ elegido' : 'elige 1') + '</small></div><div class="alm-menu-ops">'
                    + ops.map((x) => '<button type="button" class="alm-menu-op' + (sel[f[0]] && sel[f[0]].id === x.id ? ' on' : '') + (ultimo === x.id ? ' pop' : '') + '" data-cat="' + f[0] + '" data-id="' + escapeHtml(x.id) + '">' + escapeHtml(x.nombre) + '</button>').join('') + '</div></div>';
            }).join('')
            + (completo ? '<p class="alm-menu-res">' + escapeHtml(filas.map((f) => sel[f[0]].nombre).join(' + ')) + ' + Arroz</p>' : '')
            + '<div class="alm-pub-fila"><button type="button" class="alm-pub-b sec" data-x>Cerrar</button><button type="button" class="alm-pub-b' + (completo && listoAnim ? ' listo' : '') + '" data-add ' + (completo ? '' : 'disabled') + '>'
            + (completo ? 'Agregar al carrito · ' + escapeHtml(precio) : 'Falta: ' + escapeHtml(faltan.join(', '))) + '</button></div>';
    };
    card.addEventListener('click', (e) => {
        if (e.target.closest('[data-x]')) return cerrar();
        const o = e.target.closest('.alm-menu-op');
        if (o) {
            const c = _almPub.comps.find((x) => x.id === o.dataset.id);
            if (!c) return;
            const antes = filas.every((f) => sel[f[0]]);
            ultimaCat = o.dataset.cat;
            if (sel[o.dataset.cat] && sel[o.dataset.cat].id === c.id) { delete sel[o.dataset.cat]; ultimo = ''; _almPubSfx('quitar', o.dataset.cat); }
            else { sel[o.dataset.cat] = { id: c.id, nombre: c.nombre }; ultimo = c.id; _almPubSfx('elegir', o.dataset.cat); }
            if (filas.every((f) => sel[f[0]]) && !antes) { listoAnim = true; _almPubSfx('completo'); }
            pintar();
            listoAnim = false;
            return;
        }
        if (e.target.closest('[data-add]') && filas.every((f) => sel[f[0]])) {
            _almPubSfx('agregar');
            addItemToCart(nombre, 'ALMUERZOS', { type: 'solo', almuerzo: Object.assign({}, sel) });
            cerrar();
        }
    });
    pintar();
    // si lo disponible cambia con el menú abierto, se repinta solo (conservando lo ya elegido)
    const obs = setInterval(() => { if (!document.body.contains(modal)) { clearInterval(obs); return; } pintar(); }, 4000);
}

/** Vibración + sonido corto al elegir en el menú del almuerzo. Cada bloque tiene su tono; al completar las 4 suena un remate. */
function _almPubSfx(tipo, cat) {
    const tonos = { proteina: 523, contorno: 622, ensalada: 740, bebida: 880 };
    const patron = { quitar: [15], elegir: [25], completo: [30, 40, 30, 40, 90], agregar: [40, 40, 90] }[tipo] || [20];
    try { if (navigator.vibrate) navigator.vibrate(patron); } catch (_) { /* sin vibración */ }
    try {
        if (typeof globalInteractionVolume === 'number' && globalInteractionVolume === 0) return; // sonido apagado por el usuario
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = window.__roalBurgerCartAudioContext || (window.__roalBurgerCartAudioContext = new AC());
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const notas = { quitar: [330], elegir: [tonos[cat] || 600], completo: [523, 659, 784, 1047], agregar: [784, 988] }[tipo] || [600];
        notas.forEach((hz, i) => {
            const t = ctx.currentTime + i * 0.09;
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = tipo === 'quitar' ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(hz, t);
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(0.12, t + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(t); osc.stop(t + 0.12);
        });
    } catch (_) { /* sin audio */ }
}

// ═════════════════════════════════════════════════════════════════════════════
// WEB MODERNA (19 dic 2026, aprobada por Johan sobre la vista previa)
// Ideas tomadas de El Corral / KFC: interruptor Domicilio–Recoger arriba, ubicación tomada
// sola al entrar (GPS del navegador + dirección por Nominatim), valor del domicilio visible
// desde el inicio y sumado al total, contador − n + en cada tarjeta, barra fija "Ver mi
// pedido" con el total real y pago con 2 botones grandes (Efectivo o Transferencia Llave Bre-B).
// El pedido sigue terminando en WhatsApp como antes. Estilos: web-moderna.css.
// Para quitarlo: borrar este bloque, las llamadas _wm* y el <link> de web-moderna.css.
// ═════════════════════════════════════════════════════════════════════════════
// var (no const): renderCartUI puede llamar a _wmSync antes de que el archivo llegue aquí.
var WM_LOC_KEY = 'roal-wm-ubicacion-v1';
var WM_MODE_KEY = 'roal-wm-modo-v1';
var _wm = { loc: null, textOnly: null, mode: 'delivery', ui: null, askedThisVisit: false, busy: false };

function _wmLoad() {
    try {
        const raw = JSON.parse(localStorage.getItem(WM_LOC_KEY) || 'null');
        if (raw && Number.isFinite(Number(raw.latitude)) && Number.isFinite(Number(raw.longitude))) _wm.loc = raw;
        else if (raw && raw.textOnly && raw.address) _wm.textOnly = { address: raw.address, extra: raw.extra || '', ref: raw.ref || '' };
        _wm.mode = localStorage.getItem(WM_MODE_KEY) === 'pickup' ? 'pickup' : 'delivery';
    } catch (_) { /* sin almacenamiento */ }
}
function _wmSave() {
    try {
        if (_wm.loc) localStorage.setItem(WM_LOC_KEY, JSON.stringify(_wm.loc));
        else if (_wm.textOnly) localStorage.setItem(WM_LOC_KEY, JSON.stringify({ ..._wm.textOnly, textOnly: true }));
        else localStorage.removeItem(WM_LOC_KEY);
        localStorage.setItem(WM_MODE_KEY, _wm.mode);
    } catch (_) { /* sin almacenamiento */ }
}

// Valor del domicilio para una ubicación: barrio especial (tarifa fija de Fodexa) gana sobre la
// zona por GPS, igual que en el checkout. null = fuera de zona (un asesor lo confirma).
function _wmFee(loc) {
    if (!loc) return null;
    try {
        const barrio = findBarrioEspecial([loc.address, loc.barrio].filter(Boolean).join(' '), _barriosEspeciales);
        if (barrio) return barrio.tarifa;
    } catch (_) { /* sigue con la zona */ }
    const zone = findDeliveryZoneForLocation({ latitude: Number(loc.latitude), longitude: Number(loc.longitude) });
    return zone ? zone.fee : null;
}

async function _wmReverse(lat, lng) {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=es`;
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        const data = await res.json();
        const a = data.address || {};
        const calle = a.road ? (a.house_number ? `${a.road} # ${a.house_number}` : a.road) : '';
        const barrio = a.neighbourhood || a.suburb || a.quarter || a.residential || '';
        const texto = calle && barrio ? `${calle}, ${barrio}` : (calle || barrio || '');
        return { address: texto, barrio };
    } catch (_) {
        return { address: '', barrio: '' };
    }
}

// Enero 2027: las hamburguesas pasan a 180 g de carne (fecha por confirmar con Johan).
// Los textos de Fodexa aún dicen "¼ lb"; aquí se muestran con 180 g sin tocar los datos.
// Los combos se quedan en 125 g y sus textos no dicen "¼ lb", así que no cambian.
// 27 dic 2026, Johan: un mismo formato de descripción para todo el menú, fácil y rápido de leer:
// una sola línea con lo que lleva, separado por comas y terminado en punto, sin emojis ni
// checks; si hace falta un dato (pan, tamaño, gramos) va en una frase corta al final.
// Combos: "Incluye …". Bebidas: "Bebida fría." y "Elige tu sabor." si tiene varios.
// Solo cambia cómo se ve en la web; los textos guardados en Fodexa no se tocan.
const DESC_MENU_2027 = {
    'pepito mix': 'Carne de res, pollo, cerdo, queso mozzarella, papas a la francesa, maíz dulce, huevo frito, aguacate, vegetales frescos y salsa de la casa. Pan de 27 cm.',
    'pepiperro': 'Salchicha americana, pollo a la plancha, queso costeño, ripio de papa, maíz dulce, vegetales frescos y salsas de la casa. Pan de 20 cm.',
    'burger de temporada +58': '4 proteínas (res, pollo, chorizo de cerdo y chuleta ahumada), queso mozzarella, papas a la francesa, huevo frito, aguacate, vegetales frescos, salsas de la casa y queso de año.',
    'burger trifasica (sabe a quindio)': '3 carnes (res, cerdo y pollo), maíz dulce, aguacate, maduro frito, ripio de papa, vegetales frescos y salsas de la casa.',
    'salchi normal pequena': 'Papas a la francesa, queso mozzarella y salchicha campestre. Tamaño pequeño.',
    'salchi normal grande': 'Papas a la francesa, queso mozzarella y salchicha campestre. Tamaño grande.',
    'salchi super pequena': 'Papas a la francesa, queso mozzarella, salchicha campestre, chorizo artesanal, maduro frito, maíz dulce, huevos de codorniz y salsa de la casa. Tamaño pequeño.',
    'salchi super grande': 'Papas a la francesa, queso mozzarella, salchicha campestre, chorizo artesanal, maduro frito, maíz dulce, huevos de codorniz y salsa de la casa. Tamaño grande.',
    'papas a la francesa pequena': 'Papas a la francesa crujientes, salsas aparte. 150 g.',
    'papas a la francesa mediana': 'Papas a la francesa crujientes, salsas aparte. 300 g.',
    'papas a la francesa grande': 'Papas a la francesa crujientes, salsas aparte. 450 g.',
    'combo burger normal': 'Incluye 1 Burger Normal, papas a la francesa y bebida.',
    'combo burger super': 'Incluye 1 Burger Super, papas a la francesa y bebida.',
    'combo burger papuda': 'Incluye 1 Burger Papuda, papas a la francesa y bebida.',
    'combo perro normal': 'Incluye 1 Perro Normal, papas a la francesa y bebida.',
    'golden 355 ml': 'Bebida fría sabor manzanita.',
    'coca-cola 400 ml': 'Bebida fría.',
    'coca-cola 1500 ml': 'Bebida fría.',
    'maltin polar 355 ml': 'Bebida fría.'
};
function _descMenu(nombre, texto) {
    const llave = String(nombre || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
    if (DESC_MENU_2027[llave]) return DESC_MENU_2027[llave];
    let t = String(texto || '').trim();
    if (!t) return t;
    if (/^elige tu sabor\.?$/i.test(t)) return 'Bebida fría. Elige tu sabor.';
    // Sin checks, emojis ni símbolos de lista; todo en una línea.
    t = t.replace(/[\u2705\u2714\u2611\u{1F4CF}]/gu, ',').replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/[\u200d\uFE0F]/g, '')
        .replace(/[\r\n•·]+/g, ', ').replace(/\s*,\s*(,\s*)+/g, ', ').replace(/^\s*,\s*/, '').replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').replace(/,\s*$/, '').trim();
    if (t && !/[.!?]$/.test(t)) t += '.';
    return t.charAt(0).toUpperCase() + t.slice(1);
}

function _gramosEnero(texto) {
    if (!texto) return texto;
    // 24 dic 2026, Johan: el cambio de carne todavía NO va. Queda apagado hasta que él diga;
    // para encenderlo, poner GRAMOS_ENERO_ACTIVO = true. ?prueba-2ene lo muestra solo para revisar.
    const prueba = /[?&]prueba-2ene\b/.test(location.search);
    if (!GRAMOS_ENERO_ACTIVO && !prueba) return texto;
    return texto.replace(/(?:¼|1\/4)\s*(?:de\s*)?lb\.?/gi, '180 g');
}

function _wmBuildUI() {
    const screen = document.getElementById('menuCarouselScreen');
    const chips = document.getElementById('catalogChipsBar');
    if (!screen || !chips || document.getElementById('wmBar')) return;

    const bar = document.createElement('div');
    bar.id = 'wmBar';
    bar.className = 'wm-bar';
    bar.innerHTML = `
        <div class="wm-seg" id="wmSeg" data-v="delivery" role="group" aria-label="Cómo recibes tu pedido">
            <span class="wm-knob" aria-hidden="true"></span>
            <button type="button" data-v="delivery">🛵 Domicilio</button>
            <button type="button" data-v="pickup">🥡 Recoger</button>
        </div>
        <button type="button" class="wm-loc" id="wmLoc">
            <span class="wm-dot" aria-hidden="true"></span>
            <span class="wm-loc-txt"><small id="wmLocLbl">Entregar en</small><b id="wmLocAddr">Toca para usar tu ubicación</b><em id="wmLocFee"></em></span>
            <span class="wm-chg" id="wmLocChg">Cambiar</span>
        </button>
        <div class="wm-feerow" id="wmFeeRow" hidden></div>
        <div class="wm-hours" id="wmHours"></div>`;
    screen.insertBefore(bar, chips);
    // 27 dic 2026, Johan: el aviso de abierto/cerrado cambia solo con la hora.
    setInterval(() => { try { _wmSyncHours(); } catch (e) { /* nada */ } }, 60000);

    const cartBar = document.createElement('button');
    cartBar.type = 'button';
    cartBar.id = 'wmCartBar';
    cartBar.className = 'wm-cartbar';
    cartBar.innerHTML = `<span class="wm-cb-n" id="wmCbN">0</span><span class="wm-cb-t"><b>Ver mi pedido</b><small id="wmCbSub">con domicilio</small></span><span class="wm-cb-tot" id="wmCbTot">$0</span>`;
    cartBar.addEventListener('click', () => { _hapticTap(); openCartDrawer(); });
    document.body.appendChild(cartBar);

    const veil = document.createElement('div');
    veil.className = 'wm-veil';
    const sheet = document.createElement('section');
    sheet.className = 'wm-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'Dirección de entrega');
    sheet.innerHTML = `
        <div class="wm-grab"></div>
        <div id="wmFinding">
            <h3 class="wm-h">¿A dónde te lo llevamos?</h3>
            <p class="wm-sub">Estamos tomando tu ubicación para llenar la dirección por ti.</p>
            <div class="wm-radar" aria-hidden="true"><span>📍</span></div>
        </div>
        <div id="wmForm" hidden>
            <h3 class="wm-h" id="wmFormTitle">¡Te encontramos!</h3>
            <p class="wm-sub" id="wmFormSub">Revisa la dirección. En el pago puedes mover el pin si hace falta.</p>
            <div class="wm-map" id="wmMap" hidden></div>
            <label class="wm-field"><span>Dirección</span><input type="text" id="wmAddr" autocomplete="street-address" placeholder="Ej: Calle 21 # 14-35, barrio Centro"></label>
            <div class="wm-f2">
                <label class="wm-field"><span>Casa / apto</span><input type="text" id="wmExtra" placeholder="Ej: apto 302"></label>
                <label class="wm-field"><span>Referencia</span><input type="text" id="wmRef" placeholder="Opcional"></label>
            </div>
            <p class="wm-zone" id="wmZone"></p>
            <button type="button" class="wm-btn" id="wmConfirm">Confirmar dirección</button>
            <button type="button" class="wm-link" id="wmRetry">📍 Usar mi ubicación actual</button>
        </div>`;
    document.body.appendChild(veil);
    document.body.appendChild(sheet);

    _wm.ui = {
        bar, cartBar, veil, sheet,
        seg: bar.querySelector('#wmSeg'),
        loc: bar.querySelector('#wmLoc'),
        lbl: bar.querySelector('#wmLocLbl'),
        addr: bar.querySelector('#wmLocAddr'),
        fee: bar.querySelector('#wmLocFee'),
        chg: bar.querySelector('#wmLocChg'),
        feeRow: bar.querySelector('#wmFeeRow'),
        hours: bar.querySelector('#wmHours'),
        finding: sheet.querySelector('#wmFinding'),
        form: sheet.querySelector('#wmForm'),
        formTitle: sheet.querySelector('#wmFormTitle'),
        formSub: sheet.querySelector('#wmFormSub'),
        inAddr: sheet.querySelector('#wmAddr'),
        inExtra: sheet.querySelector('#wmExtra'),
        inRef: sheet.querySelector('#wmRef'),
        zone: sheet.querySelector('#wmZone'),
        map: sheet.querySelector('#wmMap'),
        pending: null
    };

    _wm.ui.seg.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        _hapticTap();
        _wm.mode = b.dataset.v === 'pickup' ? 'pickup' : 'delivery';
        _wmSave();
        _wmSync();
        if (_wm.mode === 'delivery' && !_wm.loc) _wmAskLocation();
    });
    _wm.ui.loc.addEventListener('click', () => {
        if (_wm.mode !== 'delivery') return;
        if (_wm.loc || _wm.textOnly) _wmOpenForm(_wm.loc || _wm.textOnly, false); else _wmAskLocation();
    });
    veil.addEventListener('click', _wmCloseSheet);
    sheet.querySelector('#wmConfirm').addEventListener('click', _wmConfirm);
    sheet.querySelector('#wmRetry').addEventListener('click', _wmAskLocation);
    _wm.ui.inAddr.addEventListener('input', () => { _wm.ui.inAddr.classList.remove('wm-err'); });
}

function _wmOpenSheet() {
    if (!_wm.ui) return;
    _wm.ui.veil.classList.add('is-on');
    _wm.ui.sheet.classList.add('is-on');
}
function _wmCloseSheet() {
    if (!_wm.ui) return;
    _wm.ui.veil.classList.remove('is-on');
    _wm.ui.sheet.classList.remove('is-on');
}

function hasGpsSub(loc) { return !!loc && Number.isFinite(Number(loc.latitude)); }
function _wmZoneText(loc) {
    const ui = _wm.ui;
    const hasGps = !!loc && Number.isFinite(Number(loc.latitude));
    const fee = hasGps ? _wmFee(loc) : null;
    ui.zone.className = 'wm-zone' + (hasGps && fee == null ? ' is-out' : '');
    ui.zone.textContent = !hasGps ? '' : (fee != null ? `✓ Llegamos hasta aquí · Domicilio ${formatCurrency(fee)}` : 'Quedas fuera de nuestra zona normal: un asesor te confirma el valor del domicilio.');
}

// Mapa chiquito con el punto del GPS. El cliente no tiene que tocarlo; si el punto quedó
// corrido, lo arrastra y la dirección y el domicilio se recalculan solos.
function _wmShowMap(loc) {
    const ui = _wm.ui;
    if (!ui.map) return;
    const hasGps = !!loc && Number.isFinite(Number(loc.latitude));
    ui.map.hidden = !hasGps;
    if (!hasGps) return;
    _ensureLeaflet().then(() => {
        const ll = [Number(loc.latitude), Number(loc.longitude)];
        if (!ui.leaflet) {
            ui.leaflet = L.map(ui.map, { zoomControl: false, attributionControl: false }).setView(ll, 17);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(ui.leaflet);
            ui.marker = L.marker(ll, { draggable: true }).addTo(ui.leaflet);
            ui.marker.on('dragend', async () => {
                const p = ui.marker.getLatLng();
                if (!ui.pending) return;
                ui.pending.latitude = p.lat; ui.pending.longitude = p.lng;
                _wmZoneText(ui.pending);
                const r = await _wmReverse(p.lat, p.lng);
                if (r.address) { ui.inAddr.value = r.address; ui.pending.address = r.address; ui.pending.barrio = r.barrio; }
            });
        } else {
            ui.leaflet.setView(ll, 17);
            ui.marker.setLatLng(ll);
        }
        setTimeout(() => ui.leaflet.invalidateSize(), 350);
    }).catch(() => { ui.map.hidden = true; });
}

function _wmOpenForm(loc, found) {
    const ui = _wm.ui;
    if (!ui) return;
    ui.pending = loc ? { ...loc } : null;
    ui.finding.hidden = true;
    ui.form.hidden = false;
    ui.formTitle.textContent = found ? '¡Te encontramos!' : (loc ? 'Tu dirección de entrega' : 'Escribe tu dirección');
    ui.formSub.textContent = hasGpsSub(loc)
        ? 'Revisa la dirección. Si el punto quedó corrido, arrástralo en el mapa.'
        : 'No pudimos tomar tu ubicación. Escribe la dirección; en el pago la ubicas en el mapa.';
    ui.inAddr.value = loc?.address || '';
    ui.inExtra.value = loc?.extra || '';
    ui.inRef.value = loc?.ref || '';
    _wmZoneText(loc);
    _wmOpenSheet();
    _wmShowMap(loc);
}

function _wmAskLocation(auto) {
    // Enero 2027: si la pregunta sale sola al entrar y no hay ubicación, no tapamos el menú;
    // el cliente pone la dirección cuando quiera (barra de arriba) o en el pago.
    const fallo = () => { if (auto) _wmCloseSheet(); else _wmOpenForm(_wm.loc, false); };
    if (!_wm.ui || _wm.busy) return;
    _wm.askedThisVisit = true;
    if (!navigator.geolocation) { fallo(); return; }
    _wm.busy = true;
    _wm.ui.finding.hidden = false;
    _wm.ui.form.hidden = true;
    _wmOpenSheet();
    // Si el cliente no contesta el permiso, a los 30 s le dejamos escribir la dirección.
    let settled = false;
    const guard = setTimeout(() => { if (settled) return; settled = true; _wm.busy = false; fallo(); }, 30000);
    // GPS preciso (19 dic, Johan: le marcaba San Andrés estando en Villa Carolina): en vez de la
    // primera lectura (que puede ser vieja o por wifi), escuchamos el GPS hasta 10 s y nos
    // quedamos con la lectura más precisa; paramos antes si ya está a 25 m o menos.
    let best = null, watchId = null, stopTimer = null;
    const finish = async () => {
        if (settled) return;
        if (watchId != null) navigator.geolocation.clearWatch(watchId);
        clearTimeout(stopTimer);
        if (!best) { settled = true; clearTimeout(guard); _wm.busy = false; fallo(); return; }
        const lat = best.coords.latitude, lng = best.coords.longitude;
        const r = await _wmReverse(lat, lng);
        if (settled) return;
        settled = true; clearTimeout(guard);
        _wm.busy = false;
        _wmOpenForm({ latitude: lat, longitude: lng, accuracy: Math.round(best.coords.accuracy || 0), address: r.address, barrio: r.barrio, extra: _wm.loc?.extra || '', ref: _wm.loc?.ref || '' }, true);
    };
    watchId = navigator.geolocation.watchPosition((pos) => {
        if (settled) return;
        if (!best || pos.coords.accuracy < best.coords.accuracy) best = pos;
        if (!stopTimer) stopTimer = setTimeout(finish, 10000);
        if (best.coords.accuracy <= 25) finish();
    }, () => {
        if (settled) return;
        if (best) { finish(); return; }
        if (watchId != null) navigator.geolocation.clearWatch(watchId);
        settled = true; clearTimeout(guard);
        _wm.busy = false;
        fallo();
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
}

function _wmConfirm() {
    const ui = _wm.ui;
    if (!ui) return;
    const address = ui.inAddr.value.trim();
    if (!address) { ui.inAddr.classList.add('wm-err'); ui.inAddr.focus(); return; }
    if (ui.pending && Number.isFinite(Number(ui.pending.latitude))) {
        _wm.loc = { ...ui.pending, address, extra: ui.inExtra.value.trim(), ref: ui.inRef.value.trim(), at: Date.now() };
        _wm.textOnly = null;
    } else {
        // Sin GPS: se guarda solo el texto; el pin se pone en el mapa del pago.
        _wm.loc = null;
        _wm.textOnly = { address, extra: ui.inExtra.value.trim(), ref: ui.inRef.value.trim() };
    }
    _wmSave();
    _wmCloseSheet();
    _wmSync();
}

// Pregunta la ubicación sola al entrar (como la app de El Corral), una vez por visita, cuando el
// menú ya está a la vista y nada lo tapa (splash, resumen, anuncio o un modal).
function _wmAutoAsk() {
    let tries = 0;
    const timer = setInterval(() => {
        tries += 1;
        if (tries > 60 || _wm.askedThisVisit || _wm.loc || _wm.textOnly || _wm.mode !== 'delivery') { clearInterval(timer); return; }
        const screen = document.getElementById('menuCarouselScreen');
        if (!screen || screen.hidden || !_wm.ui) return;
        const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
        if (!el || !screen.contains(el)) return;
        clearInterval(timer);
        _wmAskLocation(true);
    }, 1500);
}

function _wmDireccionLocal() {
    const info = document.querySelector('.roal-info');
    const ps = info ? info.querySelectorAll('p') : [];
    const p = ps[1];
    if (p) {
        const st = p.querySelector('strong');
        const calle = st ? st.textContent.trim() : '';
        const resto = p.textContent.replace(calle, '').trim();
        const txt = [calle, resto].filter(Boolean).join(', ');
        if (txt) return txt;
    }
    return 'Cl. 22 #29-59, Las Américas, Armenia';
}

function _wmHoraTexto(mins) {
    const h = Math.floor(mins / 60), m = mins % 60;
    const h12 = ((h + 11) % 12) + 1;
    return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

function _wmSyncHours() {
    const el = _wm && _wm.ui && _wm.ui.hours;
    if (!el) return;
    const av = getOrderingAvailability();
    const ini = _wmHoraTexto(ORDERING_SCHEDULE.startMinutes);
    const fin = _wmHoraTexto(ORDERING_SCHEDULE.endMinutes);
    let html;
    if (av.isOpen) {
        html = `<span class="wm-hdot is-open"></span><span><b>Abierto</b> · hoy de ${ini} a ${fin}</span>`;
    } else if (av.isClosedWeekday || av.isScheduledClosure || TEMP_CLOSURE_ACTIVE) {
        html = `<span class="wm-hdot"></span><span><b>Cerrado</b> · ${escapeXml(av.statusLabel || '')}</span>`;
    } else {
        const cur = getCurrentOrderingMinutes();
        const cuando = cur < ORDERING_SCHEDULE.startMinutes ? 'hoy' : 'mañana';
        html = `<span class="wm-hdot"></span><span><b>Cerrado</b> · abrimos ${cuando} a las ${ini}</span>`;
    }
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
}

function _wmSync() {
    if (!_wm || !_wm.ui) return;
    const ui = _wm.ui;
    const isDelivery = _wm.mode === 'delivery';
    ui.seg.dataset.v = _wm.mode;
    ui.seg.querySelectorAll('button[data-v]').forEach((b) => b.classList.toggle('is-on', b.dataset.v === _wm.mode));

    const fee = isDelivery && _wm.loc ? _wmFee(_wm.loc) : null;
    if (!isDelivery) {
        ui.lbl.textContent = 'Recoge tu pedido en el restaurante';
        ui.addr.textContent = `Roal Burger · ${_wmDireccionLocal()}`;
        ui.fee.textContent = '';
        ui.chg.hidden = true;
        ui.loc.classList.add('is-ok');
    } else if (_wm.loc) {
        ui.lbl.textContent = 'Entregar en · tomada de tu ubicación';
        ui.addr.textContent = [_wm.loc.address || 'Tu ubicación', _wm.loc.barrio].filter(Boolean).join(', ');
        ui.fee.textContent = fee != null ? `Domicilio ${formatCurrency(fee)} · ya va en tu total` : 'Domicilio: un asesor te confirma el valor';
        ui.chg.hidden = false;
        ui.loc.classList.add('is-ok');
    } else if (_wm.textOnly) {
        ui.lbl.textContent = 'Entregar en';
        ui.addr.textContent = _wm.textOnly.address;
        ui.fee.textContent = 'Domicilio: lo calculamos al ubicarte en el mapa del pago';
        ui.chg.hidden = false;
        ui.loc.classList.remove('is-ok');
    } else {
        ui.lbl.textContent = 'Entregar en';
        ui.addr.textContent = 'Toca para usar tu ubicación';
        ui.fee.textContent = '';
        ui.chg.hidden = true;
        ui.loc.classList.remove('is-ok');
    }

    // 27 dic 2026, Johan: domicilio y horario dentro de la misma tarjeta, no sueltos.
    if (ui.feeRow) {
        if (!isDelivery) {
            ui.feeRow.innerHTML = '<span>Sin domicilio</span><b>Te avisamos cuando esté listo</b>';
            ui.feeRow.hidden = false;
        } else if (_wm.loc) {
            ui.feeRow.innerHTML = fee != null
                ? `<span>🛵 Domicilio</span><b>${formatCurrency(fee)} · ya va en tu total</b>`
                : '<span>🛵 Domicilio</span><b>Un asesor te confirma el valor</b>';
            ui.feeRow.hidden = false;
        } else if (_wm.textOnly) {
            ui.feeRow.innerHTML = '<span>🛵 Domicilio</span><b>Se calcula al ubicarte en el mapa</b>';
            ui.feeRow.hidden = false;
        } else {
            ui.feeRow.innerHTML = '';
            ui.feeRow.hidden = true;
        }
    }
    _wmSyncHours();

    // Barra fija del pedido con el total real (productos + domicilio cuando ya se conoce).
    const count = getCartProductCount();
    const products = getCartTotalAmount();
    ui.cartBar.classList.toggle('is-on', count > 0);
    document.body.classList.toggle('wm-has-cart', count > 0);
    const prevN = Number(ui.cartBar.dataset.n || 0);
    ui.cartBar.dataset.n = String(count);
    document.getElementById('wmCbN').textContent = String(count);
    const sub = document.getElementById('wmCbSub');
    const tot = document.getElementById('wmCbTot');
    if (!isDelivery) { tot.textContent = formatCurrency(products); sub.textContent = 'recoges en el local'; }
    else if (fee != null) { tot.textContent = formatCurrency(products + fee); sub.textContent = 'con domicilio incluido'; }
    else { tot.textContent = formatCurrency(products + DELIVERY_FEE_AMOUNT); sub.textContent = `con domicilio aprox. ${formatCurrency(DELIVERY_FEE_AMOUNT)}`; }
    if (count > prevN) { ui.cartBar.classList.remove('wm-pop'); void ui.cartBar.offsetWidth; ui.cartBar.classList.add('wm-pop'); }

    _wmSyncCards();
}

// Contador − n + en cada tarjeta: el + sigue abriendo las opciones del producto (tamaño,
// bebida…), el − quita una unidad de la última línea de ese producto en el carrito.
function _wmLinesFor(name, cat) {
    const n = normalizeCategoryKey(name), c = normalizeCategoryKey(cat);
    return shoppingCart.filter((it) => !it.parentKey
        && normalizeCategoryKey(it.categoryName || '') === c
        && normalizeCategoryKey(it.productName || '').startsWith(n));
}
function _wmSyncCards() {
    document.querySelectorAll('#menuCarouselScreen .product-card-mobile[data-wm-name]').forEach((card) => {
        const row = card.querySelector('.pcm-info-row');
        const add = row?.querySelector('.pcm-add-btn');
        if (!row || !add) return;
        const qty = _wmLinesFor(card.dataset.wmName, card.dataset.wmCat).reduce((t, it) => t + Number(it.quantity || 0), 0);
        let step = row.querySelector('.wm-step');
        if (qty > 0) {
            if (!step) {
                step = document.createElement('div');
                step.className = 'wm-step';
                const minus = document.createElement('button');
                minus.type = 'button';
                minus.className = 'wm-minus';
                minus.setAttribute('aria-label', 'Quitar uno de ' + card.dataset.wmName);
                minus.textContent = '−';
                minus.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const lines = _wmLinesFor(card.dataset.wmName, card.dataset.wmCat);
                    const last = lines[lines.length - 1];
                    if (last) { _hapticTap(); updateCartItemQuantity(last.itemKey, -1); }
                });
                const num = document.createElement('span');
                num.className = 'wm-qty';
                step.appendChild(minus);
                step.appendChild(num);
                row.insertBefore(step, add);
                step.appendChild(add);
            }
            const num = step.querySelector('.wm-qty');
            if (num.textContent !== String(qty)) {
                num.textContent = String(qty);
                num.classList.remove('wm-pop'); void num.offsetWidth; num.classList.add('wm-pop');
            }
        } else if (step) {
            row.appendChild(add);
            step.remove();
        }
    });
}

// Pago con 2 botones grandes; el <select> de siempre queda escondido detrás y sigue siendo el
// que manda (updatePaymentFlowState / submitPaymentFlow no cambian).
function _wmPaymentCards(modal) {
    try {
        const select = modal.querySelector('#paymentMethodSelect');
        const field = select?.closest('.support-field');
        if (!select || !field) return;
        const cards = document.createElement('div');
        cards.className = 'wm-pays';
        cards.innerHTML = `
            <button type="button" class="wm-pay" data-v="efectivo"><span class="wm-pay-i">💵</span><b>Efectivo</b><small>Pagas al recibir</small></button>
            <button type="button" class="wm-pay" data-v="transferencia"><span class="wm-pay-i">🏦</span><b>Transferencia</b><small>Llave Bre-B · cualquier banco</small></button>`;
        field.hidden = true;
        field.parentNode.insertBefore(cards, field);
        cards.addEventListener('click', (e) => {
            const b = e.target.closest('.wm-pay');
            if (!b) return;
            _hapticTap();
            select.value = b.dataset.v;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            cards.querySelectorAll('.wm-pay').forEach((x) => x.classList.toggle('is-on', x === b));
        });
    } catch (_) { /* queda el select de siempre */ }
}

// Al abrir "Finaliza tu pedido": deja escogido Domicilio/Recoger y, si ya tenemos la ubicación,
// llena la dirección y pone el pin (sin volver a buscarla por texto). Devuelve true si llenó algo.
function _wmPrefillCheckout() {
    try {
        if (!checkoutInfoUI || !_wm || !_wm.ui) return false;
        if (_wm.mode === 'pickup') {
            checkoutInfoUI.fulfillmentType.value = 'pickup';
            updateCheckoutInfoModalState();
            return false;
        }
        const usingSaved = (checkoutInfoUI.savedAddresses || []).length > 0 && Number(checkoutInfoUI.selectedAddressIndex ?? -1) >= 0;
        if (usingSaved) return false;
        const src = _wm.loc || _wm.textOnly;
        if (!src || !checkoutInfoUI.address || checkoutInfoUI.address.value.trim()) return false;
        checkoutInfoUI.address.value = [
            [src.address, src.barrio].filter(Boolean).join(', '),
            src.extra,
            src.ref ? 'Ref: ' + src.ref : ''
        ].filter(Boolean).join(' · ');
        if (_wm.loc) {
            setCheckoutDeliveryLocation(Number(_wm.loc.latitude), Number(_wm.loc.longitude));
            _confirmCheckoutDeliveryLocation();
            initializeCheckoutDeliveryMap();
        }
        return true;
    } catch (_) {
        return false;
    }
}

function _wmInit() {
    _wmLoad();
    _wmBuildUI();
    _wmSync();
    _wmAutoAsk();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _wmInit); else _wmInit();
