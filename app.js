/**
 * OpenScripture Study — Pure Vanilla JS Biblical Study & Research App
 * Zero build tools required. Connects directly to public-domain APIs & GitHub raw data
 * with localStorage caching for instant offline-ready performance.
 */

const ENDPOINTS = {
  getBibleTranslations: 'https://api.getbible.net/v2/translations.json',
  getBibleChapter: (trans, book, chap) => `https://api.getbible.net/v2/${trans}/${book}/${chap}.json`,
  fallbackGithubAr: 'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/ar_svd.json',
  fallbackGithubEn: 'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json',
  strongsHebrew: 'https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js',
  strongsGreek: 'https://raw.githubusercontent.com/openscriptures/strongs/master/greek/strongs-greek-dictionary.js',
  bollsText: (trans, book, chap) => `https://bolls.life/get-text/${trans}/${book}/${chap}/`,
  bollsDict: (strongId) => `https://bolls.life/dictionary-definition/BDBT/${encodeURIComponent(strongId)}/`,
  openBibleGeo: 'https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/master/data/ancient.jsonl',
  helloAoCommentaries: 'https://bible.helloao.org/api/available_commentaries.json',
  helloAoChapter: (id, book, chap) => `https://bible.helloao.org/api/c/${id}/${book}/${chap}.json`
};

