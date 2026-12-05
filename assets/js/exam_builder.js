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
  const CLOUD_COLLECTION = 'exam_builder_cloud';
  const GAP_LEVELS = ['compact', 'normal', 'wide'];
  const MARGIN_LEVELS = ['narrow', 'normal', 'medium', 'wide'];
  // الإعدادات الافتراضية المعتمدة: خط 15 غامق أسود (قابلة للتحرير)
  const FONT_DEFAULTS = {
    mathFont: 'auto',
    mathFontSize: 15,
    mathFontStyle: 'bold',
    mathFontScope: 'all',
    mathFontColor: '#000000',
    questionGap: 'normal',
    pageMargin: 'normal'
  };
  const CUSTOM_LOGO_STORAGE_KEY = 'raed_exam_custom_logo_v1';
  const PROFILE_KEYS = ['ministry', 'district', 'schoolCompany', 'school', 'teacher', 'principal', 'includeLogo', 'includeTeacher', 'includePrincipal'];

  const MATH_FONT_PRESETS = [
    { id: 'auto', label: 'الافتراضي المعتمد للرياضيات (Traditional Arabic + Cambria Math)' },
    { id: 'Cambria Math', label: 'Cambria Math (خط الرياضيات والمعادلات القياسي)' },
    { id: 'Times New Roman', label: 'Times New Roman (خط الرموز والأرقام الرياضية)' },
    { id: 'KaTeX_Main', label: 'KaTeX Math (خط المعادلات والرموز العلمية)' },
    { id: 'Traditional Arabic', label: 'Traditional Arabic (الخط التقليدي لاختبارات الرياضيات)' },
    { id: 'Simplified Arabic', label: 'Simplified Arabic (العربي المبسط للرياضيات)' },
    { id: 'Sakkal Majalla', label: 'Sakkal Majalla (خط مجلة للاختبارات الرياضية)' },
    { id: 'Cairo', label: 'Cairo (خط كايرو الهندسي للرياضيات)' },
    { id: 'Amiri', label: 'Amiri (خط أميري للكسور والأسس)' }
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
    }
  };

  function getPreset(bookId) {
    return BOOK_PRESETS[bookId] || BOOK_PRESETS.g1m;
  }

  function isSecondaryBook(bid) {
    const id = bid || (typeof state !== 'undefined' ? state.bookId : '');
    return id === 'g1s' || id === 'g2s' || id === 'g3s';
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
    } catch (e) { /* ignore */ }
    return defaults;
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
        pageMargin: optsObj.pageMargin || FONT_DEFAULTS.pageMargin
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
      subject: 'الرياضيات',
      grade: preset.grade,
      term: 'الأول',
      year: isSec ? '1448 هـ' : '١٤٤٨ هـ',
      teacher: 'أ. محمد عبدالله جمعة',
      principal: '',
      duration: isFinal ? 'ساعتان' : (isSec ? '45 دقيقة' : '٤٥ دقيقة'),
      instructions: isSec
        ? 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام الإنجليزية المعتمدة في المرحلة الثانوية (0-9)، وتأكد من مراجعة إجاباتك قبل التسليم.'
        : 'أجب عن جميع الأسئلة التالية مستعملاً الأرقام العربية المشرقية، وتأكد من مراجعة إجاباتك قبل التسليم.',
      includeLogo: true,
      includeTeacher: true,
      includePrincipal: true,
      customLogoDataUrl: ''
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
          if (savedBook === 'g1m' && global.GRADE1M_BOOK_DATA) return 'g1m';
          if (savedBook === 'g6' && global.GRADE6_BOOK_DATA) return 'g6';
        }
      }
    } catch (e) { /* ignore */ }
    return global.GRADE3S_BOOK_DATA ? 'g3s' : (global.GRADE2S_BOOK_DATA ? 'g2s' : (global.GRADE1S_BOOK_DATA ? 'g1s' : (global.GRADE3M_BOOK_DATA ? 'g3m' : (global.GRADE1M_BOOK_DATA ? 'g1m' : 'g6'))));
  })();

  const state = {
    bookId: initialBookId,
    examType: 'period', // 'period' | 'final'
    header: makeDefaultHeader(initialBookId, 'period'),
    options: Object.assign({
      includeAnswerKey: true,
      groupByType: true,
      essaySectionTitle: '',
      essayChooseOne: false
    }, loadFontPrefs()),
    autoGen: {
      chapters: getPreset(initialBookId).periodChapters.slice(),
      mcqCount: 10,
      tfCount: 5,
      essayCount: 3,
      matchingCount: 0,
      matchingRows: 4
    },
    questions: [],
    editingIndex: -1,
    showPreview: false,
    showArchive: false,
    showCustomModal: false,
    customType: 'mcq',
    customMatchingRows: 4,
    customMatchingRight: ['', '', '', ''],
    customMatchingLeft: ['', '', '', '', ''],
    customMatchingMatches: [0, 1, 2, 3],
    customMatchingPrompt: '',
    customMatchingAutoShuffle: true,
    customDraftImage: '',
    customDraftCaption: '',
    dragIndex: -1,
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
    if (bid === 'g1m' && global.GRADE1M_BOOK_DATA) return global.GRADE1M_BOOK_DATA;
    if (bid === 'g6' && global.GRADE6_BOOK_DATA) return global.GRADE6_BOOK_DATA;
    if (global.GRADE3S_BOOK_DATA) return global.GRADE3S_BOOK_DATA;
    if (global.GRADE2S_BOOK_DATA) return global.GRADE2S_BOOK_DATA;
    if (global.GRADE1S_BOOK_DATA) return global.GRADE1S_BOOK_DATA;
    if (global.GRADE3M_BOOK_DATA) return global.GRADE3M_BOOK_DATA;
    if (global.GRADE1M_BOOK_DATA) return global.GRADE1M_BOOK_DATA;
    if (global.GRADE6_BOOK_DATA) return global.GRADE6_BOOK_DATA;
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
    if (q.gradeId === 'g1m' || (q.lessonId && q.lessonId.indexOf('g1m') === 0) || (q.chapterId && q.chapterId.indexOf('g1m') === 0)) {
      return 'g1m';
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
  const cloudSyncMeta = { syncedOwner: '', syncedBooks: {} };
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

  function pushDraftToCloud(draftObj, immediate) {
    const db = getFirestoreDb();
    const owner = getCloudOwnerKey();
    if (!db || !owner || !draftObj || !draftObj.bookId) return;
    const docId = owner + '__draft_' + draftObj.bookId;
    const doWrite = function () {
      try {
        db.collection(CLOUD_COLLECTION).doc(docId).set(draftObj).catch(function (err) {
          console.warn('ExamBuilder cloud draft write warning:', err);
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
    const db = getFirestoreDb();
    const owner = getCloudOwnerKey();
    if (!db || !owner || !Array.isArray(list)) return;
    const docId = owner + '__archive';
    try {
      db.collection(CLOUD_COLLECTION).doc(docId).set({
        entries: list,
        updatedAt: Date.now()
      }).catch(function (err) {
        console.warn('ExamBuilder cloud archive write warning:', err);
      });
    } catch (e) { /* ignore */ }
  }

  async function syncFromCloud(forceRefresh, targetBookId) {
    const db = getFirestoreDb();
    const owner = getCloudOwnerKey();
    if (!db || !owner) return false;
    const bid = targetBookId || state.bookId;
    if (!forceRefresh && cloudSyncMeta.syncedOwner === owner && cloudSyncMeta.syncedBooks[bid]) {
      return false;
    }
    cloudSyncMeta.syncedOwner = owner;
    cloudSyncMeta.syncedBooks[bid] = true;
    let changed = false;

    try {
      // 1. مزامنة الأرشيف السحابي ودمجه مع المحلي
      const archDoc = await db.collection(CLOUD_COLLECTION).doc(owner + '__archive').get();
      if (archDoc && archDoc.exists) {
        const data = archDoc.data() || {};
        const cloudEntries = Array.isArray(data.entries) ? data.entries : [];
        if (cloudEntries.length) {
          const localEntries = readArchive();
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
          if (merged.length !== localEntries.length || JSON.stringify(merged) !== JSON.stringify(localEntries)) {
            try { localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
            changed = true;
          }
        }
      }
    } catch (e) {
      console.warn('ExamBuilder cloud archive pull warning:', e);
    }

    try {
      // 2. مزامنة مسودة الكتاب النشط إذا كانت السحابة أحدث أو المحلي فارغ
      const draftDoc = await db.collection(CLOUD_COLLECTION).doc(owner + '__draft_' + bid).get();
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

    if (changed) {
      updateBadge();
      if (state.container) render();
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
      if (!raw) return;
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
          state.options = Object.assign({ includeAnswerKey: true, groupByType: true, essaySectionTitle: '', essayChooseOne: false }, parsed.options, loadFontPrefs());
        }
        if (parsed.autoGen) state.autoGen = Object.assign({}, state.autoGen, parsed.autoGen);
        if (Array.isArray(parsed.questions)) {
          const bidIsSec = isSecondaryBook(bid);
          state.questions = parsed.questions.filter(function (q) {
            return isSecondaryBook(inferQuestionBookId(q)) === bidIsSec;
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

  function setBook(bookId) {
    if (!BOOK_PRESETS[bookId] || state.bookId === bookId) return;
    saveDraft();
    loadDraft(bookId);
    render();
    syncFromCloud(false, bookId);
    const utils = getUtils();
    if (utils) utils.showToast('تم التحويل إلى اختبارات ' + getPreset(bookId).label, 'info', isSecondaryBook(bookId));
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
    const rCount = Math.max(2, Math.min(10, rightArr.length || Number(q.rowCount) || 4));
    while (rightArr.length < rCount) rightArr.push('');
    if (rightArr.length > rCount) rightArr.length = rCount;

    const leftArr = Array.isArray(q.leftItems) ? q.leftItems.slice() : [];
    const lCount = rCount + 1;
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
    q.rightItems = rightArr;
    q.leftItems = leftArr;
    q.matches = matches;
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
      copy.marks = copy.type === 'matching' ? copy.rightItems.length : (copy.type === 'essay' ? 2 : 1);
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
      const rows = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(val, 4))));
      state.autoGen.matchingRows = rows;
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
    const targetRows = Math.max(2, Math.min(10, Number(rowCount) || 4));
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
        q: 'زاوج بين فقرات العمود (أ) وما يناسبها من العمود (ب) بوضع رقم الفقرة في عمود الإجابة:',
        rowCount: rItems.length,
        rightItems: rItems,
        leftItems: shuffled.leftItems,
        matches: shuffled.matches,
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
    const targetMatchingRows = Math.max(2, Math.min(10, Number(state.autoGen.matchingRows) || 4));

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
    if (key === 'includeLogo' || key === 'includeTeacher' || key === 'includePrincipal') {
      state.header[key] = !!val;
    } else if (key === 'customLogoDataUrl') {
      state.header.customLogoDataUrl = val ? String(val) : '';
    } else {
      state.header[key] = isSec ? utils.toWesternDigits(val) : utils.toEasternDigits(val);
    }
    saveDraft();
    if (state.showPreview) renderPreviewOnly();
  }

  function uploadSchoolLogo(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    resizeImageFile(file, 320, function (dataUrl) {
      state.header.customLogoDataUrl = dataUrl;
      state.header.includeLogo = true;
      saveDraft();
      render();
      const utils = getUtils();
      if (utils) utils.showToast('✓ تم تحديث شعار المدرسة وحفظه تلقائياً.', 'success', isSecondaryBook());
    });
  }

  function resetSchoolLogo() {
    state.header.customLogoDataUrl = '';
    saveDraft();
    render();
    const utils = getUtils();
    if (utils) utils.showToast('تمت استعادة الشعار الافتراضي للمنصة.', 'info', isSecondaryBook());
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
    state.options[key] = !!val;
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
    } else if (key === 'pageMargin') {
      state.options.pageMargin = MARGIN_LEVELS.indexOf(val) !== -1 ? val : 'normal';
    } else if (key === 'stepMargin') {
      const curIdx = Math.max(0, MARGIN_LEVELS.indexOf(state.options.pageMargin || 'normal'));
      const nextIdx = Math.max(0, Math.min(MARGIN_LEVELS.length - 1, curIdx + (Number(val) || 0)));
      state.options.pageMargin = MARGIN_LEVELS[nextIdx];
    } else if (key === 'resetFont') {
      Object.assign(state.options, FONT_DEFAULTS);
    } else if (key === 'mathFontStyle') {
      state.options.mathFontStyle = (['normal', 'bold', 'italic', 'bold-italic'].indexOf(val) !== -1) ? val : 'normal';
    } else if (key === 'mathFontScope') {
      state.options.mathFontScope = (val === 'math' || val === 'all') ? val : 'all';
    }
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
    const lCount = rCount + 1;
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
  }

  function setCustomMatchingRows(val) {
    syncCustomMatchingDraftFromDom();
    const utils = getUtils();
    const n = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(val, 4))));
    state.customMatchingRows = n;
    while (state.customMatchingRight.length < n) state.customMatchingRight.push('');
    if (state.customMatchingRight.length > n) state.customMatchingRight.length = n;
    while (state.customMatchingLeft.length < n + 1) state.customMatchingLeft.push('');
    if (state.customMatchingLeft.length > n + 1) state.customMatchingLeft.length = n + 1;
    const used = new Set();
    const nextMatches = [];
    for (let i = 0; i < n; i++) {
      let m = Number(state.customMatchingMatches[i]);
      if (!Number.isInteger(m) || m < 0 || m >= n + 1 || used.has(m)) {
        m = 0;
        while (m < n + 1 && used.has(m)) m++;
      }
      used.add(m);
      nextMatches.push(m);
    }
    state.customMatchingMatches = nextMatches;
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
    if (utils) utils.showToast('🔀 تم خلط ترتيب فقرات العمود الثاني وتحديث أرقام الإجابة تلقائياً.', 'info', isSecondaryBook());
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
  }

  function setEditMatchingRows(idx, val) {
    const q = state.questions[idx];
    if (!q || q.type !== 'matching') return;
    syncEditMatchingFromDom(idx);
    const utils = getUtils();
    const n = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(val, 4))));
    while (q.rightItems.length < n) q.rightItems.push('');
    if (q.rightItems.length > n) q.rightItems.length = n;
    while (q.leftItems.length < n + 1) q.leftItems.push('');
    if (q.leftItems.length > n + 1) q.leftItems.length = n + 1;
    q.rowCount = n;
    normalizeMatchingQuestion(q);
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
      q.lines = Math.max(2, Math.min(6, Math.round(utils.toWesternNumber(linesEl && linesEl.value, 3))));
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
    state.customMatchingPrompt = 'زاوج بين فقرات العمود (أ) وما يناسبها من العمود (ب) بوضع رقم الفقرة في عمود الإجابة:';
    state.customMatchingAutoShuffle = true;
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
    const defaultMark = t === 'matching' ? state.customMatchingRows : (t === 'essay' ? 2 : 1);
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
      newQ.rightItems = rItems;
      newQ.leftItems = finalLeft;
      newQ.matches = matches;
      normalizeMatchingQuestion(newQ);
    } else {
      newQ.ans = utils.formatMathExponents(normDigits(document.getElementById('eb-cust-ans').value.trim()), isSec);
      newQ.lines = Math.max(2, Math.min(6, Math.round(utils.toWesternNumber(document.getElementById('eb-cust-lines').value, 3))));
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
  function readArchive() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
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
    state.options = Object.assign({ includeAnswerKey: true, groupByType: true }, entry.options || {});
    state.questions = Array.isArray(entry.questions) ? JSON.parse(JSON.stringify(entry.questions)) : [];
    state.editingIndex = -1;
    saveDraft();
    render();
    utils.showToast('تم فتح الاختبار المؤرشف: ' + entry.title, 'info', isSecondaryBook());
  }

  function deleteArchivedExam(id) {
    if (global.confirm && !global.confirm('هل تريد حذف هذا الاختبار من الأرشيف نهائياً؟')) return;
    writeArchive(readArchive().filter(function (e) { return e.id !== id; }));
    render();
  }

  function toggleArchivePanel() {
    state.showArchive = !state.showArchive;
    render();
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
    const cloudConnected = !!(getFirestoreDb() && getCloudOwnerKey());
    return '<div class="eb-card eb-archive-card">' +
      '<div class="eb-card-header"><h3>🗂️ أرشيف الاختبارات (' + dNum(list.length) + ')' + (cloudConnected ? ' <span style="font-size:0.75rem;color:#059669;font-weight:700;">☁️ متزامن سحابياً</span>' : '') + '</h3>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      (cloudConnected ? '<button type="button" class="nav-btn" onclick="window.ExamBuilder.syncFromCloud(true)">🔄 تحديث السحابة</button>' : '') +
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

  function renderPreviewOnly() {
    const el = document.getElementById('eb-live-preview-box');
    if (el && global.ExamExporter) {
      el.innerHTML = global.ExamExporter.buildExamPreviewHTML(getExamPayload(), { forPrint: false });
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

  function render(container) {
    if (container) state.container = container;
    if (!state.container) return;

    const utils = getUtils();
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

    const previewHtml = (state.showPreview && global.ExamExporter)
      ? global.ExamExporter.buildExamPreviewHTML(getExamPayload(), { forPrint: false })
      : '';

    const html = `
      <div class="eb-wrapper" dir="rtl">
        <!-- ترويسة منشئ الاختبارات واختيار النمط -->
        <div class="eb-hero-banner">
          <div>
            <div class="qb-grade-switcher" role="group" aria-label="اختيار الصف الدراسي للاختبار">
              ${['g3s', 'g2s', 'g1s', 'g3m', 'g1m', 'g6'].map(function (bid) {
                const cfg = BOOK_PRESETS[bid];
                const hasData = bid === 'g3s'
                  ? !!global.GRADE3S_BOOK_DATA
                  : (bid === 'g2s'
                  ? !!global.GRADE2S_BOOK_DATA
                  : (bid === 'g1s'
                  ? !!global.GRADE1S_BOOK_DATA
                  : (bid === 'g3m' ? !!global.GRADE3M_BOOK_DATA : (bid === 'g1m' ? !!global.GRADE1M_BOOK_DATA : !!global.GRADE6_BOOK_DATA))));
                if (!hasData) return '';
                return '<button type="button" class="qb-grade-btn ' + (state.bookId === bid ? 'active' : '') +
                  '" onclick="window.ExamBuilder.setBook(\'' + bid + '\')">📘 ' + utils.escapeHtml(cfg.label) + '</button>';
              }).join('')}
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
                <label>مسائل مقالية (درجتان):</label>
                <input type="text" value="${dNum(state.autoGen.essayCount)}"
                  onchange="window.ExamBuilder.setAutoCount('essayCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                ${!isUserApproved() ? '<span class="eb-cap-hint">🔒 حد المعاينة: ' + dNum(5) + ' أسئلة</span>' : '<span class="eb-unlimited-hint">🌟 غير محدود</span>'}
              </div>
              <div class="eb-count-box">
                <label>سؤال مزاوجة (عدد الأسئلة):</label>
                <input type="text" value="${dNum(state.autoGen.matchingCount || 0)}"
                  onchange="window.ExamBuilder.setAutoCount('matchingCount', this.value); this.value = ${isSec ? "window.ArabicUtils.toWesternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))" : "window.ArabicUtils.toEasternDigits(Math.max(0, window.ArabicUtils.toWesternNumber(this.value, 0)))"}">
                <span class="eb-unlimited-hint">🔗 العمود الثاني يزيد بفقرة تلقائياً</span>
              </div>
              <div class="eb-count-box">
                <label>عدد صفوف المزاوجة (الأيمن):</label>
                <input type="number" min="2" max="10" value="${Number(state.autoGen.matchingRows) || 4}"
                  onchange="window.ExamBuilder.setAutoCount('matchingRows', this.value)">
                <span class="eb-unlimited-hint">العمود الأيسر: ${dNum((Number(state.autoGen.matchingRows) || 4) + 1)} صفوف (بدون ترقيم)</span>
              </div>
              <button type="button" class="nav-btn primary eb-gen-btn" onclick="window.ExamBuilder.generateBalancedExam()">
                ⚡ توليد الاختبار تلقائياً
              </button>
            </div>
          </div>
        </div>

        <!-- تحرير الترويسة الرسمية وخيارات الورقة -->
        <div class="eb-card">
          <div class="eb-card-header">
            <h3>🏛️ إعدادات الترويسة الرسمية وبيانات ورقة الاختبار</h3>
            <span class="eb-hint">${isSec ? 'جميع الأرقام تحوّل تلقائياً إلى الأرقام الإنجليزية المعتمدة (0-9)' : 'جميع الأرقام تحوّل تلقائياً إلى الأرقام العربية المشرقية (٠-٩)'}</span>
          </div>
          <div class="eb-header-form">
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
              <label>ترويسة القسم المقالي (اختياري):</label>
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <input type="text" style="flex:1; min-width:220px;" placeholder="أجب عن المسائل الآتية موضحاً خطوات الحل:" value="${utils.escapeHtml(dNum(state.options.essaySectionTitle || ''))}" onchange="window.ExamBuilder.updateOptionField('essaySectionTitle', this.value)">
                <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.updateOptionField('essaySectionTitle', 'حل أحد السؤالين التاليين:'); window.ExamBuilder.updateOptionField('essayChooseOne', true);">✨ حل أحد السؤالين التاليين</button>
              </div>
            </div>
          </div>

          <div class="eb-logo-picker">
            <img class="eb-logo-preview" src="${utils.escapeHtml(state.header.customLogoDataUrl || 'assets/img/my_logo.png')}" alt="شعار المدرسة المعتمد">
            <div class="eb-logo-picker-info">
              <strong>شعار المدرسة في الترويسة الرسمية:</strong>
              <span>${state.header.customLogoDataUrl ? 'شعار مخصص مرفوع من المستخدم (محفوظ تلقائياً)' : 'الشعار الافتراضي للمنصة — يمكنك رفع شعار مدرستك الخاص'}</span>
              <div class="eb-logo-picker-actions">
                <label class="qb-act-btn" style="cursor:pointer;">
                  🖼️ رفع / تغيير شعار المدرسة
                  <input type="file" accept="image/*" style="display:none;" onchange="window.ExamBuilder.uploadSchoolLogo(this)">
                </label>
                ${state.header.customLogoDataUrl ? '<button type="button" class="qb-act-btn" onclick="window.ExamBuilder.resetSchoolLogo()">🔄 استعادة الشعار الافتراضي</button>' : ''}
              </div>
            </div>
          </div>

          <div class="eb-math-font-box">
            <div class="eb-math-font-hdr">
              <strong>📐 إعدادات خط الرياضيات في الاختبار (خطوط رياضيات فقط)</strong>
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
          </div>

          <div class="eb-options-row">
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.header.includeLogo !== false ? 'checked' : ''} onchange="window.ExamBuilder.updateHeaderField('includeLogo', this.checked)">
              <span>تضمين شعار المدرسة في الترويسة</span>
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
            <span class="eb-sum-pill total">الدرجة الكلية: <strong>${utils.escapeHtml(utils.formatMark(totalMarks, isSec))}</strong></span>
          </div>
          <div class="eb-export-actions">
            <button type="button" class="nav-btn" onclick="window.ExamBuilder.togglePreview()">
              ${state.showPreview ? '🔼 إخفاء معاينة A4' : '👁️ معاينة ورقة الاختبار (A4)'}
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

        ${state.showArchive ? renderArchivePanel(utils, isSec) : ''}

        <!-- معاينة ورقة الاختبار A4 الحية -->
        ${state.showPreview ? '<div class="eb-preview-shell"><div class="eb-preview-title">👁️ معاينة حية لورقة الاختبار (حجم A4 — اتجاه RTL)</div><div id="eb-live-preview-box" class="exam-a4-preview">' + previewHtml + '</div></div>' : ''}

        <!-- قائمة تحرير وترتيب أسئلة الاختبار -->
        <div class="eb-card">
          <div class="eb-card-header">
            <h3>🛠️ تحرير وترتيب أسئلة الاختبار المختارة (${dNum(state.questions.length)})</h3>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="nav-btn primary" onclick="window.ExamBuilder.toggleCustomModal(true)">✏️ إضافة سؤال مخصص جديد</button>
              <button type="button" class="nav-btn" style="border-color:#2563eb;color:#1d4ed8;" onclick="window.ExamBuilder.toggleCustomModal(true, 'matching')">🔗 إضافة سؤال مزاوجة</button>
              <button type="button" class="nav-btn" onclick="window.Platform && window.Platform.switchView('question-bank')">🏦 استعراض بنك الأسئلة</button>
              <button type="button" class="nav-btn" style="color:#dc2626;" onclick="window.ExamBuilder.clearExam()">🗑️ تفريغ الاختبار</button>
            </div>
          </div>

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
    const rItems = opts.rightItems || [];
    const lItems = opts.leftItems || [];
    const matches = opts.matches || [];
    const rCount = rItems.length;
    const lCount = lItems.length;

    const rowsHtml = [];
    for (let r = 0; r < lCount; r++) {
      const hasRight = r < rCount;
      const rightVal = hasRight ? utils.stripMathToInputText(rItems[r] || '', isSec) : '';
      const leftVal = utils.stripMathToInputText(lItems[r] || '', isSec);
      const matchIdx = hasRight ? (Number(matches[r]) || 0) : -1;

      const rightNumCell = hasRight
        ? '<td class="eb-match-num-cell">' + dNum(r + 1) + '</td>'
        : '<td class="eb-match-num-cell eb-match-empty-cell">—</td>';

      const rightTextCell = hasRight
        ? '<td><input id="' + prefix + '-mr-' + r + '" type="text" placeholder="فقرة العمود الأيمن ' + dNum(r + 1) + '..." value="' + utils.escapeHtml(rightVal) + '" required></td>'
        : '<td class="eb-match-empty-cell"><span>(فارغ — العمود الثاني يزيد بفقرة عن الأول)</span></td>';

      const matchSelectCell = hasRight
        ? '<td><select id="' + prefix + '-mm-' + r + '" title="الفقرة المطابقة في العمود الثاني">' +
          lItems.map(function (lv, j) {
            const plain = utils.stripMathToInputText(lv || '', isSec).trim();
            const label = plain ? plain.slice(0, 42) : ('فقرة ' + dNum(j + 1) + ' من العمود (ب)');
            return '<option value="' + j + '" ' + (matchIdx === j ? 'selected' : '') + '>' + utils.escapeHtml(label) + '</option>';
          }).join('') +
          '</select></td>'
        : '<td class="eb-match-empty-cell"><span>عمود أوسط لرقم الإجابة</span></td>';

      const leftTextCell =
        '<td><input id="' + prefix + '-ml-' + r + '" type="text" placeholder="' +
        (r === lCount - 1 ? 'فقرة زائدة في العمود الثاني (بدون ترقيم)...' : 'فقرة العمود الثاني (بدون ترقيم في الورقة)...') +
        '" value="' + utils.escapeHtml(leftVal) + '" oninput="window.ExamBuilder.refreshMatchSelects(\'' + prefix + '\')" required></td>';

      rowsHtml.push('<tr>' + rightNumCell + rightTextCell + matchSelectCell + leftTextCell + '</tr>');
    }

    return `
      <div class="eb-match-editor-box">
        <div class="eb-match-toolbar">
          <div class="eb-field" style="max-width:220px; margin:0;">
            <label>عدد صفوف العمود الأيمن:</label>
            <input id="${prefix}-match-rows" type="number" min="2" max="10" value="${rCount}" onchange="${opts.onRowsChange}">
          </div>
          <span class="eb-match-rule-pill">العمود الأيمن: <strong>${dNum(rCount)}</strong> (مرقّم فقط) • عمود أوسط لرقم الإجابة • العمود الأيسر: <strong>${dNum(lCount)}</strong> (صف زيادة، بدون ترقيم)</span>
          <button type="button" class="qb-act-btn" onclick="${opts.onShuffle}">🔀 خلط ترتيب العمود الثاني</button>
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
                <th>العمود الأول / الأيمن (مرقّم)</th>
                <th style="width:200px;">الإجابة الصحيحة (تطابق من العمود الثاني)</th>
                <th>العمود الثاني / الأيسر (بدون ترقيم في الاختبار)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml.join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMatchingPreviewSnippet(q, qIsSec, qDNum, utils) {
    const rItems = Array.isArray(q.rightItems) ? q.rightItems : [];
    const lItems = Array.isArray(q.leftItems) ? q.leftItems : [];
    const matches = Array.isArray(q.matches) ? q.matches : [];
    const leftToRight = {};
    matches.forEach(function (lIdx, rIdx) { leftToRight[lIdx] = rIdx + 1; });

    const rows = lItems.map(function (lTxt, idx) {
      const hasR = idx < rItems.length;
      const ansNum = leftToRight[idx];
      return (
        '<tr>' +
        '<td class="eb-mp-num">' + (hasR ? qDNum(idx + 1) : '') + '</td>' +
        '<td class="eb-mp-right">' + (hasR ? utils.renderMathHtml(rItems[idx], qIsSec) : '') + '</td>' +
        '<td class="eb-mp-mid">(' + (ansNum ? '<strong style="color:#047857;">' + qDNum(ansNum) + '</strong>' : '&nbsp;&nbsp;') + ')</td>' +
        '<td class="eb-mp-left">' + utils.renderMathHtml(lTxt, qIsSec) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="eb-q-match-preview">' +
      '<table class="eb-mp-tbl" dir="rtl">' +
      '<thead><tr><th style="width:38px;">م</th><th>العمود (أ)</th><th style="width:78px;">رقم الإجابة</th><th>العمود (ب)</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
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
          onRowsChange: 'window.ExamBuilder.setEditMatchingRows(' + idx + ', this.value)',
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
          <div style="display:flex; gap:8px; margin-top:10px;">
            <button type="submit" class="nav-btn primary">💾 حفظ التعديل</button>
            <button type="button" class="nav-btn" onclick="window.ExamBuilder.toggleEdit(${idx})">إلغاء</button>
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
            <span class="eb-drag-handle" title="اسحب لإعادة الترتيب">⠿</span>
            <span class="q-badge">س ${qDNum(idx + 1)}</span>
            <span class="qb-pill chapter-pill">${utils.escapeHtml(qDNum((q.chapterNumber || '') + ' • ' + (q.lessonTitle || '')))}</span>
            <span class="qb-pill">${utils.escapeHtml(typeLabel)}</span>
          </div>
          <div class="eb-q-card-controls">
            <label class="eb-inline-mark">
              <span>الدرجة:</span>
              <input type="text" value="${utils.escapeHtml(utils.formatMarkShort(q.marks !== undefined ? q.marks : 1, qIsSec))}"
                onchange="window.ExamBuilder.updateQuestionMark(${idx}, this.value)">
            </label>
            <button type="button" class="qb-act-btn" title="تحريك لأعلى" onclick="window.ExamBuilder.moveQuestion(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>⬆️</button>
            <button type="button" class="qb-act-btn" title="تحريك لأسفل" onclick="window.ExamBuilder.moveQuestion(${idx}, 1)" ${idx === state.questions.length - 1 ? 'disabled' : ''}>⬇️</button>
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
      ? (state.customMatchingPrompt || 'زاوج بين فقرات العمود (أ) وما يناسبها من العمود (ب) بوضع رقم الفقرة في عمود الإجابة:')
      : '';
    const defaultMarks = t === 'matching'
      ? dNum(state.customMatchingRows)
      : (t === 'essay' ? (isSec ? '2' : '٢') : (isSec ? '1' : '١'));

    return `
      <form class="eb-custom-form" onsubmit="window.ExamBuilder.saveCustomQuestion(event)">
        <div class="eb-card-header" style="margin-bottom:10px;">
          <h4>✏️ إضافة سؤال مخصص جديد</h4>
          <button type="button" class="qb-act-btn" onclick="window.ExamBuilder.toggleCustomModal(false)">✖️ إغلاق</button>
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
            onRowsChange: 'window.ExamBuilder.setCustomMatchingRows(this.value)',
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
    function tryBind() {
      if (bound) return;
      if (global.FirebaseAuthManager && typeof global.FirebaseAuthManager.onAuthStateChanged === 'function') {
        bound = true;
        global.FirebaseAuthManager.onAuthStateChanged(function () {
          syncFromCloud(false, state.bookId);
        });
        syncFromCloud(false, state.bookId);
      }
    }
    tryBind();
    if (!bound && typeof global.addEventListener === 'function') {
      global.addEventListener('DOMContentLoaded', tryBind);
      setTimeout(tryBind, 1200);
    }
  })();

  global.ExamBuilder = {
    render: render,
    setBook: setBook,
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
    generateBalancedExam: generateBalancedExam,
    updateHeaderField: updateHeaderField,
    uploadSchoolLogo: uploadSchoolLogo,
    resetSchoolLogo: resetSchoolLogo,
    uploadEditQuestionImage: uploadEditQuestionImage,
    removeEditQuestionImage: removeEditQuestionImage,
    uploadCustomQuestionImage: uploadCustomQuestionImage,
    clearCustomQuestionImage: clearCustomQuestionImage,
    updateOptionField: updateOptionField,
    updateFontOption: updateFontOption,
    archiveCurrentExam: archiveCurrentExam,
    restoreArchivedExam: restoreArchivedExam,
    deleteArchivedExam: deleteArchivedExam,
    toggleArchivePanel: toggleArchivePanel,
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
    shuffleCustomMatching: shuffleCustomMatching,
    setEditMatchingRows: setEditMatchingRows,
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
