const state = {
  transA: 'ar_svd',
  transB: 'el_lxx_nt',
  book: 1,
  chapter: 1,
  isParallel: false,
  showDiacritics: true,
  fontSize: 22,
  versesDataA: [],
  versesDataB: [],
  selectedVerseIndex: 0,
  presFontSize: 42,
  presBgColor: '#0b1324',
  presTextColor: '#f8fafc',
  mapInstance: null,
  mapMarkers: [],
  bibleCache: {},
  chapterCache: {},
  commentaryCache: null,
  commentaryLang: 'ar',
  commentarySource: 'ar_svd_notes',
  customProxy: '',
  loadToken: 0
};

let audienceWin = null;
let presChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    presChannel = new BroadcastChannel('east_agape_presentation_v1');
  }
} catch (_) {}

try {
  state.customProxy = localStorage.getItem('mishkat_custom_proxy') || '';
} catch (_) {}

const PROXY_TEMPLATES = [
  function(u) { return 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u); },
  function(u) { return 'https://corsproxy.io/?' + encodeURIComponent(u); },
  function(u) { return 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u); }
];

const TRANSLATIONS = [
  { id: 'ar_svd', short: 'AR', badgeClass: 'lang-ar', name: 'العربية — فان دايك (مشكّل)', lang: 'ar', dir: 'rtl', scope: 'all', thiagoFile: 'ar_svd.json', helloaoId: 'ara_svd', bollsCode: 'SVD' },
  { id: 'he_wlc', short: 'HE', badgeClass: 'lang-he', name: 'العبرية — النص الماسوري (WLC / OT)', lang: 'he', dir: 'rtl', scope: 'ot', bollsCode: 'WLC' },
  { id: 'el_lxx_ot', short: 'LXX', badgeClass: 'lang-gr', name: 'اليونانية — السبعينية للعهد القديم (LXX / OT)', lang: 'el', dir: 'ltr', scope: 'ot', bollsCode: 'LXX' },
  { id: 'el_lxx_nt', short: 'GR', badgeClass: 'lang-gr', name: 'اليونانية — العهد الجديد (Greek NT)', lang: 'el', dir: 'ltr', scope: 'nt', thiagoFile: 'el_greek.json', bollsCode: 'TR' },
  { id: 'en_kjv', short: 'KJV', badgeClass: 'lang-en', name: 'English — King James Version (KJV)', lang: 'en', dir: 'ltr', scope: 'all', thiagoFile: 'en_kjv.json', helloaoId: 'eng_kjv', bollsCode: 'KJV' },
  { id: 'en_asv', short: 'ASV', badgeClass: 'lang-en', name: 'English — American Standard (ASV)', lang: 'en', dir: 'ltr', scope: 'all', thiagoFile: 'en_asv.json', helloaoId: 'eng_asv', bollsCode: 'ASV' },
  { id: 'en_web', short: 'WEB', badgeClass: 'lang-en', name: 'English — World English Bible (WEB)', lang: 'en', dir: 'ltr', scope: 'all', helloaoId: 'eng_web', bollsCode: 'WEB' },
  { id: 'en_bbe', short: 'BBE', badgeClass: 'lang-en', name: 'English — Bible in Basic English (BBE)', lang: 'en', dir: 'ltr', scope: 'all', thiagoFile: 'en_bbe.json' }
];

const COMMENTARY_SOURCES = [
  { id: 'ar_svd_notes', lang: 'ar', label: 'شروحات عربية مدمجة (فان دايك / سياق إنجيلي)' },
  { id: 'ar_custom_json', lang: 'ar', label: 'مكتبة عربية إنجيلية محلية (commentaries/ar.json)' },
  { id: 'ar_open_index', lang: 'ar', label: 'فهرس تفاسير عربية مفتوحة (GitHub / Archive)' },
  { id: 'matthew-henry', lang: 'en', label: 'Matthew Henry Study Commentary (EN)' },
  { id: 'jfb', lang: 'en', label: 'Jamieson-Fausset-Brown Study Bible (EN)' },
  { id: 'calvin-archive', lang: 'en', label: 'John Calvin Commentaries — Reformed / Calvinist (EN)' }
];

const LEXICON_DICT = {
  'בְּרֵאשִׁית': { translit: 'بِـرِيشِيت (Bərēʾšîṯ)', gloss: 'في البدء / في البداية' },
  'בראשית': { translit: 'بِـرِيشِيت (Bərēʾšîṯ)', gloss: 'في البدء' },
  'בָּרָא': { translit: 'بَـارَا (Bārāʾ)', gloss: 'خلق (من العدم)' },
  'ברא': { translit: 'بَـارَا (Bārāʾ)', gloss: 'خلق' },
  'אֱלֹהִים': { translit: 'إِلُوهِيم (ʾĚlōhîm)', gloss: 'الله القدير' },
  'אלהים': { translit: 'إِلُوهِيم (ʾĚlōhîm)', gloss: 'الله' },
  'אֵת': { translit: 'إِيت (ʾĒṯ)', gloss: 'أداة مفعول به مباشر' },
  'הַשָּׁמַיִם': { translit: 'هَـشَّامَايِمْ (Haššāmayim)', gloss: 'السماوات' },
  'השמים': { translit: 'هَـشَّامَايِمْ (Haššāmayim)', gloss: 'السماوات' },
  'וְאֵת': { translit: 'فَـإِيت (Wəʾēṯ)', gloss: 'وـ (أداة المفعول)' },
  'הָאָרֶץ': { translit: 'هَـآرِتْس (Hāʾāreṣ)', gloss: 'الأرض' },
  'הארץ': { translit: 'هَـآرِتْس (Hāʾāreṣ)', gloss: 'الأرض' },
  'אוֹר': { translit: 'أُور (ʾÔr)', gloss: 'نور' },
  'חֹשֶׁךְ': { translit: 'حُوشِخ (Ḥōšeḵ)', gloss: 'ظلمة' },
  'מַיִם': { translit: 'مَايِمْ (Mayim)', gloss: 'مياه' },
  'רוּחַ': { translit: 'رُوح (Rûaḥ)', gloss: 'روح / نسمة' },
  'ἐν': { translit: 'إن (En)', gloss: 'في / داخل' },
  'ἀρχῇ': { translit: 'أرخيه (Archē)', gloss: 'البدء / الأصل' },
  'ἦν': { translit: 'إين (Ēn)', gloss: 'كان (ماضٍ مستمر)' },
  'ὁ': { translit: 'هو (Ho)', gloss: 'الـ (أداة تعريف)' },
  'λόγος': { translit: 'لوغوس (Lógos)', gloss: 'الكلمة / العقل الإلهي' },
  'καὶ': { translit: 'كي (Kaí)', gloss: 'وـ' },
  'πρὸς': { translit: 'بروس (Prós)', gloss: 'عند / نحو / لدى' },
  'τὸν': { translit: 'تون (Tón)', gloss: 'الـ (مفعول به)' },
  'θεόν': { translit: 'ثِـئُون (Theón)', gloss: 'الله' },
  'θεὸς': { translit: 'ثِـئُوس (Theós)', gloss: 'الله' },
  'πάντα': { translit: 'بانـتا (Pánta)', gloss: 'كل شيء / الجميع' },
  'δι’': { translit: 'ديـأ (Di’)', gloss: 'بواسطة / عن طريق' },
  'αὐτοῦ': { translit: 'أفـتُو (Autoû)', gloss: 'به / منه' },
  'ἐγένετο': { translit: 'إيـغِـينِـتُو (Egéneto)', gloss: 'صار / وُجد / حدث' },
  'ζωὴ': { translit: 'زُوئِي (Zoē)', gloss: 'الحياة' },
  'φῶς': { translit: 'فُـوس (Phôs)', gloss: 'النور' },
  'ἀνθρώπων': { translit: 'أنـثـرُوبُون (Anthrṓpōn)', gloss: 'الناس / البشر' }
};

