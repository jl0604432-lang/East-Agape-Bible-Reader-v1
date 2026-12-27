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

document.addEventListener('DOMContentLoaded', async function() {
  populateBooks();
  populateChapters();
  await loadTranslationsList();
  await loadChapterData();
  bindEvents();
});

function populateBooks() {
  const bookSelect = document.getElementById('bookSelect');
  bookSelect.innerHTML = BOOKS.map(function(b) {
    return '<option value="' + b.id + '">' + b.ar + ' (' + b.en + ')</option>';
  }).join('');
}

function populateChapters() {
  const bookObj = BOOKS.find(function(b) { return b.id == state.book; });
  const chapterSelect = document.getElementById('chapterSelect');
  let html = '';
  for (let i = 1; i <= bookObj.chapters; i++) {
    html += '<option value="' + i + '">إصحاح ' + i + '</option>';
  }
  chapterSelect.innerHTML = html;
  chapterSelect.value = state.chapter;
}

async function loadTranslationsList() {
  const cached = localStorage.getItem('bible_translations_list_v3');
  let list = {};
  try {
    if (cached) {
      list = JSON.parse(cached);
    } else {
      const res = await fetch('https://api.getbible.net/v2/translations.json');
      list = await res.json();
      localStorage.setItem('bible_translations_list_v3', JSON.stringify(list));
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

  const optionsHtml = Object.entries(list).map(function(entry) {
    const key = entry[0];
    const info = entry[1];
    return '<option value="' + key + '">[' + info.language + '] ' + info.translation + '</option>';
  }).join('');

  selA.innerHTML = optionsHtml;
  selB.innerHTML = optionsHtml;
  selA.value = state.transA;
  selB.value = state.transB;
}

async function fetchChapter(trans, book, chapter) {
  const cacheKey = 'bible_v3_' + trans + '_' + book + '_' + chapter;
  const cached = localStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const url = 'https://api.getbible.net/v2/' + trans + '/' + book + '/' + chapter + '.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error("تعذر تحميل الترجمة");
  const data = await res.json();
  localStorage.setItem(cacheKey, JSON.stringify(data));
  return data;
}

async function loadChapterData() {
  const versesAEl = document.getElementById('versesA');
  const versesBEl = document.getElementById('versesB');
  versesAEl.innerHTML = "⏳ جاري تحميل النص الكتابي...";

  try {
    const dataA = await fetchChapter(state.transA, state.book, state.chapter);
    state.versesDataA = dataA.verses || [];
    document.getElementById('headerA').textContent = dataA.translation + ' — ' + dataA.book_name + ' ' + dataA.chapter;
    renderVerses(versesAEl, state.versesDataA, state.transA);

    if (state.isParallel) {
      versesBEl.innerHTML = "⏳ جاري تحميل الترجمة المقارنة...";
      const dataB = await fetchChapter(state.transB, state.book, state.chapter);
      state.versesDataB = dataB.verses || [];
      document.getElementById('headerB').textContent = dataB.translation + ' — ' + dataB.book_name + ' ' + dataB.chapter;
      renderVerses(versesBEl, state.versesDataB, state.transB);
    }
  } catch (err) {
    versesAEl.innerHTML = "⚠️ عذراً، هذا السفر غير متوفر في هذه الترجمة، جرب اختيار ترجمة أخرى.";
  }
}

function getDirection(transCode) {
  const rtlCodes = ['arabic', 'hebrew', 'aleppo', 'wlc', 'syriac', 'farsi'];
  const isRtl = rtlCodes.some(function(c) { return transCode.toLowerCase().includes(c); });
  return isRtl ? 'rtl' : 'ltr';
}

function renderVerses(container, verses, transCode, searchQuery) {
  searchQuery = searchQuery || '';
  const dir = getDirection(transCode);
  container.setAttribute('dir', dir);

  container.innerHTML = verses.map(function(v, idx) {
    let text = v.text;
    if (searchQuery.trim()) {
      const escaped = searchQuery.replace(/[.*+?^${}()|[\]\]/g, '\$&');
      const regex = new RegExp('(' + escaped + ')', 'gi');
      text = text.replace(regex, '<mark>$1</mark>');
    }
    return '<div class="verse-item" data-index="' + idx + '" onclick="selectVerse(' + idx + ')">' +
      '<span class="verse-num">' + v.verse + '</span> ' +
      '<span class="verse-text">' + text + '</span>' +
      '<div class="verse-actions hidden" id="actions-' + transCode + '-' + idx + '">' +
        '<button class="verse-action-btn" onclick="copyVerse(event, ' + idx + ')">📋 نسخ</button>' +
        '<button class="verse-action-btn" onclick="openLexiconForVerse(event, ' + idx + ')">🔤 قاموس عبري/يوناني</button>' +
        '<button class="verse-action-btn" onclick="openPresentationAt(event, ' + idx + ')">🖥️ عرض شريحة</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.selectVerse = function(idx) {
  state.selectedVerseIndex = idx;
  document.querySelectorAll('.verse-item').forEach(function(el) { el.classList.remove('selected'); });
  document.querySelectorAll('.verse-actions').forEach(function(el) { el.classList.add('hidden'); });

  document.querySelectorAll('.verse-item[data-index="' + idx + '"]').forEach(function(el) {
    el.classList.add('selected');
    const act = el.querySelector('.verse-actions');
    if (act) act.classList.remove('hidden');
  });
};

window.copyVerse = function(e, idx) {
  e.stopPropagation();
  const vA = state.versesDataA[idx];
  const bookObj = BOOKS.find(function(b) { return b.id == state.book; });
  let copyText = '"' + vA.text.trim() + '" (' + bookObj.ar + ' ' + state.chapter + ':' + vA.verse + ')';

  if (state.isParallel && state.versesDataB[idx]) {
    copyText += '\n"' + state.versesDataB[idx].text.trim() + '" (' + bookObj.en + ' ' + state.chapter + ':' + vA.verse + ')';
  }
  navigator.clipboard.writeText(copyText);
  alert("✅ تم نسخ الآية بنجاح!");
};

window.openLexiconForVerse = async function(e, idx) {
  e.stopPropagation();
  const sidePanel = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');

  sidePanel.classList.remove('hidden');
  const isOT = state.book <= 39;
  const langName = isOT ? "العبرية (العهد القديم)" : "اليونانية (العهد الجديد)";
  const origTrans = isOT ? "aleppo" : "textusreceptus";

  title.textContent = '🔤 تحليل اللغة الأصلية - ' + langName;
  body.innerHTML = "⏳ جاري جلب النص الأصلي وكلمات القاموس...";

  try {
    let origText = 'غير متوفر';
    try {
      const origData = await fetchChapter(origTrans, state.book, state.chapter);
      if (origData && origData.verses[idx]) origText = origData.verses[idx].text;
    } catch (_) {}

    const arVerse = state.versesDataA[idx];
    const bollsUrl = 'https://bolls.life/get-text/KJV/' + state.book + '/' + state.chapter + '/';
    const bollsRes = await fetch(bollsUrl);
    const bollsData = await bollsRes.json();
    const verseObj = bollsData.find(function(v) { return v.verse === arVerse.verse; });

    body.innerHTML =
      '<div class="lexicon-card"><strong>الترجمة المختارة:</strong><br>' + arVerse.text + '</div>' +
      '<div class="lexicon-card"><strong>النص الأصلي (' + langName + '):</strong><br>' +
        '<div class="lexicon-orig" dir="' + (isOT ? 'rtl' : 'ltr') + '">' + origText + '</div>' +
      '</div>' +
      '<div class="lexicon-card"><strong>🔍 تحليل الكلمات وأرقام سترونغ (Strong\'s):</strong><br>' +
        '<small>اضغط على أي رقم سترونغ لعرض معناه المعجمي:</small>' +
        '<div id="strongWordsContainer" style="margin-top:10px; line-height:2;" dir="ltr">' +
          (verseObj ? verseObj.text : 'غير متوفر لهذه الآية') +
        '</div>' +
      '</div>' +
      '<div id="strongDefinitionBox" class="lexicon-card hidden"></div>';

    const container = document.getElementById('strongWordsContainer');
    container.innerHTML = container.innerHTML.replace(/<S>(\d+)<\/S>/g, function(match, num) {
      const prefix = isOT ? 'H' : 'G';
      return ' <button class="verse-action-btn" onclick="lookupStrong(\'' + prefix + num + '\')">[' + prefix + num + ']</button> ';
    });
  } catch (err) {
    body.innerHTML = "⚠️ تعذر الاتصال بخادم القاموس حالياً.";
  }
};

window.lookupStrong = async function(strongId) {
  const defBox = document.getElementById('strongDefinitionBox');
  defBox.classList.remove('hidden');
  defBox.innerHTML = '⏳ جاري جلب تعريف القاموس لـ <strong>' + strongId + '</strong>...';

  try {
    const res = await fetch('https://bolls.life/dictionary-definition/BDBT/' + strongId + '/');
    const data = await res.json();
    if (data && data.length > 0) {
      const item = data[0];
      defBox.innerHTML =
        '<h4>📖 بطاقة القاموس (' + strongId + ')</h4>' +
        '<div class="lexicon-orig">' + (item.lexeme || '') + '</div>' +
        '<div><strong>النطق:</strong> ' + (item.transliteration || '') + '</div>' +
        '<div style="margin-top:8px;" dir="ltr"><strong>المعنى المعجمي:</strong> ' + (item.definition || '') + '</div>';
    } else {
      defBox.innerHTML = 'لا يوجد تعريف مفصل متاح للرقم ' + strongId + '.';
    }
  } catch (e) {
    defBox.innerHTML = "تعذر تحميل التعريف.";
  }
};

async function openStudyNotes() {
  const sidePanel = document.getElementById('sidePanel');
  const title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent');
  const bookObj = BOOKS.find(function(b) { return b.id == state.book; });

  sidePanel.classList.remove('hidden');
  title.textContent = '📖 الكتاب المقدس الدراسي - ' + bookObj.ar + ' ' + state.chapter;
  body.innerHTML = "⏳ جاري جلب الشروحات والتفاسير المفتوحة...";

  try {
    const res = await fetch('https://bible.helloao.org/api/c/matthew-henry/' + bookObj.code + '/' + state.chapter + '.json');
    if (res.ok) {
      const data = await res.json();
      const contentArr = (data.chapter && data.chapter.content) ? data.chapter.content : [];
      const notesHtml = contentArr.map(function(item) {
        if (item.type === 'verse') {
          const textContent = item.content.map(function(c) { return typeof c === 'string' ? c : (c.text || ''); }).join(' ');
          return '<div class="lexicon-card" dir="ltr"><strong>Verse ' + item.number + ':</strong> ' + textContent + '</div>';
        }
        return '';
      }).join('');
      body.innerHTML = notesHtml || "لا توجد ملاحظات دراسية مفصلة لهذا الإصحاح.";
    } else {
      throw new Error();
    }
  } catch (e) {
    body.innerHTML =
      '<div class="lexicon-card">' +
      '<h4>معلومات السفر (' + bookObj.ar + ' - ' + bookObj.en + ')</h4>' +
      '<p>• عدد إصحاحات السفر: ' + bookObj.chapters + ' إصحاحاً.</p>' +
      '<p>• القسم: ' + (state.book <= 39 ? 'العهد القديم' : 'العهد الجديد') + '.</p>' +
      '<p>• اضغط على أي آية في القارئ ثم اختر <strong>"قاموس عبري/يوناني"</strong> لتحليل الكلمات الأصلية.</p>' +
      '</div>';
  }
}

function openBiblicalMap() {
  const modal = document.getElementById('mapModal');
  const listEl = document.getElementById('mapLocationsList');
  modal.classList.remove('hidden');

  if (!state.mapInstance) {
    state.mapInstance = L.map('mapContainer').setView([31.7767, 35.2345], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(state.mapInstance);
  }

  setTimeout(function() { state.mapInstance.invalidateSize(); }, 200);

  state.mapInstance.eachLayer(function(layer) {
    if (layer instanceof L.Marker) state.mapInstance.removeLayer(layer);
  });

  const chapterText = state.versesDataA.map(function(v) { return v.text; }).join(' ') + ' ' +
                      state.versesDataB.map(function(v) { return v.text; }).join(' ');

  const matchedLocations = BIBLICAL_LOCATIONS.filter(function(loc) {
    return loc.keywords.some(function(kw) { return chapterText.includes(kw); });
  });

  const locationsToShow = matchedLocations.length > 0 ? matchedLocations : BIBLICAL_LOCATIONS.slice(0, 6);

  listEl.innerHTML = matchedLocations.length > 0
    ? '<strong>المواقع المذكورة في الإصحاح:</strong> '
    : '<strong>أبرز مواقع الأراضي المقدسة:</strong> ';

  locationsToShow.forEach(function(loc) {
    const marker = L.marker([loc.lat, loc.lng]).addTo(state.mapInstance)
      .bindPopup('<b>' + loc.nameAr + '</b><br>' + loc.nameEn);

    const badge = document.createElement('span');
    badge.className = 'loc-badge';
    badge.textContent = loc.nameAr;
    badge.onclick = function() {
      state.mapInstance.setView([loc.lat, loc.lng], 10);
      marker.openPopup();
    };
    listEl.appendChild(badge);
  });

  if (locationsToShow.length > 0) {
    state.mapInstance.setView([locationsToShow[0].lat, locationsToShow[0].lng], 8);
  }
}

window.openPresentationAt = function(e, idx) {
  if (e) e.stopPropagation();
  state.selectedVerseIndex = idx || 0;
  const overlay = document.getElementById('presentationOverlay');
  overlay.classList.remove('hidden');

  if (overlay.requestFullscreen) {
    overlay.requestFullscreen().catch(function() {});
  }
  renderPresentationSlide();
};

function renderPresentationSlide() {
  const idx = state.selectedVerseIndex;
  const vA = state.versesDataA[idx];
  if (!vA) return;

  const bookObj = BOOKS.find(function(b) { return b.id == state.book; });
  const slideBox = document.getElementById('presSlideContent');
  const counter = document.getElementById('presSlideCounter');

  counter.textContent = 'شريحة ' + (idx + 1) + ' من ' + state.versesDataA.length;
  slideBox.style.fontSize = state.presFontSize + 'px';

  if (state.isParallel && state.versesDataB[idx]) {
    const vB = state.versesDataB[idx];
    slideBox.innerHTML =
      '<div class="pres-parallel-grid">' +
        '<div dir="' + getDirection(state.transA) + '">' + vA.text + '</div>' +
        '<div dir="' + getDirection(state.transB) + '">' + vB.text + '</div>' +
      '</div>' +
      '<div class="pres-ref">' + bookObj.ar + ' ' + state.chapter + ':' + vA.verse + ' | ' + bookObj.en + ' ' + state.chapter + ':' + vA.verse + '</div>';
  } else {
    slideBox.innerHTML =
      '<div dir="' + getDirection(state.transA) + '">' + vA.text + '</div>' +
      '<div class="pres-ref">' + bookObj.ar + ' ' + state.chapter + ':' + vA.verse + '</div>';
  }
}

function exitPresentation() {
  document.getElementById('presentationOverlay').classList.add('hidden');
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(function() {});
  }
}

function bindEvents() {
  document.getElementById('translationA').addEventListener('change', function(e) {
    state.transA = e.target.value;
    loadChapterData();
  });

  document.getElementById('translationB').addEventListener('change', function(e) {
    state.transB = e.target.value;
    loadChapterData();
  });

  document.getElementById('bookSelect').addEventListener('change', function(e) {
    state.book = parseInt(e.target.value);
    state.chapter = 1;
    populateChapters();
    loadChapterData();
  });

  document.getElementById('chapterSelect').addEventListener('change', function(e) {
    state.chapter = parseInt(e.target.value);
    loadChapterData();
  });

  document.getElementById('toggleCompareBtn').addEventListener('click', function(e) {
    state.isParallel = !state.isParallel;
    e.target.classList.toggle('active', state.isParallel);
    document.getElementById('translationB').classList.toggle('hidden', !state.isParallel);
    document.getElementById('columnB').classList.toggle('hidden', !state.isParallel);
    const grid = document.getElementById('readerContainer');
    grid.className = state.isParallel ? 'reader-grid parallel-mode' : 'reader-grid single-mode';
    loadChapterData();
  });

  document.getElementById('toggleStudyBtn').addEventListener('click', openStudyNotes);
  document.getElementById('closeSidePanelBtn').addEventListener('click', function() {
    document.getElementById('sidePanel').classList.add('hidden');
  });

  document.getElementById('openMapBtn').addEventListener('click', openBiblicalMap);
  document.getElementById('closeMapBtn').addEventListener('click', function() {
    document.getElementById('mapModal').classList.add('hidden');
  });

  document.getElementById('searchInput').addEventListener('input', function(e) {
    const q = e.target.value;
    renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, q);
    if (state.isParallel) {
      renderVerses(document.getElementById('versesB'), state.versesDataB, state.transB, q);
    }
  });

  document.getElementById('fontIncreaseBtn').addEventListener('click', function() {
    state.fontSize = Math.min(34, state.fontSize + 2);
    document.documentElement.style.setProperty('--reader-font-size', state.fontSize + 'px');
  });

  document.getElementById('fontDecreaseBtn').addEventListener('click', function() {
    state.fontSize = Math.max(14, state.fontSize - 2);
    document.documentElement.style.setProperty('--reader-font-size', state.fontSize + 'px');
  });

  document.getElementById('themeToggleBtn').addEventListener('click', function(e) {
    document.body.classList.toggle('dark-theme');
    e.target.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
  });

  document.getElementById('presentationBtn').addEventListener('click', function() {
    openPresentationAt(null, state.selectedVerseIndex);
  });
  document.getElementById('exitPresentationBtn').addEventListener('click', exitPresentation);

  document.getElementById('presNextBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex < state.versesDataA.length - 1) {
      state.selectedVerseIndex++;
      renderPresentationSlide();
    }
  });

  document.getElementById('presPrevBtn').addEventListener('click', function() {
    if (state.selectedVerseIndex > 0) {
      state.selectedVerseIndex--;
      renderPresentationSlide();
    }
  });

  document.getElementById('presBgColor').addEventListener('input', function(e) {
    document.getElementById('presentationOverlay').style.backgroundColor = e.target.value;
  });

  document.getElementById('presTextColor').addEventListener('input', function(e) {
    document.getElementById('presentationOverlay').style.color = e.target.value;
  });

  document.getElementById('presFontUp').addEventListener('click', function() {
    state.presFontSize = Math.min(72, state.presFontSize + 4);
    renderPresentationSlide();
  });

  document.getElementById('presFontDown').addEventListener('click', function() {
    state.presFontSize = Math.max(22, state.presFontSize - 4);
    renderPresentationSlide();
  });

  document.addEventListener('keydown', function(e) {
    const overlay = document.getElementById('presentationOverlay');
    if (overlay.classList.contains('hidden')) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
      e.preventDefault();
      document.getElementById('presNextBtn').click();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      document.getElementById('presPrevBtn').click();
    } else if (e.key === 'Escape') {
      exitPresentation();
    }
  });
}
