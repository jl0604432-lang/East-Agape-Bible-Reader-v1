const state = {
  transA: 'ar_svd',
  transB: 'el_greek',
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
  commentarySource: 'ar_svd_notes'
};

const TRANSLATIONS = [
  {
    id: 'ar_svd',
    short: 'AR',
    badgeClass: 'lang-ar',
    name: 'العربية — فان دايك (مشكّل)',
    lang: 'ar',
    dir: 'rtl',
    scope: 'all',
    thiagoFile: 'ar_svd.json',
    helloaoId: 'ara_svd',
    bollsCode: 'SVD'
  },
  {
    id: 'el_greek',
    short: 'GR',
    badgeClass: 'lang-gr',
    name: 'اليونانية — العهد الجديد (Greek NT)',
    lang: 'el',
    dir: 'ltr',
    scope: 'nt',
    thiagoFile: 'el_greek.json',
    bollsCode: 'TR'
  },
  {
    id: 'he_wlc',
    short: 'HE',
    badgeClass: 'lang-he',
    name: 'العبرية — النص الماسوري (WLC)',
    lang: 'he',
    dir: 'rtl',
    scope: 'ot',
    bollsCode: 'WLC'
  },
  {
    id: 'en_kjv',
    short: 'EN',
    badgeClass: 'lang-en',
    name: 'English — King James Version (KJV)',
    lang: 'en',
    dir: 'ltr',
    scope: 'all',
    thiagoFile: 'en_kjv.json',
    bollsCode: 'KJV'
  },
  {
    id: 'en_bbe',
    short: 'BBE',
    badgeClass: 'lang-en',
    name: 'English — Bible in Basic English (BBE)',
    lang: 'en',
    dir: 'ltr',
    scope: 'all',
    thiagoFile: 'en_bbe.json'
  }
];

const COMMENTARY_SOURCES = [
  { id: 'ar_svd_notes', lang: 'ar', label: 'شروحات عربية مدمجة (فان دايك / سياق)' },
  { id: 'ar_custom_json', lang: 'ar', label: 'مكتبة عربية خارجية (commentaries/ar.json)' },
  { id: 'matthew-henry', lang: 'en', label: 'Matthew Henry Commentary (EN)' },
  { id: 'jfb', lang: 'en', label: 'Jamieson-Fausset-Brown (EN)' }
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

const BIBLICAL_LOCATIONS = [
  { nameAr: "أورشليم (القدس)", nameEn: "Jerusalem", lat: 31.7767, lng: 35.2345, keywords: ["أورشليم", "القدس", "صهيون", "Jerusalem", "Zion"] },
  { nameAr: "بيت لحم", nameEn: "Bethlehem", lat: 31.7054, lng: 35.2024, keywords: ["بيت لحم", "Bethlehem"] },
  { nameAr: "الناصرة", nameEn: "Nazareth", lat: 32.7019, lng: 35.3035, keywords: ["الناصرة", "ناصري", "Nazareth"] },
  { nameAr: "بحر الجليل (طبريا)", nameEn: "Sea of Galilee", lat: 32.8231, lng: 35.5831, keywords: ["الجليل", "كفرناحوم", "طبريا", "Galilee", "Capernaum"] },
  { nameAr: "نهر الأردن", nameEn: "Jordan River", lat: 31.8372, lng: 35.5467, keywords: ["الأردن", "Jordan"] },
  { nameAr: "أريحا", nameEn: "Jericho", lat: 31.8595, lng: 35.4444, keywords: ["أريحا", "Jericho"] },
  { nameAr: "جبل سيناء", nameEn: "Mount Sinai", lat: 28.5392, lng: 33.9749, keywords: ["سيناء", "حوريب", "Sinai", "Horeb"] },
  { nameAr: "مصر", nameEn: "Egypt", lat: 30.0444, lng: 31.2357, keywords: ["مصر", "فرعون", "Egypt"] },
  { nameAr: "بابل", nameEn: "Babylon", lat: 32.5364, lng: 44.4208, keywords: ["بابل", "الكلدانيين", "Babylon"] },
  { nameAr: "دمشق", nameEn: "Damascus", lat: 33.5138, lng: 36.2765, keywords: ["دمشق", "أرام", "Damascus"] },
  { nameAr: "أنطاكية", nameEn: "Antioch", lat: 36.2021, lng: 36.1601, keywords: ["أنطاكية", "Antioch"] },
  { nameAr: "أفسس", nameEn: "Ephesus", lat: 37.9411, lng: 27.3419, keywords: ["أفسس", "Ephesus"] },
  { nameAr: "كورنثوس", nameEn: "Corinth", lat: 37.9056, lng: 22.8789, keywords: ["كورنثوس", "Corinth"] },
  { nameAr: "روما", nameEn: "Rome", lat: 41.9028, lng: 12.4964, keywords: ["رومية", "روما", "قيصر", "Rome"] },
  { nameAr: "جنة عدن (بلاد ما بين النهرين)", nameEn: "Mesopotamia / Eden", lat: 31.0000, lng: 47.4000, keywords: ["عدن", "الفرات", "دجلة", "Eden", "Euphrates"] }
];

const FALLBACK_GEN_1 = [
  { verse: 1, text: "فِي الْبَدْءِ خَلَقَ اللَّهُ السَّمَاوَاتِ وَالأَرْضَ." },
  { verse: 2, text: "وَكَانَتِ الأَرْضُ خَرِبَةً وَخَالِيَةً، وَعَلَى وَجْهِ الْغَمْرِ ظُلْمَةٌ، وَرُوحُ اللَّهِ يَرِفُّ عَلَى وَجْهِ الْمِيَاهِ." },
  { verse: 3, text: "وَقَالَ اللَّهُ: «لِيَكُنْ نُورٌ» فكانَ نُورٌ." },
  { verse: 4, text: "وَرَأَى اللَّهُ النُّورَ أَنَّهُ حَسَنٌ. وَفَصَلَ اللَّهُ بَيْنَ النُّورِ وَالظُّلْمَةِ." },
  { verse: 5, text: "وَدَعَا اللَّهُ النُّورَ نَهَاراً، وَالظُّلْمَةُ دَعَاهَا لَيْلاً. وَكَانَ مَسَاءٌ وَكَانَ صَبَاحٌ يَوْماً وَاحِداً." }
];

document.addEventListener('DOMContentLoaded', async function() {
  populateBooks();
  populateChapters();
  populateTranslations();
  populateCommentarySources();
  bindEvents();
  await loadChapterData();
});

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\]/g, '\\$&');
}