const HEBREW_PHONETIC_MAP = {
  'א': 'أ', 'בּ': 'ب', 'ב': 'ف/ب', 'גּ': 'ج', 'ג': 'غ',
  'דּ': 'د', 'ד': 'ذ', 'ה': 'هـ', 'ו': 'و', 'ז': 'ز',
  'ח': 'ح', 'ט': 'ط', 'י': 'ي', 'כּ': 'ك', 'ךּ': 'ك',
  'כ': 'خ', 'ך': 'خ', 'ל': 'ل', 'מ': 'م', 'ם': 'م',
  'נ': 'ن', 'ן': 'ن', 'ס': 'س', 'ע': 'ع', 'פּ': 'ب',
  'ףּ': 'ب', 'פ': 'ف', 'ף': 'ف', 'צ': 'ص', 'ץ': 'ص',
  'ק': 'ق', 'ר': 'ر', 'שׁ': 'ش', 'שׂ': 'س', 'ש': 'ش',
  'תּ': 'ت', 'ת': 'ت/ث'
};

const GREEK_PHONETIC_MAP = {
  'α': 'أ', 'ά': 'أ', 'ὰ': 'أ', 'ᾶ': 'أ',
  'β': 'ف/ب', 'γ': 'غ', 'δ': 'ذ', 'ε': 'إ', 'έ': 'إ', 'ὲ': 'إ',
  'ζ': 'ز', 'η': 'إي', 'ή': 'إي', 'ὴ': 'إي', 'ῆ': 'إي',
  'θ': 'ث', 'ι': 'ي', 'ί': 'ي', 'ὶ': 'ي', 'ῖ': 'ي', 'ϊ': 'ي', 'ΐ': 'ي',
  'κ': 'ك', 'λ': 'ل', 'μ': 'م', 'ν': 'ن', 'ξ': 'كس',
  'ο': 'أو', 'ό': 'أو', 'ὸ': 'أو', 'π': 'ب', 'ρ': 'ر', 'ῥ': 'ر',
  'σ': 'س', 'ς': 'س', 'τ': 'ت', 'υ': 'ي/أو', 'ύ': 'ي/أو', 'ὺ': 'ي/أو', 'ῦ': 'ي/أو', 'ϋ': 'ي',
  'φ': 'ف', 'χ': 'خ', 'ψ': 'بس', 'ω': 'أو', 'ώ': 'أو', 'ὼ': 'أو', 'ῶ': 'أو'
};

const BOOKS = [
  { id: 1, ar: "التكوين", en: "Genesis", code: "GEN", chapters: 50 },
  { id: 2, ar: "الخروج", en: "Exodus", code: "EXO", chapters: 40 },
  { id: 3, ar: "اللاويين", en: "Leviticus", code: "LEV", chapters: 27 },
  { id: 4, ar: "العدد", en: "Numbers", code: "NUM", chapters: 36 },
  { id: 5, ar: "التثنية", en: "Deuteronomy", code: "DEU", chapters: 34 },
  { id: 6, ar: "يشوع", en: "Joshua", code: "JOS", chapters: 24 },
  { id: 7, ar: "القضاة", en: "Judges", code: "JDG", chapters: 21 },
  { id: 8, ar: "راعوث", en: "Ruth", code: "RUT", chapters: 4 },
  { id: 9, ar: "صموئيل الأول", en: "1 Samuel", code: "1SA", chapters: 31 },
  { id: 10, ar: "صموئيل الثاني", en: "2 Samuel", code: "2SA", chapters: 24 },
  { id: 11, ar: "الملوك الأول", en: "1 Kings", code: "1KI", chapters: 22 },
  { id: 12, ar: "الملوك الثاني", en: "2 Kings", code: "2KI", chapters: 25 },
  { id: 13, ar: "أخبار الأيام الأول", en: "1 Chronicles", code: "1CH", chapters: 29 },
  { id: 14, ar: "أخبار الأيام الثاني", en: "2 Chronicles", code: "2CH", chapters: 36 },
  { id: 15, ar: "عزرا", en: "Ezra", code: "EZR", chapters: 10 },
  { id: 16, ar: "نحميا", en: "Nehemiah", code: "NEH", chapters: 13 },
  { id: 17, ar: "أستير", en: "Esther", code: "EST", chapters: 10 },
  { id: 18, ar: "أيوب", en: "Job", code: "JOB", chapters: 42 },
  { id: 19, ar: "المزامير", en: "Psalms", code: "PSA", chapters: 150 },
  { id: 20, ar: "الأمثال", en: "Proverbs", code: "PRO", chapters: 31 },
  { id: 21, ar: "الجامعة", en: "Ecclesiastes", code: "ECC", chapters: 12 },
  { id: 22, ar: "نشيد الأنشاد", en: "Song of Solomon", code: "SNG", chapters: 8 },
  { id: 23, ar: "إشعياء", en: "Isaiah", code: "ISA", chapters: 66 },
  { id: 24, ar: "إرميا", en: "Jeremiah", code: "JER", chapters: 52 },
  { id: 25, ar: "مراثي إرميا", en: "Lamentations", code: "LAM", chapters: 5 },
  { id: 26, ar: "حزقيال", en: "Ezekiel", code: "EZK", chapters: 48 },
  { id: 27, ar: "دانيال", en: "Daniel", code: "DAN", chapters: 12 },
  { id: 28, ar: "هوشع", en: "Hosea", code: "HOS", chapters: 14 },
  { id: 29, ar: "يوئيل", en: "Joel", code: "JOL", chapters: 3 },
  { id: 30, ar: "عاموس", en: "Amos", code: "AMO", chapters: 9 },
  { id: 31, ar: "عوبديا", en: "Obadiah", code: "OBA", chapters: 1 },
  { id: 32, ar: "يونان", en: "Jonah", code: "JON", chapters: 4 },
  { id: 33, ar: "ميخا", en: "Micah", code: "MIC", chapters: 7 },
  { id: 34, ar: "ناحوم", en: "Nahum", code: "NAM", chapters: 3 },
  { id: 35, ar: "حبقوق", en: "Habakkuk", code: "HAB", chapters: 3 },
  { id: 36, ar: "صفنيا", en: "Zephaniah", code: "ZEP", chapters: 3 },
  { id: 37, ar: "حجي", en: "Haggai", code: "HAG", chapters: 2 },
  { id: 38, ar: "زكريا", en: "Zechariah", code: "ZEC", chapters: 14 },
  { id: 39, ar: "ملاخي", en: "Malachi", code: "MAL", chapters: 4 },
  { id: 40, ar: "متى", en: "Matthew", code: "MAT", chapters: 28 },
  { id: 41, ar: "مرقس", en: "Mark", code: "MRK", chapters: 16 },
  { id: 42, ar: "لوقا", en: "Luke", code: "LUK", chapters: 24 },
  { id: 43, ar: "يوحنا", en: "John", code: "JHN", chapters: 21 },
  { id: 44, ar: "أعمال الرسل", en: "Acts", code: "ACT", chapters: 28 },
  { id: 45, ar: "رومية", en: "Romans", code: "ROM", chapters: 16 },
  { id: 46, ar: "كورنثوس الأولى", en: "1 Corinthians", code: "1CO", chapters: 16 },
  { id: 47, ar: "كورنثوس الثانية", en: "2 Corinthians", code: "2CO", chapters: 13 },
  { id: 48, ar: "غلاطية", en: "Galatians", code: "GAL", chapters: 6 },
  { id: 49, ar: "أفسس", en: "Ephesians", code: "EPH", chapters: 6 },
  { id: 50, ar: "فيلبي", en: "Philippians", code: "PHP", chapters: 4 },
  { id: 51, ar: "كولوسي", en: "Colossians", code: "COL", chapters: 4 },
  { id: 52, ar: "تسالونيكي الأولى", en: "1 Thessalonians", code: "1TH", chapters: 5 },
  { id: 53, ar: "تسالونيكي الثانية", en: "2 Thessalonians", code: "2TH", chapters: 3 },
  { id: 54, ar: "تيموثاوس الأولى", en: "1 Timothy", code: "1TI", chapters: 6 },
  { id: 55, ar: "تيموثاوس الثانية", en: "2 Timothy", code: "2TI", chapters: 4 },
  { id: 56, ar: "تيطس", en: "Titus", code: "TIT", chapters: 3 },
  { id: 57, ar: "فليمون", en: "Philemon", code: "PHM", chapters: 1 },
  { id: 58, ar: "العبرانيين", en: "Hebrews", code: "HEB", chapters: 13 },
  { id: 59, ar: "يعقوب", en: "James", code: "JAS", chapters: 5 },
  { id: 60, ar: "بطرس الأولى", en: "1 Peter", code: "1PE", chapters: 5 },
  { id: 61, ar: "بطرس الثانية", en: "2 Peter", code: "2PE", chapters: 3 },
  { id: 62, ar: "يوحنا الأولى", en: "1 John", code: "1JN", chapters: 5 },
  { id: 63, ar: "يوحنا الثانية", en: "2 John", code: "2JN", chapters: 1 },
  { id: 64, ar: "يوحنا الثالثة", en: "3 John", code: "3JN", chapters: 1 },
  { id: 65, ar: "يهوذا", en: "Jude", code: "JUD", chapters: 1 },
  { id: 66, ar: "الرؤيا", en: "Revelation", code: "REV", chapters: 22 }
];

