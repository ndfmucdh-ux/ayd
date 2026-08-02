// AYD Health — i18n dictionary + helpers (es primary, en).
// Reactive language state lives in LanguageProvider.jsx (uses LanguageContext below).
import { createContext, useContext } from 'react';

export const LANGUAGES = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
];

export const DEFAULT_LANG = 'es';

// Stable category values (match Product.category enum) + display label keys.
export const CATEGORIES = [
  { value: 'All', labelKey: 'catAll' },
  { value: 'Energy', labelKey: 'catEnergy' },
  { value: 'Stress Relief', labelKey: 'catStressRelief' },
  { value: 'Sleep', labelKey: 'catSleep' },
  { value: 'Immunity', labelKey: 'catImmunity' },
  { value: 'Heart Health', labelKey: 'catHeartHealth' },
  { value: 'Prostate', labelKey: 'catProstate' },
  { value: 'Antioxidant', labelKey: 'catAntioxidant' },
  { value: 'Bone & Joint', labelKey: 'catBoneJoint' },
  { value: 'Digestive', labelKey: 'catDigestive' },
  { value: 'General Wellness', labelKey: 'catGeneralWellness' },
];

const translations = {
  es: {
    home: 'Inicio', shop: 'Tienda', learn: 'Aprender', profile: 'Perfil',
    loading: 'Cargando…', retry: 'Reintentar', back: 'Atrás', viewAll: 'Ver todo',
    featuredProducts: 'Productos Destacados',
    scienceBacked: 'Suplementos naturales respaldados por ciencia',
    discoverHarmony: 'Descubre tu Harmony Stack',
    quizSubtitle: 'Toma un cuestionario de 2 min para recomendaciones personalizadas con IA',
    harmonyWithNature: 'Armonía con la Naturaleza',
    harmonyQuote: '"Cada suplemento que formulamos comienza con una pregunta: ¿qué sabe ya la naturaleza? Nuestros científicos trabajan junto a herbolarios para ofrecer pureza sin compromisos."',
    exploreScience: 'Explora nuestra ciencia',
    banner1Title: 'Refuerzo de Inmunidad Primaveral', banner1Sub: 'Moringa + Vitamina C para tu resiliencia', banner1Cta: 'Ver Inmunidad',
    banner2Title: 'Verano Sin Estrés', banner2Sub: 'Ashwagandha 2100mg — estudiado clínicamente', banner2Cta: 'Ver Alivio de Estrés',
    banner3Title: 'Sueño Profundo Reparador', banner3Sub: 'Complejo de Magnesio para un descanso de calidad', banner3Cta: 'Ver Sueño',
    shopBrowse: 'Explorar', shopSmartRefill: 'Recarga Inteligente', shopBuildBundle: 'Arma tu Paquete',
    searchProducts: 'Buscar suplementos…',
    sortBy: 'Ordenar por', sortBestSellers: 'Más Vendidos', sortNewest: 'Más Recientes',
    sortPriceLow: 'Precio: Bajo–Alto', sortPriceHigh: 'Precio: Alto–Bajo', sortTopRated: 'Mejor Valorados',
    filters: 'Filtros', maxPrice: 'Precio máx: ${v}', myHealthGoals: 'Mis Metas de Salud', dietary: 'Dieta',
    dietVegan: 'Vegano', dietGlutenFree: 'Sin Gluten', dietNonGmo: 'No Transgénico', dietDairyFree: 'Sin Lácteos', dietSoyFree: 'Sin Soya',
    productsCount: '{n} producto{s}', noProducts: 'No se encontraron productos', noProductsSub: 'Prueba ajustar tus filtros',
    recommendedForYou: 'Recomendado para ti', customBundles: 'Paquetes personalizados',
    bestSeller: 'Más Vendido', newBadge: 'Nuevo', labTested: 'Probado en Lab.', subscribeSave: 'Suscríbete y Ahorra 15%',
    addToCart: 'Añadir al Carrito', added: 'Añadido', view: 'Ver', buy: 'Comprar',
    catAll: 'Todo', catEnergy: 'Energía', catStressRelief: 'Alivio del Estrés', catSleep: 'Sueño',
    catImmunity: 'Inmunidad', catHeartHealth: 'Salud del Corazón', catProstate: 'Próstata',
    catAntioxidant: 'Antioxidante', catBoneJoint: 'Huesos y Articulaciones', catDigestive: 'Digestivo', catGeneralWellness: 'Bienestar General',
    cartTitle: 'Carrito', emptyCart: 'Tu carrito está vacío', emptyCartSub: 'Descubre nuestros suplementos premium y comienza tu viaje de bienestar.',
    browseShop: 'Ir a la Tienda', subscriptionTag: 'Suscripción · 15% off', freeShippingMsg: 'Añade ${v} más para envío gratis',
    promoCode: 'Código promocional', apply: 'Aplicar', orderSummary: 'Resumen del Pedido',
    subtotal: 'Subtotal', shipping: 'Envío', discount: 'Descuento', total: 'Total', checkout: 'Pagar', freeShip: 'Gratis',
    promoDiscount: 'Descuento promocional', promoApplied: 'Código aplicado',
    checkoutTitle: 'Pago', stepAddress: 'Dirección', stepReview: 'Revisar y Pagar',
    shippingAddress: 'Dirección de Envío', fullName: 'Nombre Completo', addressLine1: 'Dirección (línea 1)',
    addressLine2: 'Dirección (línea 2, opcional)', city: 'Ciudad', zip: 'Código Postal', state: 'Estado', country: 'País',
    continueToPay: 'Continuar al Pago', paySecurely: 'Pagar de forma segura', redirecting: 'Redirigiendo a Stripe…',
    securePayment: 'Pago seguro con Stripe', secureSub: 'Tarjetas, Apple Pay, Google Pay — cifrado SSL de 256 bits',
    shippingTo: 'Enviar a', moreItems: '+{n} más artículos', successTitle: '¡Pago confirmado!',
    successSub: 'Tu pedido se realizó con éxito.', successMsg: 'Recibirás un correo de confirmación en breve. Rastrea tu pedido en la sección Pedidos de tu perfil.',
    backHome: 'Volver al Inicio', iframeBlocked: 'El pago solo funciona en la app publicada. Ábrela para completar el pago.',
    learnTitle: 'Aprender', learnSubtitle: 'Educación de bienestar respaldada por ciencia',
    learnSearch: 'Buscar artículos, guías…', featured: 'Destacado', allContent: 'Todo el Contenido', searchResults: 'Resultados',
    noContent: 'No se encontró contenido', typeAll: 'Todo', typeArticle: 'Artículo', typeVideo: 'Video', typeGuide: 'Guía', typeInfographic: 'Infografía',
    minRead: 'min',
    subsTitle: 'Mis Suscripciones', noActiveSubscriptions: 'Sin suscripciones activas', subscribeToSave: 'Suscríbete para ahorrar 15% en cada pedido',
    pause: 'Pausar', pauseMonth: 'Pausar un Mes', resume: 'Reanudar', frequency: 'Frecuencia', cancel: 'Cancelar',
    takeToday: 'Tomar hoy', taken: 'Tomado', next: 'Próxima', delivery: 'entrega',
    statusActive: 'Activa', statusPaused: 'Pausada', statusCancelled: 'Cancelada',
    ordersTitle: 'Historial de Pedidos', noOrders: 'Aún no hay pedidos', noOrdersSub: 'Empieza a comprar para ver tus pedidos aquí',
    itemsCount: '{n} artículo{s}', statusPending: 'Pendiente', statusConfirmed: 'Confirmado', statusProcessing: 'Procesando',
    statusShipped: 'Enviado', statusOutForDelivery: 'En Camino', statusDelivered: 'Entregado', statusCancelled: 'Cancelado',
    barcodeTitle: 'Escáner de Código de Barras', barcodeSubtitle: 'Escanea un código de barras de suplemento para ver si coincide con tu Harmony Stack',
    cameraOff: 'Cámara apagada', enableCamera: 'Activar Cámara', scanning: 'Escaneando…', scanBarcode: 'Escanear Código',
    enterManually: 'Ingresa el Código Manualmente', check: 'Verificar', viewProduct: 'Ver Producto', productNotFound: 'Producto No Encontrado',
    inStack: 'En tu Harmony Stack', notInStackTitle: 'No está en tu Harmony Stack', notInStackSub: 'Este suplemento no fue recomendado para tu perfil de salud, pero puede ser beneficioso.',
    scanAnother: 'Escanear Otro', cameraError: 'Permiso de cámara denegado. Permite el acceso o ingresa el código manualmente.',
    manualPlaceholder: 'ej. 012345678901', recentScans: 'Escaneos Recientes',
    itemsOf: '{n} de {m} artículo{s}', clearAll: 'Limpiar todo', scanSearch: 'Buscar productos escaneados…',
    dateRange: 'Rango de Fecha', dateAll: 'Todo', dateToday: 'Hoy', dateWeek: 'Esta semana', dateMonth: 'Este mes',
    category: 'Categoría', noScanHistory: 'Aún no hay historial', noScanHistorySub: 'Los productos escaneados aparecerán aquí',
    openScanner: 'Abrir Escáner', noMatches: 'Sin coincidencias', noMatchesSub: 'Prueba ajustar tus filtros', add: 'Añadir',
    healthTrackerTitle: 'Seguimiento de Salud', trackerSubtitle: 'Tendencia diaria de 30 días',
    pdfReport: 'Reporte PDF', generating: 'Generando…', energyScore: 'Energía /10', sleep: 'Sueño', activeSubs: 'Subs Activas',
    today: 'hoy', trend: 'tendencia', chartTitle: 'Tendencias de Salud de 30 Días',
    viewEnergy: 'Energía', viewSleep: 'Sueño', viewCombined: 'Combinado',
    chartEnergyDesc: 'Puntuación de energía /10 — se actualiza al marcar tus suplementos',
    chartSleepDesc: 'Horas de sueño por noche — meta: 8h', chartCombinedDesc: 'Energía, sueño y consumo de suplementos en 30 días',
    activeInputs: 'Suplementos Activos', activeBadge: 'Activa', daysLeft: '~{n}d restantes', pillsRemaining: 'pastillas restantes',
    takeCheckinHint: '✓ Marca tus suplementos arriba para mejorar tu energía hoy en tiempo real',
    trackerEmptyTitle: 'Sin suplementos registrados', trackerEmptySub: 'Suscríbete a productos para empezar a rastrear tu progreso',
    enableRemindersTitle: 'Activa recordatorios diarios', enableRemindersSub: 'Recibe notificaciones cuando sea hora de tomar tus suplementos',
    enable: 'Activar', remindersActive: 'Los recordatorios diarios están activos a las {time}',
    myProfile: 'Mi Perfil', streak: 'Racha', wellness: 'Bienestar', myHarmonyStack: 'Mi Harmony Stack',
    aiPersonalized: 'Recomendaciones personalizadas con IA', barcodeScanner: 'Escáner de Código de Barras',
    checkSupplement: 'Verifica si un suplemento encaja en tu stack', healthTracker: 'Seguimiento de Salud',
    energySleep: 'Energía y sueño vs consumo de suplementos', wishlist: 'Lista de Deseos', savedItems: 'artículos guardados',
    ordersAndSubs: 'Pedidos y Suscripciones', orderHistory: 'Historial de Pedidos', mySubscriptions: 'Mis Suscripciones',
    manageSubscriptions: 'Gestionar, pausar o cambiar', loyalty: 'Lealtad', loyaltyDashboard: 'Panel de Lealtad',
    recentOrders: 'Pedidos Recientes', loyaltyPoints: 'Puntos de Lealtad', pts: 'pts', guest: 'Invitado', member: 'Miembro',
    assistantTitle: 'Asistente AYD', assistantFab: 'Asistente de bienestar',
    assistantDisclaimer: 'Soy un asistente de IA, no un médico. Esta es información general de bienestar, no consejo médico. Consulta siempre con tu médico antes de añadir cualquier suplemento a tu rutina diaria, especialmente si estás embarazada, amamantando, tomando medicamentos o tienes alguna condición médica.',
    assistantPlaceholder: 'Cuéntanos qué quieres mejorar…', assistantSend: 'Enviar', assistantThinking: 'Pensando…',
    assistantWelcome: '¡Hola! Soy el asistente de bienestar de AYD. ¿Qué te gustaría mejorar hoy? Por ejemplo: sueño, energía, estrés o inmunidad.',
    suggestedTitle: 'Sugerido para ti', assistantError: 'No pude responder. Intenta de nuevo.', addToCartShort: 'Añadir',
    pdBack: 'Atrás', pdNotFound: 'Producto no encontrado', pdLabTested: 'Probado en Lab.',
    pdReviewsCount: '({n} reseñas)', pdBestSeller: 'Más Vendido', pdNew: 'Nuevo',
    pdSubscribeSave: 'Suscríbete y Ahorra 15%', pdSubscribeNote: 'Entregado mensualmente. Cancela o pausa cuando quieras.',
    pdAddToCart: 'Añadir al Carrito', pdAdding: 'Añadiendo…', pdAdded: '¡Añadido al Carrito!',
    pdTabBenefits: 'Beneficios', pdTabIngredients: 'Ingredientes', pdTabReviews: 'Reseñas',
    pdSuggestedUse: 'Uso Sugerido', pdWarnings: 'Advertencias', pdServingInfo: 'Tamaño por porción: {v} · {n} porciones',
    pdNoReviews: 'Aún no hay reseñas. ¡Sé el primero!', pdAnonymous: 'Anónimo', pdVerified: 'Compra Verificada',
    pdFdaDisclaimer: 'Estas declaraciones no han sido evaluadas por la Administración de Alimentos y Medicamentos. Este producto no está destinado a diagnosticar, tratar, curar ni prevenir ninguna enfermedad.',
    pdAlsoLike: 'También te puede gustar',
    srTitle: 'Recarga Inteligente', srSub: 'Stock bajo y compras frecuentes',
    srErrorTitle: 'No se pudieron cargar las recargas', srErrorSub: 'Algo salió mal. Intenta de nuevo.',
    srEmptyTitle: 'Aún no hay recargas', srEmptySub: 'Los artículos que compras a menudo aparecerán aquí.', srBrowse: 'Explorar Productos',
    srCritical: 'Crítico: quedan menos de 3 días', srLowSupply: 'Stock bajo: ~{n}d restantes', srReorder: 'Pedido {n}× — tu favorito', srAdd: 'Añadir',
    bcTitle: 'Arma tu Paquete', bcBadge: '{n}+ artículos = {p}% off',
    bcSub: 'Selecciona {n} o más vitaminas para el descuento de tu pack mensual de bienestar.',
    bcFilterPlaceholder: 'Filtrar vitaminas…', bcEmptyTitle: 'No se encontraron productos', bcEmptySub: 'Prueba otra búsqueda.',
    bcItems: '{n} artículo{s}', bcOff: '{p}% off', bcSave: 'Ahorra ${v}', bcMoreFor: 'Añade {n} más para {p}% off',
    bcAddBundle: 'Añadir Paquete', bcAdded: '¡Añadido!',
    recTitle: 'Recomendado para ti', recSub: 'Según tus metas de salud', recEditGoals: 'Editar metas',
    cbTitle: 'Paquetes Personalizados', cbForYou: 'Para ti', cbSub: 'Combinaciones curadas según tus metas de salud',
    cbProductsTotal: '{n} productos · ${v} total', cbSaved: 'Guardado', cbAddAll: 'Añadir todo al Carrito',
    bundleEnergyLabel: 'Paquete de Energía', bundleEnergyTip: 'Potencia tus mañanas con esta combinación sinérgica.',
    bundleStressLabel: 'Paquete de Calma y Enfoque', bundleStressTip: 'Relájate y afila tu mente.',
    bundleSleepLabel: 'Paquete de Sueño Profundo', bundleSleepTip: 'Apoya un sueño reparador de forma natural.',
    bundleImmunityLabel: 'Paquete de Escudo Inmunitario', bundleImmunityTip: 'Mantén tus defensas fuertes todo el año.',
    bundleHeartLabel: 'Paquete de Corazón y Vitalidad', bundleHeartTip: 'Apoya la salud cardiovascular a diario.',
    bundleProstateLabel: 'Paquete de Bienestar Masculino', bundleProstateTip: 'Apoyo específico para la salud del hombre.',
    bundleDefaultLabel: 'Paquete de Inicio de Bienestar', bundleDefaultTip: 'Una gran base integral para tu salud.',
  },
  en: {
    home: 'Home', shop: 'Shop', learn: 'Learn', profile: 'Profile',
    loading: 'Loading…', retry: 'Retry', back: 'Back', viewAll: 'View all',
    featuredProducts: 'Featured Products',
    scienceBacked: 'Science-backed natural supplements',
    discoverHarmony: 'Discover Your Harmony Stack',
    quizSubtitle: 'Take a 2-min quiz for AI-personalized supplement recommendations',
    harmonyWithNature: 'Harmony with Nature',
    harmonyQuote: '"Every supplement we formulate begins with a question: what does nature already know? Our scientists work hand-in-hand with herbalists to deliver purity without compromise."',
    exploreScience: 'Explore our science',
    banner1Title: 'Spring Immunity Boost', banner1Sub: 'Moringa + Vitamin C blend for resilience', banner1Cta: 'Shop Immunity',
    banner2Title: 'Stress-Free Summer', banner2Sub: 'Ashwagandha 2100mg — clinically studied', banner2Cta: 'Shop Stress Relief',
    banner3Title: 'Deep Restorative Sleep', banner3Sub: 'Magnesium Complex for quality rest', banner3Cta: 'Shop Sleep',
    shopBrowse: 'Browse', shopSmartRefill: 'Smart Refill', shopBuildBundle: 'Build Bundle',
    searchProducts: 'Search supplements…',
    sortBy: 'Sort by', sortBestSellers: 'Best Sellers', sortNewest: 'Newest',
    sortPriceLow: 'Price: Low–High', sortPriceHigh: 'Price: High–Low', sortTopRated: 'Top Rated',
    filters: 'Filters', maxPrice: 'Max Price: ${v}', myHealthGoals: 'My Health Goals', dietary: 'Dietary',
    dietVegan: 'Vegan', dietGlutenFree: 'Gluten-Free', dietNonGmo: 'Non-GMO', dietDairyFree: 'Dairy-Free', dietSoyFree: 'Soy-Free',
    productsCount: '{n} product{s}', noProducts: 'No products found', noProductsSub: 'Try adjusting your filters',
    recommendedForYou: 'Recommended for You', customBundles: 'Custom Bundles',
    bestSeller: 'Best Seller', newBadge: 'New', labTested: 'Lab Tested', subscribeSave: 'Subscribe & Save 15%',
    addToCart: 'Add to Cart', added: 'Added', view: 'View', buy: 'Buy',
    catAll: 'All', catEnergy: 'Energy', catStressRelief: 'Stress Relief', catSleep: 'Sleep',
    catImmunity: 'Immunity', catHeartHealth: 'Heart Health', catProstate: 'Prostate',
    catAntioxidant: 'Antioxidant', catBoneJoint: 'Bone & Joint', catDigestive: 'Digestive', catGeneralWellness: 'General Wellness',
    cartTitle: 'Cart', emptyCart: 'Your cart is empty', emptyCartSub: 'Discover our premium supplements and start your wellness journey.',
    browseShop: 'Browse Shop', subscriptionTag: 'Subscription · 15% off', freeShippingMsg: 'Add ${v} more for free shipping',
    promoCode: 'Promo code', apply: 'Apply', orderSummary: 'Order Summary',
    subtotal: 'Subtotal', shipping: 'Shipping', discount: 'Discount', total: 'Total', checkout: 'Checkout', freeShip: 'Free',
    promoDiscount: 'Promo discount', promoApplied: 'Code applied',
    checkoutTitle: 'Checkout', stepAddress: 'Address', stepReview: 'Review & Pay',
    shippingAddress: 'Shipping Address', fullName: 'Full Name', addressLine1: 'Address Line 1',
    addressLine2: 'Address Line 2 (optional)', city: 'City', zip: 'ZIP Code', state: 'State', country: 'Country',
    continueToPay: 'Continue to Payment', paySecurely: 'Pay Securely', redirecting: 'Redirecting to Stripe…',
    securePayment: 'Secure payment via Stripe', secureSub: 'Cards, Apple Pay, Google Pay — 256-bit SSL encryption',
    shippingTo: 'Shipping To', moreItems: '+{n} more items', successTitle: 'Payment Confirmed!',
    successSub: 'Your order has been placed successfully.', successMsg: "You'll receive a confirmation email shortly. Track your order in the Orders section of your profile.",
    backHome: 'Back to Home', iframeBlocked: 'Stripe checkout only works on the published app. Please open the published app to complete payment.',
    learnTitle: 'Learn', learnSubtitle: 'Science-backed wellness education',
    learnSearch: 'Search articles, guides…', featured: 'Featured', allContent: 'All Content', searchResults: 'Search Results',
    noContent: 'No content found', typeAll: 'All', typeArticle: 'Article', typeVideo: 'Video', typeGuide: 'Guide', typeInfographic: 'Infographic',
    minRead: 'min',
    subsTitle: 'My Subscriptions', noActiveSubscriptions: 'No active subscriptions', subscribeToSave: 'Subscribe to save 15% on every order',
    pause: 'Pause', pauseMonth: 'Pause for a Month', resume: 'Resume', frequency: 'Frequency', cancel: 'Cancel',
    takeToday: 'Take today', taken: 'Taken', next: 'Next', delivery: 'delivery',
    statusActive: 'Active', statusPaused: 'Paused', statusCancelled: 'Cancelled',
    ordersTitle: 'Order History', noOrders: 'No orders yet', noOrdersSub: 'Start shopping to see your orders here',
    itemsCount: '{n} item{s}', statusPending: 'Pending', statusConfirmed: 'Confirmed', statusProcessing: 'Processing',
    statusShipped: 'Shipped', statusOutForDelivery: 'Out for Delivery', statusDelivered: 'Delivered', statusCancelled: 'Cancelled',
    barcodeTitle: 'Barcode Scanner', barcodeSubtitle: 'Scan a supplement barcode to check if it matches your Harmony Stack',
    cameraOff: 'Camera off', enableCamera: 'Enable Camera', scanning: 'Scanning…', scanBarcode: 'Scan Barcode',
    enterManually: 'Enter Barcode Manually', check: 'Check', viewProduct: 'View Product', productNotFound: 'Product Not Found',
    inStack: 'In your Harmony Stack', notInStackTitle: 'Not in your Harmony Stack', notInStackSub: "This supplement wasn't recommended for your specific health profile, but it may still be beneficial.",
    scanAnother: 'Scan Another', cameraError: 'Camera permission denied. Please allow camera access or enter a barcode manually.',
    manualPlaceholder: 'e.g. 012345678901', recentScans: 'Recent Scans',
    itemsOf: '{n} of {m} item{s}', clearAll: 'Clear All', scanSearch: 'Search scanned products…',
    dateRange: 'Date Range', dateAll: 'All time', dateToday: 'Today', dateWeek: 'This week', dateMonth: 'This month',
    category: 'Category', noScanHistory: 'No scan history yet', noScanHistorySub: 'Scanned products will appear here',
    openScanner: 'Open Scanner', noMatches: 'No matches', noMatchesSub: 'Try adjusting your filters', add: 'Add',
    healthTrackerTitle: 'Health Tracker', trackerSubtitle: '30-day daily trend',
    pdfReport: 'PDF Report', generating: 'Generating…', energyScore: 'Energy /10', sleep: 'Sleep', activeSubs: 'Active Subs',
    today: 'today', trend: 'trend', chartTitle: '30-Day Health Trends',
    viewEnergy: 'Energy', viewSleep: 'Sleep', viewCombined: 'Combined',
    chartEnergyDesc: 'Energy score /10 — updated as you check in supplements',
    chartSleepDesc: 'Sleep hours per night — goal: 8h', chartCombinedDesc: 'Energy, sleep & supplement intake over 30 days',
    activeInputs: 'Active Supplement Inputs', activeBadge: 'Active', daysLeft: '~{n}d left', pillsRemaining: 'pills remaining',
    takeCheckinHint: "✓ Check in your supplements above to boost today's energy score in real time",
    trackerEmptyTitle: 'No supplements being tracked', trackerEmptySub: 'Subscribe to products to start tracking your health progress',
    enableRemindersTitle: 'Enable daily reminders', enableRemindersSub: "Get notified when it's time to take your supplements",
    enable: 'Enable', remindersActive: 'Daily supplement reminders are active at {time}',
    myProfile: 'My Profile', streak: 'Streak', wellness: 'Wellness', myHarmonyStack: 'My Harmony Stack',
    aiPersonalized: 'AI-personalized recommendations', barcodeScanner: 'Barcode Scanner',
    checkSupplement: 'Check if a supplement fits your stack', healthTracker: 'Health Tracker',
    energySleep: 'Energy & sleep vs supplement intake', wishlist: 'Wishlist', savedItems: 'saved items',
    ordersAndSubs: 'Orders & Subscriptions', orderHistory: 'Order History', mySubscriptions: 'My Subscriptions',
    manageSubscriptions: 'Manage, pause, or swap', loyalty: 'Loyalty', loyaltyDashboard: 'Loyalty Dashboard',
    recentOrders: 'Recent Orders', loyaltyPoints: 'Loyalty Points', pts: 'pts', guest: 'Guest', member: 'Member',
    assistantTitle: 'AYD Assistant', assistantFab: 'Wellness assistant',
    assistantDisclaimer: "I'm an AI assistant, not a physician. This is general wellness information, not medical advice. Always consult your doctor before adding any supplement to your daily routine, especially if you are pregnant, nursing, taking medication, or have a medical condition.",
    assistantPlaceholder: 'Tell us what you want to improve…', assistantSend: 'Send', assistantThinking: 'Thinking…',
    assistantWelcome: "Hi! I'm the AYD wellness assistant. What would you like to improve today? For example: sleep, energy, stress, or immunity.",
    suggestedTitle: 'Suggested for you', assistantError: 'I could not respond. Please try again.', addToCartShort: 'Add',
    pdBack: 'Back', pdNotFound: 'Product not found', pdLabTested: 'Lab Tested',
    pdReviewsCount: '({n} reviews)', pdBestSeller: 'Best Seller', pdNew: 'New',
    pdSubscribeSave: 'Subscribe & Save 15%', pdSubscribeNote: 'Delivered monthly. Cancel or pause anytime.',
    pdAddToCart: 'Add to Cart', pdAdding: 'Adding…', pdAdded: 'Added to Cart!',
    pdTabBenefits: 'Benefits', pdTabIngredients: 'Ingredients', pdTabReviews: 'Reviews',
    pdSuggestedUse: 'Suggested Use', pdWarnings: 'Warnings', pdServingInfo: 'Serving Size: {v} · {n} servings',
    pdNoReviews: 'No reviews yet. Be the first!', pdAnonymous: 'Anonymous', pdVerified: 'Verified Purchase',
    pdFdaDisclaimer: 'These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.',
    pdAlsoLike: 'You May Also Like',
    srTitle: 'Smart Refill', srSub: 'Low stock & frequent buys',
    srErrorTitle: "Couldn't load refills", srErrorSub: 'Something went wrong. Please try again.',
    srEmptyTitle: 'No refills yet', srEmptySub: 'Items you buy often will appear here.', srBrowse: 'Browse Products',
    srCritical: 'Critical: < 3 days left', srLowSupply: 'Low supply: ~{n}d remaining', srReorder: 'Ordered {n}× — your go-to', srAdd: 'Add',
    bcTitle: 'Build Your Bundle', bcBadge: '{n}+ items = {p}% off',
    bcSub: 'Select {n} or more vitamins for your monthly wellness pack discount.',
    bcFilterPlaceholder: 'Filter vitamins...', bcEmptyTitle: 'No products found', bcEmptySub: 'Try a different search.',
    bcItems: '{n} item{s}', bcOff: '{p}% off', bcSave: 'Save ${v}', bcMoreFor: 'Add {n} more for {p}% off',
    bcAddBundle: 'Add Bundle', bcAdded: 'Added!',
    recTitle: 'Recommended for You', recSub: 'Based on your health goals', recEditGoals: 'Edit goals',
    cbTitle: 'Custom Bundles', cbForYou: 'For You', cbSub: 'Curated combos based on your health goals',
    cbProductsTotal: '{n} products · ${v} total', cbSaved: 'Saved', cbAddAll: 'Add All to Cart',
    bundleEnergyLabel: 'Energy Boost Bundle', bundleEnergyTip: 'Power up your mornings with this synergistic stack.',
    bundleStressLabel: 'Calm & Focus Bundle', bundleStressTip: 'Wind down and sharpen your mind.',
    bundleSleepLabel: 'Deep Sleep Bundle', bundleSleepTip: 'Support restorative sleep naturally.',
    bundleImmunityLabel: 'Immunity Shield Bundle', bundleImmunityTip: 'Keep your defenses strong all year.',
    bundleHeartLabel: 'Heart & Vitality Bundle', bundleHeartTip: 'Support cardiovascular wellness daily.',
    bundleProstateLabel: "Men's Wellness Bundle", bundleProstateTip: "Targeted support for men's health.",
    bundleDefaultLabel: 'Wellness Starter Bundle', bundleDefaultTip: 'A great all-around foundation for your health.',
  },
};

export function getTranslation(lang) {
  return translations[lang] || translations[DEFAULT_LANG];
}

// Reactive language context (provider in LanguageProvider.jsx)
export const LanguageContext = createContext({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: translations[DEFAULT_LANG],
});

export function useLanguage() {
  return useContext(LanguageContext).lang;
}

export function useT() {
  return useContext(LanguageContext).t;
}

// Legacy non-reactive setter (kept for safety; new UI uses context setLang)
export function setLanguage(lang) {
  try { localStorage.setItem('ayd_lang', lang); } catch {}
  window.location.reload();
}

// Display label for a stable category value in the current language.
export function categoryLabel(lang, value) {
  const c = CATEGORIES.find(c => c.value === value);
  if (!c) return value || '';
  return getTranslation(lang)[c.labelKey] || value || '';
}

// Language-aware product field: use _en variant in EN if present, else Spanish value.
export function localizedField(product, field, lang) {
  if (!product) return '';
  if (lang === 'en') {
    const enVal = product[`${field}_en`];
    if (enVal && String(enVal).trim()) return enVal;
  }
  const val = product[field];
  return val == null ? '' : val;
}

// Simple interpolation: fmt(t.maxPrice, { v: 10 })
export function fmt(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));
}