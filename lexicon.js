const LEXICON_DICT = {
  'בְּרֵאשִׁית': { translit: 'بِـرِيشِيت (Bərēʾšîṯ)', gloss: 'في البدء / في البداية' },
  'בראשית': { translit: 'بِـرِيشِيت (Bərēʾšîṯ)', gloss: 'في البدء' },
  'בָּרָא': { translit: 'بَـارَا (Bārāʾ)', gloss: 'خلق (من العدم)' },
  'ברא': { translit: 'بَـارَا (Bārāʾ)', gloss: 'خلق' },
  'אֱלֹהִים': { translit: 'إِلُوهِيم (ʾĚlōhîm)', gloss: 'الله القدير' },
  'אלהים': { translit: 'إِلُوهِيم (ʾĚlōhîm)', gloss: 'الله' },
  'הַשָּׁמַיִם': { translit: 'هَـشَّامَايِمْ (Haššāmayim)', gloss: 'السماوات' },
  'הָאָרֶץ': { translit: 'هَـآرِتْس (Hāʾāreṣ)', gloss: 'الأرض' },
  'אוֹר': { translit: 'أُور (ʾÔr)', gloss: 'نور' }, 'חֹשֶׁךְ': { translit: 'حُوشِخ (Ḥōšeḵ)', gloss: 'ظلمة' },
  'מַיִם': { translit: 'مَايِمْ (Mayim)', gloss: 'مياه' }, 'רוּחַ': { translit: 'رُوح (Rûaḥ)', gloss: 'روح / نسمة' },
  'ἐν': { translit: 'إن (En)', gloss: 'في / داخل' }, 'ἀρχῇ': { translit: 'أرخيه (Archē)', gloss: 'البدء / الأصل' },
  'ἦν': { translit: 'إين (Ēn)', gloss: 'كان (ماضٍ مستمر)' }, 'ὁ': { translit: 'هو (Ho)', gloss: 'الـ (أداة تعريف)' },
  'λόγος': { translit: 'لوغوس (Lógos)', gloss: 'الكلمة / العقل الإلهي' }, 'καὶ': { translit: 'كي (Kaí)', gloss: 'وـ' },
  'πρὸς': { translit: 'بروس (Prós)', gloss: 'عند / نحو / لدى' }, 'τὸν': { translit: 'تون (Tón)', gloss: 'الـ (مفعول به)' },
  'θεόν': { translit: 'ثِـئُون (Theón)', gloss: 'الله' }, 'θεὸς': { translit: 'ثِـئُوس (Theós)', gloss: 'الله' },
  'πάντα': { translit: 'بانـتا (Pánta)', gloss: 'كل شيء / الجميع' }, 'δι’': { translit: 'ديـأ (Di’)', gloss: 'بواسطة / عن طريق' },
  'αὐτοῦ': { translit: 'أفـتُو (Autoû)', gloss: 'به / منه' }, 'ἐγένετο': { translit: 'إيـغِـينِـتُو (Egéneto)', gloss: 'صار / وُجد / حدث' },
  'ζωὴ': { translit: 'زُوئِي (Zoē)', gloss: 'الحياة' }, 'φῶς': { translit: 'فُـوس (Phôs)', gloss: 'النور' },
  'ἀνθρώπων': { translit: 'أنـثـرُوبُون (Anthrṓpōn)', gloss: 'الناس / البشر' }
};
const HEBREW_PHONETIC_MAP = {
  'א': 'أ', 'בּ': 'ب', 'ב': 'ف/ب', 'גּ': 'ج', 'ג': 'غ', 'דּ': 'د', 'ד': 'ذ', 'ה': 'هـ', 'ו': 'و', 'ז': 'ز',
  'ח': 'ح', 'ט': 'ط', 'י': 'ي', 'כּ': 'ك', 'ךּ': 'ك', 'כ': 'خ', 'ך': 'خ', 'ל': 'ل', 'מ': 'م', 'ם': 'م',
  'נ': 'ن', 'ן': 'ن', 'ס': 'س', 'ע': 'ع', 'פּ': 'ب', 'ףּ': 'ب', 'פ': 'ف', 'ף': 'ف', 'צ': 'ص', 'ץ': 'ص',
  'ק': 'ق', 'ר': 'ر', 'שׁ': 'ش', 'שׂ': 'س', 'ש': 'ش', 'תּ': 'ت', 'ת': 'ت/ث'
};
const GREEK_PHONETIC_MAP = {
  'α': 'أ', 'ά': 'أ', 'ὰ': 'أ', 'ᾶ': 'أ', 'β': 'ف/ب', 'γ': 'غ', 'δ': 'ذ', 'ε': 'إ', 'έ': 'إ', 'ὲ': 'إ',
  'ζ': 'ز', 'η': 'إي', 'ή': 'إي', 'ὴ': 'إي', 'ῆ': 'إي', 'θ': 'ث', 'ι': 'ي', 'ί': 'ي', 'ὶ': 'ي', 'ῖ': 'ي',
  'ϊ': 'ي', 'ΐ': 'ي', 'κ': 'ك', 'λ': 'ل', 'μ': 'م', 'ν': 'ن', 'ξ': 'كس', 'ο': 'أو', 'ό': 'أو', 'ὸ': 'أو',
  'π': 'ب', 'ρ': 'ر', 'ῥ': 'ر', 'σ': 'س', 'ς': 'س', 'τ': 'ت', 'υ': 'ي/أو', 'ύ': 'ي/أو', 'ὺ': 'ي/أو', 'ῦ': 'ي/أو',
  'ϋ': 'ي', 'φ': 'ف', 'χ': 'خ', 'ψ': 'بس', 'ω': 'أو', 'ώ': 'أو', 'ὼ': 'أو', 'ῶ': 'أو'
};
function buildPhoneticPronunciation(cleanWord, isOT) {
  if (LEXICON_DICT[cleanWord] && LEXICON_DICT[cleanWord].translit) return LEXICON_DICT[cleanWord].translit;
  if (isOT) {
    const stripped = cleanWord.replace(/[֑-ׇ]/g, '');
    if (LEXICON_DICT[stripped] && LEXICON_DICT[stripped].translit) return LEXICON_DICT[stripped].translit;
    let out = '';
    for (let i = 0; i < cleanWord.length; i++) {
      const ch = cleanWord[i], next = cleanWord[i + 1] || '';
      if (/[֑-ׇ]/.test(ch)) continue;
      if (next === 'ּ' && HEBREW_PHONETIC_MAP[ch + 'ּ']) { out += HEBREW_PHONETIC_MAP[ch + 'ּ']; i++; }
      else if (HEBREW_PHONETIC_MAP[ch]) out += HEBREW_PHONETIC_MAP[ch];
    }
    return out ? ('نطق عبري: ' + out) : 'نطق عبري';
  }
  const lower = cleanWord.toLowerCase();
  if (LEXICON_DICT[lower] && LEXICON_DICT[lower].translit) return LEXICON_DICT[lower].translit;
  let out = '';
  for (let i = 0; i < lower.length; i++) { if (GREEK_PHONETIC_MAP[lower[i]]) out += GREEK_PHONETIC_MAP[lower[i]]; }
  return out ? ('نطق يوناني: ' + out) : 'نطق يوناني';
}
function buildArabicGloss(cleanWord, isOT) {
  if (LEXICON_DICT[cleanWord] && LEXICON_DICT[cleanWord].gloss) return LEXICON_DICT[cleanWord].gloss;
  const stripped = cleanWord.replace(/[֑-ׇ]/g, '').toLowerCase();
  if (LEXICON_DICT[stripped] && LEXICON_DICT[stripped].gloss) return LEXICON_DICT[stripped].gloss;
  return isOT ? 'مفردة عبرية (OT)' : 'مفردة يونانية (NT)';
}
async function openLexiconPanel(idx) {
  const drawer = document.getElementById('sidePanel'), title = document.getElementById('sidePanelTitle');
  const body = document.getElementById('sidePanelContent'), toolbar = document.getElementById('commentaryToolbar');
  const bookObj = getBook(state.book), verseObj = state.versesDataA[idx] || state.versesDataA[0];
  const vNum = verseObj ? verseObj.verse : (idx + 1), isOT = state.book <= 39;
  const origTransId = isOT ? 'he_wlc' : 'el_lxx_nt', origLang = isOT ? 'he' : 'el';
  toolbar.classList.add('hidden'); drawer.classList.remove('hidden');
  title.textContent = '🔤 القاموس والأصول — ' + bookObj.ar + ' ' + state.chapter + ':' + vNum;
  body.innerHTML = '<div class="info-card">⏳ جاري جلب النص الأصلي...</div>';
  try {
    const origVerses = await fetchChapterVerses(origTransId, state.book, state.chapter);
    const matched = origVerses.find(function(x) { return Number(x.verse) === Number(vNum); }) || origVerses[idx];
    if (!matched) { body.innerHTML = '<div class="info-card">لم يتم العثور على الآية في النص الأصلي.</div>'; return; }
    const tokensHtml = matched.text.split(/\s+/).filter(Boolean).map(function(w) {
      const clean = w.replace(/[.,;:··׃،؟!?«»"()]/g, '');
      return '<div class="token-card"><span class="token-orig" lang="' + origLang + '">' + escapeHtml(clean) + '</span>' +
        '<span class="token-gloss" dir="rtl">' + escapeHtml(buildArabicGloss(clean, isOT)) + '</span>' +
        '<span class="token-translit" data-lang="' + origLang + '">' + escapeHtml(buildPhoneticPronunciation(clean, isOT)) + '</span>' +
        '<span class="token-code">' + (isOT ? 'OT • HE' : 'NT • GR') + '</span></div>';
    }).join('');
    body.innerHTML = '<div class="info-card" dir="' + (isOT ? 'rtl' : 'ltr') + '"><strong>' +
      (isOT ? 'النص العبري (WLC):' : 'النص اليوناني (NT):') + '</strong><br>' +
      '<span lang="' + origLang + '" style="font-size:21px;">' + escapeHtml(matched.text) + '</span></div>' +
      '<div class="token-grid">' + tokensHtml + '</div>';
  } catch (err) { body.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + '</div>'; }
  if (window.innerWidth <= 1080) drawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