const BIBLE_LOCATIONS = [
  { name: 'أورشليم (Jerusalem)', lat: 31.7767, lng: 35.2345, desc: 'المدينة المقدسة ومركز الهيكل والأحداث الرئيسية في العهدين.' },
  { name: 'بيت لحم (Bethlehem)', lat: 31.7054, lng: 35.2024, desc: 'مدينة داود ومسقط رأس السيد المسيح.' },
  { name: 'الناصرة (Nazareth)', lat: 32.6996, lng: 35.3035, desc: 'المدينة التي نشأ فيها يسوع في الجليل.' },
  { name: 'كفرناحوم (Capernaum)', lat: 32.8806, lng: 35.5750, desc: 'مركز خدمة يسوع في منطقة بحر الجليل.' },
  { name: 'أريحا (Jericho)', lat: 31.8667, lng: 35.4500, desc: 'من أقدم مدن العالم في غور الأردن.' },
  { name: 'جبل سيناء (Mount Sinai)', lat: 28.5392, lng: 33.9750, desc: 'الجبل الذي استلم عنده موسى الوصايا العشر.' },
  { name: 'بابل (Babylon)', lat: 32.5363, lng: 44.4209, desc: 'مركز الإمبراطورية البابلية ومكان السبي.' },
  { name: 'أنطاكية (Antioch)', lat: 36.2021, lng: 36.1606, desc: 'المدينة التي دُعي فيها التلاميذ مسيحيين أولاً.' },
  { name: 'رومية (Rome)', lat: 41.9028, lng: 12.4964, desc: 'عاصمة الإمبراطورية الرومانية وجهة رسالة بولس.' }
];

const FALLBACK_GEN_1 = [
  { verse: 1, text: "فِي الْبَدْءِ خَلَقَ اللَّهُ السَّمَاوَاتِ وَالأَرْضَ." },
  { verse: 2, text: "وَكَانَتِ الأَرْضُ خَرِبَةً وَخَالِيَةً، وَعَلَى وَجْهِ الْغَمْرِ ظُلْمَةٌ، وَرُوحُ اللَّهِ يَرِفُّ عَلَى وَجْهِ الْمِيَاهِ." },
  { verse: 3, text: "وَقَالَ اللَّهُ: «لِيَكُنْ نُورٌ» فَكَانَ نُورٌ." },
  { verse: 4, text: "وَرَأَى اللَّهُ النُّورَ أَنَّهُ حَسَنٌ. وَفَصَلَ اللَّهُ بَيْنَ النُّورِ وَالظُّلْمَةِ." },
  { verse: 5, text: "وَدَعَا اللَّهُ النُّورَ نَهَاراً، وَالظُّلْمَةُ دَعَاهَا لَيْلاً. وَكَانَ مَسَاءٌ وَكَانَ صَبَاحٌ يَوْماً وَاحِداً." }
];

document.addEventListener('DOMContentLoaded', async function() {
  populateBooks();
  populateChapters();
  populateTranslations();
  populateCommentarySources();
  updateProxyBadge();
  bindEvents();
  await loadChapterData();
});

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\/\-]/g, '\\$&');
}

function stripArabicDiacritics(str) {
  return String(str || '').replace(/[ً-ٰٟ]/g, '');
}

function buildArabicFlexibleRegex(query) {
  const clean = stripArabicDiacritics(String(query || '').trim());
  if (!clean) return null;
  const pattern = clean.split('').map(function(ch) {
    return escapeRegex(ch) + '[\u064B-\u065F\u0670]*';
  }).join('');
  return new RegExp('(' + pattern + ')', 'gi');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function() { el.classList.add('hidden'); }, 2600);
}

function getBook(id) { return BOOKS.find(function(b) { return b.id == id; }) || BOOKS[0]; }
function getTrans(id) { return TRANSLATIONS.find(function(t) { return t.id === id; }) || TRANSLATIONS[0]; }
function applyLangChip(el, t) { el.textContent = t.short; el.className = 'lang-chip ' + (t.badgeClass || 'lang-en'); }
function updateProxyBadge() {
  const b = document.getElementById('proxyBadge');
  b.textContent = state.customProxy ? '⚙️ وسيط مخصص مفعل' : '🌐 مباشر + وسيط تلقائي';
}

function populateBooks() {
  const s = document.getElementById('bookSelect');
  s.innerHTML = BOOKS.map(function(b) { return '<option value="' + b.id + '">' + b.ar + ' — ' + b.en + '</option>'; }).join('');
  s.value = state.book;
}

function populateChapters() {
  const b = getBook(state.book);
  const s = document.getElementById('chapterSelect');
  let h = '';
  for (let i = 1; i <= b.chapters; i++) h += '<option value="' + i + '">إصحاح ' + i + '</option>';
  s.innerHTML = h;
  s.value = state.chapter;
}

function populateTranslations() {
  const opts = TRANSLATIONS.map(function(t) { return '<option value="' + t.id + '">' + t.short + ' • ' + t.name + '</option>'; }).join('');
  const a = document.getElementById('translationA');
  const b = document.getElementById('translationB');
  a.innerHTML = opts;
  b.innerHTML = opts;
  a.value = state.transA;
  b.value = state.transB;
}

function populateCommentarySources() {
  const sel = document.getElementById('commentarySourceSelect');
  const list = COMMENTARY_SOURCES.filter(function(s) { return s.lang === state.commentaryLang; });
  sel.innerHTML = list.map(function(s) { return '<option value="' + s.id + '">' + escapeHtml(s.label) + '</option>'; }).join('');
  state.commentarySource = list[0] ? list[0].id : 'matthew-henry';
  sel.value = state.commentarySource;
}

function resolveLocalUrl(relPath) {
  try {
    return new URL(relPath, window.location.href).href;
  } catch (_) {
    return relPath;
  }
}

function isTrustedRemoteUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch (_) {
    return false;
  }
}

