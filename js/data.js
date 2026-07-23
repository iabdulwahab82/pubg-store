/* =========================================================================
   data.js — Catalog, reviews & FAQ (bilingual). Acts as the seed "database".
   Each product carries EN + AR names/descriptions so the whole store localizes.
   ========================================================================= */

const CATEGORIES = [
  { id: "uc",        icon: "💎", key: "cat.uc",        dkey: "cat.ucDesc" },
  { id: "royale",    icon: "👑", key: "cat.royale",    dkey: "cat.royaleDesc" },
  { id: "accounts",  icon: "🎮", key: "cat.accounts",  dkey: "cat.accountsDesc" },
  { id: "upgrades",  icon: "🚀", key: "cat.upgrades",  dkey: "cat.upgradesDesc" },
  { id: "giftcards", icon: "🎁", key: "cat.giftcards", dkey: "cat.giftcardsDesc" },
  { id: "services",  icon: "🛠️", key: "cat.services",  dkey: "cat.servicesDesc" },
];

/* Product image = generated gradient + emoji glyph (no external assets). */
const SEED_PRODUCTS = [
  // ---- UC Top-Up ----
  { id: "uc-60",    cat: "uc", glyph: "💎", grad: ["#f0a", "#a0f"], price: 0.99,  old: null,  rating: 4.9, reviews: 2140, stock: 999, instant: true, popular: false,
    en: { name: "60 UC",     desc: "60 Unknown Cash instantly credited to your PUBG Mobile account." },
    ar: { name: "٦٠ UC",     desc: "٦٠ من الشدات تُضاف فوراً إلى حسابك في ببجي موبايل." } },
  { id: "uc-325",   cat: "uc", glyph: "💎", grad: ["#f59e0b","#ef4444"], price: 4.99, old: 5.99, rating: 4.9, reviews: 3810, stock: 999, instant: true, popular: true,
    en: { name: "325 UC",    desc: "300 + 25 bonus UC. Perfect for a Royale Pass boost." },
    ar: { name: "٣٢٥ UC",    desc: "٣٠٠ + ٢٥ UC مكافأة. مثالية لتعزيز الرويال باس." } },
  { id: "uc-660",   cat: "uc", glyph: "💎", grad: ["#06b6d4","#3b82f6"], price: 9.49, old: 10.99, rating: 5.0, reviews: 4290, stock: 999, instant: true, popular: true,
    en: { name: "660 UC",    desc: "600 + 60 bonus UC. Great value pack for regular players." },
    ar: { name: "٦٦٠ UC",    desc: "٦٠٠ + ٦٠ UC مكافأة. باقة قيمة رائعة للاعبين المنتظمين." } },
  { id: "uc-1800",  cat: "uc", glyph: "💎", grad: ["#8b5cf6","#ec4899"], price: 24.99, old: 27.99, rating: 4.8, reviews: 1980, stock: 999, instant: true, popular: false,
    en: { name: "1800 UC",   desc: "1500 + 300 bonus UC. Unlock premium crates & outfits." },
    ar: { name: "١٨٠٠ UC",   desc: "١٥٠٠ + ٣٠٠ UC مكافأة. افتح الصناديق والأزياء المميزة." } },
  { id: "uc-3850",  cat: "uc", glyph: "💎", grad: ["#22c55e","#14b8a6"], price: 49.99, old: 54.99, rating: 4.9, reviews: 1450, stock: 999, instant: true, popular: false,
    en: { name: "3850 UC",   desc: "3000 + 850 bonus UC. Go all-in on the lucky spin." },
    ar: { name: "٣٨٥٠ UC",   desc: "٣٠٠٠ + ٨٥٠ UC مكافأة. جرّب حظك في عجلة الحظ بقوة." } },
  { id: "uc-8100",  cat: "uc", glyph: "💎", grad: ["#eab308","#f97316"], price: 99.99, old: 109.99, rating: 5.0, reviews: 980, stock: 999, instant: true, popular: true,
    en: { name: "8100 UC",   desc: "6000 + 2100 bonus UC. Whale pack with maximum bonus." },
    ar: { name: "٨١٠٠ UC",   desc: "٦٠٠٠ + ٢١٠٠ UC مكافأة. الباقة الكبرى بأقصى مكافأة." } },

  // ---- Royale Pass ----
  { id: "rp-elite", cat: "royale", glyph: "👑", grad: ["#f59e0b","#b45309"], price: 9.99, old: 12.99, rating: 4.9, reviews: 3120, stock: 999, instant: true, popular: true,
    en: { name: "Royale Pass Elite", desc: "Unlock the full Elite Pass instantly and start earning premium rewards." },
    ar: { name: "رويال باس إيليت", desc: "افتح الباس الكامل فوراً وابدأ بجمع المكافآت المميزة." } },
  { id: "rp-plus",  cat: "royale", glyph: "👑", grad: ["#ec4899","#8b5cf6"], price: 24.99, old: 29.99, rating: 4.8, reviews: 1670, stock: 999, instant: true, popular: false,
    en: { name: "RP Elite Plus (+25 Levels)", desc: "Elite Pass plus a 25-level head start. Skip the grind." },
    ar: { name: "إيليت بلس (+٢٥ مستوى)", desc: "الباس النخبوي مع بداية بـ٢٥ مستوى. تخطَّ العناء." } },
  { id: "rp-boost", cat: "royale", glyph: "⭐", grad: ["#3b82f6","#06b6d4"], price: 14.99, old: null, rating: 4.7, reviews: 720, stock: 999, instant: true, popular: false,
    en: { name: "RP Level Boost (10 Lvls)", desc: "Add 10 RP levels to your current pass with UC rewards." },
    ar: { name: "تعزيز مستويات RP (١٠)", desc: "أضف ١٠ مستويات إلى باسك الحالي مع مكافآت UC." } },

  // ---- Accounts ----
  { id: "acc-conq", cat: "accounts", glyph: "🎮", grad: ["#ef4444","#7c3aed"], price: 149.99, old: 199.99, rating: 5.0, reviews: 210, stock: 4, instant: false, popular: true,
    en: { name: "Conqueror Account — Mythic Loadout", desc: "Conqueror-tier account, multiple mythic outfits, M416 Glacier & rare emotes. Full email access." },
    ar: { name: "حساب كونكيرور — عتاد أسطوري", desc: "حساب برتبة كونكيرور، أزياء أسطورية متعددة، M416 جلاسير ورقصات نادرة. وصول كامل للبريد." } },
  { id: "acc-ace",  cat: "accounts", glyph: "🎮", grad: ["#8b5cf6","#3b82f6"], price: 79.99, old: 99.99, rating: 4.8, reviews: 340, stock: 7, instant: false, popular: false,
    en: { name: "Ace Account — Rare Skins", desc: "Ace-tier account with rare gun skins, level 60+, and premium outfits. Secure handover." },
    ar: { name: "حساب إيس — أزياء نادرة", desc: "حساب برتبة إيس بأزياء أسلحة نادرة، مستوى ٦٠+، وأزياء مميزة. تسليم آمن." } },
  { id: "acc-start",cat: "accounts", glyph: "🎮", grad: ["#22c55e","#16a34a"], price: 29.99, old: null, rating: 4.6, reviews: 512, stock: 15, instant: false, popular: false,
    en: { name: "Starter Account — Level 30", desc: "Fresh mid-level account with starter skins. Great budget pick to jump ahead." },
    ar: { name: "حساب مبتدئ — مستوى ٣٠", desc: "حساب متوسط المستوى بأزياء أولية. خيار اقتصادي رائع للتقدم بسرعة." } },

  // ---- Upgrades ----
  { id: "up-tier",  cat: "upgrades", glyph: "🚀", grad: ["#06b6d4","#8b5cf6"], price: 39.99, old: 49.99, rating: 4.8, reviews: 430, stock: 50, instant: false, popular: true,
    en: { name: "Tier Boost — to Crown", desc: "Professional players push your account safely to Crown tier this season." },
    ar: { name: "رفع الرتبة — إلى كراون", desc: "لاعبون محترفون يرفعون حسابك بأمان إلى رتبة كراون هذا الموسم." } },
  { id: "up-kd",    cat: "upgrades", glyph: "🎯", grad: ["#f97316","#ef4444"], price: 19.99, old: null, rating: 4.5, reviews: 260, stock: 50, instant: false, popular: false,
    en: { name: "K/D Improvement Pack", desc: "Coaching + assisted matches to raise your K/D ratio measurably." },
    ar: { name: "باقة تحسين K/D", desc: "تدريب + مباريات مساعدة لرفع نسبة القتل/الموت بشكل ملحوظ." } },
  { id: "up-myth",  cat: "upgrades", glyph: "🔮", grad: ["#ec4899","#f59e0b"], price: 59.99, old: 69.99, rating: 4.9, reviews: 180, stock: 30, instant: false, popular: false,
    en: { name: "Mythic Unlock Service", desc: "Guaranteed mythic outfit unlock via optimized crate strategy." },
    ar: { name: "خدمة فتح الأساطير", desc: "فتح زي أسطوري مضمون عبر استراتيجية صناديق محسّنة." } },

  // ---- Gift Cards ----
  { id: "gc-gp10",  cat: "giftcards", glyph: "🎁", grad: ["#22c55e","#06b6d4"], price: 10.00, old: null, rating: 4.9, reviews: 1560, stock: 999, instant: true, popular: true,
    en: { name: "Google Play $10 Gift Card", desc: "Redeemable code for Google Play — buy UC or anything else." },
    ar: { name: "بطاقة جوجل بلاي ١٠$", desc: "كود قابل للاستبدال في جوجل بلاي — اشترِ UC أو أي شيء آخر." } },
  { id: "gc-gp25",  cat: "giftcards", glyph: "🎁", grad: ["#3b82f6","#8b5cf6"], price: 25.00, old: null, rating: 4.9, reviews: 990, stock: 999, instant: true, popular: false,
    en: { name: "Google Play $25 Gift Card", desc: "Redeemable code for Google Play with instant email delivery." },
    ar: { name: "بطاقة جوجل بلاي ٢٥$", desc: "كود قابل للاستبدال في جوجل بلاي مع تسليم فوري بالبريد." } },
  { id: "gc-voucher",cat: "giftcards", glyph: "🎟️", grad: ["#eab308","#ec4899"], price: 5.00, old: 6.00, rating: 4.7, reviews: 640, stock: 999, instant: true, popular: false,
    en: { name: "PUBG Voucher Code $5", desc: "Store voucher redeemable on any product. Perfect gift for a friend." },
    ar: { name: "قسيمة ببجي ٥$", desc: "قسيمة متجر قابلة للاستبدال على أي منتج. هدية مثالية لصديق." } },

  // ---- Services ----
  { id: "sv-room",  cat: "services", glyph: "🛠️", grad: ["#8b5cf6","#06b6d4"], price: 7.99, old: null, rating: 4.6, reviews: 150, stock: 100, instant: false, popular: false,
    en: { name: "Custom Room Hosting (1hr)", desc: "We host a private custom room for your squad or tournament." },
    ar: { name: "استضافة غرفة مخصصة (ساعة)", desc: "نستضيف غرفة خاصة لفريقك أو بطولتك." } },
  { id: "sv-coach", cat: "services", glyph: "🎓", grad: ["#f59e0b","#22c55e"], price: 24.99, old: null, rating: 4.9, reviews: 320, stock: 40, instant: false, popular: true,
    en: { name: "1-on-1 Pro Coaching Session", desc: "60-minute session with a Conqueror coach — strategy, aim & positioning." },
    ar: { name: "جلسة تدريب احترافية فردية", desc: "جلسة ٦٠ دقيقة مع مدرّب كونكيرور — الاستراتيجية والتصويب والتمركز." } },
];