function stripArabicDiacritics(str) {
  return String(str || '').replace(/[\u064B-\u065F\u0670]/g, '');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function() { el.classList.add('hidden'); }, 2200);
}

function getBook(id) {
  return BOOKS.find(function(b) { return b.id == id; }) || BOOKS[0];
}

function getTrans(id) {
  return TRANSLATIONS.find(function(t) { return t.id === id; }) || TRANSLATIONS[0];
}

function applyLangChip(el, transObj) {
  el.textContent = transObj.short;
  el.className = 'lang-chip ' + (transObj.badgeClass || 'lang-en');
}

function populateBooks() {
  const bookSelect = document.getElementById('bookSelect');
  bookSelect.innerHTML = BOOKS.map(function(b) {
    return '<option value="' + b.id + '">' + b.ar + ' — ' + b.en + '</option>';
  }).join('');
  bookSelect.value = state.book;
}

function populateChapters() {
  const bookObj = getBook(state.book);
  const chapterSelect = document.getElementById('chapterSelect');
  let html = '';
  for (let i = 1; i <= bookObj.chapters; i++) {
    html += '<option value="' + i + '">إصحاح ' + i + '</option>';
  }
  chapterSelect.innerHTML = html;
  chapterSelect.value = state.chapter;
}

function populateTranslations() {
  const selA = document.getElementById('translationA');
  const selB = document.getElementById('translationB');
  const optionsHtml = TRANSLATIONS.map(function(t) {
    return '<option value="' + t.id + '">' + t.short + ' • ' + t.name + '</option>';
  }).join('');
  selA.innerHTML = optionsHtml;
  selB.innerHTML = optionsHtml;
  selA.value = state.transA;
  selB.value = state.transB;
}

function populateCommentarySources() {
  const sel = document.getElementById('commentarySourceSelect');
  const filtered = COMMENTARY_SOURCES.filter(function(s) { return s.lang === state.commentaryLang; });
  sel.innerHTML = filtered.map(function(s) {
    return '<option value="' + s.id + '">' + escapeHtml(s.label) + '</option>';
  }).join('');
  state.commentarySource = filtered[0] ? filtered[0].id : 'matthew-henry';
  sel.value = state.commentarySource;
}

async function fetchJsonSafe(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(function() { controller.abort(); }, timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const txt = (await res.text()).replace(/^\uFEFF/, '');
    return JSON.parse(txt);
  } finally {
    clearTimeout(timer);
  }
}