async function fetchTextWithProxy(url, timeoutMs = 8500) {
  const isLocal = url.startsWith('./') || url.startsWith('/') || url.startsWith(window.location.origin);
  const candidates = [url];
  if (!isLocal) {
    if (state.customProxy && isTrustedRemoteUrl(state.customProxy)) {
      candidates.push(state.customProxy.endsWith('=') ? (state.customProxy + encodeURIComponent(url)) : (state.customProxy + url));
    }
    PROXY_TEMPLATES.forEach(function(fn) { candidates.push(fn(url)); });
  }

  let lastErr = null;
  for (const candidate of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(function() { controller.abort(); }, timeoutMs);
    try {
      const res = await fetch(candidate, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return (await res.text()).replace(/^﻿/, '');
    } catch (e) {
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error('تعذر الاتصال بالوسيط');
}

async function fetchJsonSafe(url, timeoutMs = 8500) {
  const txt = await fetchTextWithProxy(url, timeoutMs);
  return JSON.parse(txt);
}

/* 1. محمّل التفاسير العربية commentaries/ar.json مع التحقق من المفاتيح والسجلات */
async function loadArabicCustomCommentary(bookObj, chapterNum, verseNum) {
  const pathCandidates = ['./commentaries/ar.json', resolveLocalUrl('./commentaries/ar.json')];
  let data = state.commentaryCache;

  if (!data) {
    let loaded = null;
    for (const p of pathCandidates) {
      try {
        const res = await fetch(p, { cache: 'no-store' });
        if (!res.ok) {
          console.error('[CommentaryLoader] Failed fetching ' + p + ' -> HTTP ' + res.status);
          continue;
        }
        const rawText = (await res.text()).replace(/^﻿/, '');
        loaded = JSON.parse(rawText);
        break;
      } catch (err) {
        console.error('[CommentaryLoader] Error reading/parsing ' + p + ':', err);
      }
    }

    if (!loaded || typeof loaded !== 'object') {
      console.error('[CommentaryLoader] Invalid or missing JSON in commentaries/ar.json');
      throw new Error('تعذر قراءة أو تحليل الملف المحلي commentaries/ar.json.');
    }
    state.commentaryCache = loaded;
    data = loaded;
  }

  const candidateKeys = [
    bookObj.code + ':' + chapterNum + ':' + verseNum,
    bookObj.id + ':' + chapterNum + ':' + verseNum,
    bookObj.code + ':' + chapterNum,
    bookObj.id + ':' + chapterNum,
    bookObj.code,
    String(bookObj.id)
  ];

  for (const k of candidateKeys) {
    if (Object.prototype.hasOwnProperty.call(data, k) && data[k]) {
      if (typeof data[k] === 'string') return { key: k, text: data[k] };
      if (typeof data[k] === 'object') {
        const vEntry = data[k][String(verseNum)] || data[k][String(chapterNum)];
        if (typeof vEntry === 'string') return { key: k, text: vEntry };
        if (vEntry && typeof vEntry.text === 'string') return { key: k, text: vEntry.text };
      }
    }
  }

  console.error('[CommentaryLoader] No matching key found in commentaries/ar.json:', {
    bookId: bookObj.id,
    bookCode: bookObj.code,
    chapter: chapterNum,
    verse: verseNum,
    checkedKeys: candidateKeys
  });
  return null;
}

async function getThiagoBible(transObj) {
  if (state.bibleCache[transObj.id]) return state.bibleCache[transObj.id];
  const urls = [
    'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/' + transObj.thiagoFile,
    'https://cdn.jsdelivr.net/gh/thiagobodruk/bible@master/json/' + transObj.thiagoFile
  ];
  for (const u of urls) {
    try {
      const data = await fetchJsonSafe(u);
      if (Array.isArray(data) && data.length > 0) {
        state.bibleCache[transObj.id] = data;
        return data;
      }
    } catch (_) {}
  }
  throw new Error('فشل تحميل ملف الترجمة المفتوح');
}

async function fetchChapterVerses(transId, bookId, chapterNum) {
  const t = getTrans(transId);
  const b = getBook(bookId);
  const key = transId + ':' + bookId + ':' + chapterNum;
  if (state.chapterCache[key]) return state.chapterCache[key];

  if (t.scope === 'ot' && bookId > 39) throw new Error('هذا النص مخصص للعهد القديم فقط (الأسفار 1–39).');
  if (t.scope === 'nt' && bookId < 40) throw new Error('هذا النص مخصص للعهد الجديد فقط (الأسفار 40–66).');

  if (t.helloaoId) {
    try {
      const data = await fetchJsonSafe('https://bible.helloao.org/api/' + t.helloaoId + '/' + b.code + '/' + chapterNum + '.json');
      const content = (data.chapter && data.chapter.content) ? data.chapter.content : [];
      const verses = content.filter(function(c) { return c.type === 'verse'; }).map(function(v) {
        const txt = (v.content || []).map(function(x) { return typeof x === 'string' ? x : (x.text || ''); }).join(' ').trim();
        return { verse: v.number, text: txt };
      }).filter(function(v) { return v.text; });
      if (verses.length > 0) { state.chapterCache[key] = verses; return verses; }
    } catch (_) {}
  }

  if (t.bollsCode) {
    try {
      const data = await fetchJsonSafe('https://bolls.life/get-text/' + t.bollsCode + '/' + bookId + '/' + chapterNum + '/');
      if (Array.isArray(data)) {
        const verses = data.map(function(item, i) {
          return { verse: item.verse || (i + 1), text: String(item.text || '').replace(/<[^>]*>/g, '').trim() };
        }).filter(function(v) { return v.text; });
        if (verses.length > 0) { state.chapterCache[key] = verses; return verses; }
      }
    } catch (_) {}
  }

  if (t.thiagoFile) {
    try {
      const full = await getThiagoBible(t);
      const bookIdx = t.scope === 'nt' ? (bookId - 40) : (bookId - 1);
      const raw = full[bookIdx] && full[bookIdx].chapters ? full[bookIdx].chapters[chapterNum - 1] : null;
      if (Array.isArray(raw) && raw.length > 0) {
        const verses = raw.map(function(txt, i) { return { verse: i + 1, text: String(txt || '').trim() }; });
        state.chapterCache[key] = verses;
        return verses;
      }
    } catch (_) {}
  }

  if (t.id === 'ar_svd' && bookId === 1 && chapterNum === 1) return FALLBACK_GEN_1;
  throw new Error('تعذر جلب الإصحاح من المصادر المفتوحة والوسيط.');
}

async function loadChapterData() {
  const token = ++state.loadToken;
  const versesAEl = document.getElementById('versesA');
  const versesBEl = document.getElementById('versesB');
  const bookObj = getBook(state.book);
  const transA = getTrans(state.transA);
  const searchQuery = document.getElementById('searchInput').value || '';

  applyLangChip(document.getElementById('langChipA'), transA);
  versesAEl.innerHTML = '<div class="info-card">⏳ جاري تحميل النص الكتابي...</div>';

  try {
    const versesA = await fetchChapterVerses(state.transA, state.book, state.chapter);
    if (token !== state.loadToken) return;
    state.versesDataA = versesA;
    if (state.selectedVerseIndex >= state.versesDataA.length) state.selectedVerseIndex = 0;
    document.getElementById('headerA').textContent = transA.name;
    document.getElementById('metaA').textContent = (transA.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataA.length + ' آية)';
    renderVerses(versesAEl, state.versesDataA, state.transA, searchQuery);
  } catch (err) {
    if (token !== state.loadToken) return;
    state.versesDataA = [];
    document.getElementById('headerA').textContent = transA.name;
    document.getElementById('metaA').textContent = 'غير متاح لهذا السفر';
    versesAEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + ' <button type="button" class="verse-action-btn" id="retryLoadBtn">إعادة المحاولة</button></div>';
    const retry = document.getElementById('retryLoadBtn');
    if (retry) retry.addEventListener('click', loadChapterData);
  }

  if (state.isParallel) {
    const transB = getTrans(state.transB);
    applyLangChip(document.getElementById('langChipB'), transB);
    versesBEl.innerHTML = '<div class="info-card">⏳ جاري تحميل نص المقارنة...</div>';
    try {
      const versesB = await fetchChapterVerses(state.transB, state.book, state.chapter);
      if (token !== state.loadToken) return;
      state.versesDataB = versesB;
      document.getElementById('headerB').textContent = transB.name;
      document.getElementById('metaB').textContent = (transB.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataB.length + ' آية)';
      renderVerses(versesBEl, state.versesDataB, state.transB, searchQuery);
    } catch (errB) {
      if (token !== state.loadToken) return;
      state.versesDataB = [];
      document.getElementById('headerB').textContent = transB.name;
      document.getElementById('metaB').textContent = 'غير متاح لهذا السفر';
      versesBEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(errB.message) + '</div>';
    }
  }
}

function rerenderAllVerses() {
  const q = document.getElementById('searchInput').value || '';
  if (state.versesDataA.length) renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, q);
  if (state.isParallel && state.versesDataB.length) renderVerses(document.getElementById('versesB'), state.versesDataB, state.transB, q);
}

function renderVerses(container, verses, transId, searchQuery) {
  const meta = getTrans(transId);
  container.setAttribute('dir', meta.dir);
  container.setAttribute('lang', meta.lang);
  const q = (searchQuery || '').trim();
  const re = q ? (meta.lang === 'ar' ? buildArabicFlexibleRegex(q) : new RegExp('(' + escapeRegex(q) + ')', 'gi')) : null;

  container.innerHTML = verses.map(function(v, idx) {
    const rawText = (meta.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(v.text) : v.text;
    let textHtml = escapeHtml(rawText);
    if (re) textHtml = textHtml.replace(re, '<mark>$1</mark>');
    const isSel = idx === state.selectedVerseIndex;
    return '<div class="verse-item' + (isSel ? ' selected' : '') + '" data-index="' + idx + '">' +
      '<span class="verse-num">' + v.verse + '</span><span class="verse-text">' + textHtml + '</span>' +
      '<div class="verse-actions' + (isSel ? '' : ' hidden') + '">' +
        '<button type="button" class="verse-action-btn" data-action="copy" data-index="' + idx + '">📋 نسخ</button>' +
        '<button type="button" class="verse-action-btn" data-action="lexicon" data-index="' + idx + '">🔤 أصل الكلمات</button>' +
        '<button type="button" class="verse-action-btn" data-action="slide" data-index="' + idx + '">🖥️ عرض شريحة</button>' +
      '</div></div>';
  }).join('');
}

async function copyVerse(idx, transId) {
  const list = transId === state.transB ? state.versesDataB : state.versesDataA;
  const v = list[idx];
  if (!v) return;
  const b = getBook(state.book);
  const text = v.text + ' — ' + b.ar + ' ' + state.chapter + ':' + v.verse;
  try {
    await navigator.clipboard.writeText(text);
    showToast('✅ تم نسخ الآية إلى الحافظة');
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('✅ تم نسخ الآية');
  }
}

/* 3. النطق الصوتي والترجمة العربية السطرية للكلمات العبرية واليونانية */
function buildPhoneticPronunciation(cleanWord, isOT) {
  if (LEXICON_DICT[cleanWord] && LEXICON_DICT[cleanWord].translit) {
    return LEXICON_DICT[cleanWord].translit;
  }
  if (isOT) {
    const stripped = cleanWord.replace(/[֑-ׇ]/g, '');
    if (LEXICON_DICT[stripped] && LEXICON_DICT[stripped].translit) {
      return LEXICON_DICT[stripped].translit;
    }
    let out = '';
    for (let i = 0; i < cleanWord.length; i++) {
      const ch = cleanWord[i];
      const next = cleanWord[i + 1] || '';
      if (/[֑-ׇ]/.test(ch)) continue;
      if (next === 'ּ' && HEBREW_PHONETIC_MAP[ch + 'ּ']) {
        out += HEBREW_PHONETIC_MAP[ch + 'ּ'];
        i++;
      } else if (HEBREW_PHONETIC_MAP[ch]) {
        out += HEBREW_PHONETIC_MAP[ch];
      }
    }
    return out ? ('نطق عبري: ' + out) : 'نطق عبري';
  } else {
    const lower = cleanWord.toLowerCase();
    if (LEXICON_DICT[lower] && LEXICON_DICT[lower].translit) {
      return LEXICON_DICT[lower].translit;
    }
    let out = '';
    for (let i = 0; i < lower.length; i++) {
      const ch = lower[i];
      if (GREEK_PHONETIC_MAP[ch]) out += GREEK_PHONETIC_MAP[ch];
    }
    return out ? ('نطق يوناني: ' + out) : 'نطق يوناني';
  }
}

function buildArabicGloss(cleanWord, isOT) {
  if (LEXICON_DICT[cleanWord] && LEXICON_DICT[cleanWord].gloss) {
    return LEXICON_DICT[cleanWord].gloss;
  }
  const stripped = cleanWord.replace(/[֑-ׇ]/g, '').toLowerCase();
  if (LEXICON_DICT[stripped] && LEXICON_DICT[stripped].gloss) {
    return LEXICON_DICT[stripped].gloss;
  }
  return isOT ? 'مفردة عبرية (OT)' : 'مفردة يونانية (NT)';
}

async function openLexiconPanel(idx) {
  const drawer = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');
  const toolbar = document.getElementById('commentaryToolbar');
  const bookObj = getBook(state.book);
  const verseObj = state.versesDataA[idx] || state.versesDataA[0];
  const vNum = verseObj ? verseObj.verse : (idx + 1);
  const isOT = state.book <= 39;
  const origTransId = isOT ? 'he_wlc' : 'el_lxx_nt';
  const origLang = isOT ? 'he' : 'el';

  toolbar.classList.add('hidden');
  drawer.classList.remove('hidden');
  title.textContent = '🔤 القاموس والأصول — ' + bookObj.ar + ' ' + state.chapter + ':' + vNum;
  body.innerHTML = '<div class="info-card">⏳ جاري جلب النص الأصلي (' + (isOT ? 'العبري WLC' : 'اليوناني NT') + ')...</div>';

  try {
    const origVerses = await fetchChapterVerses(origTransId, state.book, state.chapter);
    const matched = origVerses.find(function(x) { return Number(x.verse) === Number(vNum); }) || origVerses[idx];
    if (!matched) {
      body.innerHTML = '<div class="info-card">لم يتم العثور على الآية في النص الأصلي.</div>';
      return;
    }
    const words = matched.text.split(/\s+/).filter(Boolean);
    const tokensHtml = words.map(function(w) {
      const clean = w.replace(/[.,;:··׃،؟!?«»"()]/g, '');
      const gloss = buildArabicGloss(clean, isOT);
      const translit = buildPhoneticPronunciation(clean, isOT);
      return '<div class="token-card">' +
        '<span class="token-orig" lang="' + origLang + '">' + escapeHtml(clean) + '</span>' +
        '<span class="token-gloss" dir="rtl">' + escapeHtml(gloss) + '</span>' +
        '<span class="token-translit" data-lang="' + origLang + '">' + escapeHtml(translit) + '</span>' +
        '<span class="token-code">' + (isOT ? 'OT • HE' : 'NT • GR') + '</span>' +
      '</div>';
    }).join('');

    body.innerHTML =
      '<div class="info-card" dir="' + (isOT ? 'rtl' : 'ltr') + '">' +
        '<strong>' + (isOT ? 'النص العبري الأصلي (WLC):' : 'النص اليوناني الأصلي (NT):') + '</strong><br>' +
        '<span lang="' + origLang + '" style="font-size:21px;">' + escapeHtml(matched.text) + '</span>' +
      '</div>' +
      '<div class="source-note">أسفل كل كلمة أصلية يظهر معناها العربي ونطقها الصوتي (' + (isOT ? 'العبري' : 'اليوناني') + ').</div>' +
      '<div class="token-grid">' + tokensHtml + '</div>';
  } catch (err) {
    body.innerHTML = '<div class="error-box">⚠️ تعذر جلب النص الأصلي: ' + escapeHtml(err.message) + '</div>';
  }
  if (window.innerWidth <= 1080) drawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function openStudyNotes() {
  const drawer = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');
  const toolbar = document.getElementById('commentaryToolbar');
  const bookObj = getBook(state.book);
  const srcId = state.commentarySource;

  toolbar.classList.remove('hidden');
  drawer.classList.remove('hidden');
  title.textContent = '📖 مكتبة التفاسير — ' + bookObj.ar + ' ' + state.chapter;
  body.innerHTML = '<div class="info-card">⏳ جاري تحميل التفسير...</div>';

  if (srcId === 'ar_custom_json') {
    try {
      const activeVerse = state.versesDataA[state.selectedVerseIndex] || state.versesDataA[0];
      const vNum = activeVerse ? activeVerse.verse : 1;
      const found = await loadArabicCustomCommentary(bookObj, state.chapter, vNum);
      if (found) {
        body.innerHTML =
          '<div class="info-card">' +
            '<strong>تفسير عربي إنجيلي (<code>' + escapeHtml(found.key) + '</code>):</strong><br>' +
            '<p style="margin-top:6px;">' + escapeHtml(found.text) + '</p>' +
          '</div>';
      } else {
        body.innerHTML = '<div class="info-card">لا يوجد تفسير مسجل في <code>commentaries/ar.json</code> للآية ' + vNum + ' من ' + escapeHtml(bookObj.ar) + ' ' + state.chapter + ' حالياً.</div>';
      }
      return;
    } catch (err) {
      body.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + '</div>';
      return;
    }
  }

  if (srcId === 'ar_open_index') {
    body.innerHTML =
      '<div class="info-card"><strong>فهرس التفاسير العربية المفتوحة (GitHub / Archive):</strong><br>' +
      '• <a href="https://archive.org/search?query=arabic+bible+commentary" target="_blank" rel="noopener">Internet Archive — تفاسير عربية مفتوحة</a><br>' +
      '• <a href="https://github.com/topics/arabic-bible" target="_blank" rel="noopener">GitHub — مستودعات عربية مفتوحة</a><br>' +
      '<div class="source-note">يمكنك إضافة مدخلات جديدة داخل الملف المحلي <code>commentaries/ar.json</code>.</div></div>';
    return;
  }

  if (srcId === 'ar_svd_notes') {
    const cards = state.versesDataA.slice(0, 12).map(function(v) {
      return '<div class="info-card"><strong>آية ' + v.verse + ':</strong> ' + escapeHtml(v.text) + '</div>';
    }).join('');
    body.innerHTML = '<div class="info-card"><strong>سياق إصحاح ' + bookObj.ar + ' ' + state.chapter + '</strong> (' + (state.book <= 39 ? 'العهد القديم' : 'العهد الجديد') + ')</div>' + (cards || '<div class="info-card">لا توجد آيات محمّلة حالياً.</div>');
    return;
  }

  if (srcId === 'calvin-archive') {
    const query = encodeURIComponent('John Calvin commentary ' + bookObj.en);
    body.innerHTML =
      '<div class="info-card" dir="ltr"><strong>John Calvin Commentaries (Reformed / Calvinist)</strong><br>' +
      'Book: <b>' + escapeHtml(bookObj.en) + '</b> • Chapter: <b>' + state.chapter + '</b><br>' +
      '<a href="https://ccel.org/search?q=' + query + '" target="_blank" rel="noopener">Open in CCEL (Christian Classics Ethereal Library)</a> • ' +
      '<a href="https://archive.org/details/calvinscommentar00calv?q=' + encodeURIComponent(bookObj.en + ' ' + state.chapter) + '" target="_blank" rel="noopener">Search Internet Archive</a></div>';
    return;
  }

  try {
    const data = await fetchJsonSafe('https://bible.helloao.org/api/c/' + srcId + '/' + bookObj.code + '/' + state.chapter + '.json');
    const content = (data.chapter && data.chapter.content) ? data.chapter.content : [];
    const items = content.filter(function(i) { return i.type === 'verse'; }).map(function(item, i) {
      const txt = (item.content || []).map(function(c) { return typeof c === 'string' ? c : (c.text || ''); }).join(' ').trim();
      return '<div class="info-card" dir="ltr"><strong>Verse ' + escapeHtml(item.number) + ':</strong> ' + escapeHtml(txt) +
        '<div class="info-actions" dir="rtl"><button type="button" class="verse-action-btn" data-tr-idx="' + i + '">🌐 ترجمة إلى العربية</button></div>' +
        '<div class="tr-out hidden" id="trOut_' + i + '"></div></div>';
    });
    body.innerHTML = items.length ? items.join('') : '<div class="info-card">لا توجد شروحات متوفرة لهذا الإصحاح.</div>';
  } catch (_) {
    body.innerHTML = '<div class="error-box">⚠️ تعذر الوصول إلى خادم التفسير الخارجي.</div>';
  }
}

async function translateTextToAr(text) {
  try {
    const tr = await fetchJsonSafe('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(String(text || '').slice(0, 360)) + '&langpair=en|ar');
    return (tr.responseData && tr.responseData.translatedText) ? tr.responseData.translatedText : '';
  } catch (_) {
    return '';
  }
}

function openMapModal() {
  document.getElementById('mapModal').classList.remove('hidden');
  const listEl = document.getElementById('mapLocationsList');
  listEl.innerHTML = BIBLE_LOCATIONS.map(function(loc, i) {
    return '<button type="button" class="loc-badge" data-loc-idx="' + i + '">' + escapeHtml(loc.name) + '</button>';
  }).join('');

  if (typeof L === 'undefined') {
    document.getElementById('mapContainer').innerHTML = '<div class="info-card">تعذر تحميل مكتبة الخرائط (Leaflet). تحقق من اتصال الإنترنت.</div>';
    return;
  }

  setTimeout(function() {
    if (!state.mapInstance) {
      state.mapInstance = L.map('mapContainer').setView([31.7767, 35.2345], 6);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(state.mapInstance);
      state.mapMarkers = BIBLE_LOCATIONS.map(function(loc) {
        return L.marker([loc.lat, loc.lng]).addTo(state.mapInstance)
          .bindPopup('<strong>' + escapeHtml(loc.name) + '</strong><br>' + escapeHtml(loc.desc));
      });
    } else {
      state.mapInstance.invalidateSize();
    }
  }, 80);
}

/* 2. العرض التقديمي: Fullscreen API + شاشة مزدوجة + تكديس المقارنة عمودياً */
function isValidHexColor(c) {
  return /^#[0-9a-fA-F]{6}$/.test(String(c || ''));
}

function buildSlidePayload() {
  const total = state.versesDataA.length;
  const idx = Math.max(0, Math.min(total - 1, state.selectedVerseIndex));
  const vA = state.versesDataA[idx];
  const vB = state.isParallel ? state.versesDataB[idx] : null;
  const bookObj = getBook(state.book);
  const tA = getTrans(state.transA);
  const tB = state.isParallel ? getTrans(state.transB) : null;

  const textA = vA ? ((tA.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(vA.text) : vA.text) : '';
  const textB = (state.isParallel && vB && tB)
    ? ((tB.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(vB.text) : vB.text)
    : '';

  let arabicRow = null;
  let comparedRow = null;

  if (state.isParallel && vB && tB) {
    if (tA.lang === 'ar') {
      arabicRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name };
      comparedRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name };
    } else if (tB.lang === 'ar') {
      arabicRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name };
      comparedRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name };
    } else {
      arabicRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name };
      comparedRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name };
    }
  }

  return {
    idx: idx,
    total: total,
    verseNum: vA ? vA.verse : (idx + 1),
    refText: bookObj.ar + ' (' + bookObj.en + ') ' + state.chapter + ':' + (vA ? vA.verse : (idx + 1)),
    fontSize: Number(state.presFontSize) || 42,
    bgColor: isValidHexColor(state.presBgColor) ? state.presBgColor : '#0b1324',
    textColor: isValidHexColor(state.presTextColor) ? state.presTextColor : '#f8fafc',
    isParallel: Boolean(arabicRow && comparedRow),
    singleRow: { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name },
    arabicRow: arabicRow,
    comparedRow: comparedRow
  };
}

function buildAudienceHtml(payload) {
  const bodyInner = payload.isParallel
    ? ('<div class="slide-stack">' +
        '<div class="row-ar" dir="' + escapeHtml(payload.arabicRow.dir) + '" lang="' + escapeHtml(payload.arabicRow.lang) + '">' +
          '<span class="row-label">' + escapeHtml(payload.arabicRow.label) + '</span>' +
          '<div>' + escapeHtml(payload.arabicRow.text) + '</div>' +
        '</div>' +
        '<div class="row-cmp" dir="' + escapeHtml(payload.comparedRow.dir) + '" lang="' + escapeHtml(payload.comparedRow.lang) + '">' +
          '<span class="row-label">' + escapeHtml(payload.comparedRow.label) + '</span>' +
          '<div>' + escapeHtml(payload.comparedRow.text) + '</div>' +
        '</div>' +
      '</div>')
    : ('<div dir="' + escapeHtml(payload.singleRow.dir) + '" lang="' + escapeHtml(payload.singleRow.lang) + '">' +
        escapeHtml(payload.singleRow.text) +
      '</div>');

  return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>عرض الجمهور — مشكاة الكتاب المقدس</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@600;700;800&family=Merriweather:wght@400;700&family=Noto+Sans+Hebrew:wght@400;700&family=Noto+Serif+Greek:wght@400;700&display=swap" rel="stylesheet">' +
    '<style>*{box-sizing:border-box;margin:0;padding:0}body{min-height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:36px 5%;background:' + escapeHtml(payload.bgColor) + ';color:' + escapeHtml(payload.textColor) + ';font-family:\'Cairo\',sans-serif;text-align:center;transition:background .2s,color .2s}.stage{width:100%;max-width:1200px;font-size:' + Number(payload.fontSize) + 'px;line-height:1.7}.slide-stack{display:flex;flex-direction:column;gap:24px}.row-ar{padding-bottom:20px;border-bottom:1px solid rgba(255,255,255,.2);font-family:\'Amiri\',serif;font-weight:700}.row-cmp{opacity:.95}.row-label{display:block;font-family:\'Cairo\',sans-serif;font-size:14px;color:#93c5fd;margin-bottom:6px;text-align:start}[lang="he"]{font-family:\'Noto Sans Hebrew\',serif}[lang="el"]{font-family:\'Noto Serif Greek\',serif}[lang="en"]{font-family:\'Merriweather\',serif}.ref{margin-top:26px;font-size:0.48em;color:#60a5fa;font-weight:800}</style>' +
    '</head><body><main class="stage" id="stage">' + bodyInner + '<div class="ref">' + escapeHtml(payload.refText) + '</div></main>' +
    '<script>function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}window.addEventListener("message",function(e){if(!e.data)return;if(e.data.type==="SLIDE_CLOSE")window.close();if(e.data.type==="SLIDE_UPDATE"){const p=e.data.payload;if(/^#[0-9a-fA-F]{6}$/.test(p.bgColor))document.body.style.background=p.bgColor;if(/^#[0-9a-fA-F]{6}$/.test(p.textColor))document.body.style.color=p.textColor;const st=document.getElementById("stage");st.style.fontSize=(Number(p.fontSize)||42)+"px";const refHtml=\x27<div class="ref">\x27+esc(p.refText)+\x27</div>\x27;st.innerHTML=p.isParallel?(\x27<div class="slide-stack"><div class="row-ar" dir="\x27+esc(p.arabicRow.dir)+\x27" lang="\x27+esc(p.arabicRow.lang)+\x27"><span class="row-label">\x27+esc(p.arabicRow.label)+\x27</span><div>\x27+esc(p.arabicRow.text)+\x27</div></div><div class="row-cmp" dir="\x27+esc(p.comparedRow.dir)+\x27" lang="\x27+esc(p.comparedRow.lang)+\x27"><span class="row-label">\x27+esc(p.comparedRow.label)+\x27</span><div>\x27+esc(p.comparedRow.text)+\x27</div></div></div>\x27):(\x27<div dir="\x27+esc(p.singleRow.dir)+\x27" lang="\x27+esc(p.singleRow.lang)+\x27">\x27+esc(p.singleRow.text)+\x27</div>\x27);st.insertAdjacentHTML("beforeend",refHtml);}});</script></body></html>';

function syncAudienceWindow(payload) {
  if (presChannel) {
    try { presChannel.postMessage({ type: 'SLIDE_UPDATE', payload: payload }); } catch (_) {}
  }
  if (audienceWin && !audienceWin.closed) {
    try { audienceWin.postMessage({ type: 'SLIDE_UPDATE', payload: payload }, '*'); } catch (_) {}
  }
}

async function openDualScreenAudience() {
  const payload = buildSlidePayload();
  const html = buildAudienceHtml(payload);
  let features = 'popup=yes,width=1280,height=720,left=100,top=100';
  let dualDetected = false;

  if (typeof window.getScreenDetails === 'function') {
    try {
      const details = await window.getScreenDetails();
      const screens = details.screens || [];
      const external = screens.find(function(s) {
        return s !== details.currentScreen && (s.isExtended || screens.length > 1);
      });
      if (external) {
        dualDetected = true;
        features = 'popup=yes,left=' + external.availLeft + ',top=' + external.availTop + ',width=' + external.availWidth + ',height=' + external.availHeight;
      }
    } catch (err) {
      console.warn('[DualScreen] getScreenDetails fallback to popup:', err);
    }
  }

  try {
    if (audienceWin && !audienceWin.closed) audienceWin.close();
    audienceWin = window.open('', 'EastAgapeAudienceDisplay', features);
    if (audienceWin) {
      audienceWin.document.open();
      audienceWin.document.write(html);
      audienceWin.document.close();
      document.getElementById('presDisplayModeBadge').textContent = dualDetected
        ? '📺 شاشة خارجية مفعّلة (Presenter View)'
        : '🪟 نافذة جمهور منفصلة (اسحبها للشاشة الثانية)';
      showToast(dualDetected ? 'تم فتح عرض الجمهور على الشاشة الثانية' : 'تم فتح نافذة العرض المنفصلة');
    } else {
      showToast('يرجى السماح بالنوافذ المنبثقة (Pop-ups) لفتح شاشة الجمهور');
    }
  } catch (e) {
    console.error('[DualScreen] Failed opening audience window:', e);
    showToast('تعذر فتح نافذة الشاشة الثانية');
  }
}

async function requestOverlayFullscreen() {
  const overlay = document.getElementById('presentationOverlay');
  if (!document.fullscreenElement && overlay && typeof overlay.requestFullscreen === 'function') {
    try {
      await overlay.requestFullscreen();
    } catch (err) {
      console.warn('[Presentation] Fullscreen API declined or unavailable:', err);
    }
  }
}

async function exitPresentation() {
  document.getElementById('presentationOverlay').classList.add('hidden');
  if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
    try { await document.exitFullscreen(); } catch (_) {}
  }
  if (presChannel) {
    try { presChannel.postMessage({ type: 'SLIDE_CLOSE' }); } catch (_) {}
  }
  if (audienceWin && !audienceWin.closed) {
    try { audienceWin.postMessage({ type: 'SLIDE_CLOSE' }, '*'); } catch (_) {}
  }
}

async function openPresentation(startIndex) {
  if (!state.versesDataA.length) {
    showToast('لا توجد آيات محمّلة للعرض.');
    return;
  }
  if (typeof startIndex === 'number') state.selectedVerseIndex = startIndex;
  document.getElementById('presentationOverlay').classList.remove('hidden');
  renderPresentationSlide();
  await requestOverlayFullscreen();
}

function renderPresentationSlide() {
  const payload = buildSlidePayload();
  if (!payload.total) return;
  state.selectedVerseIndex = payload.idx;

  const overlay = document.getElementById('presentationOverlay');
  const slideEl = document.getElementById('presSlideContent');
  overlay.style.background = payload.bgColor;
  overlay.style.color = payload.textColor;
  slideEl.style.fontSize = payload.fontSize + 'px';
  document.getElementById('presSlideCounter').textContent = (payload.idx + 1) + ' / ' + payload.total;

  if (payload.isParallel) {
    slideEl.innerHTML =
      '<div class="pres-compare-stack">' +
        '<div class="pres-row-arabic" dir="' + escapeHtml(payload.arabicRow.dir) + '" lang="' + escapeHtml(payload.arabicRow.lang) + '">' +
          '<span class="pres-row-label">' + escapeHtml(payload.arabicRow.label) + '</span>' +
          '<div>' + escapeHtml(payload.arabicRow.text) + '</div>' +
        '</div>' +
        '<div class="pres-row-compared" dir="' + escapeHtml(payload.comparedRow.dir) + '" lang="' + escapeHtml(payload.comparedRow.lang) + '">' +
          '<span class="pres-row-label">' + escapeHtml(payload.comparedRow.label) + '</span>' +
          '<div>' + escapeHtml(payload.comparedRow.text) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="pres-ref">' + escapeHtml(payload.refText) + '</div>';
  } else {
    slideEl.innerHTML =
      '<div dir="' + escapeHtml(payload.singleRow.dir) + '" lang="' + escapeHtml(payload.singleRow.lang) + '">' +
        escapeHtml(payload.singleRow.text) +
      '</div>' +
      '<div class="pres-ref">' + escapeHtml(payload.refText) + '</div>';
  }

  syncAudienceWindow(payload);
}

function handleVerseContainerClick(e, transId) {
  const actionBtn = e.target.closest('[data-action]');
  if (actionBtn) {
    e.stopPropagation();
    const idx = parseInt(actionBtn.dataset.index, 10);
    const action = actionBtn.dataset.action;
    state.selectedVerseIndex = idx;
    rerenderAllVerses();
    if (action === 'copy') copyVerse(idx, transId);
    else if (action === 'lexicon') openLexiconPanel(idx);
    else if (action === 'slide') openPresentation(idx);
    return;
  }
  const item = e.target.closest('.verse-item');
  if (item) {
    state.selectedVerseIndex = parseInt(item.dataset.index, 10);
    rerenderAllVerses();
  }
}

function bindEvents() {
  document.getElementById('translationA').addEventListener('change', function(e) { state.transA = e.target.value; loadChapterData(); });
  document.getElementById('translationB').addEventListener('change', function(e) { state.transB = e.target.value; loadChapterData(); });
  document.getElementById('bookSelect').addEventListener('change', function(e) {
    state.book = parseInt(e.target.value, 10);
    state.chapter = 1;
    state.selectedVerseIndex = 0;
    populateChapters();
    loadChapterData();
  });
  document.getElementById('chapterSelect').addEventListener('change', function(e) {
    state.chapter = parseInt(e.target.value, 10);
    state.selectedVerseIndex = 0;
    loadChapterData();
  });

  document.getElementById('versesA').addEventListener('click', function(e) { handleVerseContainerClick(e, state.transA); });
  document.getElementById('versesB').addEventListener('click', function(e) { handleVerseContainerClick(e, state.transB); });

  document.getElementById('proxyConfigBtn').addEventListener('click', function() {
    document.getElementById('customProxyInput').value = state.customProxy;
    document.getElementById('proxyModal').classList.remove('hidden');
  });
  document.getElementById('closeProxyBtn').addEventListener('click', function() { document.getElementById('proxyModal').classList.add('hidden'); });
  document.getElementById('saveProxyBtn').addEventListener('click', function() {
    const val = document.getElementById('customProxyInput').value.trim();
    if (val && !isTrustedRemoteUrl(val)) {
      showToast('يرجى إدخال رابط http/https صحيح للوسيط');
      return;
    }
    state.customProxy = val;
    try { localStorage.setItem('mishkat_custom_proxy', state.customProxy); } catch (_) {}
    state.chapterCache = {};
    updateProxyBadge();
    document.getElementById('proxyModal').classList.add('hidden');
    loadChapterData();
  });
  document.getElementById('clearProxyBtn').addEventListener('click', function() {
    state.customProxy = '';
    try { localStorage.removeItem('mishkat_custom_proxy'); } catch (_) {}
    document.getElementById('customProxyInput').value = '';
    updateProxyBadge();
  });

  document.getElementById('toggleCompareBtn').addEventListener('click', function(e) {
    state.isParallel = !state.isParallel;
    e.currentTarget.classList.toggle('active', state.isParallel);
    document.getElementById('wrapTransB').classList.toggle('hidden', !state.isParallel);
    document.getElementById('columnB').classList.toggle('hidden', !state.isParallel);
    document.getElementById('readerContainer').className = state.isParallel ? 'reader-grid parallel-mode' : 'reader-grid single-mode';
    loadChapterData();
  });
  document.getElementById('toggleInterlinearBtn').addEventListener('click', function() { openLexiconPanel(state.selectedVerseIndex); });
  document.getElementById('toggleStudyBtn').addEventListener('click', openStudyNotes);
  document.getElementById('closeSidePanelBtn').addEventListener('click', function() { document.getElementById('sidePanel').classList.add('hidden'); });

  document.querySelectorAll('.seg-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.seg-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      state.commentaryLang = btn.dataset.commLang;
      populateCommentarySources();
      openStudyNotes();
    });
  });
  document.getElementById('commentarySourceSelect').addEventListener('change', function(e) { state.commentarySource = e.target.value; openStudyNotes(); });
  document.getElementById('sidePanelContent').addEventListener('click', async function(e) {
    const trBtn = e.target.closest('[data-tr-idx]');
    if (!trBtn) return;
    const card = trBtn.closest('.info-card');
    const out = document.getElementById('trOut_' + trBtn.dataset.trIdx);
    if (!out) return;
    out.classList.remove('hidden');
    out.textContent = '⏳ جاري الترجمة...';
    const raw = card.textContent.replace('🌐 ترجمة إلى العربية', '').trim();
    out.textContent = (await translateTextToAr(raw)) || 'تعذر الترجمة.';
  });

  document.getElementById('diacriticsToggleBtn').addEventListener('click', function(e) {
    state.showDiacritics = !state.showDiacritics;
    e.currentTarget.classList.toggle('active', state.showDiacritics);
    rerenderAllVerses();
  });
  document.getElementById('searchInput').addEventListener('input', rerenderAllVerses);
  document.getElementById('fontIncreaseBtn').addEventListener('click', function() {
    state.fontSize = Math.min(36, state.fontSize + 2);
    document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px');
  });
  document.getElementById('fontDecreaseBtn').addEventListener('click', function() {
    state.fontSize = Math.max(15, state.fontSize - 2);
    document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px');
  });
  document.getElementById('themeToggleBtn').addEventListener('click', function(e) {
    document.body.classList.toggle('dark-theme');
    e.currentTarget.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
  });

  document.getElementById('openMapBtn').addEventListener('click', openMapModal);
  document.getElementById('closeMapBtn').addEventListener('click', function() { document.getElementById('mapModal').classList.add('hidden'); });
  document.getElementById('mapLocationsList').addEventListener('click', function(e) {
    const btn = e.target.closest('[data-loc-idx]');
    if (!btn || !state.mapInstance) return;
    const i = parseInt(btn.dataset.locIdx, 10);
    const loc = BIBLE_LOCATIONS[i];
    if (!loc) return;
    state.mapInstance.setView([loc.lat, loc.lng], 10);
    if (state.mapMarkers[i]) state.mapMarkers[i].openPopup();
  });

  document.getElementById('presentationBtn').addEventListener('click', function() { openPresentation(state.selectedVerseIndex); });
  document.getElementById('exitPresentationBtn').addEventListener('click', exitPresentation);
  document.getElementById('presDualScreenBtn').addEventListener('click', openDualScreenAudience);
  document.getElementById('presPrevBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex > 0) { state.selectedVerseIndex--; renderPresentationSlide(); }
  });
  document.getElementById('presNextBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex < state.versesDataA.length - 1) { state.selectedVerseIndex++; renderPresentationSlide(); }
  });
  document.getElementById('presFontUp').addEventListener('click', function() {
    state.presFontSize = Math.min(72, state.presFontSize + 4);
    renderPresentationSlide();
  });
  document.getElementById('presFontDown').addEventListener('click', function() {
    state.presFontSize = Math.max(18, state.presFontSize - 4);
    renderPresentationSlide();
  });
  document.getElementById('presBgColor').addEventListener('input', function(e) {
    state.presBgColor = e.target.value;
    renderPresentationSlide();
  });
  document.getElementById('presTextColor').addEventListener('input', function(e) {
    state.presTextColor = e.target.value;
    renderPresentationSlide();
  });

  document.addEventListener('fullscreenchange', function() {
    const presOpen = !document.getElementById('presentationOverlay').classList.contains('hidden');
    if (!document.fullscreenElement && presOpen) {
      document.getElementById('presDisplayModeBadge').textContent = '🖥️ عرض نافذة';
    } else if (document.fullscreenElement && presOpen) {
      document.getElementById('presDisplayModeBadge').textContent = '🖥️ عرض كامل (Fullscreen)';
    }
  });

  document.addEventListener('keydown', function(e) {
    const presOpen = !document.getElementById('presentationOverlay').classList.contains('hidden');
    if (presOpen) {
      if (e.key === 'Escape') {
        exitPresentation();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        if (state.selectedVerseIndex < state.versesDataA.length - 1) { state.selectedVerseIndex++; renderPresentationSlide(); }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.selectedVerseIndex > 0) { state.selectedVerseIndex--; renderPresentationSlide(); }
      }
      return;
    }
    if (e.key === 'Escape') {
      document.getElementById('proxyModal').classList.add('hidden');
      document.getElementById('mapModal').classList.add('hidden');
    }
  });
}
