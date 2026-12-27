// الحالة العامة للتطبيق
const state = {
  translations: {},
  transA: 'arabicsv',
  transB: 'kjv',
  book: 1,
  chapter: 1,
  isParallel: false,
  fontSize: 20,
  versesDataA: [],
  versesDataB: [],
  selectedVerseIndex: 0,
  presFontSize: 40,
  mapInstance: null
};

// قائمة أسفار الكتاب المقدس (66 سفراً) بالعربية والإنجليزية
const BOOKS = [
  { id: 1, ar: "التكوين", en: "Genesis", chapters: 50 }, { id: 2, ar: "الخروج", en: "Exodus", chapters: 40 },
  { id: 3, ar: "اللاويين", en: "Leviticus", chapters: 27 }, { id: 4, ar: "العدد", en: "Numbers", chapters: 36 },
  { id: 5, ar: "التثنية", en: "Deuteronomy", chapters: 34 }, { id: 6, ar: "يشوع", en: "Joshua", chapters: 24 },
  { id: 7, ar: "القضاة", en: "Judges", chapters: 21 }, { id: 8, ar: "راعوث", en: "Ruth", chapters: 4 },
  { id: 9, ar: "صموئيل الأول", en: "1 Samuel", chapters: 31 }, { id: 10, ar: "صموئيل الثاني", en: "2 Samuel", chapters: 24 },
  { id: 11, ar: "الملوك الأول", en: "1 Kings", chapters: 22 }, { id: 12, ar: "الملوك الثاني", en: "2 Kings", chapters: 25 },
  { id: 13, ar: "أخبار الأيام الأول", en: "1 Chronicles", chapters: 29 }, { id: 14, ar: "أخبار الأيام الثاني", en: "2 Chronicles", chapters: 36 },
  { id: 15, ar: "عزرا", en: "Ezra", chapters: 10 }, { id: 16, ar: "نحميا", en: "Nehemiah", chapters: 13 },
  { id: 17, ar: "أستير", en: "Esther", chapters: 10 }, { id: 18, ar: "أيوب", en: "Job", chapters: 42 },
  { id: 19, ar: "المزامير", en: "Psalms", chapters: 150 }, { id: 20, ar: "الأمثال", en: "Proverbs", chapters: 31 },
  { id: 21, ar: "الجامعة", en: "Ecclesiastes", chapters: 12 }, { id: 22, ar: "نشيد الأنشاد", en: "Song of Solomon", chapters: 8 },
  { id: 23, ar: "إشعياء", en: "Isaiah", chapters: 66 }, { id: 24, ar: "إرميا", en: "Jeremiah", chapters: 52 },
  { id: 25, ar: "مراثي إرميا", en: "Lamentations", chapters: 5 }, { id: 26, ar: "حزقيال", en: "Ezekiel", chapters: 48 },
  { id: 27, ar: "دانيال", en: "Daniel", chapters: 12 }, { id: 28, ar: "هوشع", en: "Hosea", chapters: 14 },
  { id: 29, ar: "يوئيل", en: "Joel", chapters: 3 }, { id: 30, ar: "عاموس", en: "Amos", chapters: 9 },
  { id: 31, ar: "عوبديا", en: "Obadiah", chapters: 1 }, { id: 32, ar: "يونان", en: "Jonah", chapters: 4 },
  { id: 33, ar: "ميخا", en: "Micah", chapters: 7 }, { id: 34, ar: "ناحوم", en: "Nahum", chapters: 3 },
  { id: 35, ar: "حبقوق", en: "Habakkuk", chapters: 3 }, { id: 36, ar: "صفنيا", en: "Zephaniah", chapters: 3 },
  { id: 37, ar: "حجي", en: "Haggai", chapters: 2 }, { id: 38, ar: "زكريا", en: "Zechariah", chapters: 14 },
  { id: 39, ar: "ملاخي", en: "Malachi", chapters: 4 }, { id: 40, ar: "متى", en: "Matthew", chapters: 28 },
  { id: 41, ar: "مرقس", en: "Mark", chapters: 16 }, { id: 42, ar: "لوقا", en: "Luke", chapters: 24 },
  { id: 43, ar: "يوحنا", en: "John", chapters: 21 }, { id: 44, ar: "أعمال الرسل", en: "Acts", chapters: 28 },
  { id: 45, ar: "رومية", en: "Romans", chapters: 16 }, { id: 46, ar: "كورنثوس الأولى", en: "1 Corinthians", chapters: 16 },
  { id: 47, ar: "كورنثوس الثانية", en: "2 Corinthians", chapters: 13 }, { id: 48, ar: "غلاطية", en: "Galatians", chapters: 6 },
  { id: 49, ar: "أفسس", en: "Ephesians", chapters: 6 }, { id: 50, ar: "فيلبي", en: "Philippians", chapters: 4 },
  { id: 51, ar: "كولوسي", en: "Colossians", chapters: 4 }, { id: 52, ar: "تسالونيكي الأولى", en: "1 Thessalonians", chapters: 5 },
  { id: 53, ar: "تسالونيكي الثانية", en: "2 Thessalonians", chapters: 3 }, { id: 54, ar: "تيموثاوس الأولى", en: "1 Timothy", chapters: 6 },
  { id: 55, ar: "تيموثاوس الثانية", en: "2 Timothy", chapters: 4 }, { id: 56, ar: "تيطس", en: "Titus", chapters: 3 },
  { id: 57, ar: "فليمون", en: "Philemon", chapters: 1 }, { id: 58, ar: "العبرانيين", en: "Hebrews", chapters: 13 },
  { id: 59, ar: "يعقوب", en: "James", chapters: 5 }, { id: 60, ar: "بطرس الأولى", en: "1 Peter", chapters: 5 },
  { id: 61, ar: "بطرس الثانية", en: "2 Peter", chapters: 3 }, { id: 62, ar: "يوحنا الأولى", en: "1 John", chapters: 5 },
  { id: 63, ar: "يوحنا الثانية", en: "2 John", chapters: 1 }, { id: 64, ar: "يوحنا الثالثة", en: "3 John", chapters: 1 },
  { id: 65, ar: "يهوذا", en: "Jude", chapters: 1 }, { id: 66, ar: "الرؤيا", en: "Revelation", chapters: 22 }
];