const REVIEWS = [
  { name: "Ahmed K.", av: "🦅", rating: 5, en: "Bought 660 UC and it was in my account in under a minute. Insane speed, will buy again!", ar: "اشتريت ٦٦٠ UC ووصلت لحسابي في أقل من دقيقة. سرعة جنونية، سأشتري مجدداً!" },
  { name: "Sara M.",  av: "🌸", rating: 5, en: "The Royale Pass Elite deal saved me money vs the in-game price. Legit and instant.", ar: "عرض رويال باس إيليت وفّر عليّ المال مقابل سعر اللعبة. موثوق وفوري." },
  { name: "Yusuf A.", av: "🎮", rating: 5, en: "Got a Conqueror account with mythic skins. Everything as described, smooth handover.", ar: "حصلت على حساب كونكيرور بأزياء أسطورية. كل شيء كما وُصف، تسليم سلس." },
  { name: "Lina H.",  av: "⭐", rating: 4, en: "Great prices and the live chat answered instantly at 2am. Very trustworthy store.", ar: "أسعار رائعة والدردشة المباشرة ردّت فوراً في الثانية صباحاً. متجر موثوق جداً." },
  { name: "Omar D.",  av: "🔥", rating: 5, en: "Tier boost took me from Diamond to Crown safely. No ban, real pros. Recommended.", ar: "رفع الرتبة نقلني من دايموند إلى كراون بأمان. بدون حظر، محترفون حقيقيون. أنصح به." },
  { name: "Fatima Z.",av: "💎", rating: 5, en: "Google Play card arrived by email in seconds. Used it for UC. Perfect experience.", ar: "بطاقة جوجل بلاي وصلت بالبريد خلال ثوانٍ. استخدمتها لشراء UC. تجربة مثالية." },
];

