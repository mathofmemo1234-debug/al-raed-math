/**
 * Whiteboard Manager (tldraw Integration) for Al-Raed Math Platform
 * Provides a full-screen interactive infinite canvas overlay with zero CSS conflicts.
 */
(function () {
  'use strict';

  const WHITEBOARD_PATH = 'whiteboard/index.html';
  let overlayEl = null;
  let iframeEl = null;
  let loaderEl = null;
  let errorEl = null;
  let loadTimer = null;
  let isOpen = false;
  let isReady = false;

  function getWhiteboardUrl(cacheBust) {
    try {
      const url = new URL(WHITEBOARD_PATH, document.baseURI);
      if (cacheBust) url.searchParams.set('_t', String(Date.now()));
      return url.href;
    } catch (_) {
      return cacheBust ? WHITEBOARD_PATH + '?_t=' + Date.now() : WHITEBOARD_PATH;
    }
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;

    const style = document.createElement('style');
    style.textContent = `
      .wb-overlay {
        position: fixed;
        inset: 0;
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
        gap: 12px;
        height: 48px;
        padding: 0 16px;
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
        font-size: 0.95rem;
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
        gap: 8px;
      }
      .wb-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        padding: 5px 12px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .wb-btn:hover {
        background: rgba(255, 255, 255, 0.24);
      }
      .wb-btn-close {
        background: rgba(239, 68, 68, 0.85);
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
      }
      .wb-state-box {
        position: absolute;
        inset: 0;
        z-index: 2;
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
        padding: 8px 18px;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
      }
      .wb-retry-btn:hover {
        background: #1e40af;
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
          <span class="wb-badge">tldraw</span>
        </div>
        <div class="wb-actions">
          <button type="button" class="wb-btn" id="wb-btn-reload" title="إعادة تحميل السبورة">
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
      <div class="wb-frame-wrap">
        <div id="wb-loader" class="wb-state-box">
          <div class="wb-spinner"></div>
          <div style="font-weight:800;font-size:1rem;">جاري تشغيل السبورة التفاعلية (tldraw)...</div>
          <div style="font-size:0.82rem;color:#64748b;">قد يستغرق التحميل بضع ثوانٍ عند الفتح لأول مرة</div>
        </div>
        <div id="wb-error" class="wb-state-box hidden">
          <div style="font-size:2rem;">⚠️</div>
          <div style="font-weight:800;font-size:1rem;">تعذر عرض السبورة داخل النافذة</div>
          <div style="font-size:0.85rem;color:#64748b;max-width:420px;">تأكد من اتصال الإنترنت أو اضغط تحديث لإعادة التحميل، أو افتحها في نافذة مستقلة.</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="wb-retry-btn" id="wb-btn-retry">🔄 إعادة المحاولة</button>
            <button type="button" class="wb-retry-btn" style="background:#0f172a;" id="wb-btn-error-newtab">↗️ فتح في نافذة مستقلة</button>
          </div>
        </div>
        <iframe id="al-raed-whiteboard-iframe" class="wb-iframe" title="السبورة التفاعلية tldraw" allow="clipboard-read; clipboard-write"></iframe>
      </div>
    `;

    document.body.appendChild(overlayEl);
    iframeEl = overlayEl.querySelector('#al-raed-whiteboard-iframe');
    loaderEl = overlayEl.querySelector('#wb-loader');
    errorEl = overlayEl.querySelector('#wb-error');

    overlayEl.querySelector('#wb-btn-close').addEventListener('click', close);
    overlayEl.querySelector('#wb-btn-newtab').addEventListener('click', openInNewTab);
    overlayEl.querySelector('#wb-btn-reload').addEventListener('click', function () {
      loadFrame(true);
    });
    overlayEl.querySelector('#wb-btn-retry').addEventListener('click', function () {
      loadFrame(true);
    });
    overlayEl.querySelector('#wb-btn-error-newtab').addEventListener('click', openInNewTab);

    iframeEl.addEventListener('load', function () {
      verifyMounted();
    });
    iframeEl.addEventListener('error', function () {
      showError();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        close();
      }
    });

    return overlayEl;
  }

  function showLoader() {
    isReady = false;
    if (loaderEl) loaderEl.classList.remove('hidden');
    if (errorEl) errorEl.classList.add('hidden');
  }

  function showError() {
    isReady = false;
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    if (loaderEl) loaderEl.classList.add('hidden');
    if (errorEl) errorEl.classList.remove('hidden');
  }

  function markReady() {
    isReady = true;
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    if (loaderEl) loaderEl.classList.add('hidden');
    if (errorEl) errorEl.classList.add('hidden');
  }

  function verifyMounted(attempt) {
    const step = attempt || 0;
    try {
      const doc = iframeEl && iframeEl.contentDocument;
      if (doc) {
        const title = String(doc.title || '').toLowerCase();
        if (title.includes('404') || title.includes('not found')) {
          showError();
          return;
        }
        const root = doc.getElementById('root');
        if (root && root.childElementCount > 0) {
          markReady();
          return;
        }
        if (step < 30) {
          setTimeout(function () { verifyMounted(step + 1); }, 300);
          return;
        }
        showError();
        return;
      }
    } catch (_) {
      // Cross-origin fallback: trust load event
    }
    markReady();
  }

  function loadFrame(forceReload) {
    if (!iframeEl) return;
    if (!forceReload && iframeEl.getAttribute('src') && isReady) return;
    showLoader();
    if (loadTimer) clearTimeout(loadTimer);
    loadTimer = setTimeout(function () {
      if (!isReady) showError();
    }, 15000);
    iframeEl.setAttribute('src', getWhiteboardUrl(Boolean(forceReload)));
  }

  function open() {
    ensureOverlay();
    loadFrame(false);
    overlayEl.classList.add('open');
    isOpen = true;
    document.body.style.overflow = 'hidden';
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
  };
})();
