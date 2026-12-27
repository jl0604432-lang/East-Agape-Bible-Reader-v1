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
  mapInstance: null,
  bibleCache: {},
  chapterCache: {},
  strongChapterCache: {},
  commentaryCache: {},
  lexiconCache: {},
  commentaryLang: 'ar',
  commentarySource: 'ar_svd_notes',
  customProxy: localStorage.getItem('mishkat_custom_proxy') || ''
};

const PROXY_TEMPLATES = [
  function(u) { return 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u); },
  function(u) { return 'https://corsproxy.io/?' + encodeURIComponent(u); },
  function(u) { return 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u); }
];

const TRANSLATIONS = [
  // العربية
  { id: 'ar_svd', short: 'AR', badgeClass: 'lang-ar', name: 'العربية — فان دايك (مشكّل)', lang: 'ar', dir: 'rtl', scope: 'all', thiagoFile: 'ar_svd.json', helloaoId: 'ara_svd', bollsCode: 'SVD' },

  // العبرية للعهد القديم
  { id: 'he_wlc', short: 'HE', badgeClass: 'lang-he', name: 'العبرية — النص الماسوري (WLC / OT)', lang: 'he', dir: 'rtl', scope: 'ot', bollsCode: 'WLC', githubJson: 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/' },

  // اليونانية للعهد القديم (السبعينية LXX) والعهد الجديد (NT)
  { id: 'el_lxx_ot', short: 'LXX', badgeClass: 'lang-gr', name: 'اليونانية — السبعينية للعهد القديم (LXX / OT)', lang: 'el', dir: 'ltr', scope: 'ot', bollsCode: 'LXX', githubLxx: 'https://raw.githubusercontent.com/eliranwong/LXX-Rahlfs/master/json/' },
  { id: 'el_lxx_nt', short: 'GR', badgeClass: 'lang-gr', name: 'اليونانية — العهد الجديد (Greek NT)', lang: 'el', dir: 'ltr', scope: 'nt', thiagoFile: 'el_greek.json', bollsCode: 'TR' },

  // الإنجليزية من مصادر مفتوحة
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
function escapeRegex(str) { return str.replace(/[.*+?^${}()|[\]\]/g, '\\$&'); }
function stripArabicDiacritics(str) { return String(str || '').replace(/[\u064B-\u065F\u0670]/g, ''); }
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function() { el.classList.add('hidden'); }, 2200);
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
  a.innerHTML = opts; b.innerHTML = opts;
  a.value = state.transA; b.value = state.transB;
}
function populateCommentarySources() {
  const sel = document.getElementById('commentarySourceSelect');
  const list = COMMENTARY_SOURCES.filter(function(s) { return s.lang === state.commentaryLang; });
  sel.innerHTML = list.map(function(s) { return '<option value="' + s.id + '">' + escapeHtml(s.label) + '</option>'; }).join('');
  state.commentarySource = list[0] ? list[0].id : 'matthew-henry';
  sel.value = state.commentarySource;
}

