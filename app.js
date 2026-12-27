document.addEventListener('DOMContentLoaded', async function() {
  populateBooks(); populateChapters(); populateTranslations(); populateCommentarySources(); updateProxyBadge(); bindEvents(); await loadChapterData();
});
function showToast(msg) {
  const el = document.getElementById('toast'); if (!el) return; el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(showToast._t); showToast._t = setTimeout(function() { el.classList.add('hidden'); }, 2600);
}
function applyLangChip(el, t) { el.textContent = t.short; el.className = 'lang-chip ' + (t.badgeClass || 'lang-en'); }
function updateProxyBadge() { document.getElementById('proxyBadge').textContent = state.customProxy ? '⚙️ وسيط مخصص مفعل' : '🌐 مباشر + وسيط تلقائي'; }
function populateBooks() {
  const s = document.getElementById('bookSelect');
  s.innerHTML = BOOKS.map(function(b) { return '<option value="' + b.id + '">' + b.ar + ' — ' + b.en + '</option>'; }).join(''); s.value = state.book;
}
function populateChapters() {
  const b = getBook(state.book), s = document.getElementById('chapterSelect');
  let h = ''; for (let i = 1; i <= b.chapters; i++) h += '<option value="' + i + '">إصحاح ' + i + '</option>'; s.innerHTML = h; s.value = state.chapter;
}
function populateTranslations() {
  const opts = TRANSLATIONS.map(function(t) { return '<option value="' + t.id + '">' + t.short + ' • ' + t.name + '</option>'; }).join('');
  const a = document.getElementById('translationA'), b = document.getElementById('translationB');
  a.innerHTML = opts; b.innerHTML = opts; a.value = state.transA; b.value = state.transB;
}
function populateCommentarySources() {
  const sel = document.getElementById('commentarySourceSelect'), list = COMMENTARY_SOURCES.filter(function(s) { return s.lang === state.commentaryLang; });
  sel.innerHTML = list.map(function(s) { return '<option value="' + s.id + '">' + escapeHtml(s.label) + '</option>'; }).join('');
  state.commentarySource = list[0] ? list[0].id : 'matthew-henry'; sel.value = state.commentarySource;
}
async function getThiagoBible(transObj) {
  if (state.bibleCache[transObj.id]) return state.bibleCache[transObj.id];
  const urls = ['https://raw.githubusercontent.com/thiagobodruk/bible/master/json/' + transObj.thiagoFile, 'https://cdn.jsdelivr.net/gh/thiagobodruk/bible@master/json/' + transObj.thiagoFile];
  for (const u of urls) { try { const data = await fetchJsonSafe(u); if (Array.isArray(data) && data.length > 0) { state.bibleCache[transObj.id] = data; return data; } } catch (_) {} }
  throw new Error('فشل تحميل ملف الترجمة المفتوح');
}
async function fetchChapterVerses(transId, bookId, chapterNum) {
  const t = getTrans(transId), b = getBook(bookId), key = transId + ':' + bookId + ':' + chapterNum;
  if (state.chapterCache[key]) return state.chapterCache[key];
  if (t.scope === 'ot' && bookId > 39) throw new Error('هذا النص مخصص للعهد القديم فقط (الأسفار 1–39).');
  if (t.scope === 'nt' && bookId < 40) throw new Error('هذا النص مخصص للعهد الجديد فقط (الأسفار 40–66).');
  if (t.helloaoId) { try { const data = await fetchJsonSafe('https://bible.helloao.org/api/' + t.helloaoId + '/' + b.code + '/' + chapterNum + '.json');
    const verses = ((data.chapter && data.chapter.content) || []).filter(function(c) { return c.type === 'verse'; }).map(function(v) { return { verse: v.number, text: (v.content || []).map(function(x) { return typeof x === 'string' ? x : (x.text || ''); }).join(' ').trim() }; }).filter(function(v) { return v.text; });
    if (verses.length > 0) { state.chapterCache[key] = verses; return verses; } } catch (_) {} }
  if (t.bollsCode) { try { const data = await fetchJsonSafe('https://bolls.life/get-text/' + t.bollsCode + '/' + bookId + '/' + chapterNum + '/');
    if (Array.isArray(data)) { const verses = data.map(function(item, i) { return { verse: item.verse || (i + 1), text: String(item.text || '').replace(/<[^>]*>/g, '').trim() }; }).filter(function(v) { return v.text; }); if (verses.length > 0) { state.chapterCache[key] = verses; return verses; } } } catch (_) {} }
  if (t.thiagoFile) { try { const full = await getThiagoBible(t), bookIdx = t.scope === 'nt' ? (bookId - 40) : (bookId - 1), raw = full[bookIdx] && full[bookIdx].chapters ? full[bookIdx].chapters[chapterNum - 1] : null;
    if (Array.isArray(raw) && raw.length > 0) { const verses = raw.map(function(txt, i) { return { verse: i + 1, text: String(txt || '').trim() }; }); state.chapterCache[key] = verses; return verses; } } catch (_) {} }
  if (t.id === 'ar_svd' && bookId === 1 && chapterNum === 1) return FALLBACK_GEN_1;
  throw new Error('تعذر جلب الإصحاح من المصادر المفتوحة والوسيط.');
}
async function loadChapterData() {
  const token = ++state.loadToken, versesAEl = document.getElementById('versesA'), versesBEl = document.getElementById('versesB');
  const bookObj = getBook(state.book), transA = getTrans(state.transA), searchQuery = document.getElementById('searchInput').value || '';
  applyLangChip(document.getElementById('langChipA'), transA); versesAEl.innerHTML = '<div class="info-card">⏳ جاري تحميل النص الكتابي...</div>';
  try { state.versesDataA = await fetchChapterVerses(state.transA, state.book, state.chapter); if (token !== state.loadToken) return;
    if (state.selectedVerseIndex >= state.versesDataA.length) state.selectedVerseIndex = 0;
    document.getElementById('headerA').textContent = transA.name; document.getElementById('metaA').textContent = (transA.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataA.length + ' آية)';
    renderVerses(versesAEl, state.versesDataA, state.transA, searchQuery);
  } catch (err) { if (token !== state.loadToken) return; state.versesDataA = []; document.getElementById('headerA').textContent = transA.name; document.getElementById('metaA').textContent = 'غير متاح لهذا السفر';
    versesAEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(err.message) + ' <button type="button" class="verse-action-btn" id="retryLoadBtn">إعادة المحاولة</button></div>';
    const retry = document.getElementById('retryLoadBtn'); if (retry) retry.addEventListener('click', loadChapterData); }
  if (state.isParallel) { const transB = getTrans(state.transB); applyLangChip(document.getElementById('langChipB'), transB); versesBEl.innerHTML = '<div class="info-card">⏳ جاري تحميل نص المقارنة...</div>';
    try { state.versesDataB = await fetchChapterVerses(state.transB, state.book, state.chapter); if (token !== state.loadToken) return;
      document.getElementById('headerB').textContent = transB.name; document.getElementById('metaB').textContent = (transB.dir === 'rtl' ? bookObj.ar : bookObj.en) + ' • إصحاح ' + state.chapter + ' (' + state.versesDataB.length + ' آية)';
      renderVerses(versesBEl, state.versesDataB, state.transB, searchQuery);
    } catch (errB) { if (token !== state.loadToken) return; state.versesDataB = []; document.getElementById('headerB').textContent = transB.name; document.getElementById('metaB').textContent = 'غير متاح لهذا السفر'; versesBEl.innerHTML = '<div class="error-box">⚠️ ' + escapeHtml(errB.message) + '</div>'; } }
}
function rerenderAllVerses() {
  const q = document.getElementById('searchInput').value || '';
  if (state.versesDataA.length) renderVerses(document.getElementById('versesA'), state.versesDataA, state.transA, q);
  if (state.isParallel && state.versesDataB.length) renderVerses(document.getElementById('versesB'), state.versesDataB, state.transB, q);
}
function renderVerses(container, verses, transId, searchQuery) {
  const meta = getTrans(transId); container.setAttribute('dir', meta.dir); container.setAttribute('lang', meta.lang);
  const q = (searchQuery || '').trim(), re = q ? (meta.lang === 'ar' ? buildArabicFlexibleRegex(q) : new RegExp('(' + escapeRegex(q) + ')', 'gi')) : null;
  container.innerHTML = verses.map(function(v, idx) { const rawText = (meta.lang === 'ar' && !state.showDiacritics) ? stripArabicDiacritics(v.text) : v.text; let textHtml = escapeHtml(rawText); if (re) textHtml = textHtml.replace(re, '<mark>$1</mark>');
    const isSel = idx === state.selectedVerseIndex; return '<div class="verse-item' + (isSel ? ' selected' : '') + '" data-index="' + idx + '"><span class="verse-num">' + v.verse + '</span><span class="verse-text">' + textHtml + '</span><div class="verse-actions' + (isSel ? '' : ' hidden') + '"><button type="button" class="verse-action-btn" data-action="copy" data-index="' + idx + '">📋 نسخ</button><button type="button" class="verse-action-btn" data-action="lexicon" data-index="' + idx + '">🔤 أصل الكلمات</button><button type="button" class="verse-action-btn" data-action="slide" data-index="' + idx + '">🖥️ عرض شريحة</button></div></div>'; }).join('');
}
async function copyVerse(idx, transId) {
  const v = (transId === state.transB ? state.versesDataB : state.versesDataA)[idx]; if (!v) return; const b = getBook(state.book), text = v.text + ' — ' + b.ar + ' ' + state.chapter + ':' + v.verse;
  try { await navigator.clipboard.writeText(text); showToast('✅ تم نسخ الآية'); } catch (_) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); showToast('✅ تم نسخ الآية'); } }