const FAQ = [
  { en: { q: "How fast is delivery?", a: "Most digital products (UC, Royale Pass, gift cards) are delivered instantly — usually within 60 seconds after payment. Accounts and boosting services are handled by an agent and confirmed within a few minutes to a few hours." },
    ar: { q: "ما سرعة التسليم؟", a: "معظم المنتجات الرقمية (UC، رويال باس، بطاقات الهدايا) تُسلَّم فوراً — عادةً خلال ٦٠ ثانية بعد الدفع. الحسابات وخدمات الرفع يتولاها وكيل وتُؤكَّد خلال دقائق إلى ساعات قليلة." } },
  { en: { q: "What do I need to provide to receive UC?", a: "Just your PUBG Mobile Player ID. You enter it at checkout and UC is credited directly — no login or password required." },
    ar: { q: "ماذا أحتاج لاستلام UC؟", a: "فقط معرّف اللاعب في ببجي موبايل. تُدخله عند الدفع وتُضاف UC مباشرةً — دون الحاجة لتسجيل دخول أو كلمة مرور." } },
  { en: { q: "Is it safe? Will my account get banned?", a: "Yes. UC top-ups use official channels and are 100% safe. Boosting is performed by professional players following safe practices. We've delivered thousands of orders with zero payment issues." },
    ar: { q: "هل هو آمن؟ هل سيُحظر حسابي؟", a: "نعم. عمليات شحن UC تتم عبر قنوات رسمية وآمنة ١٠٠٪. الرفع يقوم به لاعبون محترفون وفق ممارسات آمنة. سلّمنا آلاف الطلبات دون أي مشاكل دفع." } },
  { en: { q: "What payment methods do you accept?", a: "Credit/debit cards, digital wallets, and cryptocurrency. All payments are encrypted and processed securely." },
    ar: { q: "ما طرق الدفع المقبولة؟", a: "بطاقات الائتمان/الخصم، المحافظ الرقمية، والعملات الرقمية. جميع المدفوعات مشفّرة وتُعالَج بأمان." } },
  { en: { q: "Do you offer refunds?", a: "Yes — if an order can't be delivered we offer a full money-back guarantee. Digital codes that have already been revealed/redeemed are non-refundable." },
    ar: { q: "هل تقدّمون استرداداً؟", a: "نعم — إذا تعذّر تسليم الطلب نقدّم ضمان استرداد كامل للمال. الأكواد الرقمية التي تم كشفها/استبدالها غير قابلة للاسترداد." } },
  { en: { q: "I'm new to PUBG — where do I start?", a: "Start with a small UC pack (325 UC) to get the Royale Pass, then explore skins. Our live chat can recommend the best beginner bundle for your budget anytime." },
    ar: { q: "أنا جديد في ببجي — من أين أبدأ؟", a: "ابدأ بباقة UC صغيرة (٣٢٥ UC) للحصول على الرويال باس، ثم استكشف الأزياء. دردشتنا المباشرة تنصحك بأفضل باقة للمبتدئين حسب ميزانيتك في أي وقت." } },
];