async function fetchTextWithProxy(url, timeoutMs = 8500) {
  const candidates = [url];
  if (state.customProxy) {
    candidates.push(state.customProxy.endsWith('=') ? (state.customProxy + encodeURIComponent(url)) : (state.customProxy + url));
  }
  PROXY_TEMPLATES.forEach(function(fn) { candidates.push(fn(url)); });

  let lastErr = null;
  for (const candidate of candidates) {
    const controller = new AbortController();
    const timer = setTimeout(function() { controller.abort(); }, timeoutMs);
    try {
      const res = await fetch(candidate, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return (await res.text()).replace(/^\uFEFF/, '');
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

  // 1. HelloAO API (يدعم العربية، الإنجليزية KJV/ASV/WEB، والتفاسير)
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

  // 2. Bolls.life (يدعم WLC العبري، LXX اليوناني للعهد القديم، TR/NT، KJV/ASV، SVD)
  if (t.bollsCode) {
    try {
      const data = await fetchJsonSafe('https://bolls.life/get-text/' + t.bollsCode + '/' + bookId + '/' + chapterNum + '/');
      const verses = data.map(function(item, i) {
        return { verse: item.verse || (i + 1), text: String(item.text || '').replace(/<[^>]*>/g, '').trim() };
      }).filter(function(v) { return v.text; });
      if (verses.length > 0) { state.chapterCache[key] = verses; return verses; }
    } catch (_) {}
  }

  // 3. ThiagoBodruk GitHub / jsDelivr (عبر مباشر + وسيط تلقائي)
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
  const versesAEl = document.getElementById('versesA');
  const versesBEl = document.getElementById('versesB');
  const bookObj = getBook(state.book);
  const transA = getTrans(state.transA);
  const searchQuery = document.getElementById('searchInput').value || '';

  applyLangChip(document.getElementById('langChipA'), transA);
  versesAEl.innerHTML = '<div class="info-card">⏳ جاري تحميل النص الكتابي...</div>';

  try {
    state.versesDataA = await fetchChapterVerses(state.transA, state.book, state.chapter);
    document.getElementById('headerA').textContent = transA.name;
    document.getElementById('metaA').textContent = (transA.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataA.length + ' آية)';
    renderVerses(versesAEl, state.versesDataA, state.transA, searchQuery);

    if (state.isParallel) {
      const transB = getTrans(state.transB);
      applyLangChip(document.getElementById('langChipB'), transB);
      versesBEl.innerHTML = '<div class="info-card">⏳ جاري تحميل نص المقارنة...</div>';
      try {
        state.versesDataB = await fetchChapterVerses(state.transB, state.book, state.chapter);
        document.getElementById('headerB').textContent = transB.name;
        document.getElementById('metaB').textContent = (transB.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataB.length + ' آية)';
        renderVerses(versesBEl, state.versesDataB, state.transB, searchQuery);
      } catch (errB) {
        state.versesDataB = [];
        document.getElementById('headerB').textContent = transB.name;
        document.getElementById('metaB').textContent = 'غير متاح لهذا السفر';
        versesBEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(errB.message) + '</div>';
      }
    }
  } catch (err) {
    versesAEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + ' <button type="button" class="verse-action-btn" id="retryLoadBtn">إعادة المحاولة</button></div>';
    const retry = document.getElementById('retryLoadBtn');
    if (retry) retry.addEventListener('click', loadChapterData);
  }
}

function renderVerses(container, verses, transId, searchQuery) {
  const meta = getTrans(transId);
  container.setAttribute('dir', meta.dir);
  container.setAttribute('lang', meta.lang);
  const qClean = stripArabicDiacritics((searchQuery || '').trim());
  container.innerHTML = verses.map(function(v, idx) {
    const rawText = (meta.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(v.text) : v.text;
    let textHtml = escapeHtml(rawText);
    if (qClean) {
      const target = meta.lang === 'ar' ? stripArabicDiacritics(rawText) : rawText;
      if (new RegExp('(' + escapeRegex(qClean) + ')', 'gi').test(target)) {
        textHtml = escapeHtml(rawText).replace(new RegExp('(' + escapeRegex(searchQuery.trim()) + ')', 'gi'), '<mark>$1</mark>');
      }
    }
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
      const data = await fetchJsonSafe('./commentaries/ar.json');
      const entry = data[bookObj.code + ':' + state.chapter] || data[bookObj.code];
      body.innerHTML = '<div class="info-card"><strong>تفسير عربي إنجيلي:</strong><br>' + escapeHtml(entry || 'لا يوجد إدخال مسجل لهذا الإصحاح بعد في commentaries/ar.json.') + '</div>';
      return;
    } catch (_) {}
  }

  if (srcId === 'ar_open_index') {
    body.innerHTML =
      '<div class="info-card"><strong>فهرس التفاسير العربية المفتوحة (GitHub / Archive):</strong><br>' +
      '• <a href="https://archive.org/search?query=arabic+bible+commentary" target="_blank" rel="noopener">Internet Archive — تفاسير عربية مفتوحة</a><br>' +
      '• <a href="https://github.com/topics/arabic-bible" target="_blank" rel="noopener">GitHub — مستودعات عربية مفتوحة</a><br>' +
      '<div class="source-note">يمكنك ربط ملفات JSON محلية داخل مجلد <code>commentaries/</code>.</div></div>';
    return;
  }

  if (srcId === 'ar_svd_notes') {
    const cards = state.versesDataA.slice(0, 12).map(function(v) {
      return '<div class="info-card"><strong>آية ' + v.verse + ':</strong> ' + escapeHtml(v.text) + '</div>';
    }).join('');
    body.innerHTML = '<div class="info-card"><strong>سياق إصحاح ' + bookObj.ar + ' ' + state.chapter + '</strong> (' + (state.book <= 39 ? 'العهد القديم' : 'العهد الجديد') + ')</div>' + cards;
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
  const tr = await fetchJsonSafe('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(String(text || '').slice(0, 360)) + '&langpair=en|ar');
  return (tr.responseData && tr.responseData.translatedText) ? tr.responseData.translatedText : '';
}

function bindEvents() {
  document.getElementById('translationA').addEventListener('change', function(e) { state.transA = e.target.value; loadChapterData(); });
  document.getElementById('translationB').addEventListener('change', function(e) { state.transB = e.target.value; loadChapterData(); });
  document.getElementById('bookSelect').addEventListener('change', function(e) { state.book = parseInt(e.target.value, 10); state.chapter = 1; state.selectedVerseIndex = 0; populateChapters(); loadChapterData(); });
  document.getElementById('chapterSelect').addEventListener('change', function(e) { state.chapter = parseInt(e.target.value, 10); state.selectedVerseIndex = 0; loadChapterData(); });

  document.getElementById('proxyConfigBtn').addEventListener('click', function() {
    document.getElementById('customProxyInput').value = state.customProxy;
    document.getElementById('proxyModal').classList.remove('hidden');
  });
  document.getElementById('closeProxyBtn').addEventListener('click', function() { document.getElementById('proxyModal').classList.add('hidden'); });
  document.getElementById('saveProxyBtn').addEventListener('click', function() {
    state.customProxy = document.getElementById('customProxyInput').value.trim();
    localStorage.setItem('mishkat_custom_proxy', state.customProxy);
    state.chapterCache = {};
    updateProxyBadge();
    document.getElementById('proxyModal').classList.add('hidden');
    loadChapterData();
  });
  document.getElementById('clearProxyBtn').addEventListener('click', function() {
    state.customProxy = '';
    localStorage.removeItem('mishkat_custom_proxy');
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
    out.classList.remove('hidden'); out.textContent = '⏳ جاري الترجمة...';
    out.textContent = await translateTextToAr(card.textContent.replace('🌐 ترجمة إلى العربية', '').trim()) || 'تعذر الترجمة.';
  });
  document.getElementById('diacriticsToggleBtn').addEventListener('click', function(e) {
    state.showDiacritics = !state.showDiacritics;
    e.currentTarget.classList.toggle('active', state.showDiacritics);
    renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, document.getElementById('searchInput').value);
  });
  document.getElementById('searchInput').addEventListener('input', function(e) {
    renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, e.target.value);
  });
  document.getElementById('fontIncreaseBtn').addEventListener('click', function() { state.fontSize = Math.min(36, state.fontSize + 2); document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px'); });
  document.getElementById('fontDecreaseBtn').addEventListener('click', function() { state.fontSize = Math.max(15, state.fontSize - 2); document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px'); });
  document.getElementById('themeToggleBtn').addEventListener('click', function(e) { document.body.classList.toggle('dark-theme'); e.currentTarget.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙'; });
  document.getElementById('openMapBtn').addEventListener('click', function() { document.getElementById('mapModal').classList.remove('hidden'); });
  document.getElementById('closeMapBtn').addEventListener('click', function() { document.getElementById('mapModal').classList.add('hidden'); });
  document.getElementById('presentationBtn').addEventListener('click', function() { document.getElementById('presentationOverlay').classList.remove('hidden'); });
  document.getElementById('exitPresentationBtn').addEventListener('click', function() { document.getElementById('presentationOverlay').classList.add('hidden'); });
}