const BOOKS = [
  { nr: 1, name: 'Genesis', ar: 'التكوين', abbr: 'GEN', chapters: 50 },
  { nr: 2, name: 'Exodus', ar: 'الخروج', abbr: 'EXO', chapters: 40 },
  { nr: 3, name: 'Leviticus', ar: 'اللاويين', abbr: 'LEV', chapters: 27 },
  { nr: 4, name: 'Numbers', ar: 'العدد', abbr: 'NUM', chapters: 36 },
  { nr: 5, name: 'Deuteronomy', ar: 'التثنية', abbr: 'DEU', chapters: 34 },
  { nr: 6, name: 'Joshua', ar: 'يشوع', abbr: 'JOS', chapters: 24 },
  { nr: 7, name: 'Judges', ar: 'القضاة', abbr: 'JDG', chapters: 21 },
  { nr: 8, name: 'Ruth', ar: 'راعوث', abbr: 'RUT', chapters: 4 },
  { nr: 9, name: '1 Samuel', ar: 'صموئيل الأول', abbr: '1SA', chapters: 31 },
  { nr: 10, name: '2 Samuel', ar: 'صموئيل الثاني', abbr: '2SA', chapters: 24 },
  { nr: 11, name: '1 Kings', ar: 'الملوك الأول', abbr: '1KI', chapters: 22 },
  { nr: 12, name: '2 Kings', ar: 'الملوك الثاني', abbr: '2KI', chapters: 25 },
  { nr: 13, name: '1 Chronicles', ar: 'أخبار الأيام الأول', abbr: '1CH', chapters: 29 },
  { nr: 14, name: '2 Chronicles', ar: 'أخبار الأيام الثاني', abbr: '2CH', chapters: 36 },
  { nr: 15, name: 'Ezra', ar: 'عزرا', abbr: 'EZR', chapters: 10 },
  { nr: 16, name: 'Nehemiah', ar: 'نحميا', abbr: 'NEH', chapters: 13 },
  { nr: 17, name: 'Esther', ar: 'أستير', abbr: 'EST', chapters: 10 },
  { nr: 18, name: 'Job', ar: 'أيوب', abbr: 'JOB', chapters: 42 },
  { nr: 19, name: 'Psalms', ar: 'المزامير', abbr: 'PSA', chapters: 150 },
  { nr: 20, name: 'Proverbs', ar: 'الأمثال', abbr: 'PRO', chapters: 31 },
  { nr: 21, name: 'Ecclesiastes', ar: 'الجامعة', abbr: 'ECC', chapters: 12 },
  { nr: 22, name: 'Song of Solomon', ar: 'نشيد الأنشاد', abbr: 'SNG', chapters: 8 },
  { nr: 23, name: 'Isaiah', ar: 'إشعياء', abbr: 'ISA', chapters: 66 },
  { nr: 24, name: 'Jeremiah', ar: 'إرميا', abbr: 'JER', chapters: 52 },
  { nr: 25, name: 'Lamentations', ar: 'مراثي إرميا', abbr: 'LAM', chapters: 5 },
  { nr: 26, name: 'Ezekiel', ar: 'حزقيال', abbr: 'EZK', chapters: 48 },
  { nr: 27, name: 'Daniel', ar: 'دانيال', abbr: 'DAN', chapters: 12 },
  { nr: 28, name: 'Hosea', ar: 'هوشع', abbr: 'HOS', chapters: 14 },
  { nr: 29, name: 'Joel', ar: 'يوئيل', abbr: 'JOL', chapters: 3 },
  { nr: 30, name: 'Amos', ar: 'عاموس', abbr: 'AMO', chapters: 9 },
  { nr: 31, name: 'Obadiah', ar: 'عوبديا', abbr: 'OBA', chapters: 1 },
  { nr: 32, name: 'Jonah', ar: 'يونان', abbr: 'JON', chapters: 4 },
  { nr: 33, name: 'Micah', ar: 'ميخا', abbr: 'MIC', chapters: 7 },
  { nr: 34, name: 'Nahum', ar: 'ناحوم', abbr: 'NAM', chapters: 3 },
  { nr: 35, name: 'Habakkuk', ar: 'حبقوق', abbr: 'HAB', chapters: 3 },
  { nr: 36, name: 'Zephaniah', ar: 'صفنيا', abbr: 'ZEP', chapters: 3 },
  { nr: 37, name: 'Haggai', ar: 'حجي', abbr: 'HAG', chapters: 2 },
  { nr: 38, name: 'Zechariah', ar: 'زكريا', abbr: 'ZEC', chapters: 14 },
  { nr: 39, name: 'Malachi', ar: 'ملاخي', abbr: 'MAL', chapters: 4 },
  { nr: 40, name: 'Matthew', ar: 'متى', abbr: 'MAT', chapters: 28 },
  { nr: 41, name: 'Mark', ar: 'مرقس', abbr: 'MRK', chapters: 16 },
  { nr: 42, name: 'Luke', ar: 'لوقا', abbr: 'LUK', chapters: 24 },
  { nr: 43, name: 'John', ar: 'يوحنا', abbr: 'JHN', chapters: 21 },
  { nr: 44, name: 'Acts', ar: 'أعمال الرسل', abbr: 'ACT', chapters: 28 },
  { nr: 45, name: 'Romans', ar: 'رومية', abbr: 'ROM', chapters: 16 },
  { nr: 46, name: '1 Corinthians', ar: 'كورنثوس الأولى', abbr: '1CO', chapters: 16 },
  { nr: 47, name: '2 Corinthians', ar: 'كورنثوس الثانية', abbr: '2CO', chapters: 13 },
  { nr: 48, name: 'Galatians', ar: 'غلاطية', abbr: 'GAL', chapters: 6 },
  { nr: 49, name: 'Ephesians', ar: 'أفسس', abbr: 'EPH', chapters: 6 },
  { nr: 50, name: 'Philippians', ar: 'فيلبي', abbr: 'PHP', chapters: 4 },
  { nr: 51, name: 'Colossians', ar: 'كولوسي', abbr: 'COL', chapters: 4 },
  { nr: 52, name: '1 Thessalonians', ar: 'تسالونيكي الأولى', abbr: '1TH', chapters: 5 },
  { nr: 53, name: '2 Thessalonians', ar: 'تسالونيكي الثانية', abbr: '2TH', chapters: 3 },
  { nr: 54, name: '1 Timothy', ar: 'تيموثاوس الأولى', abbr: '1TI', chapters: 6 },
  { nr: 55, name: '2 Timothy', ar: 'تيموثاوس الثانية', abbr: '2TI', chapters: 4 },
  { nr: 56, name: 'Titus', ar: 'تيطس', abbr: 'TIT', chapters: 3 },
  { nr: 57, name: 'Philemon', ar: 'فليمون', abbr: 'PHM', chapters: 1 },
  { nr: 58, name: 'Hebrews', ar: 'العبرانيين', abbr: 'HEB', chapters: 13 },
  { nr: 59, name: 'James', ar: 'يعقوب', abbr: 'JAS', chapters: 5 },
  { nr: 60, name: '1 Peter', ar: 'بطرس الأولى', abbr: '1PE', chapters: 5 },
  { nr: 61, name: '2 Peter', ar: 'بطرس الثانية', abbr: '2PE', chapters: 3 },
  { nr: 62, name: '1 John', ar: 'يوحنا الأولى', abbr: '1JN', chapters: 5 },
  { nr: 63, name: '2 John', ar: 'يوحنا الثانية', abbr: '2JN', chapters: 1 },
  { nr: 64, name: '3 John', ar: 'يوحنا الثالثة', abbr: '3JN', chapters: 1 },
  { nr: 65, name: 'Jude', ar: 'يهوذا', abbr: 'JUD', chapters: 1 },
  { nr: 66, name: 'Revelation', ar: 'الرؤيا', abbr: 'REV', chapters: 22 }
];

const RTL_LANG_CODES = ['ar', 'he', 'fa', 'ur', 'arc', 'syc'];