const PROMO_CODES = { "PUBG10": 0.10, "WELCOME": 0.15, "UCBOOST": 0.20 };

/* Multi-currency. Base prices are in USD; `rate` = units per 1 USD.
   pos = symbol placement, dec = decimal places. Flag for the picker UI. */
const CURRENCIES = {
  USD: { name: "US Dollar",        sym: "$",    rate: 1,     dec: 2, pos: "pre",  flag: "🇺🇸" },
  EUR: { name: "Euro",             sym: "€",    rate: 0.92,  dec: 2, pos: "pre",  flag: "🇪🇺" },
  GBP: { name: "British Pound",    sym: "£",    rate: 0.79,  dec: 2, pos: "pre",  flag: "🇬🇧" },
  SAR: { name: "Saudi Riyal",      sym: "SAR",  rate: 3.75,  dec: 2, pos: "post", flag: "🇸🇦" },
  AED: { name: "UAE Dirham",       sym: "AED",  rate: 3.67,  dec: 2, pos: "post", flag: "🇦🇪" },
  QAR: { name: "Qatari Riyal",     sym: "QAR",  rate: 3.64,  dec: 2, pos: "post", flag: "🇶🇦" },
  KWD: { name: "Kuwaiti Dinar",    sym: "KWD",  rate: 0.31,  dec: 3, pos: "post", flag: "🇰🇼" },
  EGP: { name: "Egyptian Pound",   sym: "E£",   rate: 48,    dec: 2, pos: "pre",  flag: "🇪🇬" },
  TRY: { name: "Turkish Lira",     sym: "₺",    rate: 32,    dec: 2, pos: "pre",  flag: "🇹🇷" },
  PKR: { name: "Pakistani Rupee",  sym: "₨",    rate: 278,   dec: 0, pos: "pre",  flag: "🇵🇰" },
  INR: { name: "Indian Rupee",     sym: "₹",    rate: 83,    dec: 2, pos: "pre",  flag: "🇮🇳" },
  IDR: { name: "Indonesian Rupiah",sym: "Rp",   rate: 15800, dec: 0, pos: "pre",  flag: "🇮🇩" },
  BRL: { name: "Brazilian Real",   sym: "R$",   rate: 5.1,   dec: 2, pos: "pre",  flag: "🇧🇷" },
};
