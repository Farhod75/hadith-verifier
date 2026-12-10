// ============================================================
// HADITH VERIFIER — Internationalization (i18n)
// App UI translations for EN, UZ Latin, UZ Cyrillic, RU, AR, TJ
// ============================================================

export type AppLang = 'en' | 'uz_latin' | 'uz_cyrillic' | 'ru' | 'ar' | 'tj'

export const APP_LANGUAGES = [
  { code: 'en'          as AppLang, label: 'English',   flag: 'GB', dir: 'ltr' },
  { code: 'uz_latin'    as AppLang, label: "O'zbek",    flag: 'UZ', dir: 'ltr' },
  { code: 'uz_cyrillic' as AppLang, label: 'Ўзбек',     flag: 'UZ', dir: 'ltr' },
  { code: 'ru'          as AppLang, label: 'Русский',   flag: 'RU', dir: 'ltr' },
  // P462: Arabic removed from the language menu (operator 2026-12-04). The 'ar' translations stay for now.
  { code: 'tj'          as AppLang, label: 'Тоҷикӣ',   flag: 'TJ', dir: 'ltr' },
]

export type Translations = {
  // Header
  appName: string
  appSubtitle: string
  // P463: speech input and read-aloud labels
  speakBtn: string
  stopBtn: string
  speakTitle: string
  stopTitle: string
  micDenied: string
  micNoSpeech: string
  micNetwork: string
  listenAnalysis: string
  listenComment: string
  listenArabic: string

  // Tabs
  tabAnalyze: string
  tabDua: string
  tabSources: string
  tabAdmin: string
  tabSearch: string

  // Stats
  statChecked: string
  statFlagged: string
  statAuthentic: string

  // Analyze tab
  pasteText: string
  uploadScreenshot: string
  pastePostContent: string
  postPlaceholder: string
  intro: string
  emptyHint: string
  dragDrop: string
  tryLabel: string
  exampleFabricated: string
  exampleChain: string
  exampleAuthentic: string
  analyzePost: string
  analyzeScreenshot: string
  analyzing: string
  readingImage: string
  clear: string
  replyIn: string

  // Results
  extractedFromScreenshot: string
  highConfidence: string
  mediumConfidence: string
  lowConfidence: string
  redFlagsDetected: string
  authenticScholarshipSays: string
  verifiedSources: string
  readyToPost: string
  copyComment: string
  copied: string
  viewInAdminQueue: string

  // Verdict labels
  verdictFabricated: string
  verdictWeak: string
  verdictAuthentic: string
  verdictUnclear: string
  verdictNoHadith: string

  // Dua corrector
  duaCorrectorTitle: string
  duaCorrectorSubtitle: string
  duaPlaceholder: string
  exampleWrongOrder: string
  exampleArabicOnly: string
  exampleTransliteration: string
  checkDua: string
  checking: string
  errorsFound: string
  correctArabic: string
  copyArabic: string
  transliterations: string
  meaning: string
  correctionComments: string
  duaCorrect: string
  duaHasErrors: string
  duaUnknown: string
  source: string

  // Sources tab
  tier1Title: string
  tier2Title: string
  tier3Title: string
  sourceAuthorityNote: string
  notFatwa: string
  installApp: string

  // Admin tab
  flaggedPostsQueue: string
  refresh: string
  noFlaggedPosts: string
  adminPolicy: string
  // P364: admin sign-in
  adminLoginTitle: string
  adminPasswordPlaceholder: string
  adminSignIn: string
  adminWrongPassword: string
  adminNotConfigured: string
  adminLogout: string
  copyBtn: string
  reportBtn: string
  dismissBtn: string
  reportInstruction: string

  // Remove image
  removeImage: string
  addScreenshot: string   // P475
  screenshotsHint: string
  extraTextPlaceholder: string

  // Search tab
  searchTitle: string
  searchPlaceholder: string
  searchBtn: string
  searchAllTags: string
  searchAllGrades: string
  searchPopular: string
  searchNoResults: string
  searchFound: string
  searchVerifyHadith: string
  searchViewSource: string
  searchListen: string
  searchClearFilters: string
  // Add to Translations type:
  searchGradeSahih: string
  searchGradeHasan: string
  searchGradeDaif: string
}

