/**
 * ==========================================================================
 * منصة الرائد التعليمية الذكية للرياضيات
 * نظام التحكم المركزي بالطباعة والترويسة وملف HTML للطالب (خاص بحساب المدير)
 * Print, Letterhead & Student HTML Visibility Manager
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'alraed_admin_print_html_config_v1';
  const FIRESTORE_COLLECTION = 'platform_settings';
  const FIRESTORE_DOC_ID = 'print_html_config';

  const DEFAULT_CONFIG = {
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
    print: {
      mode: 'selected', // 'selected' | 'active_only'
      showCustomHeader: true,
      showLessonBanner: true,
      showMetaBadges: true,
      showSolutions: true,
      showFigures: true,
      pageBreakBetweenSections: true,
      showBorderFrame: false,
      sections: {
        prep: true,
        summary: true,
        explain: true,
        worksheet: true,
        socratic: false,
        tools: false,
        quiz: true
      }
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(target, source) {
    const out = deepClone(target);
    if (!source || typeof source !== 'object') return out;
    Object.keys(source).forEach(function (k) {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k]) && out[k] && typeof out[k] === 'object') {
        out[k] = deepMerge(out[k], source[k]);
      } else if (source[k] !== undefined) {
        out[k] = source[k];
      }
    });
    return out;
  }

  function escHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isAdmin() {
    return !!(
      global.FirebaseAuthManager &&
      typeof global.FirebaseAuthManager.isAdmin === 'function' &&
      global.FirebaseAuthManager.isAdmin()
    );
  }

  let currentConfig = loadLocalConfig();
  let cloudUnsubscribe = null;

  function loadLocalConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return deepMerge(DEFAULT_CONFIG, JSON.parse(raw));
      }
    } catch (e) {
      console.warn('PrintAndHtmlManager local load warning:', e);
    }
    return deepClone(DEFAULT_CONFIG);
  }

  function saveLocalConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (e) {
      console.warn('PrintAndHtmlManager local save warning:', e);
    }
  }

  function getFirestoreDb() {
    try {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.apps && window.firebase.apps.length && typeof window.firebase.firestore === 'function') {
        return window.firebase.firestore();
      }
    } catch (e) {}
    return null;
  }

  async function saveToCloud(cfg) {
    const db = getFirestoreDb();
    if (!db) return false;
    try {
      await db.collection(FIRESTORE_COLLECTION).doc(FIRESTORE_DOC_ID).set({
        config: cfg,
        updatedAt: new Date().toISOString(),
        updatedBy: (global.FirebaseAuthManager && global.FirebaseAuthManager.getCurrentUser())
          ? (global.FirebaseAuthManager.getCurrentUser().displayName || 'المدير العام')
          : 'المدير العام'
      }, { merge: true });
      return true;
    } catch (e) {
      console.warn('PrintAndHtmlManager cloud save warning:', e);
      return false;
    }
  }

  function initCloudSync() {
    const db = getFirestoreDb();
    if (!db || cloudUnsubscribe) return;
    try {
      cloudUnsubscribe = db.collection(FIRESTORE_COLLECTION).doc(FIRESTORE_DOC_ID).onSnapshot(function (doc) {
        if (doc.exists) {
          const data = doc.data();
          if (data && data.config) {
            currentConfig = deepMerge(DEFAULT_CONFIG, data.config);
            saveLocalConfig(currentConfig);
            notifyListeners();
          }
        }
      }, function (err) {
        console.warn('PrintAndHtmlManager cloud listener warning:', err);
      });
    } catch (e) {
      console.warn('PrintAndHtmlManager cloud sync init error:', e);
    }
  }

  const listeners = [];
  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }
  function notifyListeners() {
    listeners.forEach(function (fn) {
      try { fn(getConfig()); } catch (e) {}
    });
  }

  function showToast(msg, type) {
    if (global.FirebaseAuthManager && typeof global.FirebaseAuthManager.showToast === 'function') {
      global.FirebaseAuthManager.showToast(msg, type || 'success');
    } else if (global.Platform && typeof global.Platform.showFlash === 'function') {
      global.Platform.showFlash(msg);
    } else {
      alert(msg);
    }
  }

  function getConfig() {
    return deepClone(currentConfig);
  }

  async function updateConfig(partialOrFull, silent) {
    if (!isAdmin()) {
      showToast('⚠️ تعديل إعدادات الطباعة والترويسة وملف HTML مخصص لحساب المدير العام فقط.', 'error');
      return false;
    }
    currentConfig = deepMerge(currentConfig, partialOrFull);
    saveLocalConfig(currentConfig);
    notifyListeners();
    const synced = await saveToCloud(currentConfig);
    if (!silent) {
      showToast(synced ? '✓ تم حفظ الإعدادات ومزامنتها سحابياً لجميع الأجهزة بنجاح!' : '✓ تم حفظ الإعدادات محلياً بنجاح!', 'success');
    }
    return true;
  }

  async function resetDefaults() {
    if (!isAdmin()) return false;
    if (!confirm('هل تريد استعادة الإعدادات الافتراضية للطباعة والترويسة وملف HTML؟')) return false;
    currentConfig = deepClone(DEFAULT_CONFIG);
    saveLocalConfig(currentConfig);
    notifyListeners();
    await saveToCloud(currentConfig);
    showToast('✓ تم استعادة الإعدادات الافتراضية بنجاح!', 'success');
    return true;
  }

  /**
   * Build Official Letterhead HTML (used in both Platform Print and Standalone HTML Export)
   */
  function buildLetterheadHtml(cfg, contextMeta) {
    const c = cfg || currentConfig;
    const h = c.header || DEFAULT_CONFIG.header;
    if (!h.enabled) return '';

    const meta = contextMeta || {};
    const rightLines = [h.ministry, h.department, h.district, h.school]
      .filter(function (v) { return v && String(v).trim(); })
      .map(function (v) { return '<div class="raed-lh-line">' + escHtml(v) + '</div>'; })
      .join('');

    const schoolLogoSrc = (h.customLogoDataUrl && h.customLogoDataUrl.trim()) ? h.customLogoDataUrl.trim() : 'assets/img/my_logo.png';
    const moeLogoHtml = h.showMinistryLogo
      ? '<img src="assets/img/moe_logo.png" alt="وزارة التعليم" class="raed-lh-moe-logo" onerror="this.style.display=\'none\'">'
      : '';
    const schoolLogoHtml = h.showSchoolLogo
      ? '<img src="' + escHtml(schoolLogoSrc) + '" alt="شعار المدرسة" class="raed-lh-school-logo" onerror="this.style.display=\'none\'">'
      : '';

    const leftLines = [];
    if (meta.grade) leftLines.push('<div><strong>الصف:</strong> ' + escHtml(meta.grade) + '</div>');
    if (h.academicYear) leftLines.push('<div><strong>العام الدراسي:</strong> ' + escHtml(h.academicYear) + '</div>');
    if (h.teacher) leftLines.push('<div><strong>المعلم:</strong> ' + escHtml(h.teacher) + '</div>');
    if (h.principal) leftLines.push('<div><strong>مدير المدرسة:</strong> ' + escHtml(h.principal) + '</div>');

    const titleText = meta.title || h.subtitle || 'منصة الرائد التعليمية الذكية للرياضيات';
    const subText = meta.subtitle || h.subtitle || '';

    return (
      '<div class="raed-official-letterhead" dir="rtl">' +
        (h.showTopRibbon ? '<img src="assets/img/exam_top_ribbon.png" alt="" class="raed-lh-top-ribbon" onerror="this.style.display=\'none\'">' : '') +
        '<table class="raed-lh-table" dir="rtl">' +
          '<tr>' +
            '<td class="raed-lh-right">' + rightLines + '</td>' +
            '<td class="raed-lh-center">' +
              moeLogoHtml +
              '<div class="raed-lh-title">' + escHtml(titleText) + '</div>' +
              (subText && subText !== titleText ? '<div class="raed-lh-sub">' + escHtml(subText) + '</div>' : '') +
            '</td>' +
            '<td class="raed-lh-left">' +
              schoolLogoHtml +
              (leftLines.length ? '<div class="raed-lh-meta">' + leftLines.join('') + '</div>' : '') +
            '</td>' +
          '</tr>' +
        '</table>' +
      '</div>'
    );
  }

  /**
   * Apply print configuration classes & inject print letterhead/footer right before window.print()
   */
  function applyPrintConfigToDom(cfg, contextMeta) {
    const c = cfg || currentConfig;
    const p = c.print || DEFAULT_CONFIG.print;
    const h = c.header || DEFAULT_CONFIG.header;
    const body = document.body;

    // Reset previous print classes
    body.classList.remove(
      'raed-print-active-only',
      'raed-print-hide-solutions',
      'raed-print-hide-figures',
      'raed-print-hide-banner',
      'raed-print-hide-meta',
      'raed-print-no-page-break',
      'raed-print-border-frame'
    );

    if (p.mode === 'active_only') body.classList.add('raed-print-active-only');
    if (!p.showSolutions) body.classList.add('raed-print-hide-solutions');
    if (!p.showFigures) body.classList.add('raed-print-hide-figures');
    if (!p.showLessonBanner) body.classList.add('raed-print-hide-banner');
    if (!p.showMetaBadges) body.classList.add('raed-print-hide-meta');
    if (!p.pageBreakBetweenSections) body.classList.add('raed-print-no-page-break');
    if (p.showBorderFrame) body.classList.add('raed-print-border-frame');

    // Mark individual lesson tab panes for print inclusion/exclusion
    const tabIds = ['prep', 'summary', 'explain', 'worksheet', 'socratic', 'tools', 'quiz'];
    tabIds.forEach(function (t) {
      const el = document.getElementById('tab-' + t);
      if (!el) return;
      if (p.mode === 'active_only') {
        el.removeAttribute('data-print-hidden');
      } else {
        const allow = p.sections && p.sections[t] !== false;
        if (allow) el.removeAttribute('data-print-hidden');
        else el.setAttribute('data-print-hidden', 'true');
      }
    });

    // Inject print-only official letterhead & footer into #app-viewport (or body)
    let hdrEl = document.getElementById('raed-custom-print-header');
    if (hdrEl) hdrEl.remove();
    let ftrEl = document.getElementById('raed-custom-print-footer');
    if (ftrEl) ftrEl.remove();

    const container = document.getElementById('app-viewport') || body;
    if (p.showCustomHeader && h.enabled) {
      hdrEl = document.createElement('div');
      hdrEl.id = 'raed-custom-print-header';
      hdrEl.className = 'raed-print-only-header';
      hdrEl.innerHTML = buildLetterheadHtml(c, contextMeta);
      container.insertBefore(hdrEl, container.firstChild);
    }

    if (h.showFooter && h.footerText) {
      ftrEl = document.createElement('div');
      ftrEl.id = 'raed-custom-print-footer';
      ftrEl.className = 'raed-print-only-footer';
      ftrEl.innerHTML = '<div class="raed-print-footer-inner">' + escHtml(h.footerText) + '</div>';
      container.appendChild(ftrEl);
    }
  }

  function cleanupPrintDom() {
    const hdrEl = document.getElementById('raed-custom-print-header');
    if (hdrEl) hdrEl.remove();
    const ftrEl = document.getElementById('raed-custom-print-footer');
    if (ftrEl) ftrEl.remove();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('afterprint', cleanupPrintDom);
  }

  function detectCurrentContextMeta() {
    const meta = { title: '', subtitle: '', grade: '' };
    const h2 = document.querySelector('.lesson-title-area h2');
    if (h2) meta.title = h2.textContent.trim();
    const sub = document.querySelector('.lesson-subtitle');
    if (sub) meta.subtitle = sub.textContent.trim();
    const crumb = document.querySelector('.lesson-breadcrumbs');
    if (crumb) {
      const parts = crumb.textContent.split('‹').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length) meta.grade = parts[0];
    }
    return meta;
  }

  /**
   * Main entry point for ALL print buttons in the platform
   */
  function triggerPrint(defaultSection) {
    const contextMeta = detectCurrentContextMeta();
    if (isAdmin()) {
      openQuickPrintModal(defaultSection, contextMeta);
    } else {
      applyPrintConfigToDom(currentConfig, contextMeta);
      setTimeout(function () {
        window.print();
      }, 60);
    }
  }

  /**
   * Quick Print & Letterhead Control Modal (Admin Only)
   */
  function openQuickPrintModal(defaultSection, contextMeta) {
    if (!isAdmin()) {
      triggerPrint(defaultSection);
      return;
    }

    const existing = document.getElementById('raed-print-control-modal');
    if (existing) existing.remove();

    const cfg = getConfig();
    const p = cfg.print;
    const h = cfg.header;

    const modal = document.createElement('div');
    modal.id = 'raed-print-control-modal';
    modal.className = 'raed-modal-backdrop';
    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="raed-director-dialog" style="max-width:760px;">
        <div class="raed-auth-header">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:1.6rem; background:#dbeafe; padding:6px 10px; border-radius:10px;">🖨️</span>
            <div>
              <h3 style="font-size:1.15rem; font-weight:800; color:#1e3a8a;">التحكم بالطباعة والترويسة (حساب المدير)</h3>
              <p style="font-size:0.8rem; color:var(--text-muted);">حدد الأقسام والعناصر والترويسة المطلوب طباعتها بدقة</p>
            </div>
          </div>
          <button type="button" class="raed-modal-close" onclick="document.getElementById('raed-print-control-modal').remove()">✖</button>
        </div>

        <div class="raed-director-body" style="max-height:74vh; overflow-y:auto;">
          <div class="raed-ctrl-card">
            <div class="raed-ctrl-card-title">📋 نطاق الطباعة والأقسام</div>
            <div class="raed-ctrl-radio-row">
              <label class="raed-ctrl-radio">
                <input type="radio" name="qp_mode" value="selected" ${p.mode !== 'active_only' ? 'checked' : ''} onchange="window.PrintAndHtmlManager._toggleQpSections()">
                <span>طباعة الأقسام المحددة أدناه</span>
              </label>
              <label class="raed-ctrl-radio">
                <input type="radio" name="qp_mode" value="active_only" ${p.mode === 'active_only' ? 'checked' : ''} onchange="window.PrintAndHtmlManager._toggleQpSections()">
                <span>طباعة التبويب المفتوح حالياً فقط</span>
              </label>
            </div>

            <div id="qp-sections-grid" class="raed-ctrl-checks-grid" style="${p.mode === 'active_only' ? 'opacity:0.45; pointer-events:none;' : ''}">
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_prep" ${p.sections.prep ? 'checked' : ''}><span>📋 التحضير الميداني الشامل</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_summary" ${p.sections.summary ? 'checked' : ''}><span>📚 الملخص والمفاهيم</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_explain" ${p.sections.explain ? 'checked' : ''}><span>🧠 الشارح بالأمثلة</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_worksheet" ${p.sections.worksheet ? 'checked' : ''}><span>📄 ورقة العمل</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_socratic" ${p.sections.socratic ? 'checked' : ''}><span>🏛️ منصة سقراط التوليدية</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_tools" ${p.sections.tools ? 'checked' : ''}><span>🖥️ المختبر التفاعلي</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_sec_quiz" ${p.sections.quiz ? 'checked' : ''}><span>📝 الاختبار المقنن</span></label>
            </div>
          </div>

          <div class="raed-ctrl-card">
            <div class="raed-ctrl-card-title">🎛️ خيارات العرض والتنسيق عند الطباعة</div>
            <div class="raed-ctrl-checks-grid">
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_custom_header" ${p.showCustomHeader ? 'checked' : ''}><span>🏛️ إدراج الترويسة الرسمية المخصصة</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_lesson_banner" ${p.showLessonBanner ? 'checked' : ''}><span>🏷️ إظهار بطاقة عنوان الدرس</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_meta_badges" ${p.showMetaBadges ? 'checked' : ''}><span>🔖 إظهار شارات العضوية والاختبار</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_solutions" ${p.showSolutions ? 'checked' : ''}><span>✅ إظهار الحلول النموذجية والشروح</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_figures" ${p.showFigures ? 'checked' : ''}><span>🖼️ إظهار الأشكال والصور</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_page_break" ${p.pageBreakBetweenSections ? 'checked' : ''}><span>📄 فاصل صفحة بين الأقسام</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_border_frame" ${p.showBorderFrame ? 'checked' : ''}><span>🖼️ إطار رسمي للصفحة</span></label>
              <label class="raed-ctrl-check"><input type="checkbox" id="qp_footer" ${h.showFooter ? 'checked' : ''}><span>📌 إظهار التذييل السفلي</span></label>
            </div>
          </div>

          <div class="raed-ctrl-card">
            <div class="raed-ctrl-card-title" style="display:flex; justify-content:space-between; align-items:center;">
              <span>🏛️ الترويسة الرسمية السريعة</span>
              <button type="button" class="nav-btn" style="font-size:0.76rem; padding:4px 10px;" onclick="document.getElementById('raed-print-control-modal').remove(); window.FirebaseAuthManager && window.FirebaseAuthManager.openDirectorDashboard('print-settings');">
                ⚙️ تعديل كامل الترويسة والشعار
              </button>
            </div>
            <div class="raed-ctrl-inputs-grid">
              <div class="raed-ctrl-field">
                <label>الجهة / الوزارة</label>
                <input type="text" id="qp_hdr_ministry" value="${escHtml(h.ministry)}">
              </div>
              <div class="raed-ctrl-field">
                <label>إدارة التعليم</label>
                <input type="text" id="qp_hdr_district" value="${escHtml(h.district)}">
              </div>
              <div class="raed-ctrl-field">
                <label>اسم المدرسة / المنصة</label>
                <input type="text" id="qp_hdr_school" value="${escHtml(h.school)}">
              </div>
              <div class="raed-ctrl-field">
                <label>اسم المعلم / المشرف</label>
                <input type="text" id="qp_hdr_teacher" value="${escHtml(h.teacher)}">
              </div>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:14px;">
            <label class="raed-ctrl-check" style="margin:0;">
              <input type="checkbox" id="qp_save_default" checked>
              <span>💾 حفظ هذه الإعدادات كافتراضي لجميع المستخدمين</span>
            </label>
            <div style="display:flex; gap:8px;">
              <button type="button" class="nav-btn" onclick="document.getElementById('raed-print-control-modal').remove()">إلغاء</button>
              <button type="button" class="nav-btn primary" onclick="window.PrintAndHtmlManager._executeQuickPrint()">🖨️ طباعة الآن</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal._contextMeta = contextMeta;
    document.body.appendChild(modal);
  }

  function _toggleQpSections() {
    const modeEl = document.querySelector('input[name="qp_mode"]:checked');
    const grid = document.getElementById('qp-sections-grid');
    if (!grid || !modeEl) return;
    if (modeEl.value === 'active_only') {
      grid.style.opacity = '0.45';
      grid.style.pointerEvents = 'none';
    } else {
      grid.style.opacity = '1';
      grid.style.pointerEvents = 'auto';
    }
  }

  async function _executeQuickPrint() {
    const modal = document.getElementById('raed-print-control-modal');
    if (!modal) return;
    const contextMeta = modal._contextMeta || detectCurrentContextMeta();

    const modeEl = document.querySelector('input[name="qp_mode"]:checked');
    const updated = {
      header: {
        ministry: (document.getElementById('qp_hdr_ministry') || {}).value || '',
        district: (document.getElementById('qp_hdr_district') || {}).value || '',
        school: (document.getElementById('qp_hdr_school') || {}).value || '',
        teacher: (document.getElementById('qp_hdr_teacher') || {}).value || '',
        showFooter: !!(document.getElementById('qp_footer') && document.getElementById('qp_footer').checked)
      },
      print: {
        mode: modeEl ? modeEl.value : 'selected',
        showCustomHeader: !!(document.getElementById('qp_custom_header') && document.getElementById('qp_custom_header').checked),
        showLessonBanner: !!(document.getElementById('qp_lesson_banner') && document.getElementById('qp_lesson_banner').checked),
        showMetaBadges: !!(document.getElementById('qp_meta_badges') && document.getElementById('qp_meta_badges').checked),
        showSolutions: !!(document.getElementById('qp_solutions') && document.getElementById('qp_solutions').checked),
        showFigures: !!(document.getElementById('qp_figures') && document.getElementById('qp_figures').checked),
        pageBreakBetweenSections: !!(document.getElementById('qp_page_break') && document.getElementById('qp_page_break').checked),
        showBorderFrame: !!(document.getElementById('qp_border_frame') && document.getElementById('qp_border_frame').checked),
        sections: {
          prep: !!(document.getElementById('qp_sec_prep') && document.getElementById('qp_sec_prep').checked),
          summary: !!(document.getElementById('qp_sec_summary') && document.getElementById('qp_sec_summary').checked),
          explain: !!(document.getElementById('qp_sec_explain') && document.getElementById('qp_sec_explain').checked),
          worksheet: !!(document.getElementById('qp_sec_worksheet') && document.getElementById('qp_sec_worksheet').checked),
          socratic: !!(document.getElementById('qp_sec_socratic') && document.getElementById('qp_sec_socratic').checked),
          tools: !!(document.getElementById('qp_sec_tools') && document.getElementById('qp_sec_tools').checked),
          quiz: !!(document.getElementById('qp_sec_quiz') && document.getElementById('qp_sec_quiz').checked)
        }
      }
    };

    const tempConfig = deepMerge(currentConfig, updated);
    const saveDefault = !!(document.getElementById('qp_save_default') && document.getElementById('qp_save_default').checked);
    if (saveDefault) {
      await updateConfig(updated, true);
    }

    modal.remove();
    applyPrintConfigToDom(tempConfig, contextMeta);
    setTimeout(function () {
      window.print();
    }, 80);
  }

  /**
   * Render Admin Print & Header Settings Tab inside Director Dashboard
   */
  function renderDirectorPrintSettingsHtml() {
    const cfg = getConfig();
    const h = cfg.header;
    const p = cfg.print;
    const previewHtml = buildLetterheadHtml(cfg, {
      title: 'معاينة الترويسة الرسمية عند الطباعة',
      subtitle: h.subtitle,
      grade: 'السادس الابتدائي / المتوسط / الثانوي'
    });

    return `
      <div class="raed-admin-settings-wrap" id="dir-print-settings-panel">
        <!-- Letterhead Live Preview -->
        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">👁️ معاينة حية للترويسة الرسمية</div>
          <div id="dir-lh-preview" class="raed-lh-preview-box">
            ${h.enabled ? previewHtml : '<div style="text-align:center; padding:16px; color:#64748b; font-weight:700;">الترويسة الرسمية مخفية حالياً</div>'}
          </div>
        </div>

        <!-- Letterhead Configuration -->
        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">🏛️ إعدادات الترويسة والشعارات والتذييل</div>
          <div class="raed-ctrl-checks-grid" style="margin-bottom:12px;">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_hdr_enabled" ${h.enabled ? 'checked' : ''} onchange="window.PrintAndHtmlManager._refreshDirPreview()"><span>تفعيل الترويسة الرسمية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_hdr_moe_logo" ${h.showMinistryLogo ? 'checked' : ''} onchange="window.PrintAndHtmlManager._refreshDirPreview()"><span>إظهار شعار وزارة التعليم</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_hdr_school_logo" ${h.showSchoolLogo ? 'checked' : ''} onchange="window.PrintAndHtmlManager._refreshDirPreview()"><span>إظهار شعار المدرسة / المنصة</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_hdr_ribbon" ${h.showTopRibbon ? 'checked' : ''} onchange="window.PrintAndHtmlManager._refreshDirPreview()"><span>إظهار الشريط العلوي الزخرفي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_hdr_footer" ${h.showFooter ? 'checked' : ''}><span>إظهار التذييل السفلي</span></label>
          </div>

          <div class="raed-ctrl-inputs-grid">
            <div class="raed-ctrl-field">
              <label>الدولة / الجهة العليا</label>
              <input type="text" id="dir_hdr_ministry" value="${escHtml(h.ministry)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>الوزارة</label>
              <input type="text" id="dir_hdr_department" value="${escHtml(h.department)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>إدارة التعليم</label>
              <input type="text" id="dir_hdr_district" value="${escHtml(h.district)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>اسم المدرسة / المنصة</label>
              <input type="text" id="dir_hdr_school" value="${escHtml(h.school)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>اسم المعلم / المشرف</label>
              <input type="text" id="dir_hdr_teacher" value="${escHtml(h.teacher)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>اسم مدير المدرسة (اختياري)</label>
              <input type="text" id="dir_hdr_principal" value="${escHtml(h.principal)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>العام الدراسي</label>
              <input type="text" id="dir_hdr_year" value="${escHtml(h.academicYear)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
            <div class="raed-ctrl-field">
              <label>العنوان الفرعي للترويسة</label>
              <input type="text" id="dir_hdr_subtitle" value="${escHtml(h.subtitle)}" oninput="window.PrintAndHtmlManager._refreshDirPreview()">
            </div>
          </div>

          <div class="raed-ctrl-field" style="margin-top:10px;">
            <label>نص التذييل السفلي</label>
            <input type="text" id="dir_hdr_footer_text" value="${escHtml(h.footerText)}">
          </div>

          <div style="margin-top:12px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <label class="nav-btn" style="cursor:pointer; font-size:0.82rem;">
              🖼️ رفع شعار مخصص للمدرسة / المنصة
              <input type="file" accept="image/*" style="display:none;" onchange="window.PrintAndHtmlManager._handleLogoUpload(this)">
            </label>
            ${h.customLogoDataUrl ? `<button type="button" class="nav-btn" style="font-size:0.82rem; color:#dc2626;" onclick="window.PrintAndHtmlManager._clearCustomLogo()">🗑️ إزالة الشعار المخصص</button>` : '<span style="font-size:0.78rem; color:var(--text-muted);">يُستخدم شعار المنصة الافتراضي حالياً</span>'}
          </div>
        </div>

        <!-- Platform Print Controls -->
        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">🖨️ التحكم الافتراضي فيما يُطبع من المنصة</div>
          <div class="raed-ctrl-radio-row">
            <label class="raed-ctrl-radio">
              <input type="radio" name="dir_print_mode" value="selected" ${p.mode !== 'active_only' ? 'checked' : ''}>
              <span>طباعة الأقسام المحددة</span>
            </label>
            <label class="raed-ctrl-radio">
              <input type="radio" name="dir_print_mode" value="active_only" ${p.mode === 'active_only' ? 'checked' : ''}>
              <span>طباعة التبويب المفتوح فقط</span>
            </label>
          </div>
          <div class="raed-ctrl-checks-grid" style="margin-bottom:10px;">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_prep" ${p.sections.prep ? 'checked' : ''}><span>📋 التحضير الميداني</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_summary" ${p.sections.summary ? 'checked' : ''}><span>📚 الملخص والمفاهيم</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_explain" ${p.sections.explain ? 'checked' : ''}><span>🧠 الشارح بالأمثلة</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_worksheet" ${p.sections.worksheet ? 'checked' : ''}><span>📄 ورقة العمل</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_socratic" ${p.sections.socratic ? 'checked' : ''}><span>🏛️ منصة سقراط</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_tools" ${p.sections.tools ? 'checked' : ''}><span>🖥️ المختبر التفاعلي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_quiz" ${p.sections.quiz ? 'checked' : ''}><span>📝 الاختبار المقنن</span></label>
          </div>
          <hr style="border:none; border-top:1px solid var(--border-light); margin:10px 0;">
          <div class="raed-ctrl-checks-grid">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_custom_hdr" ${p.showCustomHeader ? 'checked' : ''}><span>🏛️ إدراج الترويسة الرسمية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_banner" ${p.showLessonBanner ? 'checked' : ''}><span>🏷️ بطاقة عنوان الدرس</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_meta" ${p.showMetaBadges ? 'checked' : ''}><span>🔖 شارات المعلومات</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_solutions" ${p.showSolutions ? 'checked' : ''}><span>✅ إظهار الحلول والشروح</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_figures" ${p.showFigures ? 'checked' : ''}><span>🖼️ إظهار الأشكال والصور</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_break" ${p.pageBreakBetweenSections ? 'checked' : ''}><span>📄 فاصل صفحة بين الأقسام</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_p_frame" ${p.showBorderFrame ? 'checked' : ''}><span>🖼️ إطار رسمي للصفحة</span></label>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px;">
          <button type="button" class="nav-btn" onclick="window.PrintAndHtmlManager.resetDefaults().then(function(ok){ if(ok && window.FirebaseAuthManager) window.FirebaseAuthManager.refreshDirectorModal('print-settings'); })">
            🔄 استعادة الافتراضي
          </button>
          <button type="button" class="nav-btn primary" onclick="window.PrintAndHtmlManager._saveDirectorPrintSettings()">
            💾 حفظ إعدادات الطباعة والترويسة
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render Admin Student HTML Export Visibility Tab inside Director Dashboard
   */
  function renderDirectorHtmlSettingsHtml() {
    const cfg = getConfig();
    const x = cfg.htmlExport;

    return `
      <div class="raed-admin-settings-wrap" id="dir-html-settings-panel">
        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">🌐 الترويسة وعناصر الواجهة في ملف HTML للطالب</div>
          <div class="raed-ctrl-checks-grid">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_topbar" ${x.showTopBar ? 'checked' : ''}><span>📌 الشريط العلوي التفاعلي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_official_hdr" ${x.showOfficialHeader ? 'checked' : ''}><span>🏛️ الترويسة الرسمية المخصصة</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_hdr_card" ${x.showHeaderCard ? 'checked' : ''}><span>🏷️ بطاقة عنوان الدرس</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_teacher" ${x.showTeacherChip ? 'checked' : ''}><span>👨‍🏫 شارة اسم المعلم / المشرف</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_meta" ${x.showMetaChips ? 'checked' : ''}><span>🔖 شارات الوزارة والمنهج</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_roadmap" ${x.showRoadmap ? 'checked' : ''}><span>🗺️ شريط التنقل بين المحطات</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_theme" ${x.showThemeToggle ? 'checked' : ''}><span>🌙 زر تبديل الوضع الليلي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_printbtn" ${x.showPrintBtn ? 'checked' : ''}><span>🖨️ زر الطباعة / PDF للطالب</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_copybtn" ${x.showCopyLinkBtn ? 'checked' : ''}><span>🔗 زر نسخ الرابط</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_footer" ${x.showFooter ? 'checked' : ''}><span>📎 التذييل السفلي</span></label>
          </div>
        </div>

        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">📚 الأقسام والمحطات التي تظهر للطالب في ملف HTML</div>
          <div class="raed-ctrl-checks-grid">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_obj" ${x.sections.objectives ? 'checked' : ''}><span>🎯 ١. نواتج التعلم والمفاهيم الأساسية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_soc" ${x.sections.socratic ? 'checked' : ''}><span>🏛️ ٢. المحاورة السقراطية التفاعلية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_exp" ${x.sections.explanation ? 'checked' : ''}><span>📖 ٣. الشرح والأمثلة المحلولة</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_pit" ${x.sections.pitfalls ? 'checked' : ''}><span>⚠️ ٤. فخاخ التفكير والأخطاء الشائعة</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_quiz" ${x.sections.quiz ? 'checked' : ''}><span>📝 ٥. الاختبار الذاتي التفاعلي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_sec_cls" ${x.sections.closure ? 'checked' : ''}><span>🏁 ٦. الغلق والواجب المنزلي</span></label>
          </div>
        </div>

        <div class="raed-ctrl-card">
          <div class="raed-ctrl-card-title">📝 تفاصيل الاختبار والحلول والطباعة داخل ملف HTML</div>
          <div class="raed-ctrl-checks-grid">
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_mcq" ${x.quizOptions.showMcq ? 'checked' : ''}><span>🔹 أسئلة الاختيار من متعدد</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_tf" ${x.quizOptions.showTf ? 'checked' : ''}><span>🔹 أسئلة الصواب والخطأ</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_essay" ${x.quizOptions.showEssay ? 'checked' : ''}><span>✍️ المسائل المقالية والتحليلية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_score" ${x.quizOptions.showScoreBanner ? 'checked' : ''}><span>🏆 لوحة النتيجة الفورية</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_expl" ${x.quizOptions.showExplanations ? 'checked' : ''}><span>💡 إظهار التفسير بعد إجابة الطالب</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_q_solbtn" ${x.quizOptions.showSolutionButtons ? 'checked' : ''}><span>👁️ أزرار كشف الحل النموذجي</span></label>
            <label class="raed-ctrl-check"><input type="checkbox" id="dir_h_print_sols" ${x.printSolutionsInHtml ? 'checked' : ''}><span>🖨️ طباعة الحلول تلقائياً عند طباعة HTML</span></label>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px;">
          <button type="button" class="nav-btn" onclick="window.PrintAndHtmlManager.resetDefaults().then(function(ok){ if(ok && window.FirebaseAuthManager) window.FirebaseAuthManager.refreshDirectorModal('html-settings'); })">
            🔄 استعادة الافتراضي
          </button>
          <button type="button" class="nav-btn primary" onclick="window.PrintAndHtmlManager._saveDirectorHtmlSettings()">
            💾 حفظ إعدادات ملف HTML للطالب
          </button>
        </div>
      </div>
    `;
  }

  function _readDirHeaderFields() {
    return {
      enabled: !!(document.getElementById('dir_hdr_enabled') && document.getElementById('dir_hdr_enabled').checked),
      showMinistryLogo: !!(document.getElementById('dir_hdr_moe_logo') && document.getElementById('dir_hdr_moe_logo').checked),
      showSchoolLogo: !!(document.getElementById('dir_hdr_school_logo') && document.getElementById('dir_hdr_school_logo').checked),
      showTopRibbon: !!(document.getElementById('dir_hdr_ribbon') && document.getElementById('dir_hdr_ribbon').checked),
      showFooter: !!(document.getElementById('dir_hdr_footer') && document.getElementById('dir_hdr_footer').checked),
      ministry: (document.getElementById('dir_hdr_ministry') || {}).value || '',
      department: (document.getElementById('dir_hdr_department') || {}).value || '',
      district: (document.getElementById('dir_hdr_district') || {}).value || '',
      school: (document.getElementById('dir_hdr_school') || {}).value || '',
      teacher: (document.getElementById('dir_hdr_teacher') || {}).value || '',
      principal: (document.getElementById('dir_hdr_principal') || {}).value || '',
      academicYear: (document.getElementById('dir_hdr_year') || {}).value || '',
      subtitle: (document.getElementById('dir_hdr_subtitle') || {}).value || '',
      footerText: (document.getElementById('dir_hdr_footer_text') || {}).value || ''
    };
  }

  function _refreshDirPreview() {
    const box = document.getElementById('dir-lh-preview');
    if (!box) return;
    const hdr = _readDirHeaderFields();
    const merged = deepMerge(currentConfig, { header: hdr });
    if (!merged.header.enabled) {
      box.innerHTML = '<div style="text-align:center; padding:16px; color:#64748b; font-weight:700;">الترويسة الرسمية مخفية حالياً</div>';
    } else {
      box.innerHTML = buildLetterheadHtml(merged, {
        title: 'معاينة الترويسة الرسمية عند الطباعة',
        subtitle: merged.header.subtitle,
        grade: 'السادس الابتدائي / المتوسط / الثانوي'
      });
    }
  }

  function _handleLogoUpload(inputEl) {
    if (!isAdmin() || !inputEl || !inputEl.files || !inputEl.files[0]) return;
    const file = inputEl.files[0];
    if (file.size > 600 * 1024) {
      showToast('⚠️ حجم الشعار كبير (الحد الأقصى 600 كيلوبايت لضمان سرعة المزامنة).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async function (e) {
      await updateConfig({ header: { customLogoDataUrl: e.target.result } }, true);
      showToast('✓ تم رفع الشعار المخصص بنجاح!', 'success');
      if (global.FirebaseAuthManager && typeof global.FirebaseAuthManager.refreshDirectorModal === 'function') {
        global.FirebaseAuthManager.refreshDirectorModal('print-settings');
      }
    };
    reader.readAsDataURL(file);
  }

  async function _clearCustomLogo() {
    if (!isAdmin()) return;
    await updateConfig({ header: { customLogoDataUrl: '' } }, true);
    showToast('✓ تم إزالة الشعار المخصص والعودة للشعار الافتراضي.', 'success');
    if (global.FirebaseAuthManager && typeof global.FirebaseAuthManager.refreshDirectorModal === 'function') {
      global.FirebaseAuthManager.refreshDirectorModal('print-settings');
    }
  }

  async function _saveDirectorPrintSettings() {
    const modeEl = document.querySelector('input[name="dir_print_mode"]:checked');
    const updated = {
      header: _readDirHeaderFields(),
      print: {
        mode: modeEl ? modeEl.value : 'selected',
        showCustomHeader: !!(document.getElementById('dir_p_custom_hdr') && document.getElementById('dir_p_custom_hdr').checked),
        showLessonBanner: !!(document.getElementById('dir_p_banner') && document.getElementById('dir_p_banner').checked),
        showMetaBadges: !!(document.getElementById('dir_p_meta') && document.getElementById('dir_p_meta').checked),
        showSolutions: !!(document.getElementById('dir_p_solutions') && document.getElementById('dir_p_solutions').checked),
        showFigures: !!(document.getElementById('dir_p_figures') && document.getElementById('dir_p_figures').checked),
        pageBreakBetweenSections: !!(document.getElementById('dir_p_break') && document.getElementById('dir_p_break').checked),
        showBorderFrame: !!(document.getElementById('dir_p_frame') && document.getElementById('dir_p_frame').checked),
        sections: {
          prep: !!(document.getElementById('dir_p_prep') && document.getElementById('dir_p_prep').checked),
          summary: !!(document.getElementById('dir_p_summary') && document.getElementById('dir_p_summary').checked),
          explain: !!(document.getElementById('dir_p_explain') && document.getElementById('dir_p_explain').checked),
          worksheet: !!(document.getElementById('dir_p_worksheet') && document.getElementById('dir_p_worksheet').checked),
          socratic: !!(document.getElementById('dir_p_socratic') && document.getElementById('dir_p_socratic').checked),
          tools: !!(document.getElementById('dir_p_tools') && document.getElementById('dir_p_tools').checked),
          quiz: !!(document.getElementById('dir_p_quiz') && document.getElementById('dir_p_quiz').checked)
        }
      }
    };
    await updateConfig(updated, false);
  }

  async function _saveDirectorHtmlSettings() {
    const updated = {
      htmlExport: {
        showTopBar: !!(document.getElementById('dir_h_topbar') && document.getElementById('dir_h_topbar').checked),
        showOfficialHeader: !!(document.getElementById('dir_h_official_hdr') && document.getElementById('dir_h_official_hdr').checked),
        showHeaderCard: !!(document.getElementById('dir_h_hdr_card') && document.getElementById('dir_h_hdr_card').checked),
        showTeacherChip: !!(document.getElementById('dir_h_teacher') && document.getElementById('dir_h_teacher').checked),
        showMetaChips: !!(document.getElementById('dir_h_meta') && document.getElementById('dir_h_meta').checked),
        showRoadmap: !!(document.getElementById('dir_h_roadmap') && document.getElementById('dir_h_roadmap').checked),
        showThemeToggle: !!(document.getElementById('dir_h_theme') && document.getElementById('dir_h_theme').checked),
        showPrintBtn: !!(document.getElementById('dir_h_printbtn') && document.getElementById('dir_h_printbtn').checked),
        showCopyLinkBtn: !!(document.getElementById('dir_h_copybtn') && document.getElementById('dir_h_copybtn').checked),
        showFooter: !!(document.getElementById('dir_h_footer') && document.getElementById('dir_h_footer').checked),
        printSolutionsInHtml: !!(document.getElementById('dir_h_print_sols') && document.getElementById('dir_h_print_sols').checked),
        sections: {
          objectives: !!(document.getElementById('dir_h_sec_obj') && document.getElementById('dir_h_sec_obj').checked),
          socratic: !!(document.getElementById('dir_h_sec_soc') && document.getElementById('dir_h_sec_soc').checked),
          explanation: !!(document.getElementById('dir_h_sec_exp') && document.getElementById('dir_h_sec_exp').checked),
          pitfalls: !!(document.getElementById('dir_h_sec_pit') && document.getElementById('dir_h_sec_pit').checked),
          quiz: !!(document.getElementById('dir_h_sec_quiz') && document.getElementById('dir_h_sec_quiz').checked),
          closure: !!(document.getElementById('dir_h_sec_cls') && document.getElementById('dir_h_sec_cls').checked)
        },
        quizOptions: {
          showMcq: !!(document.getElementById('dir_h_q_mcq') && document.getElementById('dir_h_q_mcq').checked),
          showTf: !!(document.getElementById('dir_h_q_tf') && document.getElementById('dir_h_q_tf').checked),
          showEssay: !!(document.getElementById('dir_h_q_essay') && document.getElementById('dir_h_q_essay').checked),
          showScoreBanner: !!(document.getElementById('dir_h_q_score') && document.getElementById('dir_h_q_score').checked),
          showExplanations: !!(document.getElementById('dir_h_q_expl') && document.getElementById('dir_h_q_expl').checked),
          showSolutionButtons: !!(document.getElementById('dir_h_q_solbtn') && document.getElementById('dir_h_q_solbtn').checked)
        }
      }
    };
    await updateConfig(updated, false);
  }

  // Auto-init cloud sync once DOM/Firebase is ready
  if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
      setTimeout(initCloudSync, 800);
    });
  }

  global.PrintAndHtmlManager = {
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    getConfig: getConfig,
    updateConfig: updateConfig,
    resetDefaults: resetDefaults,
    onChange: onChange,
    isAdmin: isAdmin,
    buildLetterheadHtml: buildLetterheadHtml,
    applyPrintConfigToDom: applyPrintConfigToDom,
    triggerPrint: triggerPrint,
    openQuickPrintModal: openQuickPrintModal,
    renderDirectorPrintSettingsHtml: renderDirectorPrintSettingsHtml,
    renderDirectorHtmlSettingsHtml: renderDirectorHtmlSettingsHtml,
    initCloudSync: initCloudSync,
    _toggleQpSections: _toggleQpSections,
    _executeQuickPrint: _executeQuickPrint,
    _refreshDirPreview: _refreshDirPreview,
    _handleLogoUpload: _handleLogoUpload,
    _clearCustomLogo: _clearCustomLogo,
    _saveDirectorPrintSettings: _saveDirectorPrintSettings,
    _saveDirectorHtmlSettings: _saveDirectorHtmlSettings
  };

})(typeof window !== 'undefined' ? window : this);