// Bilingual Strong's helper glosses (Arabic/English) for instant preview
const STRONGS_AR_GLOSS = {
  H7225: 'في البدء / أول / رئيسي (أصل: رَأش)',
  H1254: 'خَلَقَ / أبدع من العدم',
  H430: 'الله / إلوهيم (صيغة جلال)',
  H8064: 'السماء / السماوات',
  H776: 'الأرض / اليابسة',
  H216: 'نور / ضياء',
  H7307: 'روح / نسمة / ريح',
  G3056: 'الكلمة / اللوغوس / العقل الإلهي',
  G746: 'البدء / الأصل / المبدأ',
  G2316: 'الله / ثيؤس',
  G26: 'المحبة الإلهية الباذلة (أغابي)',
  G4102: 'الإيمان / الثقة الراسخة (بيستيس)',
  G5485: 'النعمة / العطية المجانية (خاريس)'
};

const state = {
  translations: {},
  primaryTrans: 'arabicsv',
  secondaryTrans: 'kjv',
  book: 1,
  chapter: 1,
  parallel: false,
  drawerOpen: true,
  searchQuery: '',
  selectedVerse: null,
  primaryData: null,
  secondaryData: null,
  slideIndex: 0,
  map: null,
  mapMarkers: [],
  geoPlaces: [],
  strongsHebrew: null,
  strongsGreek: null,
  commentaries: [],
  touchStartX: 0
};

// LocalStorage Cache Helper
const Cache = {
  prefix: 'oss_v1_',
  get(key) {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(val));
    } catch {
      // Storage quota exceeded — fail gracefully
    }
  }
};

// DOM Shortcuts
const $ = (id) => document.getElementById(id);