async function getThiagoBible(transObj) {
  if (state.bibleCache[transObj.id]) return state.bibleCache[transObj.id];
  const urls = [
    'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/' + transObj.thiagoFile,
    'https://cdn.jsdelivr.net/gh/thiagobodruk/bible@master/json/' + transObj.thiagoFile
  ];
  let lastErr = null;
  for (const url of urls) {
    try {
      const data = await fetchJsonSafe(url);
      if (Array.isArray(data) && data.length > 0) {
        state.bibleCache[transObj.id] = data;
        return data;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('فشل تحميل مصدر البيانات');
}

async function fetchChapterVerses(transId, bookId, chapterNum) {
  const transObj = getTrans(transId);
  const bookObj = getBook(bookId);
  const cacheKey = transId + ':' + bookId + ':' + chapterNum;
  if (state.chapterCache[cacheKey]) return state.chapterCache[cacheKey];

  if (transObj.scope === 'ot' && bookId > 39) {
    throw new Error('النص العبري الماسوري (HE) مخصص للعهد القديم فقط (الأسفار 1–39).');
  }
  if (transObj.scope === 'nt' && bookId < 40) {
    throw new Error('اليونانية (GR) مخصصة للعهد الجديد فقط (الأسفار 40–66).');
  }

  const errors = [];

  if (transObj.id === 'he_wlc' && transObj.bollsCode) {
    try {
      const data = await fetchJsonSafe('https://bolls.life/get-text/' + transObj.bollsCode + '/' + bookId + '/' + chapterNum + '/');
      const verses = data.map(function(item, i) {
        return { verse: item.verse || (i + 1), text: String(item.text || '').replace(/<[^>]*>/g, '').trim() };
      }).filter(function(v) { return v.text; });
      if (verses.length > 0) {
        state.chapterCache[cacheKey] = verses;
        return verses;
      }
    } catch (e) { errors.push(e.message); }
  }

  if (transObj.helloaoId) {
    try {
      const data = await fetchJsonSafe('https://bible.helloao.org/api/' + transObj.helloaoId + '/' + bookObj.code + '/' + chapterNum + '.json');
      const content = (data.chapter && data.chapter.content) ? data.chapter.content : [];
      const verses = content
        .filter(function(c) { return c.type === 'verse'; })
        .map(function(v) {
          const text = (v.content || []).map(function(x) { return typeof x === 'string' ? x : (x.text || ''); }).join(' ').trim();
          return { verse: v.number, text: text };
        })
        .filter(function(v) { return v.text; });
      if (verses.length > 0) {
        state.chapterCache[cacheKey] = verses;
        return verses;
      }
    } catch (e) { errors.push(e.message); }
  }

  if (transObj.thiagoFile) {
    try {
      const fullData = await getThiagoBible(transObj);
      const bookIndex = transObj.scope === 'nt' ? (bookId - 40) : (bookId - 1);
      const bookData = fullData[bookIndex];
      const rawVerses = bookData && bookData.chapters ? bookData.chapters[chapterNum - 1] : null;
      if (Array.isArray(rawVerses) && rawVerses.length > 0) {
        const verses = rawVerses.map(function(txt, i) { return { verse: i + 1, text: String(txt || '').trim() }; });
        state.chapterCache[cacheKey] = verses;
        return verses;
      }
    } catch (e) { errors.push(e.message); }
  }

  if (transObj.bollsCode) {
    try {
      const data = await fetchJsonSafe('https://bolls.life/get-text/' + transObj.bollsCode + '/' + bookId + '/' + chapterNum + '/');
      const verses = data.map(function(item, i) {
        return { verse: item.verse || (i + 1), text: String(item.text || '').replace(/<[^>]*>/g, '').trim() };
      }).filter(function(v) { return v.text; });
      if (verses.length > 0) {
        state.chapterCache[cacheKey] = verses;
        return verses;
      }
    } catch (e) { errors.push(e.message); }
  }

  // مسار احتياطي أخير لتكوين 1 عند انقطاع الشبكة بالكامل
  if (transObj.id === 'ar_svd' && bookId === 1 && chapterNum === 1) {
    return FALLBACK_GEN_1;
  }

  throw new Error('تعذر جلب الإصحاح من المصادر المفتوحة (' + (errors[0] || 'غير متاح') + ')');
}

async function loadChapterData() {
  const versesAEl = document.getElementById('versesA');
  const versesBEl = document.getElementById('versesB');
  const bookObj = getBook(state.book);
  const transA = getTrans(state.transA);
  const searchQuery = document.getElementById('searchInput').value || '';

  document.getElementById('statusBadge').textContent = transA.short + ' • ' + bookObj.ar + ' ' + state.chapter;
  applyLangChip(document.getElementById('langChipA'), transA);
  versesAEl.innerHTML = '<div class="info-card">⏳ جاري تحميل النص الكتابي...</div>';

  try {
    state.versesDataA = await fetchChapterVerses(state.transA, state.book, state.chapter);
    const titleA = transA.dir === 'rtl' ? bookObj.ar : bookObj.en;
    document.getElementById('headerA').textContent = transA.name;
    document.getElementById('metaA').textContent = titleA + ' • إصحاح ' + state.chapter + ' (' + state.versesDataA.length + ' آية)';
    renderVerses(versesAEl, state.versesDataA, state.transA, searchQuery);

    if (state.isParallel) {
      const transB = getTrans(state.transB);
      applyLangChip(document.getElementById('langChipB'), transB);
      versesBEl.innerHTML = '<div class="info-card">⏳ جاري تحميل نص المقارنة...</div>';
      try {
        state.versesDataB = await fetchChapterVerses(state.transB, state.book, state.chapter);
        const titleB = transB.dir === 'rtl' ? bookObj.ar : bookObj.en;
        document.getElementById('headerB').textContent = transB.name;
        document.getElementById('metaB').textContent = titleB + ' • إصحاح ' + state.chapter + ' (' + state.versesDataB.length + ' آية)';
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
      const regex = new RegExp('(' + escapeRegex(qClean) + ')', 'gi');
      if (regex.test(target)) {
        textHtml = escapeHtml(rawText).replace(new RegExp('(' + escapeRegex(searchQuery.trim()) + ')', 'gi'), '<mark>$1</mark>');
      }
    }
    const isSel = idx === state.selectedVerseIndex;
    return '<div class="verse-item' + (isSel ? ' selected' : '') + '" data-index="' + idx + '">' +
      '<span class="verse-num">' + v.verse + '</span>' +
      '<span class="verse-text">' + textHtml + '</span>' +
      '<div class="verse-actions' + (isSel ? '' : ' hidden') + '">' +
        '<button type="button" class="verse-action-btn" data-action="copy" data-index="' + idx + '">📋 نسخ</button>' +
        '<button type="button" class="verse-action-btn" data-action="lexicon" data-index="' + idx + '">🔤 أصل الكلمات</button>' +
        '<button type="button" class="verse-action-btn" data-action="slide" data-index="' + idx + '">🖥️ عرض شريحة</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

function selectVerse(idx) {
  state.selectedVerseIndex = idx;
  document.querySelectorAll('.verse-item').forEach(function(el) {
    const active = parseInt(el.dataset.index, 10) === idx;
    el.classList.toggle('selected', active);
    const act = el.querySelector('.verse-actions');
    if (act) act.classList.toggle('hidden', !active);
  });
}

function copyVerse(idx) {
  const vA = state.versesDataA[idx];
  if (!vA) return;
  const bookObj = getBook(state.book);
  const transA = getTrans(state.transA);
  let text = '"' + vA.text.trim() + '" (' + bookObj.ar + ' ' + state.chapter + ':' + vA.verse + ' — ' + transA.short + ')';
  if (state.isParallel && state.versesDataB[idx]) {
    const transB = getTrans(state.transB);
    text += '\n"' + state.versesDataB[idx].text.trim() + '" (' + bookObj.en + ' ' + state.chapter + ':' + vA.verse + ' — ' + transB.short + ')';
  }
  navigator.clipboard.writeText(text).then(function() { showToast('✅ تم نسخ الآية'); }).catch(function() { showToast('تعذر النسخ'); });
}

async function getStrongEntry(strongId) {
  if (state.lexiconCache[strongId]) return state.lexiconCache[strongId];
  const dicts = strongId.startsWith('H') ? ['BDBT', 'BROWN'] : ['THAYER', 'BDBT'];
  for (const dict of dicts) {
    try {
      const data = await fetchJsonSafe('https://bolls.life/dictionary-definition/' + dict + '/' + encodeURIComponent(strongId) + '/');
      if (Array.isArray(data) && data.length > 0) {
        const entry = {
          lexeme: (data[0].lexeme || '').trim(),
          translit: (data[0].transliteration || '').trim(),
          def: String(data[0].definition || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
          dict: dict
        };
        if (entry.lexeme || entry.def) {
          state.lexiconCache[strongId] = entry;
          return entry;
        }
      }
    } catch (_) {}
  }
  const fallback = { lexeme: '', translit: '', def: '', dict: '' };
  state.lexiconCache[strongId] = fallback;
  return fallback;
}

async function openLexiconForVerse(idx) {
  state.selectedVerseIndex = idx;
  document.getElementById('commentaryToolbar').classList.add('hidden');
  const drawer = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');
  const bookObj = getBook(state.book);
  const isOT = state.book <= 39;
  const origLang = isOT ? 'he' : 'el';
  const origLabel = isOT ? 'العبرية الأصلية (HE)' : 'اليونانية الأصلية (GR)';
  const verseNum = idx + 1;

  drawer.classList.remove('hidden');
  title.textContent = '🔤 تحليل الأصول — ' + bookObj.ar + ' ' + state.chapter + ':' + verseNum;
  body.innerHTML = '<div class="info-card">⏳ جاري استخراج الكلمات الأصلية...</div>';

  try {
    const arVerse = state.versesDataA[idx] || { text: '' };
    const chKey = state.book + ':' + state.chapter;
    if (!state.strongChapterCache[chKey]) {
      state.strongChapterCache[chKey] = await fetchJsonSafe('https://bolls.life/get-text/KJV/' + state.book + '/' + state.chapter + '/');
    }
    const strongObj = (state.strongChapterCache[chKey] || []).find(function(v) { return v.verse === verseNum; });

    const tokens = [];
    if (strongObj && strongObj.text) {
      const regex = /([a-zA-Z'\-]+)<S>(\d+)<\/S>/g;
      const prefix = isOT ? 'H' : 'G';
      let match;
      while ((match = regex.exec(strongObj.text)) !== null) {
        tokens.push({ engWord: match[1], strongId: prefix + match[2] });
      }
    }

    const limited = tokens.slice(0, 14);
    const enriched = await Promise.all(limited.map(async function(tk) {
      const info = await getStrongEntry(tk.strongId);
      const shortGloss = info.def ? info.def.split(/[.;:]/)[0].slice(0, 34) : tk.engWord;
      return {
        strongId: tk.strongId,
        engWord: tk.engWord,
        lexeme: info.lexeme || tk.engWord,
        translit: info.translit,
        gloss: shortGloss
      };
    }));

    const tokensHtml = enriched.length > 0
      ? '<div class="token-grid">' + enriched.map(function(item, i) {
          return '<div class="token-card' + (i === 0 ? ' active' : '') + '" data-strong="' + escapeHtml(item.strongId) + '" data-eng="' + escapeHtml(item.engWord) + '">' +
            '<span class="token-orig" lang="' + origLang + '" dir="' + (isOT ? 'rtl' : 'ltr') + '">' + escapeHtml(item.lexeme) + '</span>' +
            (item.translit ? '<span class="token-translit">' + escapeHtml(item.translit) + '</span>' : '') +
            '<span class="token-gloss">' + escapeHtml(item.gloss) + '</span>' +
            '<span class="token-code">' + escapeHtml(item.strongId) + '</span>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="info-card">لا توجد بيانات تحليل لفظي متاحة لهذه الآية.</div>';

    body.innerHTML =
      '<div class="info-card"><strong>النص العربي:</strong><br>' + escapeHtml(arVerse.text) + '</div>' +
      '<div class="info-card"><strong>' + origLabel + ':</strong><div class="source-note">اضغط على أي كلمة لعرض أصلها المعجمي</div>' + tokensHtml + '</div>' +
      '<div id="tokenDetailBox" class="lexicon-detail hidden"></div>';

    const firstCard = body.querySelector('.token-card');
    if (firstCard) inspectToken(firstCard);
  } catch (_) {
    body.innerHTML = '<div class="error-box">⚠️ تعذر تحميل أصول الكلمات حالياً.</div>';
  }
}

async function inspectToken(el) {
  document.querySelectorAll('.token-card').forEach(function(c) { c.classList.remove('active'); });
  el.classList.add('active');
  const strongId = el.dataset.strong;
  const engWord = el.dataset.eng;
  const isOT = state.book <= 39;
  const origLang = isOT ? 'he' : 'el';
  const box = document.getElementById('tokenDetailBox');
  box.classList.remove('hidden');
  box.innerHTML = '⏳ جاري جلب المعجم...';

  const info = await getStrongEntry(strongId);
  let arMeaning = '';
  try {
    const q = (engWord + ' ' + (info.def || '')).slice(0, 120);
    const tr = await fetchJsonSafe('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=en|ar');
    if (tr.responseData && tr.responseData.translatedText) arMeaning = tr.responseData.translatedText;
  } catch (_) {}

  box.innerHTML =
    '<div class="lexicon-orig-banner" lang="' + origLang + '" dir="' + (isOT ? 'rtl' : 'ltr') + '">' + escapeHtml(info.lexeme || engWord) + '</div>' +
    '<div class="lexicon-meta-row">' +
      (info.translit ? '<span class="tag">النطق: ' + escapeHtml(info.translit) + '</span>' : '') +
      '<span class="tag">المرجع: ' + escapeHtml(strongId) + '</span>' +
    '</div>' +
    (arMeaning ? '<div class="info-card"><strong>المعنى بالعربية:</strong><br>' + escapeHtml(arMeaning) + '</div>' : '') +
    (info.def ? '<div class="info-card" dir="ltr"><strong>Lexicon:</strong><br>' + escapeHtml(info.def.slice(0, 320)) + '</div>' : '');
}

async function translateTextToAr(text) {
  const q = String(text || '').slice(0, 360);
  const tr = await fetchJsonSafe('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=en|ar');
  return (tr.responseData && tr.responseData.translatedText) ? tr.responseData.translatedText : '';
}

async function openStudyNotes() {
  const drawer = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');
  const toolbar = document.getElementById('commentaryToolbar');
  const bookObj = getBook(state.book);
  const srcId = state.commentarySource;
  const cacheKey = srcId + ':' + bookObj.code + ':' + state.chapter;

  toolbar.classList.remove('hidden');
  drawer.classList.remove('hidden');
  title.textContent = '📖 مكتبة التفاسير — ' + bookObj.ar + ' ' + state.chapter;
  body.innerHTML = '<div class="info-card">⏳ جاري تحميل التفسير...</div>';

  if (state.commentaryCache[cacheKey]) {
    body.innerHTML = state.commentaryCache[cacheKey];
    return;
  }

  if (srcId === 'ar_custom_json') {
    try {
      const customData = await fetchJsonSafe('./commentaries/ar.json');
      const entry = customData[bookObj.code + ':' + state.chapter] || customData[bookObj.code];
      if (entry) {
        const html = '<div class="info-card"><strong>تفسير عربي (ملف محلي):</strong><br>' + escapeHtml(typeof entry === 'string' ? entry : JSON.stringify(entry)) + '</div>';
        state.commentaryCache[cacheKey] = html;
        body.innerHTML = html;
        return;
      }
    } catch (_) {}
    body.innerHTML = '<div class="info-card">لم يُعثر على ملف <code>commentaries/ar.json</code> بعد؛ يمكنك إضافته داخل المجلد أو التبديل إلى الشروحات المدمجة أو الإنجليزية.</div>';
    return;
  }

  if (srcId === 'ar_svd_notes') {
    const verses = state.versesDataA.slice(0, 12);
    const intro = '<div class="info-card"><strong>بطاقة سياق إصحاح ' + bookObj.ar + ' ' + state.chapter + ':</strong><br>' +
      'القسم: ' + (state.book <= 39 ? 'العهد القديم' : 'العهد الجديد') + ' • عدد الآيات: ' + state.versesDataA.length +
      '<div class="source-note">للتفسير التفصيلي الكامل اختر تبويب English (Matthew Henry / JFB) مع زر الترجمة الفورية.</div></div>';
    const cards = verses.map(function(v) {
      return '<div class="info-card"><strong>آية ' + v.verse + ':</strong> ' + escapeHtml(v.text) + '</div>';
    }).join('');
    const html = intro + cards;
    state.commentaryCache[cacheKey] = html;
    body.innerHTML = html;
    return;
  }

  try {
    const data = await fetchJsonSafe('https://bible.helloao.org/api/c/' + srcId + '/' + bookObj.code + '/' + state.chapter + '.json');
    const content = (data.chapter && data.chapter.content) ? data.chapter.content : [];
    const items = content
      .filter(function(item) { return item.type === 'verse'; })
      .map(function(item, i) {
        const txt = (item.content || []).map(function(c) { return typeof c === 'string' ? c : (c.text || ''); }).join(' ').trim();
        return '<div class="info-card" dir="ltr"><strong>Verse ' + escapeHtml(item.number) + ':</strong> ' + escapeHtml(txt) +
          '<div class="info-actions" dir="rtl"><button type="button" class="verse-action-btn" data-tr-idx="' + i + '">🌐 ترجمة إلى العربية</button></div>' +
          '<div class="tr-out hidden" id="trOut_' + i + '"></div></div>';
      });
    const html = items.length > 0 ? items.join('') : '<div class="info-card">لا توجد شروحات متوفرة لهذا الإصحاح.</div>';
    state.commentaryCache[cacheKey] = html;
    body.innerHTML = html;
  } catch (_) {
    body.innerHTML = '<div class="error-box">⚠️ تعذر الوصول إلى خادم التفسير الخارجي لهذا الإصحاح حالياً.</div>';
  }
}

function openBiblicalMap() {
  const modal = document.getElementById('mapModal');
  const listEl = document.getElementById('mapLocationsList');
  modal.classList.remove('hidden');

  if (!state.mapInstance && typeof L !== 'undefined') {
    state.mapInstance = L.map('mapContainer').setView([31.7767, 35.2345], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(state.mapInstance);
  }
  if (state.mapInstance) {
    setTimeout(function() { state.mapInstance.invalidateSize(); }, 200);
    state.mapInstance.eachLayer(function(layer) {
      if (layer instanceof L.Marker) state.mapInstance.removeLayer(layer);
    });
  }

  const combined = state.versesDataA.concat(state.isParallel ? state.versesDataB : []);
  const text = combined.map(function(v) { return v.text; }).join(' ');
  const matched = BIBLICAL_LOCATIONS.filter(function(loc) { return loc.keywords.some(function(kw) { return text.includes(kw); }); });
  const locs = matched.length > 0 ? matched : BIBLICAL_LOCATIONS.slice(0, 6);

  listEl.innerHTML = '<strong>' + (matched.length > 0 ? 'مواقع الإصحاح:' : 'أبرز المواقع:') + '</strong>';
  locs.forEach(function(loc) {
    let marker = null;
    if (state.mapInstance) {
      marker = L.marker([loc.lat, loc.lng]).addTo(state.mapInstance).bindPopup('<b>' + escapeHtml(loc.nameAr) + '</b><br>' + escapeHtml(loc.nameEn));
    }
    const badge = document.createElement('span');
    badge.className = 'loc-badge';
    badge.textContent = loc.nameAr;
    badge.onclick = function() {
      if (state.mapInstance && marker) {
        state.mapInstance.setView([loc.lat, loc.lng], 10);
        marker.openPopup();
      }
    };
    listEl.appendChild(badge);
  });
}

function openPresentationAt(idx) {
  state.selectedVerseIndex = idx || 0;
  const overlay = document.getElementById('presentationOverlay');
  overlay.classList.remove('hidden');
  if (overlay.requestFullscreen) overlay.requestFullscreen().catch(function() {});
  renderPresentationSlide();
}

function renderPresentationSlide() {
  const idx = state.selectedVerseIndex;
  const vA = state.versesDataA[idx];
  if (!vA) return;
  const bookObj = getBook(state.book);
  const metaA = getTrans(state.transA);
  const slideBox = document.getElementById('presSlideContent');
  document.getElementById('presSlideCounter').textContent = (idx + 1) + ' / ' + state.versesDataA.length;
  slideBox.style.fontSize = state.presFontSize + 'px';

  if (state.isParallel && state.versesDataB[idx]) {
    const metaB = getTrans(state.transB);
    slideBox.innerHTML = '<div class="pres-parallel-grid"><div dir="' + metaA.dir + '">' + escapeHtml(vA.text) + '</div><div dir="' + metaB.dir + '">' + escapeHtml(state.versesDataB[idx].text) + '</div></div>' +
      '<div class="pres-ref">' + escapeHtml(bookObj.ar) + ' ' + state.chapter + ':' + vA.verse + '</div>';
  } else {
    slideBox.innerHTML = '<div dir="' + metaA.dir + '">' + escapeHtml(vA.text) + '</div><div class="pres-ref">' + escapeHtml(bookObj.ar) + ' ' + state.chapter + ':' + vA.verse + '</div>';
  }
}

function exitPresentation() {
  document.getElementById('presentationOverlay').classList.add('hidden');
  if (document.fullscreenElement) document.exitFullscreen().catch(function() {});
}

function bindEvents() {
  document.getElementById('translationA').addEventListener('change', function(e) { state.transA = e.target.value; loadChapterData(); });
  document.getElementById('translationB').addEventListener('change', function(e) { state.transB = e.target.value; loadChapterData(); });
  document.getElementById('bookSelect').addEventListener('change', function(e) { state.book = parseInt(e.target.value, 10); state.chapter = 1; state.selectedVerseIndex = 0; populateChapters(); loadChapterData(); });
  document.getElementById('chapterSelect').addEventListener('change', function(e) { state.chapter = parseInt(e.target.value, 10); state.selectedVerseIndex = 0; loadChapterData(); });

  document.getElementById('diacriticsToggleBtn').addEventListener('click', function(e) {
    state.showDiacritics = !state.showDiacritics;
    e.currentTarget.classList.toggle('active', state.showDiacritics);
    renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, document.getElementById('searchInput').value);
    if (state.isParallel && state.versesDataB.length > 0) {
      renderVerses(document.getElementById('versesB'), state.versesDataB, state.transB, document.getElementById('searchInput').value);
    }
  });

  document.getElementById('toggleCompareBtn').addEventListener('click', function(e) {
    state.isParallel = !state.isParallel;
    e.currentTarget.classList.toggle('active', state.isParallel);
    document.getElementById('wrapTransB').classList.toggle('hidden', !state.isParallel);
    document.getElementById('columnB').classList.toggle('hidden', !state.isParallel);
    document.getElementById('readerContainer').className = state.isParallel ? 'reader-grid parallel-mode' : 'reader-grid single-mode';
    loadChapterData();
  });

  document.getElementById('toggleInterlinearBtn').addEventListener('click', function() { openLexiconForVerse(state.selectedVerseIndex); });
  document.getElementById('toggleStudyBtn').addEventListener('click', openStudyNotes);
  document.getElementById('closeSidePanelBtn').addEventListener('click', function() { document.getElementById('sidePanel').classList.add('hidden'); });
  document.getElementById('openMapBtn').addEventListener('click', openBiblicalMap);
  document.getElementById('closeMapBtn').addEventListener('click', function() { document.getElementById('mapModal').classList.add('hidden'); });

  document.querySelectorAll('.seg-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.seg-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      state.commentaryLang = btn.dataset.commLang;
      populateCommentarySources();
      openStudyNotes();
    });
  });

  document.getElementById('commentarySourceSelect').addEventListener('change', function(e) {
    state.commentarySource = e.target.value;
    openStudyNotes();
  });

  document.getElementById('readerContainer').addEventListener('click', function(e) {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      e.stopPropagation();
      const idx = parseInt(actionBtn.dataset.index, 10);
      if (actionBtn.dataset.action === 'copy') copyVerse(idx);
      if (actionBtn.dataset.action === 'lexicon') openLexiconForVerse(idx);
      if (actionBtn.dataset.action === 'slide') openPresentationAt(idx);
      return;
    }
    const verseEl = e.target.closest('.verse-item');
    if (verseEl) selectVerse(parseInt(verseEl.dataset.index, 10));
  });

  document.getElementById('sidePanelContent').addEventListener('click', async function(e) {
    const tokenCard = e.target.closest('.token-card');
    if (tokenCard) { inspectToken(tokenCard); return; }
    const trBtn = e.target.closest('[data-tr-idx]');
    if (trBtn) {
      const idx = trBtn.dataset.trIdx;
      const card = trBtn.closest('.info-card');
      const out = document.getElementById('trOut_' + idx);
      if (!card || !out) return;
      out.classList.remove('hidden');
      out.className = 'info-card tr-out';
      out.textContent = '⏳ جاري الترجمة...';
      const raw = card.textContent.replace('🌐 ترجمة إلى العربية', '').trim();
      const ar = await translateTextToAr(raw);
      out.textContent = ar || 'تعذر إتمام الترجمة حالياً.';
    }
  });

  document.getElementById('searchInput').addEventListener('input', function(e) {
    renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, e.target.value);
    if (state.isParallel && state.versesDataB.length > 0) {
      renderVerses(document.getElementById('versesB'), state.versesDataB, state.transB, e.target.value);
    }
  });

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
  document.getElementById('presentationBtn').addEventListener('click', function() { openPresentationAt(state.selectedVerseIndex); });
  document.getElementById('exitPresentationBtn').addEventListener('click', exitPresentation);
  document.getElementById('presNextBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex < state.versesDataA.length - 1) { state.selectedVerseIndex++; renderPresentationSlide(); }
  });
  document.getElementById('presPrevBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex > 0) { state.selectedVerseIndex--; renderPresentationSlide(); }
  });
  document.getElementById('presBgColor').addEventListener('input', function(e) { document.getElementById('presentationOverlay').style.backgroundColor = e.target.value; });
  document.getElementById('presTextColor').addEventListener('input', function(e) { document.getElementById('presentationOverlay').style.color = e.target.value; });
  document.getElementById('presFontUp').addEventListener('click', function() { state.presFontSize = Math.min(76, state.presFontSize + 4); renderPresentationSlide(); });
  document.getElementById('presFontDown').addEventListener('click', function() { state.presFontSize = Math.max(24, state.presFontSize - 4); renderPresentationSlide(); });

  document.addEventListener('keydown', function(e) {
    const overlay = document.getElementById('presentationOverlay');
    if (overlay.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); document.getElementById('presNextBtn').click(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); document.getElementById('presPrevBtn').click(); }
    else if (e.key === 'Escape') { exitPresentation(); }
  });
}
