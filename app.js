const EMBEDDED_AR_COMMENTARY = {
  "GEN:1": "تفسير إنجيلي عربي (مشكاة): إصحاح التكوين 1 يرسّخ العقيدة الكتابية في الخلق من العدم بكلمة الله، ويُقرأ جنباً إلى جنب مع النص العبري (WLC) والسبعينية (LXX).",
  "GEN:1:1": "في البدء خلق الله السماوات والأرض: يعلن العدد الأول سيادة الله الخالق الأزلي وقدرته المطلقة على إخراج الكون من العدم.",
  "JHN:1": "تفسير إنجيلي عربي (مشكاة): يفتتح يوحنا إنجيله بربط «الكلمة» (Λόγος) بالبدء الأزلي والخلق والتجسد.",
  "JHN:1:1": "في البدء كان الكلمة والكلمة كان عند الله وكان الكلمة الله: إعلان واضح لأزلية الكلمة وألوهيته وشركته الأزلية مع الآب."
};

async function loadArabicCustomCommentary(bookObj, chapterNum, verseNum) {
  let data = state.commentaryCache;
  if (!data) {
    let loaded = null;
    const pathCandidates = ['./commentaries/ar.json', resolveLocalUrl('./commentaries/ar.json')];
    for (const p of pathCandidates) {
      try {
        const res = await fetch(p, { cache: 'no-store' });
        if (res.ok) {
          loaded = JSON.parse((await res.text()).replace(/^\uFEFF/, ''));
          break;
        }
      } catch (_) {}
    }
    state.commentaryCache = (loaded && typeof loaded === 'object') ? loaded : EMBEDDED_AR_COMMENTARY;
    data = state.commentaryCache;
  }

  const keys = [
    bookObj.code + ':' + chapterNum + ':' + verseNum,
    bookObj.id + ':' + chapterNum + ':' + verseNum,
    bookObj.code + ':' + chapterNum,
    bookObj.id + ':' + chapterNum,
    bookObj.code,
    String(bookObj.id)
  ];

  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(data, k) && data[k]) {
      if (typeof data[k] === 'string') return { key: k, text: data[k] };
      if (typeof data[k] === 'object') {
        const vEntry = data[k][String(verseNum)] || data[k][String(chapterNum)];
        if (typeof vEntry === 'string') return { key: k, text: vEntry };
        if (vEntry && typeof vEntry.text === 'string') return { key: k, text: vEntry.text };
      }
    }
  }
  return null;
}

async function translateTextToAr(text) {
  try {
    const tr = await fetchJsonSafe('https://translated.net' + encodeURIComponent(String(text || '').slice(0, 360)) + '&langpair=en|ar');
    return (tr.responseData && tr.responseData.translatedText) ? tr.responseData.translatedText : '';
  } catch (_) { return ''; }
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
      body.innerHTML = found
        ? ('<div class="info-card"><strong>تفسير عربي إنجيلي (<code>' + escapeHtml(found.key) + '</code>):</strong><p style="margin-top:6px;">' + escapeHtml(found.text) + '</p></div>')
        : ('<div class="info-card">لا يوجد تفسير مسجل للآية ' + vNum + ' من ' + escapeHtml(bookObj.ar) + ' ' + state.chapter + '.</div>');
    } catch (err) {
      body.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + '</div>';
    }
    return;
  }

  if (srcId === 'ar_open_index') {
    body.innerHTML = '<div class="info-card"><strong>فهرس التفاسير العربية المفتوحة:</strong><br>' +
      '• <a href="https://archive.org" target="_blank" rel="noopener">Internet Archive</a><br>' +
      '• <a href="https://github.com" target="_blank" rel="noopener">GitHub</a></div>';
    return;
  }

  if (srcId === 'ar_svd_notes') {
    const cards = state.versesDataA.slice(0, 12).map(function(v) {
      return '<div class="info-card"><strong>آية ' + v.verse + ':</strong> ' + escapeHtml(v.text) + '</div>';
    }).join('');
    body.innerHTML = '<div class="info-card"><strong>سياق إصحاح ' + bookObj.ar + ' ' + state.chapter + '</strong></div>' + cards;
    return;
  }

  if (srcId === 'calvin-archive') {
    const q = encodeURIComponent('John Calvin commentary ' + bookObj.en);
    body.innerHTML = '<div class="info-card" dir="ltr"><strong>John Calvin Commentaries</strong><br>' +
      '<a href="https://ccel.org' + q + '" target="_blank" rel="noopener">Open in CCEL</a> • ' +
      '<a href="https://archive.org' + encodeURIComponent(bookObj.en + ' ' + state.chapter) + '" target="_blank" rel="noopener">Archive</a></div>';
    return;
  }

  try {
    const data = await fetchJsonSafe('https://helloao.org' + srcId + '/' + bookObj.code + '/' + state.chapter + '.json');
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