function setStatus(msg) {
  const el = $('statusBadge');
  if (el) el.textContent = msg;
}

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function isRtlTranslation(code) {
  const info = state.translations[code];
  if (!info) return code.startsWith('arabic') || code.startsWith('he');
  const lang = (info.lang || info.language || '').toLowerCase();
  return (
    RTL_LANG_CODES.some((p) => lang.startsWith(p)) ||
    code.includes('arabic') ||
    code.includes('hebrew')
  );
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function highlightQuery(text, query) {
  const safe = escapeHtml(text);
  if (!query || query.trim().length < 2) return safe;
  const escapedQ = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark class="search-hit">$1</mark>');
}

// ==========================================================================
// Initialization
// ==========================================================================
async function init() {
  bindEvents();
  populateBookSelect();
  populateChapterSelect();
  await loadTranslations();
  await loadChapter();
  loadCommentariesList();
  // Lazy-load GIS data in background
  setTimeout(loadGeoData, 800);
}

function populateBookSelect() {
  const sel = $('bookSelect');
  sel.innerHTML = BOOKS.map(
    (b) => `<option value="${b.nr}">${b.nr}. ${b.name} — ${b.ar}</option>`
  ).join('');
  sel.value = state.book;
}

function populateChapterSelect() {
  const bookObj = BOOKS.find((b) => b.nr === state.book) || BOOKS[0];
  const sel = $('chapterSelect');
  sel.innerHTML = Array.from({ length: bookObj.chapters }, (_, i) => {
    const ch = i + 1;
    return `<option value="${ch}">${ch}</option>`;
  }).join('');
  sel.value = state.chapter;
}

// ==========================================================================
// Translations & Chapters (getBible v2 + GitHub raw fallback + localStorage)
// ==========================================================================
async function loadTranslations() {
  setStatus('Loading translations...');
  let data = Cache.get('translations');
  if (!data) {
    try {
      const res = await fetch(ENDPOINTS.getBibleTranslations);
      if (res.ok) {
        data = await res.json();
        Cache.set('translations', data);
      }
    } catch (err) {
      console.warn('Translations fetch failed, using defaults', err);
    }
  }

  state.translations = data || {
    arabicsv: { translation: 'Arabic Smith & Van Dyke', lang: 'ar' },
    kjv: { translation: 'King James Version', lang: 'en' }
  };

  const options = Object.entries(state.translations)
    .sort((a, b) => (a[1].lang || '').localeCompare(b[1].lang || ''))
    .map(([code, meta]) => `<option value="${escapeHtml(code)}">[${escapeHtml(code)}] ${escapeHtml(meta.translation || code)}</option>`)
    .join('');

  $('primaryTransSelect').innerHTML = options;
  $('secondaryTransSelect').innerHTML = options;
  $('primaryTransSelect').value = state.translations[state.primaryTrans]
    ? state.primaryTrans
    : Object.keys(state.translations)[0];
  $('secondaryTransSelect').value = state.translations[state.secondaryTrans]
    ? state.secondaryTrans
    : Object.keys(state.translations)[0];
  state.primaryTrans = $('primaryTransSelect').value;
  state.secondaryTrans = $('secondaryTransSelect').value;
  setStatus('Ready');
}

async function fetchFallbackChapter(trans, book, chapter) {
  const isAr = trans.toLowerCase().includes('ar');
  const url = isAr ? ENDPOINTS.fallbackGithubAr : ENDPOINTS.fallbackGithubEn;
  const cacheKey = isAr ? 'raw_ar_svd' : 'raw_en_kjv';
  let fullBible = Cache.get(cacheKey);

  if (!fullBible) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`);
    fullBible = await res.json();
    Cache.set(cacheKey, fullBible);
  }

  const bookData = fullBible[book - 1];
  const chapterArr = bookData?.chapters?.[chapter - 1];
  if (!Array.isArray(chapterArr)) return null;

  return {
    verses: chapterArr.map((text, idx) => ({
      verse: idx + 1,
      text: String(text)
    }))
  };
}

async function fetchChapter(trans, book, chapter) {
  const key = `ch_${trans}_${book}_${chapter}`;
  const cached = Cache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch(ENDPOINTS.getBibleChapter(trans, book, chapter));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    Cache.set(key, data);
    return data;
  } catch (err) {
    console.warn(`getBible failed for ${trans} ${book}:${chapter}, trying GitHub raw fallback`, err);
    try {
      const fallback = await fetchFallbackChapter(trans, book, chapter);
      if (fallback) {
        Cache.set(key, fallback);
        return fallback;
      }
    } catch (fbErr) {
      console.warn('Fallback fetch also failed', fbErr);
    }
    return null;
  }
}

async function loadChapter() {
  setStatus('Loading chapter...');
  hideVerseToolbar();

  const [primary, secondary] = await Promise.all([
    fetchChapter(state.primaryTrans, state.book, state.chapter),
    state.parallel ? fetchChapter(state.secondaryTrans, state.book, state.chapter) : Promise.resolve(null)
  ]);

  state.primaryData = primary;
  state.secondaryData = secondary;

  renderColumn('primary', state.primaryTrans, primary);
  if (state.parallel) {
    renderColumn('secondary', state.secondaryTrans, secondary);
  }

  setStatus('Cached / Ready');
  updateMapPinsForChapter();
  if (!$('commentaryTab').hidden) {
    loadActiveCommentary();
  }
}

function renderColumn(slot, transCode, data) {
  const col = $(slot === 'primary' ? 'primaryColumn' : 'secondaryColumn');
  const titleEl = $(slot === 'primary' ? 'primaryTitle' : 'secondaryTitle');
  const badgeEl = $(slot === 'primary' ? 'primaryBadge' : 'secondaryBadge');
  const container = $(slot === 'primary' ? 'primaryVerses' : 'secondaryVerses');

  const rtl = isRtlTranslation(transCode);
  col.setAttribute('dir', rtl ? 'rtl' : 'ltr');
  badgeEl.textContent = transCode;

  const bookMeta = BOOKS.find((b) => b.nr === state.book);
  titleEl.textContent = rtl
    ? `${bookMeta ? bookMeta.ar : ''} ${state.chapter}`
    : `${bookMeta ? bookMeta.name : ''} ${state.chapter}`;

  if (!data || !Array.isArray(data.verses)) {
    container.innerHTML = `<div class="empty-state">Unable to load this chapter from getBible v2 or fallback. Check your connection or try another translation.</div>`;
    return;
  }

  const q = state.searchQuery;
  container.innerHTML = data.verses
    .map((v) => {
      const textHtml = highlightQuery(v.text, q);
      const isSelected = state.selectedVerse === v.verse;
      return `
        <div class="verse-item ${isSelected ? 'selected' : ''}" data-verse="${v.verse}" role="button" tabindex="0">
          <span class="verse-num">${v.verse}</span>
          <span class="verse-text">${textHtml}</span>
        </div>`;
    })
    .join('');

  container.querySelectorAll('.verse-item').forEach((el) => {
    el.addEventListener('click', () => selectVerse(Number(el.dataset.verse)));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectVerse(Number(el.dataset.verse));
      }
    });
  });
}

function selectVerse(verseNum) {
  state.selectedVerse = verseNum;
  document.querySelectorAll('.verse-item').forEach((el) => {
    el.classList.toggle('selected', Number(el.dataset.verse) === verseNum);
  });

  const bookMeta = BOOKS.find((b) => b.nr === state.book);
  $('toolbarRef').textContent = `${bookMeta ? bookMeta.name : 'Book'} ${state.chapter}:${verseNum}`;
  $('verseToolbar').hidden = false;
  populateVerseWordsBar(verseNum);
}

function hideVerseToolbar() {
  $('verseToolbar').hidden = true;
}

// ==========================================================================
// Strong's Lexicon & Word Study
// ==========================================================================
function populateVerseWordsBar(verseNum) {
  const bar = $('verseWordsBar');
  const v = state.primaryData?.verses?.find((x) => x.verse === verseNum);
  if (!v) {
    bar.innerHTML = '';
    return;
  }

  const words = v.text
    .replace(/[^\p{L}\p{N}\s']/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 14);

  bar.innerHTML = words
    .map((w) => `<button class="word-chip" title="Highlight word in chapter">${escapeHtml(w)}</button>`)
    .join('');

  bar.querySelectorAll('.word-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('searchInput').value = chip.textContent;
      state.searchQuery = chip.textContent;
      $('searchClearBtn').hidden = false;
      renderColumn('primary', state.primaryTrans, state.primaryData);
      if (state.parallel) renderColumn('secondary', state.secondaryTrans, state.secondaryData);
    });
  });
}

async function lookupStrongs(rawId) {
  const id = rawId.trim().toUpperCase();
  const out = $('lexiconResult');
  if (!/^[HG]\d+$/.test(id)) {
    out.innerHTML = `<p class="empty-state">Please enter a valid Strong's ID such as <strong>H7225</strong> (Hebrew) or <strong>G3056</strong> (Greek).</p>`;
    return;
  }

  out.innerHTML = `<p class="empty-state">Loading ${id} from Bolls.life / OpenScriptures...</p>`;

  try {
    const res = await fetch(ENDPOINTS.bollsDict(id));
    if (res.ok) {
      const json = await res.json();
      const entry = Array.isArray(json) ? json[0] : json;
      const arGloss = STRONGS_AR_GLOSS[id]
        ? `<p><strong>Arabic Gloss / المعنى العربي:</strong> ${escapeHtml(STRONGS_AR_GLOSS[id])}</p>`
        : '';
      out.innerHTML = `
        <div class="lex-lemma">${escapeHtml(entry?.word || entry?.lexeme || id)}</div>
        <div class="lex-meta"><strong>${id}</strong> · ${escapeHtml(entry?.transliteration || '')} · ${escapeHtml(entry?.pronunciation || '')}</div>
        ${arGloss}
        <div>${entry?.definition || 'No definition returned.'}</div>
      `;
      return;
    }
  } catch (err) {
    console.warn('Bolls dictionary lookup failed, falling back to OpenScriptures', err);
  }

  const isHeb = id.startsWith('H');
  const dict = await loadOpenScripturesDict(isHeb ? 'hebrew' : 'greek');
  const item = dict?.[id];
  if (!item) {
    out.innerHTML = `<p class="empty-state">Entry <strong>${id}</strong> not found.</p>`;
    return;
  }

  const arGloss = STRONGS_AR_GLOSS[id]
    ? `<p><strong>Arabic Gloss / المعنى العربي:</strong> ${escapeHtml(STRONGS_AR_GLOSS[id])}</p>`
    : '';
  out.innerHTML = `
    <div class="lex-lemma">${escapeHtml(item.lemma || id)}</div>
    <div class="lex-meta"><strong>${id}</strong> · ${escapeHtml(item.xlit || item.translit || '')} · ${escapeHtml(item.pron || '')}</div>
    ${arGloss}
    <p><strong>Strong's Def:</strong> ${escapeHtml(item.strongs_def || '')}</p>
    <p><strong>KJV Def:</strong> ${escapeHtml(item.kjv_def || '')}</p>
  `;
}

