/**
 * Whiteboard Manager (tldraw Integration) for Al-Raed Math Platform
 * Provides a full-screen interactive infinite canvas overlay with zero CSS conflicts.
 */
(function () {
  'use strict';

  const WHITEBOARD_URL = 'whiteboard/index.html';
  let overlayEl = null;
  let iframeEl = null;
  let isOpen = false;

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
        flex: 1;
        width: 100%;
        height: 100%;
        background: #ffffff;
      }
      .wb-iframe {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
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
        <iframe id="al-raed-whiteboard-iframe" class="wb-iframe" title="السبورة التفاعلية tldraw" allow="clipboard-read; clipboard-write"></iframe>
      </div>
    `;

    document.body.appendChild(overlayEl);
    iframeEl = overlayEl.querySelector('#al-raed-whiteboard-iframe');

    overlayEl.querySelector('#wb-btn-close').addEventListener('click', close);
    overlayEl.querySelector('#wb-btn-newtab').addEventListener('click', openInNewTab);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        close();
      }
    });

    return overlayEl;
  }

  function open() {
    ensureOverlay();
    if (!iframeEl.getAttribute('src')) {
      iframeEl.setAttribute('src', WHITEBOARD_URL);
    }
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
    window.open(WHITEBOARD_URL, '_blank', 'noopener');
  }

  window.WhiteboardManager = {
    open: open,
    close: close,
    toggle: toggle,
    openInNewTab: openInNewTab,
  };
})();