// قاعدة بيانات جغرافية مفتوحة المصدر لأبرز المواقع الكتابية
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

// تهيئة التطبيق عند التحميل
document.addEventListener('DOMContentLoaded', async () => {
  populateBooks();
  populateChapters();
  await loadTranslationsList();
  await loadChapterData();
  bindEvents();
});

// تعبئة قائمة الأسفار
function populateBooks() {
  const bookSelect = document.getElementById('bookSelect');
  bookSelect.innerHTML = BOOKS.map(b => `<option value="${b.id}">${b.ar} (${b.en})</option>`).join('');
}

// تعبئة قائمة الإصحاحات حسب السفر
function populateChapters() {
  const bookObj = BOOKS.find(b => b.id == state.book);
  const chapterSelect = document.getElementById('chapterSelect');
  let html = '';
  for (let i = 1; i <= bookObj.chapters; i++) {
    html += `<option value="${i}">إصحاح ${i}</option>`;
  }
  chapterSelect.innerHTML = html;
  chapterSelect.value = state.chapter;
}

// جلب قائمة الترجمات المتاحة مجاناً من getBible API
async function loadTranslationsList() {
  const cached = localStorage.getItem('bible_translations_list');
  let list = {};
  try {
    if (cached) {
      list = JSON.parse(cached);
    } else {
      const res = await fetch('https://getbible.net');
      list = await res.json();
      localStorage.setItem('bible_translations_list', JSON.stringify(list));
    }
  } catch (e) {
    list = {
      arabicsv: { language: "Arabic", translation: "Smith & Van Dyke (العربية)" },
      kjv: { language: "English", translation: "King James Version (KJV)" },
      web: { language: "English", translation: "World English Bible (WEB)" },
      aleppo: { language: "Hebrew", translation: "Aleppo Codex (العبرية)" },
      textusreceptus: { language: "Greek", translation: "Textus Receptus (اليونانية)" }
    };
  }

  state.translations = list;
  const selA = document.getElementById('translationA');
  const selB = document.getElementById('translationB');

  const optionsHtml = Object.entries(list).map(([key, info]) => {
    return `<option value="${key}">[${info.language}] ${info.translation}</option>`;
  }).join('');

  selA.innerHTML = optionsHtml;
  selB.innerHTML = optionsHtml;
  selA.value = state.transA;
  selB.value = state.transB;
}

// جلب نص الإصحاح وتخزينه في الكاش
async function fetchChapter(trans, book, chapter) {
  const cacheKey = `bible_${trans}_${book}_${chapter}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const res = await fetch(`https://getbible.net{trans}/${book}/${chapter}.json`);
  if (!res.ok) throw new Error("تعذر تحميل الترجمة");
  const data = await res.json();
  localStorage.setItem(cacheKey, JSON.stringify(data));
  return data;
}

// تحميل وعرض الإصحاح الحالي
async function loadChapterData() {
  const versesAEl = document.getElementById('versesA');
  const versesBEl = document.getElementById('versesB');
  versesAEl.innerHTML = "⏳ جاري تحميل النص الكتابي...";

  try {
    const dataA = await fetchChapter(state.transA, state.book, state.chapter);
    state.versesDataA = dataA.verses || [];
    document.getElementById('headerA').textContent = `${dataA.translation} — ${dataA.book_name} ${dataA.chapter}`;
    renderVerses(versesAEl, state.versesDataA, state.transA);

    if (state.isParallel) {
      versesBEl.innerHTML = "⏳ جاري تحميل الترجمة المقارنة...";
      const dataB = await fetchChapter(state.transB, state.book, state.chapter);
      state.versesDataB = dataB.verses || [];
      document.getElementById('headerB').textContent = `${dataB.translation} — ${dataB.book_name} ${dataB.chapter}`;
      renderVerses(versesBEl, state.versesDataB, state.transB);
    }
  } catch (err) {
    versesAEl.innerHTML = `⚠️ عذراً، هذا السفر غير متوفر في هذه الترجمة، جرب اختيار ترجمة أخرى.`;
  }
}

// تحديد اتجاه النص (RTL أو LTR) تلقائياً
function getDirection(transCode) {
  const rtlCodes = ['arabic', 'hebrew', 'aleppo', 'wlc', 'syriac', 'farsi'];