async function loadOpenScripturesDict(lang) {
  if (lang === 'hebrew' && state.strongsHebrew) return state.strongsHebrew;
  if (lang === 'greek' && state.strongsGreek) return state.strongsGreek;

  const cacheKey = `strongs_${lang}`;
  const cached = Cache.get(cacheKey);
  if (cached) {
    if (lang === 'hebrew') state.strongsHebrew = cached;
    else state.strongsGreek = cached;
    return cached;
  }

  try {
    const url = lang === 'hebrew' ? ENDPOINTS.strongsHebrew : ENDPOINTS.strongsGreek;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const match = text.match(/=\s*(\{[\s\S]*\})\s*;/);
    if (!match) return null;
    const parsed = JSON.parse(match[1]);
    Cache.set(cacheKey, parsed);
    if (lang === 'hebrew') state.strongsHebrew = parsed;
    else state.strongsGreek = parsed;
    return parsed;
  } catch (err) {
    console.warn(`OpenScriptures ${lang} load failed`, err);
    return null;
  }
}

// ==========================================================================
// Interactive Biblical GIS Map (Leaflet + OpenBible.info)
// ==========================================================================
function ensureMap() {
  if (state.map || typeof L === 'undefined') return;
  state.map = L.map('biblicalMap').setView([31.7767, 35.2345], 6);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(state.map);
}