function openMapModal() {
  document.getElementById('mapModal').classList.remove('hidden'); document.getElementById('mapLocationsList').innerHTML = BIBLE_LOCATIONS.map(function(loc, i) { return '<button type="button" class="loc-badge" data-loc-idx="' + i + '">' + escapeHtml(loc.name) + '</button>'; }).join('');
  if (typeof L === 'undefined') { document.getElementById('mapContainer').innerHTML = '<div class="info-card">تعذر تحميل Leaflet.</div>'; return; }
  setTimeout(function() { if (!state.mapInstance) { state.mapInstance = L.map('mapContainer').setView([31.7767, 35.2345], 6); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(state.mapInstance);
    state.mapMarkers = BIBLE_LOCATIONS.map(function(loc) { return L.marker([loc.lat, loc.lng]).addTo(state.mapInstance).bindPopup('<strong>' + escapeHtml(loc.name) + '</strong><br>' + escapeHtml(loc.desc)); }); } else { state.mapInstance.invalidateSize(); } }, 80);
}
function handleVerseContainerClick(e, transId) {
  const actionBtn = e.target.closest('[data-action]'); if (actionBtn) { e.stopPropagation(); const idx = parseInt(actionBtn.dataset.index, 10), action = actionBtn.dataset.action; state.selectedVerseIndex = idx; rerenderAllVerses(); if (action === 'copy') copyVerse(idx, transId); else if (action === 'lexicon') openLexiconPanel(idx); else if (action === 'slide') openPresentation(idx); return; }
  const item = e.target.closest('.verse-item'); if (item) { state.selectedVerseIndex = parseInt(item.dataset.index, 10); rerenderAllVerses(); } }
