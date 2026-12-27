// 1) تحديث تعريفات الترجمات لتمييز GR باللون الأزرق والأبيض
// في TRANSLATIONS: غيّر short الخاص بـ el_greek إلى 'GR' و badgeClass: 'lang-gr'
// وأضف badgeClass لكل لغة ('lang-ar', 'lang-he', 'lang-gr', 'lang-en')

state.showDiacritics = true;
state.commentaryLang = 'ar';
state.commentarySource = 'ar_svd_notes';
state.strongChapterCache = {};

const COMMENTARY_SOURCES = [
  { id: 'ar_svd_notes', lang: 'ar', label: 'شروحات عربية مدمجة (فان دايك / سياق)' },
  { id: 'ar_custom_json', lang: 'ar', label: 'مكتبة عربية خارجية (commentaries/ar.json)' },
  { id: 'matthew-henry', lang: 'en', label: 'Matthew Henry Commentary (EN)' },
  { id: 'jfb', lang: 'en', label: 'Jamieson-Fausset-Brown (EN)' }
];

function stripArabicDiacritics(str) {
  return String(str || '').replace(/[\u064B-\u065F\u0670]/g, '');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

function applyLangChip(el, transObj) {
  el.textContent = transObj.short;
  el.className = 'lang-chip ' + (transObj.badgeClass || 'lang-en');
}

// في renderVerses:
// استخدم textToShow = (meta.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(v.text) : v.text;
// وطابق البحث في العربية بعد تجريد التشكيل من النص والبحث معاً ليظل البحث دقيقاً.

// في openStudyNotes():
// أظهر #commentaryToolbar واملأ #commentarySourceSelect حسب state.commentaryLang.
// عند اختيار مصدر إنجليزي اجلب من HelloAO (/api/c/{source}/{code}/{chapter}.json) مع زر "ترجمة إلى العربية" للفقرة.
// عند اختيار مصدر عربي جرّب تحميل ./commentaries/{bookCode}_{chapter}.json أو ./commentaries/ar.json ثم اعرض ملخصاً سياقياً واضحاً للآيات مع إمكانية التحويل الفوري للإنجليزية.