async function loadGeoData() {
  const cached = Cache.get('geo_sample');
  if (cached && cached.length) {
    state.geoPlaces = cached;
    return;
  }

  try {
    const res = await fetch(ENDPOINTS.openBibleGeo);
    if (!res.ok) throw new Error('Geo fetch failed');
    const text = await res.text();
    const lines = text.split('\n').filter(Boolean);
    const parsed = [];
    for (const line of lines) {
      try {
        const obj = JSON.parse(line);
        const lonlat = obj.lonlat || obj.representative_point?.lonlat;
        if (lonlat && obj.friendly_id) {
          parsed.push({
            name: obj.friendly_id,
            lat: Number(lonlat[1]),
            lon: Number(lonlat[0])
          });
        }
      } catch {
        // skip malformed line
      }
      if (parsed.length >= 400) break;
    }
    state.geoPlaces = parsed;
    Cache.set('geo_sample', parsed);
    updateMapPinsForChapter();
  } catch (err) {
    console.warn('OpenBible geo load skipped:', err);
  }
}

function updateMapPinsForChapter() {
  if ($('mapTab').hidden) return;
  ensureMap();
  if (!state.map) return;

  setTimeout(() => state.map.invalidateSize(), 150);

  state.mapMarkers.forEach((m) => m.remove());
  state.mapMarkers = [];

  const listEl = $('mapLocationsList');
  const chapterText =
    (state.primaryData?.verses || []).map((v) => v.text).join(' ') +
    ' ' +
    (state.secondaryData?.verses || []).map((v) => v.text).join(' ');

  const matched = state.geoPlaces
    .filter((p) => {
      if (p.name.length < 4) return false;
      return chapterText.toLowerCase().includes(p.name.toLowerCase());
    })
    .slice(0, 15);

  if (!matched.length) {
    listEl.innerHTML = `<div class="empty-state">No ancient place names automatically matched in this chapter. Showing Jerusalem reference center.</div>`;
    return;
  }

  const bounds = [];
  listEl.innerHTML = '';
  matched.forEach((p) => {
    const marker = L.marker([p.lat, p.lon])
      .addTo(state.map)
      .bindPopup(`<strong>${escapeHtml(p.name)}</strong><br/>${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}`);
    state.mapMarkers.push(marker);
    bounds.push([p.lat, p.lon]);

    const item = document.createElement('div');
    item.className = 'loc-item';
    item.innerHTML = `<strong>${escapeHtml(p.name)}</strong> · ${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}`;
    item.addEventListener('click', () => {
      state.map.setView([p.lat, p.lon], 10);
      marker.openPopup();
    });
    listEl.appendChild(item);
  });

  if (bounds.length) {
    state.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 10 });
  }
}

// ==========================================================================
// Commentaries (HelloAO Free Bible API + Modular Structure)
// ==========================================================================
async function loadCommentariesList() {
  const sel = $('commentarySelect');
  const cached = Cache.get('commentaries_list');
  if (cached && cached.length) {
    state.commentaries = cached;
    renderCommentaryOptions();
    return;
  }

  try {
    const res = await fetch(ENDPOINTS.helloAoCommentaries);
    if (!res.ok) throw new Error('HelloAO failed');
    const data = await res.json();
    state.commentaries = data.commentaries || [];
    Cache.set('commentaries_list', state.commentaries);
  } catch {
    state.commentaries = [];
  }
  renderCommentaryOptions();
}