function bindEvents() {
  const on = function(id, ev, fn) { document.getElementById(id).addEventListener(ev, fn); };
  on('translationA', 'change', function(e) { state.transA = e.target.value; loadChapterData(); }); on('translationB', 'change', function(e) { state.transB = e.target.value; loadChapterData(); });
  on('bookSelect', 'change', function(e) { state.book = parseInt(e.target.value, 10); state.chapter = 1; state.selectedVerseIndex = 0; populateChapters(); loadChapterData(); }); on('chapterSelect', 'change', function(e) { state.chapter = parseInt(e.target.value, 10); state.selectedVerseIndex = 0; loadChapterData(); });
  on('versesA', 'click', function(e) { handleVerseContainerClick(e, state.transA); }); on('versesB', 'click', function(e) { handleVerseContainerClick(e, state.transB); });
  on('proxyConfigBtn', 'click', function() { document.getElementById('customProxyInput').value = state.customProxy; document.getElementById('proxyModal').classList.remove('hidden'); }); on('closeProxyBtn', 'click', function() { document.getElementById('proxyModal').classList.add('hidden'); });
  on('saveProxyBtn', 'click', function() { const val = document.getElementById('customProxyInput').value.trim(); if (val && !isTrustedRemoteUrl(val)) { showToast('يرجى إدخال رابط http/https صحيح'); return; } state.customProxy = val; try { localStorage.setItem('mishkat_custom_proxy', state.customProxy); } catch (_) {} state.chapterCache = {}; updateProxyBadge(); document.getElementById('proxyModal').classList.add('hidden'); loadChapterData(); });
  on('clearProxyBtn', 'click', function() { state.customProxy = ''; try { localStorage.removeItem('mishkat_custom_proxy'); } catch (_) {} document.getElementById('customProxyInput').value = ''; updateProxyBadge(); });
  on('toggleCompareBtn', 'click', function(e) { state.isParallel = !state.isParallel; e.currentTarget.classList.toggle('active', state.isParallel); document.getElementById('wrapTransB').classList.toggle('hidden', !state.isParallel); document.getElementById('columnB').classList.toggle('hidden', !state.isParallel); document.getElementById('readerContainer').className = state.isParallel ? 'reader-grid parallel-mode' : 'reader-grid single-mode'; loadChapterData(); });
  on('toggleInterlinearBtn', 'click', function() { openLexiconPanel(state.selectedVerseIndex); }); on('toggleStudyBtn', 'click', openStudyNotes); on('closeSidePanelBtn', 'click', function() { document.getElementById('sidePanel').classList.add('hidden'); });
  document.querySelectorAll('.seg-btn').forEach(function(btn) { btn.addEventListener('click', function() { document.querySelectorAll('.seg-btn').forEach(function(b) { b.classList.remove('active'); }); btn.classList.add('active'); state.commentaryLang = btn.dataset.commLang; populateCommentarySources(); openStudyNotes(); }); });
  on('commentarySourceSelect', 'change', function(e) { state.commentarySource = e.target.value; openStudyNotes(); });
  on('sidePanelContent', 'click', async function(e) { const trBtn = e.target.closest('[data-tr-idx]'); if (!trBtn) return; const card = trBtn.closest('.info-card'), out = document.getElementById('trOut_' + trBtn.dataset.trIdx); if (!out) return; out.classList.remove('hidden'); out.textContent = '⏳ جاري الترجمة...'; out.textContent = (await translateTextToAr(card.textContent.replace('🌐 ترجمة إلى العربية', '').trim())) || 'تعذر الترجمة.'; });
  on('diacriticsToggleBtn', 'click', function(e) { state.showDiacritics = !state.showDiacritics; e.currentTarget.classList.toggle('active', state.showDiacritics); rerenderAllVerses(); }); on('searchInput', 'input', rerenderAllVerses);
  on('fontIncreaseBtn', 'click', function() { state.fontSize = Math.min(36, state.fontSize + 2); document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px'); }); on('fontDecreaseBtn', 'click', function() { state.fontSize = Math.max(15, state.fontSize - 2); document.documentElement.style.setProperty('--reader-size', state.fontSize + 'px'); });
  on('themeToggleBtn', 'click', function(e) { document.body.classList.toggle('dark-theme'); e.currentTarget.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙'; });
  on('openMapBtn', 'click', openMapModal); on('closeMapBtn', 'click', function() { document.getElementById('mapModal').classList.add('hidden'); });
  on('mapLocationsList', 'click', function(e) { const btn = e.target.closest('[data-loc-idx]'); if (!btn || !state.mapInstance) return; const loc = BIBLE_LOCATIONS[parseInt(btn.dataset.locIdx, 10)]; if (!loc) return; state.mapInstance.setView([loc.lat, loc.lng], 10); if (state.mapMarkers[parseInt(btn.dataset.locIdx, 10)]) state.mapMarkers[parseInt(btn.dataset.locIdx, 10)].openPopup(); });
  on('presentationBtn', 'click', function() { openPresentation(state.selectedVerseIndex); }); on('exitPresentationBtn', 'click', exitPresentation); on('presDualScreenBtn', 'click', openDualScreenAudience);
  on('presPrevBtn', 'click', function() { if (state.selectedVerseIndex > 0) { state.selectedVerseIndex--; renderPresentationSlide(); } }); on('presNextBtn', 'click', function() { if (state.selectedVerseIndex < state.versesDataA.length - 1) { state.selectedVerseIndex++; renderPresentationSlide(); } });
  on('presFontUp', 'click', function() { state.presFontSize = Math.min(72, state.presFontSize + 4); renderPresentationSlide(); }); on('presFontDown', 'click', function() { state.presFontSize = Math.max(18, state.presFontSize - 4); renderPresentationSlide(); });
  on('presBgColor', 'input', function(e) { state.presBgColor = e.target.value; renderPresentationSlide(); }); on('presTextColor', 'input', function(e) { state.presTextColor = e.target.value; renderPresentationSlide(); });
  document.addEventListener('fullscreenchange', function() { const presOpen = !document.getElementById('presentationOverlay').classList.contains('hidden'); if (presOpen) document.getElementById('presDisplayModeBadge').textContent = document.fullscreenElement ? '🖥️ عرض كامل (Fullscreen)' : '🖥️ عرض نافذة'; });
  document.addEventListener('keydown', function(e) { const presOpen = !document.getElementById('presentationOverlay').classList.contains('hidden');
    if (presOpen) { if (e.key === 'Escape') exitPresentation(); else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); if (state.selectedVerseIndex < state.versesDataA.length - 1) { state.selectedVerseIndex++; renderPresentationSlide(); } } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); if (state.selectedVerseIndex > 0) { state.selectedVerseIndex--; renderPresentationSlide(); } } return; }
    if (e.key === 'Escape') { document.getElementById('proxyModal').classList.add('hidden'); document.getElementById('mapModal').classList.add('hidden'); } });
}
