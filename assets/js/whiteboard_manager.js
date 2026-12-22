/**
 * Whiteboard Manager for Al-Raed Math Platform
 * Supports tldraw iframe mode with strict mount detection + an instant, zero-CDN
 * built-in HTML5 Canvas whiteboard fallback (with math grid & coordinate axes).
 */
(function () {
  'use strict';

  const WHITEBOARD_PATH = 'whiteboard/index.html';
  const STORAGE_KEY = 'alraed_local_whiteboard_v1';
  const MAX_HISTORY = 25;

  let overlayEl = null;
  let iframeEl = null;
  let loaderEl = null;
  let toastEl = null;
  let localWrapEl = null;
  let modeBtnEl = null;
  let reloadBtnEl = null;
  let badgeEl = null;

  let loadTimer = null;
  let mountPollTimer = null;
  let isOpen = false;
  let isReady = false;
  let activeMode = 'tldraw'; // 'tldraw' | 'local'

  // Local canvas state
  let bgCanvas = null;
  let drawCanvas = null;
  let bgCtx = null;
  let drawCtx = null;
  let localInited = false;
  let localTool = 'pen';
  let localColor = '#0f172a';
  let localWidth = 4;
  let localBg = 'grid';
  let drawing = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let snapshotBeforeShape = null;
  let history = [];
  let historyIdx = -1;

  function getWhiteboardUrl(cacheBust) {
    try {
      const url = new URL(WHITEBOARD_PATH, document.baseURI);
      if (cacheBust) url.searchParams.set('_t', String(Date.now()));
      return url.href;
    } catch (_) {
      return cacheBust ? WHITEBOARD_PATH + '?_t=' + Date.now() : WHITEBOARD_PATH;
    }
  }

  function clearTimers() {
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    if (mountPollTimer) { clearTimeout(mountPollTimer); mountPollTimer = null; }
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;

    const style = document.createElement('style');
    style.textContent = `
      .wb-overlay {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 99999;
        display: none;
        flex-direction: column;
        background: #0f172a;
        font-family: 'Cairo', 'Tajawal', sans-serif;
      }
      .wb-overlay.open {
        display: flex;
      }
      .wb-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        height: 48px;
        padding: 0 14px;
        background: linear-gradient(90deg, #1e3a8a, #1d4ed8);
        color: #ffffff;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
        direction: rtl;
        flex-shrink: 0;
      }
      .wb-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 800;
        font-size: 0.94rem;
        white-space: nowrap;
      }
      .wb-badge {
        background: rgba(255, 255, 255, 0.18);
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
      }
      .wb-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: nowrap;
      }
      .wb-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        padding: 5px 10px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.79rem;
        font-weight: 700;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .wb-btn:hover {
        background: rgba(255, 255, 255, 0.24);
      }
      .wb-btn.wb-btn-accent {
        background: rgba(16, 185, 129, 0.85);
        border-color: rgba(255, 255, 255, 0.25);
      }
      .wb-btn.wb-btn-accent:hover {
        background: rgba(5, 150, 105, 1);
      }
      .wb-btn-close {
        background: rgba(239, 68, 68, 0.88);
        border-color: rgba(255, 255, 255, 0.2);
      }
      .wb-btn-close:hover {
        background: rgba(220, 38, 38, 1);
      }
      .wb-frame-wrap {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        width: 100%;
        background: #ffffff;
        overflow: hidden;
      }
      .wb-iframe {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        visibility: visible;
      }
      .wb-iframe.wb-behind {
        visibility: hidden;
        pointer-events: none;
      }
      .wb-state-box {
        position: absolute;
        inset: 0;
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        background: #f8fafc;
        color: #1e293b;
        direction: rtl;
        text-align: center;
        padding: 24px;
      }
      .wb-state-box.hidden {
        display: none;
      }
      .wb-spinner {
        width: 38px;
        height: 38px;
        border: 4px solid #cbd5e1;
        border-top-color: #1d4ed8;
        border-radius: 50%;
        animation: wbSpin 0.8s linear infinite;
      }
      @keyframes wbSpin {
        to { transform: rotate(360deg); }
      }
      .wb-retry-btn {
        border: none;
        background: #1d4ed8;
        color: #ffffff;
        padding: 8px 16px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.86rem;
        font-weight: 700;
        cursor: pointer;
      }
      .wb-retry-btn:hover {
        background: #1e40af;
      }
      .wb-toast {
        position: absolute;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 6;
        display: flex;
        align-items: center;
        gap: 10px;
        background: #1e293b;
        color: #f8fafc;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 700;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.25);
        direction: rtl;
        white-space: nowrap;
      }
      .wb-toast.hidden {
        display: none;
      }
      .wb-toast button {
        border: 1px solid rgba(255, 255, 255, 0.3);
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
        padding: 2px 9px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
      }
      .wb-local-wrap {
        position: absolute;
        inset: 0;
        z-index: 3;
        display: none;
        flex-direction: column;
        background: #ffffff;
      }
      .wb-local-wrap.active {
        display: flex;
      }
      .wb-local-stage {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        width: 100%;
        overflow: hidden;
        touch-action: none;
        cursor: crosshair;
      }
      .wb-local-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
      }
      .wb-local-toolbar {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 12px;
        background: #f1f5f9;
        border-top: 1px solid #cbd5e1;
        direction: rtl;
        flex-shrink: 0;
        user-select: none;
      }
      .wb-tool-group {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 3px 5px;
      }
      .wb-tbtn {
        border: none;
        background: transparent;
        color: #1e293b;
        padding: 5px 8px;
        border-radius: 7px;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .wb-tbtn:hover {
        background: #e2e8f0;
      }
      .wb-tbtn.active {
        background: #1d4ed8;
        color: #ffffff;
      }
      .wb-swatch {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 2px solid #cbd5e1;
        cursor: pointer;
        padding: 0;
        transition: transform 0.12s ease;
      }
      .wb-swatch.active {
        border-color: #1d4ed8;
        box-shadow: 0 0 0 2px #93c5fd;
        transform: scale(1.12);
      }
      .wb-bg-select {
        border: none;
        background: transparent;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 700;
        color: #1e293b;
        padding: 4px 6px;
        cursor: pointer;
        outline: none;
      }
      .wb-btn.wb-btn-snip {
        background: rgba(124, 58, 237, 0.9);
        border-color: rgba(255, 255, 255, 0.3);
      }
      .wb-btn.wb-btn-snip:hover {
        background: rgba(109, 40, 217, 1);
      }
      .wb-snip-menu {
        position: absolute;
        top: 54px;
        left: 16px;
        z-index: 20;
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        box-shadow: 0 14px 34px rgba(15, 23, 42, 0.25);
        padding: 8px;
        display: none;
        flex-direction: column;
        gap: 6px;
        min-width: 240px;
        direction: rtl;
      }
      .wb-snip-menu.open {
        display: flex;
      }
      .wb-snip-opt {
        display: flex;
        align-items: center;
        gap: 8px;
        border: none;
        background: #f8fafc;
        color: #0f172a;
        padding: 9px 12px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        text-align: right;
        cursor: pointer;
      }
      .wb-snip-opt:hover {
        background: #eff6ff;
        color: #1d4ed8;
      }
      .wb-crop-overlay {
        position: fixed;
        inset: 0;
        z-index: 100050;
        display: none;
        flex-direction: column;
        background: rgba(15, 23, 42, 0.92);
        font-family: 'Cairo', 'Tajawal', sans-serif;
      }
      .wb-crop-overlay.open {
        display: flex;
      }
      .wb-crop-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px 14px;
        background: #0f172a;
        color: #ffffff;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        direction: rtl;
        flex-shrink: 0;
      }
      .wb-crop-tools {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .wb-cbtn {
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        padding: 6px 11px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .wb-cbtn:hover {
        background: rgba(255, 255, 255, 0.2);
      }
      .wb-cbtn.active {
        background: #2563eb;
        border-color: #60a5fa;
      }
      .wb-cbtn.ok {
        background: #059669;
        border-color: #34d399;
      }
      .wb-cbtn.cancel {
        background: #dc2626;
        border-color: #f87171;
      }
      .wb-crop-stage {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        padding: 12px;
        touch-action: none;
      }
      #wb-crop-canvas {
        max-width: 100%;
        max-height: 100%;
        border-radius: 6px;
        box-shadow: 0 12px 35px rgba(0, 0, 0, 0.45);
        cursor: crosshair;
        touch-action: none;
      }
      @media (max-width: 720px) {
        .wb-topbar {
          padding: 0 8px;
          gap: 6px;
        }
        .wb-title {
          font-size: 0.82rem;
        }
        .wb-badge {
          display: none;
        }
        .wb-btn {
          padding: 4px 8px;
          font-size: 0.74rem;
        }
      }
    `;
    document.head.appendChild(style);

    overlayEl = document.createElement('div');
    overlayEl.id = 'al-raed-whiteboard-overlay';
    overlayEl.className = 'wb-overlay';
    overlayEl.innerHTML = `
      <div class="wb-topbar">
        <div class="wb-title">
          <span>✏️ السبورة التفاعلية</span>
          <span class="wb-badge" id="wb-mode-badge">tldraw</span>
        </div>
        <div class="wb-actions">
          <button type="button" class="wb-btn wb-btn-snip" id="wb-btn-snip" title="أخذ لقطة شاشة أو تحديد جزء (مستطيل / حر) وإدراجه في السبورة">
            <span>📷</span>
            <span>لقطة للسبورة</span>
          </button>
          <button type="button" class="wb-btn wb-btn-accent" id="wb-btn-mode" title="التبديل إلى السبورة الفورية السريعة (تعمل دائماً وبدون إنترنت)">
            <span>⚡</span>
            <span id="wb-btn-mode-label">السبورة الفورية</span>
          </button>
          <button type="button" class="wb-btn" id="wb-btn-reload" title="إعادة تحميل سبورة tldraw">
            <span>🔄</span>
            <span>تحديث</span>
          </button>
          <button type="button" class="wb-btn" id="wb-btn-newtab" title="فتح السبورة في نافذة مستقلة">
            <span>↗️</span>
            <span>نافذة مستقلة</span>
          </button>
          <button type="button" class="wb-btn wb-btn-close" id="wb-btn-close" title="إغلاق السبورة والعودة للمنصة (Esc)">
            <span>✕</span>
            <span>إغلاق</span>
          </button>
        </div>
      </div>
      <div id="wb-snip-menu" class="wb-snip-menu">
        <button type="button" class="wb-snip-opt" id="wb-snip-screen">
          <span>🖥️</span>
          <span>التقاط من الشاشة أو المنصة (مستطيل / حر)</span>
        </button>
        <button type="button" class="wb-snip-opt" id="wb-snip-file">
          <span>🖼️</span>
          <span>اختيار صورة أو لقطة من الجهاز وقصها</span>
        </button>
        <input type="file" id="wb-snip-file-input" accept="image/*" style="display:none;">
      </div>
      <div class="wb-frame-wrap">
        <div id="wb-loader" class="wb-state-box">
          <div class="wb-spinner"></div>
          <div style="font-weight:800;font-size:1rem;">جاري تشغيل السبورة التفاعلية (tldraw)...</div>
          <div style="font-size:0.82rem;color:#64748b;">يمكنك التبديل فوراً للسبورة السريعة إذا تأخر التحميل</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
            <button type="button" class="wb-retry-btn" style="background:#059669;" id="wb-loader-use-local">⚡ فتح السبورة الفورية الآن</button>
            <button type="button" class="wb-retry-btn" style="background:#334155;" id="wb-loader-newtab">↗️ فتح في نافذة مستقلة</button>
          </div>
        </div>
        <div id="wb-toast" class="wb-toast hidden">
          <span id="wb-toast-msg">تم تفعيل السبورة الفورية لضمان سرعة واستقرار العرض</span>
          <button type="button" id="wb-toast-retry-tldraw">🔄 محاولة tldraw</button>
          <button type="button" id="wb-toast-dismiss">✕</button>
        </div>
        <iframe id="al-raed-whiteboard-iframe" class="wb-iframe" title="السبورة التفاعلية tldraw" allow="clipboard-read; clipboard-write"></iframe>
        <div id="wb-local-wrap" class="wb-local-wrap">
          <div class="wb-local-stage" id="wb-local-stage">
            <canvas id="wb-bg-canvas" class="wb-local-canvas"></canvas>
            <canvas id="wb-draw-canvas" class="wb-local-canvas"></canvas>
          </div>
          <div class="wb-local-toolbar" id="wb-local-toolbar">
            <div class="wb-tool-group">
              <button type="button" class="wb-tbtn active" data-tool="pen" title="قلم حر">✏️ قلم</button>
              <button type="button" class="wb-tbtn" data-tool="highlight" title="قلم تحديد شفاف">🖍️ تحديد</button>
              <button type="button" class="wb-tbtn" data-tool="line" title="خط مستقيم">📏 خط</button>
              <button type="button" class="wb-tbtn" data-tool="arrow" title="سهم">↗️ سهم</button>
              <button type="button" class="wb-tbtn" data-tool="rect" title="مستطيل">▭ مربع</button>
              <button type="button" class="wb-tbtn" data-tool="circle" title="دائرة">◯ دائرة</button>
              <button type="button" class="wb-tbtn" data-tool="text" title="إضافة نص">🔤 نص</button>
              <button type="button" class="wb-tbtn" data-tool="eraser" title="ممحاة">🧹 مسح</button>
            </div>
            <div class="wb-tool-group" id="wb-color-group">
              <button type="button" class="wb-swatch active" data-color="#0f172a" style="background:#0f172a;" title="أسود"></button>
              <button type="button" class="wb-swatch" data-color="#2563eb" style="background:#2563eb;" title="أزرق"></button>
              <button type="button" class="wb-swatch" data-color="#dc2626" style="background:#dc2626;" title="أحمر"></button>
              <button type="button" class="wb-swatch" data-color="#16a34a" style="background:#16a34a;" title="أخضر"></button>
              <button type="button" class="wb-swatch" data-color="#ea580c" style="background:#ea580c;" title="برتقالي"></button>
              <button type="button" class="wb-swatch" data-color="#7c3aed" style="background:#7c3aed;" title="بنفسجي"></button>
              <button type="button" class="wb-swatch" data-color="#ffffff" style="background:#ffffff;" title="أبيض (للسبورة الداكنة)"></button>
            </div>
            <div class="wb-tool-group" id="wb-size-group">
              <button type="button" class="wb-tbtn" data-width="2">رفيع</button>
              <button type="button" class="wb-tbtn active" data-width="4">وسط</button>
              <button type="button" class="wb-tbtn" data-width="8">سميك</button>
            </div>
            <div class="wb-tool-group">
              <select id="wb-bg-select" class="wb-bg-select" title="خلفية السبورة">
                <option value="grid">📐 شبكة مربعات</option>
                <option value="axes">➕ محاور إحداثية (س، ص)</option>
                <option value="lined">📝 مسطرة</option>
                <option value="white">⬜ بيضاء</option>
                <option value="dark">⬛ سبورة داكنة</option>
              </select>
            </div>
            <div class="wb-tool-group">
              <button type="button" class="wb-tbtn" id="wb-local-undo" title="تراجع">↶ تراجع</button>
              <button type="button" class="wb-tbtn" id="wb-local-redo" title="إعادة">↷ إعادة</button>
              <button type="button" class="wb-tbtn" id="wb-local-clear" title="مسح السبورة">🗑️ الكل</button>
              <button type="button" class="wb-tbtn" id="wb-local-save" title="حفظ كصورة PNG">💾 حفظ</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlayEl);
    iframeEl = overlayEl.querySelector('#al-raed-whiteboard-iframe');
    loaderEl = overlayEl.querySelector('#wb-loader');
    toastEl = overlayEl.querySelector('#wb-toast');
    localWrapEl = overlayEl.querySelector('#wb-local-wrap');
    modeBtnEl = overlayEl.querySelector('#wb-btn-mode');
    reloadBtnEl = overlayEl.querySelector('#wb-btn-reload');
    badgeEl = overlayEl.querySelector('#wb-mode-badge');

    overlayEl.querySelector('#wb-btn-close').addEventListener('click', close);
    overlayEl.querySelector('#wb-btn-newtab').addEventListener('click', openInNewTab);
    reloadBtnEl.addEventListener('click', function () {
      switchMode('tldraw');
      loadFrame(true);
    });
    modeBtnEl.addEventListener('click', function () {
      switchMode(activeMode === 'tldraw' ? 'local' : 'tldraw');
    });
    overlayEl.querySelector('#wb-loader-use-local').addEventListener('click', function () {
      switchMode('local');
    });
    overlayEl.querySelector('#wb-loader-newtab').addEventListener('click', openInNewTab);
    overlayEl.querySelector('#wb-toast-retry-tldraw').addEventListener('click', function () {
      hideToast();
      switchMode('tldraw');
      loadFrame(true);
    });
    overlayEl.querySelector('#wb-toast-dismiss').addEventListener('click', hideToast);

    initScreenshotCropper();

    iframeEl.addEventListener('load', function () {
      if (activeMode !== 'tldraw') return;
      verifyMounted(0);
    });
    iframeEl.addEventListener('error', function () {
      fallbackToLocal('تعذر تحميل إطار tldraw — تم التبديل للسبورة الفورية');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        close();
      }
    });

    return overlayEl;
  }

  function showToast(msg) {
    if (!toastEl) return;
    const msgEl = toastEl.querySelector('#wb-toast-msg');
    if (msgEl) msgEl.textContent = msg;
    toastEl.classList.remove('hidden');
  }

  function hideToast() {
    if (toastEl) toastEl.classList.add('hidden');
  }

  function showLoader() {
    isReady = false;
    if (loaderEl && activeMode === 'tldraw') loaderEl.classList.remove('hidden');
  }

  function hideLoader() {
    if (loaderEl) loaderEl.classList.add('hidden');
  }

  function markReady() {
    isReady = true;
    clearTimers();
    hideLoader();
  }

  function fallbackToLocal(reasonMsg) {
    clearTimers();
    hideLoader();
    switchMode('local');
    if (reasonMsg) showToast(reasonMsg);
  }

  function verifyMounted(attempt) {
    if (activeMode !== 'tldraw') return;
    const step = attempt || 0;
    try {
      const doc = iframeEl && iframeEl.contentDocument;
      if (doc) {
        const title = String(doc.title || '').toLowerCase();
        if (title.includes('404') || title.includes('not found')) {
          fallbackToLocal('صفحة tldraw غير متاحة حالياً — تم تشغيل السبورة الفورية');
          return;
        }
        const ui = doc.querySelector('.tlui-layout');
        const canvas = doc.querySelector('.tl-canvas');
        if (ui && canvas) {
          const rect = canvas.getBoundingClientRect();
          if (rect.width > 80 && rect.height > 80) {
            markReady();
            return;
          }
        }
        if (step < 26) {
          mountPollTimer = setTimeout(function () { verifyMounted(step + 1); }, 300);
          return;
        }
        fallbackToLocal('تأخر تشغيل tldraw في هذه النافذة — تم تفعيل السبورة الفورية تلقائياً');
        return;
      }
    } catch (_) {
      // Cross-origin fallback
    }
    markReady();
  }

  function hasMountedTldraw() {
    try {
      const doc = iframeEl && iframeEl.contentDocument;
      if (!doc) return Boolean(isReady);
      const ui = doc.querySelector('.tlui-layout');
      const canvas = doc.querySelector('.tl-canvas');
      if (!ui || !canvas) return false;
      const rect = canvas.getBoundingClientRect();
      return rect.width > 80 && rect.height > 80;
    } catch (_) {
      return Boolean(isReady);
    }
  }

  function loadFrame(forceReload) {
    if (!iframeEl) return;
    if (!forceReload && iframeEl.getAttribute('src') && isReady && hasMountedTldraw()) return;
    clearTimers();
    showLoader();
    loadTimer = setTimeout(function () {
      if (!isReady && activeMode === 'tldraw') {
        fallbackToLocal('تأخر تحميل tldraw — تم تفعيل السبورة الفورية تلقائياً');
      }
    }, 9000);
    iframeEl.setAttribute('src', getWhiteboardUrl(Boolean(forceReload) || Boolean(iframeEl.getAttribute('src'))));
  }

  function switchMode(mode) {
    activeMode = mode;
    const isLocal = mode === 'local';
    if (localWrapEl) localWrapEl.classList.toggle('active', isLocal);
    if (iframeEl) iframeEl.classList.toggle('wb-behind', isLocal);
    if (reloadBtnEl) reloadBtnEl.style.display = isLocal ? 'none' : 'inline-flex';
    if (badgeEl) badgeEl.textContent = isLocal ? 'السبورة الفورية' : 'tldraw';
    const labelEl = overlayEl && overlayEl.querySelector('#wb-btn-mode-label');
    if (labelEl) labelEl.textContent = isLocal ? 'سبورة tldraw' : 'السبورة الفورية';

    if (isLocal) {
      clearTimers();
      hideLoader();
      initLocalBoard();
      resizeLocalCanvases();
    } else {
      hideToast();
      requestAnimationFrame(function () {
        loadFrame(false);
      });
    }
  }

  // ================= Instant Zero-CDN HTML5 Canvas Whiteboard =================
  function initLocalBoard() {
    if (localInited || !overlayEl) return;
    localInited = true;

    bgCanvas = overlayEl.querySelector('#wb-bg-canvas');
    drawCanvas = overlayEl.querySelector('#wb-draw-canvas');
    bgCtx = bgCanvas.getContext('2d');
    drawCtx = drawCanvas.getContext('2d');

    const toolbar = overlayEl.querySelector('#wb-local-toolbar');
    toolbar.querySelectorAll('[data-tool]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localTool = btn.getAttribute('data-tool');
        toolbar.querySelectorAll('[data-tool]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
      });
    });

    toolbar.querySelectorAll('[data-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localColor = btn.getAttribute('data-color');
        toolbar.querySelectorAll('[data-color]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        if (localTool === 'eraser') {
          localTool = 'pen';
          toolbar.querySelectorAll('[data-tool]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-tool') === 'pen');
          });
        }
      });
    });

    toolbar.querySelectorAll('[data-width]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localWidth = Number(btn.getAttribute('data-width')) || 4;
        toolbar.querySelectorAll('[data-width]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
      });
    });

    const bgSelect = overlayEl.querySelector('#wb-bg-select');
    bgSelect.addEventListener('change', function () {
      localBg = bgSelect.value;
      if (localBg === 'dark' && localColor === '#0f172a') {
        localColor = '#ffffff';
        toolbar.querySelectorAll('[data-color]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-color') === '#ffffff');
        });
      } else if (localBg !== 'dark' && localColor === '#ffffff') {
        localColor = '#0f172a';
        toolbar.querySelectorAll('[data-color]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-color') === '#0f172a');
        });
      }
      renderBackground();
    });

    overlayEl.querySelector('#wb-local-undo').addEventListener('click', undoLocal);
    overlayEl.querySelector('#wb-local-redo').addEventListener('click', redoLocal);
    overlayEl.querySelector('#wb-local-clear').addEventListener('click', function () {
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      pushHistory();
    });
    overlayEl.querySelector('#wb-local-save').addEventListener('click', saveLocalPng);

    drawCanvas.addEventListener('pointerdown', onPointerDown);
    drawCanvas.addEventListener('pointermove', onPointerMove);
    drawCanvas.addEventListener('pointerup', onPointerUp);
    drawCanvas.addEventListener('pointercancel', onPointerUp);

    window.addEventListener('resize', function () {
      if (isOpen && activeMode === 'local') resizeLocalCanvases();
    });
  }

  function resizeLocalCanvases() {
    if (!bgCanvas || !drawCanvas) return;
    const stage = overlayEl.querySelector('#wb-local-stage');
    const rect = stage.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let prevDataUrl = null;
    if (drawCanvas.width > 0 && drawCanvas.height > 0) {
      try { prevDataUrl = drawCanvas.toDataURL(); } catch (_) {}
    } else {
      try { prevDataUrl = localStorage.getItem(STORAGE_KEY); } catch (_) {}
    }

    bgCanvas.width = w * dpr;
    bgCanvas.height = h * dpr;
    drawCanvas.width = w * dpr;
    drawCanvas.height = h * dpr;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    renderBackground();

    if (prevDataUrl) {
      const img = new Image();
      img.onload = function () {
        drawCtx.save();
        drawCtx.setTransform(1, 0, 0, 1, 0, 0);
        drawCtx.drawImage(img, 0, 0);
        drawCtx.restore();
        if (history.length === 0) pushHistory();
      };
      img.src = prevDataUrl;
    } else if (history.length === 0) {
      pushHistory();
    }
  }

  function renderBackground() {
    if (!bgCtx || !bgCanvas) return;
    const rect = overlayEl.querySelector('#wb-local-stage').getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    bgCtx.fillStyle = localBg === 'dark' ? '#0f172a' : '#ffffff';
    bgCtx.fillRect(0, 0, w, h);

    if (localBg === 'grid' || localBg === 'axes') {
      const step = 28;
      bgCtx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      bgCtx.lineWidth = 1;
      bgCtx.beginPath();
      for (let x = (w / 2) % step; x < w; x += step) {
        bgCtx.moveTo(x, 0); bgCtx.lineTo(x, h);
      }
      for (let y = (h / 2) % step; y < h; y += step) {
        bgCtx.moveTo(0, y); bgCtx.lineTo(w, y);
      }
      bgCtx.stroke();
    } else if (localBg === 'lined') {
      const step = 34;
      bgCtx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
      bgCtx.lineWidth = 1;
      bgCtx.beginPath();
      for (let y = step; y < h; y += step) {
        bgCtx.moveTo(0, y); bgCtx.lineTo(w, y);
      }
      bgCtx.stroke();
    }

    if (localBg === 'axes') {
      const cx = w / 2;
      const cy = h / 2;
      bgCtx.strokeStyle = '#334155';
      bgCtx.lineWidth = 2;
      bgCtx.beginPath();
      bgCtx.moveTo(0, cy); bgCtx.lineTo(w, cy);
      bgCtx.moveTo(cx, 0); bgCtx.lineTo(cx, h);
      bgCtx.stroke();
      bgCtx.fillStyle = '#334155';
      bgCtx.font = 'bold 13px Cairo, sans-serif';
      bgCtx.fillText('س', w - 22, cy - 8);
      bgCtx.fillText('ص', cx + 10, 20);
    }
  }

  function getPoint(e) {
    const rect = drawCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function applyStrokeStyle(ctx) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (localTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = localWidth * 4;
    } else if (localTool === 'highlight') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = localColor;
      ctx.lineWidth = localWidth * 4;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = localColor;
      ctx.lineWidth = localWidth;
    }
  }

  function onPointerDown(e) {
    if (e.button && e.button !== 0) return;
    const pt = getPoint(e);

    if (localTool === 'text') {
      const txt = window.prompt('اكتب النص أو المعادلة للسبورة:');
      if (txt && txt.trim()) {
        drawCtx.save();
        drawCtx.globalCompositeOperation = 'source-over';
        drawCtx.globalAlpha = 1;
        drawCtx.fillStyle = localColor;
        drawCtx.font = '700 ' + (16 + localWidth * 2) + 'px Cairo, sans-serif';
        drawCtx.fillText(txt.trim(), pt.x, pt.y);
        drawCtx.restore();
        pushHistory();
      }
      return;
    }

    drawing = true;
    startX = pt.x;
    startY = pt.y;
    lastX = pt.x;
    lastY = pt.y;
    try { drawCanvas.setPointerCapture(e.pointerId); } catch (_) {}

    if (localTool === 'pen' || localTool === 'highlight' || localTool === 'eraser') {
      drawCtx.save();
      applyStrokeStyle(drawCtx);
      drawCtx.beginPath();
      drawCtx.moveTo(pt.x, pt.y);
      drawCtx.lineTo(pt.x + 0.1, pt.y + 0.1);
      drawCtx.stroke();
      drawCtx.restore();
    } else {
      snapshotBeforeShape = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);
    }
  }

  function onPointerMove(e) {
    if (!drawing) return;
    const pt = getPoint(e);

    if (localTool === 'pen' || localTool === 'highlight' || localTool === 'eraser') {
      drawCtx.save();
      applyStrokeStyle(drawCtx);
      drawCtx.beginPath();
      drawCtx.moveTo(lastX, lastY);
      drawCtx.lineTo(pt.x, pt.y);
      drawCtx.stroke();
      drawCtx.restore();
      lastX = pt.x;
      lastY = pt.y;
      return;
    }

    if (snapshotBeforeShape) {
      drawCtx.putImageData(snapshotBeforeShape, 0, 0);
    }
    drawShape(drawCtx, localTool, startX, startY, pt.x, pt.y);
  }

  function onPointerUp(e) {
    if (!drawing) return;
    drawing = false;
    snapshotBeforeShape = null;
    try { drawCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
    pushHistory();
  }

  function drawShape(ctx, tool, x1, y1, x2, y2) {
    ctx.save();
    applyStrokeStyle(ctx);
    ctx.beginPath();
    if (tool === 'line') {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    } else if (tool === 'rect') {
      ctx.rect(x1, y1, x2 - x1, y2 - y1);
    } else if (tool === 'circle') {
      const rx = (x2 - x1) / 2;
      const ry = (y2 - y1) / 2;
      ctx.ellipse(x1 + rx, y1 + ry, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
    } else if (tool === 'arrow') {
      const head = 12 + localWidth;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    }
    ctx.stroke();
    ctx.restore();
  }

  function pushHistory() {
    if (!drawCanvas) return;
    try {
      const snap = drawCanvas.toDataURL();
      history = history.slice(0, historyIdx + 1);
      history.push(snap);
      if (history.length > MAX_HISTORY) history.shift();
      historyIdx = history.length - 1;
      try { localStorage.setItem(STORAGE_KEY, snap); } catch (_) {}
    } catch (_) {}
  }

  function restoreHistoryAt(idx) {
    if (idx < 0 || idx >= history.length) return;
    historyIdx = idx;
    const img = new Image();
    img.onload = function () {
      drawCtx.save();
      drawCtx.setTransform(1, 0, 0, 1, 0, 0);
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      drawCtx.drawImage(img, 0, 0);
      drawCtx.restore();
    };
    img.src = history[historyIdx];
  }

  function undoLocal() {
    if (historyIdx > 0) restoreHistoryAt(historyIdx - 1);
  }

  function redoLocal() {
    if (historyIdx < history.length - 1) restoreHistoryAt(historyIdx + 1);
  }

  function saveLocalPng() {
    if (!bgCanvas || !drawCanvas) return;
    const out = document.createElement('canvas');
    out.width = bgCanvas.width;
    out.height = bgCanvas.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(bgCanvas, 0, 0);
    ctx.drawImage(drawCanvas, 0, 0);
    const link = document.createElement('a');
    link.download = 'سبورة-الرائد-' + new Date().toISOString().slice(0, 10) + '.png';
    link.href = out.toDataURL('image/png');
    link.click();
  }

  // ================= Screenshot Capture + Rectangle / Freeform Crop =================
  let cropOverlayEl = null;
  let cropCanvas = null;
  let cropCtx = null;
  let snipMenuEl = null;
  let cropSourceImg = null;
  let cropMode = 'rect'; // 'rect' | 'freeform' | 'full'
  let cropActive = false;
  let cropRect = null;
  let cropPoly = [];
  let cropScale = 1;
  let lastCroppedCanvas = null;

  function ensureCropOverlay() {
    if (cropOverlayEl) return cropOverlayEl;
    cropOverlayEl = document.createElement('div');
    cropOverlayEl.id = 'wb-crop-overlay';
    cropOverlayEl.className = 'wb-crop-overlay';
    cropOverlayEl.innerHTML = `
      <div class="wb-crop-bar">
        <div class="wb-crop-tools">
          <span style="font-weight:800;font-size:0.9rem;margin-left:6px;">✂️ تحديد الجزء المطلوب للسبورة:</span>
          <button type="button" class="wb-cbtn active" data-cropmode="rect">🔲 مستطيل</button>
          <button type="button" class="wb-cbtn" data-cropmode="freeform">✂️ قص حر</button>
          <button type="button" class="wb-cbtn" data-cropmode="full">🖼️ كامل اللقطة</button>
          <button type="button" class="wb-cbtn" id="wb-crop-reset">↩️ مسح التحديد</button>
        </div>
        <div class="wb-crop-tools">
          <button type="button" class="wb-cbtn ok" id="wb-crop-insert">✅ إدراج في السبورة</button>
          <button type="button" class="wb-cbtn cancel" id="wb-crop-cancel">✕ إلغاء</button>
        </div>
      </div>
      <div class="wb-crop-stage" id="wb-crop-stage">
        <canvas id="wb-crop-canvas"></canvas>
      </div>
    `;
    document.body.appendChild(cropOverlayEl);
    cropCanvas = cropOverlayEl.querySelector('#wb-crop-canvas');
    cropCtx = cropCanvas.getContext('2d');

    cropOverlayEl.querySelectorAll('[data-cropmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cropMode = btn.getAttribute('data-cropmode');
        cropOverlayEl.querySelectorAll('[data-cropmode]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        if (cropMode === 'full' && cropSourceImg) {
          cropRect = { x: 0, y: 0, w: cropCanvas.width, h: cropCanvas.height };
          cropPoly = [];
        } else {
          cropRect = null;
          cropPoly = [];
        }
        drawCropPreview();
      });
    });

    cropOverlayEl.querySelector('#wb-crop-reset').addEventListener('click', function () {
      cropRect = null;
      cropPoly = [];
      drawCropPreview();
    });
    cropOverlayEl.querySelector('#wb-crop-cancel').addEventListener('click', function () {
      cropOverlayEl.classList.remove('open');
    });
    cropOverlayEl.querySelector('#wb-crop-insert').addEventListener('click', applyCropAndInsert);

    cropCanvas.addEventListener('pointerdown', function (e) {
      if (!cropSourceImg) return;
      if (cropMode === 'full') {
        cropMode = 'rect';
        cropOverlayEl.querySelectorAll('[data-cropmode]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-cropmode') === 'rect');
        });
      }
      const r = cropCanvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / (r.width || 1)) * cropCanvas.width;
      const py = ((e.clientY - r.top) / (r.height || 1)) * cropCanvas.height;
      cropActive = true;
      try { cropCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      if (cropMode === 'rect') {
        cropRect = { sx: px, sy: py, x: px, y: py, w: 0, h: 0 };
        cropPoly = [];
      } else {
        cropPoly = [{ x: px, y: py }];
        cropRect = null;
      }
      drawCropPreview();
    });

    cropCanvas.addEventListener('pointermove', function (e) {
      if (!cropActive) return;
      const r = cropCanvas.getBoundingClientRect();
      const px = Math.max(0, Math.min(cropCanvas.width, ((e.clientX - r.left) / (r.width || 1)) * cropCanvas.width));
      const py = Math.max(0, Math.min(cropCanvas.height, ((e.clientY - r.top) / (r.height || 1)) * cropCanvas.height));
      if (cropMode === 'rect' && cropRect) {
        cropRect.x = Math.min(cropRect.sx, px);
        cropRect.y = Math.min(cropRect.sy, py);
        cropRect.w = Math.abs(px - cropRect.sx);
        cropRect.h = Math.abs(py - cropRect.sy);
      } else if (cropMode === 'freeform') {
        cropPoly.push({ x: px, y: py });
      }
      drawCropPreview();
    });

    function finishCropDrag(e) {
      if (!cropActive) return;
      cropActive = false;
      try { cropCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      drawCropPreview();
    }
    cropCanvas.addEventListener('pointerup', finishCropDrag);
    cropCanvas.addEventListener('pointercancel', finishCropDrag);

    return cropOverlayEl;
  }

  function openCropperWithImage(imgEl) {
    ensureCropOverlay();
    cropSourceImg = imgEl;
    cropOverlayEl.classList.add('open');

    const stage = cropOverlayEl.querySelector('#wb-crop-stage');
    const stRect = stage.getBoundingClientRect();
    const maxW = Math.max(360, stRect.width - 24);
    const maxH = Math.max(260, stRect.height - 24);
    const nw = imgEl.naturalWidth || imgEl.width || 1280;
    const nh = imgEl.naturalHeight || imgEl.height || 720;
    cropScale = Math.min(maxW / nw, maxH / nh, 1);

    cropCanvas.width = Math.max(100, Math.round(nw * cropScale));
    cropCanvas.height = Math.max(100, Math.round(nh * cropScale));
    cropMode = 'rect';
    cropRect = null;
    cropPoly = [];
    cropOverlayEl.querySelectorAll('[data-cropmode]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cropmode') === 'rect');
    });
    drawCropPreview();
  }

  function drawCropPreview() {
    if (!cropCtx || !cropSourceImg) return;
    const w = cropCanvas.width, h = cropCanvas.height;
    cropCtx.clearRect(0, 0, w, h);
    cropCtx.drawImage(cropSourceImg, 0, 0, w, h);

    const hasRect = cropRect && cropRect.w > 6 && cropRect.h > 6;
    const hasPoly = cropPoly && cropPoly.length > 4;
    if (!hasRect && !hasPoly) return;

    cropCtx.save();
    cropCtx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    cropCtx.beginPath();
    cropCtx.rect(0, 0, w, h);
    if (hasRect) {
      cropCtx.rect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    } else if (hasPoly) {
      cropCtx.moveTo(cropPoly[0].x, cropPoly[0].y);
      for (let i = 1; i < cropPoly.length; i++) cropCtx.lineTo(cropPoly[i].x, cropPoly[i].y);
      cropCtx.closePath();
    }
    cropCtx.fill('evenodd');
    cropCtx.restore();

    cropCtx.save();
    cropCtx.strokeStyle = '#38bdf8';
    cropCtx.lineWidth = 2.5;
    cropCtx.setLineDash([7, 4]);
    cropCtx.beginPath();
    if (hasRect) {
      cropCtx.rect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    } else if (hasPoly) {
      cropCtx.moveTo(cropPoly[0].x, cropPoly[0].y);
      for (let i = 1; i < cropPoly.length; i++) cropCtx.lineTo(cropPoly[i].x, cropPoly[i].y);
      cropCtx.closePath();
    }
    cropCtx.stroke();
    cropCtx.restore();
  }

  function applyCropAndInsert() {
    if (!cropSourceImg) return;
    const inv = 1 / (cropScale || 1);
    const nw = cropSourceImg.naturalWidth || cropSourceImg.width;
    const nh = cropSourceImg.naturalHeight || cropSourceImg.height;
    const out = document.createElement('canvas');
    const octx = out.getContext('2d');

    if (cropMode === 'freeform' && cropPoly.length > 4) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      cropPoly.forEach(function (p) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      });
      const sx = Math.max(0, Math.round(minX * inv));
      const sy = Math.max(0, Math.round(minY * inv));
      const sw = Math.max(10, Math.min(nw - sx, Math.round((maxX - minX) * inv)));
      const sh = Math.max(10, Math.min(nh - sy, Math.round((maxY - minY) * inv)));
      out.width = sw;
      out.height = sh;
      octx.save();
      octx.beginPath();
      octx.moveTo((cropPoly[0].x * inv) - sx, (cropPoly[0].y * inv) - sy);
      for (let i = 1; i < cropPoly.length; i++) {
        octx.lineTo((cropPoly[i].x * inv) - sx, (cropPoly[i].y * inv) - sy);
      }
      octx.closePath();
      octx.clip();
      octx.drawImage(cropSourceImg, sx, sy, sw, sh, 0, 0, sw, sh);
      octx.restore();
    } else if (cropRect && cropRect.w > 6 && cropRect.h > 6) {
      const sx = Math.max(0, Math.round(cropRect.x * inv));
      const sy = Math.max(0, Math.round(cropRect.y * inv));
      const sw = Math.max(10, Math.min(nw - sx, Math.round(cropRect.w * inv)));
      const sh = Math.max(10, Math.min(nh - sy, Math.round(cropRect.h * inv)));
      out.width = sw;
      out.height = sh;
      octx.drawImage(cropSourceImg, sx, sy, sw, sh, 0, 0, sw, sh);
    } else {
      out.width = nw;
      out.height = nh;
      octx.drawImage(cropSourceImg, 0, 0);
    }

    lastCroppedCanvas = out;
    cropOverlayEl.classList.remove('open');
    insertCroppedCanvasToBoard(out);
  }

  function stampCanvasOnLocalBoard(srcCanvas) {
    if (!srcCanvas) return;
    initLocalBoard();
    resizeLocalCanvases();
    const stage = overlayEl.querySelector('#wb-local-stage');
    const st = stage.getBoundingClientRect();
    const maxW = Math.max(200, st.width * 0.78);
    const maxH = Math.max(160, st.height * 0.78);
    const ratio = Math.min(maxW / srcCanvas.width, maxH / srcCanvas.height, 1);
    const dw = Math.round(srcCanvas.width * ratio);
    const dh = Math.round(srcCanvas.height * ratio);
    const dx = Math.round((st.width - dw) / 2);
    const dy = Math.round((st.height - dh) / 2);
    drawCtx.save();
    drawCtx.globalCompositeOperation = 'source-over';
    drawCtx.globalAlpha = 1;
    drawCtx.drawImage(srcCanvas, dx, dy, dw, dh);
    drawCtx.restore();
    pushHistory();
  }

  function insertCroppedCanvasToBoard(srcCanvas) {
    if (!srcCanvas) return;
    if (activeMode === 'local') {
      stampCanvasOnLocalBoard(srcCanvas);
      showToastWithAction('تم إدراج اللقطة في السبورة الفورية ✓', null);
      return;
    }

    srcCanvas.toBlob(function (blob) {
      if (!blob) {
        switchMode('local');
        stampCanvasOnLocalBoard(srcCanvas);
        return;
      }
      let injected = false;
      try {
        const doc = iframeEl && iframeEl.contentDocument;
        const win = iframeEl && iframeEl.contentWindow;
        if (doc && win) {
          const file = new File([blob], 'whiteboard-capture.png', { type: 'image/png' });
          const dt = new DataTransfer();
          dt.items.add(file);
          const target = doc.querySelector('.tl-canvas') || doc.querySelector('.tl-container') || doc.body;
          if (target) {
            win.focus();
            const pasteEvt = new win.ClipboardEvent('paste', {
              bubbles: true,
              cancelable: true,
              clipboardData: dt
            });
            target.dispatchEvent(pasteEvt);
            const dropEvt = new win.DragEvent('drop', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt
            });
            target.dispatchEvent(dropEvt);
            injected = true;
          }
        }
      } catch (_) {}

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]).catch(function () {});
        }
      } catch (_) {}

      showToastWithAction(
        injected ? 'تم إرسال اللقطة إلى السبورة (أو اضغط Ctrl+V للصقها)' : 'اللقطة جاهزة — اضغط Ctrl+V أو أدرجها في السبورة الفورية',
        function () {
          hideToast();
          switchMode('local');
          setTimeout(function () { stampCanvasOnLocalBoard(srcCanvas); }, 80);
        }
      );
    }, 'image/png');
  }

  function showToastWithAction(msg, onUseLocal) {
    if (!toastEl) return;
    const msgEl = toastEl.querySelector('#wb-toast-msg');
    const retryBtn = toastEl.querySelector('#wb-toast-retry-tldraw');
    if (msgEl) msgEl.textContent = msg;
    if (retryBtn) {
      if (typeof onUseLocal === 'function') {
        retryBtn.style.display = 'inline-block';
        retryBtn.textContent = '⚡ إدراج بالسبورة الفورية';
        retryBtn.onclick = onUseLocal;
      } else {
        retryBtn.style.display = 'none';
      }
    }
    toastEl.classList.remove('hidden');
  }

  async function captureScreenToCropper() {
    if (snipMenuEl) snipMenuEl.classList.remove('open');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert('المتصفح الحالي لا يدعم التقاط الشاشة المباشر؛ يمكنك اختيار صورة من الجهاز.');
      overlayEl.querySelector('#wb-snip-file-input').click();
      return;
    }
    const wasOpen = overlayEl.classList.contains('open');
    overlayEl.style.visibility = 'hidden';
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { preferCurrentTab: true },
        audio: false
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      await new Promise(function (res) { setTimeout(res, 180); });

      const c = document.createElement('canvas');
      c.width = video.videoWidth || 1280;
      c.height = video.videoHeight || 720;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      stream.getTracks().forEach(function (t) { t.stop(); });

      overlayEl.style.visibility = 'visible';
      if (!wasOpen) overlayEl.classList.add('open');

      const img = new Image();
      img.onload = function () { openCropperWithImage(img); };
      img.src = c.toDataURL('image/png');
    } catch (err) {
      overlayEl.style.visibility = 'visible';
    }
  }

  function initScreenshotCropper() {
    snipMenuEl = overlayEl.querySelector('#wb-snip-menu');
    const snipBtn = overlayEl.querySelector('#wb-btn-snip');
    const fileInput = overlayEl.querySelector('#wb-snip-file-input');

    snipBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      snipMenuEl.classList.toggle('open');
    });
    overlayEl.addEventListener('click', function (e) {
      if (snipMenuEl && !snipMenuEl.contains(e.target) && e.target !== snipBtn) {
        snipMenuEl.classList.remove('open');
      }
    });
    overlayEl.querySelector('#wb-snip-screen').addEventListener('click', captureScreenToCropper);
    overlayEl.querySelector('#wb-snip-file').addEventListener('click', function () {
      snipMenuEl.classList.remove('open');
      fileInput.click();
    });
    fileInput.addEventListener('change', function () {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () { openCropperWithImage(img); };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(f);
      fileInput.value = '';
    });
  }

  // ================= Public API =================
  function open() {
    ensureOverlay();
    overlayEl.classList.add('open');
    isOpen = true;
    document.body.style.overflow = 'hidden';
    if (activeMode === 'local') {
      initLocalBoard();
      resizeLocalCanvases();
    } else {
      requestAnimationFrame(function () {
        loadFrame(false);
      });
    }
  }

  function close() {
    if (!overlayEl) return;
    overlayEl.classList.remove('open');
    isOpen = false;
    document.body.style.overflow = '';
  }

  function toggle() {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }

  function openInNewTab() {
    window.open(getWhiteboardUrl(false), '_blank', 'noopener');
  }

  window.WhiteboardManager = {
    open: open,
    close: close,
    toggle: toggle,
    openInNewTab: openInNewTab,
    switchMode: switchMode,
  };
})();