function renderCommentaryOptions() {
  const sel = $('commentarySelect');
  sel.innerHTML = state.commentaries
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.language || 'en')})</option>`)
    .join('');
  sel.innerHTML += `<option value="local_ar_stub">Arabic Public-Domain Slot (التفسير العربي - قابل للربط)</option>`;
}

async function loadActiveCommentary() {
  const out = $('commentaryContent');
  const id = $('commentarySelect').value;
  if (!id || id === 'local_ar_stub') {
    out.innerHTML = `<div class="commentary-note">
      <strong>Arabic Commentary Hook:</strong> Connect any public-domain Arabic JSON commentary file (e.g., Fr. Tadros Yacoub Malaty / Fr. Antonios Fekry) inside <code>loadActiveCommentary()</code> in <code>app.js</code>.
    </div>`;
    return;
  }

  const bookMeta = BOOKS.find((b) => b.nr === state.book);
  out.innerHTML = `<p class="empty-state">Loading commentary for ${bookMeta.name} ${state.chapter}...</p>`;

  const cacheKey = `comm_${id}_${bookMeta.abbr}_${state.chapter}`;
  const cached = Cache.get(cacheKey);
  if (cached) {
    renderCommentaryContent(cached);
    return;
  }

  try {
    const res = await fetch(ENDPOINTS.helloAoChapter(id, bookMeta.abbr, state.chapter));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const content = data?.chapter?.content || [];
    Cache.set(cacheKey, content);
    renderCommentaryContent(content);
  } catch {
    out.innerHTML = `<p class="empty-state">Commentary unavailable for this chapter.</p>`;
  }
}

function renderCommentaryContent(content) {
  const out = $('commentaryContent');
  if (!content.length) {
    out.innerHTML = `<p class="empty-state">No commentary entries for this chapter.</p>`;
    return;
  }
  out.innerHTML = content
    .slice(0, 12)
    .map((item) => {
      const text = Array.isArray(item.content) ? item.content.join(' ') : String(item.content || '');
      return `<div class="commentary-note"><strong>v.${escapeHtml(item.number || '')}</strong> ${escapeHtml(text)}</div>`;
    })
    .join('');
}

// ==========================================================================
// Fullscreen Presentation Mode
// ==========================================================================
function enterPresentation(startVerse = 1) {
  const verses = state.primaryData?.verses || [];
  if (!verses.length) return;
  state.slideIndex = Math.max(0, verses.findIndex((v) => v.verse === startVerse));
  const overlay = $('presentationOverlay');
  overlay.hidden = false;
  applySlideStyles();
  renderSlide();
  if (overlay.requestFullscreen) {
    overlay.requestFullscreen().catch(() => {});
  }
}

function exitPresentation() {
  $('presentationOverlay').hidden = true;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function renderSlide() {
  const pVerses = state.primaryData?.verses || [];
  const sVerses = state.secondaryData?.verses || [];
  if (!pVerses.length) return;

  const current = pVerses[state.slideIndex];
  const bookMeta = BOOKS.find((b) => b.nr === state.book);
  $('presentRef').textContent = `${bookMeta ? bookMeta.name : ''} ${state.chapter}:${current.verse}`;
  $('presentCounter').textContent = `${state.slideIndex + 1} / ${pVerses.length}`;

  const pPane = $('slidePrimaryPane');
  pPane.setAttribute('dir', isRtlTranslation(state.primaryTrans) ? 'rtl' : 'ltr');
  pPane.textContent = current.text;

  const sPane = $('slideSecondaryPane');
  const slideContent = $('slideContent');
  if (state.parallel && sVerses[state.slideIndex]) {
    slideContent.classList.add('parallel');
    sPane.hidden = false;
    sPane.setAttribute('dir', isRtlTranslation(state.secondaryTrans) ? 'rtl' : 'ltr');
    sPane.textContent = sVerses[state.slideIndex].text;
  } else {
    slideContent.classList.remove('parallel');
    sPane.hidden = true;
  }
}

function applySlideStyles() {
  const bg = $('slideBgColor').value;
  const fg = $('slideTextColor').value;
  const font = $('slideFontFamily').value;
  const size = $('slideFontSize').value;
  $('slideFontSizeVal').textContent = size;

  const overlay = $('presentationOverlay');
  overlay.style.backgroundColor = bg;
  overlay.style.color = fg;
  $('slideContent').style.fontFamily = font;
  $('slideContent').style.fontSize = `${size}px`;
}

// ==========================================================================
// Event Bindings
// ==========================================================================
function bindEvents() {
  $('primaryTransSelect').addEventListener('change', (e) => {
    state.primaryTrans = e.target.value;
    loadChapter();
  });

  $('secondaryTransSelect').addEventListener('change', (e) => {
    state.secondaryTrans = e.target.value;
    loadChapter();
  });

  $('bookSelect').addEventListener('change', (e) => {
    state.book = Number(e.target.value);
    state.chapter = 1;
    populateChapterSelect();
    loadChapter();
  });

  $('chapterSelect').addEventListener('change', (e) => {
    state.chapter = Number(e.target.value);
    loadChapter();
  });

  $('prevChapterBtn').addEventListener('click', () => {
    if (state.chapter > 1) {
      state.chapter--;
      $('chapterSelect').value = state.chapter;
      loadChapter();
    }
  });

  $('nextChapterBtn').addEventListener('click', () => {
    const bookObj = BOOKS.find((b) => b.nr === state.book);
    if (bookObj && state.chapter < bookObj.chapters) {
      state.chapter++;
      $('chapterSelect').value = state.chapter;
      loadChapter();
    }
  });

  $('toggleParallelBtn').addEventListener('click', () => {
    state.parallel = !state.parallel;
    $('toggleParallelBtn').setAttribute('aria-pressed', String(state.parallel));
    $('secondaryTransGroup').hidden = !state.parallel;
    $('secondaryColumn').hidden = !state.parallel;
    $('readerColumns').classList.toggle('parallel', state.parallel);
    loadChapter();
  });

  $('togglePanelBtn').addEventListener('click', () => {
    state.drawerOpen = !state.drawerOpen;
    $('workspace').classList.toggle('drawer-closed', !state.drawerOpen);
    $('togglePanelBtn').setAttribute('aria-expanded', String(state.drawerOpen));
  });

  $('themeToggleBtn').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
  });

  // Search
  $('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    $('searchClearBtn').hidden = !state.searchQuery;
    renderColumn('primary', state.primaryTrans, state.primaryData);
    if (state.parallel) renderColumn('secondary', state.secondaryTrans, state.secondaryData);
  });

  $('searchClearBtn').addEventListener('click', () => {
    $('searchInput').value = '';
    state.searchQuery = '';
    $('searchClearBtn').hidden = true;
    renderColumn('primary', state.primaryTrans, state.primaryData);
    if (state.parallel) renderColumn('secondary', state.secondaryTrans, state.secondaryData);
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-panel').forEach((p) => (p.hidden = true));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const target = $(btn.dataset.tab);
      target.hidden = false;

      if (btn.dataset.tab === 'mapTab') updateMapPinsForChapter();
      if (btn.dataset.tab === 'commentaryTab') loadActiveCommentary();
    });
  });

  // Lexicon
  $('lookupStrongBtn').addEventListener('click', () => lookupStrongs($('strongsInput').value));
  $('strongsInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') lookupStrongs($('strongsInput').value);
  });

  // Commentary selector
  $('commentarySelect').addEventListener('change', loadActiveCommentary);

  // Verse Toolbar Actions
  $('verseToolbar').addEventListener('click', async (e) => {
    const action = e.target.dataset.action;
    if (!action) return;
    if (action === 'close') return hideVerseToolbar();

    const vObj = state.primaryData?.verses?.find((v) => v.verse === state.selectedVerse);
    const ref = $('toolbarRef').textContent;
    const copyText = vObj ? `${vObj.text} (${ref})` : ref;

    if (action === 'copy') {
      await navigator.clipboard.writeText(copyText).catch(() => {});
      showToast('Verse copied to clipboard');
    } else if (action === 'share') {
      if (navigator.share) {
        navigator.share({ title: ref, text: copyText }).catch(() => {});
      } else {
        await navigator.clipboard.writeText(copyText).catch(() => {});
        showToast('Share unavailable — copied to clipboard');
      }
    } else if (action === 'lexicon') {
      state.drawerOpen = true;
      $('workspace').classList.remove('drawer-closed');
      document.querySelector('[data-tab="lexiconTab"]').click();
    } else if (action === 'commentary') {
      state.drawerOpen = true;
      $('workspace').classList.remove('drawer-closed');
      document.querySelector('[data-tab="commentaryTab"]').click();
    } else if (action === 'present') {
      enterPresentation(state.selectedVerse || 1);
    }
  });

  // Presentation Mode
  $('enterPresentBtn').addEventListener('click', () => enterPresentation(state.selectedVerse || 1));
  $('exitPresentBtn').addEventListener('click', exitPresentation);
  $('togglePresentSettings').addEventListener('click', () => {
    $('presentSettings').hidden = !$('presentSettings').hidden;
  });

  ['slideBgColor', 'slideTextColor', 'slideFontFamily', 'slideFontSize'].forEach((id) => {
    $(id).addEventListener('input', applySlideStyles);
  });

  $('slidePrevBtn').addEventListener('click', () => {
    if (state.slideIndex > 0) {
      state.slideIndex--;
      renderSlide();
    }
  });

  $('slideNextBtn').addEventListener('click', () => {
    const len = state.primaryData?.verses?.length || 0;
    if (state.slideIndex < len - 1) {
      state.slideIndex++;
      renderSlide();
    }
  });

  // Touch swipe navigation on presentation stage
  const stage = $('presentStage');
  stage.addEventListener('touchstart', (e) => {
    state.touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].screenX - state.touchStartX;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) $('slideNextBtn').click();
      else $('slidePrevBtn').click();
    }
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if ($('presentationOverlay').hidden) return;
    if (e.key === 'Escape') exitPresentation();
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      $('slideNextBtn').click();
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      $('slidePrevBtn').click();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
