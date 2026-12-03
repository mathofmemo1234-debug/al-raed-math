/**
 * ==========================================================================
 * منصة الرائد التعليمية الذكية للرياضيات
 * مولد الصفحات التفاعلية المستقلة لكل درس بصيغة HTML (Interactive HTML Lesson Generator)
 * ينتج ملفات HTML قائمة بذاتها تعمل دون اتصال (Offline-first) مع محاورة سقراطية
 * واختبار ذاتي تفاعلي مصحح آلياً وبطاقات الشرح الميداني الشامل
 * إشراف خبير الرياضيات: أ. محمد عبدالله جمعة
 * ==========================================================================
 */

(function (global) {
  'use strict';

  // Helper: Convert English digits to Eastern Arabic digits if needed
  function toEasternArabicNumerals(str) {
    if (str === null || str === undefined) return '';
    if (global.ArabicUtils && typeof global.ArabicUtils.toEasternDigits === 'function') {
      return global.ArabicUtils.toEasternDigits(str);
    }
    let s = String(str);
    s = s.replace(/(?<=[0-9٠-٩])\.(?=[0-9٠-٩])/g, '٫');
    return s.replace(/[0-9]/g, function (w) {
      return String.fromCharCode(0x0660 + parseInt(w, 10));
    });
  }

  function toWesternNumerals(str) {
    if (str === null || str === undefined) return '';
    if (global.ArabicUtils && typeof global.ArabicUtils.toWesternDigits === 'function') {
      return global.ArabicUtils.toWesternDigits(str);
    }
    return String(str)
      .replace(/٫/g, '.')
      .replace(/[٠-٩]/g, function (w) {
        return String(w.charCodeAt(0) - 0x0660);
      });
  }

  // Format clean math expression (No carets ^, clean superscripts, LTR math for secondary)
  function formatMathDisplay(text, isArabicNumerals) {
    if (text === null || text === undefined || text === '') return '';
    const res = String(text);
    if (global.ArabicUtils && typeof global.ArabicUtils.renderMathHtml === 'function') {
      return global.ArabicUtils.renderMathHtml(res, !isArabicNumerals);
    }
    if (!isArabicNumerals) {
      let w = toWesternNumerals(res);
      w = w.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^(\d+)/g, '^($1)');
      return escapeHtml(w);
    }
    let ar = res.replace(/\^([0-9٠-٩]+)/g, function (_, exp) {
      return '^' + toEasternArabicNumerals(exp);
    });
    ar = toEasternArabicNumerals(ar);
    const pows = [];
    ar = ar.replace(/([^\s^]+)\s*\^\s*([٠-٩]+)/g, function (_, b, e) {
      const ph = '___ARPOW_' + pows.length + '___';
      pows.push('<span class="ar-pow"><span class="ar-base">' + escapeHtml(b) + '</span><sup class="ar-exp">' + escapeHtml(e) + '</sup></span>');
      return ph;
    });
    ar = escapeHtml(ar);
    pows.forEach(function (tag, idx) {
      ar = ar.split('___ARPOW_' + idx + '___').join(tag);
    });
    return ar;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Check whether lesson belongs to primary or intermediate (requires Eastern Arabic numerals)
  function isArabicStageLesson(lesson) {
    if (!lesson) return true;
    if (lesson.gradeId === 'g1s' || lesson.gradeId === 'g2s' || lesson.gradeId === 'g3s' || lesson.stageId === 'secondary') return false;
    if (global.ArabicUtils && typeof global.ArabicUtils.isSecondaryStage === 'function' && global.ArabicUtils.isSecondaryStage(lesson)) {
      return false;
    }
    const lid = (lesson.id || '').toLowerCase();
    if (lid.startsWith('g1s') || lid.startsWith('g2s') || lid.startsWith('g3s') || lid.includes('sec')) {
      return false;
    }
    return true;
  }

  function getEffectiveConfig(overrideConfig) {
    if (overrideConfig) return overrideConfig;
    if (global.PrintAndHtmlManager && typeof global.PrintAndHtmlManager.getConfig === 'function') {
      return global.PrintAndHtmlManager.getConfig();
    }
    return {
      header: {
        enabled: true,
        showMinistryLogo: true,
        showSchoolLogo: true,
        customLogoDataUrl: '',
        ministry: 'المملكة العربية السعودية',
        department: 'وزارة التعليم',
        district: 'الإدارة العامة للتعليم',
        school: 'منصة الرائد التعليمية الذكية للرياضيات',
        teacher: 'أ. محمد عبدالله جمعة',
        principal: '',
        academicYear: '١٤٤٨ هـ',
        subtitle: 'نموذج تعليمي معتمد • مادة الرياضيات',
        showTopRibbon: false,
        showFooter: true,
        footerText: 'منصة الرائد التعليمية الذكية للرياضيات • إعداد وإشراف: أ. محمد عبدالله جمعة'
      },
      htmlExport: {
        showTopBar: true,
        showThemeToggle: true,
        showPrintBtn: true,
        showCopyLinkBtn: true,
        showOfficialHeader: true,
        showHeaderCard: true,
        showTeacherChip: true,
        showMetaChips: true,
        showRoadmap: true,
        sections: {
          objectives: true,
          socratic: true,
          explanation: true,
          pitfalls: true,
          quiz: true,
          closure: true
        },
        quizOptions: {
          showMcq: true,
          showTf: true,
          showEssay: true,
          showScoreBanner: true,
          showExplanations: true,
          showSolutionButtons: true
        },
        printSolutionsInHtml: false,
        showFooter: true
      }
    };
  }

  function isAdminUser() {
    return !!(
      global.FirebaseAuthManager &&
      typeof global.FirebaseAuthManager.isAdmin === 'function' &&
      global.FirebaseAuthManager.isAdmin()
    );
  }

  // Active live draft config while Admin is customizing inside the modal
  let activeModalConfig = null;
  let activeModalLessonId = null;
  let activePreviewBlobUrl = null;
  const _standaloneImageCache = Object.create(null);

  function toAbsoluteAssetUrl(src) {
    if (!src) return '';
    const clean = String(src).trim();
    if (!clean || /^data:/i.test(clean) || /^blob:/i.test(clean) || /^https?:\/\//i.test(clean)) {
      return clean;
    }
    if (typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol)) {
      try {
        return new URL(clean.replace(/^\/+/, ''), window.location.href).href;
      } catch (e) {
        return window.location.origin + '/' + clean.replace(/^\/+/, '');
      }
    }
    return clean;
  }

  function resolveStandaloneImageSrc(rawSrc, imageMap) {
    if (!rawSrc) return '';
    const clean = String(rawSrc).trim();
    if (!clean) return '';
    if (/^data:image\//i.test(clean)) return clean;
    if (imageMap && imageMap[clean]) return imageMap[clean];
    if (_standaloneImageCache[clean]) return _standaloneImageCache[clean];
    return toAbsoluteAssetUrl(clean);
  }

  function collectLessonImageSources(lesson) {
    const sources = [];
    const pushSrc = (val) => {
      const s = val ? String(val).trim() : '';
      if (s && sources.indexOf(s) === -1) sources.push(s);
    };
    if (!lesson || typeof lesson !== 'object') return sources;

    if (Array.isArray(lesson.figures)) {
      lesson.figures.forEach((fig) => {
        pushSrc(typeof fig === 'string' ? fig : (fig && (fig.image || fig.fig)));
      });
    }
    if (lesson.summary && Array.isArray(lesson.summary.examples)) {
      lesson.summary.examples.forEach((ex) => {
        if (ex) pushSrc(ex.image || ex.fig);
      });
    }
    const quiz = lesson.quiz || {};
    ['mcq', 'tf', 'essay'].forEach((kind) => {
      if (Array.isArray(quiz[kind])) {
        quiz[kind].forEach((q) => {
          if (q) pushSrc(q.image || q.fig);
        });
      }
    });
    return sources;
  }

  function fetchImageAsDataUrl(rawSrc) {
    const clean = rawSrc ? String(rawSrc).trim() : '';
    if (!clean) return Promise.resolve('');
    if (/^data:image\//i.test(clean)) return Promise.resolve(clean);
    if (_standaloneImageCache[clean]) return Promise.resolve(_standaloneImageCache[clean]);

    const absUrl = toAbsoluteAssetUrl(clean);
    const cacheAndReturn = (val) => {
      const finalVal = val || absUrl;
      if (finalVal && /^data:image\//i.test(finalVal)) {
        _standaloneImageCache[clean] = finalVal;
      }
      return finalVal;
    };

    if (typeof fetch === 'function' && typeof FileReader !== 'undefined' && /^https?:\/\//i.test(absUrl)) {
      return fetch(absUrl)
        .then((resp) => (resp && resp.ok ? resp.blob() : null))
        .then((blob) => {
          if (!blob) return '';
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(blob);
          });
        })
        .then((dataUrl) => cacheAndReturn(dataUrl))
        .catch(() => cacheAndReturn(''));
    }

    if (typeof Image !== 'undefined' && typeof document !== 'undefined') {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || img.width || 1;
            canvas.height = img.naturalHeight || img.height || 1;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            resolve(cacheAndReturn(canvas.toDataURL('image/png')));
          } catch (e) {
            resolve(absUrl);
          }
        };
        img.onerror = () => resolve(absUrl);
        img.src = absUrl;
      });
    }

    return Promise.resolve(absUrl);
  }

  async function resolveImagesMapForSources(sources) {
    const map = Object.assign({}, _standaloneImageCache);
    if (!sources || !sources.length) return map;
    const entries = await Promise.all(
      sources.map((src) => fetchImageAsDataUrl(src).then((resolved) => [src, resolved]))
    );
    entries.forEach(([src, resolved]) => {
      if (resolved) map[src] = resolved;
    });
    return map;
  }

  async function resolveLessonImagesMap(lesson) {
    return resolveImagesMapForSources(collectLessonImageSources(lesson));
  }

  function collectMultiLessonImageSources(lessons) {
    const seen = new Set();
    const list = [];
    (lessons || []).forEach((lesson) => {
      collectLessonImageSources(lesson).forEach((src) => {
        if (!seen.has(src)) {
          seen.add(src);
          list.push(src);
        }
      });
    });
    return list;
  }

  async function resolveMultiLessonImagesMap(lessons) {
    return resolveImagesMapForSources(collectMultiLessonImageSources(lessons));
  }

  function getMultiPortalExtraCss() {
    return `
    /* Multi-Lesson Interactive Portal Styles */
    .portal-hero-card {
      background: linear-gradient(135deg, rgba(29, 78, 216, 0.08), rgba(14, 165, 233, 0.05));
      border: 1.5px solid rgba(59, 130, 246, 0.28);
      border-top: 5px solid var(--primary);
      border-radius: 18px;
      padding: 20px 24px;
      margin-bottom: 18px;
      box-shadow: var(--card-shadow);
    }
    .portal-hero-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
      flex-wrap: wrap;
    }
    .portal-hero-title {
      font-size: 1.5rem;
      font-weight: 900;
      color: var(--primary);
      margin-bottom: 4px;
    }
    .portal-hero-sub {
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 600;
    }
    .portal-stats-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
    .portal-stat-pill {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .portal-progress-wrap {
      margin-top: 14px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 12px 14px;
    }
    .portal-progress-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.84rem;
      font-weight: 800;
      margin-bottom: 8px;
      gap: 8px;
      flex-wrap: wrap;
    }
    .portal-progress-bar {
      width: 100%;
      height: 11px;
      background: var(--border-color);
      border-radius: 999px;
      overflow: hidden;
    }
    .portal-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #2563eb, #10b981);
      border-radius: 999px;
      transition: width 0.35s ease;
    }
    .portal-reset-btn {
      background: transparent;
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      border-radius: 8px;
      padding: 3px 10px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }
    .portal-reset-btn:hover {
      border-color: var(--danger);
      color: var(--danger);
    }
    .portal-tabs-shell {
      position: sticky;
      top: 56px;
      z-index: 900;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 8px 10px;
      margin-bottom: 18px;
      box-shadow: var(--card-shadow);
    }
    .portal-tabs-scroll {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 2px;
    }
    .portal-lesson-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 13px;
      border-radius: 10px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-page);
      color: var(--text-main);
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      font-family: inherit;
      transition: all 0.2s ease;
    }
    .portal-lesson-tab:hover {
      border-color: var(--primary);
      background: var(--primary-light);
    }
    .portal-lesson-tab.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
      box-shadow: 0 3px 10px rgba(37, 99, 235, 0.28);
    }
    .portal-lesson-tab.completed:not(.active) {
      border-color: #10b981;
      background: var(--success-light);
    }
    .portal-lesson-tab.combo-tab {
      border-color: #f59e0b;
      background: rgba(245, 158, 11, 0.12);
      color: #b45309;
    }
    .portal-lesson-tab.combo-tab.active {
      background: linear-gradient(135deg, #d97706, #b45309);
      border-color: #b45309;
      color: #ffffff;
    }
    [data-theme="dark"] .portal-lesson-tab.combo-tab:not(.active) {
      color: #fbbf24;
    }
    .portal-tab-badge {
      font-size: 0.72rem;
      padding: 1px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.22);
      font-weight: 800;
    }
    .portal-lesson-tab:not(.active) .portal-tab-badge {
      background: var(--border-color);
      color: var(--text-muted);
    }
    .portal-lesson-tab.completed:not(.active) .portal-tab-badge {
      background: #10b981;
      color: #ffffff;
    }
    .portal-panel {
      display: none;
    }
    .portal-panel.active {
      display: block;
      animation: fadeIn 0.22s ease;
    }
    body.view-scroll .portal-panel {
      display: block !important;
      margin-bottom: 34px;
    }
    body.view-scroll .portal-lesson-nav {
      display: none;
    }
    .portal-lesson-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 12px 16px;
      margin-top: 10px;
      margin-bottom: 24px;
      box-shadow: var(--card-shadow);
    }
    .portal-nav-btn {
      padding: 8px 16px;
      border-radius: 10px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-page);
      color: var(--text-main);
      font-weight: 800;
      font-size: 0.84rem;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.2s ease;
    }
    .portal-nav-btn:hover:not(:disabled) {
      border-color: var(--primary);
      background: var(--primary-light);
    }
    .portal-nav-btn.primary {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }
    .portal-nav-btn.complete-btn.done {
      background: #10b981;
      border-color: #10b981;
      color: #ffffff;
    }
    .portal-nav-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .combo-source-chip {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      background: rgba(245, 158, 11, 0.14);
      color: #b45309;
      padding: 2px 9px;
      border-radius: 999px;
      margin-right: 6px;
    }
    [data-theme="dark"] .combo-source-chip {
      color: #fbbf24;
    }
    .combo-breakdown-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    .combo-breakdown-pill {
      font-size: 0.76rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
    @media print {
      .portal-tabs-shell, .portal-lesson-nav, .portal-view-btn, .portal-reset-btn {
        display: none !important;
      }
      .portal-panel {
        display: block !important;
        page-break-after: always;
      }
    }
    `;
  }

  function buildSharedStandaloneCss(printSolutionsInHtml, isMulti) {
    return `
    .katex, .sec-math .katex, .ltr-math .katex { direction: ltr !important; unicode-bidi: isolate !important; font-style: normal !important; font-weight: 400 !important; vertical-align: middle !important; }
    .ar-frac { display: inline-flex !important; flex-direction: column !important; align-items: center !important; vertical-align: middle !important; line-height: 1.08 !important; margin: 0 3px !important; font-weight: 700 !important; font-size: 0.92em !important; }
    .ar-frac-num { display: block !important; padding: 0 4px 2px 4px !important; border-bottom: 1.6px solid currentColor !important; text-align: center !important; }
    .ar-frac-den { display: block !important; padding: 2px 4px 0 4px !important; text-align: center !important; }
    .ar-mixed { display: inline-flex !important; flex-direction: row !important; direction: rtl !important; align-items: center !important; vertical-align: middle !important; white-space: nowrap !important; unicode-bidi: isolate !important; gap: 3px !important; margin: 0 3px !important; }
    .ar-mixed-whole { display: inline-block !important; font-weight: 700 !important; font-size: 1.08em !important; line-height: 1 !important; }
    .sec-exp { font-size: 0.72em !important; font-weight: 700 !important; font-style: normal !important; vertical-align: super !important; line-height: 0 !important; }
    .sec-matrix-container { display: inline-flex; align-items: stretch; vertical-align: middle; margin: 0 4px; direction: ltr !important; unicode-bidi: isolate; font-family: 'Cambria Math', 'Times New Roman', serif; line-height: 1.2; }
    .sec-det-container { border-left: 2px solid currentColor; border-right: 2px solid currentColor; padding: 2px 6px; }
    .sec-bracket-container { border-left: 2px solid currentColor; border-right: 2px solid currentColor; position: relative; padding: 2px 6px; }
    .sec-matrix-table { display: inline-flex; flex-direction: column; justify-content: center; gap: 4px; padding: 2px; }
    .sec-matrix-row { display: flex; justify-content: space-around; gap: 12px; }
    .sec-matrix-cell { min-width: 18px; text-align: center; white-space: nowrap; }
    :root {
      --primary: #1d4ed8;
      --primary-hover: #1e40af;
      --primary-light: #eff6ff;
      --accent: #f59e0b;
      --success: #10b981;
      --success-light: #ecfdf5;
      --danger: #ef4444;
      --danger-light: #fef2f2;
      --bg-page: #f8fafc;
      --bg-card: #ffffff;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --border-color: #e2e8f0;
      --card-shadow: 0 4px 18px rgba(15, 23, 42, 0.06);
      --font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Cairo", "Amiri", sans-serif;
    }

    [data-theme="dark"] {
      --primary: #3b82f6;
      --primary-hover: #60a5fa;
      --primary-light: #1e293b;
      --accent: #fbbf24;
      --success: #34d399;
      --success-light: #064e3b;
      --danger: #f87171;
      --danger-light: #7f1d1d;
      --bg-page: #0b0f19;
      --bg-card: #131c2e;
      --text-main: #f1f5f9;
      --text-muted: #94a3b8;
      --border-color: #27354f;
      --card-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      background: var(--bg-page);
      color: var(--text-main);
      font-family: var(--font-family);
      line-height: 1.7;
      direction: rtl;
      text-align: right;
      padding-bottom: 60px;
      transition: background 0.3s ease, color 0.3s ease;
    }

    /* Sticky Floating Interactive Action Bar */
    .top-action-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: rgba(19, 28, 46, 0.94);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1.5px solid rgba(255, 255, 255, 0.12);
      color: #ffffff;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.25);
    }

    .top-bar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 0.95rem;
    }

    .brand-badge {
      background: rgba(59, 130, 246, 0.3);
      border: 1px solid #60a5fa;
      color: #93c5fd;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.72rem;
      font-weight: 700;
    }

    .top-bar-tools {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .interactive-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      transition: all 0.2s ease;
      font-family: inherit;
      text-decoration: none;
    }

    .interactive-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-1px);
    }

    .interactive-btn.primary {
      background: #2563eb;
      border-color: #60a5fa;
    }
    .interactive-btn.primary:hover {
      background: #1d4ed8;
    }

    .interactive-btn.success {
      background: #059669;
      border-color: #34d399;
    }
    .interactive-btn.success:hover {
      background: #047857;
    }

    /* Container */
    .lesson-wrapper {
      max-width: 960px;
      margin: 24px auto;
      padding: 0 16px;
    }

    /* Header Card (Saudi Ministry Standard Style) */
    .header-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 18px;
      padding: 24px 28px;
      margin-bottom: 24px;
      box-shadow: var(--card-shadow);
      position: relative;
      overflow: hidden;
      border-top: 5px solid var(--primary);
    }

    .header-top-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
      gap: 16px;
      flex-wrap: wrap;
    }

    .header-titles h1 {
      font-size: 1.65rem;
      font-weight: 900;
      color: var(--primary);
      margin-bottom: 6px;
      letter-spacing: -0.5px;
    }

    .header-meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .meta-chip {
      background: var(--primary-light);
      color: var(--primary);
      padding: 4px 12px;
      border-radius: 14px;
      font-size: 0.8rem;
      font-weight: 700;
      border: 1px solid rgba(59, 130, 246, 0.2);
    }

    .meta-chip.teacher {
      background: #fef3c7;
      color: #b45309;
      border-color: #fde68a;
    }

    /* Quick Progress Roadmap */
    .lesson-roadmap-bar {
      display: flex;
      background: var(--bg-page);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 6px;
      gap: 6px;
      margin-top: 18px;
      overflow-x: auto;
    }

    .roadmap-step-pill {
      flex: 1;
      text-align: center;
      padding: 8px 10px;
      font-size: 0.78rem;
      font-weight: 800;
      border-radius: 8px;
      background: var(--bg-card);
      color: var(--text-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .roadmap-step-pill:hover, .roadmap-step-pill.active {
      background: var(--primary);
      color: #ffffff;
      transform: translateY(-1px);
    }

    /* Section Cards */
    .section-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 22px 24px;
      margin-bottom: 22px;
      box-shadow: var(--card-shadow);
      transition: border-color 0.25s ease;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid var(--border-color);
      padding-bottom: 12px;
      margin-bottom: 18px;
    }

    .section-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .section-time-badge {
      font-size: 0.75rem;
      background: var(--primary-light);
      color: var(--primary);
      padding: 3px 10px;
      border-radius: 12px;
      font-weight: 800;
    }

    /* Station 1: Objectives & Concepts */
    .obj-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 700px) {
      .obj-grid { grid-template-columns: 1fr; }
    }

    .obj-box {
      background: var(--bg-page);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 14px 18px;
    }

    .obj-box-title {
      font-weight: 800;
      font-size: 0.92rem;
      color: var(--primary);
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .obj-list {
      list-style-type: none;
      padding-right: 0;
    }

    .obj-list li {
      position: relative;
      padding-right: 20px;
      margin-bottom: 6px;
      font-size: 0.88rem;
      line-height: 1.6;
    }

    .obj-list li::before {
      content: "✓";
      position: absolute;
      right: 0;
      color: var(--success);
      font-weight: 900;
    }

    /* Station 2: Socratic Step-by-Step Interactive Engine */
    .socratic-container {
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.04) 0%, rgba(16, 185, 129, 0.04) 100%);
      border: 1.5px solid rgba(59, 130, 246, 0.25);
      border-radius: 14px;
      padding: 20px;
    }

    .socratic-step-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      transition: all 0.25s ease;
    }

    .socratic-step-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .socratic-step-badge {
      background: #3b82f6;
      color: #ffffff;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 800;
    }

    .socratic-q-text {
      font-size: 1.05rem;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 12px;
      line-height: 1.6;
    }

    .socratic-input-box {
      display: flex;
      gap: 8px;
      margin-top: 10px;
    }

    .socratic-student-input {
      flex: 1;
      height: 38px;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--bg-page);
      color: var(--text-main);
      padding: 0 12px;
      font-family: inherit;
      font-size: 0.88rem;
    }

    .socratic-reveal-btn {
      background: var(--primary);
      color: #ffffff;
      border: none;
      padding: 0 16px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
      transition: background 0.2s ease;
    }

    .socratic-reveal-btn:hover {
      background: var(--primary-hover);
    }

    .socratic-feedback-reveal {
      display: none;
      margin-top: 14px;
      background: var(--success-light);
      border: 1px solid rgba(16, 185, 129, 0.3);
      border-radius: 10px;
      padding: 14px 16px;
      animation: fadeIn 0.3s ease;
    }

    .socratic-feedback-reveal.show {
      display: block;
    }

    .socratic-feedback-title {
      font-weight: 800;
      color: var(--success);
      font-size: 0.88rem;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Station 3: Graduated Examples with Collapsible Steps */
    .example-card {
      background: var(--bg-page);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 14px;
    }

    .example-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .example-tier-tag {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 8px;
      background: #e0f2fe;
      color: #0369a1;
    }

    .example-tier-tag.tier-2 {
      background: #fef3c7;
      color: #b45309;
    }

    .example-tier-tag.tier-3 {
      background: #f3e8ff;
      color: #7e22ce;
    }

    .example-prompt {
      font-weight: 700;
      font-size: 0.98rem;
      margin-bottom: 10px;
      line-height: 1.6;
    }

    .solution-toggle-btn {
      background: transparent;
      border: 1px dashed var(--primary);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.82rem;
      padding: 6px 14px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    .solution-toggle-btn:hover {
      background: var(--primary-light);
    }

    .example-solution-box {
      display: none;
      margin-top: 12px;
      background: var(--bg-card);
      border: 1.5px solid var(--border-color);
      border-radius: 10px;
      padding: 14px 18px;
      border-right: 4px solid var(--primary);
      font-size: 0.9rem;
      line-height: 1.7;
    }

    .example-solution-box.show {
      display: block;
      animation: fadeIn 0.25s ease;
    }

    /* Station 4: Misconception Buster Cards */
    .pitfall-card {
      background: var(--danger-light);
      border: 1px solid rgba(239, 68, 68, 0.25);
      border-radius: 12px;
      padding: 14px 18px;
      margin-bottom: 12px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    @media (max-width: 600px) {
      .pitfall-card { grid-template-columns: 1fr; }
    }

    .pitfall-side.wrong {
      color: #b91c1c;
      font-size: 0.88rem;
    }

    .pitfall-side.correct {
      color: #047857;
      font-size: 0.88rem;
      border-right: 2px solid rgba(16, 185, 129, 0.4);
      padding-right: 12px;
    }

    /* Station 5: Interactive Self-Grading Quiz */
    .quiz-container {
      background: var(--bg-card);
    }

    .quiz-score-banner {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: #ffffff;
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
    }

    .quiz-item-card {
      background: var(--bg-page);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 16px;
      transition: all 0.25s ease;
    }

    .quiz-q-title {
      font-weight: 800;
      font-size: 0.8rem;
      margin-bottom: 8px;
      line-height: 1.55;
    }

    .quiz-opts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    @media (max-width: 600px) {
      .quiz-opts-grid { grid-template-columns: 1fr; }
    }

    .quiz-opt-label {
      background: var(--bg-card);
      border: 1.5px solid var(--border-color);
      border-radius: 8px;
      padding: 8px 12px;
      cursor: pointer;
      font-size: 0.74rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      transition: all 0.2s ease;
      user-select: none;
    }

    .quiz-opt-label:hover {
      border-color: var(--primary);
      background: var(--primary-light);
    }

    .quiz-opt-label.selected-correct {
      background: #d1fae5 !important;
      border-color: #10b981 !important;
      color: #065f46 !important;
      font-weight: 800;
    }

    .quiz-opt-label.selected-wrong {
      background: #fee2e2 !important;
      border-color: #ef4444 !important;
      color: #991b1b !important;
    }

    .quiz-explanation-box {
      display: none;
      margin-top: 10px;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      line-height: 1.6;
      background: var(--bg-card);
      border-right: 4px solid var(--primary);
    }

    .quiz-explanation-box.show {
      display: block;
      animation: fadeIn 0.25s ease;
    }

    /* Question & Lesson Figures */
    .q-figure-box {
      margin: 10px auto 14px auto;
      padding: 10px 12px;
      background: #ffffff;
      border: 1.5px solid var(--border-color);
      border-radius: 10px;
      text-align: center;
      max-width: 460px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
    }

    .q-figure-img {
      max-width: 100%;
      max-height: 260px;
      width: auto;
      height: auto;
      display: block;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 6px;
    }

    .q-figure-caption {
      margin-top: 6px;
      font-size: 0.8rem;
      color: #475569;
      font-weight: 600;
      line-height: 1.45;
    }

    .lesson-figures-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
      margin-top: 10px;
    }

    .lesson-figure-card {
      background: #ffffff;
      border: 1.5px solid var(--border-color);
      border-radius: 10px;
      padding: 10px;
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }

    .lesson-figure-card img {
      max-width: 100%;
      max-height: 190px;
      width: auto;
      height: auto;
      object-fit: contain;
      margin: 0 auto;
      border-radius: 6px;
    }

    .lesson-figure-caption {
      font-size: 0.78rem;
      color: #334155;
      font-weight: 600;
      line-height: 1.45;
    }

    /* Homework & Closure Card */
    .homework-box {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(217, 119, 6, 0.04) 100%);
      border: 1.5px solid rgba(245, 158, 11, 0.35);
      border-radius: 12px;
      padding: 16px 20px;
      margin-top: 16px;
    }

    .homework-title {
      font-weight: 800;
      color: #d97706;
      font-size: 0.95rem;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Official Letterhead Card */
    .official-letterhead-card {
      background: var(--bg-card);
      border: 1.5px solid var(--border-color);
      border-bottom: 3.5px solid var(--primary);
      border-radius: 16px;
      padding: 14px 18px;
      margin-bottom: 18px;
      box-shadow: var(--card-shadow);
    }
    .lh-table { width: 100%; border-collapse: collapse; }
    .lh-table td { vertical-align: middle; padding: 4px 8px; }
    .lh-right { width: 34%; text-align: right; font-weight: 800; font-size: 0.85rem; line-height: 1.55; color: var(--text-main); }
    .lh-center { width: 38%; text-align: center; }
    .lh-left { width: 28%; text-align: left; font-size: 0.82rem; line-height: 1.55; color: var(--text-muted); }
    .lh-title { font-size: 1.08rem; font-weight: 900; color: var(--primary); }
    .lh-sub { font-size: 0.8rem; color: var(--text-muted); font-weight: 700; margin-top: 3px; }
    .lh-school-logo { max-width: 90px; max-height: 58px; object-fit: contain; display: block; margin-right: auto; margin-bottom: 4px; }

    /* Print styling */
    @media print {
      .top-action-bar, .socratic-reveal-btn, .solution-toggle-btn, .quiz-score-banner, .lesson-roadmap-bar {
        display: none !important;
      }
      ${printSolutionsInHtml ? `
      .example-solution-box, .socratic-feedback-reveal, .quiz-explanation-box {
        display: block !important;
      }
      ` : ''}
      body { background: #fff !important; color: #000 !important; padding-bottom: 0 !important; }
      .section-card, .header-card, .official-letterhead-card { box-shadow: none !important; border: 1px solid #bbb !important; }
    }

    .sec-math, .ltr-math {
      direction: ltr !important;
      unicode-bidi: isolate !important;
      display: inline-block;
      font-family: 'Cambria Math', 'Times New Roman', serif;
      font-style: italic;
    }
    .sec-pow {
      display: inline-block !important;
      direction: ltr !important;
      unicode-bidi: isolate !important;
      vertical-align: baseline !important;
      margin: 0 !important;
      line-height: 1 !important;
    }
    .sec-pow .sec-base {
      font-family: 'Cambria Math', 'Times New Roman', serif;
      font-size: 1em;
    }
    .sec-pow .sec-exp {
      font-family: 'Cambria Math', 'Times New Roman', serif;
      font-size: 0.72em;
      font-weight: 700;
      font-style: normal;
      vertical-align: super;
      line-height: 0;
      margin-left: 1px;
    }
    .sec-sub {
      font-family: 'Cambria Math', 'Times New Roman', serif;
      font-size: 0.72em;
      font-style: normal;
      vertical-align: sub;
      line-height: 0;
    }
    .ar-pow {
      display: inline-flex;
      flex-direction: row;
      direction: rtl;
      align-items: flex-start;
      unicode-bidi: isolate;
      vertical-align: baseline;
      margin: 0 2px;
      line-height: 1;
    }
    .ar-base {
      display: inline-block;
      font-size: 1em;
      line-height: 1.15;
    }
    .ar-exp {
      display: inline-block;
      font-size: 0.65em;
      font-weight: 800;
      line-height: 1;
      transform: translateY(-0.45em);
      margin-right: 2px;
      margin-left: 1px;
    }
    .ar-sub {
      font-size: 0.72em;
      vertical-align: sub;
      line-height: 0;
    }
    ${isMulti ? getMultiPortalExtraCss() : ''}
  `;
  }

  function buildStandaloneHeadHtml(pageTitle, printSolutionsInHtml, isMulti) {
    return `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
  <title>${escapeHtml(pageTitle)} | منصة الرائد التعليمية</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>${buildSharedStandaloneCss(printSolutionsInHtml, isMulti)}</style>
</head>`;
  }

  function buildOfficialLetterheadHtml(cfg, centerTitleHtml, numFmt) {
    const hdr = cfg.header || {};
    const hx = cfg.htmlExport || {};
    if (hx.showOfficialHeader === false || hdr.enabled === false) return '';

    const rightLines = [hdr.ministry, hdr.department, hdr.district, hdr.school]
      .filter(v => v && String(v).trim())
      .map(v => `<div class="lh-line">${escapeHtml(numFmt(v))}</div>`)
      .join('');
    const leftLines = [];
    if (hdr.academicYear) leftLines.push(`<div><strong>العام الدراسي:</strong> ${escapeHtml(numFmt(hdr.academicYear))}</div>`);
    if (hdr.includeTeacher !== false && hdr.teacher) leftLines.push(`<div><strong>المعلم:</strong> ${escapeHtml(numFmt(hdr.teacher))}</div>`);
    if (hdr.includePrincipal !== false && hdr.principal) leftLines.push(`<div><strong>مدير المدرسة:</strong> ${escapeHtml(numFmt(hdr.principal))}</div>`);
    const schoolLogoHtml = (hdr.showSchoolLogo !== false && hdr.customLogoDataUrl)
      ? `<img src="${escapeHtml(hdr.customLogoDataUrl)}" alt="شعار المدرسة" class="lh-school-logo">`
      : '';

    return `
      <div class="official-letterhead-card" dir="rtl">
        <table class="lh-table" dir="rtl">
          <tr>
            <td class="lh-right">${rightLines}</td>
            <td class="lh-center">
              <div class="lh-title">${centerTitleHtml}</div>
              ${hdr.subtitle ? `<div class="lh-sub">${escapeHtml(numFmt(hdr.subtitle))}</div>` : ''}
            </td>
            <td class="lh-left">
              ${schoolLogoHtml}
              <div class="lh-meta">${leftLines.join('')}</div>
            </td>
          </tr>
        </table>
      </div>
    `;
  }

  function renderStandaloneFigure(rawImg, rawCap, imageMap, isArabicNum, numFmt) {
    const resolvedSrc = resolveStandaloneImageSrc(rawImg, imageMap);
    if (!resolvedSrc) return '';
    const cleanCap = rawCap ? String(rawCap).trim() : '';
    const formattedCap = cleanCap ? formatMathDisplay(cleanCap, isArabicNum) : '';
    const altText = cleanCap
      ? escapeHtml(numFmt(cleanCap.replace(/<[^>]+>/g, '').trim() || 'شكل توضيحي للسؤال'))
      : 'شكل توضيحي للسؤال';
    return `
      <div class="q-figure-box">
        <img class="q-figure-img" src="${escapeHtml(resolvedSrc)}" alt="${altText}" loading="lazy" />
        ${formattedCap ? `<div class="q-figure-caption">${formattedCap}</div>` : ''}
      </div>
    `;
  }

  function renderLessonContentParts(lesson, cfg, imageMap, scopeKey, opts) {
    const o = opts || {};
    const hdr = cfg.header || {};
    const hx = cfg.htmlExport || {};
    const secs = hx.sections || {};
    const qOpts = hx.quizOptions || {};

    const showObj = secs.objectives !== false;
    const showSoc = secs.socratic !== false;
    const showExp = secs.explanation !== false;
    const showPit = secs.pitfalls !== false;
    const showQuiz = secs.quiz !== false;
    const showCls = secs.closure !== false;

    const showMcq = qOpts.showMcq !== false;
    const showTf = qOpts.showTf !== false;
    const showEssay = qOpts.showEssay !== false;
    const showScoreBanner = qOpts.showScoreBanner !== false;
    const showExplanations = qOpts.showExplanations !== false;
    const showSolutionButtons = qOpts.showSolutionButtons !== false;

    const isArabicNum = isArabicStageLesson(lesson);
    const numFmt = (n) => isArabicNum ? toEasternArabicNumerals(n) : toWesternNumerals(n);

    let prep = null;
    if (global.LessonPrepManager && typeof global.LessonPrepManager.getLessonPrep === 'function') {
      prep = global.LessonPrepManager.getLessonPrep(lesson);
    }

    const quiz = lesson.quiz || { mcq: [], tf: [], essay: [] };
    const mcqs = showMcq ? (quiz.mcq || []) : [];
    const tfs = showTf ? (quiz.tf || []) : [];
    const essays = showEssay ? (quiz.essay || []) : [];

    const summary = lesson.summary || { concept: '', methods: [], golden_rule: '', examples: [] };
    const socratic = lesson.socratic || { introduction: '', dialogue: [], conclusion: '' };

    const isAssessment = !!(lesson.isAssessment || lesson.lessonType === 'mid-chapter-test' || lesson.lessonType === 'chapter-test' || /-(mid|test)$/.test(String(lesson.id || '')));
    const rawTitle = String(lesson.title || 'درس رياضيات');
    const lessonTitle = escapeHtml(numFmt(rawTitle));
    const lessonNumber = numFmt(lesson.number || '1');
    const lessonPages = numFmt(lesson.pages || 'غير محدد');
    const lessonHeadingText = isAssessment ? lessonTitle : `الدرس ${lessonNumber}: ${lessonTitle}`;

    let secCounter = 0;
    const secNum = {
      objectives: showObj ? ++secCounter : 0,
      socratic: showSoc ? ++secCounter : 0,
      explanation: showExp ? ++secCounter : 0,
      pitfalls: showPit ? ++secCounter : 0,
      quiz: showQuiz ? ++secCounter : 0,
      closure: showCls ? ++secCounter : 0
    };

    const lessonFiguresHtml = (Array.isArray(lesson.figures) && lesson.figures.length)
      ? lesson.figures.map((fig) => {
          const rawSrc = typeof fig === 'string' ? fig : ((fig && (fig.image || fig.fig)) || '');
          const resolvedSrc = resolveStandaloneImageSrc(rawSrc, imageMap);
          if (!resolvedSrc) return '';
          const rawCap = (typeof fig === 'object' && fig) ? (fig.caption || fig.imageCaption || '') : '';
          const formattedCap = rawCap ? formatMathDisplay(rawCap, isArabicNum) : '';
          const altText = rawCap
            ? escapeHtml(numFmt(String(rawCap).replace(/<[^>]+>/g, '').trim() || 'شكل تعليمي'))
            : 'شكل تعليمي';
          return `
            <div class="lesson-figure-card">
              <img src="${escapeHtml(resolvedSrc)}" alt="${altText}" loading="lazy" />
              ${formattedCap ? `<div class="lesson-figure-caption">${formattedCap}</div>` : ''}
            </div>
          `;
        }).filter(Boolean).join('')
      : '';

    const socraticSteps = (socratic.dialogue || []).map((step, idx) => ({
      stepNum: idx + 1,
      question: formatMathDisplay(step.question || '', isArabicNum),
      expectedAnswer: formatMathDisplay(step.expected_student_response || step.expectedAnswer || '', isArabicNum),
      socraticFeedback: formatMathDisplay(step.socratic_response || step.feedback || '', isArabicNum),
      pedagogicalGoal: formatMathDisplay(step.pedagogical_goal || step.goal || '', isArabicNum)
    }));

    const quizItems = [
      ...mcqs.map((q, idx) => ({
        type: 'mcq',
        id: `mcq_${idx}`,
        question: formatMathDisplay(q.q || q.question || '', isArabicNum),
        figureHtml: renderStandaloneFigure(q.image || q.fig || '', q.imageCaption || '', imageMap, isArabicNum, numFmt),
        options: (q.options || []).map(opt => formatMathDisplay(opt, isArabicNum)),
        answer: (q.correct !== undefined) ? q.correct : ((q.answer !== undefined) ? q.answer : 0),
        explanation: showExplanations ? formatMathDisplay(q.explanation || '', isArabicNum) : '',
        isArabicNum
      })),
      ...tfs.map((q, idx) => ({
        type: 'tf',
        id: `tf_${idx}`,
        question: formatMathDisplay(q.statement || q.q || q.question || '', isArabicNum),
        figureHtml: renderStandaloneFigure(q.image || q.fig || '', q.imageCaption || '', imageMap, isArabicNum, numFmt),
        options: ['صواب', 'خطأ'],
        answer: (q.is_true === true || q.answer === true) ? 0 : 1,
        explanation: showExplanations ? formatMathDisplay(q.explanation || '', isArabicNum) : '',
        isArabicNum
      }))
    ];

    const teacherDisplay = escapeHtml(numFmt(hdr.teacher || 'أ. محمد عبدالله جمعة'));
    const pfx = `${scopeKey}-`;

    const headerCardHtml = (hx.showHeaderCard !== false) ? `
      <div class="header-card">
        <div class="header-top-row">
          <div class="header-titles">
            ${o.isMulti ? `<div style="font-size:0.78rem; font-weight:800; color:var(--primary); margin-bottom:4px;">📘 الدرس رقم ${numFmt((o.lessonOrderIdx || 0) + 1)} من ${numFmt(o.totalCount || 1)}</div>` : ''}
            <h1>${lessonHeadingText}</h1>
            <p style="color:var(--text-muted); font-size:0.92rem;">
              صفحات الكتاب المدرسي: <strong>${lessonPages}</strong>
            </p>
          </div>
          ${(hx.showTeacherChip !== false && hdr.includeTeacher !== false && !o.isMulti) ? `
          <div>
            <span class="meta-chip teacher">🌟 إشراف: ${teacherDisplay}</span>
          </div>
          ` : ''}
        </div>

        ${(hx.showMetaChips !== false && !o.isMulti) ? `
        <div class="header-meta-row">
          <span class="meta-chip">${escapeHtml(numFmt(hdr.ministry || 'المملكة العربية السعودية'))} • ${escapeHtml(numFmt(hdr.department || 'وزارة التعليم'))}</span>
          <span class="meta-chip">المنهج السعودي المعتمد</span>
          ${showSoc ? '<span class="meta-chip">منصة سقراط التوليدية</span>' : ''}
          ${showQuiz ? '<span class="meta-chip">تقويم ذاتي تفاعلي فوري</span>' : ''}
        </div>
        ` : ''}

        ${hx.showRoadmap !== false ? `
        <nav class="lesson-roadmap-bar">
          ${showObj ? `<a href="#${pfx}sec-objectives" class="roadmap-step-pill">${numFmt(secNum.objectives)}. الأهداف والمفاهيم</a>` : ''}
          ${showSoc ? `<a href="#${pfx}sec-socratic" class="roadmap-step-pill">${numFmt(secNum.socratic)}. محاورة سقراط التفاعلية</a>` : ''}
          ${showExp ? `<a href="#${pfx}sec-explanation" class="roadmap-step-pill">${numFmt(secNum.explanation)}. الشرح والأمثلة المحلولة</a>` : ''}
          ${showPit ? `<a href="#${pfx}sec-pitfalls" class="roadmap-step-pill">${numFmt(secNum.pitfalls)}. فخاخ التفكير</a>` : ''}
          ${showQuiz ? `<a href="#${pfx}sec-quiz" class="roadmap-step-pill">${numFmt(secNum.quiz)}. الاختبار الذاتي الفوري</a>` : ''}
          ${showCls ? `<a href="#${pfx}sec-closure" class="roadmap-step-pill">${numFmt(secNum.closure)}. الغلق والواجب</a>` : ''}
        </nav>
        ` : ''}
      </div>
    ` : '';

    const objHtml = showObj ? `
      <section class="section-card" id="${pfx}sec-objectives">
        <div class="section-header">
          <div class="section-title">
            <span>🎯 ${numFmt(secNum.objectives)}. نواتج التعلم والمفاهيم والمصطلحات الأساسية</span>
          </div>
          <span class="section-time-badge">محطة الانطلاق</span>
        </div>
        <div class="obj-grid">
          <div class="obj-box">
            <div class="obj-box-title">🎯 نواتج التعلم المستهدفة (مخرجات الأداء)</div>
            <ul class="obj-list">
              ${(prep && prep.station1 && prep.station1.learning_outcomes && prep.station1.learning_outcomes.length)
                ? prep.station1.learning_outcomes.map(out => `<li>${formatMathDisplay(out, isArabicNum)}</li>`).join('')
                : `<li>أن يتعرف الطالب المفهوم الرياضي الأساسي لـ (${lessonTitle}) بدقة.</li>
                   <li>أن يطبق الإجراء الرياضي السليم في حل التمارين المتدرجة.</li>
                   <li>أن يوظف المفهوم في حل مواقف ومسائل من واقع الحياة.</li>`
              }
            </ul>
          </div>
          <div class="obj-box">
            <div class="obj-box-title">💡 المفاهيم والمصطلحات الرياضية الأساسية</div>
            <p style="font-size:0.9rem; line-height:1.7; margin-bottom:8px;">
              <strong>📌 الفكرة المركزية:</strong> ${formatMathDisplay(summary.concept || 'بناء المفهوم الرياضي بأسلوب برهاني وتطبيقي دقيق.', isArabicNum)}
            </p>
            <div style="font-size:0.86rem; color:var(--text-muted);">
              <strong>المصطلحات المحورية:</strong>
              ${(prep && prep.station1 && prep.station1.key_concepts && prep.station1.key_concepts.length)
                ? prep.station1.key_concepts.map(c => formatMathDisplay(c, isArabicNum)).join(' • ')
                : 'المصطلحات المعتمدة في كتاب الطالب'
              }
            </div>
          </div>
        </div>
      </section>
    ` : '';

    const socHtml = showSoc ? `
      <section class="section-card" id="${pfx}sec-socratic">
        <div class="section-header">
          <div class="section-title">
            <span>🏛️ ${numFmt(secNum.socratic)}. المحاورة السقراطية التفاعلية خطوة بخطوة (Socratic Dialogue)</span>
          </div>
          <span class="section-time-badge">تفكير استقصائي وتوليدي</span>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:16px;">
          ${formatMathDisplay(socratic.introduction || 'حاور الفكرة الرياضية عبر أسئلة سقراط المتتالية؛ فكر ملياً واكتب فكرتك ثم تحقق من توجيه سقراط:', isArabicNum)}
        </p>
        <div class="socratic-container">
          ${socraticSteps.length ? socraticSteps.map((step, idx) => `
            <div class="socratic-step-card" id="${pfx}socratic-card-${idx}">
              <div class="socratic-step-header">
                <span class="socratic-step-badge">السؤال السقراطي رقم ${numFmt(idx + 1)}</span>
                <span style="font-size:0.75rem; color:var(--text-muted);">${step.pedagogicalGoal ? ('الهدف: ' + step.pedagogicalGoal) : ''}</span>
              </div>
              <div class="socratic-q-text">${step.question}</div>
              <div class="socratic-input-box">
                <input type="text" class="socratic-student-input" id="${pfx}soc-in-${idx}" placeholder="اكتب استنتاجك أو إجابتك هنا...">
                ${showSolutionButtons ? `<button class="socratic-reveal-btn" onclick="revealSocraticFeedback('${scopeKey}', ${idx})">تحقق من تفكيرك 💡</button>` : ''}
              </div>
              ${showSolutionButtons ? `
              <div class="socratic-feedback-reveal" id="${pfx}soc-box-${idx}">
                <div class="socratic-feedback-title">
                  <span>🌟 تعليق وتوجيه سقراط الرياضي:</span>
                </div>
                <p style="font-size:0.92rem; line-height:1.7;">${step.socraticFeedback || step.expectedAnswer}</p>
              </div>
              ` : ''}
            </div>
          `).join('') : `
            <div style="padding:14px; text-align:center; color:var(--text-muted);">
              محاورة سقراطية استقصائية مباشرة لبناء المفهوم وقياس الجاهزية.
            </div>
          `}
        </div>
      </section>
    ` : '';

    const expHtml = showExp ? `
      <section class="section-card" id="${pfx}sec-explanation">
        <div class="section-header">
          <div class="section-title">
            <span>📖 ${numFmt(secNum.explanation)}. الشرح المتدرج والأمثلة المحلولة خطوة بخطوة</span>
          </div>
          <span class="section-time-badge">بناء المفهوم الرياضي</span>
        </div>
        ${summary.golden_rule ? `
          <div style="background:var(--primary-light); border:1px solid rgba(59, 130, 246, 0.3); border-radius:12px; padding:14px 18px; margin-bottom:18px;">
            <strong style="color:var(--primary); font-size:0.95rem;">🌟 القاعدة الذهبية / القانون المحوري:</strong>
            <p style="font-size:0.92rem; margin-top:4px;">${formatMathDisplay(summary.golden_rule, isArabicNum)}</p>
          </div>
        ` : ''}
        ${(summary.examples && summary.examples.length) ? summary.examples.map((ex, idx) => `
          <div class="example-card">
            <div class="example-header">
              <span class="example-tier-tag ${idx === 1 ? 'tier-2' : (idx >= 2 ? 'tier-3' : '')}">
                ${idx === 0 ? ('المستوى ' + numFmt(1) + ': مثال مباشر وتطبيق أولي') : (idx === 1 ? ('المستوى ' + numFmt(2) + ': مسألة تطبيقية ومتوسطة') : ('المستوى ' + numFmt(3) + ': تفكير عليا وربط بالواقع'))}
              </span>
              <span style="font-size:0.75rem; color:var(--text-muted);">مثال محلول ${numFmt(idx + 1)}</span>
            </div>
            <div class="example-prompt">${formatMathDisplay(ex.problem || ex.title || 'مسألة تدريبية', isArabicNum)}</div>
            ${renderStandaloneFigure(ex.image || ex.fig || '', ex.imageCaption || '', imageMap, isArabicNum, numFmt)}
            ${showSolutionButtons ? `
            <button class="solution-toggle-btn" onclick="toggleExampleSolution('${scopeKey}', ${idx})">
              <span>👁️ إظهار خطوات الحل والشرح الرياضي</span>
            </button>
            <div class="example-solution-box" id="${pfx}ex-sol-${idx}">
              <strong>خطوات الحل المنظم:</strong>
              <p style="margin-top:6px;">${formatMathDisplay(ex.solution || ex.steps || 'يتم تطبيق القاعدة الرياضية بالتعويض المباشر والتبسيط.', isArabicNum)}</p>
            </div>
            ` : ''}
          </div>
        `).join('') : `
          <div class="example-card">
            <div class="example-prompt">أمثلة الكتاب المدرسي المتدرجة وفق المنهج السعودي.</div>
          </div>
        `}
        ${lessonFiguresHtml ? `
          <div style="margin-top:16px;">
            <strong style="color:var(--primary); font-size:0.92rem; display:block;">🖼️ الأشكال والرسومات المعتمدة في الدرس:</strong>
            <div class="lesson-figures-grid">${lessonFiguresHtml}</div>
          </div>
        ` : ''}
      </section>
    ` : '';

    const pitHtml = showPit ? `
      <section class="section-card" id="${pfx}sec-pitfalls">
        <div class="section-header">
          <div class="section-title">
            <span>⚠️ ${numFmt(secNum.pitfalls)}. فخاخ التفكير ومعالجة الأخطاء الشائعة</span>
          </div>
          <span class="section-time-badge">وقاية ومعالجة فورية</span>
        </div>
        ${(prep && prep.station4 && prep.station4.common_errors && prep.station4.common_errors.length) ? prep.station4.common_errors.map((err, idx) => `
          <div class="pitfall-card">
            <div class="pitfall-side wrong">
              <strong>❌ الخطأ الشائع المتوقع (${numFmt(idx + 1)}):</strong>
              <p style="margin-top:4px;">${formatMathDisplay(err.error || err, isArabicNum)}</p>
            </div>
            <div class="pitfall-side correct">
              <strong>✓ التصويب الرياضي الدقيق:</strong>
              <p style="margin-top:4px;">${formatMathDisplay(err.correction || 'التأكيد على خطوات التفكير السليم ومراجعة المعطيات قبل الحل.', isArabicNum)}</p>
            </div>
          </div>
        `).join('') : `
          <div class="pitfall-card">
            <div class="pitfall-side wrong">
              <strong>❌ الخطأ المتوقع:</strong>
              <p>التسرع في إجراء العمليات دون مراعاة ترتيب الأولويات أو الخصائص الأساسية.</p>
            </div>
            <div class="pitfall-side correct">
              <strong>✓ الإجراء السليم:</strong>
              <p>التحقق من صحة الناتج بالتعويض العكسي واستخدام النماذج البصرية.</p>
            </div>
          </div>
        `}
      </section>
    ` : '';

    const quizHtml = showQuiz ? `
      <section class="section-card" id="${pfx}sec-quiz">
        <div class="section-header">
          <div class="section-title">
            <span>📝 ${numFmt(secNum.quiz)}. التقييم الذاتي التفاعلي الفوري</span>
          </div>
          <span class="section-time-badge">تصحيح إلكتروني لحظي</span>
        </div>
        ${(showScoreBanner && quizItems.length) ? `
        <div class="quiz-score-banner" id="${pfx}quiz-score-banner">
          <div>
            <div style="font-weight:900; font-size:1.1rem;">لوحة التقييم الفوري للطالب</div>
            <div style="font-size:0.85rem; opacity:0.9;">أجب عن الأسئلة الموضوعية وتعرف على درجتك فوراً</div>
          </div>
          <div style="text-align:left;">
            <span style="font-size:1.6rem; font-weight:900;" id="${pfx}score-display">${numFmt(0)} / ${numFmt(quizItems.length)}</span>
          </div>
        </div>
        ` : ''}
        ${quizItems.length ? `
        <div class="quiz-container">
          ${quizItems.map((q, qIdx) => `
            <div class="quiz-item-card" id="${pfx}q-card-${qIdx}">
              <div class="quiz-q-title">
                <span style="color:var(--primary); font-weight:900;">س ${numFmt(qIdx + 1)}:</span>
                ${q.question}
              </div>
              ${q.figureHtml || ''}
              <div class="quiz-opts-grid">
                ${q.options.map((opt, oIdx) => `
                  <div class="quiz-opt-label" id="${pfx}opt-lbl-${qIdx}-${oIdx}" onclick="handleQuizAnswer('${scopeKey}', ${qIdx}, ${oIdx})">
                    <span style="font-weight:800; font-size:0.8rem; color:var(--text-muted); width:20px;">(${q.type === 'mcq' ? (isArabicNum ? (['أ', 'ب', 'ج', 'د'][oIdx] || numFmt(oIdx + 1)) : (['A', 'B', 'C', 'D'][oIdx] || numFmt(oIdx + 1))) : numFmt(oIdx + 1)})</span>
                    <span>${opt}</span>
                  </div>
                `).join('')}
              </div>
              ${showExplanations ? `
              <div class="quiz-explanation-box" id="${pfx}q-exp-${qIdx}">
                <strong>💡 الشرح والتفسير الرياضي:</strong>
                <p style="margin-top:4px;">${q.explanation || 'الإجابة الصحيحة مبنية على التطبيق المباشر لقواعد الدرس.'}</p>
              </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        ${essays.length ? `
          <div style="margin-top:28px; padding-top:20px; border-top:1px dashed var(--border-color);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
              <div style="font-weight:900; font-size:1.05rem; color:var(--primary);">
                <span>✍️ المسائل المقالية والتحليلية (${numFmt(essays.length)} مسائل)</span>
              </div>
              <span style="font-size:0.8rem; background:rgba(124,58,237,0.1); color:#7c3aed; padding:3px 10px; border-radius:12px; font-weight:700;">
                حل كتابي ونموذج إجابة
              </span>
            </div>
            <div style="display:flex; flex-direction:column; gap:14px;">
              ${essays.map((es, eIdx) => `
                <div class="quiz-item-card" style="border-right:4px solid #7c3aed;">
                  <div class="quiz-q-title">
                    <span style="color:#7c3aed; font-weight:900;">مسألة ${numFmt(eIdx + 1)}:</span>
                    ${formatMathDisplay(es.q || es.question || '', isArabicNum)}
                  </div>
                  ${renderStandaloneFigure(es.image || es.fig || '', es.imageCaption || '', imageMap, isArabicNum, numFmt)}
                  <div style="margin:12px 0 8px;">
                    <textarea class="socratic-student-input" style="width:100%; min-height:70px; resize:vertical; font-family:inherit; padding:10px 14px; border:1px solid var(--border-color); border-radius:8px; background:var(--bg-card); color:var(--text-main);" placeholder="اكتب خطوات الحل أو الناتج هنا للتفكير الذاتي..."></textarea>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    ${showSolutionButtons ? `
                    <button type="button" class="solution-toggle-btn" onclick="toggleEssaySolution('${scopeKey}', ${eIdx})">
                      <span>👁️ إظهار نموذج الحل والتفسير الرياضي</span>
                    </button>
                    ` : '<span></span>'}
                    <span style="font-size:0.8rem; color:var(--text-muted); font-weight:700;">درجة السؤال: ${escapeHtml((global.ArabicUtils && typeof global.ArabicUtils.formatMark === 'function') ? global.ArabicUtils.formatMark(es.marks || 2, !isArabicNum) : (numFmt(es.marks || 2) + ' درجات'))}</span>
                  </div>
                  ${showSolutionButtons ? `
                  <div class="socratic-feedback-reveal" id="${pfx}essay-sol-${eIdx}">
                    <div class="socratic-feedback-title" style="color:#7c3aed;">
                      <span>✓ نموذج الحل والخطوات المعتمدة:</span>
                    </div>
                    <p style="font-size:0.92rem; line-height:1.7; margin-top:4px;">${formatMathDisplay(es.ans || es.answer || 'الحل مبني على تطبيق الخطوات الأربع وقواعد الدرس بدقة.', isArabicNum)}</p>
                  </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    ` : '';

    const clsHtml = showCls ? `
      <section class="section-card" id="${pfx}sec-closure">
        <div class="section-header">
          <div class="section-title">
            <span>🏁 ${numFmt(secNum.closure)}. الغلق والواجب المنزلي وسؤال التحدي</span>
          </div>
          <span class="section-time-badge">تثبيت واستدامة التعلم</span>
        </div>
        <div style="background:var(--bg-page); border:1px solid var(--border-color); border-radius:12px; padding:16px 20px; margin-bottom:14px;">
          <strong style="color:var(--primary); font-size:0.95rem;">📌 ملخص الغلق المحوري:</strong>
          <p style="font-size:0.92rem; margin-top:6px; line-height:1.7;">
            ${(prep && prep.station6 && prep.station6.closure_activity) ? formatMathDisplay(prep.station6.closure_activity, isArabicNum) : 'يربط الطالب بين نواتج التعلم المستهدفة والتطبيقات الحياتية للدرس في جملة ختامية برهانية.'}
          </p>
        </div>
        <div class="homework-box">
          <div class="homework-title">
            <span>🏠 الواجب المنزلي ومهمة التمايز الرياضي:</span>
          </div>
          <div style="font-size:0.9rem; line-height:1.7;">
            ${(prep && prep.station6 && prep.station6.homework_exercises) ? `
              <div style="margin-bottom:6px;"><strong>المستوى الأساسي:</strong> ${formatMathDisplay(prep.station6.homework_exercises.basic || 'تمارين الكتاب المباشرة', isArabicNum)}</div>
              <div style="margin-bottom:6px;"><strong>المستوى المتوسط:</strong> ${formatMathDisplay(prep.station6.homework_exercises.intermediate || 'مسائل مهارات التفكير', isArabicNum)}</div>
              <div><strong>سؤال التحدي والإثراء:</strong> ${formatMathDisplay(prep.station6.homework_exercises.advanced || 'مسألة تفكير عليا مفتوحة', isArabicNum)}</div>
            ` : `
              <div>تمارين كتاب الطالب المقابلة لصفحات الدرس (${lessonPages}).</div>
            `}
          </div>
        </div>
      </section>
    ` : '';

    return {
      lessonId: String(lesson.id || ''),
      scopeKey,
      rawTitle,
      lessonTitle,
      lessonNumber,
      lessonPages,
      isAssessment,
      lessonHeadingText,
      isArabicNum,
      quizItems,
      examplesCount: (summary.examples || []).length,
      socraticCount: socraticSteps.length,
      essaysCount: essays.length,
      html: headerCardHtml + objHtml + socHtml + expHtml + pitHtml + quizHtml + clsHtml
    };
  }

  function buildCombinedQuizItems(renderedLessons, maxPerLesson) {
    const cap = Math.max(1, Math.min(8, Number(maxPerLesson) || 2));
    const combo = [];
    (renderedLessons || []).forEach((rl, lIdx) => {
      const pool = rl.quizItems || [];
      for (let i = 0; i < Math.min(cap, pool.length); i++) {
        const q = pool[i];
        combo.push(Object.assign({}, q, {
          sourceLessonIdx: lIdx,
          sourceLessonTitle: rl.lessonHeadingText
        }));
      }
    });
    return combo;
  }

  function renderCombinedQuizPanelHtml(comboItems, renderedLessons, cfg, isArabicPortal) {
    if (!comboItems || !comboItems.length) return '';
    const numFmt = (n) => isArabicPortal ? toEasternArabicNumerals(n) : toWesternNumerals(n);
    const qOpts = (cfg.htmlExport && cfg.htmlExport.quizOptions) || {};
    const showExplanations = qOpts.showExplanations !== false;
    const pfx = 'combo-';

    return `
      <section class="section-card" id="sec-combined-quiz">
        <div class="section-header">
          <div class="section-title">
            <span>🏆 الاختبار التجميعي الشامل لجميع الدروس المختارة</span>
          </div>
          <span class="section-time-badge">${numFmt(comboItems.length)} سؤال من ${numFmt(renderedLessons.length)} دروس</span>
        </div>

        <div class="quiz-score-banner" id="combo-quiz-score-banner" style="background:linear-gradient(135deg, #b45309, #d97706); flex-direction:column; align-items:stretch; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <div style="font-weight:900; font-size:1.15rem;">🏆 نتيجة الاختبار التجميعي الشامل</div>
              <div style="font-size:0.84rem; opacity:0.95;" id="combo-mastery-text">أجب عن الأسئلة لاختبار إتقانك الشامل لكل دروس الحقيبة</div>
            </div>
            <div style="text-align:left;">
              <span style="font-size:1.65rem; font-weight:900;" id="combo-score-display">${numFmt(0)} / ${numFmt(comboItems.length)}</span>
            </div>
          </div>
          <div class="combo-breakdown-grid" id="combo-breakdown-grid">
            ${renderedLessons.map((rl, idx) => {
              const countForLesson = comboItems.filter(it => it.sourceLessonIdx === idx).length;
              if (!countForLesson) return '';
              return `<span class="combo-breakdown-pill" id="combo-lesson-pill-${idx}">${rl.lessonTitle}: ${numFmt(0)}/${numFmt(countForLesson)}</span>`;
            }).join('')}
          </div>
        </div>

        <div class="quiz-container">
          ${comboItems.map((q, qIdx) => {
            const qNumFmt = (n) => q.isArabicNum ? toEasternArabicNumerals(n) : toWesternNumerals(n);
            return `
              <div class="quiz-item-card" id="${pfx}q-card-${qIdx}">
                <div class="quiz-q-title">
                  <span style="color:#b45309; font-weight:900;">س ${qNumFmt(qIdx + 1)}:</span>
                  <span class="combo-source-chip">📘 ${q.sourceLessonTitle}</span>
                  ${q.question}
                </div>
                ${q.figureHtml || ''}
                <div class="quiz-opts-grid">
                  ${q.options.map((opt, oIdx) => `
                    <div class="quiz-opt-label" id="${pfx}opt-lbl-${qIdx}-${oIdx}" onclick="handleQuizAnswer('combo', ${qIdx}, ${oIdx})">
                      <span style="font-weight:800; font-size:0.8rem; color:var(--text-muted); width:20px;">(${q.type === 'mcq' ? (q.isArabicNum ? (['أ', 'ب', 'ج', 'د'][oIdx] || qNumFmt(oIdx + 1)) : (['A', 'B', 'C', 'D'][oIdx] || qNumFmt(oIdx + 1))) : qNumFmt(oIdx + 1)})</span>
                      <span>${opt}</span>
                    </div>
                  `).join('')}
                </div>
                ${showExplanations ? `
                <div class="quiz-explanation-box" id="${pfx}q-exp-${qIdx}">
                  <strong>💡 الشرح والتفسير الرياضي:</strong>
                  <p style="margin-top:4px;">${q.explanation || 'الإجابة الصحيحة مبنية على القاعدة الأساسية في هذا الدرس.'}</p>
                </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function buildSharedInteractiveEngineScript(engineOpts) {
    const registryPayload = {};
    (engineOpts.scopeEntries || []).forEach((entry) => {
      registryPayload[entry.scopeKey] = {
        isArabic: !!entry.isArabicNum,
        lessonIdx: (entry.lessonIdx !== undefined) ? entry.lessonIdx : -1,
        items: (entry.quizItems || []).map((it) => ({
          type: it.type,
          id: it.id,
          answer: it.answer,
          srcLesson: (it.sourceLessonIdx !== undefined) ? it.sourceLessonIdx : undefined
        }))
      };
    });

    const isMulti = !!engineOpts.isMulti;
    const isArabicPortal = !!engineOpts.isArabicPortal;
    const trackProgress = engineOpts.trackProgress !== false;
    const storageKey = String(engineOpts.storageKey || 'alraed_bundle_default');
    const totalLessons = Number(engineOpts.totalLessons || 1);
    const initialViewMode = engineOpts.initialViewMode === 'scroll' ? 'scroll' : 'tabs';

    return `
  <script>
    function togglePageTheme() {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('alraed_standalone_theme', next); } catch(e){}
    }
    try {
      const savedTheme = localStorage.getItem('alraed_standalone_theme');
      if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
    } catch(e){}

    function revealSocraticFeedback(scopeKey, stepIdx) {
      const box = document.getElementById(scopeKey + '-soc-box-' + stepIdx);
      if (box) box.classList.toggle('show');
    }

    function toggleExampleSolution(scopeKey, idx) {
      const box = document.getElementById(scopeKey + '-ex-sol-' + idx);
      if (box) box.classList.toggle('show');
    }

    function toggleEssaySolution(scopeKey, idx) {
      const box = document.getElementById(scopeKey + '-essay-sol-' + idx);
      if (box) box.classList.toggle('show');
    }

    const QUIZ_REGISTRY = ${JSON.stringify(registryPayload)};
    const USER_ANSWERS = {};
    const IS_MULTI_PORTAL = ${isMulti};
    const PORTAL_ARABIC_NUM = ${isArabicPortal};
    const TRACK_PROGRESS = ${trackProgress};
    const BUNDLE_STORAGE_KEY = ${JSON.stringify(storageKey)};
    const TOTAL_LESSONS = ${totalLessons};
    const COMPLETED_LESSONS = {};
    let ACTIVE_PANEL = ${isMulti ? "'l0'" : "'main'"};
    let CURRENT_VIEW_MODE = ${JSON.stringify(initialViewMode)};

    function formatScopedNum(n, isAr) {
      if (!isAr) {
        return String(n).replace(/٫/g, '.').replace(/[\\u0660-\\u0669]/g, w => String(w.charCodeAt(0) - 0x0660));
      }
      return String(n)
        .replace(/(?<=[0-9\\u0660-\\u0669])\\.(?=[0-9\\u0660-\\u0669])/g, '٫')
        .replace(/[0-9]/g, w => String.fromCharCode(0x0660 + parseInt(w, 10)));
    }

    function handleQuizAnswer(scopeKey, qIdx, optIdx) {
      const entry = QUIZ_REGISTRY[scopeKey];
      if (!entry || !entry.items || !entry.items[qIdx]) return;
      if (!USER_ANSWERS[scopeKey]) USER_ANSWERS[scopeKey] = {};
      if (USER_ANSWERS[scopeKey][qIdx] !== undefined) return;

      USER_ANSWERS[scopeKey][qIdx] = optIdx;
      const q = entry.items[qIdx];
      const isCorrect = (optIdx === q.answer);
      const pfx = scopeKey + '-';

      const selectedLbl = document.getElementById(pfx + 'opt-lbl-' + qIdx + '-' + optIdx);
      if (selectedLbl) selectedLbl.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
      if (!isCorrect) {
        const correctLbl = document.getElementById(pfx + 'opt-lbl-' + qIdx + '-' + q.answer);
        if (correctLbl) correctLbl.classList.add('selected-correct');
      }
      const exp = document.getElementById(pfx + 'q-exp-' + qIdx);
      if (exp) exp.classList.add('show');

      updateScopeScore(scopeKey);
      savePortalState();
    }

    function updateScopeScore(scopeKey) {
      const entry = QUIZ_REGISTRY[scopeKey];
      if (!entry) return;
      const ansMap = USER_ANSWERS[scopeKey] || {};
      let correct = 0;
      let answered = 0;
      entry.items.forEach((q, idx) => {
        if (ansMap[idx] !== undefined) {
          answered++;
          if (ansMap[idx] === q.answer) correct++;
        }
      });

      const scoreEl = document.getElementById(scopeKey + '-score-display');
      if (scoreEl) {
        scoreEl.textContent = formatScopedNum(correct, entry.isArabic) + ' / ' + formatScopedNum(entry.items.length, entry.isArabic);
      }

      if (IS_MULTI_PORTAL && scopeKey === 'combo') {
        updateCombinedBreakdown(entry, ansMap, correct, answered);
      } else if (IS_MULTI_PORTAL && entry.lessonIdx >= 0) {
        const tabBadge = document.getElementById('tab-badge-' + entry.lessonIdx);
        if (tabBadge && !COMPLETED_LESSONS[entry.lessonIdx]) {
          tabBadge.textContent = formatScopedNum(correct, entry.isArabic) + '/' + formatScopedNum(entry.items.length, entry.isArabic);
        }
        if (entry.items.length > 0 && answered === entry.items.length && !COMPLETED_LESSONS[entry.lessonIdx]) {
          COMPLETED_LESSONS[entry.lessonIdx] = true;
          refreshProgressDashboard();
        }
      }
    }

    function updateCombinedBreakdown(entry, ansMap, correct, answered) {
      const total = entry.items.length || 1;
      const pct = Math.round((correct / total) * 100);
      const masteryEl = document.getElementById('combo-mastery-text');
      if (masteryEl && answered > 0) {
        let gradeText = 'تحتاج مراجعة إضافية 📖';
        if (pct >= 90) gradeText = 'ممتاز 🌟 إتقان متميز';
        else if (pct >= 75) gradeText = 'جيد جداً 👏 أداء قوي';
        else if (pct >= 60) gradeText = 'جيد 👍 واصل التقدم';
        masteryEl.textContent = 'أجبت عن ' + formatScopedNum(answered, PORTAL_ARABIC_NUM) + ' من ' + formatScopedNum(total, PORTAL_ARABIC_NUM) + ' • نسبة الإتقان: ' + formatScopedNum(pct, PORTAL_ARABIC_NUM) + '% — ' + gradeText;
      }

      const byLesson = {};
      entry.items.forEach((q, idx) => {
        if (q.srcLesson === undefined) return;
        if (!byLesson[q.srcLesson]) byLesson[q.srcLesson] = { c: 0, t: 0 };
        byLesson[q.srcLesson].t++;
        if (ansMap[idx] === q.answer) byLesson[q.srcLesson].c++;
      });

      Object.keys(byLesson).forEach((lIdx) => {
        const pill = document.getElementById('combo-lesson-pill-' + lIdx);
        if (!pill) return;
        const labelPrefix = (pill.textContent.split(':')[0] || '').trim();
        const lEntry = QUIZ_REGISTRY['l' + lIdx];
        const useAr = lEntry ? lEntry.isArabic : PORTAL_ARABIC_NUM;
        pill.textContent = labelPrefix + ': ' + formatScopedNum(byLesson[lIdx].c, useAr) + '/' + formatScopedNum(byLesson[lIdx].t, useAr);
      });
    }

    function switchLessonTab(panelKey) {
      if (!IS_MULTI_PORTAL) return;
      ACTIVE_PANEL = panelKey;
      document.querySelectorAll('.portal-panel').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-panel') === panelKey);
      });
      document.querySelectorAll('.portal-lesson-tab').forEach((t) => {
        t.classList.toggle('active', t.getAttribute('data-panel') === panelKey);
      });
      const targetPanel = document.querySelector('.portal-panel[data-panel="' + panelKey + '"]');
      if (targetPanel) {
        if (CURRENT_VIEW_MODE === 'scroll') {
          targetPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
      savePortalState();
    }

    function setPortalViewMode(mode) {
      if (!IS_MULTI_PORTAL) return;
      CURRENT_VIEW_MODE = (mode === 'scroll') ? 'scroll' : 'tabs';
      document.body.classList.toggle('view-scroll', CURRENT_VIEW_MODE === 'scroll');
      const btn = document.getElementById('portal-view-toggle-btn');
      if (btn) {
        btn.innerHTML = CURRENT_VIEW_MODE === 'scroll' ? '🗂️ وضع درس بدرس' : '📜 عرض جميع الدروس';
      }
      savePortalState();
    }

    function toggleLessonComplete(lessonIdx) {
      if (!IS_MULTI_PORTAL) return;
      COMPLETED_LESSONS[lessonIdx] = !COMPLETED_LESSONS[lessonIdx];
      refreshProgressDashboard();
      savePortalState();
    }

    function refreshProgressDashboard() {
      if (!IS_MULTI_PORTAL) return;
      let doneCount = 0;
      for (let i = 0; i < TOTAL_LESSONS; i++) {
        const isDone = !!COMPLETED_LESSONS[i];
        if (isDone) doneCount++;
        const tabEl = document.querySelector('.portal-lesson-tab[data-panel="l' + i + '"]');
        if (tabEl) tabEl.classList.toggle('completed', isDone);
        const badgeEl = document.getElementById('tab-badge-' + i);
        if (badgeEl) {
          if (isDone) {
            badgeEl.textContent = '✓';
          } else {
            const qEntry = QUIZ_REGISTRY['l' + i];
            const ansMap = USER_ANSWERS['l' + i] || {};
            const ansLen = Object.keys(ansMap).length;
            if (qEntry && ansLen > 0) {
              let c = 0;
              qEntry.items.forEach((q, idx) => { if (ansMap[idx] === q.answer) c++; });
              badgeEl.textContent = formatScopedNum(c, qEntry.isArabic) + '/' + formatScopedNum(qEntry.items.length, qEntry.isArabic);
            } else {
              badgeEl.textContent = formatScopedNum(i + 1, PORTAL_ARABIC_NUM);
            }
          }
        }
        const btnEl = document.getElementById('complete-btn-' + i);
        if (btnEl) {
          btnEl.classList.toggle('done', isDone);
          btnEl.textContent = isDone ? '✓ تم إنجاز الدرس بنجاح' : '✓ تحديد الدرس كمكتمل';
        }
      }
      const pct = TOTAL_LESSONS > 0 ? Math.round((doneCount / TOTAL_LESSONS) * 100) : 0;
      const fill = document.getElementById('portal-progress-fill');
      if (fill) fill.style.width = pct + '%';
      const txt = document.getElementById('portal-progress-text');
      if (txt) {
        txt.textContent = 'تقدم الطالب: ' + formatScopedNum(doneCount, PORTAL_ARABIC_NUM) + ' من ' + formatScopedNum(TOTAL_LESSONS, PORTAL_ARABIC_NUM) + ' دروس (' + formatScopedNum(pct, PORTAL_ARABIC_NUM) + '%)';
      }
      const topPill = document.getElementById('top-progress-pill');
      if (topPill) {
        topPill.textContent = formatScopedNum(doneCount, PORTAL_ARABIC_NUM) + ' / ' + formatScopedNum(TOTAL_LESSONS, PORTAL_ARABIC_NUM) + ' منجز';
      }
    }

    function savePortalState() {
      if (!IS_MULTI_PORTAL || !TRACK_PROGRESS) return;
      try {
        localStorage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify({
          completed: COMPLETED_LESSONS,
          answers: USER_ANSWERS,
          activePanel: ACTIVE_PANEL,
          viewMode: CURRENT_VIEW_MODE
        }));
      } catch(e){}
    }

    function resetPortalProgress() {
      if (!IS_MULTI_PORTAL) return;
      try { localStorage.removeItem(BUNDLE_STORAGE_KEY); } catch(e){}
      window.location.reload();
    }

    function restorePortalState() {
      if (!IS_MULTI_PORTAL) return;
      setPortalViewMode(CURRENT_VIEW_MODE);
      if (TRACK_PROGRESS) {
        try {
          const raw = localStorage.getItem(BUNDLE_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.completed) {
              Object.keys(parsed.completed).forEach((k) => {
                if (parsed.completed[k]) COMPLETED_LESSONS[k] = true;
              });
            }
            if (parsed && parsed.answers) {
              Object.keys(parsed.answers).forEach((sk) => {
                const map = parsed.answers[sk] || {};
                Object.keys(map).forEach((qi) => {
                  const optIdx = map[qi];
                  USER_ANSWERS[sk] = USER_ANSWERS[sk] || {};
                  const qEntry = QUIZ_REGISTRY[sk];
                  if (qEntry && qEntry.items && qEntry.items[qi] !== undefined) {
                    USER_ANSWERS[sk][qi] = optIdx;
                    const q = qEntry.items[qi];
                    const isC = (optIdx === q.answer);
                    const sLbl = document.getElementById(sk + '-opt-lbl-' + qi + '-' + optIdx);
                    if (sLbl) sLbl.classList.add(isC ? 'selected-correct' : 'selected-wrong');
                    if (!isC) {
                      const cLbl = document.getElementById(sk + '-opt-lbl-' + qi + '-' + q.answer);
                      if (cLbl) cLbl.classList.add('selected-correct');
                    }
                    const exp = document.getElementById(sk + '-q-exp-' + qi);
                    if (exp) exp.classList.add('show');
                  }
                });
                updateScopeScore(sk);
              });
            }
            if (parsed && parsed.viewMode) setPortalViewMode(parsed.viewMode);
            if (parsed && parsed.activePanel) switchLessonTab(parsed.activePanel);
          }
        } catch(e){}
      }
      refreshProgressDashboard();
    }

    function copyShareableLink() {
      const url = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          alert('✓ تم نسخ رابط الصفحة بنجاح!');
        }).catch(() => {
          prompt('انسخ الرابط التالي:', url);
        });
      } else {
        prompt('انسخ الرابط التالي:', url);
      }
    }

    if (IS_MULTI_PORTAL) {
      restorePortalState();
    }
  </script>`;
  }

  /**
   * Main Generator Function: Produces a 100% self-contained interactive HTML string for ONE lesson
   */
  function buildStandaloneLessonHtml(lesson, overrideConfig, imageMap) {
    if (!lesson) return '';

    const cfg = getEffectiveConfig(overrideConfig);
    const hdr = cfg.header || {};
    const hx = cfg.htmlExport || {};
    const printSolutionsInHtml = !!hx.printSolutionsInHtml;

    const rendered = renderLessonContentParts(lesson, cfg, imageMap, 'main', { isMulti: false });
    const numFmt = (n) => rendered.isArabicNum ? toEasternArabicNumerals(n) : toWesternNumerals(n);

    const officialLetterheadHtml = buildOfficialLetterheadHtml(cfg, rendered.lessonHeadingText, numFmt);
    const schoolDisplay = escapeHtml(numFmt(hdr.school || 'منصة الرائد التعليمية للرياضيات'));
    const footerDisplay = escapeHtml(numFmt(hdr.footerText || 'منصة الرائد التعليمية الذكية للرياضيات • إعداد وإشراف: أ. محمد عبدالله جمعة'));

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
${buildStandaloneHeadHtml(rendered.rawTitle, printSolutionsInHtml, false)}
<body>

  ${hx.showTopBar !== false ? `
  <header class="top-action-bar">
    <div class="top-bar-brand">
      <span>📐 ${schoolDisplay}</span>
      <span class="brand-badge">صفحة تفاعلية مستقلة</span>
    </div>
    <div class="top-bar-tools">
      ${hx.showThemeToggle !== false ? `<button class="interactive-btn" onclick="togglePageTheme()" title="تبديل الوضع الليلي والنهاري">🌙 النمط</button>` : ''}
      ${hx.showPrintBtn !== false ? `<button class="interactive-btn primary" onclick="window.print()" title="طباعة كامل الدرس أو تصدير PDF">🖨️ طباعة / PDF</button>` : ''}
      ${hx.showCopyLinkBtn !== false ? `<button class="interactive-btn success" onclick="copyShareableLink()" title="نسخ رابط الدرس للطالب">🔗 نسخ الرابط</button>` : ''}
    </div>
  </header>
  ` : ''}

  <main class="lesson-wrapper">
    ${officialLetterheadHtml}
    ${rendered.html}
    ${(hx.showFooter !== false && hdr.showFooter !== false) ? `
    <footer style="text-align:center; padding:24px 10px; font-size:0.85rem; color:var(--text-muted); border-top:1px solid var(--border-color); margin-top:30px;">
      <p style="font-weight:700; color:var(--text-main); margin-bottom:4px;">${footerDisplay}</p>
      <p style="font-size:0.75rem; margin-top:4px;">صفحة تفاعلية مستقلة بصيغة HTML تعمل دون اتصال بالإنترنت</p>
    </footer>
    ` : ''}
  </main>

  ${buildSharedInteractiveEngineScript({
    isMulti: false,
    isArabicPortal: rendered.isArabicNum,
    scopeEntries: [{ scopeKey: 'main', isArabicNum: rendered.isArabicNum, quizItems: rendered.quizItems }]
  })}
</body>
</html>`;
  }

  function hashBundleKey(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) ^ str.charCodeAt(i);
    }
    return 'alraed_bundle_' + (h >>> 0).toString(36);
  }

  /**
   * Multi-Lesson Portal Generator: Produces a 100% self-contained interactive study portal HTML for a collection of lessons
   */
  function buildMultiLessonStandaloneHtml(lessons, bundleOpts, overrideConfig, imageMap) {
    const validLessons = (lessons || []).filter(Boolean);
    if (!validLessons.length) return '';

    const bOpts = bundleOpts || {};
    const cfg = getEffectiveConfig(overrideConfig);
    const hdr = cfg.header || {};
    const hx = cfg.htmlExport || {};
    const printSolutionsInHtml = !!hx.printSolutionsInHtml;

    const renderedLessons = validLessons.map((lesson, idx) =>
      renderLessonContentParts(lesson, cfg, imageMap, 'l' + idx, {
        isMulti: true,
        lessonOrderIdx: idx,
        totalCount: validLessons.length
      })
    );

    const arabicVotes = renderedLessons.filter(r => r.isArabicNum).length;
    const isArabicPortal = arabicVotes >= Math.ceil(renderedLessons.length / 2);
    const numFmt = (n) => isArabicPortal ? toEasternArabicNumerals(n) : toWesternNumerals(n);

    const bundleTitle = String(bOpts.bundleTitle || 'الحقيبة التعليمية التفاعلية').trim() || 'الحقيبة التعليمية التفاعلية';
    const bundleSubtitle = String(bOpts.bundleSubtitle || '').trim();
    const viewMode = bOpts.viewMode === 'scroll' ? 'scroll' : 'tabs';
    const includeCombinedQuiz = bOpts.includeCombinedQuiz !== false;
    const combinedPerLesson = Number(bOpts.combinedPerLesson || 2);
    const trackProgress = bOpts.trackProgress !== false;

    const comboItems = includeCombinedQuiz ? buildCombinedQuizItems(renderedLessons, combinedPerLesson) : [];
    const totalInteractiveQs = renderedLessons.reduce((acc, r) => acc + r.quizItems.length, 0);
    const totalExamples = renderedLessons.reduce((acc, r) => acc + r.examplesCount, 0);

    const schoolDisplay = escapeHtml(numFmt(hdr.school || 'منصة الرائد التعليمية للرياضيات'));
    const teacherDisplay = escapeHtml(numFmt(hdr.teacher || 'أ. محمد عبدالله جمعة'));
    const footerDisplay = escapeHtml(numFmt(hdr.footerText || 'منصة الرائد التعليمية الذكية للرياضيات • إعداد وإشراف: أ. محمد عبدالله جمعة'));
    const officialLetterheadHtml = buildOfficialLetterheadHtml(cfg, escapeHtml(numFmt(bundleTitle)), numFmt);

    const tabsHtml = `
      <div class="portal-tabs-shell">
        <div class="portal-tabs-scroll" role="tablist">
          ${renderedLessons.map((rl, idx) => `
            <button type="button" class="portal-lesson-tab ${idx === 0 ? 'active' : ''}" data-panel="l${idx}" onclick="switchLessonTab('l${idx}')">
              <span class="portal-tab-badge" id="tab-badge-${idx}">${numFmt(idx + 1)}</span>
              <span>${rl.lessonTitle}</span>
            </button>
          `).join('')}
          ${comboItems.length ? `
            <button type="button" class="portal-lesson-tab combo-tab" data-panel="combo" onclick="switchLessonTab('combo')">
              <span class="portal-tab-badge">🏆</span>
              <span>الاختبار التجميعي (${numFmt(comboItems.length)})</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;

    const panelsHtml = renderedLessons.map((rl, idx) => {
      const hasPrev = idx > 0;
      const hasNext = idx < renderedLessons.length - 1;
      const nextTarget = hasNext ? ('l' + (idx + 1)) : (comboItems.length ? 'combo' : '');
      const nextLabel = hasNext ? 'الدرس التالي ⬅' : (comboItems.length ? 'الانتقال للاختبار التجميعي 🏆' : '');

      return `
        <div class="portal-panel ${idx === 0 ? 'active' : ''}" data-panel="l${idx}" id="panel-l${idx}">
          ${rl.html}
          <div class="portal-lesson-nav">
            <button type="button" class="portal-nav-btn" ${hasPrev ? `onclick="switchLessonTab('l${idx - 1}')"` : 'disabled'}>➡ الدرس السابق</button>
            <button type="button" class="portal-nav-btn complete-btn" id="complete-btn-${idx}" onclick="toggleLessonComplete(${idx})">✓ تحديد الدرس كمكتمل</button>
            <button type="button" class="portal-nav-btn primary" ${nextTarget ? `onclick="switchLessonTab('${nextTarget}')"` : 'disabled'}>${nextLabel || 'نهاية الدروس ✓'}</button>
          </div>
        </div>
      `;
    }).join('') + (comboItems.length ? `
      <div class="portal-panel" data-panel="combo" id="panel-combo">
        ${renderCombinedQuizPanelHtml(comboItems, renderedLessons, cfg, isArabicPortal)}
        <div class="portal-lesson-nav">
          <button type="button" class="portal-nav-btn" onclick="switchLessonTab('l${renderedLessons.length - 1}')">➡ العودة لآخر درس</button>
          <button type="button" class="portal-nav-btn primary" onclick="switchLessonTab('l0')">🔄 العودة لأول درس</button>
        </div>
      </div>
    ` : '');

    const scopeEntries = renderedLessons.map((rl, idx) => ({
      scopeKey: rl.scopeKey,
      lessonIdx: idx,
      isArabicNum: rl.isArabicNum,
      quizItems: rl.quizItems
    }));
    if (comboItems.length) {
      scopeEntries.push({
        scopeKey: 'combo',
        lessonIdx: -1,
        isArabicNum: isArabicPortal,
        quizItems: comboItems
      });
    }

    const storageKey = hashBundleKey(bundleTitle + '|' + renderedLessons.map(r => r.lessonId).join(','));

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
${buildStandaloneHeadHtml(bundleTitle, printSolutionsInHtml, true)}
<body class="${viewMode === 'scroll' ? 'view-scroll' : ''}">

  ${hx.showTopBar !== false ? `
  <header class="top-action-bar">
    <div class="top-bar-brand">
      <span>📚 ${schoolDisplay}</span>
      <span class="brand-badge" id="top-progress-pill">${numFmt(0)} / ${numFmt(renderedLessons.length)} منجز</span>
    </div>
    <div class="top-bar-tools">
      <button type="button" class="interactive-btn portal-view-btn" id="portal-view-toggle-btn" onclick="setPortalViewMode(CURRENT_VIEW_MODE === 'scroll' ? 'tabs' : 'scroll')" title="التبديل بين عرض درس بدرس أو جميع الدروس متصلة">
        ${viewMode === 'scroll' ? '🗂️ وضع درس بدرس' : '📜 عرض جميع الدروس'}
      </button>
      ${hx.showThemeToggle !== false ? `<button type="button" class="interactive-btn" onclick="togglePageTheme()" title="تبديل الوضع الليلي والنهاري">🌙 النمط</button>` : ''}
      ${hx.showPrintBtn !== false ? `<button type="button" class="interactive-btn primary" onclick="window.print()" title="طباعة الحقيبة أو حفظها بصيغة PDF">🖨️ طباعة / PDF</button>` : ''}
    </div>
  </header>
  ` : ''}

  <main class="lesson-wrapper">
    ${officialLetterheadHtml}

    <section class="portal-hero-card">
      <div class="portal-hero-top">
        <div>
          <h1 class="portal-hero-title">${escapeHtml(numFmt(bundleTitle))}</h1>
          ${bundleSubtitle ? `<p class="portal-hero-sub">${escapeHtml(numFmt(bundleSubtitle))}</p>` : '<p class="portal-hero-sub">حقيبة تفاعلية متكاملة للمذاكرة الذاتية والتدريب الفوري دون إنترنت</p>'}
        </div>
        ${(hx.showTeacherChip !== false && hdr.includeTeacher !== false) ? `
          <span class="meta-chip teacher">🌟 إعداد: ${teacherDisplay}</span>
        ` : ''}
      </div>

      <div class="portal-stats-row">
        <span class="portal-stat-pill">📘 ${numFmt(renderedLessons.length)} دروس متكاملة</span>
        <span class="portal-stat-pill">📖 ${numFmt(totalExamples)} أمثلة محلولة</span>
        <span class="portal-stat-pill">📝 ${numFmt(totalInteractiveQs)} سؤال تفاعلي</span>
        ${comboItems.length ? `<span class="portal-stat-pill">🏆 اختبار تجميعي (${numFmt(comboItems.length)} سؤال)</span>` : ''}
      </div>

      ${trackProgress ? `
      <div class="portal-progress-wrap">
        <div class="portal-progress-head">
          <span id="portal-progress-text">تقدم الطالب: ${numFmt(0)} من ${numFmt(renderedLessons.length)} دروس (${numFmt(0)}%)</span>
          <button type="button" class="portal-reset-btn" onclick="resetPortalProgress()">↺ تصفير التقدم</button>
        </div>
        <div class="portal-progress-bar">
          <div class="portal-progress-fill" id="portal-progress-fill"></div>
        </div>
      </div>
      ` : ''}
    </section>

    ${tabsHtml}
    ${panelsHtml}

    ${(hx.showFooter !== false && hdr.showFooter !== false) ? `
    <footer style="text-align:center; padding:24px 10px; font-size:0.85rem; color:var(--text-muted); border-top:1px solid var(--border-color); margin-top:30px;">
      <p style="font-weight:700; color:var(--text-main); margin-bottom:4px;">${footerDisplay}</p>
      <p style="font-size:0.75rem; margin-top:4px;">بوابة تفاعلية مستقلة بصيغة HTML لمجموعة دروس تعمل دون اتصال بالإنترنت</p>
    </footer>
    ` : ''}
  </main>

  ${buildSharedInteractiveEngineScript({
    isMulti: true,
    isArabicPortal,
    scopeEntries,
    initialViewMode: viewMode,
    trackProgress,
    storageKey,
    totalLessons: renderedLessons.length
  })}
</body>
</html>`;
  }

  function getModalOrSavedConfig(lessonId) {
    if (activeModalConfig && activeModalLessonId === lessonId && isAdminUser()) {
      return activeModalConfig;
    }
    return getEffectiveConfig();
  }

  /**
   * Download the generated HTML file directly to user device
   */
  async function downloadLessonHtml(lessonId) {
    if (!global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    const lesson = global.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson) return;

    const imageMap = await resolveLessonImagesMap(lesson);
    const htmlContent = buildStandaloneLessonHtml(lesson, getModalOrSavedConfig(lessonId), imageMap);
    const cleanTitle = (lesson.title || 'درس').replace(/[\\/:*?"<>|]/g, '_');
    const fileName = `الرائد_درس_${cleanTitle}.html`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /**
   * Open the generated HTML directly in a standalone new browser tab
   */
  function openLessonInNewTab(lessonId) {
    if (!global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    const lesson = global.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson) return;

    const uncached = collectLessonImageSources(lesson).some((src) => !/^data:image\//i.test(src) && !_standaloneImageCache[src]);
    if (!uncached) {
      const htmlContent = buildStandaloneLessonHtml(lesson, getModalOrSavedConfig(lessonId), _standaloneImageCache);
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      return;
    }

    const newWin = window.open('', '_blank');
    resolveLessonImagesMap(lesson).then((imageMap) => {
      const htmlContent = buildStandaloneLessonHtml(lesson, getModalOrSavedConfig(lessonId), imageMap);
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      if (newWin && !newWin.closed) {
        newWin.location.href = url;
      } else {
        window.open(url, '_blank');
      }
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
  }

  /**
   * Copy the raw HTML source code to clipboard
   */
  async function copyLessonHtmlCode(lessonId) {
    if (!global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    const lesson = global.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson) return;

    const imageMap = await resolveLessonImagesMap(lesson);
    const htmlContent = buildStandaloneLessonHtml(lesson, getModalOrSavedConfig(lessonId), imageMap);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(htmlContent).then(() => {
        alert('✓ تم نسخ كود HTML الكامل للدرس بنجاح!\nيمكنك الآن لصقه في أي محرر أو موقع أو منصة تعليمية.');
      }).catch(() => {
        fallbackCopyText(htmlContent);
      });
    } else {
      fallbackCopyText(htmlContent);
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      alert('✓ تم نسخ كود HTML الكامل للدرس!');
    } catch (e) {
      prompt('انسخ كود HTML يدوياً:', text.substring(0, 500) + '...');
    }
    document.body.removeChild(ta);
  }

  function _readModalAdminConfig() {
    const base = getEffectiveConfig(activeModalConfig);
    const getChk = (id, fallback) => {
      const el = document.getElementById(id);
      return el ? !!el.checked : fallback;
    };
    base.htmlExport = Object.assign({}, base.htmlExport, {
      showTopBar: getChk('hm_topbar', true),
      showOfficialHeader: getChk('hm_official_hdr', true),
      showHeaderCard: getChk('hm_hdr_card', true),
      showTeacherChip: getChk('hm_teacher', true),
      showMetaChips: getChk('hm_meta', true),
      showRoadmap: getChk('hm_roadmap', true),
      showPrintBtn: getChk('hm_printbtn', true),
      showCopyLinkBtn: getChk('hm_copybtn', true),
      showThemeToggle: getChk('hm_theme', true),
      showFooter: getChk('hm_footer', true),
      printSolutionsInHtml: getChk('hm_print_sols', false),
      sections: {
        objectives: getChk('hm_sec_obj', true),
        socratic: getChk('hm_sec_soc', true),
        explanation: getChk('hm_sec_exp', true),
        pitfalls: getChk('hm_sec_pit', true),
        quiz: getChk('hm_sec_quiz', true),
        closure: getChk('hm_sec_cls', true)
      },
      quizOptions: {
        showMcq: getChk('hm_q_mcq', true),
        showTf: getChk('hm_q_tf', true),
        showEssay: getChk('hm_q_essay', true),
        showScoreBanner: getChk('hm_q_score', true),
        showExplanations: getChk('hm_q_expl', true),
        showSolutionButtons: getChk('hm_q_solbtn', true)
      }
    });
    return base;
  }

  function _refreshModalPreview(imageMap) {
    if (!activeModalLessonId || !global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    const lesson = global.CURRICULUM_DATA.lessons[activeModalLessonId];
    if (!lesson) return;

    activeModalConfig = _readModalAdminConfig();
    const htmlContent = buildStandaloneLessonHtml(lesson, activeModalConfig, imageMap || _standaloneImageCache);
    if (activePreviewBlobUrl) {
      try { URL.revokeObjectURL(activePreviewBlobUrl); } catch (e) {}
    }
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    activePreviewBlobUrl = URL.createObjectURL(blob);
    const frame = document.getElementById('html-preview-frame');
    if (frame) {
      frame.src = activePreviewBlobUrl;
    }
  }

  function _toggleAdminControlDrawer() {
    const panel = document.getElementById('html-admin-controls-drawer');
    if (!panel) return;
    panel.classList.toggle('collapsed');
  }

  async function _saveModalConfigAsDefault() {
    if (!isAdminUser()) return;
    activeModalConfig = _readModalAdminConfig();
    if (global.PrintAndHtmlManager && typeof global.PrintAndHtmlManager.updateConfig === 'function') {
      await global.PrintAndHtmlManager.updateConfig({ htmlExport: activeModalConfig.htmlExport }, false);
    }
  }

  function _closeGeneratorModal() {
    const el = document.getElementById('interactive-html-modal');
    if (el) el.remove();
    activeModalConfig = null;
    activeModalLessonId = null;
    if (activePreviewBlobUrl) {
      try { URL.revokeObjectURL(activePreviewBlobUrl); } catch (e) {}
      activePreviewBlobUrl = null;
    }
  }

  /**
   * Show Interactive HTML Generator Modal in the platform
   */
  function showGeneratorModal(lessonId) {
    if (!global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    const lesson = global.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson) return;

    _closeGeneratorModal();

    activeModalLessonId = lessonId;
    activeModalConfig = getEffectiveConfig();
    const adminMode = isAdminUser();
    const hx = activeModalConfig.htmlExport;

    const isArabicNum = isArabicStageLesson(lesson);
    const numFmt = (n) => isArabicNum ? toEasternArabicNumerals(n) : toWesternNumerals(n);
    const isAssessment = !!(lesson.isAssessment || lesson.lessonType === 'mid-chapter-test' || lesson.lessonType === 'chapter-test' || /-(mid|test)$/.test(String(lesson.id || '')));
    const lessonTitle = numFmt(lesson.title || 'الدرس');
    const lessonNumber = numFmt(lesson.number || '1');
    const modalSubTitle = isAssessment ? lessonTitle : `الدرس ${lessonNumber}: ${lessonTitle}`;

    const htmlContent = buildStandaloneLessonHtml(lesson, activeModalConfig, _standaloneImageCache);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    activePreviewBlobUrl = URL.createObjectURL(blob);

    const pendingImages = collectLessonImageSources(lesson).some(
      (src) => !/^data:image\//i.test(src) && !_standaloneImageCache[src]
    );
    if (pendingImages) {
      resolveLessonImagesMap(lesson).then((resolvedMap) => {
        if (activeModalLessonId === lessonId && document.getElementById('html-preview-frame')) {
          _refreshModalPreview(resolvedMap);
        }
      });
    }

    const adminDrawerHtml = adminMode ? `
      <div class="html-admin-controls-drawer" id="html-admin-controls-drawer">
        <div class="html-admin-drawer-head">
          <div style="font-weight:800; color:#1e3a8a; font-size:0.88rem;">👑 تحكم المدير فيما يظهر أو لا يظهر للطالب في ملف HTML</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="nav-btn" style="font-size:0.75rem; padding:4px 10px;" onclick="window.InteractiveHtmlGenerator._closeGeneratorModal(); window.FirebaseAuthManager && window.FirebaseAuthManager.openDirectorDashboard('print-settings');">🏛️ تعديل الترويسة</button>
            <button type="button" class="nav-btn primary" style="font-size:0.75rem; padding:4px 10px;" onclick="window.InteractiveHtmlGenerator._saveModalConfigAsDefault()">💾 حفظ كافتراضي للجميع</button>
          </div>
        </div>
        <div class="html-admin-drawer-grid">
          <div class="html-admin-group">
            <div class="html-admin-group-title">📚 أقسام الدرس</div>
            <label><input type="checkbox" id="hm_sec_obj" ${hx.sections.objectives ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ١. الأهداف والمفاهيم</label>
            <label><input type="checkbox" id="hm_sec_soc" ${hx.sections.socratic ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ٢. المحاورة السقراطية</label>
            <label><input type="checkbox" id="hm_sec_exp" ${hx.sections.explanation ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ٣. الشرح والأمثلة</label>
            <label><input type="checkbox" id="hm_sec_pit" ${hx.sections.pitfalls ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ٤. فخاخ التفكير</label>
            <label><input type="checkbox" id="hm_sec_quiz" ${hx.sections.quiz ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ٥. الاختبار التفاعلي</label>
            <label><input type="checkbox" id="hm_sec_cls" ${hx.sections.closure ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> ٦. الغلق والواجب</label>
          </div>
          <div class="html-admin-group">
            <div class="html-admin-group-title">🏛️ الترويسة والواجهة</div>
            <label><input type="checkbox" id="hm_official_hdr" ${hx.showOfficialHeader ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> الترويسة الرسمية</label>
            <label><input type="checkbox" id="hm_topbar" ${hx.showTopBar ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> الشريط العلوي</label>
            <label><input type="checkbox" id="hm_hdr_card" ${hx.showHeaderCard ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> بطاقة عنوان الدرس</label>
            <label><input type="checkbox" id="hm_teacher" ${hx.showTeacherChip ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> اسم المعلم</label>
            <label><input type="checkbox" id="hm_meta" ${hx.showMetaChips ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> شارات الوزارة</label>
            <label><input type="checkbox" id="hm_roadmap" ${hx.showRoadmap ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> شريط التنقل</label>
            <label><input type="checkbox" id="hm_printbtn" ${hx.showPrintBtn ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> زر الطباعة للطالب</label>
            <label><input type="checkbox" id="hm_copybtn" ${hx.showCopyLinkBtn ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> زر نسخ الرابط</label>
            <label><input type="checkbox" id="hm_theme" ${hx.showThemeToggle ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> زر الوضع الليلي</label>
            <label><input type="checkbox" id="hm_footer" ${hx.showFooter ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> التذييل السفلي</label>
          </div>
          <div class="html-admin-group">
            <div class="html-admin-group-title">📝 الاختبار والحلول</div>
            <label><input type="checkbox" id="hm_q_mcq" ${hx.quizOptions.showMcq ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> الاختيار من متعدد</label>
            <label><input type="checkbox" id="hm_q_tf" ${hx.quizOptions.showTf ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> الصواب والخطأ</label>
            <label><input type="checkbox" id="hm_q_essay" ${hx.quizOptions.showEssay ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> المسائل المقالية</label>
            <label><input type="checkbox" id="hm_q_score" ${hx.quizOptions.showScoreBanner ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> لوحة النتيجة الفورية</label>
            <label><input type="checkbox" id="hm_q_expl" ${hx.quizOptions.showExplanations ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> التفسير بعد الإجابة</label>
            <label><input type="checkbox" id="hm_q_solbtn" ${hx.quizOptions.showSolutionButtons ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> أزرار كشف الحل</label>
            <label><input type="checkbox" id="hm_print_sols" ${hx.printSolutionsInHtml ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._refreshModalPreview()"> طباعة الحلول تلقائياً</label>
          </div>
        </div>
      </div>
    ` : '';

    const modal = document.createElement('div');
    modal.id = 'interactive-html-modal';
    modal.className = 'interactive-modal-overlay';
    modal.innerHTML = `
      <div class="interactive-modal-window">
        <div class="interactive-modal-header">
          <div class="modal-header-titles">
            <span class="modal-icon-badge">🌐</span>
            <div>
              <h3 style="font-size:1.15rem; font-weight:800; color:#ffffff; margin:0;">مولد الصفحات التفاعلية المستقلة (HTML)</h3>
              <p style="font-size:0.8rem; color:#93c5fd; margin-top:2px;">${escapeHtml(modalSubTitle)} • صفحة قائمة بذاتها تعمل دون إنترنت</p>
            </div>
          </div>
          <button type="button" class="modal-close-x" onclick="window.InteractiveHtmlGenerator._closeGeneratorModal()">✕</button>
        </div>

        <div class="interactive-modal-toolbar">
          <div class="modal-toolbar-actions">
            <button class="nav-chip-btn primary" onclick="window.InteractiveHtmlGenerator.downloadLessonHtml('${lessonId}')" title="تحميل ملف HTML لجهازك مباشرة">
              <span>📥 تحميل ملف HTML المستقل</span>
            </button>
            <button class="nav-chip-btn" onclick="window.InteractiveHtmlGenerator.openLessonInNewTab('${lessonId}')" title="فتح الصفحة التفاعلية في نافذة جديدة بكامل الشاشة">
              <span>🚀 فتح في نافذة مستقلة</span>
            </button>
            <button class="nav-chip-btn" onclick="window.InteractiveHtmlGenerator.copyLessonHtmlCode('${lessonId}')" title="نسخ الكود البرمجي HTML">
              <span>📋 نسخ كود HTML</span>
            </button>
            <button class="nav-chip-btn" onclick="window.InteractiveHtmlGenerator.copyDirectStudentLink('${lessonId}')" title="نسخ رابط الطالب التفاعلي بالمنهج السقراطي">
              <span>🔗 رابط الطالب السقراطي</span>
            </button>
            <button class="nav-chip-btn" style="background:#eef2ff; color:#3730a3; border-color:#818cf8;" onclick="var lid='${lessonId}'; window.InteractiveHtmlGenerator._closeGeneratorModal(); window.InteractiveHtmlGenerator.showMultiLessonModal([lid]);" title="اختيار عدة دروس وتصديرها في صفحة HTML تفاعلية واحدة">
              <span>📚 تجميع عدة دروس</span>
            </button>
            ${adminMode ? `
            <button class="nav-chip-btn" style="background:#fef3c7; color:#92400e; border-color:#f59e0b;" onclick="window.InteractiveHtmlGenerator._toggleAdminControlDrawer()" title="إظهار / إخفاء لوحة تحكم المدير في عناصر ملف HTML">
              <span>👑 تخصيص ما يظهر للطالب ▾</span>
            </button>
            ` : ''}
          </div>
          <div style="font-size:0.78rem; color:#64748b; font-weight:700;">
            ${adminMode ? '👑 وضع المدير: يمكنك تحديد العناصر الظاهرة للطالب مع معاينة فورية' : '✓ صفحة متكاملة وفق إعدادات المدير العام'}
          </div>
        </div>

        ${adminDrawerHtml}

        <div class="interactive-modal-body">
          <iframe id="html-preview-frame" class="html-preview-frame" src="${activePreviewBlobUrl}"></iframe>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  function copyDirectStudentLink(lessonId) {
    const origin = (typeof window !== 'undefined' && window.location) ? window.location.origin + window.location.pathname : '';
    const url = `${origin}?lesson=${encodeURIComponent(lessonId)}&view=socratic`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        alert(`✓ تم نسخ رابط الدرس التفاعلي بالمنهج السقراطي:\n\n${url}\n\nيمكنك إرساله مباشرة للطلاب عبر المنصة أو البريد أو وسائل التواصل.`);
      });
    } else {
      prompt('رابط الطالب التفاعلي المباشر بالمنهج السقراطي:', url);
    }
  }

  // =========================================================================
  // MULTI-LESSON INTERACTIVE STUDIO (اختيار وتجميع مجموعة دروس)
  // =========================================================================

  let _multiStudioState = null;

  function jsAttrEscape(val) {
    return escapeHtml(String(val || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
  }

  function getCurriculumCatalogStructure() {
    const data = global.CURRICULUM_DATA || {};
    const lessonsDict = data.lessons || {};
    const stages = Array.isArray(data.stages) ? data.stages : [];
    const byId = {};
    const catalogStages = [];

    stages.forEach((stage) => {
      const stageIsSec = stage.id === 'secondary';
      const stageEntry = { id: stage.id, title: stage.title, isSec: stageIsSec, grades: [] };

      (stage.grades || []).forEach((grade) => {
        const gradeEntry = { id: grade.id, title: grade.title, terms: [] };

        (grade.terms || []).forEach((term) => {
          const termEntry = { id: term.id, title: term.title, chapters: [] };

          (term.chapters || []).forEach((chapter) => {
            const chLessons = [];
            (chapter.lessons || []).forEach((item) => {
              const full = lessonsDict[item.id] || item;
              if (!full || !full.id) return;
              const isArabic = !stageIsSec && isArabicStageLesson(full);
              const qObj = full.quiz || {};
              const quizCount = ((qObj.mcq && qObj.mcq.length) || 0) + ((qObj.tf && qObj.tf.length) || 0);
              const entry = {
                lessonId: full.id,
                lesson: full,
                title: String(full.title || item.title || 'درس'),
                number: String(full.number || item.number || ''),
                stageId: stage.id,
                stageTitle: stage.title,
                gradeId: grade.id,
                gradeTitle: grade.title,
                termId: term.id,
                termTitle: term.title,
                chapterId: chapter.id,
                chapterTitle: chapter.title,
                isArabicNum: isArabic,
                quizCount
              };
              byId[full.id] = entry;
              chLessons.push(entry);
            });
            if (chLessons.length) {
              termEntry.chapters.push({ id: chapter.id, title: chapter.title, lessons: chLessons });
            }
          });
          if (termEntry.chapters.length) gradeEntry.terms.push(termEntry);
        });
        if (gradeEntry.terms.length) stageEntry.grades.push(gradeEntry);
      });
      if (stageEntry.grades.length) catalogStages.push(stageEntry);
    });

    // Include any standalone/custom lessons not yet listed in stages tree
    const customEntries = [];
    Object.keys(lessonsDict).forEach((lid) => {
      if (byId[lid]) return;
      const full = lessonsDict[lid];
      if (!full) return;
      const isArabic = isArabicStageLesson(full);
      const qObj = full.quiz || {};
      const quizCount = ((qObj.mcq && qObj.mcq.length) || 0) + ((qObj.tf && qObj.tf.length) || 0);
      const entry = {
        lessonId: lid,
        lesson: full,
        title: String(full.title || 'درس إضافي'),
        number: String(full.number || ''),
        stageId: 'custom',
        stageTitle: 'دروس إضافية',
        gradeId: 'custom_g',
        gradeTitle: 'مكتبة الدروس المضافة',
        termId: 't1',
        termTitle: 'الكل',
        chapterId: 'custom_ch',
        chapterTitle: 'دروس استوديو الإضافة',
        isArabicNum: isArabic,
        quizCount
      };
      byId[lid] = entry;
      customEntries.push(entry);
    });
    if (customEntries.length) {
      catalogStages.push({
        id: 'custom',
        title: 'دروس إضافية',
        isSec: false,
        grades: [{
          id: 'custom_g',
          title: 'مكتبة الدروس المضافة',
          terms: [{ id: 't1', title: 'الكل', chapters: [{ id: 'custom_ch', title: 'دروس استوديو الإضافة', lessons: customEntries }] }]
        }]
      });
    }

    return { stages: catalogStages, byId };
  }

  function _closeMultiModal() {
    const el = document.getElementById('multi-html-modal');
    if (el) el.remove();
    if (_multiStudioState && _multiStudioState.previewBlobUrl) {
      try { URL.revokeObjectURL(_multiStudioState.previewBlobUrl); } catch (e) {}
    }
    _multiStudioState = null;
  }

  function _multiGetEffectiveExportConfig() {
    const st = _multiStudioState;
    const base = getEffectiveConfig();
    if (!st) return base;
    base.header = Object.assign({}, base.header, {
      includeTeacher: st.includeTeacher,
      includePrincipal: st.includePrincipal
    });
    base.htmlExport = Object.assign({}, base.htmlExport, {
      showOfficialHeader: st.showOfficialHeader,
      printSolutionsInHtml: st.printSolutionsInHtml,
      sections: Object.assign({}, base.htmlExport.sections, st.sections)
    });
    return base;
  }

  function _multiGetSelectedLessonObjects() {
    if (!_multiStudioState || !global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return [];
    const lessonsDict = global.CURRICULUM_DATA.lessons;
    return _multiStudioState.selectedIds
      .map((id) => lessonsDict[id])
      .filter(Boolean);
  }

  function _multiReadStudioInputs() {
    if (!_multiStudioState) return;
    const val = (id, fb) => {
      const el = document.getElementById(id);
      return el ? el.value : fb;
    };
    const chk = (id, fb) => {
      const el = document.getElementById(id);
      return el ? !!el.checked : fb;
    };
    _multiStudioState.bundleTitle = val('ml_bundle_title', _multiStudioState.bundleTitle);
    _multiStudioState.bundleSubtitle = val('ml_bundle_subtitle', _multiStudioState.bundleSubtitle);
    _multiStudioState.viewMode = val('ml_view_mode', _multiStudioState.viewMode);
    _multiStudioState.includeCombinedQuiz = chk('ml_combo_quiz', _multiStudioState.includeCombinedQuiz);
    _multiStudioState.combinedPerLesson = Number(val('ml_combo_per_lesson', _multiStudioState.combinedPerLesson)) || 2;
    _multiStudioState.trackProgress = chk('ml_track_progress', _multiStudioState.trackProgress);
    _multiStudioState.showOfficialHeader = chk('ml_show_official', _multiStudioState.showOfficialHeader);
    _multiStudioState.includeTeacher = chk('ml_include_teacher', _multiStudioState.includeTeacher);
    _multiStudioState.includePrincipal = chk('ml_include_principal', _multiStudioState.includePrincipal);
    _multiStudioState.printSolutionsInHtml = chk('ml_print_sols', _multiStudioState.printSolutionsInHtml);
    _multiStudioState.sections = {
      objectives: chk('ml_sec_obj', true),
      socratic: chk('ml_sec_soc', true),
      explanation: chk('ml_sec_exp', true),
      pitfalls: chk('ml_sec_pit', true),
      quiz: chk('ml_sec_quiz', true),
      closure: chk('ml_sec_cls', true)
    };
  }

  function _multiRenderPickerAndCart() {
    const st = _multiStudioState;
    if (!st) return;
    const catalog = st.catalog;
    const selectedSet = new Set(st.selectedIds);
    const q = (st.search || '').trim().toLowerCase();

    // Update grade filter options matching active stage
    const gradeSelect = document.getElementById('ml_filter_grade');
    if (gradeSelect) {
      const gradeOpts = ['<option value="all">جميع الصفوف</option>'];
      catalog.stages.forEach((stage) => {
        if (st.stageId !== 'all' && stage.id !== st.stageId) return;
        stage.grades.forEach((grade) => {
          gradeOpts.push(`<option value="${escapeHtml(grade.id)}" ${st.gradeId === grade.id ? 'selected' : ''}>${escapeHtml(grade.title)}</option>`);
        });
      });
      gradeSelect.innerHTML = gradeOpts.join('');
    }

    // Build filtered picker HTML grouped by Stage > Grade > Chapter
    const pickerEl = document.getElementById('ml_picker_list');
    if (pickerEl) {
      let groupsHtml = '';
      catalog.stages.forEach((stage) => {
        if (st.stageId !== 'all' && stage.id !== st.stageId) return;
        stage.grades.forEach((grade) => {
          if (st.gradeId !== 'all' && grade.id !== st.gradeId) return;
          grade.terms.forEach((term) => {
            if (st.termId !== 'all' && term.id !== st.termId) return;
            term.chapters.forEach((ch) => {
              const matchedLessons = ch.lessons.filter((entry) => {
                if (!q) return true;
                return entry.title.toLowerCase().includes(q) ||
                       ch.title.toLowerCase().includes(q) ||
                       grade.title.toLowerCase().includes(q);
              });
              if (!matchedLessons.length) return;

              const allChSelected = matchedLessons.every(e => selectedSet.has(e.lessonId));
              const chIdsJson = escapeHtml(JSON.stringify(matchedLessons.map(e => e.lessonId)));
              const numFmt = (n) => stage.isSec ? toWesternNumerals(n) : toEasternArabicNumerals(n);

              groupsHtml += `
                <div class="multi-chapter-card">
                  <div class="multi-chapter-head">
                    <div>
                      <div class="multi-chapter-title">${escapeHtml(numFmt(ch.title))}</div>
                      <div class="multi-chapter-sub">${escapeHtml(grade.title)} • ${escapeHtml(term.title)} (${numFmt(matchedLessons.length)} دروس)</div>
                    </div>
                    <button type="button" class="multi-ch-btn ${allChSelected ? 'is-selected' : ''}" data-ch-ids="${chIdsJson}" onclick="window.InteractiveHtmlGenerator._multiToggleChapterByBtn(this)">
                      ${allChSelected ? '✓ إزالة الفصل' : '+ تحديد الفصل'}
                    </button>
                  </div>
                  <div class="multi-chapter-lessons">
                    ${matchedLessons.map((entry) => {
                      const checked = selectedSet.has(entry.lessonId);
                      const dispTitle = numFmt(entry.title);
                      const dispNum = entry.number ? numFmt(entry.number) : '';
                      return `
                        <label class="multi-lesson-pick ${checked ? 'is-picked' : ''}">
                          <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.InteractiveHtmlGenerator._multiToggleLesson('${jsAttrEscape(entry.lessonId)}')">
                          <span class="multi-pick-num">${dispNum ? escapeHtml(dispNum) : '•'}</span>
                          <span class="multi-pick-title">${escapeHtml(dispTitle)}</span>
                          <span class="multi-pick-q">${numFmt(entry.quizCount)} س</span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            });
          });
        });
      });

      pickerEl.innerHTML = groupsHtml || `
        <div style="text-align:center; padding:32px 16px; color:#64748b; font-weight:700;">
          لا توجد دروس مطابقة لخيارات البحث والتصفية الحالية.
        </div>
      `;
    }

    // Build selected cart HTML
    const cartEl = document.getElementById('ml_cart_list');
    if (cartEl) {
      if (!st.selectedIds.length) {
        cartEl.innerHTML = `
          <div class="multi-cart-empty">
            <div style="font-size:1.8rem; margin-bottom:6px;">📚</div>
            <div>لم تختر أي درس بعد</div>
            <div style="font-size:0.78rem; color:#94a3b8; margin-top:4px;">اختر دروساً فردية أو اضغط «+ تحديد الفصل» من القائمة اليمنى</div>
          </div>
        `;
      } else {
        cartEl.innerHTML = st.selectedIds.map((lid, idx) => {
          const entry = catalog.byId[lid];
          if (!entry) return '';
          const numFmt = (n) => entry.isArabicNum ? toEasternArabicNumerals(n) : toWesternNumerals(n);
          return `
            <div class="multi-cart-item">
              <span class="multi-cart-order">${toEasternArabicNumerals(idx + 1)}</span>
              <div class="multi-cart-info">
                <div class="multi-cart-name">${escapeHtml(numFmt(entry.title))}</div>
                <div class="multi-cart-meta">${escapeHtml(entry.gradeTitle)} • ${escapeHtml(entry.chapterTitle)}</div>
              </div>
              <div class="multi-cart-actions">
                <button type="button" class="multi-mini-btn" ${idx === 0 ? 'disabled' : ''} onclick="window.InteractiveHtmlGenerator._multiMoveSelected(${idx}, -1)" title="تحريك لأعلى">↑</button>
                <button type="button" class="multi-mini-btn" ${idx === st.selectedIds.length - 1 ? 'disabled' : ''} onclick="window.InteractiveHtmlGenerator._multiMoveSelected(${idx}, 1)" title="تحريك لأسفل">↓</button>
                <button type="button" class="multi-mini-btn danger" onclick="window.InteractiveHtmlGenerator._multiToggleLesson('${jsAttrEscape(lid)}')" title="إزالة الدرس">✕</button>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // Update top counter pill
    const badgeEl = document.getElementById('ml_selected_count_badge');
    if (badgeEl) {
      const totalQs = st.selectedIds.reduce((sum, id) => sum + ((catalog.byId[id] && catalog.byId[id].quizCount) || 0), 0);
      badgeEl.textContent = `تم اختيار ${toEasternArabicNumerals(st.selectedIds.length)} درس • ${toEasternArabicNumerals(totalQs)} سؤال تفاعلي`;
    }
  }

  function _multiSetFilter(field, value) {
    if (!_multiStudioState) return;
    _multiStudioState[field] = value;
    if (field === 'stageId') {
      _multiStudioState.gradeId = 'all';
    }
    _multiRenderPickerAndCart();
  }

  function _multiToggleLesson(lessonId) {
    if (!_multiStudioState) return;
    const idx = _multiStudioState.selectedIds.indexOf(lessonId);
    if (idx >= 0) {
      _multiStudioState.selectedIds.splice(idx, 1);
    } else {
      _multiStudioState.selectedIds.push(lessonId);
    }
    _multiRenderPickerAndCart();
  }

  function _multiToggleChapterByBtn(btnEl) {
    if (!_multiStudioState || !btnEl) return;
    let ids = [];
    try {
      ids = JSON.parse(btnEl.getAttribute('data-ch-ids') || '[]');
    } catch (e) {
      ids = [];
    }
    if (!ids.length) return;
    const selSet = new Set(_multiStudioState.selectedIds);
    const allSelected = ids.every(id => selSet.has(id));
    if (allSelected) {
      const removeSet = new Set(ids);
      _multiStudioState.selectedIds = _multiStudioState.selectedIds.filter(id => !removeSet.has(id));
    } else {
      ids.forEach((id) => {
        if (!selSet.has(id)) {
          _multiStudioState.selectedIds.push(id);
          selSet.add(id);
        }
      });
    }
    _multiRenderPickerAndCart();
  }

  function _multiMoveSelected(idx, dir) {
    if (!_multiStudioState) return;
    const arr = _multiStudioState.selectedIds;
    const target = idx + dir;
    if (idx < 0 || idx >= arr.length || target < 0 || target >= arr.length) return;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    _multiRenderPickerAndCart();
  }

  function _multiClearSelected() {
    if (!_multiStudioState) return;
    _multiStudioState.selectedIds = [];
    _multiRenderPickerAndCart();
  }

  async function _multiRefreshPreview() {
    const st = _multiStudioState;
    if (!st) return;
    _multiReadStudioInputs();
    const lessons = _multiGetSelectedLessonObjects();
    const frame = document.getElementById('multi-html-preview-frame');
    if (!frame) return;
    if (!lessons.length) {
      frame.srcdoc = '<html dir="rtl" lang="ar"><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:90vh;color:#475569;text-align:center;"><div><h2>⚠️ لم تختر أي دروس بعد</h2><p>عد إلى تبويب «اختيار الدروس» وحدد درساً واحداً على الأقل للمعاينة.</p></div></body></html>';
      return;
    }

    const cfg = _multiGetEffectiveExportConfig();
    const htmlQuick = buildMultiLessonStandaloneHtml(lessons, st, cfg, _standaloneImageCache);
    if (st.previewBlobUrl) {
      try { URL.revokeObjectURL(st.previewBlobUrl); } catch (e) {}
    }
    st.previewBlobUrl = URL.createObjectURL(new Blob([htmlQuick], { type: 'text/html;charset=utf-8' }));
    frame.src = st.previewBlobUrl;

    const pending = collectMultiLessonImageSources(lessons).some(
      (src) => !/^data:image\//i.test(src) && !_standaloneImageCache[src]
    );
    if (pending) {
      const imageMap = await resolveMultiLessonImagesMap(lessons);
      if (!_multiStudioState) return;
      const htmlHydrated = buildMultiLessonStandaloneHtml(lessons, _multiStudioState, cfg, imageMap);
      if (_multiStudioState.previewBlobUrl) {
        try { URL.revokeObjectURL(_multiStudioState.previewBlobUrl); } catch (e) {}
      }
      _multiStudioState.previewBlobUrl = URL.createObjectURL(new Blob([htmlHydrated], { type: 'text/html;charset=utf-8' }));
      const liveFrame = document.getElementById('multi-html-preview-frame');
      if (liveFrame) liveFrame.src = _multiStudioState.previewBlobUrl;
    }
  }

  function _multiSwitchTab(tabName) {
    if (!_multiStudioState) return;
    _multiStudioState.activeTab = tabName === 'preview' ? 'preview' : 'builder';
    const builderPane = document.getElementById('multi-pane-builder');
    const previewPane = document.getElementById('multi-pane-preview');
    const builderTab = document.getElementById('multi-tab-btn-builder');
    const previewTab = document.getElementById('multi-tab-btn-preview');

    if (builderPane) builderPane.style.display = _multiStudioState.activeTab === 'builder' ? 'grid' : 'none';
    if (previewPane) previewPane.style.display = _multiStudioState.activeTab === 'preview' ? 'flex' : 'none';
    if (builderTab) builderTab.classList.toggle('active', _multiStudioState.activeTab === 'builder');
    if (previewTab) previewTab.classList.toggle('active', _multiStudioState.activeTab === 'preview');

    if (_multiStudioState.activeTab === 'preview') {
      _multiRefreshPreview();
    }
  }

  async function downloadMultiLessonHtml() {
    _multiReadStudioInputs();
    const lessons = _multiGetSelectedLessonObjects();
    if (!lessons.length) {
      alert('⚠️ يرجى اختيار درس واحد على الأقل قبل تحميل الحقيبة.');
      return;
    }
    const imageMap = await resolveMultiLessonImagesMap(lessons);
    const htmlContent = buildMultiLessonStandaloneHtml(lessons, _multiStudioState, _multiGetEffectiveExportConfig(), imageMap);
    const cleanTitle = String((_multiStudioState && _multiStudioState.bundleTitle) || 'حقيبة_دروس').replace(/[\\/:*?"<>|]/g, '_');
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `الرائد_${cleanTitle}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  function openMultiLessonInNewTab() {
    _multiReadStudioInputs();
    const lessons = _multiGetSelectedLessonObjects();
    if (!lessons.length) {
      alert('⚠️ يرجى اختيار درس واحد على الأقل قبل الفتح في نافذة مستقلة.');
      return;
    }
    const cfg = _multiGetEffectiveExportConfig();
    const pending = collectMultiLessonImageSources(lessons).some((src) => !/^data:image\//i.test(src) && !_standaloneImageCache[src]);
    if (!pending) {
      const htmlContent = buildMultiLessonStandaloneHtml(lessons, _multiStudioState, cfg, _standaloneImageCache);
      const url = URL.createObjectURL(new Blob([htmlContent], { type: 'text/html;charset=utf-8' }));
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      return;
    }
    const newWin = window.open('', '_blank');
    resolveMultiLessonImagesMap(lessons).then((imageMap) => {
      const htmlContent = buildMultiLessonStandaloneHtml(lessons, _multiStudioState, cfg, imageMap);
      const url = URL.createObjectURL(new Blob([htmlContent], { type: 'text/html;charset=utf-8' }));
      if (newWin && !newWin.closed) {
        newWin.location.href = url;
      } else {
        window.open(url, '_blank');
      }
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
  }

  async function copyMultiLessonHtmlCode() {
    _multiReadStudioInputs();
    const lessons = _multiGetSelectedLessonObjects();
    if (!lessons.length) {
      alert('⚠️ يرجى اختيار درس واحد على الأقل أولاً.');
      return;
    }
    const imageMap = await resolveMultiLessonImagesMap(lessons);
    const htmlContent = buildMultiLessonStandaloneHtml(lessons, _multiStudioState, _multiGetEffectiveExportConfig(), imageMap);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(htmlContent).then(() => {
        alert(`✓ تم نسخ كود HTML الكامل للحقيبة (${lessons.length} دروس) بنجاح!`);
      }).catch(() => fallbackCopyText(htmlContent));
    } else {
      fallbackCopyText(htmlContent);
    }
  }

  function showMultiLessonModal(initialLessonIds) {
    if (!global.CURRICULUM_DATA || !global.CURRICULUM_DATA.lessons) return;
    _closeGeneratorModal();
    _closeMultiModal();

    const catalog = getCurriculumCatalogStructure();
    const cfg = getEffectiveConfig();
    const hdr = cfg.header || {};
    const hx = cfg.htmlExport || {};
    const secs = hx.sections || {};

    let seedIds = Array.isArray(initialLessonIds) ? initialLessonIds.filter(id => !!global.CURRICULUM_DATA.lessons[id]) : [];
    if (!seedIds.length && global.Platform && global.Platform.state && global.Platform.state.currentLessonId) {
      const curId = global.Platform.state.currentLessonId;
      if (global.CURRICULUM_DATA.lessons[curId]) seedIds = [curId];
    }

    const firstEntry = seedIds.length ? catalog.byId[seedIds[0]] : null;
    const defaultTitle = firstEntry
      ? `حقيبة ${firstEntry.gradeTitle} - ${firstEntry.chapterTitle}`
      : 'الحقيبة التعليمية التفاعلية للرياضيات';

    _multiStudioState = {
      catalog,
      selectedIds: Array.from(new Set(seedIds)),
      stageId: firstEntry ? firstEntry.stageId : 'all',
      gradeId: firstEntry ? firstEntry.gradeId : 'all',
      termId: 'all',
      search: '',
      activeTab: 'builder',
      bundleTitle: defaultTitle,
      bundleSubtitle: 'مراجعة تفاعلية متدرجة بالمنهج السقراطي مع اختبار تجميعي وتتبع تقدم الطالب',
      viewMode: 'tabs',
      includeCombinedQuiz: true,
      combinedPerLesson: 2,
      trackProgress: true,
      showOfficialHeader: hx.showOfficialHeader !== false,
      includeTeacher: hdr.includeTeacher !== false,
      includePrincipal: hdr.includePrincipal !== false,
      printSolutionsInHtml: !!hx.printSolutionsInHtml,
      sections: {
        objectives: secs.objectives !== false,
        socratic: secs.socratic !== false,
        explanation: secs.explanation !== false,
        pitfalls: secs.pitfalls !== false,
        quiz: secs.quiz !== false,
        closure: secs.closure !== false
      },
      previewBlobUrl: null
    };

    const st = _multiStudioState;
    const stageOptionsHtml = ['<option value="all">جميع المراحل</option>']
      .concat(catalog.stages.map(s => `<option value="${escapeHtml(s.id)}" ${st.stageId === s.id ? 'selected' : ''}>${escapeHtml(s.title)}</option>`))
      .join('');

    const modal = document.createElement('div');
    modal.id = 'multi-html-modal';
    modal.className = 'interactive-modal-overlay';
    modal.innerHTML = `
      <div class="interactive-modal-window">
        <div class="interactive-modal-header">
          <div class="modal-header-titles">
            <span class="modal-icon-badge">📚</span>
            <div>
              <h3 style="font-size:1.15rem; font-weight:800; color:#ffffff; margin:0;">استوديو الحقيبة التفاعلية (HTML لمجموعة دروس)</h3>
              <p style="font-size:0.8rem; color:#93c5fd; margin-top:2px;">اختر الدروس ورتبها وأضف اختباراً تجميعياً في ملف HTML واحد يعمل دون إنترنت</p>
            </div>
          </div>
          <button type="button" class="modal-close-x" onclick="window.InteractiveHtmlGenerator._closeMultiModal()">✕</button>
        </div>

        <div class="interactive-modal-toolbar">
          <div class="modal-toolbar-actions">
            <button type="button" class="nav-chip-btn primary" onclick="window.InteractiveHtmlGenerator.downloadMultiLessonHtml()">
              <span>📥 تحميل الحقيبة التفاعلية (HTML)</span>
            </button>
            <button type="button" class="nav-chip-btn" onclick="window.InteractiveHtmlGenerator.openMultiLessonInNewTab()">
              <span>🚀 فتح في نافذة مستقلة</span>
            </button>
            <button type="button" class="nav-chip-btn" onclick="window.InteractiveHtmlGenerator.copyMultiLessonHtmlCode()">
              <span>📋 نسخ كود HTML</span>
            </button>
            <button type="button" class="nav-chip-btn multi-mode-tab active" id="multi-tab-btn-builder" onclick="window.InteractiveHtmlGenerator._multiSwitchTab('builder')">
              <span>🛠️ اختيار الدروس والإعدادات</span>
            </button>
            <button type="button" class="nav-chip-btn multi-mode-tab" id="multi-tab-btn-preview" onclick="window.InteractiveHtmlGenerator._multiSwitchTab('preview')">
              <span>👁️ معاينة الحقيبة الحية</span>
            </button>
          </div>
          <div class="multi-count-pill" id="ml_selected_count_badge"></div>
        </div>

        <div class="multi-studio-body">
          <div id="multi-pane-builder" class="multi-builder-grid">
            <!-- Right Column: Curriculum Picker -->
            <div class="multi-picker-col">
              <div class="multi-filter-bar">
                <input type="text" id="ml_filter_search" class="multi-input" placeholder="🔍 ابحث باسم الدرس أو الفصل..." oninput="window.InteractiveHtmlGenerator._multiSetFilter('search', this.value)">
                <select id="ml_filter_stage" class="multi-select" onchange="window.InteractiveHtmlGenerator._multiSetFilter('stageId', this.value)">
                  ${stageOptionsHtml}
                </select>
                <select id="ml_filter_grade" class="multi-select" onchange="window.InteractiveHtmlGenerator._multiSetFilter('gradeId', this.value)"></select>
                <select id="ml_filter_term" class="multi-select" onchange="window.InteractiveHtmlGenerator._multiSetFilter('termId', this.value)">
                  <option value="all">جميع الفصول</option>
                  <option value="t1">الفصل الأول</option>
                  <option value="t2">الفصل الثاني</option>
                </select>
              </div>
              <div id="ml_picker_list" class="multi-picker-scroll"></div>
            </div>

            <!-- Left Column: Selected Cart + Bundle Settings -->
            <div class="multi-cart-col">
              <div class="multi-cart-box">
                <div class="multi-box-head">
                  <span>🗂️ الدروس المختارة والترتيب</span>
                  <button type="button" class="multi-clear-btn" onclick="window.InteractiveHtmlGenerator._multiClearSelected()">✖ تفريغ الاختيار</button>
                </div>
                <div id="ml_cart_list" class="multi-cart-scroll"></div>
              </div>

              <div class="multi-settings-box">
                <div class="multi-box-head">
                  <span>⚙️ إعدادات الحقيبة والمحتوى</span>
                </div>
                <div class="multi-settings-form">
                  <label class="multi-field-lbl">عنوان الصفحة / الحقيبة
                    <input type="text" id="ml_bundle_title" class="multi-input" value="${escapeHtml(st.bundleTitle)}">
                  </label>
                  <label class="multi-field-lbl">وصف موجز للطالب (اختياري)
                    <input type="text" id="ml_bundle_subtitle" class="multi-input" value="${escapeHtml(st.bundleSubtitle)}">
                  </label>
                  <div class="multi-two-cols">
                    <label class="multi-field-lbl">نمط العرض الافتراضي
                      <select id="ml_view_mode" class="multi-select">
                        <option value="tabs" ${st.viewMode === 'tabs' ? 'selected' : ''}>تبويبات (درس بدرس)</option>
                        <option value="scroll" ${st.viewMode === 'scroll' ? 'selected' : ''}>صفحة واحدة متصلة</option>
                      </select>
                    </label>
                    <label class="multi-field-lbl">أسئلة الاختبار التجميعي لكل درس
                      <select id="ml_combo_per_lesson" class="multi-select">
                        <option value="1">سؤال ١ لكل درس</option>
                        <option value="2" selected>سؤالان ٢ لكل درس</option>
                        <option value="3">٣ أسئلة لكل درس</option>
                        <option value="5">٥ أسئلة لكل درس</option>
                      </select>
                    </label>
                  </div>
                  <div class="multi-checks-grid">
                    <label><input type="checkbox" id="ml_combo_quiz" ${st.includeCombinedQuiz ? 'checked' : ''}> 🏆 اختبار تجميعي شامل</label>
                    <label><input type="checkbox" id="ml_track_progress" ${st.trackProgress ? 'checked' : ''}> 📊 حفظ تقدم الطالب محلياً</label>
                    <label><input type="checkbox" id="ml_show_official" ${st.showOfficialHeader ? 'checked' : ''}> 🏛️ الترويسة الرسمية</label>
                    <label><input type="checkbox" id="ml_include_teacher" ${st.includeTeacher ? 'checked' : ''}> 👨‍🏫 اسم المعلم</label>
                    <label><input type="checkbox" id="ml_include_principal" ${st.includePrincipal ? 'checked' : ''}> 🎓 اسم مدير المدرسة</label>
                    <label><input type="checkbox" id="ml_print_sols" ${st.printSolutionsInHtml ? 'checked' : ''}> 🖨️ طباعة الحلول تلقائياً</label>
                  </div>
                  <div class="multi-sec-checks">
                    <span>الأقسام:</span>
                    <label><input type="checkbox" id="ml_sec_obj" ${st.sections.objectives ? 'checked' : ''}> الأهداف</label>
                    <label><input type="checkbox" id="ml_sec_soc" ${st.sections.socratic ? 'checked' : ''}> سقراط</label>
                    <label><input type="checkbox" id="ml_sec_exp" ${st.sections.explanation ? 'checked' : ''}> الشرح</label>
                    <label><input type="checkbox" id="ml_sec_pit" ${st.sections.pitfalls ? 'checked' : ''}> الفخاخ</label>
                    <label><input type="checkbox" id="ml_sec_quiz" ${st.sections.quiz ? 'checked' : ''}> الاختبار</label>
                    <label><input type="checkbox" id="ml_sec_cls" ${st.sections.closure ? 'checked' : ''}> الواجب</label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="multi-pane-preview" class="multi-preview-pane" style="display:none;">
            <iframe id="multi-html-preview-frame" class="html-preview-frame"></iframe>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    _multiRenderPickerAndCart();
  }

  // Export to Global Scope
  global.InteractiveHtmlGenerator = {
    buildStandaloneLessonHtml,
    buildMultiLessonStandaloneHtml,
    downloadLessonHtml,
    openLessonInNewTab,
    copyLessonHtmlCode,
    showGeneratorModal,
    copyDirectStudentLink,
    _refreshModalPreview,
    _toggleAdminControlDrawer,
    _saveModalConfigAsDefault,
    _closeGeneratorModal,
    showMultiLessonModal,
    downloadMultiLessonHtml,
    openMultiLessonInNewTab,
    copyMultiLessonHtmlCode,
    _closeMultiModal,
    _multiSetFilter,
    _multiToggleLesson,
    _multiToggleChapterByBtn,
    _multiMoveSelected,
    _multiClearSelected,
    _multiSwitchTab,
    _multiRefreshPreview
  };

})(typeof window !== 'undefined' ? window : this);
