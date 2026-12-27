const state = {
  transA: 'ar_svd', transB: 'el_lxx_nt', book: 1, chapter: 1,
  isParallel: false, showDiacritics: true, fontSize: 22,
  versesDataA: [], versesDataB: [], selectedVerseIndex: 0,
  presFontSize: 42, presBgColor: '#0b1324', presTextColor: '#f8fafc',
  mapInstance: null, mapMarkers: [], bibleCache: {}, chapterCache: {},
  commentaryCache: null, commentaryLang: 'ar',
  commentarySource: 'ar_svd_notes', customProxy: '', loadToken: 0
};
try { state.customProxy = localStorage.getItem('mishkat_custom_proxy') || ''; } catch (_) {}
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
  { id: 'en_web', short: 'WEB', badgeClass: 'lang-en', name: 'English — World English Bible (WEB)', lang: 'en', dir: 'ltr', scope: 'all', thiagoFile: 'en_web.json', helloaoId: 'eng_web', bollsCode: 'WEB' },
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
const BOOKS = [
  { id: 1, ar: "التكوين", en: "Genesis", code: "GEN", chapters: 50 }, { id: 2, ar: "الخروج", en: "Exodus", code: "EXO", chapters: 40 },
  { id: 3, ar: "اللاويين", en: "Leviticus", code: "LEV", chapters: 27 }, { id: 4, ar: "العدد", en: "Numbers", code: "NUM", chapters: 36 },
  { id: 5, ar: "التثنية", en: "Deuteronomy", code: "DEU", chapters: 34 }, { id: 6, ar: "يشوع", en: "Joshua", code: "JOS", chapters: 24 },
  { id: 7, ar: "القضاة", en: "Judges", code: "JDG", chapters: 21 }, { id: 8, ar: "راعوث", en: "Ruth", code: "RUT", chapters: 4 },
  { id: 9, ar: "صموئيل الأول", en: "1 Samuel", code: "1SA", chapters: 31 }, { id: 10, ar: "صموئيل الثاني", en: "2 Samuel", code: "2SA", chapters: 24 },
  { id: 11, ar: "الملوك الأول", en: "1 Kings", code: "1KI", chapters: 22 }, { id: 12, ar: "الملوك الثاني", en: "2 Kings", code: "2KI", chapters: 25 },
  { id: 13, ar: "أخبار الأيام الأول", en: "1 Chronicles", code: "1CH", chapters: 29 }, { id: 14, ar: "أخبار الأيام الثاني", en: "2 Chronicles", code: "2CH", chapters: 36 },
  { id: 15, ar: "عزرا", en: "Ezra", code: "EZR", chapters: 10 }, { id: 16, ar: "نحميا", en: "Nehemiah", code: "NEH", chapters: 13 },
  { id: 17, ar: "أستير", en: "Esther", code: "EST", chapters: 10 }, { id: 18, ar: "أيوب", en: "Job", code: "JOB", chapters: 42 },
  { id: 19, ar: "المزامير", en: "Psalms", code: "PSA", chapters: 150 }, { id: 20, ar: "الأمثال", en: "Proverbs", code: "PRO", chapters: 31 },
  { id: 21, ar: "الجامعة", en: "Ecclesiastes", code: "ECC", chapters: 12 }, { id: 22, ar: "نشيد الأنشاد", en: "Song of Solomon", code: "SNG", chapters: 8 },
  { id: 23, ar: "إشعياء", en: "Isaiah", code: "ISA", chapters: 66 }, { id: 24, ar: "إرميا", en: "Jeremiah", code: "JER", chapters: 52 },
  { id: 25, ar: "مراثي إرميا", en: "Lamentations", code: "LAM", chapters: 5 }, { id: 26, ar: "حزقيال", en: "Ezekiel", code: "EZK", chapters: 48 },
  { id: 27, ar: "دانيال", en: "Daniel", code: "DAN", chapters: 12 }, { id: 28, ar: "هوشع", en: "Hosea", code: "HOS", chapters: 14 },
  { id: 29, ar: "يوئيل", en: "Joel", code: "JOL", chapters: 3 }, { id: 30, ar: "عاموس", en: "Amos", code: "AMO", chapters: 9 },
  { id: 31, ar: "عوبديا", en: "Obadiah", code: "OBA", chapters: 1 }, { id: 32, ar: "يونان", en: "Jonah", code: "JON", chapters: 4 },
  { id: 33, ar: "ميخا", en: "Micah", code: "MIC", chapters: 7 }, { id: 34, ar: "ناحوم", en: "Nahum", code: "NAM", chapters: 3 },
  { id: 35, ar: "حبقوق", en: "Habakkuk", code: "HAB", chapters: 3 }, { id: 36, ar: "صفنيا", en: "Zephaniah", code: "ZEP", chapters: 3 },
  { id: 37, ar: "حجي", en: "Haggai", code: "HAG", chapters: 2 }, { id: 38, ar: "زكريا", en: "Zechariah", code: "ZEC", chapters: 14 },
  { id: 39, ar: "ملاخي", en: "Malachi", code: "MAL", chapters: 4 }, { id: 40, ar: "متى", en: "Matthew", code: "MAT", chapters: 28 },
  { id: 41, ar: "مرقس", en: "Mark", code: "MRK", chapters: 16 }, { id: 42, ar: "لوقا", en: "Luke", code: "LUK", chapters: 24 },
  { id: 43, ar: "يوحنا", en: "John", code: "JHN", chapters: 21 }, { id: 44, ar: "أعمال الرسل", en: "Acts", code: "ACT", chapters: 28 },
  { id: 45, ar: "رومية", en: "Romans", code: "ROM", chapters: 16 }, { id: 46, ar: "كورنثوس الأولى", en: "1 Corinthians", code: "1CO", chapters: 16 },
  { id: 47, ar: "كورنثوس الثانية", en: "2 Corinthians", code: "2CO", chapters: 13 }, { id: 48, ar: "غلاطية", en: "Galatians", code: "GAL", chapters: 6 },
  { id: 49, ar: "أفسس", en: "Ephesians", code: "EPH", chapters: 6 }, { id: 50, ar: "فيلبي", en: "Philippians", code: "PHP", chapters: 4 },
  { id: 51, ar: "كولوسي", en: "Colossians", code: "COL", chapters: 4 }, { id: 52, ar: "تسالونيكي الأولى", en: "1 Thessalonians", code: "1TH", chapters: 5 },
  { id: 53, ar: "تسالونيكي الثانية", en: "2 Thessalonians", code: "2TH", chapters: 3 }, { id: 54, ar: "تيموثاوس الأولى", en: "1 Timothy", code: "1TI", chapters: 6 },
  { id: 55, ar: "تيموثاوس الثانية", en: "2 Timothy", code: "2TI", chapters: 4 }, { id: 56, ar: "تيطس", en: "Titus", code: "TIT", chapters: 3 },
  { id: 57, ar: "فليمون", en: "Philemon", code: "PHM", chapters: 1 }, { id: 58, ar: "العبرانيين", en: "Hebrews", code: "HEB", chapters: 13 },
  { id: 59, ar: "يعقوب", en: "James", code: "JAS", chapters: 5 }, { id: 60, ar: "بطرس الأولى", en: "1 Peter", code: "1PE", chapters: 5 },
  { id: 61, ar: "بطرس الثانية", en: "2 Peter", code: "2PE", chapters: 3 }, { id: 62, ar: "يوحنا الأولى", en: "1 John", code: "1JN", chapters: 5 },
  { id: 63, ar: "يوحنا الثانية", en: "2 John", code: "2JN", chapters: 1 }, { id: 64, ar: "يوحنا الثالثة", en: "3 John", code: "3JN", chapters: 1 },
  { id: 65, ar: "يهوذا", en: "Jude", code: "JUD", chapters: 1 }, { id: 66, ar: "الرؤيا", en: "Revelation", code: "REV", chapters: 22 }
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
function getBook(id) { return BOOKS.find(function(b) { return b.id == id; }) || BOOKS[0]; }
function getTrans(id) { return TRANSLATIONS.find(function(t) { return t.id === id; }) || TRANSLATIONS[0]; }
function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escapeRegex(str) { return String(str || '').replace(/[.*+?^${}()|[\]\\/\-]/g, '\\$&'); }
function stripArabicDiacritics(str) { return String(str || '').replace(/[ً-ٰٟ]/g, ''); }
function buildArabicFlexibleRegex(query) {
  const clean = stripArabicDiacritics(String(query || '').trim());
  if (!clean) return null;
  const pattern = clean.split('').map(function(ch) { return escapeRegex(ch) + '[\u064B-\u065F\u0670]*'; }).join('');
  return new RegExp('(' + pattern + ')', 'gi');
}
function isTrustedRemoteUrl(url) {
  try { const p = new URL(url); return p.protocol === 'https:' || p.protocol === 'http:'; } catch (_) { return false; }
}
function resolveLocalUrl(relPath) {
  try { return new URL(relPath, window.location.href).href; } catch (_) { return relPath; }
}
async function fetchTextWithProxy(url, timeoutMs) {
  const ms = timeoutMs || 8500;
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
    const timer = setTimeout(function() { controller.abort(); }, ms);
    try {
      const res = await fetch(candidate, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return (await res.text()).replace(/^\uFEFF/, '');
    } catch (e) { lastErr = e; } finally { clearTimeout(timer); }
  }
  throw lastErr || new Error('تعذر الاتصال بالوسيط');
}
async function fetchJsonSafe(url, timeoutMs) { return JSON.parse(await fetchTextWithProxy(url, timeoutMs)); }