const translations: Record<AppLang, Translations> = {

  // ─── ENGLISH ──────────────────────────────────────────────
  en: {
    appName: 'Hadith Verifier',
    appSubtitle: 'Hadith authentication · Dua corrector · EN · UZ · RU · TJ',
    speakBtn: 'Speak',
    stopBtn: 'Stop',
    speakTitle: 'Tap to speak',
    stopTitle: 'Stop recording',
    micDenied: 'Microphone access denied. Please allow mic access.',
    micNoSpeech: 'No speech detected. Try again.',
    micNetwork: 'Network error. Check your connection.',
    listenAnalysis: 'Listen to analysis',
    listenComment: 'Listen to comment',
    listenArabic: 'Listen in Arabic',
    tabAnalyze: 'Analyze post',
    tabDua: 'Dua corrector',
    tabSources: 'Sources',
    tabAdmin: 'Admin queue',
    tabSearch: 'Search',
    statChecked: 'Checked',
    statFlagged: 'Flagged',
    statAuthentic: 'Authentic',
    pasteText: 'Paste text',
    uploadScreenshot: 'Upload screenshot',
    pastePostContent: 'Paste post content',
    postPlaceholder: 'Paste Facebook, Instagram, or WhatsApp post text — any language (Uzbek, Arabic, Russian, English...)',
    intro: 'Paste a post or upload a screenshot — we check whether the hadith in it is authentic and give you a ready reply.',
    emptyHint: 'Paste the post text or upload a screenshot first.',
    dragDrop: 'Or drag & drop a screenshot · Click to browse',
    tryLabel: 'Try:',
    exampleFabricated: 'Fabricated (Uzbek)',
    exampleChain: 'Chain message',
    exampleAuthentic: 'Authentic',
    analyzePost: 'Analyze post',
    analyzeScreenshot: 'Analyze screenshot',
    analyzing: 'Analyzing...',
    readingImage: 'Reading image...',
    clear: 'Clear',
    replyIn: 'Reply in:',
    extractedFromScreenshot: 'Text extracted from screenshot',
    highConfidence: 'high confidence',
    mediumConfidence: 'medium confidence',
    lowConfidence: 'low confidence',
    redFlagsDetected: 'Red flags detected',
    authenticScholarshipSays: 'Authentic scholarship says',
    verifiedSources: 'Verified sources',
    readyToPost: 'Ready-to-post comment',
    copyComment: 'Copy comment',
    copied: 'Copied!',
    viewInAdminQueue: 'View in admin queue →',
    verdictFabricated: 'Fabricated hadith',
    verdictWeak: 'Weak / unverified',
    verdictAuthentic: 'Authentic',
    verdictUnclear: 'Needs verification',
    verdictNoHadith: 'No hadith found',
    duaCorrectorTitle: 'Dua corrector',
    duaCorrectorSubtitle: 'Checks Arabic word order, diacritics, and transliteration errors. Provides correct text in 4 scripts.',
    duaPlaceholder: 'Paste Arabic dua text, transliteration, or both — any script (Arabic, Cyrillic, Latin)...',
    exampleWrongOrder: 'Wrong order (like Reel)',
    exampleArabicOnly: 'Arabic only',
    exampleTransliteration: 'Transliteration',
    checkDua: 'Check dua',
    checking: 'Checking...',
    errorsFound: 'Errors found',
    correctArabic: 'Corrected Arabic with diacritics',
    copyArabic: 'Copy Arabic',
    transliterations: 'Transliterations — 4 scripts',
    meaning: 'Meaning / Translation',
    correctionComments: 'Ready-to-post correction comments',
    duaCorrect: 'Correct dua',
    duaHasErrors: 'Errors found',
    duaUnknown: 'Unknown dua',
    source: 'Source',
    tier1Title: 'Tier 1 — Primary collections (highest authority)',
    tier2Title: 'Tier 2 — Scholarly bodies',
    tier3Title: 'Tier 3 — Supporting sources',
    sourceAuthorityNote: 'AI prioritizes: Dorar.net → Sunnah.com → IslamQA → HadeethEnc',
    notFatwa: 'This is an automated check, not a fatwa. For a ruling, ask a qualified scholar.',
    installApp: 'Install app',
    flaggedPostsQueue: 'Flagged posts queue',
    refresh: 'Refresh',
    noFlaggedPosts: 'No flagged posts yet. Analyze posts to populate the queue.',
    adminPolicy: 'Admin policy: AI flags, humans decide. Never auto-delete or auto-ban.',
    adminLoginTitle: 'Admin queue is for moderators. Sign in to continue.',
    adminPasswordPlaceholder: 'Admin password',
    adminSignIn: 'Sign in',
    adminWrongPassword: 'Wrong password',
    adminNotConfigured: 'Admin sign-in is not configured on this server',
    adminLogout: 'Log out',
    copyBtn: 'Copy',
    reportBtn: 'Report',
    dismissBtn: 'Dismiss',
    reportInstruction: 'Open Facebook → find post → 3 dots → Report → False information',
    removeImage: 'Remove',
    addScreenshot: '+ Add',
    screenshotsHint: 'Up to 4 screenshots of one post - read together',
    extraTextPlaceholder: 'Text from the post (optional)',
    searchTitle: 'Search Authenticated Hadith Library',
    searchPlaceholder: 'Search by keyword, narrator, or collection...',
    searchBtn: 'Search',
    searchAllTags: 'All tags',
    searchAllGrades: 'All grades',
    searchPopular: 'Popular:',
    searchNoResults: 'No hadiths found. Try different keywords or tags.',
    searchFound: 'hadith found',
    searchVerifyHadith: 'Verify this hadith',
    searchViewSource: 'View source ↗',
    searchListen: 'Listen',
    searchClearFilters: 'Clear filters',
    searchGradeSahih: 'Sahih ✅',
    searchGradeHasan: 'Hasan 🟡',
    searchGradeDaif: "Da'if ⚠️",
  },

  // ─── UZBEK LATIN ──────────────────────────────────────────
  uz_latin: {
    appName: 'Hadis Tekshiruvchi',
    appSubtitle: 'Hadis autentifikatsiyasi · Duo tuzatuvchi · UZ · RU · EN · TJ',
    speakBtn: 'Gapirish',
    stopBtn: 'Toʻxtatish',
    speakTitle: 'Gapirish uchun bosing',
    stopTitle: 'Yozishni toʻxtatish',
    micDenied: 'Mikrofonga ruxsat berilmadi. Ruxsat bering.',
    micNoSpeech: 'Ovoz aniqlanmadi. Qayta urinib koʻring.',
    micNetwork: 'Tarmoq xatosi. Internetni tekshiring.',
    listenAnalysis: 'Tahlilni tinglash',
    listenComment: 'Izohni tinglash',
    listenArabic: 'Arabchada tinglash',
    tabAnalyze: 'Postni tahlil qilish',
    tabDua: 'Duo tuzatuvchi',
    tabSources: 'Manbalar',
    tabAdmin: 'Admin navbati',
    tabSearch: 'Qidiruv',
    statChecked: 'Tekshirildi',
    statFlagged: 'Belgilandi',
    statAuthentic: 'Sahih',
    pasteText: 'Matn joylashtiring',
    uploadScreenshot: 'Skrinshot yuklang',
    pastePostContent: 'Post matnini joylashtiring',
    postPlaceholder: "Facebook, Instagram yoki WhatsApp post matnini joylashtiring — istalgan tilda (o'zbekcha, arabcha, ruscha, inglizcha...)",
    intro: 'Postni joylashtiring yoki skrinshot yuklang — undagi hadis sahihmi, tekshiramiz va tayyor javob beramiz.',
    emptyHint: 'Avval post matnini joylashtiring yoki skrinshot yuklang.',
    dragDrop: "Yoki skrinshotni shu yerga tashlang · Ko'rish uchun bosing",
    tryLabel: "Sinab ko'ring:",
    exampleFabricated: "Uydirma (o'zbekcha)",
    exampleChain: 'Zanjir xabar',
    exampleAuthentic: 'Sahih hadis',
    analyzePost: 'Postni tahlil qilish',
    analyzeScreenshot: 'Skrinshotni tahlil qilish',
    analyzing: 'Tahlil qilinmoqda...',
    readingImage: "Rasm o'qilmoqda...",
    clear: 'Tozalash',
    replyIn: 'Javob tili:',
    extractedFromScreenshot: 'Skrinshotdan ajratib olingan matn',
    highConfidence: 'yuqori ishonchlilik',
    mediumConfidence: "o'rtacha ishonchlilik",
    lowConfidence: 'past ishonchlilik',
    redFlagsDetected: 'Xavf belgilari aniqlandi',
    authenticScholarshipSays: 'Sahih ilm nima deydi',
    verifiedSources: 'Tasdiqlangan manbalar',
    readyToPost: 'Joylashtirga tayyor izoh',
    copyComment: 'Izohni nusxalash',
    copied: 'Nusxalandi!',
    viewInAdminQueue: "Admin navbatida ko'rish →",
    verdictFabricated: 'Uydirma hadis',
    verdictWeak: 'Zaif / tasdiqlanmagan',
    verdictAuthentic: 'Sahih',
    verdictUnclear: 'Tekshirish kerak',
    verdictNoHadith: 'Hadis topilmadi',
    duaCorrectorTitle: 'Duo tuzatuvchi',
    duaCorrectorSubtitle: "Arabcha so'zlar tartibini, harakat belgilarini va transkripsiya xatolarini tekshiradi.",
    duaPlaceholder: 'Arabcha duo matnini yoki transkriptsiyasini joylashtiring...',
    exampleWrongOrder: "Noto'g'ri tartib (Reel kabi)",
    exampleArabicOnly: 'Faqat arabcha',
    exampleTransliteration: 'Transkriptsiya',
    checkDua: 'Duoni tekshirish',
    checking: 'Tekshirilmoqda...',
    errorsFound: 'Xatolar topildi',
    correctArabic: 'Tuzatilgan arabcha (harakat belgilari bilan)',
    copyArabic: 'Arabchani nusxalash',
    transliterations: 'Transkriptsiyalar — 4 yozuv',
    meaning: "Ma'no / Tarjima",
    correctionComments: 'Tuzatish izohlari',
    duaCorrect: "To'g'ri duo",
    duaHasErrors: 'Xatolar bor',
    duaUnknown: "Noma'lum duo",
    source: 'Manba',
    tier1Title: "1-daraja — Asosiy to'plamlar (eng yuqori obro')",
    tier2Title: '2-daraja — Olimlik fatvo organlari',
    tier3Title: "3-daraja — Qo'shimcha manbalar",
    sourceAuthorityNote: "Sun'iy intellekt quyidagi tartibda tekshiradi: Dorar.net → Sunnah.com → IslamQA → HadeethEnc",
    notFatwa: 'Bu avtomatik tekshiruv, fatvo emas. Hukm uchun ilmli ulamoga murojaat qiling.',
    installApp: 'Ilovani oʻrnatish',
    flaggedPostsQueue: 'Belgilangan postlar navbati',
    refresh: 'Yangilash',
    noFlaggedPosts: "Hali belgilangan postlar yo'q.",
    adminPolicy: "Admin siyosati: Sun'iy intellekt belgilaydi, odamlar qaror qiladi.",
    adminLoginTitle: 'Admin navbati moderatorlar uchun. Davom etish uchun kiring.',
    adminPasswordPlaceholder: 'Admin paroli',
    adminSignIn: 'Kirish',
    adminWrongPassword: "Parol noto'g'ri",
    adminNotConfigured: 'Bu serverda admin kirishi sozlanmagan',
    adminLogout: 'Chiqish',
    copyBtn: 'Nusxalash',
    reportBtn: 'Shikoyat',
    dismissBtn: "O'tkazib yuborish",
    reportInstruction: "Facebookni oching → postni toping → 3 nuqta → Shikoyat → Yolg'on ma'lumot",
    removeImage: "O'chirish",
    addScreenshot: "+ Qo'shish",
    screenshotsHint: "Bitta postning 4 tagacha skrinshoti - birga o'qiladi",
    extraTextPlaceholder: 'Post matni (ixtiyoriy)',
    searchTitle: 'Tasdiqlangan Hadislar Kutubxonasini Qidirish',
    searchPlaceholder: 'Kalit so\'z, rowi yoki to\'plam bo\'yicha qidiring...',
    searchBtn: 'Qidirish',
    searchAllTags: 'Barcha teglar',
    searchAllGrades: 'Barcha darajalar',
    searchPopular: 'Mashhur:',
    searchNoResults: 'Hadis topilmadi. Boshqa kalit so\'z yoki teglarni sinab ko\'ring.',
    searchFound: 'hadis topildi',
    searchVerifyHadith: 'Hadisni tekshirish',
    searchViewSource: 'Manbani ko\'rish ↗',
    searchListen: 'Tinglash',
    searchClearFilters: 'Filtrlarni tozalash',
    searchGradeSahih: 'Sahih ✅',
    searchGradeHasan: 'Hasan 🟡',
    searchGradeDaif: "Zaif ⚠️",
  },

  // ─── UZBEK CYRILLIC ───────────────────────────────────────
  uz_cyrillic: {
    appName: 'Ҳадис Текширувчи',
    appSubtitle: 'Ҳадис аутентификацияси · Дуо тузатувчи · ЎЗ · РУ · ИН · ТЖ',
    speakBtn: 'Гапириш',
    stopBtn: 'Тўхтатиш',
    speakTitle: 'Гапириш учун босинг',
    stopTitle: 'Ёзишни тўхтатиш',
    micDenied: 'Микрофонга рухсат берилмади. Рухсат беринг.',
    micNoSpeech: 'Овоз аниқланмади. Қайта уриниб кўринг.',
    micNetwork: 'Тармоқ хатоси. Интернетни текширинг.',
    listenAnalysis: 'Таҳлилни тинглаш',
    listenComment: 'Изоҳни тинглаш',
    listenArabic: 'Арабчада тинглаш',
    tabAnalyze: 'Постни таҳлил қилиш',
    tabDua: 'Дуо тузатувчи',
    tabSources: 'Манбалар',
    tabAdmin: 'Админ навбати',
    tabSearch: 'Қидирув',
    statChecked: 'Текширилди',
    statFlagged: 'Белгиланди',
    statAuthentic: 'Саҳиҳ',
    pasteText: 'Матн жойлаштиринг',
    uploadScreenshot: 'Скриншот юкланг',
    pastePostContent: 'Пост матнини жойлаштиринг',
    postPlaceholder: 'Facebook, Instagram ёки WhatsApp пост матнини жойлаштиринг — исталган тилда (Ўзбекча, арабча, русча, инглизча...)',
    intro: 'Постни жойлаштиринг ёки скриншот юкланг — ундаги ҳадис саҳиҳми, текширамиз ва тайёр жавоб берамиз.',
    emptyHint: 'Аввал пост матнини жойлаштиринг ёки скриншот юкланг.',
    dragDrop: 'Ёки скриншотни шу ерга ташланг · Кўриш учун босинг',
    tryLabel: 'Синаб кўринг:',
    exampleFabricated: 'Уйдирма (ўзбекча)',
    exampleChain: 'Занжир хабар',
    exampleAuthentic: 'Саҳиҳ ҳадис',
    analyzePost: 'Постни таҳлил қилиш',
    analyzeScreenshot: 'Скриншотни таҳлил қилиш',
    analyzing: 'Таҳлил қилинмоқда...',
    readingImage: 'Расм ўқилмоқда...',
    clear: 'Тозалаш',
    replyIn: 'Жавоб тили:',
    extractedFromScreenshot: 'Скриншотдан ажратиб олинган матн',
    highConfidence: 'юқори ишончлилик',
    mediumConfidence: 'ўртача ишончлилик',
    lowConfidence: 'паст ишончлилик',
    redFlagsDetected: 'Ҳавф белгилари аниқланди',
    authenticScholarshipSays: 'Саҳиҳ илм нима дейди',
    verifiedSources: 'Тасдиқланган манбалар',
    readyToPost: 'Жойлаштирга тайёр изоҳ',
    copyComment: 'Изоҳни нусхалаш',
    copied: 'Нусхаланди!',
    viewInAdminQueue: 'Админ навбатида кўриш →',
    verdictFabricated: 'Уйдирма ҳадис',
    verdictWeak: 'Заиф / тасдиқланмаган',
    verdictAuthentic: 'Саҳиҳ',
    verdictUnclear: 'Текшириш керак',
    verdictNoHadith: 'Ҳадис топилмади',
    duaCorrectorTitle: 'Дуо тузатувчи',
    duaCorrectorSubtitle: 'Арабча сўзлар тартибини, ҳаракат белгиларини ва транскрипция хатоларини текширади.',
    duaPlaceholder: 'Арабча дуо матнини ёки транскрипциясини жойлаштиринг...',
    exampleWrongOrder: 'Нотўғри тартиб (Reel каби)',
    exampleArabicOnly: 'Фақат арабча',
    exampleTransliteration: 'Транскрипция',
    checkDua: 'Дуони текшириш',
    checking: 'Текширилмоқда...',
    errorsFound: 'Хатолар топилди',
    correctArabic: 'Тузатилган арабча (ҳаракат белгилари билан)',
    copyArabic: 'Арабчани нусхалаш',
    transliterations: 'Транскрипциялар — 4 ёзув',
    meaning: 'Маъно / Таржима',
    correctionComments: 'Тузатиш изоҳлари',
    duaCorrect: 'Тўғри дуо',
    duaHasErrors: 'Хатолар бор',
    duaUnknown: 'Номаълум дуо',
    source: 'Манба',
    tier1Title: '1-Даража — Асосий тўпламлар',
    tier2Title: '2-Даража — Олимлик фатво органлари',
    tier3Title: '3-Даража — Қўшимча манбалар',
    sourceAuthorityNote: 'Сунъий интеллект қуйидаги тартибда текширади: Dorar.net → Sunnah.com → IslamQA → HadeethEnc',
    notFatwa: 'Бу автоматик текширув, фатво эмас. Ҳукм учун илмли уламога мурожаат қилинг.',
    installApp: 'Иловани ўрнатиш',
    flaggedPostsQueue: 'Белгиланган постлар навбати',
    refresh: 'Янгилаш',
    noFlaggedPosts: 'Ҳали белгиланган постлар йўқ.',
    adminPolicy: 'Админ сиёсати: Сунъий интеллект белгилайди, одамлар қарор қилади.',
    adminLoginTitle: 'Админ навбати модераторлар учун. Давом этиш учун киринг.',
    adminPasswordPlaceholder: 'Админ пароли',
    adminSignIn: 'Кириш',
    adminWrongPassword: 'Парол нотўғри',
    adminNotConfigured: 'Бу серверда админ кириши созланмаган',
    adminLogout: 'Чиқиш',
    copyBtn: 'Нусхалаш',
    reportBtn: 'Шикоят',
    dismissBtn: 'Ўтказиб юбориш',
    reportInstruction: 'Facebookни очинг → постни топинг → 3 нуқта → Шикоят → Ёлғон маълумот',
    removeImage: 'Ўчириш',
    addScreenshot: '+ Қўшиш',
    screenshotsHint: 'Битта постнинг 4 тагача скриншоти - бирга ўқилади',
    extraTextPlaceholder: 'Пост матни (ихтиёрий)',
    searchTitle: 'Тасдиқланган Ҳадислар Кутубхонасини Қидириш',
    searchPlaceholder: 'Калит сўз, ровий ёки тўплам бўйича қидиринг...',
    searchBtn: 'Қидириш',
    searchAllTags: 'Барча тегlar',
    searchAllGrades: 'Барча даражалар',
    searchPopular: 'Машҳур:',
    searchNoResults: 'Ҳадис топилмади. Бошқа калит сўз ёки тегларни синаб кўринг.',
    searchFound: 'ҳадис топилди',
    searchVerifyHadith: 'Ҳадисни текшириш',
    searchViewSource: 'Манбани кўриш ↗',
    searchListen: 'Тинглаш',
    searchClearFilters: 'Фильтрларни тозалаш',
    searchGradeSahih: 'Саҳиҳ ✅',
    searchGradeHasan: 'Ҳасан 🟡',
    searchGradeDaif: 'Заиф ⚠️',
  },

  // ─── RUSSIAN ──────────────────────────────────────────────
  ru: {
    appName: 'Верификатор Хадисов',
    appSubtitle: 'Аутентификация хадисов · Корректор дуа · RU · UZ · EN · TJ',
    speakBtn: 'Говорить',
    stopBtn: 'Стоп',
    speakTitle: 'Нажмите, чтобы говорить',
    stopTitle: 'Остановить запись',
    micDenied: 'Нет доступа к микрофону. Разрешите доступ.',
    micNoSpeech: 'Речь не распознана. Попробуйте ещё раз.',
    micNetwork: 'Ошибка сети. Проверьте подключение.',
    listenAnalysis: 'Прослушать анализ',
    listenComment: 'Прослушать комментарий',
    listenArabic: 'Прослушать на арабском',
    tabAnalyze: 'Анализ поста',
    tabDua: 'Корректор дуа',
    tabSources: 'Источники',
    tabAdmin: 'Очередь модератора',
    tabSearch: 'Поиск',
    statChecked: 'Проверено',
    statFlagged: 'Помечено',
    statAuthentic: 'Достоверно',
    pasteText: 'Вставить текст',
    uploadScreenshot: 'Загрузить скриншот',
    pastePostContent: 'Вставьте текст поста',
    postPlaceholder: 'Вставьте текст поста из Facebook, Instagram или WhatsApp — на любом языке (узбекский, арабский, русский, английский...)',
    intro: 'Вставьте пост или загрузите скриншот — проверим, достоверен ли хадис, и дадим готовый ответ.',
    emptyHint: 'Сначала вставьте текст поста или загрузите скриншот.',
    dragDrop: 'Или перетащите скриншот сюда · Нажмите для выбора файла',
    tryLabel: 'Попробуйте:',
    exampleFabricated: 'Выдуманный (узбекский)',
    exampleChain: 'Цепное сообщение',
    exampleAuthentic: 'Достоверный хадис',
    analyzePost: 'Анализировать пост',
    analyzeScreenshot: 'Анализировать скриншот',
    analyzing: 'Анализируется...',
    readingImage: 'Читается изображение...',
    clear: 'Очистить',
    replyIn: 'Ответ на:',
    extractedFromScreenshot: 'Текст извлечён из скриншота',
    highConfidence: 'высокая уверенность',
    mediumConfidence: 'средняя уверенность',
    lowConfidence: 'низкая уверенность',
    redFlagsDetected: 'Обнаружены признаки подделки',
    authenticScholarshipSays: 'Что говорит достоверная наука',
    verifiedSources: 'Проверенные источники',
    readyToPost: 'Готовый комментарий',
    copyComment: 'Копировать комментарий',
    copied: 'Скопировано!',
    viewInAdminQueue: 'Просмотреть в очереди →',
    verdictFabricated: 'Выдуманный хадис',
    verdictWeak: 'Слабый / непроверенный',
    verdictAuthentic: 'Достоверный',
    verdictUnclear: 'Требует проверки',
    verdictNoHadith: 'Хадис не найден',
    duaCorrectorTitle: 'Корректор дуа',
    duaCorrectorSubtitle: 'Проверяет порядок слов на арабском, огласовки и ошибки транслитерации.',
    duaPlaceholder: 'Вставьте текст дуа на арабском или транслитерацию — на любом алфавите...',
    exampleWrongOrder: 'Неверный порядок (как в Reel)',
    exampleArabicOnly: 'Только арабский',
    exampleTransliteration: 'Транслитерация',
    checkDua: 'Проверить дуа',
    checking: 'Проверяется...',
    errorsFound: 'Найдены ошибки',
    correctArabic: 'Исправленный арабский с огласовками',
    copyArabic: 'Скопировать арабский',
    transliterations: 'Транслитерации — 4 письма',
    meaning: 'Значение / Перевод',
    correctionComments: 'Готовые комментарии с исправлением',
    duaCorrect: 'Дуа верное',
    duaHasErrors: 'Найдены ошибки',
    duaUnknown: 'Неизвестное дуа',
    source: 'Источник',
    tier1Title: 'Уровень 1 — Первичные сборники (высший авторитет)',
    tier2Title: 'Уровень 2 — Учёные органы фетв',
    tier3Title: 'Уровень 3 — Вспомогательные источники',
    sourceAuthorityNote: 'ИИ проверяет в порядке: Dorar.net → Sunnah.com → IslamQA → HadeethEnc',
    notFatwa: 'Это автоматическая проверка, а не фетва. За решением обращайтесь к знающему учёному.',
    installApp: 'Установить приложение',
    flaggedPostsQueue: 'Очередь помеченных постов',
    refresh: 'Обновить',
    noFlaggedPosts: 'Помеченных постов пока нет.',
    adminPolicy: 'Политика: ИИ помечает, люди решают. Автоудаление и автобан запрещены.',
    adminLoginTitle: 'Очередь модератора — только для модераторов. Войдите, чтобы продолжить.',
    adminPasswordPlaceholder: 'Пароль администратора',
    adminSignIn: 'Войти',
    adminWrongPassword: 'Неверный пароль',
    adminNotConfigured: 'Вход администратора на этом сервере не настроен',
    adminLogout: 'Выйти',
    copyBtn: 'Копировать',
    reportBtn: 'Пожаловаться',
    dismissBtn: 'Отклонить',
    reportInstruction: 'Откройте Facebook → найдите пост → три точки → Пожаловаться → Ложная информация',
    removeImage: 'Удалить',
    addScreenshot: '+ Добавить',
    screenshotsHint: 'До 4 скриншотов одного поста - читаются вместе',
    extraTextPlaceholder: 'Текст поста (необязательно)',
    searchTitle: 'Поиск в библиотеке достоверных хадисов',
    searchPlaceholder: 'Поиск по ключевому слову, рассказчику или сборнику...',
    searchBtn: 'Поиск',
    searchAllTags: 'Все теги',
    searchAllGrades: 'Все степени',
    searchPopular: 'Популярные:',
    searchNoResults: 'Хадисы не найдены. Попробуйте другие ключевые слова или теги.',
    searchFound: 'хадис найден',
    searchVerifyHadith: 'Проверить хадис',
    searchViewSource: 'Открыть источник ↗',
    searchListen: 'Слушать',
    searchClearFilters: 'Сбросить фильтры',
    searchGradeSahih: 'Сахих ✅',
    searchGradeHasan: 'Хасан 🟡',
    searchGradeDaif: 'Даиф ⚠️',
  },

  // ─── ARABIC ───────────────────────────────────────────────
  ar: {
    appName: 'موثِّق الحديث',
    appSubtitle: 'التحقق من الأحاديث · تصحيح الأدعية · UZ · RU · EN · TJ',
    speakBtn: 'تحدث',
    stopBtn: 'إيقاف',
    speakTitle: 'اضغط للتحدث',
    stopTitle: 'إيقاف التسجيل',
    micDenied: 'تم رفض الوصول إلى الميكروفون.',
    micNoSpeech: 'لم يتم اكتشاف كلام. حاول مرة أخرى.',
    micNetwork: 'خطأ في الشبكة. تحقق من الاتصال.',
    listenAnalysis: 'استمع إلى التحليل',
    listenComment: 'استمع إلى التعليق',
    listenArabic: 'استمع بالعربية',
    tabAnalyze: 'تحليل المنشور',
    tabDua: 'تصحيح الدعاء',
    tabSources: 'المصادر',
    tabAdmin: 'قائمة الإدارة',
    tabSearch: 'بحث',
    statChecked: 'تم فحصها',
    statFlagged: 'مُبلَّغ عنها',
    statAuthentic: 'صحيحة',
    pasteText: 'لصق النص',
    uploadScreenshot: 'رفع لقطة شاشة',
    pastePostContent: 'الصق محتوى المنشور',
    postPlaceholder: 'الصق نص المنشور من فيسبوك أو إنستغرام أو واتساب — بأي لغة (أوزبكية، عربية، روسية، إنجليزية...)',
    intro: 'الصق المنشور أو ارفع لقطة شاشة — نتحقق من صحة الحديث ونقدّم لك ردًّا جاهزًا.',
    emptyHint: 'الصق نص المنشور أو ارفع لقطة شاشة أولًا.',
    dragDrop: 'أو اسحب وأفلت لقطة الشاشة هنا · انقر للتصفح',
    tryLabel: 'جرِّب:',
    exampleFabricated: 'موضوع (أوزبكي)',
    exampleChain: 'رسالة متسلسلة',
    exampleAuthentic: 'حديث صحيح',
    analyzePost: 'تحليل المنشور',
    analyzeScreenshot: 'تحليل لقطة الشاشة',
    analyzing: 'جارٍ التحليل...',
    readingImage: 'جارٍ قراءة الصورة...',
    clear: 'مسح',
    replyIn: 'الرد بـ:',
    extractedFromScreenshot: 'النص المستخرج من لقطة الشاشة',
    highConfidence: 'ثقة عالية',
    mediumConfidence: 'ثقة متوسطة',
    lowConfidence: 'ثقة منخفضة',
    redFlagsDetected: 'علامات الوضع المكتشفة',
    authenticScholarshipSays: 'ما تقوله العلوم الإسلامية الصحيحة',
    verifiedSources: 'المصادر الموثَّقة',
    readyToPost: 'تعليق جاهز للنشر',
    copyComment: 'نسخ التعليق',
    copied: 'تم النسخ!',
    viewInAdminQueue: 'عرض في قائمة الإدارة ←',
    verdictFabricated: 'حديث موضوع',
    verdictWeak: 'حديث ضعيف / غير موثَّق',
    verdictAuthentic: 'حديث صحيح',
    verdictUnclear: 'يحتاج إلى تحقق',
    verdictNoHadith: 'لم يُعثر على حديث',
    duaCorrectorTitle: 'تصحيح الدعاء',
    duaCorrectorSubtitle: 'يفحص ترتيب الكلمات العربية والتشكيل وأخطاء النقحرة.',
    duaPlaceholder: 'الصق نص الدعاء بالعربية أو النقحرة — بأي خط...',
    exampleWrongOrder: 'ترتيب خاطئ (كما في الريلز)',
    exampleArabicOnly: 'عربي فقط',
    exampleTransliteration: 'نقحرة',
    checkDua: 'فحص الدعاء',
    checking: 'جارٍ الفحص...',
    errorsFound: 'تم العثور على أخطاء',
    correctArabic: 'العربية المصحَّحة مع التشكيل',
    copyArabic: 'نسخ العربية',
    transliterations: 'النقحرات — 4 خطوط',
    meaning: 'المعنى / الترجمة',
    correctionComments: 'تعليقات التصحيح الجاهزة',
    duaCorrect: 'الدعاء صحيح',
    duaHasErrors: 'توجد أخطاء',
    duaUnknown: 'دعاء غير معروف',
    source: 'المصدر',
    tier1Title: 'الدرجة الأولى — المجموعات الأساسية (أعلى سلطة)',
    tier2Title: 'الدرجة الثانية — هيئات الفتوى العلمية',
    tier3Title: 'الدرجة الثالثة — المصادر الداعمة',
    sourceAuthorityNote: 'يتحقق الذكاء الاصطناعي بالترتيب: Dorar.net → Sunnah.com → IslamQA → HadeethEnc',
    notFatwa: 'هذا فحص آلي وليس فتوى. للحكم الشرعي اسأل عالمًا مؤهلًا.',
    installApp: 'تثبيت التطبيق',
    flaggedPostsQueue: 'قائمة المنشورات المُبلَّغ عنها',
    refresh: 'تحديث',
    noFlaggedPosts: 'لا توجد منشورات مُبلَّغ عنها بعد.',
    adminPolicy: 'سياسة الإدارة: الذكاء الاصطناعي يُبلِّغ، البشر يقررون. لا حذف تلقائي.',
    adminLoginTitle: 'قائمة الإدارة للمشرفين فقط. سجّل الدخول للمتابعة.',
    adminPasswordPlaceholder: 'كلمة مرور المشرف',
    adminSignIn: 'تسجيل الدخول',
    adminWrongPassword: 'كلمة المرور غير صحيحة',
    adminNotConfigured: 'تسجيل دخول المشرف غير مُعدّ على هذا الخادم',
    adminLogout: 'تسجيل الخروج',
    copyBtn: 'نسخ',
    reportBtn: 'إبلاغ',
    dismissBtn: 'تجاهل',
    reportInstruction: 'افتح فيسبوك ← ابحث عن المنشور ← ثلاث نقاط ← إبلاغ ← معلومات كاذبة',
    removeImage: 'إزالة',
    addScreenshot: '+ إضافة',
    screenshotsHint: 'حتى 4 لقطات شاشة لمنشور واحد - تُقرأ معاً',
    extraTextPlaceholder: 'نص المنشور (اختياري)',
    searchTitle: 'البحث في مكتبة الأحاديث الموثَّقة',
    searchPlaceholder: 'ابحث بالكلمة المفتاحية أو الراوي أو المجموعة...',
    searchBtn: 'بحث',
    searchAllTags: 'جميع التصنيفات',
    searchAllGrades: 'جميع الدرجات',
    searchPopular: 'شائع:',
    searchNoResults: 'لم يُعثر على أحاديث. جرِّب كلمات مفتاحية أو تصنيفات أخرى.',
    searchFound: 'حديث وجد',
    searchVerifyHadith: 'التحقق من الحديث',
    searchViewSource: 'عرض المصدر ↗',
    searchListen: 'استماع',
    searchClearFilters: 'مسح الفلاتر',
    searchGradeSahih: 'صحيح ✅',
    searchGradeHasan: 'حسن 🟡',
    searchGradeDaif: 'ضعيف ⚠️',
  },

  // ─── TAJIK ────────────────────────────────────────────────
  tj: {
    appName: 'Тасдиқкунандаи Ҳадис',
    appSubtitle: 'Аутентикатсияи ҳадис · Ислоҳкунандаи дуо · TJ · UZ · RU · EN',
    speakBtn: 'Гуфтан',
    stopBtn: 'Қатъ',
    speakTitle: 'Барои гуфтан пахш кунед',
    stopTitle: 'Қатъи сабт',
    micDenied: 'Дастрасӣ ба микрофон рад шуд. Иҷозат диҳед.',
    micNoSpeech: 'Овоз муайян нашуд. Боз кӯшиш кунед.',
    micNetwork: 'Хатои шабака. Пайвастро санҷед.',
    listenAnalysis: 'Гӯш кардани таҳлил',
    listenComment: 'Гӯш кардани шарҳ',
    listenArabic: 'Гӯш кардан ба арабӣ',
    tabAnalyze: 'Таҳлили паём',
    tabDua: 'Ислоҳкунандаи дуо',
    tabSources: 'Манбаҳо',
    tabAdmin: 'Навбати маъмур',
    tabSearch: 'Ҷустуҷӯ',
    statChecked: 'Санҷида шуд',
    statFlagged: 'Қайд шуд',
    statAuthentic: 'Саҳеҳ',
    pasteText: 'Матнро ҷойгир кунед',
    uploadScreenshot: 'Скриншот бор кунед',
    pastePostContent: 'Матни паёмро ҷойгир кунед',
    postPlaceholder: 'Матни паёми Facebook, Instagram ё WhatsApp-ро ҷойгир кунед — ба ҳар забон (тоҷикӣ, арабӣ, русӣ, англисӣ...)',
    intro: 'Паёмро гузоред ё скриншот бор кунед — месанҷем, ки ҳадис саҳеҳ аст ё не, ва ҷавоби тайёр медиҳем.',
    emptyHint: 'Аввал матни паёмро гузоред ё скриншот бор кунед.',
    dragDrop: 'Ё скриншотро ин ҷо кашед · Барои интихоб клик кунед',
    tryLabel: 'Санҷед:',
    exampleFabricated: 'Сохта (ӯзбекӣ)',
    exampleChain: 'Паёми занҷирӣ',
    exampleAuthentic: 'Ҳадиси саҳеҳ',
    analyzePost: 'Таҳлили паём',
    analyzeScreenshot: 'Таҳлили скриншот',
    analyzing: 'Таҳлил мешавад...',
    readingImage: 'Акс хонда мешавад...',
    clear: 'Тоза кардан',
    replyIn: 'Ҷавоб ба:',
    extractedFromScreenshot: 'Матн аз скриншот гирифта шуд',
    highConfidence: 'эътимоди баланд',
    mediumConfidence: 'эътимоди миёна',
    lowConfidence: 'эътимоди паст',
    redFlagsDetected: 'Аломатҳои сохта будан ошкор шуд',
    authenticScholarshipSays: 'Илми саҳеҳ чӣ мегӯяд',
    verifiedSources: 'Манбаҳои тасдиқшуда',
    readyToPost: 'Шарҳи омодаи нашр',
    copyComment: 'Нусхабардории шарҳ',
    copied: 'Нусхабардорӣ шуд!',
    viewInAdminQueue: 'Дар навбати маъмур бинед →',
    verdictFabricated: 'Ҳадиси сохта',
    verdictWeak: 'Заиф / тасдиқнашуда',
    verdictAuthentic: 'Саҳеҳ',
    verdictUnclear: 'Санҷиш лозим',
    verdictNoHadith: 'Ҳадис ёфт нашуд',
    duaCorrectorTitle: 'Ислоҳкунандаи дуо',
    duaCorrectorSubtitle: 'Тартиби калимаҳои арабӣ, ҳаракатҳо ва хатоҳои транслитератсияро санҷад.',
    duaPlaceholder: 'Матни дуои арабӣ ё транслитератсияро ҷойгир кунед — бо ҳар алифбо...',
    exampleWrongOrder: 'Тартиби нодуруст (мисли Reel)',
    exampleArabicOnly: 'Танҳо арабӣ',
    exampleTransliteration: 'Транслитератсия',
    checkDua: 'Санҷиши дуо',
    checking: 'Санҷида мешавад...',
    errorsFound: 'Хатоҳо ёфт шуд',
    correctArabic: 'Арабии ислоҳшуда бо ҳаракатҳо',
    copyArabic: 'Нусхабардории арабӣ',
    transliterations: 'Транслитератсияҳо — 4 хат',
    meaning: 'Маъно / Тарҷума',
    correctionComments: 'Шарҳҳои омодаи ислоҳ',
    duaCorrect: 'Дуои дуруст',
    duaHasErrors: 'Хатоҳо мавҷуданд',
    duaUnknown: 'Дуои номаълум',
    source: 'Манба',
    tier1Title: 'Дараҷаи 1 — Маҷмӯаҳои асосӣ (баландтарин эътибор)',
    tier2Title: 'Дараҷаи 2 — Мақомоти фатвои улamo',
    tier3Title: 'Дараҷаи 3 — Манбаҳои иловагӣ',
    sourceAuthorityNote: 'Зеҳни сунъӣ тибқи тартиб санҷад: Dorar.net → Sunnah.com → IslamQA → HadeethEnc',
    notFatwa: 'Ин санҷиши худкор аст, на фатво. Барои ҳукм ба олими босалоҳият муроҷиат кунед.',
    installApp: 'Насб кардани барнома',
    flaggedPostsQueue: 'Навбати паёмҳои қайдшуда',
    refresh: 'Навсозӣ',
    noFlaggedPosts: 'Ҳоло паёмҳои қайдшуда нест.',
    adminPolicy: 'Сиёсати маъмур: Зеҳни сунъӣ қайд мекунад, одамон қарор мегиранд. Нест кардани худкор маън аст.',
    adminLoginTitle: 'Навбати маъмур барои модераторон аст. Барои идома ворид шавед.',
    adminPasswordPlaceholder: 'Пароли маъмур',
    adminSignIn: 'Ворид шудан',
    adminWrongPassword: 'Парол нодуруст аст',
    adminNotConfigured: 'Воридшавии маъмур дар ин сервер танзим нашудааст',
    adminLogout: 'Баромадан',
    copyBtn: 'Нусхабардорӣ',
    reportBtn: 'Шикоят',
    dismissBtn: 'Рад кардан',
    reportInstruction: 'Facebook-ро кушоед → паёмро ёбед → се нуқта → Шикоят → Маълумоти дурӯғ',
    removeImage: 'Хориҷ кардан',
    addScreenshot: '+ Илова',
    screenshotsHint: 'То 4 скриншоти як пост - якҷоя хонда мешаванд',
    extraTextPlaceholder: 'Матни пост (ихтиёрӣ)',
    searchTitle: 'Ҷустуҷӯ дар китобхонаи ҳадисҳои тасдиқшуда',
    searchPlaceholder: 'Аз рӯи калимаи калидӣ, ровӣ ё маҷмӯа ҷустуҷӯ кунед...',
    searchBtn: 'Ҷустуҷӯ',
    searchAllTags: 'Ҳамаи тегҳо',
    searchAllGrades: 'Ҳамаи дараҷаҳо',
    searchPopular: 'Маъмул:',
    searchNoResults: 'Ҳадис ёфт нашуд. Калимаҳои калидӣ ё тегҳои дигарро санҷед.',
    searchFound: 'ҳадис ёфт шуд',
    searchVerifyHadith: 'Санҷиши ҳадис',
    searchViewSource: 'Манбаро бинед ↗',
    searchListen: 'Гӯш кардан',
    searchClearFilters: 'Тозакунии фильтрҳо',
    searchGradeSahih: 'Саҳеҳ ✅',
    searchGradeHasan: 'Ҳасан 🟡',
    searchGradeDaif: 'Заиф ⚠️',
  },
}

export function t(lang: AppLang): Translations {
  return translations[lang] || translations.en
}

export function getDir(lang: AppLang): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr'
}