let audienceWin = null, presChannel = null;
try { if (typeof BroadcastChannel !== 'undefined') presChannel = new BroadcastChannel('east_agape_presentation_v1'); } catch (_) {}
function isValidHexColor(c) { return /^#[0-9a-fA-F]{6}$/.test(String(c || '')); }
function buildSlidePayload() {
  const total = state.versesDataA.length, idx = Math.max(0, Math.min(total - 1, state.selectedVerseIndex));
  const vA = state.versesDataA[idx], vB = state.isParallel ? state.versesDataB[idx] : null;
  const bookObj = getBook(state.book), tA = getTrans(state.transA), tB = state.isParallel ? getTrans(state.transB) : null;
  const textA = vA ? ((tA.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(vA.text) : vA.text) : '';
  const textB = (state.isParallel && vB && tB) ? ((tB.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(vB.text) : vB.text) : '';
  let arabicRow = null, comparedRow = null;
  if (state.isParallel && vB && tB) {
    if (tA.lang === 'ar') { arabicRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name }; comparedRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name }; }
    else if (tB.lang === 'ar') { arabicRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name }; comparedRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name }; }
    else { arabicRow = { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name }; comparedRow = { text: textB, dir: tB.dir, lang: tB.lang, label: tB.name }; }
  }
  return {
    idx: idx, total: total, refText: bookObj.ar + ' (' + bookObj.en + ') ' + state.chapter + ':' + (vA ? vA.verse : (idx + 1)),
    fontSize: Number(state.presFontSize) || 42,
    bgColor: isValidHexColor(state.presBgColor) ? state.presBgColor : '#0b1324',
    textColor: isValidHexColor(state.presTextColor) ? state.presTextColor : '#f8fafc',
    isParallel: Boolean(arabicRow && comparedRow),
    singleRow: { text: textA, dir: tA.dir, lang: tA.lang, label: tA.name }, arabicRow: arabicRow, comparedRow: comparedRow
  };
}
function buildAudienceHtml(p) {
  const inner = p.isParallel
    ? ('<div class="slide-stack"><div class="row-ar" dir="' + escapeHtml(p.arabicRow.dir) + '" lang="' + escapeHtml(p.arabicRow.lang) + '"><span class="row-label">' + escapeHtml(p.arabicRow.label) + '</span><div>' + escapeHtml(p.arabicRow.text) + '</div></div>' +
       '<div class="row-cmp" dir="' + escapeHtml(p.comparedRow.dir) + '" lang="' + escapeHtml(p.comparedRow.lang) + '"><span class="row-label">' + escapeHtml(p.comparedRow.label) + '</span><div>' + escapeHtml(p.comparedRow.text) + '</div></div></div>')
    : ('<div dir="' + escapeHtml(p.singleRow.dir) + '" lang="' + escapeHtml(p.singleRow.lang) + '">' + escapeHtml(p.singleRow.text) + '</div>');
  return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>عرض الجمهور</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@600;700;800&family=Merriweather:wght@400;700&family=Noto+Sans+Hebrew:wght@400;700&family=Noto+Serif+Greek:wght@400;700&display=swap" rel="stylesheet">' +
    '<style>*{box-sizing:border-box;margin:0;padding:0}body{min-height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:36px 5%;background:' + escapeHtml(p.bgColor) + ';color:' + escapeHtml(p.textColor) + ';font-family:\'Cairo\',sans-serif;text-align:center}.stage{width:100%;max-width:1200px;font-size:' + Number(p.fontSize) + 'px;line-height:1.7}.slide-stack{display:flex;flex-direction:column;gap:24px}.row-ar{padding-bottom:20px;border-bottom:1px solid rgba(255,255,255,.2);font-family:\'Amiri\',serif;font-weight:700}.row-label{display:block;font-family:\'Cairo\',sans-serif;font-size:14px;color:#93c5fd;margin-bottom:6px;text-align:start}[lang="he"]{font-family:\'Noto Sans Hebrew\',serif}[lang="el"]{font-family:\'Noto Serif Greek\',serif}[lang="en"]{font-family:\'Merriweather\',serif}.ref{margin-top:26px;font-size:0.48em;color:#60a5fa;font-weight:800}</style>' +
    '</head><body><main class="stage" id="stage">' + inner + '<div class="ref">' + escapeHtml(p.refText) + '</div></main>' +
    '<script>function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}window.addEventListener("message",function(e){if(!e.data)return;if(e.data.type==="SLIDE_CLOSE")window.close();if(e.data.type==="SLIDE_UPDATE"){const q=e.data.payload;if(/^#[0-9a-fA-F]{6}$/.test(q.bgColor))document.body.style.background=q.bgColor;if(/^#[0-9a-fA-F]{6}$/.test(q.textColor))document.body.style.color=q.textColor;const st=document.getElementById("stage");st.style.fontSize=(Number(q.fontSize)||42)+"px";const refHtml=\x27<div class="ref">\x27+esc(q.refText)+\x27</div>\x27;st.innerHTML=q.isParallel?(\x27<div class="slide-stack"><div class="row-ar" dir="\x27+esc(q.arabicRow.dir)+\x27" lang="\x27+esc(q.arabicRow.lang)+\x27"><span class="row-label">\x27+esc(q.arabicRow.label)+\x27</span><div>\x27+esc(q.arabicRow.text)+\x27</div></div><div class="row-cmp" dir="\x27+esc(q.comparedRow.dir)+\x27" lang="\x27+esc(q.comparedRow.lang)+\x27"><span class="row-label">\x27+esc(q.comparedRow.label)+\x27</span><div>\x27+esc(q.comparedRow.text)+\x27</div></div></div>\x27):(\x27<div dir="\x27+esc(q.singleRow.dir)+\x27" lang="\x27+esc(q.singleRow.lang)+\x27">\x27+esc(q.singleRow.text)+\x27</div>\x27);st.insertAdjacentHTML("beforeend",refHtml);}});</script></body></html>';
}
function syncAudienceWindow(p) {
  if (presChannel) { try { presChannel.postMessage({ type: 'SLIDE_UPDATE', payload: p }); } catch (_) {} }
  if (audienceWin && !audienceWin.closed) { try { audienceWin.postMessage({ type: 'SLIDE_UPDATE', payload: p }, '*'); } catch (_) {} }
}
async function openDualScreenAudience() {
  const p = buildSlidePayload(), html = buildAudienceHtml(p);
  let features = 'popup=yes,width=1280,height=720,left=100,top=100', dualDetected = false;
  if (typeof window.getScreenDetails === 'function') {
    try {
      const details = await window.getScreenDetails(), screens = details.screens || [];
      const ext = screens.find(function(s) { return s !== details.currentScreen && (s.isExtended || screens.length > 1); });
      if (ext) { dualDetected = true; features = 'popup=yes,left=' + ext.availLeft + ',top=' + ext.availTop + ',width=' + ext.availWidth + ',height=' + ext.availHeight; }
    } catch (_) {}
  }
  try {
    if (audienceWin && !audienceWin.closed) audienceWin.close();
    audienceWin = window.open('', 'EastAgapeAudienceDisplay', features);
    if (audienceWin) {
      audienceWin.document.open(); audienceWin.document.write(html); audienceWin.document.close();
      document.getElementById('presDisplayModeBadge').textContent = dualDetected ? '📺 شاشة خارجية مفعّلة' : '🪟 نافذة جمهور منفصلة';
      showToast(dualDetected ? 'تم فتح عرض الجمهور على الشاشة الثانية' : 'تم فتح نافذة العرض المنفصلة');
    } else { showToast('يرجى السماح بالنوافذ المنبثقة لفتح شاشة الجمهور'); }
  } catch (_) { showToast('تعذر فتح نافذة الشاشة الثانية'); }
}
async function requestOverlayFullscreen() {
  const overlay = document.getElementById('presentationOverlay');
  if (!document.fullscreenElement && overlay && typeof overlay.requestFullscreen === 'function') {
    try { await overlay.requestFullscreen(); } catch (_) {}
  }
}
async function exitPresentation() {
  document.getElementById('presentationOverlay').classList.add('hidden');
  if (document.fullscreenElement && typeof document.exitFullscreen === 'function') { try { await document.exitFullscreen(); } catch (_) {} }
  if (presChannel) { try { presChannel.postMessage({ type: 'SLIDE_CLOSE' }); } catch (_) {} }
  if (audienceWin && !audienceWin.closed) { try { audienceWin.postMessage({ type: 'SLIDE_CLOSE' }, '*'); } catch (_) {} }
}
async function openPresentation(startIndex) {
  if (!state.versesDataA.length) { showToast('لا توجد آيات محمّلة للعرض.'); return; }
  if (typeof startIndex === 'number') state.selectedVerseIndex = startIndex;
  document.getElementById('presentationOverlay').classList.remove('hidden');
  renderPresentationSlide();
  await requestOverlayFullscreen();
}
function renderPresentationSlide() {
  const p = buildSlidePayload();
  if (!p.total) return;
  state.selectedVerseIndex = p.idx;
  const overlay = document.getElementById('presentationOverlay'), slideEl = document.getElementById('presSlideContent');
  overlay.style.background = p.bgColor; overlay.style.color = p.textColor; slideEl.style.fontSize = p.fontSize + 'px';
  document.getElementById('presSlideCounter').textContent = (p.idx + 1) + ' / ' + p.total;
  slideEl.innerHTML = p.isParallel
    ? ('<div class="pres-compare-stack"><div class="pres-row-arabic" dir="' + escapeHtml(p.arabicRow.dir) + '" lang="' + escapeHtml(p.arabicRow.lang) + '"><span class="pres-row-label">' + escapeHtml(p.arabicRow.label) + '</span><div>' + escapeHtml(p.arabicRow.text) + '</div></div>' +
       '<div class="pres-row-compared" dir="' + escapeHtml(p.comparedRow.dir) + '" lang="' + escapeHtml(p.comparedRow.lang) + '"><span class="pres-row-label">' + escapeHtml(p.comparedRow.label) + '</span><div>' + escapeHtml(p.comparedRow.text) + '</div></div></div><div class="pres-ref">' + escapeHtml(p.refText) + '</div>')
    : ('<div dir="' + escapeHtml(p.singleRow.dir) + '" lang="' + escapeHtml(p.singleRow.lang) + '">' + escapeHtml(p.singleRow.text) + '</div><div class="pres-ref">' + escapeHtml(p.refText) + '</div>');
  syncAudienceWindow(p);
}
