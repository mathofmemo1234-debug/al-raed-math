/**
 * ==========================================================================
 * منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — (الأول المتوسط ١م • السادس الابتدائي ٦ب)
 * منصة الرائد التعليمية الذكية للرياضيات | أ. محمد عبدالله جمعة
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const STORAGE_KEY_PREFIX = 'raed_exam_draft_v2_';
  const LEGACY_G6_STORAGE_KEY = 'raed_g6_exam_draft_v1';
  const ACTIVE_BOOK_STORAGE_KEY = 'raed_exam_active_book_v2';
  const PROFILE_STORAGE_KEY = 'raed_exam_profile_v1';
  const FONT_PREFS_STORAGE_KEY = 'raed_exam_math_font_v2';
  const ARCHIVE_STORAGE_KEY = 'raed_exam_archive_v1';
  const ARCHIVE_DISMISSED_KEY = 'raed_exam_archive_dismissed_v1';
  const CLOUD_COLLECTION = 'exam_builder_cloud';
  const GAP_LEVELS = ['compact', 'normal', 'wide', 'extra'];
  const MARGIN_LEVELS = ['narrow', 'normal', 'medium', 'wide'];
  const TARGET_PAGES_OPTIONS = ['auto', '2', '3', '4', '5', '6', '8'];
  const DEFAULT_MATCH_COLS = { numA: 5, colA: 40, ans: 10, letB: 5, colB: 40 };
  const MATCH_LETTERS_AR = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع'];
  const MATCH_LETTERS_EN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
  // الإعدادات الافتراضية المعتمدة: خط 15 غامق أسود (قابلة للتحرير)
  const FONT_DEFAULTS = {
    mathFont: 'auto',
    mathFontSize: 15,
    mathFontStyle: 'bold',
    mathFontScope: 'all',
    mathFontColor: '#000000',
    questionGap: 'normal',
    pageMargin: 'normal',
    targetPages: 'auto',
    matchingColWidths: Object.assign({}, DEFAULT_MATCH_COLS)
  };
  const CUSTOM_LOGO_STORAGE_KEY = 'raed_exam_custom_logo_v1';
  const CUSTOM_FULL_HEADER_STORAGE_KEY = 'raed_exam_custom_full_header_v1';
  const PROFILE_KEYS = [
    'ministry', 'district', 'schoolCompany', 'school', 'teacher', 'principal', 'examDate',
    'includeHeader', 'includeLogo', 'includeMoeLogo', 'includeRibbons', 'includeStudentBox', 'includeBorder', 'includeTeacher', 'includePrincipal'
  ];

  const MATH_FONT_PRESETS = [
    { id: 'auto', label: 'الافتراضي المتكامل (Traditional Arabic + Cambria Math + Segoe UI Symbol)' },
    { id: 'Cambria Math', label: 'Cambria Math (خط الرياضيات والمعادلات القياسي)' },
    { id: 'Times New Roman', label: 'Times New Roman (خط الرموز والأرقام الرياضية)' },
    { id: 'KaTeX_Main', label: 'KaTeX Math (خط المعادلات والرموز العلمية)' },
    { id: 'Traditional Arabic', label: 'Traditional Arabic (الخط التقليدي الرسمي للاختبارات)' },
    { id: 'Simplified Arabic', label: 'Simplified Arabic (العربي المبسط)' },
    { id: 'Sakkal Majalla', label: 'Sakkal Majalla (خط مجلة للاختبارات)' },
    { id: 'Cairo', label: 'Cairo (خط كايرو الهندسي الحديث)' },
    { id: 'Amiri', label: 'Amiri (خط أميري للكسور والأسس)' },
    { id: 'Arial', label: 'Arial (خط عريض قياسي عالمي متوافق)' },
    { id: 'Calibri', label: 'Calibri (خط أوفيس الحديث للعلوم والرياضيات)' },
    { id: 'Tahoma', label: 'Tahoma (خط واضح للطباعة والشاشات)' },
    { id: 'Segoe UI', label: 'Segoe UI (خط ويندوز الحديث)' },
    { id: 'Segoe UI Symbol', label: 'Segoe UI Symbol (خط الأسهم والرموز الكيميائية والرياضية)' }
  ];

  const BOOK_PRESETS = {
    g3s: {
      id: 'g3s',
      label: 'الثالث الثانوي (3 ث)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الثالث الثانوي',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «3 ث»',
      grade: 'الثالث الثانوي',
      stage: 'المرحلة الثانوية',
      periodTitle: 'اختبار الفترة الأولى — رياضيات 3-1',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات 3-1',
      periodChapters: ['g3s-t1-c1', 'g3s-t1-c2'],
      finalChapters: ['g3s-t1-c1', 'g3s-t1-c2', 'g3s-t1-c3', 'g3s-t1-c4']
    },
    g2s: {
      id: 'g2s',
      label: 'الثاني الثانوي (2 ث)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الثاني الثانوي',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «2 ث»',
      grade: 'الثاني الثانوي',
      stage: 'المرحلة الثانوية',
      periodTitle: 'اختبار الفترة الأولى — رياضيات 2-1',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات 2-1',
      periodChapters: ['g2s-t1-c1', 'g2s-t1-c2'],
      finalChapters: ['g2s-t1-c1', 'g2s-t1-c2', 'g2s-t1-c3', 'g2s-t1-c4']
    },
    g1s: {
      id: 'g1s',
      label: 'الأول الثانوي (1 ث)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الأول الثانوي',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «1 ث»',
      grade: 'الأول الثانوي',
      stage: 'المرحلة الثانوية',
      periodTitle: 'اختبار الفترة الأولى — رياضيات 1-1',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات 1-1',
      periodChapters: ['g1s-t1-c1', 'g1s-t1-c2'],
      finalChapters: ['g1s-t1-c1', 'g1s-t1-c2', 'g1s-t1-c3', 'g1s-t1-c4']
    },
    g3m: {
      id: 'g3m',
      label: 'الثالث المتوسط (٣ م)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الثالث المتوسط',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «٣ م»',
      grade: 'الثالث المتوسط',
      stage: 'المرحلة المتوسطة',
      periodTitle: 'اختبار الفترة الأولى — رياضيات الثالث المتوسط',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات الثالث المتوسط',
      periodChapters: ['g3m-t1-c1', 'g3m-t1-c2'],
      finalChapters: ['g3m-t1-c1', 'g3m-t1-c2', 'g3m-t1-c3', 'g3m-t1-c4', 'g3m-t1-c5']
    },
    g2m: {
      id: 'g2m',
      label: 'الثاني المتوسط (٢ م)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الثاني المتوسط',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «٢ م»',
      grade: 'الثاني المتوسط',
      stage: 'المرحلة المتوسطة',
      periodTitle: 'اختبار الفترة الأولى — رياضيات الثاني المتوسط',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات الثاني المتوسط',
      periodChapters: ['g2m-t1-c1', 'g2m-t1-c2'],
      finalChapters: ['g2m-t1-c1', 'g2m-t1-c2', 'g2m-t1-c3', 'g2m-t1-c4', 'g2m-t1-c5']
    },
    g1m: {
      id: 'g1m',
      label: 'الأول المتوسط (١ م)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف الأول المتوسط',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «١ م»',
      grade: 'الأول المتوسط',
      stage: 'المرحلة المتوسطة',
      periodTitle: 'اختبار الفترة الأولى — رياضيات الأول المتوسط',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — رياضيات الأول المتوسط',
      periodChapters: ['g1m-t1-c1', 'g1m-t1-c2'],
      finalChapters: ['g1m-t1-c1', 'g1m-t1-c2', 'g1m-t1-c3', 'g1m-t1-c4']
    },
    g6: {
      id: 'g6',
      label: 'السادس الابتدائي (٦ ب)',
      heroTitle: '📝 منشئ الاختبارات التفاعلي (اختبار فترة / اختبار نهائي) — الصف السادس الابتدائي',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «٦ ب»',
      grade: 'السادس الابتدائي',
      stage: 'المرحلة الابتدائية',
      periodTitle: 'اختبار الفترة الأولى — مادة الرياضيات',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — مادة الرياضيات',
      periodChapters: ['g6-t1-c1', 'g6-t1-c2'],
      finalChapters: ['g6-t1-c1', 'g6-t1-c2', 'g6-t1-c3', 'g6-t1-c4', 'g6-t1-c5']
    },
    g6_nafis: {
      id: 'g6_nafis',
      label: '🏆 نافس — سادس (٦ ب)',
      heroTitle: '🏆 منشئ اختبارات نافس الوطنية التفاعلي — الصف السادس الابتدائي',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من مجالات ونماذج «نافس — ٦ ب»',
      grade: 'السادس الابتدائي — نافس',
      stage: 'المرحلة الابتدائية',
      subject: 'الرياضيات',
      periodTitle: 'اختبار تدريبي (نافس) — رياضيات الصف السادس الابتدائي',
      finalTitle: 'الاختبار المحاكي الشامل (نافس) — رياضيات الصف السادس الابتدائي',
      periodChapters: ['g6-nafis-c1', 'g6-nafis-c2', 'g6-nafis-c3', 'g6-nafis-c4'],
      finalChapters: ['g6-nafis-c1', 'g6-nafis-c2', 'g6-nafis-c3', 'g6-nafis-c4', 'g6-nafis-c5', 'g6-nafis-c6']
    },
    sci_g1m: {
      id: 'sci_g1m',
      label: '🔬 علوم — أول متوسط (١ م)',
      heroTitle: '🔬 منشئ اختبارات العلوم التفاعلي — الصف الأول المتوسط (ف١)',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول كتاب «علوم أول متوسط ف١»',
      grade: 'الأول المتوسط',
      stage: 'المرحلة المتوسطة',
      subject: 'العلوم',
      periodTitle: 'اختبار الفترة الأولى — مادة العلوم',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — مادة العلوم',
      periodChapters: ['sci-g1m-t1-c1', 'sci-g1m-t1-c2', 'sci-g1m-t1-c3'],
      finalChapters: ['sci-g1m-t1-c1', 'sci-g1m-t1-c2', 'sci-g1m-t1-c3', 'sci-g1m-t1-c4', 'sci-g1m-t1-c5', 'sci-g1m-t1-c6']
    },
    arb_g1m: {
      id: 'arb_g1m',
      label: '📖 لغتي — أول متوسط (١ م)',
      heroTitle: '📖 منشئ اختبارات لغتي الخالدة التفاعلي — الصف الأول المتوسط (ف١)',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من وحدات «لغتي الخالدة أول متوسط ف١»',
      grade: 'الأول المتوسط',
      stage: 'المرحلة المتوسطة',
      subject: 'لغتي الخالدة',
      periodTitle: 'اختبار الفترة — مادة لغتي الخالدة',
      finalTitle: 'الاختبار النهائي للفصل الدراسي الأول — مادة لغتي الخالدة',
      periodChapters: ['arb-g1m-t1-u1', 'arb-g1m-t1-u2'],
      finalChapters: ['arb-g1m-t1-u1', 'arb-g1m-t1-u2', 'arb-g1m-t1-u3']
    },
    eng_g1m: {
      id: 'eng_g1m',
      label: '🇬🇧 الإنجليزية — SuperGoal 1 (١ م)',
      heroTitle: '🇬🇧 منشئ اختبارات اللغة الإنجليزية التفاعلي — SuperGoal 1 (أول متوسط)',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من وحدات «SuperGoal 1 — Units 1–16»',
      grade: 'First Intermediate (الأول المتوسط)',
      stage: 'المرحلة المتوسطة',
      subject: 'اللغة الإنجليزية (English)',
      periodTitle: 'Mid-Term English Exam — SuperGoal 1',
      finalTitle: 'Final English Exam — SuperGoal 1',
      periodChapters: ['eng-g1m-t1-c1', 'eng-g1m-t1-c2'],
      finalChapters: ['eng-g1m-t1-c1', 'eng-g1m-t1-c2', 'eng-g1m-t2-c1', 'eng-g1m-t2-c2']
    },
    soc_g1m: {
      id: 'soc_g1m',
      label: '🌍 الاجتماعيات — أول متوسط (١ م)',
      heroTitle: '🌍 منشئ اختبارات الدراسات الاجتماعية التفاعلي — الصف الأول المتوسط (ف١ + ف٢)',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من وحدات «الدراسات الاجتماعية أول متوسط»',
      grade: 'الأول المتوسط',
      stage: 'المرحلة المتوسطة',
      subject: 'الدراسات الاجتماعية',
      periodTitle: 'اختبار الفترة — مادة الدراسات الاجتماعية',
      finalTitle: 'الاختبار النهائي — مادة الدراسات الاجتماعية',
      periodChapters: ['soc-g1m-term1-u1', 'soc-g1m-term1-u2', 'soc-g1m-term1-u3', 'soc-g1m-term1-u4'],
      finalChapters: ['soc-g1m-term1-u1', 'soc-g1m-term1-u2', 'soc-g1m-term1-u3', 'soc-g1m-term1-u4', 'soc-g1m-term2-u5', 'soc-g1m-term2-u6', 'soc-g1m-term2-u7', 'soc-g1m-term2-u8']
    },
    chem_g1s: {
      id: 'chem_g1s',
      label: '🧪 كيمياء 1 — أول ثانوي (1 ث)',
      heroTitle: '🧪 منشئ اختبارات كيمياء 1 التفاعلي — الصف الأول الثانوي (نظام المسارات)',
      autogenTitle: '⚡ التوليد المتوازن التلقائي من فصول «كيمياء 1 — أول ثانوي»',
      grade: 'الأول الثانوي (نظام المسارات)',
      stage: 'المرحلة الثانوية',
      subject: 'كيمياء 1',
      periodTitle: 'اختبار الفترة — مادة كيمياء 1',
      finalTitle: 'الاختبار النهائي — مادة كيمياء 1',
      periodChapters: ['chem-g1s-t1-c1', 'chem-g1s-t1-c2', 'chem-g1s-t1-c3'],
      finalChapters: ['chem-g1s-t1-c1', 'chem-g1s-t1-c2', 'chem-g1s-t1-c3', 'chem-g1s-t1-c4', 'chem-g1s-t1-c5']
    }
  };

  function getPreset(bookId) {
    return BOOK_PRESETS[bookId] || BOOK_PRESETS.g1m;
  }

  function isSecondaryBook(bid) {
    const id = bid || (typeof state !== 'undefined' ? state.bookId : '');
    return id === 'g1s' || id === 'g2s' || id === 'g3s' || id === 'eng_g1m' || id === 'chem_g1s';
  }

  function loadSavedProfile() {
    const out = {};
    try {
      if (typeof localStorage === 'undefined') return out;
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          PROFILE_KEYS.forEach(function (k) {
            if (parsed[k] !== undefined) out[k] = parsed[k];
          });
        }
      }
      const logoRaw = localStorage.getItem(CUSTOM_LOGO_STORAGE_KEY);
      if (logoRaw && /^data:image\//i.test(logoRaw)) {
        out.customLogoDataUrl = logoRaw;
      }
      const fullHdrRaw = localStorage.getItem(CUSTOM_FULL_HEADER_STORAGE_KEY);
      if (fullHdrRaw && /^data:image\//i.test(fullHdrRaw)) {
        out.customFullHeaderDataUrl = fullHdrRaw;
      }
    } catch (e) { /* ignore storage errors */ }
    return out;
  }

  function loadFontPrefs() {
    const defaults = Object.assign({}, FONT_DEFAULTS);
    try {
      if (typeof localStorage === 'undefined') return defaults;
      const raw = localStorage.getItem(FONT_PREFS_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaults;
      const validFonts = MATH_FONT_PRESETS.map(function (f) { return f.id; });
      if (validFonts.indexOf(parsed.mathFont) !== -1) defaults.mathFont = parsed.mathFont;
      const sz = Number(parsed.mathFontSize);
      if (Number.isFinite(sz) && sz >= 9 && sz <= 20) defaults.mathFontSize = sz;
      if (['normal', 'bold', 'italic', 'bold-italic'].indexOf(parsed.mathFontStyle) !== -1) defaults.mathFontStyle = parsed.mathFontStyle;
      if (['all', 'math'].indexOf(parsed.mathFontScope) !== -1) defaults.mathFontScope = parsed.mathFontScope;
      if (/^#[0-9a-fA-F]{6}$/.test(String(parsed.mathFontColor || ''))) defaults.mathFontColor = parsed.mathFontColor;
      if (GAP_LEVELS.indexOf(parsed.questionGap) !== -1) defaults.questionGap = parsed.questionGap;
      if (MARGIN_LEVELS.indexOf(parsed.pageMargin) !== -1) defaults.pageMargin = parsed.pageMargin;
      if (TARGET_PAGES_OPTIONS.indexOf(String(parsed.targetPages || 'auto')) !== -1) defaults.targetPages = String(parsed.targetPages || 'auto');
      if (parsed.matchingColWidths && typeof parsed.matchingColWidths === 'object') {
        defaults.matchingColWidths = resolveMatchingCols(parsed.matchingColWidths);
      }
    } catch (e) { /* ignore */ }
    return defaults;
  }

  function resolveMatchingCols(raw) {
    if (global.ExamExporter && typeof global.ExamExporter.resolveMatchingColWidths === 'function') {
      return global.ExamExporter.resolveMatchingColWidths({ colWidths: raw });
    }
    const r = raw || {};
    const clamp = function (v, lo, hi, def) {
      const n = Number(v);
      return Number.isFinite(n) && n >= lo && n <= hi ? n : def;
    };
    let numA = clamp(r.numA, 3, 18, DEFAULT_MATCH_COLS.numA);
    let colA = clamp(r.colA, 12, 70, DEFAULT_MATCH_COLS.colA);
    let ans = clamp(r.ans, 5, 25, DEFAULT_MATCH_COLS.ans);
    let letB = clamp(r.letB, 3, 18, DEFAULT_MATCH_COLS.letB);
    let colB = clamp(r.colB, 12, 70, DEFAULT_MATCH_COLS.colB);
    const s = numA + colA + ans + letB + colB;
    if (Math.abs(s - 100) > 0.01 && s > 0) {
      const k = 100 / s;
      numA = Math.round(numA * k * 10) / 10;
      colA = Math.round(colA * k * 10) / 10;
      ans = Math.round(ans * k * 10) / 10;
      letB = Math.round(letB * k * 10) / 10;
      colB = Math.round((100 - numA - colA - ans - letB) * 10) / 10;
    }
    return { numA: numA, colA: colA, ans: ans, letB: letB, colB: colB };
  }

  function saveFontPrefs(optsObj) {
    try {
      if (typeof localStorage === 'undefined' || !optsObj) return;
      localStorage.setItem(FONT_PREFS_STORAGE_KEY, JSON.stringify({
        mathFont: optsObj.mathFont || 'auto',
        mathFontSize: Number(optsObj.mathFontSize) || FONT_DEFAULTS.mathFontSize,
        mathFontStyle: optsObj.mathFontStyle || FONT_DEFAULTS.mathFontStyle,
        mathFontScope: optsObj.mathFontScope || 'all',
        mathFontColor: optsObj.mathFontColor || FONT_DEFAULTS.mathFontColor,
        questionGap: optsObj.questionGap || FONT_DEFAULTS.questionGap,
        pageMargin: optsObj.pageMargin || FONT_DEFAULTS.pageMargin,
        targetPages: TARGET_PAGES_OPTIONS.indexOf(String(optsObj.targetPages || 'auto')) !== -1 ? String(optsObj.targetPages || 'auto') : 'auto',
        matchingColWidths: resolveMatchingCols(optsObj.matchingColWidths)
      }));
    } catch (e) { /* ignore */ }
  }

  function saveProfile(headerObj) {
    try {
      if (typeof localStorage === 'undefined' || !headerObj) return;
      const prof = {};
      PROFILE_KEYS.forEach(function (k) {
        if (headerObj[k] !== undefined) prof[k] = headerObj[k];
      });
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(prof));
      if (headerObj.customLogoDataUrl && /^data:image\//i.test(headerObj.customLogoDataUrl)) {
        localStorage.setItem(CUSTOM_LOGO_STORAGE_KEY, headerObj.customLogoDataUrl);
      } else {
        localStorage.removeItem(CUSTOM_LOGO_STORAGE_KEY);
      }
      if (headerObj.customFullHeaderDataUrl && /^data:image\//i.test(headerObj.customFullHeaderDataUrl)) {
        localStorage.setItem(CUSTOM_FULL_HEADER_STORAGE_KEY, headerObj.customFullHeaderDataUrl);
      } else {
        localStorage.removeItem(CUSTOM_FULL_HEADER_STORAGE_KEY);
      }
    } catch (e) { /* ignore storage quota errors */ }
  }

  function resizeImageFile(file, maxDim, cb) {
    if (!file || typeof FileReader === 'undefined') return;
    const utils = getUtils();
    const isSec = isSecondaryBook();
    if (file.size > 8 * 1024 * 1024) {
      if (utils) utils.showToast('حجم الصورة كبير جداً (الحد الأقصى ' + (isSec ? '8' : '٨') + ' ميجابايت).', 'warning', isSec);
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      const rawUrl = String(reader.result || '');
      if (typeof Image === 'undefined' || typeof document === 'undefined') {
        cb(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = function () {
        try {
          const w = img.naturalWidth || img.width || maxDim;
          const h = img.naturalHeight || img.height || maxDim;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          const tw = Math.max(1, Math.round(w * scale));
          const th = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, tw, th);
          ctx.drawImage(img, 0, 0, tw, th);
          cb(canvas.toDataURL('image/png'));
        } catch (e) {
          cb(rawUrl);
        }
      };
      img.onerror = function () { cb(rawUrl); };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  function normalizeHeaderForStage(headerObj, bookId, examType) {
    if (!headerObj || typeof headerObj !== 'object') return headerObj;
    const utils = getUtils();
    const isSec = isSecondaryBook(bookId);
    const isFinal = examType === 'final';
    const defaultInst = isSec
      ? 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام الإنجليزية المعتمدة في المرحلة الثانوية (0-9)، وتأكد من مراجعة إجاباتك قبل التسليم.'
      : 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام العربية المشرقية، وتأكد من مراجعة إجاباتك قبل التسليم.';
    if (utils) {
      Object.keys(headerObj).forEach(function (k) {
        if (typeof headerObj[k] === 'string' && k !== 'customLogoDataUrl') {
          headerObj[k] = isSec ? utils.toWesternDigits(headerObj[k]) : utils.toEasternDigits(headerObj[k]);
        }
      });
    }
    if (isSec) {
      if (!headerObj.instructions || headerObj.instructions.indexOf('المشرقية') !== -1) {
        headerObj.instructions = defaultInst;
      }
      if (!headerObj.duration) headerObj.duration = isFinal ? 'ساعتان' : '45 دقيقة';
    } else {
      if (!headerObj.instructions || headerObj.instructions.indexOf('الإنجليزية') !== -1 || headerObj.instructions.indexOf('الثانوية') !== -1) {
        headerObj.instructions = defaultInst;
      }
      if (!headerObj.duration) headerObj.duration = isFinal ? 'ساعتان' : '٤٥ دقيقة';
    }
    return headerObj;
  }

  function makeDefaultHeader(bookId, examType) {
    const preset = getPreset(bookId);
    const isFinal = examType === 'final';
    const isSec = isSecondaryBook(bookId);
    const base = {
      ministry: 'المملكة العربية السعودية',
      district: 'الإدارة العامة للتعليم بمحافظة جدة',
      schoolCompany: '',
      school: 'المدرسة: ................................',
      stage: preset.stage || 'المرحلة المتوسطة',
      examTitle: isFinal ? preset.finalTitle : preset.periodTitle,
      subject: preset.subject || 'الرياضيات',
      grade: preset.grade,
      term: 'الأول',
      year: isSec ? '1448 هـ' : '١٤٤٨ هـ',
      examDate: '',
      teacher: 'أ. محمد عبدالله جمعة',
      principal: '',
      duration: isFinal ? 'ساعتان' : (isSec ? '45 دقيقة' : '٤٥ دقيقة'),
      instructions: isSec
        ? 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام الإنجليزية المعتمدة في المرحلة الثانوية (0-9)، وتأكد من مراجعة إجاباتك قبل التسليم.'
        : 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام العربية المشرقية، وتأكد من مراجعة إجاباتك قبل التسليم.',
      includeHeader: true,
      includeLogo: true,
      includeMoeLogo: true,
      includeRibbons: true,
      includeStudentBox: true,
      includeBorder: true,
      includeTeacher: true,
      includePrincipal: true,
      customLogoDataUrl: '',
      customFullHeaderDataUrl: ''
    };
    const merged = Object.assign(base, loadSavedProfile());
    return normalizeHeaderForStage(merged, bookId, examType);
  }

  const initialBookId = (function () {
    try {
      if (typeof localStorage !== 'undefined') {
        const savedBook = localStorage.getItem(ACTIVE_BOOK_STORAGE_KEY);
        if (savedBook && BOOK_PRESETS[savedBook]) {
          if (savedBook === 'g3s' && global.GRADE3S_BOOK_DATA) return 'g3s';
          if (savedBook === 'g2s' && global.GRADE2S_BOOK_DATA) return 'g2s';
          if (savedBook === 'g1s' && global.GRADE1S_BOOK_DATA) return 'g1s';
          if (savedBook === 'g3m' && global.GRADE3M_BOOK_DATA) return 'g3m';
          if (savedBook === 'g2m' && global.GRADE2M_BOOK_DATA) return 'g2m';
          if (savedBook === 'g1m' && global.GRADE1M_BOOK_DATA) return 'g1m';
          if (savedBook === 'sci_g1m' && global.SCIENCE_GRADE1M_BOOK_DATA) return 'sci_g1m';
          if (savedBook === 'arb_g1m' && global.ARABIC_GRADE1M_BOOK_DATA) return 'arb_g1m';
          if (savedBook === 'eng_g1m' && global.ENGLISH_GRADE1M_BOOK_DATA) return 'eng_g1m';
          if (savedBook === 'soc_g1m' && global.SOCIAL_GRADE1M_BOOK_DATA) return 'soc_g1m';
          if (savedBook === 'chem_g1s' && global.CHEMISTRY_GRADE1S_BOOK_DATA) return 'chem_g1s';
          if (savedBook === 'g6_nafis' && global.GRADE6_NAFIS_DATA) return 'g6_nafis';
          if (savedBook === 'g6' && global.GRADE6_BOOK_DATA) return 'g6';
        }
      }
    } catch (e) { /* ignore */ }
    return global.GRADE3S_BOOK_DATA ? 'g3s' : (global.GRADE2S_BOOK_DATA ? 'g2s' : (global.GRADE1S_BOOK_DATA ? 'g1s' : (global.GRADE3M_BOOK_DATA ? 'g3m' : (global.GRADE2M_BOOK_DATA ? 'g2m' : (global.GRADE1M_BOOK_DATA ? 'g1m' : 'g6')))));
  })();

  const state = {
    bookId: initialBookId,
    examType: 'period', // 'period' | 'final'
    header: makeDefaultHeader(initialBookId, 'period'),
    options: Object.assign({
      includeAnswerKey: true,
      groupByType: true,
      essaySectionTitle: '',
      essayChooseOne: false,
      essayRequiredCount: 'all'
    }, loadFontPrefs()),
    autoGen: {
      chapters: getPreset(initialBookId).periodChapters.slice(),
      mcqCount: 10,
      tfCount: 5,
      essayCount: 3,
      essayMarksPerQ: 2,
      matchingCount: 0,
      matchingRows: 4
    },
    questions: [],
    editingIndex: -1,
    showPreview: false,
    showArchive: false,
    showCustomModal: false,
    selectedIndices: {},
    subsetBuilder: {
      open: false,
      mode: 'random', // 'random' | 'manual'
      pool: null,
      mcq: 0,
      tf: 0,
      matching: 0,
      essay: 0,
      manualPicked: {},
      archiveFirst: true
    },
    revisionBuilder: {
      open: false,
      totalCount: 10,
      archiveFirst: true
    },
    customType: 'mcq',
    customMatchingRows: 4,
    customMatchingRight: ['', '', '', ''],
    customMatchingLeft: ['', '', '', '', ''],
    customMatchingMatches: [0, 1, 2, 3],
    customMatchingPrompt: '',
    customMatchingAutoShuffle: true,
    customMatchingColWidths: Object.assign({}, DEFAULT_MATCH_COLS),
    customDraftImage: '',
    customDraftCaption: '',
    dragIndex: -1,
    showAllBooks: false,
    container: null
  };

  function getUtils() {
    return global.ArabicUtils;
  }

  function getBookData(bookId) {
    const bid = bookId || state.bookId;
    if (bid === 'g3s' && global.GRADE3S_BOOK_DATA) return global.GRADE3S_BOOK_DATA;
    if (bid === 'g2s' && global.GRADE2S_BOOK_DATA) return global.GRADE2S_BOOK_DATA;
    if (bid === 'g1s' && global.GRADE1S_BOOK_DATA) return global.GRADE1S_BOOK_DATA;
    if (bid === 'g3m' && global.GRADE3M_BOOK_DATA) return global.GRADE3M_BOOK_DATA;
    if (bid === 'g2m' && global.GRADE2M_BOOK_DATA) return global.GRADE2M_BOOK_DATA;
    if (bid === 'g1m' && global.GRADE1M_BOOK_DATA) return global.GRADE1M_BOOK_DATA;
    if (bid === 'sci_g1m' && global.SCIENCE_GRADE1M_BOOK_DATA) return global.SCIENCE_GRADE1M_BOOK_DATA;
    if (bid === 'arb_g1m' && global.ARABIC_GRADE1M_BOOK_DATA) return global.ARABIC_GRADE1M_BOOK_DATA;
    if (bid === 'eng_g1m' && global.ENGLISH_GRADE1M_BOOK_DATA) return global.ENGLISH_GRADE1M_BOOK_DATA;
    if (bid === 'soc_g1m' && global.SOCIAL_GRADE1M_BOOK_DATA) return global.SOCIAL_GRADE1M_BOOK_DATA;
    if (bid === 'chem_g1s' && global.CHEMISTRY_GRADE1S_BOOK_DATA) return global.CHEMISTRY_GRADE1S_BOOK_DATA;
    if (bid === 'g6_nafis' && global.GRADE6_NAFIS_DATA) return global.GRADE6_NAFIS_DATA;
    if (bid === 'g6' && global.GRADE6_BOOK_DATA) return global.GRADE6_BOOK_DATA;
    if (global.GRADE3S_BOOK_DATA) return global.GRADE3S_BOOK_DATA;
    if (global.GRADE2S_BOOK_DATA) return global.GRADE2S_BOOK_DATA;
    if (global.GRADE1S_BOOK_DATA) return global.GRADE1S_BOOK_DATA;
    if (global.GRADE3M_BOOK_DATA) return global.GRADE3M_BOOK_DATA;
    if (global.GRADE2M_BOOK_DATA) return global.GRADE2M_BOOK_DATA;
    if (global.GRADE1M_BOOK_DATA) return global.GRADE1M_BOOK_DATA;
    if (global.GRADE6_BOOK_DATA) return global.GRADE6_BOOK_DATA;
    if (global.GRADE6_NAFIS_DATA) return global.GRADE6_NAFIS_DATA;
    if (global.SCIENCE_GRADE1M_BOOK_DATA) return global.SCIENCE_GRADE1M_BOOK_DATA;
    if (global.ARABIC_GRADE1M_BOOK_DATA) return global.ARABIC_GRADE1M_BOOK_DATA;
    if (global.ENGLISH_GRADE1M_BOOK_DATA) return global.ENGLISH_GRADE1M_BOOK_DATA;
    if (global.SOCIAL_GRADE1M_BOOK_DATA) return global.SOCIAL_GRADE1M_BOOK_DATA;
    if (global.CHEMISTRY_GRADE1S_BOOK_DATA) return global.CHEMISTRY_GRADE1S_BOOK_DATA;
    return { chapters: [], flatQuestionBank: [] };
  }

  function inferQuestionBookId(q) {
    if (!q) return state.bookId;
    if (q.gradeId === 'g3s' || (q.lessonId && q.lessonId.indexOf('g3s') === 0) || (q.chapterId && q.chapterId.indexOf('g3s') === 0)) {
      return 'g3s';
    }
    if (q.gradeId === 'g2s' || (q.lessonId && q.lessonId.indexOf('g2s') === 0) || (q.chapterId && q.chapterId.indexOf('g2s') === 0)) {
      return 'g2s';
    }
    if (q.gradeId === 'g1s' || (q.lessonId && q.lessonId.indexOf('g1s') === 0) || (q.chapterId && q.chapterId.indexOf('g1s') === 0)) {
      return 'g1s';
    }
    if (q.gradeId === 'g3m' || (q.lessonId && q.lessonId.indexOf('g3m') === 0) || (q.chapterId && q.chapterId.indexOf('g3m') === 0)) {
      return 'g3m';
    }
    if (q.gradeId === 'g2m' || (q.lessonId && q.lessonId.indexOf('g2m') === 0) || (q.chapterId && q.chapterId.indexOf('g2m') === 0)) {
      return 'g2m';
    }
    if (q.gradeId === 'g1m' || (q.lessonId && q.lessonId.indexOf('g1m') === 0) || (q.chapterId && q.chapterId.indexOf('g1m') === 0)) {
      return 'g1m';
    }
    if (q.gradeId === 'sci_g1m' || (q.lessonId && q.lessonId.indexOf('sci-g1m') === 0) || (q.chapterId && q.chapterId.indexOf('sci-g1m') === 0)) {
      return 'sci_g1m';
    }
    if (q.gradeId === 'arb_g1m' || (q.lessonId && q.lessonId.indexOf('arb-g1m') === 0) || (q.chapterId && q.chapterId.indexOf('arb-g1m') === 0)) {
      return 'arb_g1m';
    }
    if (q.gradeId === 'eng_g1m' || (q.lessonId && q.lessonId.indexOf('eng-g1m') === 0) || (q.chapterId && q.chapterId.indexOf('eng-g1m') === 0)) {
      return 'eng_g1m';
    }
    if (q.gradeId === 'soc_g1m' || (q.lessonId && q.lessonId.indexOf('soc-g1m') === 0) || (q.chapterId && q.chapterId.indexOf('soc-g1m') === 0)) {
      return 'soc_g1m';
    }
    if (q.gradeId === 'chem_g1s' || (q.lessonId && q.lessonId.indexOf('chem-g1s') === 0) || (q.chapterId && q.chapterId.indexOf('chem-g1s') === 0)) {
      return 'chem_g1s';
    }
    if (q.gradeId === 'g6_nafis' || (q.lessonId && q.lessonId.indexOf('g6-nafis') === 0) || (q.chapterId && q.chapterId.indexOf('g6-nafis') === 0)) {
      return 'g6_nafis';
    }
    if (q.gradeId === 'g6' || (q.lessonId && q.lessonId.indexOf('g6') === 0) || (q.chapterId && q.chapterId.indexOf('g6') === 0)) {
      return 'g6';
    }
    return state.bookId;
  }

  function isUserApproved() {
    return !!(window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isApproved === 'function' && window.FirebaseAuthManager.isApproved());
  }

  function getQuestionTypeName(type) {
    if (type === 'mcq') return 'الاختيار من متعدد';
    if (type === 'tf') return 'الصواب والخطأ';
    if (type === 'matching') return 'المزاوجة';
    if (type === 'essay') return 'المسائل والمقالي';
    return 'الأسئلة';
  }

  function applyBookDefaults(bookId, examType) {
    const preset = getPreset(bookId);
    const mode = examType || state.examType || 'period';
    const approved = isUserApproved();
    state.bookId = preset.id;
    state.examType = mode;
    state.header = makeDefaultHeader(preset.id, mode);
    let mcq = mode === 'final' ? 20 : 10;
    let tf = mode === 'final' ? 10 : 5;
    let essay = mode === 'final' ? 5 : 3;
    if (!approved) {
      mcq = Math.min(5, mcq);
      tf = Math.min(5, tf);
      essay = Math.min(5, essay);
    }
    state.autoGen = {
      chapters: (mode === 'final' ? preset.finalChapters : preset.periodChapters).slice(),
      mcqCount: mcq,
      tfCount: tf,
      essayCount: essay,
      matchingCount: 0,
      matchingRows: 4
    };
  }

  /* ====================== المزامنة السحابية (Firebase Firestore) ====================== */
  const cloudSyncMeta = { syncedOwner: '', syncedBooks: {}, cloudOk: false };
  let cloudDraftTimer = null;

  function getFirestoreDb() {
    try {
      if (global.firebase && global.firebase.apps && global.firebase.apps.length && typeof global.firebase.firestore === 'function') {
        return global.firebase.firestore();
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function getCloudOwnerKey() {
    try {
      const auth = global.FirebaseAuthManager;
      if (!auth || typeof auth.getCurrentUser !== 'function') return '';
      const u = auth.getCurrentUser();
      if (!u || !u.uid || u.uid === 'visitor') return '';
      if (typeof auth.isAdmin === 'function' && auth.isAdmin()) return 'director_main';
      return 'user_' + String(u.uid).replace(/[^A-Za-z0-9_-]/g, '_');
    } catch (e) {
      return '';
    }
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      let done = false;
      const t = setTimeout(function () {
        if (!done) { done = true; reject(new Error('timeout')); }
      }, ms || 4500);
      Promise.resolve(promise).then(function (val) {
        if (!done) { done = true; clearTimeout(t); resolve(val); }
      }, function (err) {
        if (!done) { done = true; clearTimeout(t); reject(err); }
      });
    });
  }

  function getFirestoreRestUrl(docId) {
    try {
      const cfg = global.FIREBASE_CONFIG;
      const pid = cfg && cfg.projectId;
      if (!pid || !docId) return '';
      return 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(pid) +
        '/databases/(default)/documents/' + CLOUD_COLLECTION + '/' + encodeURIComponent(docId);
    } catch (e) {
      return '';
    }
  }

  function toFsVal(v) {
    if (v === null || v === undefined) return { nullValue: null };
    const t = typeof v;
    if (t === 'boolean') return { booleanValue: v };
    if (t === 'number') {
      if (!Number.isFinite(v)) return { nullValue: null };
      if (Number.isInteger(v) && Math.abs(v) <= 9007199254740991) return { integerValue: String(v) };
      return { doubleValue: v };
    }
    if (t === 'string') return { stringValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(toFsVal) } };
    if (t === 'object') {
      const fields = {};
      Object.keys(v).forEach(function (k) {
        if (v[k] !== undefined) fields[k] = toFsVal(v[k]);
      });
      return { mapValue: { fields: fields } };
    }
    return { stringValue: String(v) };
  }

  function toFsMap(obj) {
    const fields = {};
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(function (k) {
        if (obj[k] !== undefined) fields[k] = toFsVal(obj[k]);
      });
    }
    return fields;
  }

  function fromFsVal(fv) {
    if (!fv || typeof fv !== 'object') return null;
    if ('nullValue' in fv) return null;
    if ('booleanValue' in fv) return !!fv.booleanValue;
    if ('integerValue' in fv) return Number(fv.integerValue);
    if ('doubleValue' in fv) return Number(fv.doubleValue);
    if ('stringValue' in fv) return String(fv.stringValue);
    if ('arrayValue' in fv) {
      const arr = fv.arrayValue && Array.isArray(fv.arrayValue.values) ? fv.arrayValue.values : [];
      return arr.map(fromFsVal);
    }
    if ('mapValue' in fv) {
      return fromFsMap(fv.mapValue && fv.mapValue.fields);
    }
    return null;
  }

  function fromFsMap(fields) {
    const out = {};
    if (fields && typeof fields === 'object') {
      Object.keys(fields).forEach(function (k) {
        out[k] = fromFsVal(fields[k]);
      });
    }
    return out;
  }

  async function fsRestGet(docId) {
    const url = getFirestoreRestUrl(docId);
    if (!url || typeof fetch !== 'function') throw new Error('rest-unavailable');
    const resp = await withTimeout(fetch(url, { method: 'GET', cache: 'no-store' }), 8000);
    if (resp.status === 404) return { exists: false, data: function () { return null; } };
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const json = await resp.json();
    const parsed = fromFsMap(json && json.fields);
    return { exists: true, data: function () { return parsed; } };
  }

  async function fsRestSet(docId, obj) {
    const url = getFirestoreRestUrl(docId);
    if (!url || typeof fetch !== 'function') throw new Error('rest-unavailable');
    const resp = await withTimeout(fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: toFsMap(obj) })
    }), 12000);
    if (!resp.ok) {
      let bodyTxt = '';
      try { bodyTxt = await resp.text(); } catch (e) {}
      throw new Error('HTTP ' + resp.status + (bodyTxt ? (': ' + bodyTxt.slice(0, 160)) : ''));
    }
    return true;
  }

  async function cloudDocGet(docId) {
    const db = getFirestoreDb();
    if (db) {
      try {
        return await withTimeout(db.collection(CLOUD_COLLECTION).doc(docId).get(), 4500);
      } catch (sdkErr) {
        console.warn('Firestore SDK get failed, falling back to REST:', docId, sdkErr && sdkErr.message);
      }
    }
    return await fsRestGet(docId);
  }

  async function cloudDocSet(docId, payload) {
    const db = getFirestoreDb();
    if (db) {
      try {
        await withTimeout(db.collection(CLOUD_COLLECTION).doc(docId).set(payload), 4500);
        return true;
      } catch (sdkErr) {
        console.warn('Firestore SDK set failed, falling back to REST:', docId, sdkErr && sdkErr.message);
      }
    }
    return await fsRestSet(docId, payload);
  }

  function pushDraftToCloud(draftObj, immediate) {
    const owner = getCloudOwnerKey();
    if (!owner || !draftObj || !draftObj.bookId) return;
    if (!getFirestoreDb() && !getFirestoreRestUrl('x')) return;
    const docId = owner + '__draft_' + draftObj.bookId;
    const doWrite = function () {
      try {
        const cleanDraft = JSON.parse(JSON.stringify(draftObj));
        cloudDocSet(docId, cleanDraft).then(function () {
          cloudSyncMeta.cloudOk = true;
        }).catch(function () {
          cloudSyncMeta.cloudOk = false;
        });
      } catch (e) { /* ignore */ }
    };
    if (immediate) {
      if (cloudDraftTimer) { clearTimeout(cloudDraftTimer); cloudDraftTimer = null; }
      doWrite();
    } else {
      if (cloudDraftTimer) clearTimeout(cloudDraftTimer);
      cloudDraftTimer = setTimeout(doWrite, 600);
    }
  }

  function pushArchiveToCloud(list) {
    const owner = getCloudOwnerKey();
    if (!owner || !Array.isArray(list)) return Promise.resolve(false);
    if (!getFirestoreDb() && !getFirestoreRestUrl('x')) return Promise.resolve(false);
    const docId = owner + '__archive';
    try {
      const userEntries = JSON.parse(JSON.stringify(list.filter(function (e) { return e && e.id && !e.builtin; })));
      return cloudDocSet(docId, {
        entries: userEntries,
        updatedAt: Date.now()
      }).then(function () {
        const wasOffline = !cloudSyncMeta.cloudOk;
        cloudSyncMeta.cloudOk = true;
        if (wasOffline && state.container && isActiveInViewport()) {
          render();
        }
        return true;
      }).catch(function (err) {
        console.warn('ExamBuilder cloud archive push error:', err);
        cloudSyncMeta.cloudOk = false;
        const utils = getUtils();
        if (utils && err) {
          const msg = String(err.message || err.code || '');
          if (/size|exceed|invalid-argument|permission|403|400/i.test(msg)) {
            utils.showToast('⚠️ تعذرت مزامنة الأرشيف سحابياً: ' + msg, 'warning', isSecondaryBook());
          }
        }
        return false;
      });
    } catch (e) {
      console.warn('ExamBuilder cloud archive serialize error:', e);
      return Promise.resolve(false);
    }
  }

  async function syncFromCloud(forceRefresh, targetBookId) {
    const owner = getCloudOwnerKey();
    if (!owner) return false;
    if (!getFirestoreDb() && !getFirestoreRestUrl('x')) return false;
    const bid = targetBookId || state.bookId;
    if (!forceRefresh && cloudSyncMeta.syncedOwner === owner && cloudSyncMeta.syncedBooks[bid]) {
      return false;
    }
    cloudSyncMeta.syncedOwner = owner;
    cloudSyncMeta.syncedBooks[bid] = true;
    const prevCloudOk = cloudSyncMeta.cloudOk;
    let changed = false;

    try {
      // 1. مزامنة الأرشيف السحابي ودمجه مع المحلي (مع بديل REST عند بطء/تعطل WebChannel)
      const archDoc = await cloudDocGet(owner + '__archive');
      cloudSyncMeta.cloudOk = true;
      const localEntries = readArchive();
      const cloudEntries = (archDoc && archDoc.exists && Array.isArray((archDoc.data() || {}).entries))
        ? (archDoc.data() || {}).entries
        : [];
      const cloudIds = {};
      cloudEntries.forEach(function (ci) { if (ci && ci.id) cloudIds[ci.id] = true; });
      const byId = {};
      const merged = [];
      cloudEntries.concat(localEntries).forEach(function (item) {
        if (item && item.id && !byId[item.id]) {
          byId[item.id] = true;
          merged.push(item);
        }
      });
      merged.sort(function (a, b) {
        return String(b.savedAt || '').localeCompare(String(a.savedAt || ''));
      });
      if (cloudEntries.length && (merged.length !== localEntries.length || JSON.stringify(merged) !== JSON.stringify(localEntries))) {
        try { localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
        changed = true;
      }
      const hasUnsyncedLocal = localEntries.some(function (item) {
        return item && item.id && !item.builtin && !cloudIds[item.id];
      });
      if (hasUnsyncedLocal) {
        await pushArchiveToCloud(merged);
      }
    } catch (e) {
      console.warn('ExamBuilder cloud archive pull warning:', e);
    }

    try {
      // 2. مزامنة مسودة الكتاب النشط إذا كانت السحابة أحدث أو المحلي فارغ
      const draftDoc = await cloudDocGet(owner + '__draft_' + bid);
      if (draftDoc && draftDoc.exists) {
        const cd = draftDoc.data();
        if (cd && Array.isArray(cd.questions) && cd.questions.length) {
          let localUpdatedAt = 0;
          let localLen = 0;
          try {
            const rawLocal = localStorage.getItem(STORAGE_KEY_PREFIX + bid);
            if (rawLocal) {
              const pl = JSON.parse(rawLocal);
              localUpdatedAt = Number(pl && pl.updatedAt) || 0;
              localLen = Array.isArray(pl && pl.questions) ? pl.questions.length : 0;
            }
          } catch (e) {}
          const cloudUpdatedAt = Number(cd.updatedAt) || 0;
          if (forceRefresh || localLen === 0 || cloudUpdatedAt > localUpdatedAt) {
            try {
              localStorage.setItem(STORAGE_KEY_PREFIX + bid, JSON.stringify(cd));
            } catch (e) {}
            if (bid === state.bookId) {
              loadDraft(bid);
              changed = true;
            }
          }
        }
      }
    } catch (e) {
      console.warn('ExamBuilder cloud draft pull warning:', e);
    }

    if (changed || prevCloudOk !== cloudSyncMeta.cloudOk) {
      updateBadge();
      if (state.container && isActiveInViewport()) render();
    }
    return changed;
  }

  function loadDraft(targetBookId) {
    const bid = targetBookId || state.bookId;
    applyBookDefaults(bid, 'period');
    state.questions = [];
    state.editingIndex = -1;
    try {
      if (typeof localStorage === 'undefined') return;
      let raw = localStorage.getItem(STORAGE_KEY_PREFIX + bid);
      if (!raw && bid === 'g6') {
        raw = localStorage.getItem(LEGACY_G6_STORAGE_KEY);
      }
      if (!raw) {
        // إذا لم توجد مسودة محلية لهذا الصف بعد، نحمّل الاختبار الجاهز المعتمد له إن وُجد
        const builtins = Array.isArray(global.RAED_SAVED_EXAMS) ? global.RAED_SAVED_EXAMS : [];
        const matchBuiltin = builtins.filter(function (e) { return e && e.bookId === bid; })[0];
        if (matchBuiltin && Array.isArray(matchBuiltin.questions) && matchBuiltin.questions.length) {
          state.examType = matchBuiltin.examType || 'period';
          state.header = normalizeHeaderForStage(
            Object.assign({}, makeDefaultHeader(bid, state.examType), matchBuiltin.header || {}, loadSavedProfile()),
            bid, state.examType
          );
          state.options = Object.assign({ includeAnswerKey: true, groupByType: true, essaySectionTitle: '', essayChooseOne: false, essayRequiredCount: 'all' }, loadFontPrefs(), matchBuiltin.options || {});
          if (matchBuiltin.autoGen) state.autoGen = Object.assign({}, state.autoGen, matchBuiltin.autoGen);
          state.questions = JSON.parse(JSON.stringify(matchBuiltin.questions));
        }
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const mode = parsed.examType || 'period';
        state.examType = mode;
        const baseHeader = makeDefaultHeader(bid, mode);
        const savedProf = loadSavedProfile();
        if (parsed.header) {
          state.header = normalizeHeaderForStage(Object.assign({}, baseHeader, parsed.header, savedProf), bid, mode);
        } else {
          state.header = baseHeader;
        }
        if (parsed.options) {
          // إعدادات الخط المحفوظة عالمياً لها الأولوية على ما كان مخزناً في المسودة القديمة
          state.options = Object.assign({ includeAnswerKey: true, groupByType: true, essaySectionTitle: '', essayChooseOne: false, essayRequiredCount: 'all' }, parsed.options, loadFontPrefs());
        }
        if (parsed.autoGen) state.autoGen = Object.assign({}, state.autoGen, parsed.autoGen);
        if (Array.isArray(parsed.questions)) {
          const bidIsSec = isSecondaryBook(bid);
          const builtinQMap = {};
          (Array.isArray(global.RAED_SAVED_EXAMS) ? global.RAED_SAVED_EXAMS : []).forEach(function (be) {
            (be && Array.isArray(be.questions) ? be.questions : []).forEach(function (bq) {
              if (bq && bq.id) builtinQMap[bq.id] = bq;
            });
          });
          state.questions = parsed.questions.filter(function (q) {
            return isSecondaryBook(inferQuestionBookId(q)) === bidIsSec;
          }).map(function (q) {
            // ترقية تلقائية لصيغة الكسور المحدثة في الأسئلة الجاهزة المحفوظة مسبقاً
            const latest = q && q.id && builtinQMap[q.id];
            if (latest && Array.isArray(q.options) && q.options.some(function (op) { return String(op || '').indexOf('÷') !== -1; }) &&
                Array.isArray(latest.options) && latest.options.some(function (op) { return String(op || '').indexOf('/') !== -1; })) {
              return JSON.parse(JSON.stringify(latest));
            }
            return q;
          });
        }
      }
    } catch (e) {
      // ignore storage errors
    }
  }

  function saveDraft(immediateCloud) {
    let payloadObj = null;
    try {
      if (typeof localStorage === 'undefined') return;
      saveProfile(state.header);
      saveFontPrefs(state.options);
      const draftHeader = Object.assign({}, state.header);
      delete draftHeader.customLogoDataUrl;
      delete draftHeader.customFullHeaderDataUrl;
      payloadObj = {
        bookId: state.bookId,
        examType: state.examType,
        header: draftHeader,
        options: state.options,
        autoGen: state.autoGen,
        questions: state.questions,
        updatedAt: Date.now()
      };
      localStorage.setItem(ACTIVE_BOOK_STORAGE_KEY, state.bookId);
      localStorage.setItem(STORAGE_KEY_PREFIX + state.bookId, JSON.stringify(payloadObj));
    } catch (e) {
      // ignore storage errors
    }
    if (payloadObj) pushDraftToCloud(payloadObj, !!immediateCloud);
    updateBadge();
  }

  function setBook(bookId, opts) {
    if (!BOOK_PRESETS[bookId]) return;
    if (opts && opts.fromSubjectSwitch) state.showAllBooks = false;
    if (state.bookId === bookId) return;
    saveDraft();
    loadDraft(bookId);
    render();
    syncFromCloud(false, bookId);
    const utils = getUtils();
    if (utils) utils.showToast('تم التحويل إلى اختبارات ' + getPreset(bookId).label, 'info', isSecondaryBook(bookId));
  }

  function toggleShowAllBooks(forceVal) {
    state.showAllBooks = typeof forceVal === 'boolean' ? forceVal : !state.showAllBooks;
    render();
  }

  function resolveBadgeIsSecondary() {
    const utils = getUtils();
    if (global.Platform && typeof global.Platform.getState === 'function') {
      const pState = global.Platform.getState();
      if (pState) {
        if (pState.activeView === 'exam-builder') return isSecondaryBook();
        if (pState.activeView === 'question-bank' && global.QuestionBank && typeof global.QuestionBank.getCurrentBookId === 'function') {
          return isSecondaryBook(global.QuestionBank.getCurrentBookId());
        }
        if (pState.activeView === 'cockpit' && pState.currentLessonId && utils && typeof utils.isSecondaryStage === 'function') {
          return utils.isSecondaryStage(pState.currentLessonId);
        }
        return false;
      }
    }
    return isSecondaryBook();
  }

  function updateBadge() {
    if (typeof document === 'undefined') return;
    const utils = getUtils();
    const isSec = resolveBadgeIsSecondary();
    const text = isSec
      ? (utils ? utils.toWesternDigits(state.questions.length) : String(state.questions.length))
      : (utils ? utils.toEasternDigits(state.questions.length) : String(state.questions.length));
    const badge = document.getElementById('exam-count-badge');
    if (badge) badge.textContent = text;
    const navBadge = document.getElementById('nav-exam-count-badge');
    if (navBadge) navBadge.textContent = text;
  }

  function normalizeMatchingQuestion(q) {
    const rightArr = Array.isArray(q.rightItems) ? q.rightItems.slice() : [];
    const rCount = Math.max(2, Math.min(15, rightArr.length || Number(q.rowCount) || 4));
    while (rightArr.length < rCount) rightArr.push('');
    if (rightArr.length > rCount) rightArr.length = rCount;

    const leftArr = Array.isArray(q.leftItems) ? q.leftItems.slice() : [];
    const rawLCount = leftArr.length || Number(q.leftCount) || (rCount + 1);
    const lCount = Math.max(rCount, Math.min(16, rawLCount));
    while (leftArr.length < lCount) leftArr.push('');
    if (leftArr.length > lCount) leftArr.length = lCount;

    const used = new Set();
    const matches = [];
    const rawMatches = Array.isArray(q.matches) ? q.matches : [];
    for (let i = 0; i < rCount; i++) {
      let m = Number(rawMatches[i]);
      if (!Number.isInteger(m) || m < 0 || m >= lCount || used.has(m)) {
        m = 0;
        while (m < lCount && used.has(m)) m++;
      }
      used.add(m);
      matches.push(m);
    }
    q.rowCount = rCount;
    q.leftCount = lCount;
    q.rightItems = rightArr;
    q.leftItems = leftArr;
    q.matches = matches;
    if (q.colWidths) q.colWidths = resolveMatchingCols(q.colWidths);
    return q;
  }

  function cloneQuestionForExam(q) {
    const copy = JSON.parse(JSON.stringify(q));
    if (!copy.uid) copy.uid = 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    if (!copy.type) {
      copy.type = (Array.isArray(copy.rightItems) && Array.isArray(copy.leftItems))
        ? 'matching'
        : (copy.options ? 'mcq' : (typeof copy.is_true === 'boolean' ? 'tf' : 'essay'));
    }
    if (!copy.typeLabel) {
      copy.typeLabel = copy.type === 'mcq'
        ? 'اختيار من متعدد'
        : (copy.type === 'tf' ? 'صواب وخطأ' : (copy.type === 'matching' ? 'مزاوجة' : 'مسألة مقالية'));
    }
    if (copy.type === 'matching') {
      normalizeMatchingQuestion(copy);
    }
    if (copy.marks === undefined) {
      const defEssayM = Number(state.autoGen && state.autoGen.essayMarksPerQ) || 2;
      copy.marks = copy.type === 'matching' ? copy.rightItems.length : (copy.type === 'essay' ? defEssayM : 1);
    }
    if (!copy.q && copy.statement) copy.q = copy.statement;
    if (copy.image === undefined || !copy.image) copy.image = copy.fig || '';
    if (copy.imageCaption === undefined) copy.imageCaption = '';
    if (!copy.gradeId) copy.gradeId = inferQuestionBookId(copy);
    return copy;
  }

  function hasQuestion(uid) {
    return state.questions.some(function (q) { return q.uid === uid; });
  }

  function addQuestion(q, silent) {
    if (!q) return false;
    const utils = getUtils();
    const approved = isUserApproved();
    const targetBook = inferQuestionBookId(q);
    const isSec = isSecondaryBook(targetBook);

    // قيد الأعضاء غير المعتمدين: 5 أسئلة كحد أقصى من كل نوع
    if (!approved) {
      const qType = q.type || 'mcq';
      const countOfType = state.questions.filter(function (item) { return (item.type || 'mcq') === qType; }).length;
      if (countOfType >= 5) {
        if (!silent) {
          utils.showToast('🔒 لغير الأعضاء المعتمدين: تم بلوغ الحد الأقصى (' + (isSec ? '5' : '٥') + ' أسئلة) من نوع (' + getQuestionTypeName(qType) + '). اطلب الاعتماد لإضافة غير محدودة.', 'warning', isSec);
        }
        return false;
      }
    }

    if (targetBook && BOOK_PRESETS[targetBook] && targetBook !== state.bookId) {
      const hadQuestions = state.questions.length > 0;
      const crossStage = isSecondaryBook(targetBook) !== isSecondaryBook(state.bookId);
      if (!hadQuestions || crossStage) {
        saveDraft();
        loadDraft(targetBook);
        if (hadQuestions && crossStage && !silent && utils) {
          utils.showToast('تم عزل السؤال تلقائياً في مسودة اختبارات ' + getPreset(targetBook).label + ' حفاظاً على عزل نظام الأرقام بين المراحل.', 'info', isSec);
        }
      }
    }
    if (q.uid && hasQuestion(q.uid)) {
      if (!silent) utils.showToast('هذا السؤال مضاف بالفعل في قائمة الاختبار.', 'info', isSec);
      return false;
    }
    state.questions.push(cloneQuestionForExam(q));
    saveDraft();
    if (!silent) utils.showToast('✓ تمت إضافة السؤال إلى منشئ الاختبارات.', 'success', isSec);
    if (state.container && isActiveInViewport()) render();
    return true;
  }

  function addQuestions(qs) {
    const utils = getUtils();
    const approved = isUserApproved();
    let added = 0;
    let hitCapCount = 0;

    (qs || []).forEach(function (q) {
      const qType = (q && q.type) || 'mcq';
      if (!approved) {
        const countOfType = state.questions.filter(function (item) { return (item.type || 'mcq') === qType; }).length;
        if (countOfType >= 5) {
          hitCapCount++;
          return;
        }
      }
      if (addQuestion(q, true)) added++;
    });

    const firstBook = qs && qs[0] ? inferQuestionBookId(qs[0]) : state.bookId;
    const isSec = isSecondaryBook(firstBook);
    const d = function (v) { return isSec ? String(v) : utils.toEasternDigits(v); };

    if (added > 0) {
      if (hitCapCount > 0) {
        utils.showToast('✓ تمت إضافة ' + d(added) + ' أسئلة. تم إيقاف البقية لبلوغ الحد الأقصى (' + d(5) + ' أسئلة لكل نوع لغير المعتمدين).', 'warning', isSec);
      } else {
        utils.showToast('✓ تمت إضافة ' + d(added) + ' أسئلة إلى منشئ الاختبارات.', 'success', isSec);
      }
    } else if (hitCapCount > 0) {
      utils.showToast('🔒 تعذر إضافة الأسئلة: تم الوصول للحد الأقصى المسموح لغير المعتمدين (' + d(5) + ' أسئلة من كل نوع). اطلب الاعتماد للفتح الكامل.', 'warning', isSec);
    } else {
      utils.showToast('جميع الأسئلة المحددة مضافة مسبقاً في الاختبار.', 'info', isSec);
    }
    if (state.container && isActiveInViewport()) render();
  }

  function removeQuestion(uid) {
    state.questions = state.questions.filter(function (q) { return q.uid !== uid; });
    saveDraft();
    if (state.container && isActiveInViewport()) render();
  }

  function isActiveInViewport() {
    return state.container && state.container.querySelector('.eb-wrapper') !== null;
  }

  function getCount() {
    return state.questions.length;
  }

  function setExamType(mode) {
    const utils = getUtils();
    const preset = getPreset(state.bookId);
    const defaults = makeDefaultHeader(state.bookId, mode);
    const approved = isUserApproved();
    const isSec = isSecondaryBook();
    const d = function (v) { return isSec ? String(v) : utils.toEasternDigits(v); };
    state.examType = mode;
    state.header.examTitle = defaults.examTitle;
    state.header.duration = defaults.duration;
    state.header.grade = defaults.grade;
    if (mode === 'period') {
      state.autoGen.chapters = preset.periodChapters.slice();
      state.autoGen.mcqCount = approved ? 10 : 5;
      state.autoGen.tfCount = approved ? 5 : 5;
      state.autoGen.essayCount = approved ? 3 : 3;
      utils.showToast('تم ضبط إعدادات «اختبار الفترة»' + (!approved ? ' (معاينة: ' + d(5) + ' أسئلة للنوع)' : ' (' + d(10) + ' اختيار + ' + d(5) + ' صواب/خطأ + ' + d(3) + ' مقالي)') + '.', 'info', isSec);
    } else {
      state.autoGen.chapters = preset.finalChapters.slice();
      state.autoGen.mcqCount = approved ? 20 : 5;
      state.autoGen.tfCount = approved ? 10 : 5;
      state.autoGen.essayCount = approved ? 5 : 5;
      utils.showToast('تم ضبط إعدادات «الاختبار النهائي» الشامل' + (!approved ? ' (معاينة: ' + d(5) + ' أسئلة لكل نوع)' : ' (' + d(40) + ' درجة افتراضياً)') + '.', 'info', isSec);
    }
    saveDraft();
    render();
  }

  function toggleAutoChapter(chId, checked) {
    const set = new Set(state.autoGen.chapters || []);
    if (checked) set.add(chId);
    else set.delete(chId);
    state.autoGen.chapters = Array.from(set);
    saveDraft();
  }

  function setAutoCount(key, val) {
    const utils = getUtils();
    const approved = isUserApproved();
    const isSec = isSecondaryBook();
    if (key === 'matchingRows') {
      const rows = Math.max(2, Math.min(15, Math.round(utils.toWesternNumber(val, 4))));
      state.autoGen.matchingRows = rows;
      saveDraft();
      render();
      return;
    }
    if (key === 'essayMarksPerQ') {
      const em = Math.max(0.5, Math.min(20, Math.round(utils.toWesternNumber(val, 2) * 2) / 2));
      state.autoGen.essayMarksPerQ = em;
      saveDraft();
      render();
      return;
    }
    const maxAllowed = key === 'matchingCount' ? 10 : 50;
    let num = Math.max(0, Math.min(maxAllowed, Math.round(utils.toWesternNumber(val, 0))));
    if (!approved && num > 5) {
      num = 5;
      utils.showToast('🔒 لغير الأعضاء المعتمدين: الحد الأقصى هو ' + (isSec ? '5' : '٥') + ' أسئلة من كل نوع. يرجى تسجيل الدخول واعتماد الحساب للتوليد غير المحدود.', 'warning', isSec);
    }
    state.autoGen[key] = num;
    saveDraft();
  }

  /**
   * التوليد التلقائي المتوازن للأسئلة عبر الفصول والدروس المحددة دون تكرار
   */
  function pickBalancedQuestions(pool, count, chapters) {
    if (count <= 0 || !pool.length) return [];
    const byChapter = {};
    chapters.forEach(function (cid) { byChapter[cid] = []; });
    pool.forEach(function (q) {
      if (byChapter[q.chapterId]) byChapter[q.chapterId].push(q);
    });

    // خلط عشوائي خفيف داخل كل فصل مع مراعاة التوزيع عبر الدروس
    Object.keys(byChapter).forEach(function (cid) {
      const arr = byChapter[cid];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
    });

    const picked = [];
    const usedUids = new Set();
    let round = 0;
    while (picked.length < count && round < 200) {
      let progressed = false;
      for (let c = 0; c < chapters.length && picked.length < count; c++) {
        const list = byChapter[chapters[c]] || [];
        if (round < list.length) {
          const candidate = list[round];
          if (!usedUids.has(candidate.uid)) {
            usedUids.add(candidate.uid);
            picked.push(cloneQuestionForExam(candidate));
            progressed = true;
          }
        }
      }
      if (!progressed) break;
      round++;
    }
    return picked;
  }

  function shuffleLeftItemsAndMatches(leftArr, matchesArr) {
    const lCount = leftArr.length;
    const perm = [];
    for (let i = 0; i < lCount; i++) perm.push(i);
    for (let i = perm.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = perm[i];
      perm[i] = perm[j];
      perm[j] = tmp;
    }
    const oldToNew = {};
    const newLeft = perm.map(function (oldIdx, newIdx) {
      oldToNew[oldIdx] = newIdx;
      return leftArr[oldIdx];
    });
    const newMatches = matchesArr.map(function (oldIdx) {
      return oldToNew[oldIdx] !== undefined ? oldToNew[oldIdx] : 0;
    });
    return { leftItems: newLeft, matches: newMatches };
  }

  function buildAutoMatchingQuestions(mcqPool, count, rowCount, chapters, usedMcqUids) {
    if (count <= 0 || !mcqPool.length) return [];
    const targetRows = Math.max(2, Math.min(15, Number(rowCount) || 4));
    const utils = getUtils();
    // تفضيل الأسئلة التي لا تحتوي على صور وبخيارات نصية متميزة
    const sortedCandidates = mcqPool.slice().sort(function (a, b) {
      const aUsed = usedMcqUids && usedMcqUids.has(a.uid) ? 1 : 0;
      const bUsed = usedMcqUids && usedMcqUids.has(b.uid) ? 1 : 0;
      if (aUsed !== bUsed) return aUsed - bUsed;
      const aImg = (a.image || a.fig) ? 1 : 0;
      const bImg = (b.image || b.fig) ? 1 : 0;
      return aImg - bImg;
    });
    const validPool = sortedCandidates.filter(function (q) {
      return (q.q || q.statement) && Array.isArray(q.options) && typeof q.correct === 'number' && q.options[q.correct];
    });
    if (validPool.length < 2) return [];

    const out = [];
    let cursor = 0;
    for (let m = 0; m < count; m++) {
      const pickedPairs = [];
      const seenAnswers = new Set();
      let attempts = 0;
      while (pickedPairs.length < targetRows && attempts < validPool.length * 2) {
        const cand = validPool[cursor % validPool.length];
        cursor++;
        attempts++;
        const ansText = String(cand.options[cand.correct] || '').trim();
        const ansNorm = utils && utils.normalizeSearchText ? utils.normalizeSearchText(ansText) : ansText;
        if (!ansText || seenAnswers.has(ansNorm)) continue;
        if (pickedPairs.some(function (p) { return p.uid === cand.uid; })) continue;
        seenAnswers.add(ansNorm);
        pickedPairs.push(cand);
      }
      if (pickedPairs.length < 2) break;

      // البحث عن فقرة زائدة (مشتت) مختلفة عن جميع الإجابات المختارة
      let distractor = '';
      for (let pIdx = 0; pIdx < pickedPairs.length && !distractor; pIdx++) {
        const opts = pickedPairs[pIdx].options || [];
        for (let o = 0; o < opts.length; o++) {
          if (o === pickedPairs[pIdx].correct) continue;
          const dTxt = String(opts[o] || '').trim();
          const dNorm = utils && utils.normalizeSearchText ? utils.normalizeSearchText(dTxt) : dTxt;
          if (dTxt && !seenAnswers.has(dNorm)) {
            distractor = dTxt;
            seenAnswers.add(dNorm);
            break;
          }
        }
      }
      if (!distractor) {
        for (let vIdx = 0; vIdx < validPool.length && !distractor; vIdx++) {
          const opts = validPool[vIdx].options || [];
          for (let o = 0; o < opts.length; o++) {
            const dTxt = String(opts[o] || '').trim();
            const dNorm = utils && utils.normalizeSearchText ? utils.normalizeSearchText(dTxt) : dTxt;
            if (dTxt && !seenAnswers.has(dNorm)) {
              distractor = dTxt;
              seenAnswers.add(dNorm);
              break;
            }
          }
        }
      }
      if (!distractor) distractor = 'لا يوجد مما سبق';

      const rItems = pickedPairs.map(function (p) { return p.q || p.statement || ''; });
      const rawLeft = pickedPairs.map(function (p) { return String(p.options[p.correct] || ''); }).concat([distractor]);
      const baseMatches = pickedPairs.map(function (_, i) { return i; });
      const shuffled = shuffleLeftItemsAndMatches(rawLeft, baseMatches);

      out.push(cloneQuestionForExam({
        uid: 'match-auto-' + Date.now() + '-' + m,
        gradeId: state.bookId,
        type: 'matching',
        typeLabel: 'مزاوجة',
        chapterId: pickedPairs[0].chapterId || (chapters[0] || 'auto'),
        chapterNumber: pickedPairs[0].chapterNumber || 'متنوع',
        chapterTitle: pickedPairs[0].chapterTitle || 'مزاوجة تلقائية',
        lessonId: pickedPairs[0].lessonId || 'auto',
        lessonNumber: pickedPairs[0].lessonNumber || 'متنوع',
        lessonTitle: 'توليد مزاوجة تلقائي',
        difficulty: 'متوسط',
        marks: rItems.length,
        q: 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:',
        rowCount: rItems.length,
        leftCount: shuffled.leftItems.length,
        rightItems: rItems,
        leftItems: shuffled.leftItems,
        matches: shuffled.matches,
        colWidths: resolveMatchingCols(state.options.matchingColWidths),
        image: '',
        imageCaption: ''
      }));
    }
    return out;
  }

  function generateBalancedExam() {
    const utils = getUtils();
    const approved = isUserApproved();
    const chapters = state.autoGen.chapters || [];
    if (!chapters.length) {
      utils.showToast('يرجى تحديد فصل واحد على الأقل للتوليد التلقائي.', 'warning', isSecondaryBook());
      return;
    }

    const bank = getBookData().flatQuestionBank || [];
    const mcqPool = bank.filter(function (q) { return q.type === 'mcq' && chapters.indexOf(q.chapterId) !== -1; });
    const tfPool = bank.filter(function (q) { return q.type === 'tf' && chapters.indexOf(q.chapterId) !== -1; });
    const essayPool = bank.filter(function (q) { return q.type === 'essay' && chapters.indexOf(q.chapterId) !== -1; });

    let targetMcq = state.autoGen.mcqCount;
    let targetTf = state.autoGen.tfCount;
    let targetEssay = state.autoGen.essayCount;
    let targetMatching = Number(state.autoGen.matchingCount) || 0;
    const targetMatchingRows = Math.max(2, Math.min(15, Number(state.autoGen.matchingRows) || 4));

    const isSec = isSecondaryBook();
    const d = function (v) { return isSec ? utils.toWesternDigits(v) : utils.toEasternDigits(v); };

    if (!approved) {
      let clamped = false;
      if (targetMcq > 5) { targetMcq = 5; clamped = true; }
      if (targetTf > 5) { targetTf = 5; clamped = true; }
      if (targetEssay > 5) { targetEssay = 5; clamped = true; }
      if (targetMatching > 5) { targetMatching = 5; clamped = true; }
      if (clamped) {
        state.autoGen.mcqCount = targetMcq;
        state.autoGen.tfCount = targetTf;
        state.autoGen.essayCount = targetEssay;
        state.autoGen.matchingCount = targetMatching;
        utils.showToast('🔒 تم ضبط الأعداد إلى ' + d(5) + ' أسئلة لكل نوع (الحد الأقصى لغير الأعضاء المعتمدين).', 'warning', isSec);
      }
    }

    const mcqs = pickBalancedQuestions(mcqPool, targetMcq, chapters);
    const tfs = pickBalancedQuestions(tfPool, targetTf, chapters);
    const usedMcqUids = new Set(mcqs.map(function (q) { return q.uid; }));
    const matchings = buildAutoMatchingQuestions(mcqPool, targetMatching, targetMatchingRows, chapters, usedMcqUids);
    const essays = pickBalancedQuestions(essayPool, targetEssay, chapters);
    const essayM = Math.max(0.5, Math.min(20, utils.toWesternNumber(state.autoGen.essayMarksPerQ, 2)));
    essays.forEach(function (eq) { eq.marks = essayM; });

    state.questions = mcqs.concat(tfs, matchings, essays);
    state.editingIndex = -1;
    saveDraft();
    render();
    utils.showToast(
      '⚡ تم توليد اختبار متوازن من ' + d(state.questions.length) +
      ' سؤالاً بمجموع ' + utils.formatMark(getTotalMarks(), isSec) + '!' +
      (!approved ? ' (معاينة: ' + d(5) + ' أسئلة لكل نوع)' : ' (عضو معتمد: توليد كامل غير محدود ✓)'),
      'success',
      isSec
    );
  }

  function getTotalMarks() {
    return global.ExamExporter ? global.ExamExporter.computeTotalMarks(state.questions, state.options) : state.questions.length;
  }

  function updateHeaderField(key, val) {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const boolKeys = ['includeHeader', 'includeLogo', 'includeMoeLogo', 'includeRibbons', 'includeStudentBox', 'includeBorder', 'includeTeacher', 'includePrincipal'];
    if (boolKeys.indexOf(key) !== -1) {
      state.header[key] = !!val;
    } else if (key === 'customLogoDataUrl' || key === 'customFullHeaderDataUrl') {
      state.header[key] = val ? String(val) : '';
    } else {
      state.header[key] = isSec ? utils.toWesternDigits(val) : utils.toEasternDigits(val);
    }
    saveProfile(state.header);
    saveDraft();
    if (key === 'includeHeader') {
      render();
    } else if (state.showPreview) {
      renderPreviewOnly();
    }
  }

  function uploadSchoolLogo(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    resizeImageFile(file, 320, function (dataUrl) {
      state.header.customLogoDataUrl = dataUrl;
      state.header.includeLogo = true;
      saveProfile(state.header);
      saveDraft();
      render();
      const utils = getUtils();
      if (utils) utils.showToast('✓ تم تحديث شعار المدرسة وحفظه تلقائياً.', 'success', isSecondaryBook());
    });
  }

  function resetSchoolLogo() {
    state.header.customLogoDataUrl = '';
    saveProfile(state.header);
    saveDraft();
    render();
    const utils = getUtils();
    if (utils) utils.showToast('تمت استعادة الشعار الافتراضي للمنصة.', 'info', isSecondaryBook());
  }

  function uploadFullHeaderImage(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    resizeImageFile(file, 1400, function (dataUrl) {
      state.header.customFullHeaderDataUrl = dataUrl;
      saveProfile(state.header);
      saveDraft();
      render();
      const utils = getUtils();
      if (utils) utils.showToast('✓ تم اعتماد صورة الترويسة الكاملة المخصصة لملف الوورد والطباعة.', 'success', isSecondaryBook());
    });
  }

  function resetFullHeaderImage() {
    state.header.customFullHeaderDataUrl = '';
    saveProfile(state.header);
    saveDraft();
    render();
    const utils = getUtils();
    if (utils) utils.showToast('تمت استعادة الترويسة الثلاثية القابلة للتحرير الكامل.', 'info', isSecondaryBook());
  }

  function uploadEditQuestionImage(idx, input) {
    const q = state.questions[idx];
    const file = input && input.files && input.files[0];
    if (!q || !file) return;
    resizeImageFile(file, 680, function (dataUrl) {
      q.image = dataUrl;
      saveDraft();
      render();
      const utils = getUtils();
      if (utils) utils.showToast('✓ تم إرفاق الصورة بالسؤال.', 'success', isSecondaryBook());
    });
  }

  function removeEditQuestionImage(idx) {
    const q = state.questions[idx];
    if (!q) return;
    q.image = '';
    q.imageCaption = '';
    saveDraft();
    render();
  }

  function uploadCustomQuestionImage(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    resizeImageFile(file, 680, function (dataUrl) {
      state.customDraftImage = dataUrl;
      const previewEl = document.getElementById('eb-cust-img-preview');
      if (previewEl) {
        previewEl.innerHTML =
          '<img src="' + dataUrl + '" alt="معاينة صورة السؤال" style="max-height:90px;border-radius:6px;border:1px solid #cbd5e1;" />' +
          '<button type="button" class="qb-act-btn" style="color:#dc2626;" onclick="window.ExamBuilder.clearCustomQuestionImage()">✖️ إزالة الصورة</button>';
      }
      const utils = getUtils();
      if (utils) utils.showToast('✓ تم تجهيز الصورة للسؤال المخصص.', 'success', isSecondaryBook());
    });
  }

  function clearCustomQuestionImage() {
    state.customDraftImage = '';
    state.customDraftCaption = '';
    const previewEl = document.getElementById('eb-cust-img-preview');
    if (previewEl) previewEl.innerHTML = '';
    const fileEl = document.getElementById('eb-cust-img-file');
    if (fileEl) fileEl.value = '';
  }

  function applyEssayMarksToExisting() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const m = Math.max(0.5, Math.min(20, Math.round(utils.toWesternNumber(state.autoGen.essayMarksPerQ, 2) * 2) / 2));
    state.autoGen.essayMarksPerQ = m;
    let cnt = 0;
    state.questions.forEach(function (q) {
      if (q && q.type !== 'mcq' && q.type !== 'tf' && q.type !== 'matching') {
        q.marks = m;
        cnt++;
      }
    });
    saveDraft();
    render();
    if (utils) {
      const d = function (v) { return isSec ? utils.toWesternDigits(String(v)) : utils.toEasternDigits(String(v)); };
      utils.showToast('✓ تم ضبط درجة (' + d(m) + ') على ' + d(cnt) + ' سؤال مقالي وتحديث المجموع الكلي!', 'success', isSec);
    }
  }

  function updateOptionField(key, val) {
    if (key === 'essaySectionTitle') {
      const utils = getUtils();
      const isSec = isSecondaryBook();
      const str = String(val || '').trim();
      state.options.essaySectionTitle = utils ? (isSec ? utils.toWesternDigits(str) : utils.toEasternDigits(str)) : str;
      saveDraft();
      render();
      return;
    }
    if (key === 'essayRequiredCount') {
      const s = String(val || 'all').trim();
      if (s === 'all') {
        state.options.essayRequiredCount = 'all';
        state.options.essayChooseOne = false;
      } else {
        const n = Math.max(1, Math.min(10, parseInt(s, 10) || 1));
        state.options.essayRequiredCount = String(n);
        state.options.essayChooseOne = (n === 1);
      }
      saveDraft();
      render();
      return;
    }
    state.options[key] = !!val;
    if (key === 'essayChooseOne') {
      state.options.essayRequiredCount = state.options.essayChooseOne ? '1' : 'all';
    }
    saveDraft();
    if (key === 'essayChooseOne') {
      render();
      return;
    }
    if (state.showPreview) renderPreviewOnly();
  }

  function updateFontOption(key, val) {
    const utils = getUtils();
    if (key === 'mathFont') {
      const valid = MATH_FONT_PRESETS.some(function (f) { return f.id === val; });
      state.options.mathFont = valid ? val : 'auto';
    } else if (key === 'mathFontSize') {
      const num = Math.max(9, Math.min(20, utils ? utils.toWesternNumber(val, 15) : (Number(val) || 15)));
      state.options.mathFontSize = Math.round(num * 2) / 2;
    } else if (key === 'mathFontColor') {
      state.options.mathFontColor = /^#[0-9a-fA-F]{6}$/.test(String(val || '')) ? String(val).toLowerCase() : FONT_DEFAULTS.mathFontColor;
    } else if (key === 'questionGap') {
      state.options.questionGap = GAP_LEVELS.indexOf(val) !== -1 ? val : 'normal';
    } else if (key === 'targetPages') {
      state.options.targetPages = TARGET_PAGES_OPTIONS.indexOf(String(val || 'auto')) !== -1 ? String(val || 'auto') : 'auto';
    } else if (key === 'pageMargin') {
      state.options.pageMargin = MARGIN_LEVELS.indexOf(val) !== -1 ? val : 'normal';
    } else if (key === 'stepMargin') {
      const curIdx = Math.max(0, MARGIN_LEVELS.indexOf(state.options.pageMargin || 'normal'));
      const nextIdx = Math.max(0, Math.min(MARGIN_LEVELS.length - 1, curIdx + (Number(val) || 0)));
      state.options.pageMargin = MARGIN_LEVELS[nextIdx];
    } else if (key === 'resetFont') {
      Object.assign(state.options, FONT_DEFAULTS);
      state.options.matchingColWidths = Object.assign({}, DEFAULT_MATCH_COLS);
    } else if (key === 'resetMatchingCols') {
      state.options.matchingColWidths = Object.assign({}, DEFAULT_MATCH_COLS);
      state.questions.forEach(function (q) {
        if (q && q.type === 'matching') q.colWidths = Object.assign({}, DEFAULT_MATCH_COLS);
      });
    } else if (key === 'mathFontStyle') {
      state.options.mathFontStyle = (['normal', 'bold', 'italic', 'bold-italic'].indexOf(val) !== -1) ? val : 'normal';
    } else if (key === 'mathFontScope') {
      state.options.mathFontScope = (val === 'math' || val === 'all') ? val : 'all';
    }
    saveDraft();
    render();
  }

  function toggleQuestionPageBreak(idx) {
    if (!state.questions[idx] || idx === 0) return;
    state.questions[idx].pageBreakBefore = !state.questions[idx].pageBreakBefore;
    saveDraft();
    render();
  }

  function updateQuestionMark(idx, rawVal) {
    const utils = getUtils();
    if (!state.questions[idx]) return;
    const num = Math.max(0.5, Math.min(20, utils.toWesternNumber(rawVal, 1)));
    state.questions[idx].marks = num;
    saveDraft();
    render();
  }

  function moveQuestion(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.questions.length) return;
    const tmp = state.questions[idx];
    state.questions[idx] = state.questions[target];
    state.questions[target] = tmp;
    if (state.editingIndex === idx) state.editingIndex = target;
    else if (state.editingIndex === target) state.editingIndex = idx;
    saveDraft();
    render();
  }

  function onDragStart(idx) {
    state.dragIndex = idx;
  }

  function onDragOver(e) {
    e.preventDefault();
  }

  function onDrop(targetIdx) {
    if (state.dragIndex < 0 || state.dragIndex === targetIdx) return;
    const moved = state.questions.splice(state.dragIndex, 1)[0];
    state.questions.splice(targetIdx, 0, moved);
    state.dragIndex = -1;
    state.editingIndex = -1;
    saveDraft();
    render();
  }

  function duplicateQuestion(idx) {
    const orig = state.questions[idx];
    if (!orig) return;
    const dup = JSON.parse(JSON.stringify(orig));
    dup.uid = orig.uid + '-copy-' + Date.now().toString().slice(-4);
    state.questions.splice(idx + 1, 0, dup);
    saveDraft();
    render();
    getUtils().showToast('✓ تم تكرار السؤال.', 'success', isSecondaryBook());
  }

  function deleteQuestionAt(idx) {
    state.questions.splice(idx, 1);
    if (state.editingIndex === idx) state.editingIndex = -1;
    else if (state.editingIndex > idx) state.editingIndex--;
    saveDraft();
    render();
  }

  function syncCustomMatchingDraftFromDom() {
    if (typeof document === 'undefined') return;
    const qEl = document.getElementById('eb-cust-q');
    if (qEl) state.customMatchingPrompt = qEl.value;
    const shEl = document.getElementById('eb-cust-match-shuffle');
    if (shEl) state.customMatchingAutoShuffle = !!shEl.checked;
    const rCount = state.customMatchingRows;
    const lCount = state.customMatchingLeft.length;
    for (let i = 0; i < rCount; i++) {
      const rEl = document.getElementById('eb-cust-mr-' + i);
      if (rEl) state.customMatchingRight[i] = rEl.value;
      const mEl = document.getElementById('eb-cust-mm-' + i);
      if (mEl) state.customMatchingMatches[i] = Number(mEl.value);
    }
    for (let j = 0; j < lCount; j++) {
      const lEl = document.getElementById('eb-cust-ml-' + j);
      if (lEl) state.customMatchingLeft[j] = lEl.value;
    }
    const cw = Object.assign({}, state.customMatchingColWidths || DEFAULT_MATCH_COLS);
    ['numA', 'colA', 'ans', 'letB', 'colB'].forEach(function (k) {
      const el = document.getElementById('eb-cust-cw-' + k);
      if (el) cw[k] = Number(el.value) || cw[k];
    });
    state.customMatchingColWidths = resolveMatchingCols(cw);
  }

  function setCustomMatchingRows(val) {
    syncCustomMatchingDraftFromDom();
    const utils = getUtils();
    const n = Math.max(2, Math.min(15, Math.round(utils.toWesternNumber(val, 4))));
    state.customMatchingRows = n;
    while (state.customMatchingRight.length < n) state.customMatchingRight.push('');
    if (state.customMatchingRight.length > n) state.customMatchingRight.length = n;
    const lTarget = Math.max(n, Math.min(16, state.customMatchingLeft.length <= n ? n + 1 : state.customMatchingLeft.length));
    while (state.customMatchingLeft.length < lTarget) state.customMatchingLeft.push('');
    if (state.customMatchingLeft.length > lTarget && state.customMatchingLeft.length > n + 1) {
      state.customMatchingLeft.length = Math.max(n + 1, lTarget);
    }
    const used = new Set();
    const nextMatches = [];
    for (let i = 0; i < n; i++) {
      let m = Number(state.customMatchingMatches[i]);
      if (!Number.isInteger(m) || m < 0 || m >= state.customMatchingLeft.length || used.has(m)) {
        m = 0;
        while (m < state.customMatchingLeft.length && used.has(m)) m++;
      }
      used.add(m);
      nextMatches.push(m);
    }
    state.customMatchingMatches = nextMatches;
    render();
  }

  function setCustomMatchingLeftRows(val) {
    syncCustomMatchingDraftFromDom();
    const utils = getUtils();
    const rCount = state.customMatchingRows;
    const lN = Math.max(rCount, Math.min(16, Math.round(utils.toWesternNumber(val, rCount + 1))));
    while (state.customMatchingLeft.length < lN) state.customMatchingLeft.push('');
    if (state.customMatchingLeft.length > lN) state.customMatchingLeft.length = lN;
    const used = new Set();
    state.customMatchingMatches = state.customMatchingMatches.map(function (m) {
      let idxM = Number(m);
      if (!Number.isInteger(idxM) || idxM < 0 || idxM >= lN || used.has(idxM)) {
        idxM = 0;
        while (idxM < lN && used.has(idxM)) idxM++;
      }
      used.add(idxM);
      return idxM;
    });
    render();
  }

  function setMatchingColWidthValue(colKey, rawVal, targetIdx) {
    const utils = getUtils();
    const minW = (colKey === 'numA' || colKey === 'letB') ? 3 : (colKey === 'ans' ? 5 : 12);
    const maxW = (colKey === 'numA' || colKey === 'letB') ? 18 : (colKey === 'ans' ? 25 : 70);
    const val = Math.max(minW, Math.min(maxW, utils.toWesternNumber(rawVal, DEFAULT_MATCH_COLS[colKey] || 10)));
    function rebalanceCols(baseObj) {
      const cw = Object.assign({}, DEFAULT_MATCH_COLS, baseObj || {});
      cw[colKey] = val;
      if (colKey === 'colA') {
        const rest = Math.max(12, 100 - cw.numA - cw.colA - cw.ans - cw.letB);
        cw.colB = Math.round(rest * 10) / 10;
      } else if (colKey === 'colB') {
        const rest = Math.max(12, 100 - cw.numA - cw.ans - cw.letB - cw.colB);
        cw.colA = Math.round(rest * 10) / 10;
      }
      return resolveMatchingCols(cw);
    }
    if (targetIdx === 'global') {
      const next = rebalanceCols(state.options.matchingColWidths);
      state.options.matchingColWidths = next;
      state.questions.forEach(function (q) {
        if (q && q.type === 'matching') q.colWidths = Object.assign({}, next);
      });
      saveDraft();
      render();
      return;
    }
    if (targetIdx === 'custom') {
      syncCustomMatchingDraftFromDom();
      state.customMatchingColWidths = rebalanceCols(state.customMatchingColWidths);
      render();
      return;
    }
    const q = state.questions[targetIdx];
    if (!q || q.type !== 'matching') return;
    syncEditMatchingFromDom(targetIdx);
    q.colWidths = rebalanceCols(q.colWidths || state.options.matchingColWidths);
    saveDraft();
    render();
  }

  function shuffleCustomMatching() {
    syncCustomMatchingDraftFromDom();
    const shuffled = shuffleLeftItemsAndMatches(state.customMatchingLeft, state.customMatchingMatches);
    state.customMatchingLeft = shuffled.leftItems;
    state.customMatchingMatches = shuffled.matches;
    state.customMatchingAutoShuffle = false;
    render();
    const utils = getUtils();
    if (utils) utils.showToast('🔀 تم خلط ترتيب فقرات العمود الثاني وتحديث الإجابات تلقائياً.', 'info', isSecondaryBook());
  }

  function syncEditMatchingFromDom(idx) {
    if (typeof document === 'undefined') return;
    const q = state.questions[idx];
    if (!q || q.type !== 'matching') return;
    const textEl = document.getElementById('eb-edit-text-' + idx);
    if (textEl) q.q = textEl.value;
    const rCount = q.rightItems.length;
    const lCount = q.leftItems.length;
    for (let i = 0; i < rCount; i++) {
      const rEl = document.getElementById('eb-edit-' + idx + '-mr-' + i);
      if (rEl) q.rightItems[i] = rEl.value;
      const mEl = document.getElementById('eb-edit-' + idx + '-mm-' + i);
      if (mEl) q.matches[i] = Number(mEl.value);
    }
    for (let j = 0; j < lCount; j++) {
      const lEl = document.getElementById('eb-edit-' + idx + '-ml-' + j);
      if (lEl) q.leftItems[j] = lEl.value;
    }
    const cw = Object.assign({}, q.colWidths || state.options.matchingColWidths || DEFAULT_MATCH_COLS);
    ['numA', 'colA', 'ans', 'letB', 'colB'].forEach(function (k) {
      const el = document.getElementById('eb-edit-' + idx + '-cw-' + k);
      if (el) cw[k] = Number(el.value) || cw[k];
    });
    q.colWidths = resolveMatchingCols(cw);
  }

  function setEditMatchingRows(idx, val) {
    const q = state.questions[idx];
    if (!q || q.type !== 'matching') return;
    syncEditMatchingFromDom(idx);
    const utils = getUtils();
    const n = Math.max(2, Math.min(15, Math.round(utils.toWesternNumber(val, 4))));
    while (q.rightItems.length < n) q.rightItems.push('');
    if (q.rightItems.length > n) q.rightItems.length = n;
    const lTarget = Math.max(n, Math.min(16, q.leftItems.length <= n ? n + 1 : q.leftItems.length));
    while (q.leftItems.length < lTarget) q.leftItems.push('');
    q.rowCount = n;
    q.leftCount = q.leftItems.length;
    q.marks = n;
    normalizeMatchingQuestion(q);
    saveDraft();
    render();
  }

  function setEditMatchingLeftRows(idx, val) {
    const q = state.questions[idx];
    if (!q || q.type !== 'matching') return;
    syncEditMatchingFromDom(idx);
    const utils = getUtils();
    const rCount = q.rightItems.length;
    const lN = Math.max(rCount, Math.min(16, Math.round(utils.toWesternNumber(val, rCount + 1))));
    while (q.leftItems.length < lN) q.leftItems.push('');
    if (q.leftItems.length > lN) q.leftItems.length = lN;
    q.leftCount = lN;
    normalizeMatchingQuestion(q);
    saveDraft();
    render();
  }

  function shuffleEditMatching(idx) {
    const q = state.questions[idx];
    if (!q || q.type !== 'matching') return;
    syncEditMatchingFromDom(idx);
    const shuffled = shuffleLeftItemsAndMatches(q.leftItems, q.matches);
    q.leftItems = shuffled.leftItems;
    q.matches = shuffled.matches;
    render();
    const utils = getUtils();
    if (utils) utils.showToast('🔀 تم خلط ترتيب العمود الثاني وتحديث نموذج الإجابة.', 'info', isSecondaryBook());
  }

  function toggleEdit(idx) {
    state.editingIndex = (state.editingIndex === idx) ? -1 : idx;
    render();
  }

  function saveInlineEdit(idx, e) {
    e.preventDefault();
    const utils = getUtils();
    const q = state.questions[idx];
    if (!q) return;
    const qIsSec = isSecondaryBook();
    const normDigits = function (s) { return qIsSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s); };

    const textEl = document.getElementById('eb-edit-text-' + idx);
    const marksEl = document.getElementById('eb-edit-marks-' + idx);
    const expEl = document.getElementById('eb-edit-exp-' + idx);
    const capEl = document.getElementById('eb-edit-img-cap-' + idx);

    q.q = utils.formatMathExponents(normDigits((textEl && textEl.value) || q.q), qIsSec);
    if (q.type === 'tf') q.statement = q.q;
    q.marks = Math.max(0.5, Math.min(20, utils.toWesternNumber(marksEl && marksEl.value, q.marks || 1)));
    if (capEl) q.imageCaption = normDigits(capEl.value.trim());

    if (q.type === 'mcq') {
      q.options = [0, 1, 2, 3].map(function (i) {
        const el = document.getElementById('eb-edit-opt-' + idx + '-' + i);
        return utils.formatMathExponents(normDigits((el && el.value) || ''), qIsSec);
      });
      const radio = document.querySelector('input[name="eb-edit-correct-' + idx + '"]:checked');
      if (radio) q.correct = Number(radio.value);
      q.explanation = utils.formatMathExponents(normDigits((expEl && expEl.value) || ''), qIsSec);
    } else if (q.type === 'tf') {
      const tfRadio = document.querySelector('input[name="eb-edit-tf-' + idx + '"]:checked');
      if (tfRadio) q.is_true = (tfRadio.value === 'true');
      q.explanation = utils.formatMathExponents(normDigits((expEl && expEl.value) || ''), qIsSec);
    } else if (q.type === 'matching') {
      syncEditMatchingFromDom(idx);
      q.rightItems = q.rightItems.map(function (item) {
        return utils.formatMathExponents(normDigits(String(item || '').trim()), qIsSec);
      });
      q.leftItems = q.leftItems.map(function (item) {
        return utils.formatMathExponents(normDigits(String(item || '').trim()), qIsSec);
      });
      normalizeMatchingQuestion(q);
    } else {
      const ansEl = document.getElementById('eb-edit-ans-' + idx);
      const linesEl = document.getElementById('eb-edit-lines-' + idx);
      q.ans = utils.formatMathExponents(normDigits((ansEl && ansEl.value) || ''), qIsSec);
      q.lines = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(linesEl && linesEl.value, 3))));
    }

    state.editingIndex = -1;
    saveDraft();
    render();
    utils.showToast('✓ تم حفظ تعديلات السؤال بنجاح!', 'success', qIsSec);
  }

  function resetCustomMatchingDraft() {
    state.customMatchingRows = 4;
    state.customMatchingRight = ['', '', '', ''];
    state.customMatchingLeft = ['', '', '', '', ''];
    state.customMatchingMatches = [0, 1, 2, 3];
    state.customMatchingPrompt = 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:';
    state.customMatchingAutoShuffle = true;
    state.customMatchingColWidths = Object.assign({}, state.options.matchingColWidths || DEFAULT_MATCH_COLS);
  }

  function toggleCustomModal(open, initialType) {
    state.showCustomModal = !!open;
    if (open && initialType) {
      state.customType = initialType;
      if (initialType === 'matching' && !state.customMatchingPrompt) {
        resetCustomMatchingDraft();
      }
    }
    if (!open) {
      state.customDraftImage = '';
      state.customDraftCaption = '';
      resetCustomMatchingDraft();
    }
    render();
  }

  function setCustomType(t) {
    state.customType = t;
    if (t === 'matching' && !state.customMatchingPrompt) {
      resetCustomMatchingDraft();
    }
    render();
  }

  function saveCustomQuestion(e) {
    e.preventDefault();
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const normDigits = function (s) { return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s); };
    const choiceLetters = (isSec && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : utils.CHOICE_LETTERS;
    const t = state.customType;
    const text = utils.formatMathExponents(normDigits(document.getElementById('eb-cust-q').value.trim()), isSec);
    const defaultMark = t === 'matching' ? state.customMatchingRows : (t === 'essay' ? (Number(state.autoGen.essayMarksPerQ) || 2) : 1);
    const marks = Math.max(0.5, Math.min(20, utils.toWesternNumber(document.getElementById('eb-cust-marks').value, defaultMark)));
    const capEl = document.getElementById('eb-cust-img-cap');
    const customCap = capEl ? normDigits(capEl.value.trim()) : '';
    if (!text) return;

    const newQ = {
      uid: 'custom-' + Date.now(),
      gradeId: state.bookId,
      type: t,
      typeLabel: t === 'mcq' ? 'اختيار من متعدد' : (t === 'tf' ? 'صواب وخطأ' : (t === 'matching' ? 'مزاوجة' : 'مسألة مقالية')),
      chapterId: 'custom',
      chapterNumber: 'مخصص',
      chapterTitle: 'سؤال مضاف يدوياً',
      lessonId: 'custom',
      lessonNumber: 'مخصص',
      lessonTitle: 'إضافة المعلم',
      difficulty: 'متوسط',
      marks: marks,
      q: text,
      image: state.customDraftImage || '',
      imageCaption: customCap || ''
    };

    if (t === 'mcq') {
      newQ.options = [0, 1, 2, 3].map(function (i) {
        return utils.formatMathExponents(normDigits(document.getElementById('eb-cust-opt-' + i).value.trim() || ('خيار ' + choiceLetters[i])), isSec);
      });
      const r = document.querySelector('input[name="eb-cust-correct"]:checked');
      newQ.correct = r ? Number(r.value) : 0;
      newQ.explanation = utils.formatMathExponents(normDigits(document.getElementById('eb-cust-exp').value.trim()), isSec);
    } else if (t === 'tf') {
      newQ.statement = text;
      const r = document.querySelector('input[name="eb-cust-tf"]:checked');
      newQ.is_true = r ? (r.value === 'true') : true;
      newQ.explanation = utils.formatMathExponents(normDigits(document.getElementById('eb-cust-exp').value.trim()), isSec);
    } else if (t === 'matching') {
      syncCustomMatchingDraftFromDom();
      const rItems = state.customMatchingRight.map(function (item) {
        return utils.formatMathExponents(normDigits(String(item || '').trim()), isSec);
      });
      const lItems = state.customMatchingLeft.map(function (item) {
        return utils.formatMathExponents(normDigits(String(item || '').trim()), isSec);
      });
      let matches = state.customMatchingMatches.slice();
      let finalLeft = lItems;
      if (state.customMatchingAutoShuffle) {
        const shuffled = shuffleLeftItemsAndMatches(lItems, matches);
        finalLeft = shuffled.leftItems;
        matches = shuffled.matches;
      }
      newQ.rowCount = rItems.length;
      newQ.leftCount = finalLeft.length;
      newQ.rightItems = rItems;
      newQ.leftItems = finalLeft;
      newQ.matches = matches;
      newQ.colWidths = resolveMatchingCols(state.customMatchingColWidths);
      normalizeMatchingQuestion(newQ);
    } else {
      newQ.ans = utils.formatMathExponents(normDigits(document.getElementById('eb-cust-ans').value.trim()), isSec);
      newQ.lines = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(document.getElementById('eb-cust-lines').value, 3))));
    }

    state.questions.push(newQ);
    state.showCustomModal = false;
    state.customDraftImage = '';
    state.customDraftCaption = '';
    resetCustomMatchingDraft();
    saveDraft();
    render();
    utils.showToast('✓ تمت إضافة السؤال المخصص إلى الاختبار!', 'success', isSec);
  }

  function clearExam() {
    if (!state.questions.length) return;
    if (!global.confirm || global.confirm('هل تريد تفريغ جميع أسئلة الاختبار الحالي؟')) {
      state.questions = [];
      state.editingIndex = -1;
      saveDraft();
      render();
      getUtils().showToast('تم تفريغ قائمة الاختبار.', 'info', isSecondaryBook());
    }
  }

  function togglePreview() {
    state.showPreview = !state.showPreview;
    render();
  }

  /* ====================== أرشفة الاختبارات ====================== */
  function readDismissedBuiltins() {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(ARCHIVE_DISMISSED_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function readArchive() {
    let localArr = [];
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        if (Array.isArray(arr)) localArr = arr;
      }
    } catch (e) { /* ignore */ }
    // دمج الاختبارات المحفوظة المدمجة في المنصة (ما لم يحذفها المستخدم يدوياً)
    const builtins = Array.isArray(global.RAED_SAVED_EXAMS) ? global.RAED_SAVED_EXAMS : [];
    const dismissed = readDismissedBuiltins();
    const seen = {};
    const merged = [];
    localArr.forEach(function (e) {
      if (e && e.id && !seen[e.id]) {
        seen[e.id] = true;
        merged.push(e);
      }
    });
    builtins.forEach(function (b) {
      if (b && b.id && !seen[b.id] && !dismissed[b.id]) {
        seen[b.id] = true;
        merged.push(JSON.parse(JSON.stringify(b)));
      }
    });
    return merged;
  }

  function writeArchive(list) {
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(list));
      pushArchiveToCloud(list);
      return true;
    } catch (e) {
      return false;
    }
  }

  function archiveCurrentExam() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    if (!state.questions.length) {
      utils.showToast('لا توجد أسئلة في الاختبار لأرشفتها.', 'warning', isSec);
      return;
    }
    const now = new Date();
    const defTitle = (state.header.examTitle || 'اختبار الرياضيات');
    let title = defTitle;
    if (global.prompt) {
      const ans = global.prompt('اكتب اسماً للاختبار المؤرشف:', defTitle);
      if (ans === null) return;
      title = String(ans).trim() || defTitle;
    }
    const hdr = Object.assign({}, state.header);
    delete hdr.customLogoDataUrl;
    delete hdr.customFullHeaderDataUrl;
    const entry = {
      id: 'ar_' + now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
      title: title,
      savedAt: now.toISOString(),
      bookId: state.bookId,
      examType: state.examType,
      header: hdr,
      options: JSON.parse(JSON.stringify(state.options)),
      autoGen: JSON.parse(JSON.stringify(state.autoGen)),
      questions: JSON.parse(JSON.stringify(state.questions))
    };
    const list = readArchive();
    list.unshift(entry);
    if (!writeArchive(list)) {
      utils.showToast('تعذّر الحفظ: مساحة التخزين في المتصفح ممتلئة. احذف بعض الاختبارات المؤرشفة.', 'error', isSec);
      return;
    }
    state.showArchive = true;
    let startNew = false;
    if (global.confirm) {
      startNew = global.confirm('تمت أرشفة الاختبار بنجاح ✓\nهل تريد تفريغ الاختبار الحالي لبدء اختبار جديد؟');
    }
    if (startNew) {
      state.questions = [];
      state.editingIndex = -1;
      state.showPreview = false;
    }
    saveDraft();
    render();
    try {
      if (typeof document !== 'undefined') {
        const archCard = document.querySelector('.eb-archive-card');
        if (archCard && typeof archCard.scrollIntoView === 'function') {
          archCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    } catch (e) { /* ignore */ }
    utils.showToast('✓ تمت أرشفة الاختبار: ' + title, 'success', isSec);
  }

  function restoreArchivedExam(id) {
    const utils = getUtils();
    const entry = readArchive().filter(function (e) { return e.id === id; })[0];
    if (!entry) return;
    if (state.questions.length && global.confirm &&
      !global.confirm('سيتم استبدال الاختبار الحالي بالاختبار المؤرشف. هل تريد المتابعة؟ (يمكنك أرشفة الحالي أولاً)')) {
      return;
    }
    const bid = BOOK_PRESETS[entry.bookId] ? entry.bookId : state.bookId;
    if (bid !== state.bookId) {
      saveDraft();
      loadDraft(bid);
    }
    state.examType = entry.examType || 'period';
    state.header = normalizeHeaderForStage(
      Object.assign({}, makeDefaultHeader(bid, state.examType), entry.header || {}, loadSavedProfile()),
      bid, state.examType
    );
    state.options = Object.assign({
      includeAnswerKey: true,
      groupByType: true,
      essaySectionTitle: '',
      essayChooseOne: false,
      essayRequiredCount: 'all'
    }, loadFontPrefs(), entry.options || {});
    state.questions = Array.isArray(entry.questions) ? JSON.parse(JSON.stringify(entry.questions)) : [];
    state.editingIndex = -1;
    saveDraft();
    render();
    utils.showToast('تم فتح الاختبار المؤرشف: ' + entry.title, 'info', isSecondaryBook());
  }

  function deleteArchivedExam(id) {
    if (global.confirm && !global.confirm('هل تريد حذف هذا الاختبار من الأرشيف نهائياً؟')) return;
    const builtins = Array.isArray(global.RAED_SAVED_EXAMS) ? global.RAED_SAVED_EXAMS : [];
    if (builtins.some(function (b) { return b && b.id === id; })) {
      try {
        const dismissed = readDismissedBuiltins();
        dismissed[id] = true;
        localStorage.setItem(ARCHIVE_DISMISSED_KEY, JSON.stringify(dismissed));
      } catch (e) { /* ignore */ }
    }
    writeArchive(readArchive().filter(function (e) { return e.id !== id; }));
    render();
  }

  function toggleArchivePanel() {
    state.showArchive = !state.showArchive;
    render();
  }

  /* ====================== تكوين اختبار من المحدد (عشوائي / يدوي) ====================== */
  function getQuestionBucketType(q) {
    if (!q) return 'essay';
    if (q.type === 'mcq') return 'mcq';
    if (q.type === 'tf') return 'tf';
    if (q.type === 'matching' || (Array.isArray(q.rightItems) && Array.isArray(q.leftItems))) return 'matching';
    return 'essay';
  }

  function shuffleArrayCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function toggleSelectQuestion(idx, checked) {
    if (checked) state.selectedIndices[idx] = true;
    else delete state.selectedIndices[idx];
    render();
  }

  function selectAllQuestions(selectAll) {
    state.selectedIndices = {};
    if (selectAll) {
      state.questions.forEach(function (_, idx) { state.selectedIndices[idx] = true; });
    }
    render();
  }

  function getSelectedCountInBuilder() {
    let n = 0;
    state.questions.forEach(function (_, idx) { if (state.selectedIndices[idx]) n++; });
    return n;
  }

  function getSelectedBreakdownInBuilder() {
    const picked = [];
    state.questions.forEach(function (q, idx) {
      if (state.selectedIndices[idx]) picked.push(q);
    });
    const fromSelection = picked.length > 0;
    const src = fromSelection ? picked : state.questions;
    const counts = { total: src.length, mcq: 0, tf: 0, matching: 0, essay: 0, fromSelection: fromSelection };
    src.forEach(function (q) { counts[getQuestionBucketType(q)]++; });
    return counts;
  }

  function formatTypeBreakdownHint(counts, dNum) {
    const c = counts || { mcq: 0, tf: 0, matching: 0, essay: 0 };
    return 'اختيارات: ' + dNum(c.mcq || 0) +
      ' • صواب/خطأ: ' + dNum(c.tf || 0) +
      ' • مزاوجة: ' + dNum(c.matching || 0) +
      ' • مقالي: ' + dNum(c.essay || 0);
  }

  function openSubsetBuilder(externalPool) {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    let pool = [];
    if (Array.isArray(externalPool) && externalPool.length) {
      pool = externalPool.map(function (q) { return JSON.parse(JSON.stringify(q)); });
    } else {
      const picked = state.questions.filter(function (_, idx) { return !!state.selectedIndices[idx]; });
      pool = (picked.length ? picked : state.questions).map(function (q) { return JSON.parse(JSON.stringify(q)); });
    }
    if (!pool.length) {
      if (utils) utils.showToast('يرجى إضافة أسئلة للاختبار أو تحديد أسئلة أولاً قبل التكوين من المحدد.', 'warning', isSec);
      return;
    }
    const counts = { mcq: 0, tf: 0, matching: 0, essay: 0 };
    pool.forEach(function (q) { counts[getQuestionBucketType(q)]++; });
    const sb = state.subsetBuilder;
    sb.open = true;
    sb.mode = 'random';
    sb.pool = pool;
    sb.mcq = Math.min(counts.mcq, 12);
    sb.tf = Math.min(counts.tf, 6);
    sb.matching = Math.min(counts.matching, 1);
    sb.essay = Math.min(counts.essay, 2);
    sb.manualPicked = {};
    pool.forEach(function (_, i) { sb.manualPicked[i] = true; });
    sb.archiveFirst = state.questions.length > 0;
    render();
  }

  function closeSubsetBuilder() {
    state.subsetBuilder.open = false;
    state.subsetBuilder.pool = null;
    render();
  }

  function setSubsetMode(mode) {
    state.subsetBuilder.mode = (mode === 'manual') ? 'manual' : 'random';
    render();
  }

  function setSubsetCount(type, rawVal) {
    const utils = getUtils();
    const sb = state.subsetBuilder;
    const pool = sb.pool || [];
    const maxAvail = pool.filter(function (q) { return getQuestionBucketType(q) === type; }).length;
    const n = utils ? utils.toWesternNumber(rawVal, 0) : (Number(rawVal) || 0);
    sb[type] = Math.max(0, Math.min(maxAvail, Math.floor(n)));
    render();
  }

  function toggleSubsetManual(idx, checked) {
    if (checked) state.subsetBuilder.manualPicked[idx] = true;
    else delete state.subsetBuilder.manualPicked[idx];
    render();
  }

  function selectAllSubsetManual(val) {
    const sb = state.subsetBuilder;
    sb.manualPicked = {};
    if (val && Array.isArray(sb.pool)) {
      sb.pool.forEach(function (_, i) { sb.manualPicked[i] = true; });
    }
    render();
  }

  function fillSubsetManualRandom() {
    const sb = state.subsetBuilder;
    const pool = sb.pool || [];
    sb.manualPicked = {};
    ['mcq', 'tf', 'matching', 'essay'].forEach(function (t) {
      const idxs = [];
      pool.forEach(function (q, i) { if (getQuestionBucketType(q) === t) idxs.push(i); });
      shuffleArrayCopy(idxs).slice(0, sb[t] || 0).forEach(function (i) { sb.manualPicked[i] = true; });
    });
    render();
  }

  function toggleSubsetArchiveFirst(val) {
    state.subsetBuilder.archiveFirst = !!val;
  }

  /* ====================== تغيير الأرقام والخيارات (فردي / جماعي) ====================== */
  function _randInt(min, max, exclude) {
    const ex = Array.isArray(exclude) ? exclude : (exclude !== undefined ? [exclude] : []);
    for (let t = 0; t < 30; t++) {
      const v = Math.floor(Math.random() * (max - min + 1)) + min;
      if (ex.indexOf(v) === -1) return v;
    }
    return min;
  }

  function _shuffleMcqOptions(q) {
    if (!q || q.type !== 'mcq' || !Array.isArray(q.options) || q.options.length < 2) return false;
    const pairs = q.options.map(function (opt, idx) { return { opt: opt, isCorr: idx === q.correct }; });
    // ensure order actually changes when possible
    let shuffled = shuffleArrayCopy(pairs);
    if (shuffled.every(function (p, i) { return p.opt === pairs[i].opt; }) && pairs.length > 1) {
      shuffled = pairs.slice(1).concat(pairs[0]);
    }
    q.options = shuffled.map(function (p) { return p.opt; });
    q.correct = shuffled.findIndex(function (p) { return p.isCorr; });
    if (q.correct < 0) q.correct = 0;
    return true;
  }

  function _buildFourNumericOptions(correctVal, candidateDistractors, unitSuffix, dNum) {
    const suffix = unitSuffix || '';
    const seen = {};
    const vals = [correctVal];
    seen[String(correctVal)] = true;
    (candidateDistractors || []).forEach(function (v) {
      if (vals.length >= 4) return;
      if (Number.isFinite(v) && !seen[String(v)]) {
        seen[String(v)] = true;
        vals.push(v);
      }
    });
    let step = 1;
    while (vals.length < 4 && step < 40) {
      const cand = correctVal + (step % 2 === 0 ? step : -step);
      if (!seen[String(cand)]) {
        seen[String(cand)] = true;
        vals.push(cand);
      }
      step++;
    }
    const items = shuffleArrayCopy(vals.map(function (v, i) {
      return { text: dNum(v) + suffix, isCorr: i === 0 };
    }));
    return {
      options: items.map(function (x) { return x.text; }),
      correct: items.findIndex(function (x) { return x.isCorr; })
    };
  }

  function regenerateQuestionNumbersAndOptions(origQ, isSec) {
    const utils = getUtils();
    const q = JSON.parse(JSON.stringify(origQ));
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? (utils ? utils.toWesternDigits(s) : s) : (utils ? utils.toEasternDigits(s) : s);
    };
    const toW = function (s) { return utils ? utils.toWesternDigits(String(s || '')) : String(s || ''); };
    const rawText = String(q.q || q.statement || '');
    const wText = toW(rawText);

    // 1. صواب وخطأ: مربع عدد سالب (-a)^2 = -a^2
    if (q.type === 'tf' && /ar-pow/.test(rawText)) {
      const mPow = wText.match(/ar-base[^>]*>\(\s*-(\d+)\s*\)<\/span>[\s\S]*?ar-exp[^>]*>2<\/sup>/i);
      if (mPow) {
        const oldA = parseInt(mPow[1], 10);
        const a = _randInt(3, 12, [oldA]);
        const sq = a * a;
        const keepFalse = q.is_true === false;
        q.statement = '<span class="ar-pow"><span class="ar-base">(-' + dNum(a) + ')</span><sup class="ar-exp">' + dNum(2) + '</sup></span> = ' + (keepFalse ? ('-' + dNum(sq)) : dNum(sq)) + '.';
        if (q.q) q.q = q.statement;
        q.explanation = keepFalse
          ? ('خطأ، (-' + dNum(a) + ')² = (-' + dNum(a) + ') × (-' + dNum(a) + ') = +' + dNum(sq) + ' (موجب).')
          : ('صواب، (-' + dNum(a) + ')² = (-' + dNum(a) + ') × (-' + dNum(a) + ') = +' + dNum(sq) + '.');
        return { q: q, mode: 'numbers' };
      }
    }

    // 2. معادلة ذات خطوتين (مثال: -2 ص - 7 = 3  أو  3 + 4 ن = -9)
    const varPat = '([سصلنعتمكهفق]|جـ|[a-zA-Z])';
    const reTwoStep1 = new RegExp('(-?\\d+)\\s*' + varPat + '\\s*([+-])\\s*(\\d+)\\s*=\\s*(-?\\d+)');
    const reTwoStep2 = new RegExp('(-?\\d+)\\s*([+-])\\s*(\\d+)\\s*' + varPat + '\\s*=\\s*(-?\\d+)');
    const m2a = wText.match(reTwoStep1);
    const m2b = !m2a ? wText.match(reTwoStep2) : null;
    if (m2a || m2b) {
      const isFormA = !!m2a;
      const vName = isFormA ? m2a[2] : m2b[4];
      const oldA = parseInt(isFormA ? m2a[1] : m2b[3], 10);
      const oldSign = isFormA ? m2a[3] : m2b[2];
      const signMul = oldSign === '-' ? -1 : 1;
      const aMag = _randInt(2, 6, [Math.abs(oldA)]);
      const a = oldA < 0 ? -aMag : aMag;
      const sol = _randInt(-6, 6, [0, 1, -1]);
      const b = _randInt(2, 9);
      const rhs = isFormA ? (a * sol + signMul * b) : (b + signMul * aMag * sol);
      const oldExpr = isFormA ? m2a[0] : m2b[0];
      const newExpr = isFormA
        ? (dNum(a) + ' ' + vName + ' ' + oldSign + ' ' + dNum(b) + ' = ' + dNum(rhs))
        : (dNum(b) + ' ' + oldSign + ' ' + dNum(aMag) + ' ' + vName + ' = ' + dNum(rhs));
      const newRaw = toW(rawText).replace(oldExpr, newExpr);
      const finalPrompt = isSec ? toW(newRaw) : dNum(newRaw);
      if (q.type === 'mcq') {
        q.q = finalPrompt;
        const built = _buildFourNumericOptions(sol, [-sol, sol + 2, -sol - 1, sol + aMag], '', dNum);
        q.options = built.options;
        q.correct = built.correct;
        q.explanation = 'بالتعويض والحل بخطوتين ينتج ' + vName + ' = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      } else if (q.type === 'essay') {
        q.q = finalPrompt;
        const step1Val = isFormA ? (rhs - signMul * b) : (rhs - b);
        const effA = isFormA ? a : (signMul * aMag);
        q.ans = 'نتخلص من الحد الثابت ← ' + dNum(effA) + ' ' + vName + ' = ' + dNum(step1Val) + '، ثم نقسم الطرفين على ' + dNum(effA) + ' ← ' + vName + ' = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      } else if (q.type === 'tf') {
        const shownSol = q.is_true ? sol : (sol + (sol >= 0 ? 2 : -2));
        q.statement = 'العدد ' + vName + ' = ' + dNum(shownSol) + ' حل للمعادلة ' + newExpr + '.';
        if (q.q) q.q = q.statement;
        q.explanation = q.is_true
          ? ('صواب، لأن التعويض بـ ' + vName + ' = ' + dNum(sol) + ' يحقق طرفي المعادلة.')
          : ('خطأ، الحل الصحيح للمعادلة هو ' + vName + ' = ' + dNum(sol) + '.');
        return { q: q, mode: 'numbers' };
      }
    }

    // 3. معادلة ضرب بخطوة واحدة: a س = b
    const reMulEq = new RegExp('(-?\\d+)\\s*' + varPat + '\\s*=\\s*(-?\\d+)');
    const mMul = wText.match(reMulEq);
    if (mMul && !/أمثال|مثل/.test(rawText)) {
      const oldA = parseInt(mMul[1], 10);
      const vName = mMul[2];
      const aMag = _randInt(3, 12, [Math.abs(oldA)]);
      const a = oldA < 0 ? -aMag : aMag;
      const sol = _randInt(-9, 9, [0, 1, -1]);
      const rhs = a * sol;
      const newEq = dNum(a) + ' ' + vName + ' = ' + dNum(rhs);
      if (q.type === 'mcq') {
        q.q = isSec ? toW(rawText).replace(mMul[0], newEq) : dNum(toW(rawText).replace(mMul[0], newEq));
        const built = _buildFourNumericOptions(sol, [-sol, rhs - a, rhs + a], '', dNum);
        q.options = built.options;
        q.correct = built.correct;
        q.explanation = 'بقسمة الطرفين على (' + dNum(a) + '): ' + vName + ' = ' + dNum(rhs) + ' ÷ (' + dNum(a) + ') = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      } else if (q.type === 'tf') {
        const shownSol = q.is_true ? sol : -sol;
        q.statement = 'إذا كانت ' + newEq + '، فإن ' + vName + ' = ' + dNum(shownSol) + '.';
        if (q.q) q.q = q.statement;
        q.explanation = (q.is_true ? 'صواب، ' : 'خطأ، ') + dNum(rhs) + ' ÷ (' + dNum(a) + ') = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      }
    }

    // 4. معادلة جمع أو طرح بخطوة واحدة: س + a = b  أو  س - a = b  أو  b = س - a
    const reAddEq1 = new RegExp(varPat + '\\s*([+-])\\s*(\\d+)\\s*=\\s*(-?\\d+)');
    const reAddEq2 = new RegExp('(-?\\d+)\\s*=\\s*' + varPat + '\\s*([+-])\\s*(\\d+)');
    const mA1 = wText.match(reAddEq1);
    const mA2 = !mA1 ? wText.match(reAddEq2) : null;
    if ((mA1 || mA2) && !/أي المسائل/.test(rawText)) {
      const vName = mA1 ? mA1[1] : mA2[2];
      const op = mA1 ? mA1[2] : mA2[3];
      const oldK = parseInt(mA1 ? mA1[3] : mA2[4], 10);
      const k = _randInt(3, 18, [oldK]);
      const sol = _randInt(-12, 12, [0]);
      const rhs = op === '+' ? (sol + k) : (sol - k);
      const newEq = mA1
        ? (vName + ' ' + op + ' ' + dNum(k) + ' = ' + dNum(rhs))
        : (dNum(rhs) + ' = ' + vName + ' ' + op + ' ' + dNum(k));
      if (q.type === 'mcq') {
        q.q = isSec ? toW(rawText).replace(mA1 ? mA1[0] : mA2[0], newEq) : dNum(toW(rawText).replace(mA1 ? mA1[0] : mA2[0], newEq));
        const built = _buildFourNumericOptions(sol, [-sol, rhs + k, rhs - k], '', dNum);
        q.options = built.options;
        q.correct = built.correct;
        q.explanation = (op === '+' ? 'بطرح ' : 'بجمع ') + dNum(k) + ' للطرفين: ' + vName + ' = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      } else if (q.type === 'tf') {
        if (/نطرح/.test(rawText) && op === '+') {
          const pSol = _randInt(4, 15, [oldK]);
          const pRhs = pSol + k;
          q.statement = 'لحل المعادلة ' + vName + ' + ' + dNum(k) + ' = ' + dNum(pRhs) + ' نطرح ' + dNum(k) + ' من كلا الطرفين.';
          if (q.q) q.q = q.statement;
          q.explanation = 'صواب، تطبيقاً لخاصية الطرح للمساواة فينتج ' + vName + ' = ' + dNum(pSol) + '.';
          return { q: q, mode: 'numbers' };
        }
        const wrongSol = op === '-' ? (rhs - k) : (rhs + k);
        const shownSol = q.is_true ? sol : (wrongSol !== sol ? wrongSol : sol + 4);
        q.statement = 'إذا كانت ' + newEq + '، فإن ' + vName + ' = ' + dNum(shownSol) + '.';
        if (q.q) q.q = q.statement;
        q.explanation = (q.is_true ? 'صواب، ' : 'خطأ، ') + 'الحل الصحيح هو ' + vName + ' = ' + dNum(sol) + '.';
        return { q: q, mode: 'numbers' };
      }
    }

    // 5. العمليات الحسابية الثنائية على الأعداد الصحيحة (طرح/جمع/ضرب/قسمة)
    const mBin = wText.match(/\(?(-?\d+)\)?\s*([+\-×÷])\s*\(?(-?\d+)\)?/);
    if (mBin && !/(?:\s|^)سم(?:\s|$|[.،؟])|دقيقة|متراً|سهم|ساعة|ريال/.test(rawText)) {
      const oldA = parseInt(mBin[1], 10);
      const op = mBin[2];
      const oldB = parseInt(mBin[3], 10);
      let a, b, ans;
      if (op === '÷') {
        const bMag = _randInt(3, 9, [Math.abs(oldB)]);
        const qMag = _randInt(3, 11);
        b = oldB < 0 ? -bMag : bMag;
        const aMag = bMag * qMag;
        a = oldA < 0 ? -aMag : aMag;
        ans = a / b;
      } else if (op === '×') {
        const aMag = _randInt(3, 12, [Math.abs(oldA)]);
        const bMag = _randInt(3, 11, [Math.abs(oldB)]);
        a = oldA < 0 ? -aMag : aMag;
        b = oldB < 0 ? -bMag : bMag;
        ans = a * b;
      } else if (op === '-') {
        const sameAbs = Math.abs(oldA) === Math.abs(oldB);
        if (sameAbs && q.type === 'tf') {
          const v = _randInt(15, 65, [Math.abs(oldA)]);
          a = oldA < 0 ? -v : v;
          b = oldB < 0 ? -v : v;
        } else {
          a = (oldA < 0 ? -1 : 1) * _randInt(6, 25, [Math.abs(oldA)]);
          b = (oldB < 0 ? -1 : 1) * _randInt(3, 18, [Math.abs(oldB), Math.abs(a)]);
        }
        ans = a - b;
      } else {
        a = (oldA < 0 ? -1 : 1) * _randInt(5, 22, [Math.abs(oldA)]);
        b = (oldB < 0 ? -1 : 1) * _randInt(3, 18, [Math.abs(oldB)]);
        ans = a + b;
      }
      const fmtA = (op === '×' || op === '÷' || a < 0 && mBin[0].charAt(0) === '(') ? ('(' + dNum(a) + ')') : dNum(a);
      const fmtB = b < 0 ? ('(' + dNum(b) + ')') : dNum(b);
      const newExpr = fmtA + ' ' + op + ' ' + fmtB;
      if (q.type === 'mcq') {
        q.q = isSec ? toW(rawText).replace(mBin[0], newExpr) : dNum(toW(rawText).replace(mBin[0], newExpr));
        const d1 = -ans;
        const d2 = op === '-' ? (a + b) : (op === '×' ? (a + b) : (a - b));
        const d3 = -d2;
        const built = _buildFourNumericOptions(ans, [d1, d2, d3, ans + 2], '', dNum);
        q.options = built.options;
        q.correct = built.correct;
        q.explanation = newExpr + ' = ' + dNum(ans) + '.';
        return { q: q, mode: 'numbers' };
      } else if (q.type === 'tf') {
        const wrongAns = (op === '-' && Math.abs(a) === Math.abs(b)) ? 0 : (a + b === ans ? -ans : (a + b));
        const shown = q.is_true ? ans : (wrongAns !== ans ? wrongAns : -ans);
        q.statement = newExpr + ' = ' + dNum(shown) + '.';
        if (q.q) q.q = q.statement;
        q.explanation = (q.is_true ? 'صواب، ' : 'خطأ، ') + newExpr + ' = ' + dNum(ans) + '.';
        return { q: q, mode: 'numbers' };
      }
    }

    // 6. نمط حسابي تنازلي/تصاعدي (مثل 48، 42، 36، 30، 24، ...)
    if (q.type === 'mcq' && /النمط/.test(rawText)) {
      const nums = (wText.match(/-?\d+/g) || []).map(Number);
      if (nums.length >= 4) {
        const diff = nums[1] - nums[0];
        if (diff !== 0 && nums[2] - nums[1] === diff) {
          const newStep = (diff < 0 ? -1 : 1) * _randInt(3, 9, [Math.abs(diff)]);
          const start = diff < 0 ? (_randInt(6, 10) * Math.abs(newStep) + _randInt(0, 4)) : _randInt(2, 12);
          const seq = [0, 1, 2, 3, 4].map(function (i) { return start + i * newStep; });
          const next3 = [5, 6, 7].map(function (i) { return start + i * newStep; });
          const fmtList = function (arr) { return arr.map(dNum).join('، '); };
          q.q = 'ما الحدود الثلاثة التالية في النمط: ' + fmtList(seq) + '، ...؟';
          const corrStr = fmtList(next3);
          const w1 = fmtList([next3[0] + 1, next3[1] + 2, next3[2] + 3]);
          const w2 = fmtList([next3[0] - 1, next3[1] - 2, next3[2] - 3]);
          const w3 = fmtList([next3[0], next3[1] + (diff < 0 ? 2 : -2), next3[2] + (diff < 0 ? 4 : -4)]);
          const optsShuf = shuffleArrayCopy([
            { t: corrStr, c: true }, { t: w1, c: false }, { t: w2, c: false }, { t: w3, c: false }
          ]);
          q.options = optsShuf.map(function (x) { return x.t; });
          q.correct = optsShuf.findIndex(function (x) { return x.c; });
          q.explanation = (newStep < 0 ? 'نطرح ' : 'نضيف ') + dNum(Math.abs(newStep)) + ' في كل خطوة: ' + corrStr + '.';
          return { q: q, mode: 'numbers' };
        }
      }
    }

    // 7. الترتيب التصاعدي لمجموعة أعداد صحيحة {...}
    if (q.type === 'mcq' && /الترتيب التصاعدي/.test(rawText) && /\{[^}]+\}/.test(rawText)) {
      const poolNums = [];
      const used = {};
      [-1, -1, 0, 1, 1, 1].forEach(function (sign) {
        let v = 0;
        if (sign < 0) v = -_randInt(1, 12);
        else if (sign > 0) v = _randInt(2, 15);
        while (used[v]) v += (sign < 0 ? -1 : 1);
        used[v] = true;
        poolNums.push(v);
      });
      const displaySet = shuffleArrayCopy(poolNums);
      const asc = poolNums.slice().sort(function (a, b) { return a - b; });
      const desc = asc.slice().reverse();
      const swapNeg = asc.slice(); const t0 = swapNeg[0]; swapNeg[0] = swapNeg[1]; swapNeg[1] = t0;
      const swapZero = asc.slice(); const t1 = swapZero[1]; swapZero[1] = swapZero[2]; swapZero[2] = t1;
      const fmtList = function (arr) { return arr.map(dNum).join('، '); };
      q.q = 'ما الترتيب التصاعدي الصحيح لمجموعة الأعداد: {' + fmtList(displaySet) + '}؟';
      const optsShuf = shuffleArrayCopy([
        { t: fmtList(asc), c: true },
        { t: fmtList(desc), c: false },
        { t: fmtList(swapNeg), c: false },
        { t: fmtList(swapZero), c: false }
      ]);
      q.options = optsShuf.map(function (x) { return x.t; });
      q.correct = optsShuf.findIndex(function (x) { return x.c; });
      q.explanation = 'نبدأ بالأصغر (الأبعد يساراً على خط الأعداد): ' + fmtList(asc) + '.';
      return { q: q, mode: 'numbers' };
    }

    // 8. عبارة جبرية «أقل من العدد س بمقدار k» أو «أكثر من العدد س بمقدار k»
    const mPhrase = wText.match(/(أقل|أكثر)\s+من\s+العدد\s+([سصلنعتم])\s+بمقدار\s+(\d+)/);
    if (q.type === 'mcq' && mPhrase) {
      const kind = mPhrase[1];
      const vName = mPhrase[2];
      const oldK = parseInt(mPhrase[3], 10);
      const k = _randInt(3, 15, [oldK]);
      q.q = 'أي العبارات الآتية تُمثّل «' + kind + ' من العدد ' + vName + ' بمقدار ' + dNum(k) + '»؟';
      const corr = kind === 'أقل' ? (vName + ' - ' + dNum(k)) : (vName + ' + ' + dNum(k));
      const d1 = dNum(k) + ' - ' + vName;
      const d2 = kind === 'أقل' ? (vName + ' + ' + dNum(k)) : (vName + ' - ' + dNum(k));
      const d3 = dNum(k) + ' ' + vName;
      const optsShuf = shuffleArrayCopy([
        { t: corr, c: true }, { t: d1, c: false }, { t: d2, c: false }, { t: d3, c: false }
      ]);
      q.options = optsShuf.map(function (x) { return x.t; });
      q.correct = optsShuf.findIndex(function (x) { return x.c; });
      q.explanation = 'عبارة «' + kind + ' من ' + vName + ' بمقدار ' + dNum(k) + '» تكتب ' + corr + '.';
      return { q: q, mode: 'numbers' };
    }

    // 9. جملة أمثال عدد = ناتج (خمسة أمثال عدد التلاميذ (ت) يساوي 250)
    const mAmthal = wText.match(/(ثلاثة|أربعة|خمسة|ستة|سبعة|ثمانية)\s+أمثال\s+([^(]+)\(([^)]+)\)\s+يساوي\s+(\d+)/);
    if (q.type === 'mcq' && mAmthal) {
      const words = [
        { w: 'ثلاثة', n: 3 }, { w: 'أربعة', n: 4 }, { w: 'خمسة', n: 5 },
        { w: 'ستة', n: 6 }, { w: 'سبعة', n: 7 }, { w: 'ثمانية', n: 8 }
      ];
      const pick = words[_randInt(0, words.length - 1)];
      const total = pick.n * _randInt(15, 60);
      const vName = mAmthal[3].trim();
      q.q = 'أي معادلة مما يأتي تعبّر عن الجملة: «' + pick.w + ' أمثال ' + mAmthal[2].trim() + ' (' + vName + ') يساوي ' + dNum(total) + '»؟';
      const corr = dNum(pick.n) + ' ' + vName + ' = ' + dNum(total);
      const optsShuf = shuffleArrayCopy([
        { t: corr, c: true },
        { t: vName + ' + ' + dNum(pick.n) + ' = ' + dNum(total), c: false },
        { t: vName + ' - ' + dNum(pick.n) + ' = ' + dNum(total), c: false },
        { t: vName + ' ÷ ' + dNum(pick.n) + ' = ' + dNum(total), c: false }
      ]);
      q.options = optsShuf.map(function (x) { return x.t; });
      q.correct = optsShuf.findIndex(function (x) { return x.c; });
      q.explanation = pick.w + ' أمثال تعني الضرب في ' + dNum(pick.n) + '، ويساوي تعني =، إذن ' + corr + '.';
      return { q: q, mode: 'numbers' };
    }

    // 10. مسألة غواصة (سرعة هبوط a أمتار في الدقيقة ... بعد b دقائق)
    const mSub = wText.match(/هبوط\s+(\d+)\s+أمتار\s+في\s+الدقيقة[\s\S]*?بعد\s+(\d+)\s+دقائق/);
    if (q.type === 'mcq' && mSub) {
      const oldA = parseInt(mSub[1], 10);
      const a = _randInt(2, 7, [oldA]);
      const b = _randInt(4, 9, [parseInt(mSub[2], 10)]);
      const ans = -(a * b);
      q.q = 'تبدأ غواصة الغطس بسرعة هبوط ' + dNum(a) + ' أمتار في الدقيقة. ما العدد الصحيح الذي يمثل عمقها بعد ' + dNum(b) + ' دقائق؟';
      const built = _buildFourNumericOptions(ans, [a * b, -(a + b), -(b - a)], ' متراً', dNum);
      q.options = built.options;
      q.correct = built.correct;
      q.explanation = dNum(b) + ' دقائق × (-' + dNum(a) + ') = ' + dNum(ans) + ' متراً.';
      return { q: q, mode: 'numbers' };
    }

    // 11. مسألة درجات الحرارة المقالية (الفرق بين درجتي حرارة ... a°س ... الصغرى -b°س)
    const mTemp = wText.match(/الفرق بين درجتي حرارة[\s\S]*?(\d+)°س[\s\S]*?الصغرى\s+-(\d+)°س/);
    if (q.type === 'essay' && mTemp) {
      const diff = _randInt(22, 48, [parseInt(mTemp[1], 10)]);
      const lowAbs = _randInt(5, 16, [parseInt(mTemp[2], 10)]);
      const high = diff - lowAbs;
      q.q = 'الفرق بين درجتي حرارة في مدينتين هو ' + dNum(diff) + '°س؛ فإذا كانت الدرجة الصغرى -' + dNum(lowAbs) + '°س، فما الدرجة الكبرى؟ وضّح باستعمال معادلة أو عملية طرح.';
      q.ans = 'الكبرى - (-' + dNum(lowAbs) + ') = ' + dNum(diff) + '، أي الكبرى + ' + dNum(lowAbs) + ' = ' + dNum(diff) + '، إذن الكبرى = ' + dNum(diff) + ' - ' + dNum(lowAbs) + ' = ' + dNum(high) + '°س. التحقق: ' + dNum(high) + ' - (-' + dNum(lowAbs) + ') = ' + dNum(diff) + '°س.';
      return { q: q, mode: 'numbers' };
    }

    // 12. مسألة الحل عكسياً (فيصل a دقيقة للتجهيز و b دقيقة للمشي ... 7:00)
    const mTime = wText.match(/يستغرق\s+\S+\s+(\d+)\s+دقيقة\s+للتجهيز\s+و\s+(\d+)\s+دقيقة\s+للمشي[\s\S]*?(\d+):00/);
    if (q.type === 'mcq' && mTime) {
      const prep = [25, 30, 35, 40, 45, 50][_randInt(0, 5)];
      const walk = [15, 20, 25, 30][_randInt(0, 3)];
      const arrH = parseInt(mTime[3], 10) || 7;
      const totalMin = arrH * 60 - prep - walk;
      const fmtT = function (mins) {
        const hh = Math.floor(mins / 60);
        const mm = mins % 60;
        return dNum(hh) + ':' + dNum(mm < 10 ? ('0' + mm) : String(mm)) + ' صباحاً';
      };
      q.q = 'يستغرق فيصل ' + dNum(prep) + ' دقيقة للتجهيز و ' + dNum(walk) + ' دقيقة للمشي إلى المدرسة التي يصلها ' + dNum(arrH) + ':٠٠ صباحاً. في أي وقت يستيقظ؟';
      const optsShuf = shuffleArrayCopy([
        { t: fmtT(totalMin), c: true },
        { t: fmtT(totalMin - 15), c: false },
        { t: fmtT(totalMin + 10), c: false },
        { t: fmtT(totalMin + 20), c: false }
      ]);
      q.options = optsShuf.map(function (x) { return x.t; });
      q.correct = optsShuf.findIndex(function (x) { return x.c; });
      q.explanation = dNum(arrH) + ':٠٠ - ' + dNum(walk) + ' دقيقة - ' + dNum(prep) + ' دقيقة = ' + fmtT(totalMin) + '.';
      return { q: q, mode: 'numbers' };
    }

    // بديل آمن للأسئلة المفاهيمية/النصية: خلط ترتيب الخيارات دون إفساد الصحة الرياضية
    if (_shuffleMcqOptions(q)) {
      return { q: q, mode: 'shuffled' };
    }
    return { q: q, mode: 'none' };
  }

  function regenerateQuestionAt(idx) {
    const q = state.questions[idx];
    if (!q) return;
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const res = regenerateQuestionNumbersAndOptions(q, isSec);
    if (res.mode === 'numbers') {
      state.questions[idx] = res.q;
      saveDraft();
      render();
      if (utils) utils.showToast('✓ تم تغيير أرقام السؤال وضبط الخيارات والإجابة النموذجية تلقائياً!', 'success', isSec);
    } else if (res.mode === 'shuffled') {
      state.questions[idx] = res.q;
      saveDraft();
      render();
      if (utils) utils.showToast('🔀 هذا السؤال مفاهيمي/نصي — تم خلط ترتيب الخيارات مع الحفاظ على الإجابة الصحيحة.', 'info', isSec);
    } else {
      state.editingIndex = idx;
      render();
      if (utils) utils.showToast('هذا السؤال نظري بلا أرقام متغيرة؛ فُتح التحرير اليدوي لتعديله مباشرة.', 'info', isSec);
    }
  }

  function regenerateQuestionsBulk() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    if (!state.questions.length) {
      if (utils) utils.showToast('لا توجد أسئلة في الاختبار لتغيير أرقامها.', 'warning', isSec);
      return;
    }
    const selIdxs = [];
    state.questions.forEach(function (_, i) { if (state.selectedIndices[i]) selIdxs.push(i); });
    const targetIdxs = selIdxs.length
      ? selIdxs
      : state.questions.map(function (_, i) { return i; });
    const dNum = function (v) { return isSec ? utils.toWesternDigits(String(v)) : utils.toEasternDigits(String(v)); };
    if (global.confirm) {
      const scopeLabel = selIdxs.length
        ? ('الأسئلة المحددة (' + dNum(selIdxs.length) + ' سؤالاً)')
        : ('جميع أسئلة الاختبار (' + dNum(targetIdxs.length) + ' سؤالاً)');
      if (!global.confirm('هل تريد تغيير أرقام وخيارات ' + scopeLabel + ' تلقائياً مع ضبط الإجابات؟')) return;
    }
    let changedNums = 0;
    let shuffledOnly = 0;
    targetIdxs.forEach(function (idx) {
      const res = regenerateQuestionNumbersAndOptions(state.questions[idx], isSec);
      if (res.mode === 'numbers') {
        state.questions[idx] = res.q;
        changedNums++;
      } else if (res.mode === 'shuffled') {
        state.questions[idx] = res.q;
        shuffledOnly++;
      }
    });
    saveDraft(true);
    render();
    if (utils) {
      utils.showToast(
        '✓ تم تغيير أرقام وخيارات ' + dNum(changedNums) + ' سؤالاً تلقائياً' +
        (shuffledOnly ? ('، وخلط خيارات ' + dNum(shuffledOnly) + ' سؤالاً') : '') + '!',
        'success',
        isSec
      );
    }
  }

  function applySubsetBuilder() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const sb = state.subsetBuilder;
    const pool = sb.pool || [];
    if (!pool.length) return;

    let chosen = [];
    if (sb.mode === 'manual') {
      pool.forEach(function (q, i) {
        if (sb.manualPicked[i]) chosen.push(JSON.parse(JSON.stringify(q)));
      });
    } else {
      ['mcq', 'tf', 'matching', 'essay'].forEach(function (t) {
        const want = sb[t] || 0;
        if (want <= 0) return;
        const bucket = pool.filter(function (q) { return getQuestionBucketType(q) === t; });
        shuffleArrayCopy(bucket).slice(0, want).forEach(function (q) {
          chosen.push(JSON.parse(JSON.stringify(q)));
        });
      });
    }

    if (!chosen.length) {
      if (utils) utils.showToast('يرجى تحديد سؤال واحد على الأقل لتكوين الاختبار.', 'warning', isSec);
      return;
    }

    // حفظ نسخة أصلية تلقائياً في الأرشيف قبل الاستبدال إذا رغب المستخدم
    if (sb.archiveFirst && state.questions.length) {
      const now = new Date();
      const hdr = Object.assign({}, state.header);
      delete hdr.customLogoDataUrl;
      const list = readArchive();
      list.unshift({
        id: 'ar_' + now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
        title: (state.header.examTitle || 'اختبار') + ' (نسخة تلقائية)',
        savedAt: now.toISOString(),
        bookId: state.bookId,
        examType: state.examType,
        header: hdr,
        options: JSON.parse(JSON.stringify(state.options)),
        autoGen: JSON.parse(JSON.stringify(state.autoGen)),
        questions: JSON.parse(JSON.stringify(state.questions))
      });
      writeArchive(list);
    }

    state.questions = chosen;
    state.selectedIndices = {};
    state.editingIndex = -1;
    sb.open = false;
    sb.pool = null;
    saveDraft(true);
    render();
    if (utils) {
      const d = function (v) { return isSec ? utils.toWesternDigits(String(v)) : utils.toEasternDigits(String(v)); };
      utils.showToast('✓ تم تكوين الاختبار بنجاح (' + d(chosen.length) + ' سؤالاً) من الأسئلة المحددة!', 'success', isSec);
    }
  }

  function renderSubsetBuilderPanel(utils, isSec) {
    const sb = state.subsetBuilder;
    const pool = sb.pool || [];
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const avail = { mcq: 0, tf: 0, matching: 0, essay: 0 };
    const manualCnt = { mcq: 0, tf: 0, matching: 0, essay: 0 };
    pool.forEach(function (q, i) {
      const t = getQuestionBucketType(q);
      avail[t]++;
      if (sb.manualPicked[i]) manualCnt[t]++;
    });
    const selReqCounts = sb.mode === 'manual'
      ? manualCnt
      : { mcq: sb.mcq || 0, tf: sb.tf || 0, matching: sb.matching || 0, essay: sb.essay || 0 };
    const totalReq = selReqCounts.mcq + selReqCounts.tf + selReqCounts.matching + selReqCounts.essay;
    const availHintText = formatTypeBreakdownHint(avail, dNum);
    const reqHintText = formatTypeBreakdownHint(selReqCounts, dNum);

    let modeBody = '';
    if (sb.mode === 'random') {
      modeBody =
        '<div class="eb-subset-counts">' +
        '<div class="eb-count-box"><label>اختيار من متعدد (المتاح: ' + dNum(avail.mcq) + '):</label>' +
        '<input type="number" min="0" max="' + avail.mcq + '" value="' + (sb.mcq || 0) + '" onchange="window.ExamBuilder.setSubsetCount(\'mcq\', this.value)"></div>' +
        '<div class="eb-count-box"><label>صواب وخطأ (المتاح: ' + dNum(avail.tf) + '):</label>' +
        '<input type="number" min="0" max="' + avail.tf + '" value="' + (sb.tf || 0) + '" onchange="window.ExamBuilder.setSubsetCount(\'tf\', this.value)"></div>' +
        '<div class="eb-count-box"><label>مزاوجة (المتاح: ' + dNum(avail.matching) + '):</label>' +
        '<input type="number" min="0" max="' + avail.matching + '" value="' + (sb.matching || 0) + '" onchange="window.ExamBuilder.setSubsetCount(\'matching\', this.value)"></div>' +
        '<div class="eb-count-box"><label>مسائل مقالية (المتاح: ' + dNum(avail.essay) + '):</label>' +
        '<input type="number" min="0" max="' + avail.essay + '" value="' + (sb.essay || 0) + '" onchange="window.ExamBuilder.setSubsetCount(\'essay\', this.value)"></div>' +
        '</div>';
    } else {
      const groups = [
        { key: 'mcq', label: 'اختيار من متعدد' },
        { key: 'tf', label: 'صواب وخطأ' },
        { key: 'matching', label: 'المزاوجة' },
        { key: 'essay', label: 'المسائل المقالية' }
      ];
      const listHtml = groups.map(function (g) {
        const items = [];
        pool.forEach(function (q, i) { if (getQuestionBucketType(q) === g.key) items.push({ q: q, idx: i }); });
        if (!items.length) return '';
        return '<div class="eb-subset-group">' +
          '<div class="eb-subset-group-hdr"><strong>' + g.label + '</strong> <span>(المختار: ' + dNum(manualCnt[g.key]) + ' من ' + dNum(items.length) + ')</span></div>' +
          items.map(function (it) {
            const txt = utils.stripMathToPlain ? utils.stripMathToPlain(it.q.q || it.q.statement || '', isSec) : String(it.q.q || it.q.statement || '');
            return '<label class="eb-subset-item">' +
              '<input type="checkbox" ' + (sb.manualPicked[it.idx] ? 'checked' : '') + ' onchange="window.ExamBuilder.toggleSubsetManual(' + it.idx + ', this.checked)">' +
              '<span>' + utils.escapeHtml(dNum(txt.slice(0, 140))) + '</span>' +
              '</label>';
          }).join('') +
          '</div>';
      }).join('');
      modeBody =
        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
        '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.fillSubsetManualRandom()">🎲 اختيار عشوائي بالأعداد (' + dNum((sb.mcq || 0) + (sb.tf || 0) + (sb.matching || 0) + (sb.essay || 0)) + ')</button>' +
        '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.selectAllSubsetManual(true)">☑️ تحديد الكل</button>' +
        '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.selectAllSubsetManual(false)">✖️ إلغاء الكل</button>' +
        '</div>' +
        '<div class="eb-subset-manual-list">' + listHtml + '</div>';
    }

    return '<div class="eb-card eb-subset-card">' +
      '<div class="eb-card-header">' +
      '<h3>🎯 تكوين اختبار من المحدد (النطاق المتاح: ' + dNum(pool.length) + ' سؤالاً)</h3>' +
      '<button type="button" class="nav-btn" onclick="window.ExamBuilder.closeSubsetBuilder()">✖️ إغلاق</button>' +
      '</div>' +
      '<div class="eb-subset-hint">' +
      '<div>💡 <strong>تلميح النطاق المتاح (' + dNum(pool.length) + '):</strong> اختيار من متعدد: <strong>' + dNum(avail.mcq) + '</strong> • صواب وخطأ: <strong>' + dNum(avail.tf) + '</strong> • مزاوجة: <strong>' + dNum(avail.matching) + '</strong> • مقالي: <strong>' + dNum(avail.essay) + '</strong></div>' +
      '<div>✅ <strong>المختار للتكوين الآن (' + dNum(totalReq) + '):</strong> اختيار من متعدد: <strong>' + dNum(selReqCounts.mcq) + '</strong> • صواب وخطأ: <strong>' + dNum(selReqCounts.tf) + '</strong> • مزاوجة: <strong>' + dNum(selReqCounts.matching) + '</strong> • مقالي: <strong>' + dNum(selReqCounts.essay) + '</strong></div>' +
      '</div>' +
      '<div class="eb-subset-tabs">' +
      '<button type="button" class="nav-btn ' + (sb.mode === 'random' ? 'primary' : '') + '" onclick="window.ExamBuilder.setSubsetMode(\'random\')">🎲 توليد عشوائي حسب النوع</button>' +
      '<button type="button" class="nav-btn ' + (sb.mode === 'manual' ? 'primary' : '') + '" onclick="window.ExamBuilder.setSubsetMode(\'manual\')">✋ اختيار يدوي للأسئلة</button>' +
      '</div>' +
      modeBody +
      '<div class="eb-subset-footer">' +
      '<label class="qb-checkbox-toggle">' +
      '<input type="checkbox" ' + (sb.archiveFirst ? 'checked' : '') + ' onchange="window.ExamBuilder.toggleSubsetArchiveFirst(this.checked)">' +
      '<span>حفظ الأسئلة الحالية تلقائياً في الأرشيف قبل التكوين</span>' +
      '</label>' +
      '<button type="button" class="nav-btn primary" title="المختار للتكوين — ' + utils.escapeHtml(reqHintText) + '" onclick="window.ExamBuilder.applySubsetBuilder()">' +
      '✅ تكوين الاختبار الآن (' + dNum(totalReq) + ' سؤالاً)' +
      '</button>' +
      '</div>' +
      '</div>';
  }

  function openRevisionBuilder() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    if (!state.questions.length) {
      if (utils) utils.showToast('يرجى إضافة أو توليد أسئلة للاختبار أولاً قبل تكوين المراجعة.', 'warning', isSec);
      return;
    }
    state.revisionBuilder.totalCount = Math.max(2, state.questions.length);
    state.revisionBuilder.open = true;
    state.subsetBuilder.open = false;
    state.showArchive = false;
    render();
  }

  function closeRevisionBuilder() {
    state.revisionBuilder.open = false;
    render();
  }

  function setRevisionCount(val) {
    const utils = getUtils();
    const approved = isUserApproved();
    const n = Math.max(2, Math.min(approved ? 100 : 25, Math.round(utils.toWesternNumber(val, state.questions.length || 10))));
    state.revisionBuilder.totalCount = n;
    render();
  }

  function toggleRevisionArchiveFirst(checked) {
    state.revisionBuilder.archiveFirst = !!checked;
  }

  function collectCurriculumPoolForRevision(examQuestions) {
    const utils = getUtils();
    const bookData = getBookData();
    const chapters = bookData.chapters || [];
    const examChapIds = new Set(
      (examQuestions || []).map(function (q) { return q && q.chapterId; }).filter(Boolean)
    );
    const chosenChapIds = (state.autoGen.chapters && state.autoGen.chapters.length)
      ? new Set(state.autoGen.chapters)
      : examChapIds;
    const sameChapPool = [];
    const otherChapPool = [];

    const existingUids = new Set((examQuestions || []).map(function (q) { return q && q.uid; }).filter(Boolean));
    const normStem = function (q) {
      const t = (q && (q.q || q.statement)) || '';
      return utils && utils.normalizeSearchText ? utils.normalizeSearchText(t) : String(t).trim().toLowerCase();
    };
    const existingStems = new Set((examQuestions || []).map(normStem).filter(Boolean));

    chapters.forEach(function (ch) {
      const inTargetChap = chosenChapIds.size === 0 || chosenChapIds.has(ch.id) || examChapIds.has(ch.id);
      (ch.lessons || []).forEach(function (les) {
        const qb = les.question_bank || {};
        ['mcq', 'tf', 'essay'].forEach(function (qt) {
          (qb[qt] || []).forEach(function (rawQ, qIdx) {
            const uid = les.id + '-' + qt + '-' + qIdx;
            if (existingUids.has(uid)) return;
            const stem = normStem(rawQ);
            if (stem && existingStems.has(stem)) return;
            const qObj = cloneQuestionForExam(Object.assign({}, rawQ, {
              uid: uid,
              gradeId: state.bookId,
              type: qt,
              typeLabel: qt === 'mcq' ? 'اختيار من متعدد' : (qt === 'tf' ? 'صواب وخطأ' : 'مسألة مقالية'),
              chapterId: ch.id,
              chapterNumber: ch.number,
              chapterTitle: ch.title,
              lessonId: les.id,
              lessonNumber: les.number,
              lessonTitle: les.title
            }));
            if (inTargetChap) sameChapPool.push(qObj);
            else otherChapPool.push(qObj);
          });
        });
      });
    });
    return { sameChapPool: sameChapPool, otherChapPool: otherChapPool };
  }

  function applyRevisionBuilder() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    if (!state.questions.length) return;
    const dNum = function (v) { return isSec ? utils.toWesternDigits(String(v)) : utils.toEasternDigits(String(v)); };
    const totalM = Math.max(2, Math.min(100, Math.round(utils.toWesternNumber(state.revisionBuilder.totalCount, state.questions.length))));
    const want60 = Math.round(totalM * 0.60);
    const want40 = Math.max(0, totalM - want60);

    const pools = collectCurriculumPoolForRevision(state.questions);
    const freshPool = shuffleArrayCopy(pools.sameChapPool).concat(shuffleArrayCopy(pools.otherChapPool));
    const chosen60 = [];
    for (let i = 0; i < want60 && i < freshPool.length; i++) {
      const f = freshPool[i];
      f.uid = 'rev60-' + Date.now() + '-' + i;
      chosen60.push(f);
    }

    // إن لم يكفِ المخزون الكلي، نولّد تنويعات من بقية الأسئلة لسد الـ 60%
    let fallbackCursor = 0;
    while (chosen60.length < want60 && state.questions.length) {
      const base = cloneQuestionForExam(state.questions[fallbackCursor % state.questions.length]);
      fallbackCursor++;
      const res = regenerateQuestionNumbersAndOptions(base, isSec);
      const qVar = res.q || base;
      qVar.uid = 'rev60v-' + Date.now() + '-' + chosen60.length;
      chosen60.push(qVar);
    }

    // الـ 40%: نفس أسئلة الاختبار مع تغيير أماكن الخيارات أو تغيير الأرقام
    const transformRank = function (q) {
      const probe = regenerateQuestionNumbersAndOptions(cloneQuestionForExam(q), isSec);
      if (probe.mode === 'numbers') return 0;
      if (q.type === 'mcq' || q.type === 'matching' || probe.mode === 'shuffled') return 1;
      return 2;
    };
    const prioritizedExam = shuffleArrayCopy(state.questions).sort(function (a, b) {
      return transformRank(a) - transformRank(b);
    });

    const chosen40 = [];
    let modifiedNumsOrChoices = 0;
    for (let k = 0; k < want40; k++) {
      const orig = prioritizedExam[k % prioritizedExam.length];
      const cp = cloneQuestionForExam(orig);
      cp.uid = 'rev40-' + Date.now() + '-' + k;
      if (cp.type === 'matching') {
        const shuffledM = shuffleLeftItemsAndMatches(cp.leftItems || [], cp.matches || []);
        cp.leftItems = shuffledM.leftItems;
        cp.matches = shuffledM.matches;
        modifiedNumsOrChoices++;
      } else {
        const res = regenerateQuestionNumbersAndOptions(cp, isSec);
        if (res.mode === 'numbers' || res.mode === 'shuffled') modifiedNumsOrChoices++;
        if (res.q && res.q.type === 'mcq' && res.mode === 'numbers') {
          // تغيير إضافي لأماكن الخيارات عند الرغبة
          const tagged = (res.q.options || []).map(function (t, idxO) { return { t: t, c: idxO === res.q.correct }; });
          const sh = shuffleArrayCopy(tagged);
          res.q.options = sh.map(function (x) { return x.t; });
          res.q.correct = sh.findIndex(function (x) { return x.c; });
        }
        chosen40.push(res.q || cp);
        continue;
      }
      chosen40.push(cp);
    }

    // حفظ نسخة أصلية من الاختبار في الأرشيف تلقائياً قبل استبداله بالمراجعة
    if (state.revisionBuilder.archiveFirst && state.questions.length) {
      const now = new Date();
      const hdr = Object.assign({}, state.header);
      delete hdr.customLogoDataUrl;
      const list = readArchive();
      list.unshift({
        id: 'ar_' + now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
        title: (state.header.examTitle || 'اختبار') + ' (نسخة قبل المراجعة)',
        savedAt: now.toISOString(),
        bookId: state.bookId,
        examType: state.examType,
        header: hdr,
        options: JSON.parse(JSON.stringify(state.options)),
        autoGen: JSON.parse(JSON.stringify(state.autoGen)),
        questions: JSON.parse(JSON.stringify(state.questions))
      });
      writeArchive(list);
    }

    const typeRank = { mcq: 0, tf: 1, matching: 2, essay: 3 };
    const combined = chosen60.concat(chosen40);
    if (state.options.groupByType !== false) {
      combined.sort(function (a, b) {
        return (typeRank[a.type] !== undefined ? typeRank[a.type] : 3) - (typeRank[b.type] !== undefined ? typeRank[b.type] : 3);
      });
    }

    const curTitle = (state.header.examTitle || 'اختبار الرياضيات').trim();
    if (curTitle.indexOf('مراجعة') !== 0) {
      state.header.examTitle = 'مراجعة ' + curTitle;
    }

    state.questions = combined;
    state.selectedIndices = {};
    state.editingIndex = -1;
    state.revisionBuilder.open = false;
    saveDraft(true);
    render();
    if (utils) {
      utils.showToast(
        '📝 تم تكوين ورقة المراجعة (' + dNum(combined.length) + ' سؤالاً): ' +
        dNum(chosen60.length) + ' جديدة من المنهج (60%) + ' +
        dNum(chosen40.length) + ' من أسئلة الاختبار بتغيير الأرقام/الخيارات (40%، مع حفظ الاختبار الأصلي بالأرشيف)!',
        'success',
        isSec
      );
    }
  }

  function renderRevisionBuilderPanel(utils, isSec) {
    const rb = state.revisionBuilder;
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const totalM = Math.max(2, Number(rb.totalCount) || state.questions.length || 10);
    const cnt60 = Math.round(totalM * 0.60);
    const cnt40 = Math.max(0, totalM - cnt60);
    const pools = collectCurriculumPoolForRevision(state.questions);
    const availBank = pools.sameChapPool.length + pools.otherChapPool.length;

    return '<div class="eb-card eb-subset-card" style="border-color:#0284c7;">' +
      '<div class="eb-card-header">' +
      '<h3>📝 تكوين مراجعة للاختبار (من المنهج 60% + نفس أسئلة الاختبار 40% بعد التعديل)</h3>' +
      '<button type="button" class="nav-btn" onclick="window.ExamBuilder.closeRevisionBuilder()">✖️ إغلاق</button>' +
      '</div>' +
      '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px; align-items:end;">' +
      '<div class="eb-field" style="margin:0;">' +
      '<label>عدد أسئلة المراجعة المطلوب:</label>' +
      '<input id="eb-rev-count" type="number" min="2" max="100" value="' + totalM + '" onchange="window.ExamBuilder.setRevisionCount(this.value)">' +
      '</div>' +
      '<div class="eb-sum-pill" style="padding:10px 12px; justify-content:center;">🆕 أسئلة جديدة من المنهج (60%): <strong>' + dNum(cnt60) + '</strong></div>' +
      '<div class="eb-sum-pill" style="padding:10px 12px; justify-content:center;">🔄 من الاختبار بتغيير الأرقام/الخيارات (40%): <strong>' + dNum(cnt40) + '</strong></div>' +
      '</div>' +
      '<div style="font-size:0.84rem; color:#475569; margin-bottom:10px;">' +
      'أسئلة الاختبار الحالي: <strong>' + dNum(state.questions.length) + '</strong> • أسئلة جديدة متاحة في نفس الفصول/الكتاب: <strong>' + dNum(availBank) + '</strong>' +
      '</div>' +
      '<div class="eb-subset-footer">' +
      '<label class="qb-checkbox-toggle">' +
      '<input type="checkbox" ' + (rb.archiveFirst ? 'checked' : '') + ' onchange="window.ExamBuilder.toggleRevisionArchiveFirst(this.checked)">' +
      '<span>حفظ الاختبار الأصلي في الأرشيف قبل التكوين</span>' +
      '</label>' +
      '<button type="button" class="nav-btn primary" onclick="window.ExamBuilder.applyRevisionBuilder()">' +
      '✅ إنشاء ورقة المراجعة الآن (' + dNum(totalM) + ' سؤالاً)' +
      '</button>' +
      '</div>' +
      '</div>';
  }

  function renderArchivePanel(utils, isSec) {
    const list = readArchive();
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const rows = list.length ? list.map(function (e) {
      let dateStr = '';
      try {
        dateStr = new Date(e.savedAt).toLocaleString('ar-SA-u-nu-' + (isSec ? 'latn' : 'arab'), { dateStyle: 'medium', timeStyle: 'short' });
      } catch (err) { dateStr = String(e.savedAt || ''); }
      const preset = BOOK_PRESETS[e.bookId];
      const total = global.ExamExporter
        ? global.ExamExporter.computeTotalMarks(e.questions || [], e.options || {})
        : (e.questions || []).reduce(function (s, q) { return s + utils.toWesternNumber(q.marks !== undefined ? q.marks : 1, 1); }, 0);
      return '<div class="eb-archive-item">' +
        '<div class="eb-archive-info">' +
        '<strong>' + utils.escapeHtml(e.title || 'اختبار') + '</strong>' +
        '<span>' + utils.escapeHtml((preset ? preset.label : '') + ' • ' + (e.examType === 'final' ? 'نهائي' : 'فترة') + ' • ' + dNum((e.questions || []).length) + ' سؤال • ' + dNum(total) + ' درجة') + '</span>' +
        '<span class="eb-archive-date">🕒 ' + utils.escapeHtml(dateStr) + '</span>' +
        '</div>' +
        '<div class="eb-archive-actions">' +
        '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.restoreArchivedExam(\'' + e.id + '\')">📂 فتح</button>' +
        '<button type="button" class="qb-act-btn" style="color:#dc2626;" onclick="window.ExamBuilder.deleteArchivedExam(\'' + e.id + '\')">🗑️ حذف</button>' +
        '</div></div>';
    }).join('') : '<div style="text-align:center; padding:18px; color:var(--text-muted);">لا توجد اختبارات مؤرشفة بعد. اضغط «🗂️ أرشفة الاختبار» لحفظ الاختبار الحالي.</div>';
    const cloudConnected = !!cloudSyncMeta.cloudOk;
    const canSync = !!getCloudOwnerKey();
    return '<div class="eb-card eb-archive-card">' +
      '<div class="eb-card-header"><h3>🗂️ أرشيف الاختبارات (' + dNum(list.length) + ')' + (cloudConnected ? ' <span style="font-size:0.75rem;color:#059669;font-weight:700;">☁️ متزامن سحابياً</span>' : '') + '</h3>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      (canSync ? '<button type="button" class="nav-btn" onclick="window.ExamBuilder.syncFromCloud(true)">🔄 تحديث السحابة</button>' : '') +
      '<button type="button" class="nav-btn" onclick="window.ExamBuilder.toggleArchivePanel()">🔼 إخفاء الأرشيف</button></div></div>' +
      '<div class="eb-archive-list">' + rows + '</div></div>';
  }

  function getExamPayload() {
    return {
      bookId: state.bookId,
      isSecondary: isSecondaryBook(),
      examType: state.examType,
      header: state.header,
      options: state.options,
      questions: state.questions
    };
  }

  function scheduleLivePreviewRefine() {
    if (typeof document === 'undefined' || !global.ExamExporter || typeof global.ExamExporter.refineLivePreviewFit !== 'function') return;
    const runPass = function () {
      const box = document.getElementById('eb-live-preview-box');
      if (!box) return;
      global.ExamExporter.refineLivePreviewFit(box, getExamPayload());
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runPass);
    else setTimeout(runPass, 30);
    setTimeout(function () {
      const box = document.getElementById('eb-live-preview-box');
      if (!box) return;
      const imgs = box.querySelectorAll('img');
      let pending = 0;
      for (let i = 0; i < imgs.length; i++) {
        if (!imgs[i].complete) {
          pending++;
          imgs[i].addEventListener('load', function () { if (--pending <= 0) runPass(); }, { once: true });
          imgs[i].addEventListener('error', function () { if (--pending <= 0) runPass(); }, { once: true });
        }
      }
      if (pending === 0) runPass();
    }, 60);
  }

  function renderPreviewOnly() {
    const el = document.getElementById('eb-live-preview-box');
    if (el && global.ExamExporter) {
      el.innerHTML = global.ExamExporter.buildExamPreviewHTML(getExamPayload(), { forPrint: false });
      scheduleLivePreviewRefine();
    }
  }

  function copyFullExamToWord() {
    if (!state.questions.length) {
      getUtils().showToast('يرجى إضافة أسئلة أولاً قبل النسخ إلى Word.', 'warning', isSecondaryBook());
      return;
    }
    const sections = global.ExamExporter
      ? global.ExamExporter.groupQuestions(state.questions, state.options.groupByType, state.options)
      : [{ title: 'أسئلة الاختبار', type: 'mixed', items: state.questions }];
    const ordered = [];
    sections.forEach(function (s) {
      s.items.forEach(function (it) { ordered.push(it); });
    });
    getUtils().copyQuestionsToWord(ordered, {
      includeAnswers: state.options.includeAnswerKey,
      numbered: true,
      asTable: true,
      header: state.header,
      sections: sections,
      totalMarks: getTotalMarks(),
      essayChooseOne: !!state.options.essayChooseOne,
      essayRequiredCount: state.options.essayRequiredCount || 'all',
      isSecondary: isSecondaryBook(),
      mathFont: state.options.mathFont || 'auto',
      mathFontSize: Number(state.options.mathFontSize) || 15,
      mathFontStyle: state.options.mathFontStyle || 'bold',
      mathFontScope: state.options.mathFontScope || 'all',
      mathFontColor: state.options.mathFontColor || '#000000',
      questionGap: state.options.questionGap || 'normal'
    });
  }

  function copyOneToWord(idx) {
    const q = state.questions[idx];
    if (!q) return;
    getUtils().copyQuestionsToWord([q], {
      includeAnswers: false,
      numbered: false,
      asTable: true,
      isSecondary: isSecondaryBook(inferQuestionBookId(q)),
      mathFont: state.options.mathFont || 'auto',
      mathFontSize: Number(state.options.mathFontSize) || 15,
      mathFontStyle: state.options.mathFontStyle || 'bold',
      mathFontScope: state.options.mathFontScope || 'all',
      mathFontColor: state.options.mathFontColor || '#000000',
      questionGap: state.options.questionGap || 'normal'
    });
  }

  function exportDocx() {
    if (global.ExamExporter) global.ExamExporter.exportDocx(getExamPayload());
  }

  function exportPdf() {
    if (global.ExamExporter) global.ExamExporter.exportPdf(getExamPayload());
  }

  function getActivePlatformSubject() {
    if (global.Platform && typeof global.Platform.getState === 'function') {
      const st = global.Platform.getState();
      if (st && st.activeSubject) return st.activeSubject;
    }
    return '';
  }

  function render(container) {
    if (container) state.container = container;
    if (!state.container) return;

    const utils = getUtils();
    const activeSubject = getActivePlatformSubject();
    const reg = global.SubjectsRegistry;
    const switchModel = (reg && typeof reg.getSubjectBookSwitchModel === 'function')
      ? reg.getSubjectBookSwitchModel(activeSubject, state.showAllBooks)
      : { activeSubject: activeSubject, showEmpty: false, bookIds: Object.keys(BOOK_PRESETS), sub: null };

    if (switchModel.showEmpty && switchModel.sub) {
      const subObj = switchModel.sub;
      const isSciBranch = subObj.parentId === 'science';
      state.container.innerHTML = `
        <div class="eb-wrapper" dir="rtl">
          <div class="eb-hero-banner">
            <div>
              <h2>${subObj.icon} منشئ اختبارات مادة ${utils.escapeHtml(subObj.name)}</h2>
              <p>${utils.escapeHtml(subObj.tagline || 'هذا القسم منظّم ومهيأ لاستقبال اختبارات المادة فور إدراج منهجها.')}</p>
            </div>
          </div>
          <div class="eb-tier-banner preview" style="margin:18px 0;">
            <div class="eb-tier-icon">${subObj.icon}</div>
            <div class="eb-tier-content">
              <div class="eb-tier-title">لم يتم إدراج منهج لاختبارات «${utils.escapeHtml(subObj.name)}» بعد</div>
              <div class="eb-tier-desc">نعرض الكتب المتعلقة باختيارك الأساسي فقط لمنع التكدس. يمكنك إضافة درس جديد للمادة أو استعراض جميع الكتب المتاحة.</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${isSciBranch && global.CHEMISTRY_GRADE1S_BOOK_DATA ? `<button type="button" class="nav-btn primary" onclick="window.Platform && window.Platform.selectSubject('chemistry')">🧪 فتح كيمياء 1</button>` : ''}
              <button type="button" class="eb-tier-btn" onclick="window.ExamBuilder.toggleShowAllBooks(true)">👁️ عرض كل الكتب المتاحة</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (switchModel.bookIds && switchModel.bookIds.length && !switchModel.bookIds.includes(state.bookId)) {
      saveDraft();
      loadDraft(switchModel.bookIds[0]);
    }

    const isSec = isSecondaryBook();
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const chapters = getBookData().chapters || [];
    const totalMarks = getTotalMarks();
    const mcqCount = state.questions.filter(function (q) { return q.type === 'mcq'; }).length;
    const tfCount = state.questions.filter(function (q) { return q.type === 'tf'; }).length;
    const matchCount = state.questions.filter(function (q) { return q.type === 'matching'; }).length;
    const essayCount = state.questions.filter(function (q) { return q.type !== 'mcq' && q.type !== 'tf' && q.type !== 'matching'; }).length;

    const preset = getPreset(state.bookId);

    const pagePlan = (global.ExamExporter && typeof global.ExamExporter.computePagePlan === 'function')
      ? global.ExamExporter.computePagePlan(getExamPayload())
      : { examPages: 1, totalPages: 1 };

    const previewHtml = (state.showPreview && global.ExamExporter)
      ? global.ExamExporter.buildExamPreviewHTML(getExamPayload(), { forPrint: false })
      : '';

    const html = `
      <div class="eb-wrapper" dir="rtl">
        <!-- ترويسة منشئ الاختبارات واختيار النمط -->
        <div class="eb-hero-banner">
          <div>
            <div class="qb-grade-switcher" role="group" aria-label="اختيار الصف الدراسي للاختبار">
              ${(switchModel.bookIds || []).map(function (bid) {
                const cfg = BOOK_PRESETS[bid];
                if (!cfg) return '';
                const btnPrefix = (bid === 'g6_nafis' || bid === 'sci_g1m' || bid === 'chem_g1s' || bid === 'arb_g1m' || bid === 'eng_g1m' || bid === 'soc_g1m') ? '' : '📘 ';
                return '<button type="button" class="qb-grade-btn ' + (state.bookId === bid ? 'active' : '') +
                  '" onclick="window.ExamBuilder.setBook(\'' + bid + '\')">' + btnPrefix + utils.escapeHtml(cfg.label) + '</button>';
              }).join('')}
              <button type="button" class="qb-grade-btn qb-scope-toggle-btn ${state.showAllBooks ? 'active' : ''}" onclick="window.ExamBuilder.toggleShowAllBooks()" title="تبديل عرض الكتب حسب المادة المختارة فقط أو جميع المواد">
                ${state.showAllBooks ? '🎯 حسب المادة المختارة' : '👁️ عرض كل المواد'}
              </button>
            </div>
            <h2>${utils.escapeHtml(preset.heroTitle)}</h2>
            <p>تحرير كامل للأسئلة والصور المرفقة والترويسة والدرجات والترتيب مع التصدير الفوري بصيغتي Word (.docx) و PDF ${isSec ? 'بنظام RTL والأرقام الإنجليزية المعتمدة للمرحلة الثانوية ومعادلات LTR' : 'بنظام RTL والأرقام العربية المشرقية'}</p>
          </div>
          <div class="eb-mode-cards">
            <button type="button" class="eb-mode-btn ${state.examType === 'period' ? 'active' : ''}" onclick="window.ExamBuilder.setExamType('period')">
              <span class="eb-mode-title">📋 اختبار فترة</span>
              <span class="eb-mode-sub">${dNum('45')} دقيقة • ${dNum('20')} درجة افتراضياً</span>
            </button>
            <button type="button" class="eb-mode-btn ${state.examType === 'final' ? 'active' : ''}" onclick="window.ExamBuilder.setExamType('final')">
              <span class="eb-mode-title">🎓 اختبار نهائي</span>
              <span class="eb-mode-sub">ساعتان • ${dNum('40')} درجة شاملة</span>
            </button>
          </div>
        </div>

        <!-- شريط حالة العضوية وترخيص الاختبارات -->
        ${isUserApproved() ? `
          <div class="eb-tier-banner approved">
            <div class="eb-tier-icon">🌟</div>
            <div class="eb-tier-content">
              <div class="eb-tier-title">ترخيص العضوية المعتمدة (كامل الصلاحيات) ✓</div>
              <div class="eb-tier-desc">متاح لك توليد عدد غير محدود من الأسئلة من كافة الفصول والمراحل وتصدير Word ونماذج الإجابة كاملة دون أي قيود.</div>
            </div>
            <span class="eb-tier-badge approved">توليد غير محدود ∞</span>
          </div>
        ` : `
          <div class="eb-tier-banner preview">
            <div class="eb-tier-icon">🔒</div>
            <div class="eb-tier-content">
              <div class="eb-tier-title">نسخة المعاينة المجانية (محدد بـ ${dNum(5)} أسئلة كحد أقصى لكل نوع)</div>
              <div class="eb-tier-desc">يُسمح بتوليد وإضافة حتى ${dNum(5)} أسئلة فقط من كل نوع (اختيار، صواب وخطأ، مقالي). لرفع كافة القيود والتوليد الشامل، يُرجى طلب الاعتماد من المدير العام.</div>
            </div>
            <button type="button" class="eb-tier-btn" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()">
              طلب الاعتماد الكامل ↗
            </button>
          </div>
        `}

        <!-- المولد الذكي المتوازن للاختبار -->
        <div class="eb-card">
          <div class="eb-card-header">
            <h3>${utils.escapeHtml(preset.autogenTitle)}</h3>
            <span class="eb-hint">يوزع الأسئلة بعدالة بين الفصول والدروس المختارة دون تكرار</span>
          </div>
          <div class="eb-autogen-grid">
            <div class="eb-autogen-chapters">
              <div class="eb-sublabel">اختر الفصول المشمولة في الاختبار:</div>
              <div class="eb-chapter-checks">
                ${chapters.map(function (ch) {
                  const checked = (state.autoGen.chapters || []).indexOf(ch.id) !== -1;
                  return (
                    '<label class="eb-chap-chip ' + (checked ? 'checked' : '') + '">' +
                    '<input type="checkbox" ' + (checked ? 'checked' : '') +
                    ' onchange="window.ExamBuilder.toggleAutoChapter(\'' + utils.escapeHtml(ch.id) + '\', this.checked)">' +
                    '<span>' + utils.escapeHtml(dNum(ch.number + ': ' + ch.title)) + '</span>' +
                    '</label>'
                  );
                }).join('')}
              </div>
            </div>

            <div class="eb-autogen-counts">
              <div class="eb-count-box">
                <label>اختيار من متعدد (${dNum(1)} درجة):</label>
                <input type="text" value="${dNum(state.autoGen.mcqCount)}"
                  onchange="window.ExamBuilder.setAutoCount('mcqCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                ${!isUserApproved() ? '<span class="eb-cap-hint">🔒 حد المعاينة: ' + dNum(5) + ' أسئلة</span>' : '<span class="eb-unlimited-hint">🌟 غير محدود</span>'}
              </div>
              <div class="eb-count-box">
                <label>صواب وخطأ (${dNum(1)} درجة):</label>
                <input type="text" value="${dNum(state.autoGen.tfCount)}"
                  onchange="window.ExamBuilder.setAutoCount('tfCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                ${!isUserApproved() ? '<span class="eb-cap-hint">🔒 حد المعاينة: ' + dNum(5) + ' أسئلة</span>' : '<span class="eb-unlimited-hint">🌟 غير محدود</span>'}
              </div>
              <div class="eb-count-box">
                <label>مسائل مقالية (عدد الأسئلة):</label>
                <input type="text" value="${dNum(state.autoGen.essayCount)}"
                  onchange="window.ExamBuilder.setAutoCount('essayCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                ${!isUserApproved() ? '<span class="eb-cap-hint">🔒 حد المعاينة: ' + dNum(5) + ' أسئلة</span>' : '<span class="eb-unlimited-hint">🌟 غير محدود</span>'}
              </div>
              <div class="eb-count-box">
                <label>درجة كل سؤال مقالي:</label>
                <div style="display:flex; gap:6px; align-items:center;">
                  <input type="number" min="0.5" max="20" step="0.5" style="flex:1;" value="${Number(state.autoGen.essayMarksPerQ) || 2}"
                    onchange="window.ExamBuilder.setAutoCount('essayMarksPerQ', this.value)">
                  <button type="button" class="qb-act-btn" title="تطبيق هذه الدرجة على الأسئلة المقالية الموجودة حالياً" onclick="window.ExamBuilder.applyEssayMarksToExisting()">تطبيق</button>
                </div>
                <span class="eb-unlimited-hint">تُحسب: عدد الأسئلة × درجة السؤال</span>
              </div>
              <div class="eb-count-box">
                <label>سؤال مزاوجة (عدد الأسئلة):</label>
                <input type="text" value="${dNum(state.autoGen.matchingCount || 0)}"
                  onchange="window.ExamBuilder.setAutoCount('matchingCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                <span class="eb-unlimited-hint">🔗 العمود الثاني يزيد بفقرة تلقائياً</span>
              </div>
              <div class="eb-count-box">
                <label>عدد فقرات المزاوجة (${isSec ? '(A)' : '(أ)'}):</label>
                <input type="number" min="2" max="15" value="${Number(state.autoGen.matchingRows) || 4}"
                  onchange="window.ExamBuilder.setAutoCount('matchingRows', this.value)">
                <span class="eb-unlimited-hint">العمود ${isSec ? '(B)' : '(ب)'}: ${dNum((Number(state.autoGen.matchingRows) || 4) + 1)} فقرة (${isSec ? 'A, B, C...' : 'أ، ب، ج...'})</span>
              </div>
              <button type="button" class="nav-btn primary eb-gen-btn" onclick="window.ExamBuilder.generateBalancedExam()">
                ⚡ توليد الاختبار تلقائياً
              </button>
            </div>
          </div>
        </div>

        <!-- تحرير الترويسة الرسمية وخيارات الورقة -->
        <div class="eb-card">
          <div class="eb-card-header" style="flex-wrap:wrap; gap:10px;">
            <h3>🏛️ إعدادات الترويسة الرسمية وبيانات ورقة الاختبار</h3>
            <label class="qb-checkbox-toggle" style="margin:0; padding:6px 12px; border-radius:8px; border:1px solid ${state.header.includeHeader === false ? '#ef4444' : '#cbd5e1'}; background:${state.header.includeHeader === false ? '#fef2f2' : '#f8fafc'}; font-weight:700; color:${state.header.includeHeader === false ? '#b91c1c' : '#0f172a'};">
              <input type="checkbox" ${state.header.includeHeader === false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeHeader', !this.checked)">
              <span>🚫 عدم وجود ترويسة (إخفاء الترويسة أعلى الاختبار)</span>
            </label>
            <span class="eb-hint">${isSec ? 'جميع الأرقام تحوّل تلقائياً إلى الأرقام الإنجليزية المعتمدة (0-9)' : 'جميع الأرقام تحوّل تلقائياً إلى الأرقام العربية المشرقية (٠-٩)'}</span>
          </div>
          ${state.header.includeHeader === false ? '<div style="margin:0 0 12px; padding:10px 14px; border-radius:8px; background:#fef2f2; border:1px solid #fecaca; color:#991b1b; font-size:0.9rem; font-weight:600;">✓ تم تفعيل وضع «بدون ترويسة»: لن تظهر الترويسة الرسمية أو الكليشة المخصصة في المعاينة أو الطباعة أو ملف Word.</div>' : ''}
          <div class="eb-header-form" style="${state.header.includeHeader === false ? 'display:none;' : ''}">
            <div class="eb-field">
              <label>الدولة / الوزارة:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.ministry))}" onchange="window.ExamBuilder.updateHeaderField('ministry', this.value)">
            </div>
            <div class="eb-field">
              <label>إدارة التعليم:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.district))}" onchange="window.ExamBuilder.updateHeaderField('district', this.value)">
            </div>
            <div class="eb-field">
              <label>الشركة / المؤسسة التعليمية:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.schoolCompany || ''))}" onchange="window.ExamBuilder.updateHeaderField('schoolCompany', this.value)">
            </div>
            <div class="eb-field">
              <label>اسم المدرسة:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.school))}" onchange="window.ExamBuilder.updateHeaderField('school', this.value)">
            </div>
            <div class="eb-field">
              <label>المرحلة الدراسية:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.stage || ''))}" onchange="window.ExamBuilder.updateHeaderField('stage', this.value)">
            </div>
            <div class="eb-field">
              <label>عنوان الاختبار:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.examTitle))}" onchange="window.ExamBuilder.updateHeaderField('examTitle', this.value)">
            </div>
            <div class="eb-field">
              <label>المادة الدراسية:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.subject || 'الرياضيات'))}" onchange="window.ExamBuilder.updateHeaderField('subject', this.value)">
            </div>
            <div class="eb-field">
              <label>العام الدراسي:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.year))}" onchange="window.ExamBuilder.updateHeaderField('year', this.value)">
            </div>
            <div class="eb-field">
              <label>الصف الدراسي:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.grade))}" onchange="window.ExamBuilder.updateHeaderField('grade', this.value)">
            </div>
            <div class="eb-field">
              <label>الفصل الدراسي:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.term))}" onchange="window.ExamBuilder.updateHeaderField('term', this.value)">
            </div>
            <div class="eb-field">
              <label>زمن الاختبار:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.duration))}" onchange="window.ExamBuilder.updateHeaderField('duration', this.value)">
            </div>
            <div class="eb-field">
              <label>تاريخ الاختبار (اختياري):</label>
              <input type="text" placeholder="${isSec ? '1448/05/12 هـ أو اتركه فارغاً' : '١٤٤٨/٠٥/١٢ هـ أو اتركه فارغاً'}" value="${utils.escapeHtml(dNum(state.header.examDate || ''))}" onchange="window.ExamBuilder.updateHeaderField('examDate', this.value)">
            </div>
            <div class="eb-field">
              <label>اسم المعلم:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.teacher))}" onchange="window.ExamBuilder.updateHeaderField('teacher', this.value)">
            </div>
            <div class="eb-field">
              <label>اسم مدير المدرسة:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.principal || ''))}" onchange="window.ExamBuilder.updateHeaderField('principal', this.value)">
            </div>
            <div class="eb-field eb-col-span-2">
              <label>تعليمات الاختبار للطلاب:</label>
              <input type="text" value="${utils.escapeHtml(dNum(state.header.instructions))}" onchange="window.ExamBuilder.updateHeaderField('instructions', this.value)">
            </div>
            <div class="eb-field eb-col-span-2">
              <label>ترويسة ونظام الأسئلة المقالية (اختيار أو إلزام جميع الأسئلة):</label>
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <select id="eb-essay-req-select" style="min-width:210px;" onchange="window.ExamBuilder.updateOptionField('essayRequiredCount', this.value)">
                  <option value="all" ${(state.options.essayRequiredCount || (state.options.essayChooseOne ? '1' : 'all')) === 'all' ? 'selected' : ''}>الإجابة على جميع الأسئلة المقالية (بدون اختيار)</option>
                  <option value="1" ${String(state.options.essayRequiredCount || (state.options.essayChooseOne ? '1' : 'all')) === '1' ? 'selected' : ''}>اختر سؤالاً واحداً فقط (حل أحد السؤالين / الأسئلة)</option>
                  <option value="2" ${String(state.options.essayRequiredCount) === '2' ? 'selected' : ''}>اختر سؤالين فقط من المقالي</option>
                  <option value="3" ${String(state.options.essayRequiredCount) === '3' ? 'selected' : ''}>اختر ${dNum(3)} أسئلة فقط من المقالي</option>
                  <option value="4" ${String(state.options.essayRequiredCount) === '4' ? 'selected' : ''}>اختر ${dNum(4)} أسئلة فقط من المقالي</option>
                  <option value="5" ${String(state.options.essayRequiredCount) === '5' ? 'selected' : ''}>اختر ${dNum(5)} أسئلة فقط من المقالي</option>
                </select>
                <input type="text" style="flex:1; min-width:200px;" placeholder="ترويسة مخصصة للمقالي (اختياري)..." value="${utils.escapeHtml(dNum(state.options.essaySectionTitle || ''))}" onchange="window.ExamBuilder.updateOptionField('essaySectionTitle', this.value)">
              </div>
            </div>
          </div>

          <div class="eb-logo-picker" style="${state.header.includeHeader === false ? 'display:none;' : ''}">
            <img class="eb-logo-preview" src="${utils.escapeHtml(state.header.customLogoDataUrl || 'assets/img/my_logo.png')}" alt="شعار المدرسة المعتمد">
            <div class="eb-logo-picker-info">
              <strong>شعار المدرسة أو الترويسة الكاملة في ملف الوورد:</strong>
              <span>${state.header.customFullHeaderDataUrl ? 'تم تفعيل ترويسة كاملة مخصصة (صورة مدرستك تحل محل الترويسة الثلاثية)' : (state.header.customLogoDataUrl ? 'شعار مخصص مرفوع من المستخدم (محفوظ تلقائياً)' : 'كل حقول الترويسة أعلاه قابلة للتغيير والحذف والتحرير المباشر داخل Word')}</span>
              <div class="eb-logo-picker-actions">
                <label class="qb-act-btn" style="cursor:pointer;">
                  🖼️ رفع / تغيير شعار المدرسة
                  <input type="file" accept="image/*" style="display:none;" onchange="window.ExamBuilder.uploadSchoolLogo(this)">
                </label>
                ${state.header.customLogoDataUrl ? '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.resetSchoolLogo()">🔄 استعادة الشعار الافتراضي</button>' : ''}
                <label class="qb-act-btn" style="cursor:pointer; border-color:#0d9488; color:#0f766e;">
                  🏛️ رفع ترويسة كاملة مخصصة (كليشة)
                  <input type="file" accept="image/*" style="display:none;" onchange="window.ExamBuilder.uploadFullHeaderImage(this)">
                </label>
                ${state.header.customFullHeaderDataUrl ? '<button type="button" class="qb-act-btn" style="color:#dc2626;" onclick="window.ExamBuilder.resetFullHeaderImage()">✖️ العودة للترويسة الثلاثية النصية</button>' : ''}
              </div>
              ${state.header.customFullHeaderDataUrl ? '<div style="margin-top:8px;"><img src="' + utils.escapeHtml(state.header.customFullHeaderDataUrl) + '" alt="معاينة الترويسة المخصصة" style="max-width:100%; max-height:74px; border-radius:6px; border:1px solid #cbd5e1;"></div>' : ''}
            </div>
          </div>

          <div class="eb-math-font-box">
            <div class="eb-math-font-hdr">
              <strong>📐🎨 إعدادات الخطوط ورموز الرياضيات والعلوم في الوورد والطباعة</strong>
              <span class="eb-math-font-sample" style="font-family:${(state.options.mathFont && state.options.mathFont !== 'auto') ? ("'" + utils.escapeHtml(state.options.mathFont) + "', 'Cairo', 'Traditional Arabic', serif") : "'Cambria Math', 'Cairo', 'Traditional Arabic', serif"}; color:${utils.escapeHtml(state.options.mathFontColor || '#000000')}; font-size:${Number(state.options.mathFontSize) || 15}px; font-weight:${(state.options.mathFontStyle === 'bold' || state.options.mathFontStyle === 'bold-italic') ? '700' : '400'}; font-style:${(state.options.mathFontStyle === 'italic' || state.options.mathFontStyle === 'bold-italic') ? 'italic' : 'normal'};">
                ${isSec ? 'x² + 3x = 10' : 'س² + ٣س = ١٠'}
              </span>
            </div>
            <div class="eb-math-font-grid">
              <div class="eb-field">
                <label>نوع خط الرياضيات:</label>
                <select onchange="window.ExamBuilder.updateFontOption('mathFont', this.value)">
                  ${MATH_FONT_PRESETS.map(function (f) {
                    return '<option value="' + utils.escapeHtml(f.id) + '" ' + ((state.options.mathFont || 'auto') === f.id ? 'selected' : '') + '>' + utils.escapeHtml(f.label) + '</option>';
                  }).join('')}
                </select>
              </div>
              <div class="eb-field">
                <label>حجم الخط (pt):</label>
                <input type="number" min="9" max="20" step="0.5" value="${Number(state.options.mathFontSize) || 15}"
                  onchange="window.ExamBuilder.updateFontOption('mathFontSize', this.value)">
              </div>
              <div class="eb-field">
                <label>حالة الخط:</label>
                <select onchange="window.ExamBuilder.updateFontOption('mathFontStyle', this.value)">
                  <option value="normal" ${state.options.mathFontStyle === 'normal' ? 'selected' : ''}>عادي (Normal)</option>
                  <option value="bold" ${state.options.mathFontStyle === 'bold' ? 'selected' : ''}>غامق (Bold)</option>
                  <option value="italic" ${state.options.mathFontStyle === 'italic' ? 'selected' : ''}>مائل (Italic)</option>
                  <option value="bold-italic" ${state.options.mathFontStyle === 'bold-italic' ? 'selected' : ''}>غامق ومائل (Bold Italic)</option>
                </select>
              </div>
              <div class="eb-field">
                <label>نطاق التطبيق:</label>
                <select onchange="window.ExamBuilder.updateFontOption('mathFontScope', this.value)">
                  <option value="all" ${(state.options.mathFontScope || 'all') === 'all' ? 'selected' : ''}>الأسئلة والرياضيات معاً</option>
                  <option value="math" ${state.options.mathFontScope === 'math' ? 'selected' : ''}>الرموز والمعادلات الرياضية فقط</option>
                </select>
              </div>
              <div class="eb-field">
                <label>لون الخط:</label>
                <input type="color" value="${utils.escapeHtml(state.options.mathFontColor || '#000000')}"
                  onchange="window.ExamBuilder.updateFontOption('mathFontColor', this.value)">
              </div>
              <div class="eb-field">
                <label>المسافة بين الأسئلة:</label>
                <select onchange="window.ExamBuilder.updateFontOption('questionGap', this.value)">
                  <option value="compact" ${state.options.questionGap === 'compact' ? 'selected' : ''}>متقاربة</option>
                  <option value="normal" ${(state.options.questionGap || 'normal') === 'normal' ? 'selected' : ''}>مناسبة (الافتراضي)</option>
                  <option value="wide" ${state.options.questionGap === 'wide' ? 'selected' : ''}>واسعة</option>
                  <option value="extra" ${state.options.questionGap === 'extra' ? 'selected' : ''}>واسعة جداً (٣٨ px — لتوزيع على صفحات أكثر)</option>
                </select>
              </div>
              <div class="eb-field">
                <label>عدد صفحات الاختبار (A4 / Word):</label>
                <select id="eb-target-pages-select" onchange="window.ExamBuilder.updateFontOption('targetPages', this.value)">
                  <option value="auto" ${(state.options.targetPages || 'auto') === 'auto' ? 'selected' : ''}>تلقائي حسب المحتوى</option>
                  <option value="2" ${String(state.options.targetPages) === '2' ? 'selected' : ''}>صفحتان (${dNum(2)})</option>
                  <option value="3" ${String(state.options.targetPages) === '3' ? 'selected' : ''}>${dNum(3)} صفحات</option>
                  <option value="4" ${String(state.options.targetPages) === '4' ? 'selected' : ''}>${dNum(4)} صفحات</option>
                  <option value="5" ${String(state.options.targetPages) === '5' ? 'selected' : ''}>${dNum(5)} صفحات</option>
                  <option value="6" ${String(state.options.targetPages) === '6' ? 'selected' : ''}>${dNum(6)} صفحات</option>
                  <option value="8" ${String(state.options.targetPages) === '8' ? 'selected' : ''}>${dNum(8)} صفحات</option>
                </select>
              </div>
              <div class="eb-field">
                <label>هامش الصفحة (توسيع / تضييق):</label>
                <div style="display:flex; gap:4px; align-items:center;">
                  <button type="button" class="qb-act-btn" title="تضييق الهامش (توسيع المحتوى)" onclick="window.ExamBuilder.updateFontOption('stepMargin', -1)">➖</button>
                  <select style="flex:1;" onchange="window.ExamBuilder.updateFontOption('pageMargin', this.value)">
                    <option value="narrow" ${state.options.pageMargin === 'narrow' ? 'selected' : ''}>ضيق (٥ مم — أوسع محتوى)</option>
                    <option value="normal" ${(state.options.pageMargin || 'normal') === 'normal' ? 'selected' : ''}>عادي (٨ مم — افتراضي)</option>
                    <option value="medium" ${state.options.pageMargin === 'medium' ? 'selected' : ''}>متوسط (١٢ مم)</option>
                    <option value="wide" ${state.options.pageMargin === 'wide' ? 'selected' : ''}>واسع (١٦ مم — أضيق محتوى)</option>
                  </select>
                  <button type="button" class="qb-act-btn" title="توسيع الهامش (تضييق المحتوى)" onclick="window.ExamBuilder.updateFontOption('stepMargin', 1)">➕</button>
                </div>
              </div>
              <div class="eb-field" style="justify-content:flex-end;">
                <label>&nbsp;</label>
                <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.updateFontOption('resetFont')">↩️ استعادة الافتراضي (15 • غامق • أسود)</button>
              </div>
            </div>
            ${matchCount > 0 ? (() => {
              const gCw = resolveMatchingCols(state.options.matchingColWidths);
              return `
                <div style="margin-top:10px; padding-top:10px; border-top:1px dashed #cbd5e1;">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
                    <strong style="font-size:0.86rem; color:#1e3a8a;">🔗 تحرير عرض أعمدة جدول المزاوجة (%) — ${isSec ? 'ثانوي: أحرف إنجليزية (A, B, C...)' : 'ابتدائي/متوسط: ترويسة (أ) الإجابة (ب)'}</strong>
                    <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.updateFontOption('resetMatchingCols')">↩️ افتراضي (5 / 40 / 10 / 5 / 40)</button>
                  </div>
                  <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:8px;">
                    <div class="eb-field" style="margin:0;"><label>عرض رقم ${isSec ? '(A)' : '(أ)'} %:</label><input type="number" min="3" max="18" value="${gCw.numA}" onchange="window.ExamBuilder.setMatchingColWidthValue('numA', this.value, 'global')"></div>
                    <div class="eb-field" style="margin:0;"><label>عرض العمود ${isSec ? '(A)' : '(أ)'} %:</label><input type="number" min="12" max="70" value="${gCw.colA}" onchange="window.ExamBuilder.setMatchingColWidthValue('colA', this.value, 'global')"></div>
                    <div class="eb-field" style="margin:0;"><label>عرض «الإجابة» %:</label><input type="number" min="5" max="25" value="${gCw.ans}" onchange="window.ExamBuilder.setMatchingColWidthValue('ans', this.value, 'global')"></div>
                    <div class="eb-field" style="margin:0;"><label>عرض حرف ${isSec ? '(B)' : '(ب)'} %:</label><input type="number" min="3" max="18" value="${gCw.letB}" onchange="window.ExamBuilder.setMatchingColWidthValue('letB', this.value, 'global')"></div>
                    <div class="eb-field" style="margin:0;"><label>عرض العمود ${isSec ? '(B)' : '(ب)'} %:</label><input type="number" min="12" max="70" value="${gCw.colB}" onchange="window.ExamBuilder.setMatchingColWidthValue('colB', this.value, 'global')"></div>
                  </div>
                </div>
              `;
            })() : ''}
          </div>

          <div class="eb-options-row">
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeRibbons !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeRibbons', this.checked)">
              <span>إظهار الأشرطة الزخرفية أعلى وأسفل الصفحة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeMoeLogo !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeMoeLogo', this.checked)">
              <span>إظهار شعار وزارة التعليم الأوسط</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeLogo !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeLogo', this.checked)">
              <span>تضمين شعار المدرسة في الترويسة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeStudentBox !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeStudentBox', this.checked)">
              <span>إظهار جدول بيانات الطالب والدرجة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeBorder !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeBorder', this.checked)">
              <span>إظهار إطار صفحة الاختبار</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeTeacher !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeTeacher', this.checked)">
              <span>إدراج اسم المعلم (معلم المادة) في الورقة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includePrincipal !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includePrincipal', this.checked)">
              <span>إدراج اسم مدير المدرسة في الورقة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.options.includeAnswerKey !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateOptionField('includeAnswerKey', this.checked)">
              <span>إرفاق نموذج الإجابة وتوزيع الدرجات في صفحة مستقلة</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.options.groupByType !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateOptionField('groupByType', this.checked)">
              <span>تجميع الأسئلة تلقائياً حسب النوع</span>
            </label>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.options.essayChooseOne ? 'checked' : ''} onchange="window.ExamBuilder.updateOptionField('essayChooseOne', this.checked)">
              <span>احتساب درجة سؤال مقالي واحد فقط في المجموع (عند «حل أحد السؤالين»)</span>
            </label>
          </div>
        </div>

        <!-- شريط التصدير والمجموع الثابت -->
        <div class="eb-export-bar">
          <div class="eb-summary-pills">
            <span class="eb-sum-pill">إجمالي الأسئلة: <strong>${dNum(state.questions.length)}</strong></span>
            <span class="eb-sum-pill">اختيارات: <strong>${dNum(mcqCount)}</strong> • صواب/خطأ: <strong>${dNum(tfCount)}</strong> • مزاوجة: <strong>${dNum(matchCount)}</strong> • مقالي: <strong>${dNum(essayCount)}</strong></span>
            <span class="eb-sum-pill">الصفحات: <strong>${dNum(pagePlan.examPages)}</strong>${state.options.includeAnswerKey !== false ? (' (+' + dNum(1) + ' نموذج إجابة)') : ''}${pagePlan.effectiveFontCfg && pagePlan.effectiveFontCfg.strictScaled ? (' • خط ' + dNum(pagePlan.effectiveFontCfg.mathFontSize) + ' / رسوم ' + dNum(Math.round((pagePlan.effectiveFontCfg.figScale || 1) * 100)) + '%') : ''}</span>
            <span class="eb-sum-pill total">الدرجة الكلية: <strong>${utils.escapeHtml(utils.formatMark(totalMarks, isSec))}</strong></span>
          </div>
          <div class="eb-export-actions">
            <button type="button" class="nav-btn" onclick="window.ExamBuilder.togglePreview()">
              ${state.showPreview ? '🔼 إخفاء معاينة A4' : '👁️ معاينة ورقة الاختبار (A4)'}
            </button>
            <button type="button" class="nav-btn" style="border-color:#059669;color:#047857;" title="توزيع الأسئلة حسب النوع — ${utils.escapeHtml(formatTypeBreakdownHint(getSelectedBreakdownInBuilder(), dNum))}" onclick="window.ExamBuilder.openSubsetBuilder()">
              🎯 تكوين اختبار من المحدد${getSelectedCountInBuilder() ? (' (' + dNum(getSelectedCountInBuilder()) + ')') : ''}
            </button>
            <button type="button" class="nav-btn" style="border-color:#0284c7;color:#0369a1;" onclick="window.ExamBuilder.openRevisionBuilder()">
              📝 تكوين مراجعة للاختبار
            </button>
            <button type="button" class="nav-btn" style="border-color:#d97706;color:#b45309;" onclick="window.ExamBuilder.regenerateQuestionsBulk()">
              🔢 تغيير الأرقام والخيارات (جماعي${getSelectedCountInBuilder() ? (' ' + dNum(getSelectedCountInBuilder())) : ''})
            </button>
            <button type="button" class="nav-btn" style="border-color:#7c3aed;color:#6d28d9;" onclick="window.ExamBuilder.archiveCurrentExam()">
              🗂️ أرشفة الاختبار
            </button>
            <button type="button" class="nav-btn" style="border-color:#7c3aed;color:#6d28d9;" onclick="window.ExamBuilder.toggleArchivePanel()">
              ${state.showArchive ? '🔼 إخفاء الأرشيف' : ('📚 الأرشيف (' + dNum(readArchive().length) + ')')}
            </button>
            <button type="button" class="nav-btn" onclick="window.ExamBuilder.copyFullExamToWord()">
              📋 نسخ الاختبار لـ Word
            </button>
            <button type="button" class="nav-btn primary" onclick="window.ExamBuilder.exportDocx()">
              📄 تصدير Word (.docx)
            </button>
            <button type="button" class="nav-btn danger-btn" onclick="window.ExamBuilder.exportPdf()">
              📕 تصدير PDF للطباعة
            </button>
          </div>
        </div>

        ${state.subsetBuilder.open ? renderSubsetBuilderPanel(utils, isSec) : ''}
        ${state.revisionBuilder.open ? renderRevisionBuilderPanel(utils, isSec) : ''}
        ${state.showArchive ? renderArchivePanel(utils, isSec) : ''}

        <!-- معاينة ورقة الاختبار A4 الحية -->
        ${state.showPreview ? '<div class="eb-preview-shell"><div class="eb-preview-title">👁️ معاينة حية لورقة الاختبار (حجم A4 — اتجاه RTL)</div><div id="eb-live-preview-box" class="exam-a4-preview">' + previewHtml + '</div></div>' : ''}

        <!-- قائمة تحرير وترتيب أسئلة الاختبار -->
        <div class="eb-card">
          ${(() => {
            const selBr = getSelectedBreakdownInBuilder();
            return `
          <div class="eb-card-header">
            <h3>🛠️ تحرير وترتيب أسئلة الاختبار المختارة (${dNum(state.questions.length)})</h3>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${state.questions.length ? ('<button type="button" class="nav-btn" onclick="window.ExamBuilder.selectAllQuestions(' + (getSelectedCountInBuilder() < state.questions.length ? 'true' : 'false') + ')">' + (getSelectedCountInBuilder() < state.questions.length ? '☑️ تحديد الكل' : '✖️ إلغاء التحديد') + '</button>') : ''}
              <button type="button" class="nav-btn" style="border-color:#059669;color:#047857;" title="توزيع الأسئلة حسب النوع — ${utils.escapeHtml(formatTypeBreakdownHint(selBr, dNum))}" onclick="window.ExamBuilder.openSubsetBuilder()">🎯 تكوين اختبار من المحدد${selBr.fromSelection ? (' (' + dNum(selBr.total) + ')') : ''}</button>
              <button type="button" class="nav-btn" style="border-color:#d97706;color:#b45309;" onclick="window.ExamBuilder.regenerateQuestionsBulk()">🔢 تغيير الأرقام والخيارات (جماعي)</button>
              <button type="button" class="nav-btn primary" onclick="window.ExamBuilder.toggleCustomModal(true)">✏️ إضافة سؤال مخصص جديد</button>
              <button type="button" class="nav-btn" style="border-color:#2563eb;color:#1d4ed8;" onclick="window.ExamBuilder.toggleCustomModal(true, 'matching')">🔗 إضافة سؤال مزاوجة</button>
              <button type="button" class="nav-btn" onclick="window.Platform && window.Platform.switchView('question-bank')">🏦 استعراض بنك الأسئلة</button>
              <button type="button" class="nav-btn" style="color:#dc2626;" onclick="window.ExamBuilder.clearExam()">🗑️ تفريغ الاختبار</button>
            </div>
          </div>
          ${selBr.fromSelection && selBr.total > 0 ? ('<div class="eb-sel-type-hint">🎯 <strong>المحدد (' + dNum(selBr.total) + '):</strong> اختيارات <strong>' + dNum(selBr.mcq) + '</strong> • صواب/خطأ <strong>' + dNum(selBr.tf) + '</strong> • مزاوجة <strong>' + dNum(selBr.matching) + '</strong> • مقالي <strong>' + dNum(selBr.essay) + '</strong></div>') : ''}
            `;
          })()}

          ${state.showCustomModal ? renderCustomQuestionForm() : ''}

          <div class="eb-questions-editor">
            ${state.questions.length ? state.questions.map(function (q, idx) {
              return renderQuestionEditorCard(q, idx);
            }).join('') : `
              <div style="text-align:center; padding:36px 20px; color:var(--text-muted);">
                <div style="font-size:2.4rem; margin-bottom:10px;">📝</div>
                <h4 style="color:var(--text-main); margin-bottom:6px;">سلة الاختبار فارغة حالياً</h4>
                <p style="margin-bottom:16px;">اضغط على <strong>«⚡ توليد الاختبار تلقائياً»</strong> أعلاه لبناء اختبار متوازن بضغطة زر، أو أضف أسئلة محددة من بنك الأسئلة والدروس.</p>
                <button type="button" class="nav-btn primary" onclick="window.ExamBuilder.generateBalancedExam()">⚡ توليد اختبار الآن</button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    state.container.innerHTML = html;
    if (state.showPreview) scheduleLivePreviewRefine();
    syncFromCloud(false, state.bookId);
  }

  function refreshMatchSelects(prefix, dNumFn) {
    if (typeof document === 'undefined') return;
    const lInputs = document.querySelectorAll('[id^="' + prefix + '-ml-"]');
    const texts = [];
    lInputs.forEach(function (inp) { texts.push(inp.value.trim()); });
    const selects = document.querySelectorAll('[id^="' + prefix + '-mm-"]');
    selects.forEach(function (sel) {
      Array.prototype.forEach.call(sel.options, function (opt, j) {
        const lbl = texts[j] ? texts[j].slice(0, 42) : ('صف ' + (j + 1));
        opt.textContent = lbl;
      });
    });
  }

  function renderMatchingRowsEditor(opts) {
    const utils = opts.utils;
    const isSec = opts.isSec;
    const dNum = opts.dNum;
    const prefix = opts.prefix;
    const mLetters = isSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;
    const colAHdr = isSec ? '( A )' : '( أ )';
    const colBHdr = isSec ? '( B )' : '( ب )';
    const rItems = opts.rightItems || [];
    const lItems = opts.leftItems || [];
    const matches = opts.matches || [];
    const cw = resolveMatchingCols(opts.colWidths || state.options.matchingColWidths);
    const colTarget = (opts.colTarget !== undefined) ? opts.colTarget : 'custom';
    const rCount = rItems.length;
    const lCount = lItems.length;

    const rowsHtml = [];
    for (let r = 0; r < lCount; r++) {
      const hasRight = r < rCount;
      const rightVal = hasRight ? utils.stripMathToInputText(rItems[r] || '', isSec) : '';
      const leftVal = utils.stripMathToInputText(lItems[r] || '', isSec);
      const matchIdx = hasRight ? (Number(matches[r]) || 0) : -1;
      const bLetter = mLetters[r] || String(r + 1);

      const rightNumCell = hasRight
        ? '<td class="eb-match-num-cell">' + dNum(r + 1) + '</td>'
        : '<td class="eb-match-num-cell eb-match-empty-cell"></td>';

      const rightTextCell = hasRight
        ? '<td><input id="' + prefix + '-mr-' + r + '" type="text" placeholder="فقرة ' + colAHdr + ' ' + dNum(r + 1) + '..." value="' + utils.escapeHtml(rightVal) + '" required></td>'
        : '<td class="eb-match-empty-cell"><span>(صف إضافي في العمود الثاني)</span></td>';

      const matchSelectCell = hasRight
        ? '<td><select id="' + prefix + '-mm-' + r + '" title="الحرف المطابق في العمود ' + colBHdr + '">' +
          lItems.map(function (lv, j) {
            const plain = utils.stripMathToInputText(lv || '', isSec).trim();
            const letJ = mLetters[j] || String(j + 1);
            const label = letJ + ') ' + (plain ? plain.slice(0, 36) : ('فقرة ' + colBHdr));
            return '<option value="' + j + '" ' + (matchIdx === j ? 'selected' : '') + '>' + utils.escapeHtml(label) + '</option>';
          }).join('') +
          '</select></td>'
        : '<td class="eb-match-empty-cell"><span>—</span></td>';

      const leftTextCell =
        '<td><div style="display:flex;align-items:center;gap:6px;">' +
        '<span class="eb-match-num-cell" style="min-width:28px;border-radius:4px;padding:3px 6px;border:1px solid #cbd5e1;">' + utils.escapeHtml(bLetter) + '</span>' +
        '<input id="' + prefix + '-ml-' + r + '" type="text" placeholder="فقرة ' + colBHdr + ' (' + utils.escapeHtml(bLetter) + ')..." value="' + utils.escapeHtml(leftVal) + '" oninput="window.ExamBuilder.refreshMatchSelects(\'' + prefix + '\')" required style="flex:1;">' +
        '</div></td>';

      rowsHtml.push('<tr>' + rightNumCell + rightTextCell + matchSelectCell + leftTextCell + '</tr>');
    }

    const colTargetArg = typeof colTarget === 'string' ? ("'" + colTarget + "'") : String(colTarget);
    return `
      <div class="eb-match-editor-box">
        <div class="eb-match-toolbar">
          <div class="eb-field" style="max-width:170px; margin:0;">
            <label>عدد أسئلة ${colAHdr}:</label>
            <input id="${prefix}-match-rows" type="number" min="2" max="15" value="${rCount}" onchange="${opts.onRowsChange}">
          </div>
          <div class="eb-field" style="max-width:170px; margin:0;">
            <label>عدد خيارات ${colBHdr}:</label>
            <input id="${prefix}-match-left-rows" type="number" min="${rCount}" max="16" value="${lCount}" onchange="${opts.onLeftRowsChange}">
          </div>
          <span class="eb-match-rule-pill">${colAHdr}: <strong>${dNum(rCount)}</strong> • ${colBHdr}: <strong>${dNum(lCount)}</strong> (${isSec ? 'A, B, C...' : 'أ، ب، ج...'})</span>
          <button type="button" class="qb-act-btn" onclick="${opts.onShuffle}">🔀 خلط ترتيب ${colBHdr}</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(112px, 1fr)); gap:6px; margin-bottom:8px; padding:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px;">
          <div class="eb-field" style="margin:0;"><label>عرض رقم ${colAHdr} %:</label><input id="${prefix}-cw-numA" type="number" min="3" max="18" value="${cw.numA}" onchange="window.ExamBuilder.setMatchingColWidthValue('numA', this.value, ${colTargetArg})"></div>
          <div class="eb-field" style="margin:0;"><label>عرض عمود ${colAHdr} %:</label><input id="${prefix}-cw-colA" type="number" min="12" max="70" value="${cw.colA}" onchange="window.ExamBuilder.setMatchingColWidthValue('colA', this.value, ${colTargetArg})"></div>
          <div class="eb-field" style="margin:0;"><label>عرض «الإجابة» %:</label><input id="${prefix}-cw-ans" type="number" min="5" max="25" value="${cw.ans}" onchange="window.ExamBuilder.setMatchingColWidthValue('ans', this.value, ${colTargetArg})"></div>
          <div class="eb-field" style="margin:0;"><label>عرض حرف ${colBHdr} %:</label><input id="${prefix}-cw-letB" type="number" min="3" max="18" value="${cw.letB}" onchange="window.ExamBuilder.setMatchingColWidthValue('letB', this.value, ${colTargetArg})"></div>
          <div class="eb-field" style="margin:0;"><label>عرض عمود ${colBHdr} %:</label><input id="${prefix}-cw-colB" type="number" min="12" max="70" value="${cw.colB}" onchange="window.ExamBuilder.setMatchingColWidthValue('colB', this.value, ${colTargetArg})"></div>
        </div>
        ${opts.showAutoShuffle ? (
          '<label class="qb-checkbox-toggle" style="margin-bottom:6px;">' +
          '<input id="eb-cust-match-shuffle" type="checkbox" ' + (opts.autoShuffle ? 'checked' : '') + '>' +
          '<span>خلط ترتيب فقرات العمود الثاني تلقائياً عند الإضافة</span>' +
          '</label>'
        ) : ''}
        <div style="overflow-x:auto;">
          <table class="eb-match-edit-tbl" dir="rtl">
            <thead>
              <tr>
                <th style="width:52px;">م</th>
                <th>العمود ${colAHdr}</th>
                <th style="width:210px;">الإجابة الصحيحة (حرف من ${colBHdr})</th>
                <th>العمود ${colBHdr} (${isSec ? 'A, B, C...' : 'أ، ب، ج...'})</th>
              </tr>
            </thead>
            <tbody>${rowsHtml.join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMatchingPreviewSnippet(q, qIsSec, qDNum, utils) {
    const mLetters = qIsSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;
    const colAHdr = qIsSec ? '( A )' : '( أ )';
    const colBHdr = qIsSec ? '( B )' : '( ب )';
    const rItems = Array.isArray(q.rightItems) ? q.rightItems : [];
    const lItems = Array.isArray(q.leftItems) ? q.leftItems : [];
    const matches = Array.isArray(q.matches) ? q.matches : [];
    const cw = resolveMatchingCols(q.colWidths || state.options.matchingColWidths);
    const rowCount = Math.max(rItems.length, lItems.length);

    const rows = [];
    for (let idx = 0; idx < rowCount; idx++) {
      const hasR = idx < rItems.length;
      const hasL = idx < lItems.length;
      const matchIdx = hasR ? Number(matches[idx]) : -1;
      const ansLetter = (hasR && !isNaN(matchIdx) && matchIdx >= 0 && matchIdx < mLetters.length) ? mLetters[matchIdx] : '';
      const bLetter = hasL ? (mLetters[idx] || '') : '';
      rows.push(
        '<tr>' +
        '<td class="eb-mp-num" style="width:' + cw.numA + '%;">' + (hasR ? qDNum(idx + 1) : '') + '</td>' +
        '<td class="eb-mp-right" style="width:' + cw.colA + '%;">' + (hasR ? utils.renderMathHtml(rItems[idx], qIsSec) : '') + '</td>' +
        '<td class="eb-mp-mid" style="width:' + cw.ans + '%;">' + (ansLetter ? '<strong style="color:#047857;">' + utils.escapeHtml(ansLetter) + '</strong>' : '&nbsp;') + '</td>' +
        '<td class="eb-mp-num" style="width:' + cw.letB + '%;">' + utils.escapeHtml(bLetter) + '</td>' +
        '<td class="eb-mp-left" style="width:' + cw.colB + '%;">' + (hasL ? utils.renderMathHtml(lItems[idx], qIsSec) : '') + '</td>' +
        '</tr>'
      );
    }

    return (
      '<div class="eb-q-match-preview">' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:6px; font-size:0.8rem;">' +
      '<span>عرض الأعمدة: <strong>' + cw.numA + '% / ' + cw.colA + '% / ' + cw.ans + '% / ' + cw.letB + '% / ' + cw.colB + '%</strong></span>' +
      '</div>' +
      '<table class="eb-mp-tbl" dir="rtl">' +
      '<thead><tr><th colspan="2" style="width:' + (cw.numA + cw.colA) + '%;">' + colAHdr + '</th><th style="width:' + cw.ans + '%;">الإجابة</th><th colspan="2" style="width:' + (cw.letB + cw.colB) + '%;">' + colBHdr + '</th></tr></thead>' +
      '<tbody>' + rows.join('') + '</tbody>' +
      '</table>' +
      '</div>'
    );
  }

  function renderQuestionEditorCard(q, idx) {
    const utils = getUtils();
    const isEditing = state.editingIndex === idx;
    const typeLabel = q.type === 'mcq'
      ? 'اختيار من متعدد'
      : (q.type === 'tf'
        ? 'صواب وخطأ'
        : (q.type === 'matching' ? ('مزاوجة (' + ((q.rightItems && q.rightItems.length) || 4) + '×' + ((q.leftItems && q.leftItems.length) || 5) + ')') : 'مسألة مقالية'));
    const qIsSec = isSecondaryBook();
    const qDNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return qIsSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const choiceLetters = (qIsSec && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : utils.CHOICE_LETTERS;

    let previewSnippet = '';
    if (q.type === 'mcq' && Array.isArray(q.options)) {
      previewSnippet = '<div class="eb-q-opts-preview">' + q.options.slice(0, 4).map(function (opt, oIdx) {
        const isCorr = oIdx === q.correct;
        return '<span class="' + (isCorr ? 'is-corr' : '') + '"><strong>' + choiceLetters[oIdx] + ')</strong> ' +
          utils.renderMathHtml(opt, qIsSec) + (isCorr ? ' ✓' : '') + '</span>';
      }).join('') + '</div>';
    } else if (q.type === 'tf') {
      previewSnippet = '<div class="eb-q-tf-preview">الإجابة الصحيحة: <strong>' + (q.is_true ? 'صواب (✓)' : 'خطأ (✗)') + '</strong></div>';
    } else if (q.type === 'matching') {
      previewSnippet = renderMatchingPreviewSnippet(q, qIsSec, qDNum, utils);
    } else {
      previewSnippet = '<div class="eb-q-essay-preview"><strong>الحل النموذجي:</strong> ' + utils.renderMathHtml(q.ans || '', qIsSec) + '</div>';
    }

    let editFormHtml = '';
    if (isEditing) {
      let typeFields = '';
      if (q.type === 'mcq') {
        typeFields =
          '<div class="eb-edit-opts-grid">' +
          [0, 1, 2, 3].map(function (oIdx) {
            const val = (q.options && q.options[oIdx]) || '';
            return (
              '<div class="eb-edit-opt-row">' +
              '<label class="eb-radio-lbl"><input type="radio" name="eb-edit-correct-' + idx + '" value="' + oIdx + '" ' + (q.correct === oIdx ? 'checked' : '') + '> <span>الخيار ' + choiceLetters[oIdx] + ' (صحيح)</span></label>' +
              '<input id="eb-edit-opt-' + idx + '-' + oIdx + '" type="text" value="' + utils.escapeHtml(utils.stripMathToInputText(val, qIsSec)) + '" required>' +
              '</div>'
            );
          }).join('') +
          '</div>' +
          '<div class="eb-field"><label>التفسير الرياضي:</label><input id="eb-edit-exp-' + idx + '" type="text" value="' + utils.escapeHtml(utils.stripMathToInputText(q.explanation || '', qIsSec)) + '"></div>';
      } else if (q.type === 'tf') {
        typeFields =
          '<div class="eb-tf-edit-radios">' +
          '<label class="eb-radio-lbl"><input type="radio" name="eb-edit-tf-' + idx + '" value="true" ' + (q.is_true ? 'checked' : '') + '> <span>صواب (✓)</span></label>' +
          '<label class="eb-radio-lbl"><input type="radio" name="eb-edit-tf-' + idx + '" value="false" ' + (!q.is_true ? 'checked' : '') + '> <span>خطأ (✗)</span></label>' +
          '</div>' +
          '<div class="eb-field"><label>التفسير الرياضي:</label><input id="eb-edit-exp-' + idx + '" type="text" value="' + utils.escapeHtml(utils.stripMathToInputText(q.explanation || '', qIsSec)) + '"></div>';
      } else if (q.type === 'matching') {
        typeFields = renderMatchingRowsEditor({
          utils: utils,
          isSec: qIsSec,
          dNum: qDNum,
          prefix: 'eb-edit-' + idx,
          rightItems: q.rightItems || [],
          leftItems: q.leftItems || [],
          matches: q.matches || [],
          colWidths: q.colWidths || state.options.matchingColWidths,
          colTarget: idx,
          onRowsChange: 'window.ExamBuilder.setEditMatchingRows(' + idx + ', this.value)',
          onLeftRowsChange: 'window.ExamBuilder.setEditMatchingLeftRows(' + idx + ', this.value)',
          onShuffle: 'window.ExamBuilder.shuffleEditMatching(' + idx + ')',
          showAutoShuffle: false
        });
      } else {
        typeFields =
          '<div class="eb-field"><label>الحل النموذجي:</label><textarea id="eb-edit-ans-' + idx + '" rows="2">' + utils.escapeHtml(utils.stripMathToInputText(q.ans || '', qIsSec)) + '</textarea></div>' +
          '<div class="eb-field" style="max-width:180px;"><label>عدد أسطر الإجابة:</label><input id="eb-edit-lines-' + idx + '" type="text" value="' + qDNum(q.lines || 3) + '"></div>';
      }

      editFormHtml = `
        <form class="eb-inline-edit-form" onsubmit="window.ExamBuilder.saveInlineEdit(${idx}, event)">
          <div class="eb-field">
            <label>نص السؤال:</label>
            <textarea id="eb-edit-text-${idx}" rows="2" required>${utils.escapeHtml(utils.stripMathToInputText(q.q || q.statement || '', qIsSec))}</textarea>
          </div>
          <div class="eb-field" style="max-width:180px;">
            <label>الدرجة:</label>
            <input id="eb-edit-marks-${idx}" type="text" value="${utils.escapeHtml(utils.formatMarkShort(q.marks !== undefined ? q.marks : 1, qIsSec))}" required>
          </div>
          ${typeFields}
          <div class="eb-edit-image-row">
            <label style="font-weight:700;font-size:0.86rem;">🖼️ صورة توضيحية للسؤال:</label>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;">
              ${q.image ? '<img src="' + utils.escapeHtml(q.image) + '" alt="صورة السؤال" style="max-height:68px;border-radius:6px;border:1px solid #cbd5e1;">' : '<span class="eb-hint">لا توجد صورة مرفقة حالياً</span>'}
              <label class="qb-act-btn" style="cursor:pointer;">
                ${q.image ? '🔄 تغيير الصورة' : '➕ إرفاق صورة'}
                <input type="file" accept="image/*" style="display:none;" onchange="window.ExamBuilder.uploadEditQuestionImage(${idx}, this)">
              </label>
              ${q.image ? '<button type="button" class="qb-act-btn" style="color:#dc2626;" onclick="window.ExamBuilder.removeEditQuestionImage(' + idx + ')">🗑️ إزالة الصورة</button>' : ''}
              <input id="eb-edit-img-cap-${idx}" type="text" placeholder="وصف الصورة (اختياري)..." value="${utils.escapeHtml(qDNum(q.imageCaption || ''))}" style="flex:1;min-width:180px;">
            </div>
          </div>
          <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap; align-items:center;">
            <button type="submit" class="nav-btn primary">💾 حفظ التعديل</button>
            <button type="button" class="nav-btn" onclick="window.ExamBuilder.toggleEdit(${idx})">إلغاء</button>
            <button type="button" class="qb-act-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard && window.SymbolKeyboard.toggle({ targetId: 'eb-edit-text-${idx}' })" title="لوحة مفاتيح الرموز الرياضية (إنجليزي/عربي) والكيميائية">⌨️ لوحة الرموز</button>
          </div>
        </form>
      `;
    }

    return `
      <div class="eb-q-card" draggable="true"
           ondragstart="window.ExamBuilder.onDragStart(${idx})"
           ondragover="window.ExamBuilder.onDragOver(event)"
           ondrop="window.ExamBuilder.onDrop(${idx})">
        <div class="eb-q-card-top">
          <div class="eb-q-card-meta">
            <input type="checkbox" title="تحديد السؤال للتكوين من المحدد" ${state.selectedIndices[idx] ? 'checked' : ''} onchange="window.ExamBuilder.toggleSelectQuestion(${idx}, this.checked)" style="width:16px;height:16px;cursor:pointer;accent-color:#059669;">
            <span class="eb-drag-handle" title="اسحب لإعادة الترتيب">⠿</span>
            <span class="q-badge">س ${qDNum(idx + 1)}</span>
            <span class="qb-pill chapter-pill">${utils.escapeHtml(qDNum((q.chapterNumber || '') + ' • ' + (q.lessonTitle || '')))}</span>
            <span class="qb-pill">${utils.escapeHtml(typeLabel)}</span>
            ${(idx > 0 && q.pageBreakBefore) ? '<span class="qb-pill" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;">📄 بداية صفحة جديدة</span>' : ''}
          </div>
          <div class="eb-q-card-controls">
            <label class="eb-inline-mark">
              <span>الدرجة:</span>
              <input type="text" value="${utils.escapeHtml(utils.formatMarkShort(q.marks !== undefined ? q.marks : 1, qIsSec))}"
                onchange="window.ExamBuilder.updateQuestionMark(${idx}, this.value)">
            </label>
            <button type="button" class="qb-act-btn" title="تحريك لأعلى" onclick="window.ExamBuilder.moveQuestion(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>⬆️</button>
            <button type="button" class="qb-act-btn" title="تحريك لأسفل" onclick="window.ExamBuilder.moveQuestion(${idx}, 1)" ${idx === state.questions.length - 1 ? 'disabled' : ''}>⬇️</button>
            ${idx > 0 ? `<button type="button" class="qb-act-btn" style="${q.pageBreakBefore ? 'background:#fef3c7;border-color:#d97706;color:#92400e;font-weight:700;' : ''}" title="بدء صفحة جديدة قبل هذا السؤال في الاختبار" onclick="window.ExamBuilder.toggleQuestionPageBreak(${idx})">${q.pageBreakBefore ? '📄 إزالة الفاصل' : '📄 صفحة جديدة'}</button>` : ''}
            <button type="button" class="qb-act-btn" style="border-color:#f59e0b;color:#b45309;" title="تغيير الأرقام والخيارات وضبط الإجابة تلقائياً" onclick="window.ExamBuilder.regenerateQuestionAt(${idx})">🔢 تغيير الأرقام</button>
            <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.toggleEdit(${idx})">${isEditing ? '🔼 إغلاق' : '✏️ تعديل'}</button>
            <button type="button" class="qb-act-btn" title="تكرار السؤال" onclick="window.ExamBuilder.duplicateQuestion(${idx})">📄 تكرار</button>
            <button type="button" class="qb-act-btn copy-word-btn" title="نسخ لـ Word" onclick="window.ExamBuilder.copyOneToWord(${idx})">📋</button>
            <button type="button" class="qb-act-btn" style="color:#dc2626;" title="حذف" onclick="window.ExamBuilder.deleteQuestionAt(${idx})">🗑️</button>
          </div>
        </div>
        <div class="eb-q-card-prompt">${utils.renderMathHtml(q.q || q.statement || '', qIsSec)}</div>
        ${q.image ? (
          '<div class="eb-q-fig">' +
          '<img src="' + utils.escapeHtml(q.image) + '" alt="' + utils.escapeHtml(qDNum(q.imageCaption || 'شكل السؤال')) + '" loading="lazy" data-caption="' + utils.escapeHtml(qDNum(q.imageCaption || '')) + '" onclick="if(window.Platform&&window.Platform.openImageLightbox){window.Platform.openImageLightbox(this.getAttribute(\'src\'),this.getAttribute(\'data-caption\'));}" />' +
          (q.imageCaption ? '<div class="eb-q-fig-cap">' + utils.escapeHtml(qDNum(q.imageCaption)) + '</div>' : '') +
          '</div>'
        ) : ''}
        ${previewSnippet}
        ${editFormHtml}
      </div>
    `;
  }

  function renderCustomQuestionForm() {
    const utils = getUtils();
    const isSec = isSecondaryBook();
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? utils.toWesternDigits(s) : utils.toEasternDigits(s);
    };
    const choiceLetters = (isSec && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : utils.CHOICE_LETTERS;
    const t = state.customType;
    const defaultPrompt = t === 'matching'
      ? (state.customMatchingPrompt || 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:')
      : '';
    const defaultMarks = t === 'matching'
      ? dNum(state.customMatchingRows)
      : (t === 'essay' ? (isSec ? '2' : '٢') : (isSec ? '1' : '١'));

    return `
      <form class="eb-custom-form" onsubmit="window.ExamBuilder.saveCustomQuestion(event)">
        <div class="eb-card-header" style="margin-bottom:10px;">
          <h4>✏️ إضافة سؤال مخصص جديد</h4>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="qb-act-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard && window.SymbolKeyboard.toggle({ targetId: 'eb-cust-q' })" title="لوحة مفاتيح الرموز الرياضية (إنجليزي/عربي) والكيميائية">⌨️ لوحة الرموز</button>
            <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.toggleCustomModal(false)">✖️ إغلاق</button>
          </div>
        </div>
        <div class="eb-custom-type-tabs">
          <button type="button" class="qb-act-btn ${t === 'mcq' ? 'active-type' : ''}" onclick="window.ExamBuilder.setCustomType('mcq')">اختيار من متعدد</button>
          <button type="button" class="qb-act-btn ${t === 'tf' ? 'active-type' : ''}" onclick="window.ExamBuilder.setCustomType('tf')">صواب وخطأ</button>
          <button type="button" class="qb-act-btn ${t === 'matching' ? 'active-type' : ''}" onclick="window.ExamBuilder.setCustomType('matching')">🔗 مزاوجة (عمود أ / عمود ب)</button>
          <button type="button" class="qb-act-btn ${t === 'essay' ? 'active-type' : ''}" onclick="window.ExamBuilder.setCustomType('essay')">مسألة مقالية</button>
        </div>
        <div class="eb-field">
          <label>نص السؤال:</label>
          <textarea id="eb-cust-q" rows="2" placeholder="اكتب نص السؤال هنا..." required>${utils.escapeHtml(defaultPrompt)}</textarea>
        </div>
        <div class="eb-field" style="max-width:180px;">
          <label>الدرجة:</label>
          <input id="eb-cust-marks" type="text" value="${defaultMarks}" required>
        </div>
        ${t === 'mcq' ? (
          '<div class="eb-edit-opts-grid">' +
          [0, 1, 2, 3].map(function (i) {
            return (
              '<div class="eb-edit-opt-row">' +
              '<label class="eb-radio-lbl"><input type="radio" name="eb-cust-correct" value="' + i + '" ' + (i === 0 ? 'checked' : '') + '> <span>الخيار ' + choiceLetters[i] + ' (صحيح)</span></label>' +
              '<input id="eb-cust-opt-' + i + '" type="text" placeholder="الخيار ' + choiceLetters[i] + '..." required>' +
              '</div>'
            );
          }).join('') +
          '</div>' +
          '<div class="eb-field"><label>التفسير الرياضي (اختياري):</label><input id="eb-cust-exp" type="text" placeholder="شرح الإجابة..."></div>'
        ) : t === 'tf' ? (
          '<div class="eb-tf-edit-radios">' +
          '<label class="eb-radio-lbl"><input type="radio" name="eb-cust-tf" value="true" checked> <span>صواب (✓)</span></label>' +
          '<label class="eb-radio-lbl"><input type="radio" name="eb-cust-tf" value="false"> <span>خطأ (✗)</span></label>' +
          '</div>' +
          '<div class="eb-field"><label>التفسير الرياضي (اختياري):</label><input id="eb-cust-exp" type="text" placeholder="التعليل..."></div>'
        ) : t === 'matching' ? (
          renderMatchingRowsEditor({
            utils: utils,
            isSec: isSec,
            dNum: dNum,
            prefix: 'eb-cust',
            rightItems: state.customMatchingRight,
            leftItems: state.customMatchingLeft,
            matches: state.customMatchingMatches,
            colWidths: state.customMatchingColWidths || state.options.matchingColWidths,
            colTarget: 'custom',
            onRowsChange: 'window.ExamBuilder.setCustomMatchingRows(this.value)',
            onLeftRowsChange: 'window.ExamBuilder.setCustomMatchingLeftRows(this.value)',
            onShuffle: 'window.ExamBuilder.shuffleCustomMatching()',
            showAutoShuffle: true,
            autoShuffle: state.customMatchingAutoShuffle
          })
        ) : (
          '<div class="eb-field"><label>الحل النموذجي:</label><textarea id="eb-cust-ans" rows="2" placeholder="خطوات الحل النموذجية..."></textarea></div>' +
          '<div class="eb-field" style="max-width:180px;"><label>عدد أسطر الكتابة:</label><input id="eb-cust-lines" type="text" value="' + (isSec ? '3' : '٣') + '"></div>'
        )}
        <div class="eb-edit-image-row" style="margin-top:10px;">
          <label style="font-weight:700;font-size:0.86rem;">🖼️ إرفاق صورة بالسؤال المخصص (اختياري):</label>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;">
            <label class="qb-act-btn" style="cursor:pointer;">
              📷 اختيار صورة
              <input id="eb-cust-img-file" type="file" accept="image/*" style="display:none;" onchange="window.ExamBuilder.uploadCustomQuestionImage(this)">
            </label>
            <input id="eb-cust-img-cap" type="text" placeholder="وصف الصورة (اختياري)..." style="flex:1;min-width:180px;">
          </div>
          <div id="eb-cust-img-preview" style="display:flex;align-items:center;gap:8px;margin-top:6px;">
            ${state.customDraftImage ? '<img src="' + utils.escapeHtml(state.customDraftImage) + '" alt="معاينة صورة السؤال" style="max-height:90px;border-radius:6px;border:1px solid #cbd5e1;"><button type="button" class="qb-act-btn" style="color:#dc2626;" onclick="window.ExamBuilder.clearCustomQuestionImage()">✖️ إزالة الصورة</button>' : ''}
          </div>
        </div>
        <div style="margin-top:12px;">
          <button type="submit" class="nav-btn primary">➕ إضافة السؤال للاختبار</button>
        </div>
      </form>
    `;
  }

  loadDraft(state.bookId);

  // ربط المزامنة السحابية تلقائياً عند تهيئة المصادقة أو تسجيل الدخول
  (function bindExamCloudAuth() {
    let bound = false;
    let retries = 0;
    const retryDelays = [500, 1500, 3000];
    function trySyncWithRetry() {
      if (getFirestoreDb() && getCloudOwnerKey()) {
        syncFromCloud(false, state.bookId);
        return;
      }
      if (retries < retryDelays.length) {
        const delay = retryDelays[retries++];
        setTimeout(trySyncWithRetry, delay);
      }
    }
    function tryBind() {
      if (!bound && global.FirebaseAuthManager && typeof global.FirebaseAuthManager.onAuthStateChanged === 'function') {
        bound = true;
        global.FirebaseAuthManager.onAuthStateChanged(function () {
          trySyncWithRetry();
        });
      }
      trySyncWithRetry();
    }
    tryBind();
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('DOMContentLoaded', tryBind);
      setTimeout(tryBind, 1200);
    }
  })();

  global.ExamBuilder = {
    render: render,
    setBook: setBook,
    toggleShowAllBooks: toggleShowAllBooks,
    getCurrentBookId: function () { return state.bookId; },
    updateBadge: updateBadge,
    hasQuestion: hasQuestion,
    addQuestion: addQuestion,
    addQuestions: addQuestions,
    removeQuestion: removeQuestion,
    getCount: getCount,
    setExamType: setExamType,
    toggleAutoChapter: toggleAutoChapter,
    setAutoCount: setAutoCount,
    applyEssayMarksToExisting: applyEssayMarksToExisting,
    generateBalancedExam: generateBalancedExam,
    updateHeaderField: updateHeaderField,
    uploadSchoolLogo: uploadSchoolLogo,
    resetSchoolLogo: resetSchoolLogo,
    uploadFullHeaderImage: uploadFullHeaderImage,
    resetFullHeaderImage: resetFullHeaderImage,
    uploadEditQuestionImage: uploadEditQuestionImage,
    removeEditQuestionImage: removeEditQuestionImage,
    uploadCustomQuestionImage: uploadCustomQuestionImage,
    clearCustomQuestionImage: clearCustomQuestionImage,
    updateOptionField: updateOptionField,
    updateFontOption: updateFontOption,
    toggleQuestionPageBreak: toggleQuestionPageBreak,
    archiveCurrentExam: archiveCurrentExam,
    restoreArchivedExam: restoreArchivedExam,
    deleteArchivedExam: deleteArchivedExam,
    toggleArchivePanel: toggleArchivePanel,
    toggleSelectQuestion: toggleSelectQuestion,
    selectAllQuestions: selectAllQuestions,
    openSubsetBuilder: openSubsetBuilder,
    closeSubsetBuilder: closeSubsetBuilder,
    setSubsetMode: setSubsetMode,
    setSubsetCount: setSubsetCount,
    toggleSubsetManual: toggleSubsetManual,
    selectAllSubsetManual: selectAllSubsetManual,
    fillSubsetManualRandom: fillSubsetManualRandom,
    toggleSubsetArchiveFirst: toggleSubsetArchiveFirst,
    applySubsetBuilder: applySubsetBuilder,
    openRevisionBuilder: openRevisionBuilder,
    closeRevisionBuilder: closeRevisionBuilder,
    setRevisionCount: setRevisionCount,
    toggleRevisionArchiveFirst: toggleRevisionArchiveFirst,
    applyRevisionBuilder: applyRevisionBuilder,
    regenerateQuestionAt: regenerateQuestionAt,
    regenerateQuestionsBulk: regenerateQuestionsBulk,
    syncFromCloud: syncFromCloud,
    saveDraft: saveDraft,
    updateQuestionMark: updateQuestionMark,
    moveQuestion: moveQuestion,
    onDragStart: onDragStart,
    onDragOver: onDragOver,
    onDrop: onDrop,
    duplicateQuestion: duplicateQuestion,
    deleteQuestionAt: deleteQuestionAt,
    toggleEdit: toggleEdit,
    saveInlineEdit: saveInlineEdit,
    toggleCustomModal: toggleCustomModal,
    setCustomType: setCustomType,
    setCustomMatchingRows: setCustomMatchingRows,
    setCustomMatchingLeftRows: setCustomMatchingLeftRows,
    shuffleCustomMatching: shuffleCustomMatching,
    setEditMatchingRows: setEditMatchingRows,
    setEditMatchingLeftRows: setEditMatchingLeftRows,
    setMatchingColWidthValue: setMatchingColWidthValue,
    shuffleEditMatching: shuffleEditMatching,
    refreshMatchSelects: refreshMatchSelects,
    saveCustomQuestion: saveCustomQuestion,
    clearExam: clearExam,
    togglePreview: togglePreview,
    copyFullExamToWord: copyFullExamToWord,
    copyOneToWord: copyOneToWord,
    exportDocx: exportDocx,
    exportPdf: exportPdf
  };
})(typeof window !== 'undefined' ? window : globalThis);
