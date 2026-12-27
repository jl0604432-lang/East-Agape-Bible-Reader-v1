<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>مشكاة الكتاب المقدس — East Agape Bible Reader</title>
  <link rel="icon" href="data:,">
  <link rel="preconnect" href="https://googleapis.com">
  <link rel="preconnect" href="https://gstatic.com" crossorigin>
  <link href="https://googleapis.com" rel="stylesheet">
  <link rel="stylesheet" href="https://unpkg.com" crossorigin="">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="app-shell">
    <!-- الشريط العلوي المدمج -->
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">✦</div>
        <div class="brand-text">
          <div class="brand-title">مشكاة الكتاب المقدس</div>
          <div class="brand-sub">عربي • عبري (OT) • يوناني (NT) • إنجليزي</div>
        </div>
      </div>

      <div class="selectors-bar">
        <div class="select-wrap">
          <label for="translationA">النص</label>
          <select id="translationA"></select>
        </div>
        <div class="select-wrap hidden" id="wrapTransB">
          <label for="translationB">مقارنة</label>
          <select id="translationB"></select>
        </div>
        <div class="select-wrap">
          <label for="bookSelect">السفر</label>
          <select id="bookSelect"></select>
        </div>
        <div class="select-wrap">
          <label for="chapterSelect">الإصحاح</label>
          <select id="chapterSelect"></select>
        </div>
      </div>

      <div class="tools-bar">
        <div class="search-box">
          <input type="search" id="searchInput" placeholder="بحث في الإصحاح...">
        </div>
        <div class="icon-group">
          <button type="button" class="icon-btn active" id="diacriticsToggleBtn" title="إظهار/إخفاء التشكيل">تشكيل</button>
          <button type="button" class="icon-btn" id="fontDecreaseBtn" title="تصغير الخط">A-</button>
          <button type="button" class="icon-btn" id="fontIncreaseBtn" title="تكبير الخط">A+</button>
          <button type="button" class="icon-btn" id="themeToggleBtn" title="الوضع الليلي">🌙</button>
        </div>
      </div>
    </header>

    <!-- شريط الأدوات الفرعي -->
    <div class="subbar">
      <div class="mode-pills">
        <button type="button" class="pill-btn" id="toggleCompareBtn">⚖ مقارنة متوازية</button>
        <button type="button" class="pill-btn" id="toggleInterlinearBtn">🔤 القاموس والأصول</button>
        <button type="button" class="pill-btn" id="toggleStudyBtn">📖 مكتبة التفاسير</button>
        <button type="button" class="pill-btn" id="openMapBtn">🗺 الأطلس الكتابي</button>
      </div>
      <div class="subbar-actions">
        <span class="status-badge" id="proxyBadge">🌐 مباشر + وسيط تلقائي</span>
        <button type="button" class="pill-btn" id="proxyConfigBtn">⚙ وسيط الربط</button>
        <button type="button" class="cta-btn" id="presentationBtn">🖥 عرض تقديمي</button>
      </div>
    </div>

    <!-- مساحة القراءة واللوحة الجانبية -->
    <main class="workspace">
      <section class="reader-grid single-mode" id="readerContainer">
        <article class="reader-card" id="columnA">
          <div class="card-head">
            <div class="card-head-main">
              <span class="lang-chip lang-ar" id="langChipA">AR</span>
              <div class="card-head-text">
                <h2 class="card-title" id="headerA">جاري التحميل...</h2>
                <div class="card-meta" id="metaA"></div>
              </div>
            </div>
          </div>
          <div class="verses-list" id="versesA"></div>
        </article>

        <article class="reader-card hidden" id="columnB">
          <div class="card-head">
            <div class="card-head-main">
              <span class="lang-chip lang-gr" id="langChipB">GR</span>
              <div class="card-head-text">
                <h2 class="card-title" id="headerB">نص المقارنة</h2>
                <div class="card-meta" id="metaB"></div>
              </div>
            </div>
          </div>
          <div class="verses-list" id="versesB"></div>
        </article>
      </section>

      <!-- اللوحة الجانبية (القاموس والتفاسير) -->
      <aside class="drawer hidden" id="sidePanel">
        <div class="drawer-head">
          <h3 id="sidePanelTitle">الدراسة والتحليل اللغوي</h3>
          <button type="button" class="close-btn" id="closeSidePanelBtn">✕</button>
        </div>
        <div class="commentary-toolbar hidden" id="commentaryToolbar">
          <div class="seg-group">
            <button type="button" class="seg-btn active" data-comm-lang="ar">عربي إنجيلي</button>
            <button type="button" class="seg-btn" data-comm-lang="en">دراسي / كالفيني (EN)</button>
          </div>
          <select id="commentarySourceSelect"></select>
        </div>
        <div class="drawer-body" id="sidePanelContent"></div>
      </aside>
    </main>
  </div>

  <!-- نافذة إعداد الوسيط -->
  <div class="modal hidden" id="proxyModal">
    <div class="modal-card modal-sm">
      <div class="modal-head">
        <h3>⚙ إعداد الأداة الوسيطة (Proxy)</h3>
        <button type="button" class="close-btn" id="closeProxyBtn">✕</button>
      </div>
      <p style="font-size:13px; margin-bottom:10px; color:var(--muted);">
        يستخدم القارئ سلسلة وسطاء تلقائية عند تعذر الاتصال المباشر. يمكنك أيضاً إدخال رابط Cloudflare Worker خاص بك:
      </p>
      <input type="url" class="modal-input" id="customProxyInput" placeholder="https://workers.dev">
      <div class="modal-actions">
        <button type="button" class="pill-btn" id="clearProxyBtn">إعادة الضبط</button>
        <button type="button" class="cta-btn" id="saveProxyBtn">حفظ وإعادة التحميل</button>
      </div>
    </div>
  </div>

  <!-- نافذة الأطلس الكتابي -->
  <div class="modal hidden" id="mapModal">
    <div class="modal-card">
      <div class="modal-head">
        <h3>🗺 الأطلس الكتابي ومواقع الإصحاح</h3>
        <button type="button" class="close-btn" id="closeMapBtn">✕</button>
      </div>
      <div class="map-box" id="mapContainer"></div>
      <div class="locations-list" id="mapLocationsList"></div>
    </div>
  </div>

  <!-- وضع العرض التقديمي (PowerPoint Mode) -->
  <div class="presentation-overlay hidden" id="presentationOverlay">
    <div class="pres-top-bar">
      <div class="pres-controls-custom">
        <span class="pres-display-badge" id="presDisplayModeBadge">🖥 عرض تقديمي</span>
        <label>الخلفية <input type="color" id="presBgColor" value="#0b1324"></label>
        <label>النص <input type="color" id="presTextColor" value="#f8fafc"></label>
        <button type="button" class="btn-pres" id="presFontDown">A-</button>
        <button type="button" class="btn-pres" id="presFontUp">A+</button>
        <button type="button" class="btn-pres" id="presDualScreenBtn">📺 شاشة مزدوجة</button>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="pres-counter" id="presSlideCounter">1 / 1</span>
        <button type="button" class="btn-pres btn-danger" id="exitPresentationBtn">خروج (ESC)</button>
      </div>
    </div>

    <div class="pres-slide-content" id="presSlideContent"></div>

    <div class="pres-nav-bar">
      <button type="button" class="btn-pres-nav" id="presPrevBtn">◀ السابق</button>
      <span class="pres-hint">الأسهم أو المسافة للتنقل • ESC للخروج</span>
      <button type="button" class="btn-pres-nav" id="presNextBtn">التالي ▶</button>
    </div>
  </div>

  <div class="toast hidden" id="toast"></div>

  <script src="https://unpkg.com" crossorigin=""></script>
  <!-- الترتيب الصارم لتحميل الملفات يمنع خطأ BOOKS is not defined -->
  <script src="js/config.js"></script>
  <script src="js/commentaries.js"></script>
  <script src="js/lexicon.js"></script>
  <script src="js/slideshow.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
