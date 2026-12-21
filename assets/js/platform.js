/**
 * ==========================================================================
 * منصة الرائد التعليمية الذكية للرياضيات | أ. محمد عبدالله جمعة
 * Core Web Platform Controller & Interactive Logic
 * ==========================================================================
 */

(function () {
  'use strict';

  const NAV_STORAGE_KEY = 'alraed_platform_nav_v1';
  const QUIZ_SESSION_KEY = 'alraed_platform_quiz_v1';
  const VALID_VIEWS = new Set(['ixl-home', 'ixl-grade', 'cockpit', 'question-bank', 'exam-builder', 'visual-tree', 'suites', 'vault', 'builder', 'subject-hub']);
  const VALID_TABS = new Set(['prep', 'summary', 'explain', 'worksheet', 'tools', 'quiz', 'downloads']);

  let pendingScrollRestore = null;
  let scrollSaveTimer = null;

  // Global State
  const state = {
    activeSubject: 'math',
    activeGradeId: null,
    currentLessonId: 'g6-t1-c1-l1',
    selectedPlaceholder: null, // { subjectId, gradeId, termId }
    builderPrefill: null, // { subjectId, gradeId, termId }
    activeView: 'ixl-home', // 'ixl-home' | 'ixl-grade' | 'cockpit' | 'question-bank' | 'exam-builder' | 'visual-tree' | 'suites' | 'vault' | 'builder' | 'subject-hub'
    activeLessonTab: 'prep', // 'prep' | 'summary' | 'explain' | 'worksheet' | 'tools' | 'quiz' | 'downloads'
    termFilter: 'all',
    searchQuery: '',
    quizScores: {}, // lessonId -> { answeredCount, correctCount, userAnswers: {} }
    expandedNodes: new Set(['elementary', 'g6', 'g6-term1', 'g6-nafis', 'g6-t1-c1'])
  };

  function getCurrentScrollY() {
    try {
      const winY = (typeof window !== 'undefined' && typeof window.scrollY === 'number') ? window.scrollY : 0;
      const docY = (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.scrollTop === 'number')
        ? document.documentElement.scrollTop
        : 0;
      return Math.max(0, Math.round(Math.max(winY, docY)));
    } catch (e) {
      return 0;
    }
  }

  function parseHashState() {
    const out = {};
    try {
      if (typeof window === 'undefined' || !window.location) return out;
      const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
      const rawSearch = String(window.location.search || '').replace(/^\?/, '').trim();
      const parseParams = function (raw) {
        if (!raw || raw.indexOf('=') === -1) return;
        const params = new URLSearchParams(raw);
        const sub = params.get('subject');
        const v = params.get('view');
        const l = params.get('lesson');
        const t = params.get('tab');
        const sv = params.get('solve');
        if (sub && window.SubjectsRegistry) out.activeSubject = window.SubjectsRegistry.getSubject(sub).id;
        if (v && VALID_VIEWS.has(v)) out.activeView = v;
        if (l) out.currentLessonId = l;
        if (t && VALID_TABS.has(t)) out.activeLessonTab = t;
        else if (t === 'socratic') out.activeLessonTab = 'prep';
        if (sv === 'photo' || sv === 'qr') out.solveMode = sv;
      };
      parseParams(rawSearch);
      parseParams(rawHash);
    } catch (e) {}
    return out;
  }

  function syncUrlHash() {
    try {
      if (typeof window === 'undefined' || !window.location) return;
      const params = new URLSearchParams();
      if (state.activeSubject && state.activeSubject !== 'math') params.set('subject', state.activeSubject);
      params.set('view', state.activeView || 'cockpit');
      if (state.activeView === 'cockpit') {
        if (state.currentLessonId) params.set('lesson', state.currentLessonId);
        if (state.activeLessonTab) params.set('tab', state.activeLessonTab);
      }
      const nextHash = '#' + params.toString();
      if (window.location.hash === nextHash) return;
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.location.hash = nextHash;
      }
    } catch (e) {}
  }

  function savePlatformState(opts) {
    const options = opts || {};
    try {
      if (typeof localStorage !== 'undefined') {
        const y = typeof options.scrollY === 'number' ? options.scrollY : getCurrentScrollY();
        const isDark = (typeof document !== 'undefined' && document.body && document.body.getAttribute('data-theme') === 'dark');
        const payload = {
          activeSubject: state.activeSubject || 'math',
          activeView: state.activeView,
          currentLessonId: state.currentLessonId,
          activeLessonTab: state.activeLessonTab,
          termFilter: state.termFilter,
          expandedNodes: Array.from(state.expandedNodes),
          theme: isDark ? 'dark' : 'light',
          scrollY: y,
          savedAt: Date.now()
        };
        localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(payload));
      }
    } catch (e) {}
    if (options.updateHash !== false) {
      syncUrlHash();
    }
  }

  function saveQuizScores() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify(state.quizScores || {}));
      }
      if (window.IXLDirectory && typeof window.IXLDirectory.recordSkillScore === 'function') {
        Object.keys(state.quizScores || {}).forEach(lid => {
          const rec = state.quizScores[lid];
          if (rec && rec.answeredCount > 0) {
            const pct = Math.round((rec.correctCount / rec.answeredCount) * 100);
            window.IXLDirectory.recordSkillScore(lid, pct);
          }
        });
      }
    } catch (e) {}
  }

  function restoreQuizScores() {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const raw = sessionStorage.getItem(QUIZ_SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.quizScores = parsed;
      }
    } catch (e) {}
  }

  function syncNavDomClasses() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.view-tab-btn').forEach(b => {
      if (b && b.dataset) {
        b.classList.toggle('active', b.dataset.view === state.activeView);
      }
    });
    document.querySelectorAll('.term-tab-btn').forEach(b => {
      if (b && b.dataset) {
        b.classList.toggle('active', b.dataset.term === state.termFilter);
      }
    });
  }

  function restorePlatformState() {
    restoreQuizScores();
    let saved = null;
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(NAV_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') saved = parsed;
        }
      }
    } catch (e) {}

    const hashState = parseHashState();
    const lessonsMap = (window.CURRICULUM_DATA && window.CURRICULUM_DATA.lessons) || {};

    if (saved) {
      if (saved.activeSubject && window.SubjectsRegistry) {
        state.activeSubject = window.SubjectsRegistry.getSubject(saved.activeSubject).id;
      }
      if (saved.activeView && VALID_VIEWS.has(saved.activeView)) {
        state.activeView = saved.activeView;
      }
      if (saved.currentLessonId && lessonsMap[saved.currentLessonId]) {
        state.currentLessonId = saved.currentLessonId;
      }
      if (saved.activeLessonTab && VALID_TABS.has(saved.activeLessonTab)) {
        state.activeLessonTab = saved.activeLessonTab;
      } else if (saved.activeLessonTab === 'socratic') {
        state.activeLessonTab = 'prep';
      }
      if (saved.termFilter && (saved.termFilter === 'all' || saved.termFilter === 'term1' || saved.termFilter === 'term2' || saved.termFilter === 'nafis')) {
        state.termFilter = saved.termFilter;
      }
      if (Array.isArray(saved.expandedNodes) && saved.expandedNodes.length) {
        state.expandedNodes = new Set(saved.expandedNodes);
      }
      if (saved.theme === 'dark' && typeof document !== 'undefined' && document.body) {
        document.body.setAttribute('data-theme', 'dark');
      } else if (saved.theme === 'light' && typeof document !== 'undefined' && document.body) {
        document.body.removeAttribute('data-theme');
      }
    }

    // URL hash takes precedence for deep links / browser navigation
    let hashChangedLocation = false;
    if (hashState.activeView && VALID_VIEWS.has(hashState.activeView)) {
      if (saved && saved.activeView !== hashState.activeView) hashChangedLocation = true;
      state.activeView = hashState.activeView;
    }
    if (hashState.activeSubject) {
      state.activeSubject = hashState.activeSubject;
    }
    if (hashState.currentLessonId && lessonsMap[hashState.currentLessonId]) {
      if (saved && saved.currentLessonId !== hashState.currentLessonId) hashChangedLocation = true;
      state.currentLessonId = hashState.currentLessonId;
    }
    if (hashState.activeLessonTab && VALID_TABS.has(hashState.activeLessonTab)) {
      if (saved && saved.activeLessonTab !== hashState.activeLessonTab) hashChangedLocation = true;
      state.activeLessonTab = hashState.activeLessonTab;
    }

    // Always ensure ancestors of currentLessonId are expanded in the sidebar tree
    if (state.currentLessonId && state.currentLessonId.startsWith('chem-') && (!hashState.activeSubject || state.activeSubject === 'science')) {
      state.activeSubject = 'chemistry';
    }
    const p = findLessonPath(state.currentLessonId);
    if (p) {
      state.expandedNodes.add(p.stage.id);
      state.expandedNodes.add(p.grade.id);
      state.expandedNodes.add(p.termKey);
      state.expandedNodes.add(p.chapter.id);
    }

    if (!hashChangedLocation && saved && typeof saved.scrollY === 'number' && saved.scrollY > 40) {
      pendingScrollRestore = saved.scrollY;
    } else {
      pendingScrollRestore = null;
    }

    const initialSolveMode = hashState.solveMode || '';
    if (initialSolveMode) {
      setTimeout(() => {
        if (window.PhotoSolver && typeof window.PhotoSolver.open === 'function') {
          window.PhotoSolver.open(initialSolveMode === 'qr' ? 'qr' : 'camera');
        }
      }, 120);
    }

    syncNavDomClasses();
  }

  function applyPendingScrollRestore(keepPendingIfGated) {
    if (typeof pendingScrollRestore !== 'number' || pendingScrollRestore <= 0) return;
    if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
    const targetY = pendingScrollRestore;
    const doScroll = () => {
      try { window.scrollTo(0, targetY); } catch (e) {}
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(doScroll);
    } else {
      doScroll();
    }
    setTimeout(() => {
      doScroll();
      if (!keepPendingIfGated) {
        pendingScrollRestore = null;
      }
    }, 120);
  }

  function isSecondaryLesson(lessonOrId) {
    if (typeof lessonOrId === 'boolean') return lessonOrId;
    if (!lessonOrId) return false;
    if (window.ArabicUtils && typeof window.ArabicUtils.isSecondaryStage === 'function') {
      if (window.ArabicUtils.isSecondaryStage(lessonOrId)) return true;
      if (typeof window.ArabicUtils.isPrimaryOrMiddleStage === 'function' && window.ArabicUtils.isPrimaryOrMiddleStage(lessonOrId)) {
        return false;
      }
    }
    if (typeof lessonOrId === 'string') {
      return lessonOrId.startsWith('g1s') || lessonOrId.startsWith('g2s') || lessonOrId.startsWith('g3s') || lessonOrId === 'secondary';
    }
    const lid = String(lessonOrId.id || '');
    const gid = String(lessonOrId.gradeId || '');
    return !!(
      lid.startsWith('g1s') || lid.startsWith('g2s') || lid.startsWith('g3s') ||
      gid === 'g1s' || gid === 'g2s' || gid === 'g3s' ||
      lessonOrId.stageId === 'secondary'
    );
  }

  function isCurrentSecondary() {
    if (state.activeView === 'question-bank') {
      return !!(window.QuestionBank && window.QuestionBank.getCurrentBookId && isSecondaryLesson(window.QuestionBank.getCurrentBookId()));
    }
    if (state.activeView === 'exam-builder') {
      return !!(window.ExamBuilder && window.ExamBuilder.getCurrentBookId && isSecondaryLesson(window.ExamBuilder.getCurrentBookId()));
    }
    if (state.activeView === 'cockpit') {
      const lesson = (window.CURRICULUM_DATA && window.CURRICULUM_DATA.lessons && window.CURRICULUM_DATA.lessons[state.currentLessonId]) || null;
      return isSecondaryLesson(lesson || state.currentLessonId);
    }
    return false;
  }

  function fmtStageDigits(val, isSec) {
    if (val === null || val === undefined) return '';
    const sec = typeof isSec === 'boolean' ? isSec : isSecondaryLesson(isSec);
    if (window.ArabicUtils && typeof window.ArabicUtils.formatStageDigits === 'function') {
      return window.ArabicUtils.formatStageDigits(val, sec);
    }
    return String(val);
  }

  function fmtStageMath(val, isSec) {
    if (val === null || val === undefined) return '';
    const sec = typeof isSec === 'boolean' ? isSec : isSecondaryLesson(isSec);
    if (window.ArabicUtils && typeof window.ArabicUtils.renderMathHtml === 'function') {
      return window.ArabicUtils.renderMathHtml(val, sec);
    }
    return escHtml(String(val));
  }

  function fmtNum(val, stageOrForceEastern) {
    let sec;
    if (stageOrForceEastern && (typeof stageOrForceEastern === 'object' || typeof stageOrForceEastern === 'string')) {
      sec = isSecondaryLesson(stageOrForceEastern);
    } else {
      sec = isCurrentSecondary();
    }
    if (window.ArabicUtils) {
      if (sec) {
        if (typeof val === 'string' && (val.indexOf('$') !== -1 || val.indexOf('sec-math') !== -1 || val.indexOf('ltr-math') !== -1 || val.indexOf('sec-pow') !== -1 || val.indexOf('^') !== -1 || val.indexOf('/') !== -1)) {
          return window.ArabicUtils.renderMathHtml(val, true);
        }
        return window.ArabicUtils.toWesternDigits ? window.ArabicUtils.toWesternDigits(val) : String(val);
      }
      if (typeof val === 'string' && (val.indexOf('ar-pow') !== -1 || val.indexOf('^') !== -1 || val.indexOf('sec-pow') !== -1 || val.indexOf('$') !== -1 || val.indexOf('/') !== -1)) {
        return window.ArabicUtils.renderMathHtml(val, false);
      }
      if (stageOrForceEastern !== false) {
        return window.ArabicUtils.toEasternDigits(val);
      }
    }
    return String(val);
  }

  function escHtml(str) {
    if (window.ArabicUtils && window.ArabicUtils.escapeHtml) {
      return window.ArabicUtils.escapeHtml(str || '');
    }
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isFullBookLesson(lesson) {
    return !!(lesson && lesson.id && (lesson.id.startsWith('g6') || lesson.id.startsWith('g1m') || lesson.id.startsWith('g2m') || lesson.id.startsWith('g3m') || lesson.id.startsWith('g1s') || lesson.id.startsWith('g2s') || lesson.id.startsWith('g3s') || lesson.id.startsWith('sci-') || lesson.id.startsWith('chem-') || lesson.id.startsWith('arb-') || lesson.id.startsWith('eng-') || lesson.id.startsWith('soc-')));
  }

  function isAssessmentLesson(lesson) {
    if (!lesson) return false;
    return !!(lesson.isAssessment || lesson.lessonType === 'mid-chapter-test' || lesson.lessonType === 'chapter-test' || lesson.lessonType === 'nafis-mock-test' || /-(mid|test)$/.test(String(lesson.id || '')));
  }

  function getAssessmentIcon(lesson) {
    if (!lesson) return '';
    if (lesson.lessonType === 'mid-chapter-test' || /-mid$/.test(String(lesson.id || ''))) return '📝';
    if (lesson.lessonType === 'chapter-test' || lesson.lessonType === 'nafis-mock-test' || /-test$/.test(String(lesson.id || ''))) return '🏆';
    return '';
  }

  function formatLessonHeading(lesson, isSec) {
    if (!lesson) return '';
    const sec = typeof isSec === 'boolean' ? isSec : isSecondaryLesson(lesson);
    if (isAssessmentLesson(lesson)) {
      const icon = getAssessmentIcon(lesson);
      return `${icon ? icon + ' ' : ''}${fmtStageDigits(lesson.title || '', sec)}`;
    }
    return `الدرس ${fmtStageDigits(lesson.number, sec)}: ${fmtStageDigits(lesson.title || '', sec)}`;
  }

  function syncBookIntoStageTree(bookData, stageId, gradeId, termId) {
    if (!window.CURRICULUM_DATA || !window.CURRICULUM_DATA.stages || !bookData || !bookData.chapters) return;
    const targetTermId = termId || 'term1';
    const stage = window.CURRICULUM_DATA.stages.find(s => s.id === stageId);
    if (!stage || !stage.grades) return;
    const grade = stage.grades.find(g => g.id === gradeId);
    if (!grade || !grade.terms) return;
    if (targetTermId === 'term1' && bookData.bookMeta && bookData.bookMeta.badge) {
      grade.badge = bookData.bookMeta.badge;
    }
    let t1 = grade.terms.find(t => t.id === targetTermId);
    if (!t1 && targetTermId === 'nafis') {
      t1 = { id: 'nafis', name: '🏆 حقيبة واختبارات نافس الوطنية (منفصلة)', chapters: [] };
      grade.terms.push(t1);
    }
    if (!t1) return;
    t1.chapters = bookData.chapters.map(ch => ({
      id: ch.id,
      number: ch.number,
      title: ch.title,
      pages: ch.pages || '',
      lessons_count: (ch.lessons || []).length,
      status: 'completed',
      badge: ch.badge || 'مكتمل بالكامل',
      lessons: (ch.lessons || []).map(l => {
        const fullL = (bookData.lessons && bookData.lessons[l.id]) || {};
        return {
          id: l.id,
          number: l.number || fullL.number || '',
          title: fullL.title || l.title || '',
          pages: fullL.pages || l.pages || '',
          status: 'completed',
          lessonType: l.lessonType || fullL.lessonType || '',
          isAssessment: !!(l.isAssessment || fullL.isAssessment)
        };
      })
    }));
  }

  function mergeBookData() {
    if (!window.CURRICULUM_DATA || !window.CURRICULUM_DATA.lessons) return;
    if (window.GRADE6_BOOK_DATA && window.GRADE6_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE6_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE6_BOOK_DATA, 'elementary', 'g6', 'term1');
    }
    if (window.GRADE6_NAFIS_DATA && window.GRADE6_NAFIS_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE6_NAFIS_DATA.lessons);
      syncBookIntoStageTree(window.GRADE6_NAFIS_DATA, 'elementary', 'g6', 'nafis');
      const elStage = window.CURRICULUM_DATA.stages && window.CURRICULUM_DATA.stages.find(s => s.id === 'elementary');
      const g6Grade = elStage && elStage.grades && elStage.grades.find(g => g.id === 'g6');
      if (g6Grade) {
        g6Grade.badge = 'مكتمل ١٠٠٪ (٥ فصول + 🏆 حقيبة نافس الوطنية)';
      }
    }
    if (window.GRADE1M_BOOK_DATA && window.GRADE1M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE1M_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE1M_BOOK_DATA, 'intermediate', 'g1m');
    }
    if (window.GRADE2M_BOOK_DATA && window.GRADE2M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE2M_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE2M_BOOK_DATA, 'intermediate', 'g2m');
    }
    if (window.GRADE3M_BOOK_DATA && window.GRADE3M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE3M_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE3M_BOOK_DATA, 'intermediate', 'g3m');
    }
    if (window.GRADE1S_BOOK_DATA && window.GRADE1S_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE1S_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE1S_BOOK_DATA, 'secondary', 'g1s');
    }
    if (window.GRADE2S_BOOK_DATA && window.GRADE2S_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE2S_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE2S_BOOK_DATA, 'secondary', 'g2s');
    }
    if (window.GRADE3S_BOOK_DATA && window.GRADE3S_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.GRADE3S_BOOK_DATA.lessons);
      syncBookIntoStageTree(window.GRADE3S_BOOK_DATA, 'secondary', 'g3s');
    }
    if (window.SCIENCE_GRADE1M_BOOK_DATA && window.SCIENCE_GRADE1M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.SCIENCE_GRADE1M_BOOK_DATA.lessons);
    }
    if (window.ARABIC_GRADE1M_BOOK_DATA && window.ARABIC_GRADE1M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.ARABIC_GRADE1M_BOOK_DATA.lessons);
    }
    if (window.ENGLISH_GRADE1M_BOOK_DATA && window.ENGLISH_GRADE1M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.ENGLISH_GRADE1M_BOOK_DATA.lessons);
    }
    if (window.SOCIAL_GRADE1M_BOOK_DATA && window.SOCIAL_GRADE1M_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.SOCIAL_GRADE1M_BOOK_DATA.lessons);
    }
    if (window.CHEMISTRY_GRADE1S_BOOK_DATA && window.CHEMISTRY_GRADE1S_BOOK_DATA.lessons) {
      Object.assign(window.CURRICULUM_DATA.lessons, window.CHEMISTRY_GRADE1S_BOOK_DATA.lessons);
    }
    if (window.SubjectsRegistry && typeof window.SubjectsRegistry.enrichMathCurriculumStages === 'function') {
      window.SubjectsRegistry.enrichMathCurriculumStages(window.CURRICULUM_DATA);
    }
    // Load any locally saved custom teacher lessons into CURRICULUM_DATA.lessons
    if (window.SubjectsRegistry && typeof window.SubjectsRegistry.loadCustomLessons === 'function') {
      window.SubjectsRegistry.loadCustomLessons().forEach(rec => {
        if (rec && rec.id && rec.lesson) {
          window.CURRICULUM_DATA.lessons[rec.id] = rec.lesson;
        }
      });
    }
  }

  function getActiveSubjectObj() {
    if (window.SubjectsRegistry) {
      return window.SubjectsRegistry.getSubject(state.activeSubject || 'math');
    }
    return { id: 'math', name: 'الرياضيات', shortName: 'الرياضيات', icon: '📐', accent: '#2563eb', status: 'active' };
  }

  function getActiveStages() {
    if (window.SubjectsRegistry) {
      return window.SubjectsRegistry.getStagesForSubject(state.activeSubject || 'math');
    }
    return (window.CURRICULUM_DATA && window.CURRICULUM_DATA.stages) || [];
  }

  function updateSubjectSwitcherUI() {
    if (typeof document === 'undefined') return;
    const sub = getActiveSubjectObj();
    const iconEl = document.getElementById('nav-subject-icon');
    const nameEl = document.getElementById('nav-subject-name');
    if (iconEl) iconEl.textContent = sub.icon || '📐';
    if (nameEl) nameEl.textContent = sub.name || 'الرياضيات';

    const menuEl = document.getElementById('nav-subject-menu');
    if (menuEl && window.SubjectsRegistry) {
      const primarySubs = typeof window.SubjectsRegistry.getPrimarySubjects === 'function'
        ? window.SubjectsRegistry.getPrimarySubjects()
        : window.SubjectsRegistry.getAllSubjects();
      menuEl.innerHTML = `
        <div class="nav-subject-menu-head">
          <span>📚 اختر المادة الأساسية</span>
          <span class="nav-subject-menu-sub">عرض منظم حسب المادة دون تكدس</span>
        </div>
        <div class="nav-subject-grid">
          ${primarySubs.map(s => {
            const st = window.SubjectsRegistry.getSubjectStats(s.id);
            const children = typeof window.SubjectsRegistry.getChildSubjects === 'function'
              ? window.SubjectsRegistry.getChildSubjects(s.id)
              : [];
            const isChildActive = children.some(ch => ch.id === sub.id);
            const isAct = s.id === sub.id;
            const totalActiveBranches = (st.totalLessons > 0 ? 1 : 0) + children.filter(ch => window.SubjectsRegistry.getSubjectStats(ch.id).totalLessons > 0).length;
            const statusPill = totalActiveBranches > 0
              ? `<span class="sub-pill active-pill">${children.length ? 'متاح + فروع' : fmtStageDigits(st.activeGrades, false) + ' صفوف'}</span>`
              : `<span class="sub-pill ready-pill">مهيأة</span>`;
            const branchRowHtml = children.length ? `
              <div class="nav-subject-branches">
                <span class="nsb-label">↳ فروع الثانوي:</span>
                <div class="nsb-pills">
                  ${children.map(ch => {
                    const chStats = window.SubjectsRegistry.getSubjectStats(ch.id);
                    const chAct = ch.id === sub.id;
                    const chReady = chStats.totalLessons > 0;
                    return `
                      <button type="button" class="nsb-chip ${chAct ? 'active' : ''} ${chReady ? 'has-content' : ''}" onclick="window.Platform.selectSubject('${ch.id}')">
                        <span>${ch.icon}</span>
                        <span>${escHtml(ch.name)}</span>
                        ${chReady ? '<span class="nsb-dot" title="متاح">●</span>' : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : '';
            return `
              <div class="nav-subject-group ${isAct || isChildActive ? 'group-active' : ''}">
                <button type="button" class="nav-subject-option ${isAct ? 'active' : ''}" onclick="window.Platform.selectSubject('${s.id}')">
                  <span class="sub-opt-icon" style="--sub-accent:${s.accent}">${s.icon}</span>
                  <span class="sub-opt-info">
                    <span class="sub-opt-name">${escHtml(s.name)}</span>
                    <span class="sub-opt-tag">${escHtml(s.tagline)}</span>
                  </span>
                  ${statusPill}
                </button>
                ${branchRowHtml}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const mobileSubList = document.getElementById('mobile-subject-pills');
    if (mobileSubList && window.SubjectsRegistry) {
      const primarySubs = typeof window.SubjectsRegistry.getPrimarySubjects === 'function'
        ? window.SubjectsRegistry.getPrimarySubjects()
        : window.SubjectsRegistry.getAllSubjects();
      const related = typeof window.SubjectsRegistry.getRelatedSubjects === 'function'
        ? window.SubjectsRegistry.getRelatedSubjects(sub.id)
        : [];
      const rootId = typeof window.SubjectsRegistry.getRootSubjectId === 'function'
        ? window.SubjectsRegistry.getRootSubjectId(sub.id)
        : sub.id;
      mobileSubList.innerHTML = primarySubs.map(s => `
        <button type="button" class="mobile-sub-pill ${s.id === rootId ? 'active' : ''}" onclick="window.Platform.selectSubject('${s.id}'); window.Platform.closeMobileNav();">
          <span>${s.icon}</span>
          <span>${escHtml(s.shortName)}</span>
        </button>
      `).join('') + (related.length > 1 ? `
        <div class="mobile-branch-row">
          <span class="mobile-branch-lbl">↳ فروع ${escHtml(related[0].shortName)}:</span>
          ${related.slice(1).map(ch => `
            <button type="button" class="mobile-sub-pill branch-pill ${ch.id === sub.id ? 'active' : ''}" onclick="window.Platform.selectSubject('${ch.id}'); window.Platform.closeMobileNav();">
              <span>${ch.icon}</span>
              <span>${escHtml(ch.shortName)}</span>
            </button>
          `).join('')}
        </div>
      ` : '');
    }
  }

  function toggleSubjectMenu(event) {
    if (event) event.stopPropagation();
    const moreMenu = document.getElementById('nav-more-menu');
    if (moreMenu) moreMenu.classList.remove('open');
    const menu = document.getElementById('nav-subject-menu');
    if (menu) {
      updateSubjectSwitcherUI();
      menu.classList.toggle('open');
    }
  }

  function selectSubject(subjectId) {
    const sub = window.SubjectsRegistry ? window.SubjectsRegistry.getSubject(subjectId) : { id: 'math' };
    state.activeSubject = sub.id;
    state.selectedPlaceholder = null;
    const menu = document.getElementById('nav-subject-menu');
    if (menu) menu.classList.remove('open');

    const stages = getActiveStages();
    state.expandedNodes.clear();
    if (stages.length) {
      state.expandedNodes.add(stages[0].id);
      if (sub.id === 'math') {
        state.expandedNodes.add('g6');
        state.expandedNodes.add('g6-term1');
        state.expandedNodes.add('g6-nafis');
      } else if (sub.id === 'science' && window.SCIENCE_GRADE1M_BOOK_DATA) {
        state.expandedNodes.add('intermediate');
        state.expandedNodes.add('science-g1m');
        state.expandedNodes.add('science-g1m-term1');
        state.expandedNodes.add('sci-g1m-t1-c1');
      } else if (sub.id === 'chemistry' && window.CHEMISTRY_GRADE1S_BOOK_DATA) {
        state.expandedNodes.add('secondary');
        state.expandedNodes.add('chemistry-g1s');
        state.expandedNodes.add('chemistry-g1s-term1');
        state.expandedNodes.add('chem-g1s-t1-c1');
      } else if (sub.id === 'arabic' && window.ARABIC_GRADE1M_BOOK_DATA) {
        state.expandedNodes.add('intermediate');
        state.expandedNodes.add('arabic-g1m');
        state.expandedNodes.add('arabic-g1m-term1');
        state.expandedNodes.add('arb-g1m-t1-u1');
      } else if (sub.id === 'english' && window.ENGLISH_GRADE1M_BOOK_DATA) {
        state.expandedNodes.add('intermediate');
        state.expandedNodes.add('english-g1m');
        state.expandedNodes.add('english-g1m-term1');
        state.expandedNodes.add('eng-g1m-t1-c1');
      } else if (sub.id === 'social' && window.SOCIAL_GRADE1M_BOOK_DATA) {
        state.expandedNodes.add('intermediate');
        state.expandedNodes.add('social-g1m');
        state.expandedNodes.add('social-g1m-term1');
        state.expandedNodes.add('soc-g1m-term1-u1');
      } else if (stages[0].grades && stages[0].grades.length) {
        state.expandedNodes.add(stages[0].grades[0].id);
      }
    }

    // Find first available lesson in this subject, otherwise open clean Subject Hub
    const lessons = getAllLessonsList();
    if (lessons.length > 0) {
      if (!lessons.some(l => l.id === state.currentLessonId)) {
        state.currentLessonId = lessons[0].id;
      }
      if (sub.id === 'math') {
        const mathBook = window.GRADE3S_BOOK_DATA ? 'g3s' : (window.GRADE1M_BOOK_DATA ? 'g1m' : 'g6');
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook(mathBook, { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook(mathBook, { fromSubjectSwitch: true });
      } else if (sub.id === 'science' && window.SCIENCE_GRADE1M_BOOK_DATA) {
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook('sci_g1m', { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook('sci_g1m', { fromSubjectSwitch: true });
      } else if (sub.id === 'chemistry' && window.CHEMISTRY_GRADE1S_BOOK_DATA) {
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook('chem_g1s', { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook('chem_g1s', { fromSubjectSwitch: true });
      } else if (sub.id === 'arabic' && window.ARABIC_GRADE1M_BOOK_DATA) {
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook('arb_g1m', { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook('arb_g1m', { fromSubjectSwitch: true });
      } else if (sub.id === 'english' && window.ENGLISH_GRADE1M_BOOK_DATA) {
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook('eng_g1m', { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook('eng_g1m', { fromSubjectSwitch: true });
      } else if (sub.id === 'social' && window.SOCIAL_GRADE1M_BOOK_DATA) {
        if (window.QuestionBank && typeof window.QuestionBank.setBook === 'function') window.QuestionBank.setBook('soc_g1m', { fromSubjectSwitch: true });
        if (window.ExamBuilder && typeof window.ExamBuilder.setBook === 'function') window.ExamBuilder.setBook('soc_g1m', { fromSubjectSwitch: true });
      }
      if (state.activeView === 'ixl-grade') {
        state.activeView = 'ixl-home';
        state.activeGradeId = null;
      } else if (state.activeView === 'subject-hub') {
        state.activeView = 'cockpit';
      }
    } else if (state.activeView !== 'question-bank' && state.activeView !== 'exam-builder' && state.activeView !== 'ixl-home') {
      state.activeView = 'subject-hub';
    }

    updateSubjectSwitcherUI();
    syncNavDomClasses();
    savePlatformState({ scrollY: 0, updateHash: true });
    renderTree();
    triggerFlashTransition();
    renderCurrentView();
  }

  function openEmptyTerm(gradeId, termId) {
    state.selectedPlaceholder = {
      subjectId: state.activeSubject || 'math',
      gradeId: gradeId || '',
      termId: termId || 'term1'
    };
    state.activeView = 'subject-hub';
    syncNavDomClasses();
    savePlatformState({ scrollY: 0, updateHash: true });
    renderTree();
    triggerFlashTransition();
    renderCurrentView();
    closeSidebarMobile();
  }

  function openBuilderFor(subjectId, gradeId, termId) {
    state.builderPrefill = {
      subjectId: subjectId || state.activeSubject || 'math',
      gradeId: (gradeId || 'g6').replace(/^[a-z]+-/, ''),
      termId: termId || 'term1'
    };
    switchView('builder');
  }

  function openImageLightbox(src, caption, isSec) {
    if (!src) return;
    let lb = document.getElementById('raed-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'raed-lightbox';
      lb.className = 'raed-lightbox';
      lb.innerHTML =
        '<div class="raed-lightbox-dialog" onclick="event.stopPropagation()">' +
          '<button type="button" class="raed-lightbox-close" onclick="window.Platform.closeImageLightbox()" aria-label="إغلاق">✖️</button>' +
          '<img id="raed-lightbox-img" src="" alt="شكل تعليمي" />' +
          '<div id="raed-lightbox-cap" class="raed-lightbox-cap"></div>' +
        '</div>';
      lb.addEventListener('click', closeImageLightbox);
      document.body.appendChild(lb);
    }
    const imgEl = document.getElementById('raed-lightbox-img');
    const capEl = document.getElementById('raed-lightbox-cap');
    const sec = typeof isSec === 'boolean' ? isSec : isCurrentSecondary();
    if (imgEl) imgEl.src = src;
    if (capEl) {
      capEl.textContent = caption ? fmtStageDigits(caption, sec) : '';
      capEl.style.display = caption ? 'block' : 'none';
    }
    lb.classList.add('open');
  }

  function closeImageLightbox() {
    const lb = document.getElementById('raed-lightbox');
    if (lb) lb.classList.remove('open');
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeImageLightbox();
    });
  }

  function renderQuestionFigure(item, isSec) {
    const imgSrc = item && (item.image || item.fig);
    if (!imgSrc) return '';
    const sec = typeof isSec === 'boolean' ? isSec : isSecondaryLesson(item);
    const cap = item.imageCaption ? fmtStageDigits(item.imageCaption, sec) : '';
    const altText = cap || 'شكل توضيحي للسؤال';
    return `
      <div class="q-figure-box">
        <img
          class="q-figure-img"
          src="${escHtml(imgSrc)}"
          alt="${escHtml(altText)}"
          loading="lazy"
          title="اضغط للتكبير"
          onclick="window.Platform.openImageLightbox(this.getAttribute('src'), this.getAttribute('data-caption'), ${sec})"
          data-caption="${escHtml(cap)}"
        />
        ${cap ? `<div class="q-figure-caption">${escHtml(cap)}</div>` : ''}
      </div>
    `;
  }

  // DOM Elements
  let sidebarTreeContainer;
  let viewportArea;
  let searchInput;

  // Initialize
  window.addEventListener('DOMContentLoaded', () => {
    sidebarTreeContainer = document.getElementById('sidebar-tree');
    viewportArea = document.getElementById('app-viewport');
    searchInput = document.getElementById('nav-search');

    function startPlatform() {
      if (!window.CURRICULUM_DATA) {
        setTimeout(startPlatform, 50);
        return;
      }
      mergeBookData();
      restorePlatformState();
      if (window.ExamBuilder && window.ExamBuilder.updateBadge) {
        window.ExamBuilder.updateBadge();
      }

      if (window.FirebaseAuthManager) {
        window.FirebaseAuthManager.onAuthStateChanged(() => {
          const prevY = getCurrentScrollY();
          renderTree();
          renderCurrentView();
          if (pendingScrollRestore) {
            applyPendingScrollRestore(false);
          } else if (prevY > 0 && typeof window.scrollTo === 'function') {
            setTimeout(() => { try { window.scrollTo(0, prevY); } catch (e) {} }, 60);
          }
        });
      }

      setupEventListeners();
      updateSubjectSwitcherUI();
      renderTree();
      renderCurrentView();
      applyPendingScrollRestore(true);
      syncUrlHash();
    }

    startPlatform();
  });

  // Event Listeners
  function setupEventListeners() {
    // Term filter tabs
    document.querySelectorAll('.term-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.term-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.termFilter = btn.dataset.term;
        savePlatformState({ updateHash: false });
        renderTree();
        if (state.activeView === 'visual-tree') renderVisualTree();
      });
    });

    // Search input & Ctrl+K shortcut
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.trim().toLowerCase();
        renderTree();
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    });

    // View switcher tabs
    document.querySelectorAll('.view-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
      });
    });

    // Persist scroll position smoothly & flush on page hide / beforeunload (F5)
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('scroll', () => {
        if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(() => {
          savePlatformState({ updateHash: false });
        }, 240);
      }, { passive: true });

      const flushOnUnload = () => {
        savePlatformState({ updateHash: true });
        saveQuizScores();
      };
      window.addEventListener('beforeunload', flushOnUnload);
      window.addEventListener('pagehide', flushOnUnload);

      window.addEventListener('hashchange', () => {
        const h = parseHashState();
        const lessonsMap = (window.CURRICULUM_DATA && window.CURRICULUM_DATA.lessons) || {};
        let changed = false;
        if (h.activeView && VALID_VIEWS.has(h.activeView) && h.activeView !== state.activeView) {
          state.activeView = h.activeView;
          changed = true;
        }
        if (h.currentLessonId && lessonsMap[h.currentLessonId] && h.currentLessonId !== state.currentLessonId) {
          state.currentLessonId = h.currentLessonId;
          const p = findLessonPath(state.currentLessonId);
          if (p) {
            state.expandedNodes.add(p.stage.id);
            state.expandedNodes.add(p.grade.id);
            state.expandedNodes.add(p.termKey);
            state.expandedNodes.add(p.chapter.id);
          }
          changed = true;
        }
        if (h.activeLessonTab && VALID_TABS.has(h.activeLessonTab) && h.activeLessonTab !== state.activeLessonTab) {
          state.activeLessonTab = h.activeLessonTab;
          changed = true;
        }
        if (h.solveMode && window.PhotoSolver && typeof window.PhotoSolver.open === 'function') {
          window.PhotoSolver.open(h.solveMode === 'qr' ? 'qr' : 'camera');
        }
        if (changed) {
          syncNavDomClasses();
          renderTree();
          renderCurrentView();
          savePlatformState({ updateHash: false });
        }
      });
    }

    // Dark Mode Toggle
    const themeBtn = document.getElementById('btn-theme-toggle');
    function updateThemeBtn(isDark) {
      if (!themeBtn) return;
      if (isDark) {
        themeBtn.innerHTML = `
          <span class="nav-chip-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          </span>
          <span class="nav-chip-label">الوضع النهاري</span>
        `;
      } else {
        themeBtn.innerHTML = `
          <span class="nav-chip-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </span>
          <span class="nav-chip-label">الوضع الليلي</span>
        `;
      }
    }
    if (themeBtn) {
      updateThemeBtn(document.body && document.body.getAttribute('data-theme') === 'dark');
      themeBtn.addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.body.removeAttribute('data-theme');
          updateThemeBtn(false);
        } else {
          document.body.setAttribute('data-theme', 'dark');
          updateThemeBtn(true);
        }
        savePlatformState({ updateHash: false });
      });
    }

    // Close crumb & navbar dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.tree-crumb-item')) {
        document.querySelectorAll('.crumb-dropdown.open').forEach(el => el.classList.remove('open'));
        document.querySelectorAll('.tree-crumb-item.active-menu').forEach(el => el.classList.remove('active-menu'));
      }
      if (!e.target.closest('#nav-more-wrap')) {
        const moreMenu = document.getElementById('nav-more-menu');
        if (moreMenu) moreMenu.classList.remove('open');
      }
      if (!e.target.closest('#nav-subject-wrap')) {
        const subMenu = document.getElementById('nav-subject-menu');
        if (subMenu) subMenu.classList.remove('open');
      }
    });
  }

  function toggleMoreMenu(event) {
    if (event) event.stopPropagation();
    const subMenu = document.getElementById('nav-subject-menu');
    if (subMenu) subMenu.classList.remove('open');
    const menu = document.getElementById('nav-more-menu');
    if (menu) menu.classList.toggle('open');
  }

  // Find ancestor IDs for a lesson: [stage, grade, term, termKey, chapter, lesson]
  function findLessonPath(lessonId) {
    const stages = getActiveStages();
    if (!stages || !stages.length) return null;
    for (const stage of stages) {
      for (const grade of (stage.grades || [])) {
        for (const term of (grade.terms || [])) {
          const termKey = grade.id + '-' + term.id;
          for (const chapter of (term.chapters || [])) {
            for (const l of (chapter.lessons || [])) {
              if (l.id === lessonId) {
                return {
                  stage,
                  grade,
                  term,
                  termKey,
                  chapter,
                  lesson: l
                };
              }
            }
          }
        }
      }
    }
    return null;
  }

  function getAllLessonsList() {
    const list = [];
    const stages = getActiveStages();
    if (!stages || !stages.length) return list;
    stages.forEach(stage => {
      (stage.grades || []).forEach(grade => {
        (grade.terms || []).forEach(term => {
          (term.chapters || []).forEach(ch => {
            (ch.lessons || []).forEach(l => {
              list.push({
                id: l.id,
                title: l.title,
                number: l.number,
                chapterId: ch.id,
                chapterTitle: ch.title,
                chapterNumber: ch.number,
                termId: term.id,
                gradeId: grade.id,
                stageId: stage.id
              });
            });
          });
        });
      });
    });
    return list;
  }

  function goToPrevLesson() {
    const list = getAllLessonsList();
    const idx = list.findIndex(item => item.id === state.currentLessonId);
    if (idx > 0) {
      selectLesson(list[idx - 1].id);
    }
  }

  function goToNextLesson() {
    const list = getAllLessonsList();
    const idx = list.findIndex(item => item.id === state.currentLessonId);
    if (idx >= 0 && idx < list.length - 1) {
      selectLesson(list[idx + 1].id);
    }
  }

  function selectFirstLessonOfStage(stageId) {
    const stages = getActiveStages();
    const stage = stages.find(s => s.id === stageId);
    if (stage) {
      for (const grade of stage.grades) {
        for (const term of grade.terms) {
          for (const ch of (term.chapters || [])) {
            if (ch.lessons && ch.lessons.length) {
              selectLesson(ch.lessons[0].id);
              return;
            }
          }
        }
      }
    }
  }

  function selectFirstLessonOfGrade(gradeId) {
    const stages = getActiveStages();
    for (const stage of stages) {
      const grade = stage.grades.find(g => g.id === gradeId);
      if (grade) {
        for (const term of grade.terms) {
          for (const ch of (term.chapters || [])) {
            if (ch.lessons && ch.lessons.length) {
              selectLesson(ch.lessons[0].id);
              return;
            }
          }
        }
      }
    }
  }

  function selectFirstLessonOfTerm(gradeId, termId) {
    const stages = getActiveStages();
    for (const stage of stages) {
      const grade = stage.grades.find(g => g.id === gradeId);
      if (grade) {
        const term = grade.terms.find(t => t.id === termId);
        if (term) {
          for (const ch of (term.chapters || [])) {
            if (ch.lessons && ch.lessons.length) {
              selectLesson(ch.lessons[0].id);
              return;
            }
          }
        }
      }
    }
  }

  function selectFirstLessonOfChapter(chapterId) {
    const stages = getActiveStages();
    for (const stage of stages) {
      for (const grade of stage.grades) {
        for (const term of grade.terms) {
          const ch = (term.chapters || []).find(c => c.id === chapterId);
          if (ch && ch.lessons && ch.lessons.length) {
            selectLesson(ch.lessons[0].id);
            return;
          }
        }
      }
    }
  }

  function expandAll() {
    const stages = getActiveStages();
    if (!stages.length) return;
    state.expandedNodes.clear();
    stages.forEach(stage => {
      state.expandedNodes.add(stage.id);
      (stage.grades || []).forEach(grade => {
        state.expandedNodes.add(grade.id);
        (grade.terms || []).forEach(term => {
          state.expandedNodes.add(grade.id + '-' + term.id);
          (term.chapters || []).forEach(ch => {
            state.expandedNodes.add(ch.id);
          });
        });
      });
    });
    renderTree();
    savePlatformState({ updateHash: false });
  }

  function collapseAll() {
    state.expandedNodes.clear();
    renderTree();
    savePlatformState({ updateHash: false });
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('app-sidebar');
    const openPill = document.getElementById('sidebar-open-pill');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (!sidebar) return;

    // Check if mobile viewport
    if (typeof window !== 'undefined' && window.innerWidth <= 860) {
      const isMobileOpen = sidebar.classList.contains('mobile-open');
      if (isMobileOpen) {
        sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('show');
      } else {
        sidebar.classList.add('mobile-open');
        if (backdrop) backdrop.classList.add('show');
      }
      return;
    }

    sidebar.classList.toggle('collapsed');
    const isCollapsed = sidebar.classList.contains('collapsed');
    if (openPill) {
      openPill.style.display = isCollapsed ? 'inline-flex' : 'none';
    }
  }

  function closeSidebarMobile() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (backdrop) backdrop.classList.remove('show');
  }

  function toggleMobileNav() {
    const drawer = document.getElementById('mobile-nav-drawer');
    if (drawer) drawer.classList.toggle('open');
  }

  function closeMobileNav() {
    const drawer = document.getElementById('mobile-nav-drawer');
    if (drawer) drawer.classList.remove('open');
  }

  function openCurrentLessonHtmlGenerator() {
    if (window.InteractiveHtmlGenerator) {
      window.InteractiveHtmlGenerator.showGeneratorModal(state.currentLessonId);
    }
  }

  function toggleCrumbDropdown(event, menuId) {
    if (event) event.stopPropagation();
    const targetMenu = document.getElementById(menuId);
    if (!targetMenu) return;
    const isOpen = targetMenu.classList.contains('open');
    document.querySelectorAll('.crumb-dropdown.open').forEach(el => el.classList.remove('open'));
    document.querySelectorAll('.tree-crumb-item.active-menu').forEach(el => el.classList.remove('active-menu'));
    if (!isOpen) {
      targetMenu.classList.add('open');
      const parentCrumb = targetMenu.closest('.tree-crumb-item');
      if (parentCrumb) parentCrumb.classList.add('active-menu');
    }
  }

  // ================= Hierarchical Navigation Rendering =================
  function renderTree() {
    try {
      if (!sidebarTreeContainer) sidebarTreeContainer = document.getElementById('sidebar-tree');
      if (!sidebarTreeContainer) return;
      if (!window.CURRICULUM_DATA) {
        sidebarTreeContainer.innerHTML = `
          <div style="padding:20px 14px; text-align:center; color:#94a3b8; font-size:0.85rem;">
            ⏳ جاري تحميل دليل المناهج...
          </div>
        `;
        setTimeout(() => {
          if (window.CURRICULUM_DATA) renderTree();
        }, 200);
        return;
      }
      const stages = getActiveStages();
      const activeSub = getActiveSubjectObj();
      const subStats = window.SubjectsRegistry ? window.SubjectsRegistry.getSubjectStats(activeSub.id) : { totalGrades: 12, activeGrades: 0, totalLessons: 0 };
      const relatedSubs = (window.SubjectsRegistry && typeof window.SubjectsRegistry.getRelatedSubjects === 'function')
        ? window.SubjectsRegistry.getRelatedSubjects(activeSub.id)
        : [activeSub];
      let html = `
        <div class="sidebar-subject-strip" onclick="window.Platform.toggleSubjectMenu(event)" title="انقر لتبديل المادة الدراسية">
          <div class="sss-left">
            <span class="sss-icon">${activeSub.icon}</span>
            <div>
              <div class="sss-name">${escHtml(activeSub.name)}</div>
              <div class="sss-meta">${fmtStageDigits(subStats.totalGrades, false)} صفوف • الفصلان الدراسيان${subStats.totalLessons ? (' • ' + fmtStageDigits(subStats.totalLessons, false) + ' درساً') : ''}</div>
            </div>
          </div>
          <span class="sss-switch">تبديل ▾</span>
        </div>
        ${relatedSubs.length > 1 ? `
          <div class="sidebar-branch-strip" role="group" aria-label="فروع ${escHtml(relatedSubs[0].name)}">
            ${relatedSubs.map(rs => `
              <button type="button" class="sbs-btn ${rs.id === activeSub.id ? 'active' : ''}" onclick="window.Platform.selectSubject('${rs.id}')">
                <span>${rs.icon}</span>
                <span>${escHtml(rs.shortName)}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
      `;

    const isApproved = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isApproved === 'function' && window.FirebaseAuthManager.isApproved();
    const isAdmin = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isAdmin === 'function' && window.FirebaseAuthManager.isAdmin();
    const isPending = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isPending === 'function' && window.FirebaseAuthManager.isPending();
    const currentUser = window.FirebaseAuthManager && (window.FirebaseAuthManager.getCurrentUser ? window.FirebaseAuthManager.getCurrentUser() : (window.FirebaseAuthManager.getUser ? window.FirebaseAuthManager.getUser() : null));

    let membershipCardHtml = '';
    if (isAdmin) {
      membershipCardHtml = `
        <div class="sidebar-member-card admin">
          <div class="smc-header">
            <span class="smc-icon">👑</span>
            <div class="smc-title">المدير العام والمسؤول</div>
            <span class="smc-badge admin">إدارة عليا ✓</span>
          </div>
          <div class="smc-desc">أ. محمد عبدالله جمعة • كامل الصلاحيات وإدارة الحسابات النشطة.</div>
        </div>
      `;
    } else if (isApproved) {
      membershipCardHtml = `
        <div class="sidebar-member-card approved">
          <div class="smc-header">
            <span class="smc-icon">🌟</span>
            <div class="smc-title">عضوية معتمدة رسمياً</div>
            <span class="smc-badge approved">وصول كامل ✓</span>
          </div>
          <div class="smc-desc">مرحباً بك (${escHtml((currentUser && currentUser.displayName) || 'أستاذ')}) • كافة الدروس والتحضيرات وبنك الأسئلة وتصدير Word متاحة بالكامل.</div>
        </div>
      `;
    } else if (isPending) {
      membershipCardHtml = `
        <div class="sidebar-member-card pending">
          <div class="smc-header">
            <span class="smc-icon">⏳</span>
            <div class="smc-title">حساب قيد المراجعة</div>
            <span class="smc-badge pending">بانتظار الاعتماد</span>
          </div>
          <div class="smc-desc">طلبك قيد المراجعة لدى المدير العام. متاح لك أول درسين من كل فصل كمعاينة وتوليد حتى ${fmtStageDigits(5, false)} أسئلة لكل نوع.</div>
        </div>
      `;
    } else {
      membershipCardHtml = `
        <div class="sidebar-member-card visitor" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()" title="انقر لتسجيل الدخول وطلب الاعتماد">
          <div class="smc-header">
            <span class="smc-icon">🔒</span>
            <div class="smc-title">نسخة المعاينة المجانية</div>
            <span class="smc-badge visitor">طلب العضوية ↗</span>
          </div>
          <div class="smc-desc">متاح أول درسين من كل فصل كمعاينة وتوليد حتى ${fmtStageDigits(5, false)} أسئلة للنوع. سجّل واطلب تفعيل العضوية لفتح جميع المناهج المتاحة (ابتدائي، متوسط، ثانوي) وبنك الأسئلة الشامل.</div>
        </div>
      `;
    }

    html += membershipCardHtml;

    stages.forEach(stage => {
      const stageIsSec = stage.id === 'secondary';
      const fmtTree = (v) => fmtStageDigits(v, stageIsSec);
      let stageMatches = false;
      let gradesHtml = '';

      stage.grades.forEach(grade => {
        let gradeMatches = false;
        let termsHtml = '';

        grade.terms.forEach(term => {
          if (state.termFilter !== 'all' && term.id !== state.termFilter) return;

          let termMatches = false;
          let chaptersHtml = '';

          (term.chapters || []).forEach(chapter => {
            let chapterMatches = false;
            let lessonsHtml = '';

            (chapter.lessons || []).forEach((lesson, lIdx) => {
              const fullLesson = window.CURRICULUM_DATA.lessons[lesson.id];
              const title = fullLesson ? fullLesson.title : lesson.title;
              const matchesSearch = !state.searchQuery || 
                title.toLowerCase().includes(state.searchQuery) || 
                (fullLesson && fullLesson.objectives && fullLesson.objectives.some(o => o.toLowerCase().includes(state.searchQuery)));

              if (matchesSearch) {
                chapterMatches = true;
                termMatches = true;
                gradeMatches = true;
                stageMatches = true;

                const isCompleted = lesson.status === 'completed' || (fullLesson && fullLesson.status === 'completed');
                const isActive = state.currentLessonId === lesson.id;
                const isUnlocked = window.FirebaseAuthManager ? window.FirebaseAuthManager.isLessonUnlocked(chapter, lIdx) : true;
                const lessonNum = lesson.number || (fullLesson && fullLesson.number) || '';
                const mergedLesson = fullLesson || lesson;
                const isAssess = isAssessmentLesson(mergedLesson);
                const assessType = (mergedLesson.lessonType === 'chapter-test' || mergedLesson.lessonType === 'nafis-mock-test' || /-test$/.test(lesson.id)) ? 'is-chapter-test' : (isAssess ? 'is-mid-test' : '');
                const assessIcon = getAssessmentIcon(mergedLesson);
                const dispTitle = fmtTree(title || '');
                const dispNum = fmtTree(lessonNum);

                lessonsHtml += `
                  <div class="tree-lesson-item ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked-lesson' : ''} ${isAssess ? 'is-assessment ' + assessType : ''}" onclick="window.Platform.selectLesson('${lesson.id}')" title="${escHtml(dispTitle)}${!isUnlocked ? ' (مخصص للأعضاء المعتمدين - المعاينة لدرسين)' : ''}">
                    <span class="tree-lesson-main">
                      ${isAssess ? `<span class="tree-assess-badge">${assessIcon}</span>` : `<span class="lesson-status-dot ${isCompleted ? 'completed' : 'roadmap'}"></span>`}
                      ${!isAssess && dispNum ? `<span class="tree-lesson-num">${escHtml(dispNum)}</span>` : ''}
                      <span class="tree-lesson-title">${escHtml(dispTitle)}</span>
                    </span>
                    <span class="tree-lesson-meta">
                      ${isUnlocked ? (isApproved ? '<span class="tree-unlocked-star" title="عضو معتمد: وصول كامل ومفتوح">🌟</span>' : '') : '<span class="tree-lock-badge" title="هذا الدرس متاح للأعضاء المعتمدين والمدير">🔒</span>'}
                      <span class="tree-lesson-status ${isCompleted ? 'completed' : 'roadmap'}">
                        ${isCompleted ? '✓' : 'قيد الإدراج'}
                      </span>
                    </span>
                  </div>
                `;
              }
            });

            if (chapterMatches || !state.searchQuery) {
              const isChapterOpen = state.expandedNodes.has(chapter.id) || !!state.searchQuery;
              const lessonCount = (chapter.lessons || []).length;
              chaptersHtml += `
                <div class="tree-chapter-node">
                  <div class="tree-chapter-header" onclick="window.Platform.toggleNode('${chapter.id}')">
                    <span class="tree-chapter-main">
                      <span>📖</span>
                      <span class="tree-chapter-title">${escHtml(fmtTree(chapter.number))}: ${escHtml(fmtTree(chapter.title))}</span>
                    </span>
                    <div class="tree-chapter-meta">
                      <span class="tree-chapter-count">(${fmtTree(lessonCount)})</span>
                      <span class="node-arrow ${isChapterOpen ? 'open' : ''}">◀</span>
                    </div>
                  </div>
                  <div class="tree-chapter-children" style="display:${isChapterOpen ? 'block' : 'none'};">
                    ${lessonsHtml || '<div style="padding:4px 8px; font-size:0.75rem; color:#475569;">قيد الإدراج</div>'}
                  </div>
                </div>
              `;
            }
          });

          if (termMatches || !state.searchQuery) {
            const termKey = grade.id + '-' + term.id;
            const isTermOpen = state.expandedNodes.has(termKey) || !!state.searchQuery;
            const hasChapters = (term.chapters || []).length > 0;
            const isNafisTerm = term.id === 'nafis';
            const emptyTermHtml = `
              <div class="tree-empty-term" onclick="window.Platform.openEmptyTerm('${grade.id}', '${term.id}')">
                <span>✨ مهيأ لإدراج الدروس</span>
                <span class="tree-empty-cta">فتح ◂</span>
              </div>
            `;
            termsHtml += `
              <div class="tree-term-node ${isNafisTerm ? 'is-nafis-term' : ''}">
                <div class="tree-term-header" onclick="${hasChapters ? `window.Platform.toggleNode('${termKey}')` : `window.Platform.openEmptyTerm('${grade.id}', '${term.id}')`}">
                  <span>${term.icon || (isNafisTerm ? '' : '📅 ')}${escHtml(fmtTree(term.name))}</span>
                  ${hasChapters
                    ? `<span class="node-arrow ${isTermOpen ? 'open' : ''}">◀</span>`
                    : `<span class="tree-ready-dot" title="مهيأ لإدراج المحتوى">مهيأ</span>`}
                </div>
                ${hasChapters ? `
                  <div class="tree-term-children" style="display:${isTermOpen ? 'block' : 'none'};">
                    ${chaptersHtml}
                  </div>
                ` : (isTermOpen ? `<div class="tree-term-children">${emptyTermHtml}</div>` : '')}
              </div>
            `;
          }
        });

        if (gradeMatches || !state.searchQuery) {
          const isGradeOpen = state.expandedNodes.has(grade.id) || !!state.searchQuery;
          const hasAnyLessons = (grade.terms || []).some(t => (t.chapters || []).some(c => (c.lessons || []).length > 0));
          const badgeShort = hasAnyLessons ? 'مكتمل' : 'مهيأ';
          gradesHtml += `
            <div class="tree-grade-node ${hasAnyLessons ? 'has-content' : 'is-planned'}">
              <div class="tree-grade-header" onclick="window.Platform.toggleNode('${grade.id}')">
                <div class="tree-grade-title">
                  <span>${isGradeOpen ? '📂' : '📁'}</span>
                  <span>${escHtml(fmtTree(grade.name))}</span>
                </div>
                <div style="display:flex; align-items:center; gap:5px;">
                  <span class="grade-badge ${hasAnyLessons ? '' : 'planned'}">${escHtml(badgeShort)}</span>
                  <span class="node-arrow ${isGradeOpen ? 'open' : ''}">◀</span>
                </div>
              </div>
              <div class="tree-grade-children" style="display:${isGradeOpen ? 'block' : 'none'};">
                ${termsHtml}
              </div>
            </div>
          `;
        }
      });

      if (stageMatches || !state.searchQuery) {
        const isStageOpen = state.expandedNodes.has(stage.id) || !!state.searchQuery;
        const gCount = (stage.grades || []).length;
        html += `
          <div class="tree-stage-group">
            <div class="tree-stage-header" onclick="window.Platform.toggleNode('${stage.id}')">
              <span>${stage.icon} ${escHtml(fmtTree(stage.name))}</span>
              <span style="display:inline-flex; align-items:center; gap:6px;">
                <span class="tree-stage-count">${fmtTree(gCount)} صفوف</span>
                <span class="node-arrow ${isStageOpen ? 'open' : ''}">◀</span>
              </span>
            </div>
            <div class="tree-stage-children" style="display:${isStageOpen ? 'block' : 'none'};">
              ${gradesHtml}
            </div>
          </div>
        `;
      }
    });

    sidebarTreeContainer.innerHTML = html || '<div style="padding:20px; color:#94a3b8; text-align:center;">لا توجد نتائج مطابقة لبحثك</div>';
    } catch (err) {
      console.error('Critical error in renderTree:', err);
    }
  }

  // Toggle tree node collapse/expand
  function toggleNode(nodeId) {
    if (state.expandedNodes.has(nodeId)) {
      state.expandedNodes.delete(nodeId);
    } else {
      state.expandedNodes.add(nodeId);
    }
    renderTree();
    savePlatformState({ updateHash: false });
  }

  // Select Lesson
  function selectLesson(lessonId) {
    state.currentLessonId = lessonId;
    state.activeView = 'cockpit';
    pendingScrollRestore = null;
    
    // Auto-expand all parent ancestors so current lesson is visible in tree
    const p = findLessonPath(lessonId);
    if (p) {
      state.expandedNodes.add(p.stage.id);
      state.expandedNodes.add(p.grade.id);
      state.expandedNodes.add(p.termKey);
      state.expandedNodes.add(p.chapter.id);
    }

    // update tabs
    document.querySelectorAll('.view-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.view === 'cockpit');
    });

    savePlatformState({ scrollY: 0, updateHash: true });
    renderTree();
    triggerFlashTransition();
    renderCurrentView();

    // Auto-scroll active item in sidebar smoothly
    setTimeout(() => {
      const activeEl = document.querySelector('.tree-lesson-item.active');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }, 50);

    // Scroll viewport to top smoothly
    if (viewportArea && typeof viewportArea.scrollTo === 'function') viewportArea.scrollTo({ top: 0, behavior: 'smooth' });
    closeSidebarMobile();
  }

  // ================= View Switcher Handler =================
  function renderCurrentView() {
    if (!viewportArea) return;

    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('ixl-fullwidth', state.activeView === 'ixl-home' || state.activeView === 'ixl-grade');
    }

    if (window.ExamBuilder && typeof window.ExamBuilder.updateBadge === 'function') {
      window.ExamBuilder.updateBadge();
    }

    if (state.activeView === 'ixl-home' && window.IXLDirectory) {
      window.IXLDirectory.renderHome(viewportArea, { subject: getActiveSubjectObj(), stages: getActiveStages() });
    } else if (state.activeView === 'ixl-grade' && window.IXLDirectory) {
      window.IXLDirectory.renderGradeIndex(viewportArea, { subject: getActiveSubjectObj(), stages: getActiveStages(), gradeId: state.activeGradeId });
    } else if (state.activeView === 'cockpit') {
      renderLessonCockpit();
    } else if (state.activeView === 'subject-hub') {
      renderSubjectHubView();
    } else if (state.activeView === 'question-bank') {
      if (window.QuestionBank) window.QuestionBank.render(viewportArea);
    } else if (state.activeView === 'exam-builder') {
      if (window.ExamBuilder) window.ExamBuilder.render(viewportArea);
    } else if (state.activeView === 'followup') {
      if (window.FollowUpManager) window.FollowUpManager.render(viewportArea);
    } else if (state.activeView === 'visual-tree') {
      renderVisualTree();
    } else if (state.activeView === 'suites') {
      renderSuitesView();
    } else if (state.activeView === 'vault') {
      renderVaultView();
    } else if (state.activeView === 'builder') {
      renderBuilderView();
    }
  }

  function buildLessonQuestionPayload(lesson, type, idx) {
    const utils = window.ArabicUtils;
    if (!lesson) return null;
    const inferredGradeId = lesson.gradeId || (lesson.id && lesson.id.startsWith('chem-g1s') ? 'chem_g1s' : (lesson.id && lesson.id.startsWith('soc-g1m') ? 'soc_g1m' : (lesson.id && lesson.id.startsWith('eng-g1m') ? 'eng_g1m' : (lesson.id && lesson.id.startsWith('arb-g1m') ? 'arb_g1m' : (lesson.id && lesson.id.startsWith('sci-g1m') ? 'sci_g1m' : (lesson.id && lesson.id.startsWith('g6-nafis') ? 'g6_nafis' : (lesson.id && lesson.id.startsWith('g3s') ? 'g3s' : (lesson.id && lesson.id.startsWith('g2s') ? 'g2s' : (lesson.id && lesson.id.startsWith('g1s') ? 'g1s' : (lesson.id && lesson.id.startsWith('g3m') ? 'g3m' : (lesson.id && lesson.id.startsWith('g2m') ? 'g2m' : (lesson.id && lesson.id.startsWith('g1m') ? 'g1m' : 'g6'))))))))))));
    if (type === 'mcq') {
      const m = lesson.quiz.mcq[idx];
      if (!m) return null;
      return {
        uid: lesson.id + '-mcq-' + (idx + 1),
        type: 'mcq',
        typeLabel: 'اختيار من متعدد',
        gradeId: inferredGradeId,
        chapterId: lesson.chapter_id || '',
        chapterNumber: (lesson.chapter || '').split(':')[0] || '',
        chapterTitle: lesson.chapter || '',
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        lessonTitle: lesson.title,
        q: m.q,
        options: m.options.slice(),
        correct: m.correct,
        explanation: m.explanation,
        difficulty: m.difficulty || 'متوسط',
        marks: m.marks || 1,
        image: m.image || m.fig || '',
        imageCaption: m.imageCaption || ''
      };
    } else if (type === 'tf') {
      const t = lesson.quiz.tf[idx];
      if (!t) return null;
      return {
        uid: lesson.id + '-tf-' + (idx + 1),
        type: 'tf',
        typeLabel: 'صواب وخطأ',
        gradeId: inferredGradeId,
        chapterId: lesson.chapter_id || '',
        chapterNumber: (lesson.chapter || '').split(':')[0] || '',
        chapterTitle: lesson.chapter || '',
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        lessonTitle: lesson.title,
        q: t.statement,
        statement: t.statement,
        is_true: t.is_true,
        explanation: t.explanation,
        difficulty: t.difficulty || 'سهل',
        marks: t.marks || 1,
        image: t.image || t.fig || '',
        imageCaption: t.imageCaption || ''
      };
    } else if (type === 'essay') {
      const e = (lesson.quiz.essay || [])[idx];
      if (!e) return null;
      return {
        uid: lesson.id + '-essay-' + (idx + 1),
        type: 'essay',
        typeLabel: 'مسألة مقالية',
        gradeId: inferredGradeId,
        chapterId: lesson.chapter_id || '',
        chapterNumber: (lesson.chapter || '').split(':')[0] || '',
        chapterTitle: lesson.chapter || '',
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        lessonTitle: lesson.title,
        q: e.q,
        ans: e.ans,
        difficulty: e.difficulty || 'متوسط',
        marks: e.marks || 2,
        lines: e.lines || 3,
        image: e.image || e.fig || '',
        imageCaption: e.imageCaption || ''
      };
    } else if (type === 'ws') {
      const w = (lesson.worksheet && lesson.worksheet.questions || [])[idx];
      if (!w) return null;
      return {
        uid: lesson.id + '-ws-' + (idx + 1),
        type: 'essay',
        typeLabel: 'مسألة استقصائية',
        gradeId: inferredGradeId,
        chapterId: lesson.chapter_id || '',
        chapterNumber: (lesson.chapter || '').split(':')[0] || '',
        chapterTitle: lesson.chapter || '',
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        lessonTitle: lesson.title,
        q: w.q,
        ans: w.ans,
        difficulty: 'متوسط',
        marks: 2,
        lines: 3,
        image: w.image || w.fig || '',
        imageCaption: w.imageCaption || ''
      };
    }
    return null;
  }

  function copyLessonQuestionToWord(lessonId, type, idx) {
    const path = findLessonPath(lessonId);
    if (path && window.FirebaseAuthManager) {
      const lIdx = (path.chapter.lessons || []).findIndex(l => l.id === lessonId);
      if (!window.FirebaseAuthManager.isLessonUnlocked(path.chapter, lIdx >= 0 ? lIdx : 0)) {
        window.FirebaseAuthManager.showToast('🔒 ميزة نسخ الأسئلة إلى Word مخصصة للأعضاء المعتمدين والمدير العام. يرجى تسجيل الدخول للحصول على الاعتماد.', 'warning');
        window.FirebaseAuthManager.openAuthModal();
        return;
      }
    }
    const lesson = window.CURRICULUM_DATA.lessons[lessonId];
    const qObj = buildLessonQuestionPayload(lesson, type, idx);
    const isSec = isSecondaryLesson(lesson || lessonId);
    if (qObj && window.ArabicUtils) {
      window.ArabicUtils.copyQuestionsToWord([qObj], {
        includeAnswers: false,
        numbered: false,
        isSecondary: isSec
      });
    }
  }

  function toggleLessonQuestionInExam(lessonId, type, idx) {
    const lesson = window.CURRICULUM_DATA.lessons[lessonId];
    const qObj = buildLessonQuestionPayload(lesson, type, idx);
    const isSec = isSecondaryLesson(lesson || lessonId);
    if (!qObj || !window.ExamBuilder) return;
    if (window.ExamBuilder.hasQuestion(qObj.uid)) {
      window.ExamBuilder.removeQuestion(qObj.uid);
      if (window.ArabicUtils) window.ArabicUtils.showToast('تمت إزالة السؤال من منشئ الاختبارات.', 'info', isSec);
    } else {
      window.ExamBuilder.addQuestion(qObj);
    }
    renderLessonCockpit();
  }

  function addAllLessonQuestionsToExam(lessonId) {
    const path = findLessonPath(lessonId);
    if (path && window.FirebaseAuthManager) {
      const lIdx = (path.chapter.lessons || []).findIndex(l => l.id === lessonId);
      if (!window.FirebaseAuthManager.isLessonUnlocked(path.chapter, lIdx >= 0 ? lIdx : 0)) {
        window.FirebaseAuthManager.showToast('🔒 ميزة إضافة الأسئلة لمنشئ الاختبارات مخصصة للأعضاء المعتمدين والمدير العام.', 'warning');
        window.FirebaseAuthManager.openAuthModal();
        return;
      }
    }
    const lesson = window.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson || !window.ExamBuilder) return;
    const all = [];
    (lesson.quiz.mcq || []).forEach((_, i) => all.push(buildLessonQuestionPayload(lesson, 'mcq', i)));
    (lesson.quiz.tf || []).forEach((_, i) => all.push(buildLessonQuestionPayload(lesson, 'tf', i)));
    (lesson.quiz.essay || []).forEach((_, i) => all.push(buildLessonQuestionPayload(lesson, 'essay', i)));
    window.ExamBuilder.addQuestions(all.filter(Boolean));
    renderLessonCockpit();
  }

  function buildBreadcrumbsHtml(pathInfo, lesson) {
    if (pathInfo) {
      const { stage, grade, term, chapter } = pathInfo;
      const isSec = stage.id === 'secondary';
      const f = (v) => escHtml(fmtStageDigits(v, isSec));
      const allLessons = getAllLessonsList();
      const currentIdx = allLessons.findIndex(item => item.id === lesson.id);
      const hasPrev = currentIdx > 0;
      const hasNext = currentIdx >= 0 && currentIdx < allLessons.length - 1;

      const stagesDropHtml = (window.CURRICULUM_DATA.stages || []).map(s => `
        <div class="crumb-dropdown-item ${s.id === stage.id ? 'active' : ''}" onclick="window.Platform.selectFirstLessonOfStage('${s.id}')">
          <span>${s.icon} ${escHtml(fmtStageDigits(s.name, s.id === 'secondary'))}</span>
          ${s.id === stage.id ? '<span>✓</span>' : ''}
        </div>
      `).join('');

      const gradesDropHtml = (stage.grades || []).map(g => `
        <div class="crumb-dropdown-item ${g.id === grade.id ? 'active' : ''}" onclick="window.Platform.selectFirstLessonOfGrade('${g.id}')">
          <span>🎓 ${f(g.name)}</span>
          ${g.id === grade.id ? '<span>✓</span>' : ''}
        </div>
      `).join('');

      const termsDropHtml = (grade.terms || []).map(t => `
        <div class="crumb-dropdown-item ${t.id === term.id ? 'active' : ''}" onclick="window.Platform.selectFirstLessonOfTerm('${grade.id}', '${t.id}')">
          <span>${t.icon || '📅'} ${f(t.name)}</span>
          ${t.id === term.id ? '<span>✓</span>' : ''}
        </div>
      `).join('');

      const chaptersDropHtml = (term.chapters || []).map(ch => `
        <div class="crumb-dropdown-item ${ch.id === chapter.id ? 'active' : ''}" onclick="window.Platform.selectFirstLessonOfChapter('${ch.id}')">
          <span>📖 ${f(ch.number)}: ${f(ch.title)}</span>
          ${ch.id === chapter.id ? '<span>✓</span>' : ''}
        </div>
      `).join('');

      const lessonsDropHtml = (chapter.lessons || []).map(l => `
        <div class="crumb-dropdown-item ${l.id === lesson.id ? 'active' : ''}" onclick="window.Platform.selectLesson('${l.id}')">
          <span style="display:flex; align-items:center; gap:6px;">
            <span class="lesson-status-dot ${l.status === 'completed' ? 'completed' : 'roadmap'}"></span>
            ${f(l.number)} ${f(l.title)}
          </span>
          ${l.id === lesson.id ? '<span>✓</span>' : ''}
        </div>
      `).join('');

      return `
        <nav class="tree-breadcrumb-nav" aria-label="المسار التعليمي الهرمي">
          <div class="tree-crumb-root-label">
            <span>🧭 المسار التعليمي:</span>
          </div>

          <div class="tree-crumb-item" onclick="window.Platform.toggleCrumbDropdown(event, 'crumb-drop-stage')" title="المرحلة التعليمية">
            <span>${stage.icon} ${f(stage.name)}</span>
            <span class="crumb-arrow">▾</span>
            <div class="crumb-dropdown" id="crumb-drop-stage">
              ${stagesDropHtml}
            </div>
          </div>

          <span class="crumb-sep">/</span>

          <div class="tree-crumb-item" onclick="window.Platform.toggleCrumbDropdown(event, 'crumb-drop-grade')" title="الصف الدراسي">
            <span>🎓 ${f(grade.name)}</span>
            <span class="crumb-arrow">▾</span>
            <div class="crumb-dropdown" id="crumb-drop-grade">
              ${gradesDropHtml}
            </div>
          </div>

          <span class="crumb-sep">/</span>

          <div class="tree-crumb-item" onclick="window.Platform.toggleCrumbDropdown(event, 'crumb-drop-term')" title="الفصل الدراسي">
            <span>${term.icon || '📅'} ${f(term.name)}</span>
            <span class="crumb-arrow">▾</span>
            <div class="crumb-dropdown" id="crumb-drop-term">
              ${termsDropHtml}
            </div>
          </div>

          <span class="crumb-sep">/</span>

          <div class="tree-crumb-item" onclick="window.Platform.toggleCrumbDropdown(event, 'crumb-drop-chapter')" title="الباب أو الفصل">
            <span>📖 ${f(chapter.number)}: ${f(chapter.title)}</span>
            <span class="crumb-arrow">▾</span>
            <div class="crumb-dropdown" id="crumb-drop-chapter">
              ${chaptersDropHtml}
            </div>
          </div>

          <span class="crumb-sep">/</span>

          <div class="tree-crumb-item current-lesson" onclick="window.Platform.toggleCrumbDropdown(event, 'crumb-drop-lesson')" title="الدرس الحالي">
            <span class="lesson-status-dot completed" style="margin-left:4px;"></span>
            <span>${isAssessmentLesson(lesson) ? (getAssessmentIcon(lesson) + ' ' + f(lesson.title)) : ('🎯 ' + f(lesson.number) + ': ' + f(lesson.title))}</span>
            <span class="crumb-arrow">▾</span>
            <div class="crumb-dropdown" id="crumb-drop-lesson">
              ${lessonsDropHtml}
            </div>
          </div>

          <div class="tree-crumb-nav-steppers">
            <button type="button" class="crumb-stepper-btn" onclick="window.Platform.goToPrevLesson()" ${hasPrev ? '' : 'disabled'} title="الانتقال للدرس السابق">
              ▶ السابق
            </button>
            <button type="button" class="crumb-stepper-btn" onclick="window.Platform.goToNextLesson()" ${hasNext ? '' : 'disabled'} title="الانتقال للدرس التالي">
              التالي ◀
            </button>
          </div>
        </nav>
      `;
    }
    const isSecFallback = isSecondaryLesson(lesson);
    const ff = (v) => escHtml(fmtStageDigits(v || '', isSecFallback));
    return `
      <div class="breadcrumb-trail">
        <span>🏫 ${ff(lesson.stage)}</span>
        <span>/</span>
        <span>🎓 ${ff(lesson.grade)}</span>
        <span>/</span>
        <span>📅 ${ff(lesson.term)}</span>
        <span>/</span>
        <span>📖 ${ff(lesson.chapter)}</span>
      </div>
    `;
  }

  function renderVisitorLockedLessonGate(lesson, pathInfo) {
    if (!viewportArea) return;
    const isSec = isSecondaryLesson(lesson);
    const dN = (v) => fmtStageDigits(v, isSec);
    const topTreeBreadcrumbsHtml = buildBreadcrumbsHtml(pathInfo, lesson);

    const currentUser = window.FirebaseAuthManager ? window.FirebaseAuthManager.getCurrentUser() : null;
    const isPending = currentUser && currentUser.role === 'pending';

    viewportArea.innerHTML = `
      <div class="lesson-cockpit-header">
        ${topTreeBreadcrumbsHtml}
        <div class="lesson-header-main">
          <div class="lesson-title-area">
            <h2>${formatLessonHeading(lesson, isSec)}</h2>
            <div class="lesson-subtitle">${(isSec && lesson.english_title) ? (escHtml(dN(lesson.english_title)) + ' • ') : ''}صفحات الكتاب المدرسي: ${escHtml(dN(lesson.pages))}</div>
            <div class="lesson-meta-badges">
              <span class="meta-badge red">🔒 محتوى مخصص للأعضاء المعتمدين</span>
              <span class="meta-badge">📖 ${escHtml(dN(lesson.chapter || ''))}</span>
              <span class="meta-badge">💡 إشراف: أ. محمد عبدالله جمعة</span>
            </div>
          </div>
        </div>
      </div>

      <div class="locked-lesson-container">
        <div class="locked-shield-card">
          <div class="locked-shield-icon">🔒</div>
          <h3 class="locked-shield-title">هذا الدرس مخصص للأعضاء المعتمدين</h3>
          
          <div class="locked-shield-notice">
            <strong>📢 سياسة وصول الزوار والمعاينة النموذجية:</strong>
            <p style="margin-top:6px; line-height:1.7;">
              يُتاح لزوار المنصة الكرام استعراض <strong>أول درسين مجاناً من كل فصل دراسي</strong> كعينة معاينة شاملة لكافة المحتويات والأنشطة والتحضير الميداني والاختبارات.
            </p>
            <p style="margin-top:6px; line-height:1.7;">
              للوصول إلى هذا الدرس (<strong>${escHtml(dN(lesson.number))}: ${escHtml(dN(lesson.title))}</strong>) وبقية دروس المنهج، يرجى تسجيل الدخول بحساب Google أو رقم الجوال ليتم اعتماد حسابك من قبل المدير العام (أ. محمد عبدالله جمعة).
            </p>
          </div>

          ${isPending ? `
            <div class="pending-approval-banner">
              <span style="font-size:2rem;">⏳</span>
              <div>
                <strong style="color:#b45309; font-size:1.05rem;">حسابك قيد المراجعة والاعتماد من قبل المدير العام:</strong>
                <p style="margin-top:4px; color:#475569; line-height:1.6;">مرحباً بك (${escHtml(currentUser.displayName)}). تم تسجيل طلب اعتمادك بنجاح وهو قيد المراجعة حالياً من قبل خبير الرياضيات والمدير العام (أ. محمد عبدالله جمعة). ستتاح لك كافة المناهج المتاحة والخصائص فور الاعتماد.</p>
              </div>
            </div>
          ` : `
            <div class="locked-action-btns">
              <button type="button" class="nav-btn primary large" onclick="window.FirebaseAuthManager.openAuthModal()">
                🔑 <span>تسجيل الدخول / طلب اعتماد العضوية</span>
              </button>
              <button type="button" class="nav-btn large director" onclick="window.FirebaseAuthManager.signInAsDirector()">
                👑 <span>دخول المدير العام (أ. محمد عبدالله جمعة)</span>
              </button>
            </div>
          `}

          <!-- بطاقة التواصل المباشر وطلب العضوية عبر واتساب وهاتف -->
          <div class="membership-direct-contact-card" style="margin:20px 0; background:linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border:2px solid #86efac; border-radius:14px; padding:18px 20px; text-align:center; box-shadow:0 4px 14px rgba(16, 185, 129, 0.08);">
            <div style="display:flex; align-items:center; justify-content:center; gap:8px; margin-bottom:8px;">
              <span style="font-size:1.7rem;">💬</span>
              <h4 style="font-size:1.15rem; font-weight:800; color:#065f46; margin:0;">طلب تفعيل العضوية والتواصل المباشر</h4>
            </div>
            <p style="font-size:0.92rem; color:#047857; margin-bottom:12px; line-height:1.6;">
              لطلب اعتماد العضوية وفتح الوصول الكامل لجميع المناهج الدراسية وبنك الأسئلة، تواصل مباشرة مع <strong>أ. محمد عبدالله جمعة</strong>:
            </p>
            <div style="display:inline-flex; align-items:center; justify-content:center; gap:10px; background:#ffffff; border:1.5px dashed #10b981; border-radius:10px; padding:8px 18px; margin-bottom:14px; font-size:1.18rem; font-weight:800; color:#065f46; direction:ltr;">
              <span>📱 0545841974</span>
              <span style="color:#cbd5e1; font-weight:normal;">|</span>
              <span style="color:#047857;">+966545841974</span>
            </div>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <a href="https://wa.me/966545841974?text=${encodeURIComponent('السلام عليكم ورحمة الله وبركاته، أستاذ محمد عبدالله جمعة، أود طلب تفعيل واعتماد العضوية الكاملة لجميع المناهج المتاحة في منصة الرائد التعليمية للرياضيات.')}"
                 target="_blank" 
                 rel="noopener noreferrer"
                 style="display:inline-flex; align-items:center; justify-content:center; gap:8px; background:#25D366; color:#ffffff; font-weight:800; font-size:0.95rem; padding:10px 22px; border-radius:10px; text-decoration:none; box-shadow:0 3px 12px rgba(37, 211, 102, 0.35);">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2M12.04 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.67 12.04 3.67M9.53 7.35C9.34 7.35 9.04 7.42 8.78 7.7C8.53 7.97 7.82 8.63 7.82 10C7.82 11.37 8.82 12.69 8.96 12.87C9.1 13.06 10.93 15.87 13.73 17.08C14.4 17.36 14.92 17.54 15.33 17.67C16 17.88 16.63 17.85 17.12 17.78C17.67 17.7 18.8 17.09 19.04 16.42C19.28 15.75 19.28 15.17 19.21 15.06C19.14 14.94 18.95 14.87 18.66 14.73C18.38 14.59 17.01 13.91 16.75 13.82C16.5 13.72 16.31 13.68 16.12 13.96C15.93 14.24 15.39 14.87 15.22 15.06C15.06 15.25 14.89 15.27 14.61 15.13C14.33 14.99 13.42 14.69 12.35 13.74C11.51 13 10.95 12.08 10.78 11.8C10.62 11.52 10.76 11.37 10.9 11.23C11.03 11.1 11.19 10.89 11.33 10.73C11.47 10.56 11.52 10.45 11.61 10.26C11.71 10.07 11.66 9.91 11.59 9.77C11.52 9.63 10.95 8.24 10.72 7.68C10.49 7.13 10.26 7.21 10.09 7.2C9.93 7.2 9.74 7.2 9.55 7.2L9.53 7.35Z"/>
                </svg>
                <span>تواصل عبر واتساب لطلب العضوية</span>
              </a>
              <a href="tel:+966545841974" 
                 style="display:inline-flex; align-items:center; justify-content:center; gap:6px; background:#ffffff; color:#065f46; border:1.5px solid #10b981; font-weight:700; font-size:0.92rem; padding:10px 18px; border-radius:10px; text-decoration:none;">
                <span>📞 اتصال هاتفي</span>
              </a>
            </div>
          </div>

          <div class="locked-features-list">
            <h4 style="color:#1e3a8a; font-weight:800; margin-bottom:12px;">مزايا الحساب المعتمد والوصول الإداري:</h4>
            <div class="features-check-grid">
              <div class="feat-item">✓ وصول غير محدود لكافة دروس ومناهج الرياضيات المتاحة (المرحلة الابتدائية، المتوسطة، والثانوية) بجميع فصولها الدراسية.</div>
              <div class="feat-item">✓ التحضير الميداني الشامل المعتمد بـ ${fmtStageDigits(6, isSec)} محطات متكاملة وتوزيع زمني واقعي (${fmtStageDigits(45, isSec)} دقيقة).</div>
              <div class="feat-item">✓ استوديو توليد التحضير بالذكاء الاصطناعي مع تخصيص زمن الحصة والأنماط التدريسية.</div>
              <div class="feat-item">✓ نسخ التحضير الميداني والأسئلة بضغطة زر إلى Word بصيغة جداول رسمية جاهزة للطباعة.</div>
              <div class="feat-item">✓ بنك الأسئلة الشامل ومنشئ الاختبارات مع نماذج الإجابة وسلم الدرجات لكافة الصفوف.</div>
              <div class="feat-item">✓ حماية فائقة للحساب من المشاركة عبر تقنية الجلسة النشطة الواحدة (Single Active Session).</div>
            </div>
          </div>

          <div style="margin-top:22px; text-align:center;">
            <button type="button" class="nav-btn" onclick="window.Platform.goToPrevLesson()">
              ◀ الانتقال للدرس السابق (أحد الدروس المفتوحة للمعاينة)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ================= Render Lesson Cockpit =================
  function renderLessonCockpit() {
    try {
      if (!viewportArea) viewportArea = document.getElementById('app-viewport');
      if (!viewportArea) return;
      if (!window.CURRICULUM_DATA || !window.CURRICULUM_DATA.lessons) {
        viewportArea.innerHTML = `
          <div style="padding:40px 20px; text-align:center; background:#ffffff; border-radius:16px; margin:20px; box-shadow:0 4px 20px rgba(0,0,0,0.06);">
            <div style="font-size:2.5rem; margin-bottom:12px;">⏳</div>
            <h3 style="font-weight:800; color:#1e3a8a; margin-bottom:8px;">جاري تحميل محتوى الدرس وبيانات المنهج...</h3>
            <p style="color:#64748b; font-size:0.9rem;">يُرجى الانتظار بضع ثوانٍ بينما تكتمل مزامنة الدروس السحابية.</p>
          </div>
        `;
        setTimeout(() => {
          if (window.CURRICULUM_DATA && window.CURRICULUM_DATA.lessons) renderLessonCockpit();
        }, 200);
        return;
      }
      const lesson = window.CURRICULUM_DATA.lessons[state.currentLessonId];
      if (!lesson) {
        renderUnfinishedLessonPlaceholder(state.currentLessonId);
        return;
      }

    const pathInfo = findLessonPath(lesson.id);
    let isLessonUnlocked = true;
    if (pathInfo && window.FirebaseAuthManager) {
      const lIdx = (pathInfo.chapter.lessons || []).findIndex(l => l.id === lesson.id);
      isLessonUnlocked = window.FirebaseAuthManager.isLessonUnlocked(pathInfo.chapter, lIdx >= 0 ? lIdx : 0);
    }

    if (!isLessonUnlocked) {
      renderVisitorLockedLessonGate(lesson, pathInfo);
      return;
    }

    const isSec = isSecondaryLesson(lesson);
    const hasBookActions = isFullBookLesson(lesson);
    const dN = (v) => fmtStageDigits(v, isSec);
    const mH = (v) => fmtStageMath(v, isSec);
    const quiz = lesson.quiz || { mcq: [], tf: [], essay: [] };
    const essays = quiz.essay || [];
    const quizStats = state.quizScores[lesson.id] || { answeredCount: 0, correctCount: 0, userAnswers: {} };
    const totalAutoQ = (quiz.mcq || []).length + (quiz.tf || []).length;
    const examApi = window.ExamBuilder;
    const isApproved = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isApproved === 'function' && window.FirebaseAuthManager.isApproved();
    const isAdmin = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isAdmin === 'function' && window.FirebaseAuthManager.isAdmin();
    const isPending = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isPending === 'function' && window.FirebaseAuthManager.isPending();

    const topTreeBreadcrumbsHtml = buildBreadcrumbsHtml(pathInfo, lesson);

    let html = `
      <!-- Cockpit Header Banner -->
      <div class="lesson-cockpit-header">
        ${topTreeBreadcrumbsHtml}
        <div class="lesson-header-main">
          <div class="lesson-title-area">
            <h2>${formatLessonHeading(lesson, isSec)}</h2>
            <div class="lesson-subtitle">${(isSec && lesson.english_title) ? (escHtml(dN(lesson.english_title)) + ' • ') : ''}صفحات الكتاب المدرسي: ${escHtml(dN(lesson.pages))}</div>
            <div class="lesson-meta-badges">
              ${isAdmin ? `
                <span class="meta-badge admin-member" title="حساب المدير العام">👑 الحساب: المدير العام (أ. محمد عبدالله جمعة)</span>
              ` : (isApproved ? `
                <span class="meta-badge verified-member" title="عضوية معتمدة رسمياً">🌟 العضوية: معتمد رسمي ✓</span>
              ` : (isPending ? `
                <span class="meta-badge pending-member" title="الحساب قيد مراجعة واعتماد المدير العام">⏳ العضوية: قيد المراجعة</span>
              ` : `
                <span class="meta-badge visitor-member" onclick="window.FirebaseAuthManager.openAuthModal()" style="cursor:pointer;" title="انقر لتسجيل الدخول وطلب الاعتماد">🔒 نسخة تجريبية (اطلب الاعتماد) ↗</span>
              `))}
              <span class="meta-badge green">✓ ${escHtml(dN(lesson.badge || 'مكتمل وشامل'))}</span>
              <span class="meta-badge orange" onclick="window.Platform.switchLessonTab('quiz')" style="cursor:pointer;" title="انقر للانتقال المباشر وحل الاختبار المقنن">📝 الاختبار: ${dN(quiz.mcq.length)} اختيار + ${dN(quiz.tf.length)} ص/خ${essays.length ? (' + ' + dN(essays.length) + ' مقالي') : ''}</span>
              <span class="meta-badge">💡 إشراف: أ. محمد عبدالله جمعة</span>
            </div>
          </div>
          <div class="lesson-header-actions">
            <button class="nav-btn success" onclick="window.Platform.openCurrentLessonHtmlGenerator()" title="توليد وتصدير صفحة تفاعلية مستقلة بصيغة HTML للدرس تعمل دون إنترنت">🌐 صفحة تفاعلية (HTML)</button>
            ${hasBookActions ? `<button class="nav-btn" onclick="window.Platform.addAllLessonQuestionsToExam('${lesson.id}')">➕ أضف أسئلة الدرس للاختبار</button>` : ''}
            <button class="nav-btn primary" onclick="window.PrintAndHtmlManager ? window.PrintAndHtmlManager.triggerPrint() : window.print()">🖨️ طباعة الدرس</button>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs for the Lesson -->
      <div class="lesson-nav-tabs" role="tablist" aria-label="أقسام الدرس">
        <button class="lesson-tab-button ${state.activeLessonTab === 'prep' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('prep')" title="التحضير الميداني الشامل المعتمد">
          📋 التحضير الميداني الشامل
        </button>
        <button class="lesson-tab-button ${state.activeLessonTab === 'summary' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('summary')" title="الملخص ومطوية المفاهيم والقوانين">
          📚 الملخص والمفاهيم
        </button>
        <button class="lesson-tab-button ${state.activeLessonTab === 'explain' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('explain')" title="الشارح التفصيلي للجزئيات بالأمثلة التوضيحية">
          🧠 الشارح بالأمثلة
        </button>
        <button class="lesson-tab-button ${state.activeLessonTab === 'worksheet' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('worksheet')" title="ورقة العمل الاستقصائية">
          📄 ورقة العمل
        </button>
        <button class="lesson-tab-button ${state.activeLessonTab === 'tools' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('tools')" title="${escHtml(dN((lesson.lesson_tools && lesson.lesson_tools.title) || 'المختبر والأدوات التفاعلية'))}">
          🖥️ المختبر التفاعلي
        </button>
        <button class="lesson-tab-button ${state.activeLessonTab === 'quiz' ? 'active' : ''}" onclick="window.Platform.switchLessonTab('quiz')" title="الاختبار المقنن: ${dN(quiz.mcq.length)} اختيار + ${dN(quiz.tf.length)} صواب وخطأ${essays.length ? (' + ' + dN(essays.length) + ' مقالي') : ''}">
          📝 الاختبار المقنن (${dN(totalAutoQ + essays.length)})
        </button>
      </div>

      <!-- Tab 1: Comprehensive Field Lesson Preparation (Master Unified Standard) -->
      <div class="tab-pane-content ${state.activeLessonTab === 'prep' ? 'active' : ''}" id="tab-prep">
        ${window.LessonPrepManager ? window.LessonPrepManager.renderPane(lesson) : ''}
      </div>

      <!-- Tab 3: Summary & Concept Guide -->
      <div class="tab-pane-content ${state.activeLessonTab === 'summary' ? 'active' : ''}" id="tab-summary">
        <div class="summary-container">
          <div class="card-section-title">
            <span>📚 الخلاصة المعرفية ومطوية المفاهيم والقوانين</span>
          </div>
          <div style="font-size:1.05rem; line-height:1.7; margin-bottom:16px;">
            <strong>📌 المفهوم الأساسي:</strong> ${mH(lesson.summary.concept)}
          </div>
          <div style="margin-bottom:16px;">
            <strong style="color:var(--primary);">الطرق والخصائص الإجرائية:</strong>
            <ul style="margin-right:24px; margin-top:8px; line-height:1.8;">
              ${lesson.summary.methods.map(m => `<li>${mH(m)}</li>`).join('')}
            </ul>
          </div>
          <div class="golden-rule-box">
            <span class="golden-rule-icon">🌟</span>
            <div>
              <strong>القاعدة الذهبية للمعلم والطالب:</strong>
              <div>${mH(lesson.summary.golden_rule)}</div>
            </div>
          </div>
          <div class="solved-example-box">
            <div class="solved-example-title">
              <span>✍️ مثال محلول تطبيقي شامل:</span>
            </div>
            <div class="solved-example-body">${mH(lesson.summary.solved_example)}</div>
          </div>
          ${(lesson.figures && lesson.figures.length) ? `
            <div style="margin-top:20px;">
              <strong style="color:var(--primary); display:block; margin-bottom:10px;">🖼️ الأشكال والتمثيلات المعتمدة في الدرس (اضغط للتكبير):</strong>
              <div class="lesson-figures-grid">
                ${lesson.figures.map(fig => {
                  const imgSrc = typeof fig === 'string' ? fig : ((fig && fig.image) || '');
                  if (!imgSrc) return '';
                  const rawCap = (typeof fig === 'object' && fig && fig.caption) ? fig.caption : '';
                  const cap = dN(rawCap);
                  return `
                    <div class="lesson-figure-card">
                      <img src="${escHtml(imgSrc)}" alt="${escHtml(cap || 'شكل تعليمي')}" loading="lazy"
                        onclick="window.Platform.openImageLightbox(this.getAttribute('src'), this.getAttribute('data-caption'), ${isSec})"
                        data-caption="${escHtml(cap)}" />
                      ${cap ? `<div class="lesson-figure-caption">${escHtml(cap)}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Tab 2b: Hybrid Concept Explainer with Worked Examples -->
      <div class="tab-pane-content ${state.activeLessonTab === 'explain' ? 'active' : ''}" id="tab-explain">
        ${window.ConceptExplainer ? window.ConceptExplainer.renderPane(lesson) : ''}
      </div>

      <!-- Tab 4: Inquiry Worksheet -->
      <div class="tab-pane-content ${state.activeLessonTab === 'worksheet' ? 'active' : ''}" id="tab-worksheet">
        <div class="worksheet-container">
          <div class="card-section-title" style="justify-content:space-between;">
            <span>📄 ${escHtml(dN(lesson.worksheet.title))}</span>
            <button class="nav-btn" onclick="window.Platform.toggleAllSolutions()">إظهار / إخفاء جميع الحلول</button>
          </div>
          ${lesson.worksheet.questions.map((q, idx) => `
            <div class="ws-item">
              <div class="ws-question-text">${mH(q.q)}</div>
              ${renderQuestionFigure(q, isSec)}
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <button class="ws-toggle-btn" onclick="window.Platform.toggleWsSolution('ws-sol-${idx}')">
                  <span>💡 إظهار الحل النموذجي</span>
                </button>
                <button class="qb-act-btn copy-word-btn" type="button" onclick="window.Platform.copyLessonQuestionToWord('${lesson.id}', 'ws', ${idx})">
                  📋 نسخ لـ Word
                </button>
              </div>
              <div class="ws-solution-box" id="ws-sol-${idx}">
                <strong>الحل النموذجي:</strong> ${mH(q.ans)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Tab 5: Interactive Tools & Smart Boards (المختبر والأدوات التفاعلية المخصصة) -->
      <div class="tab-pane-content ${state.activeLessonTab === 'tools' ? 'active' : ''}" id="tab-tools">
        ${renderLessonToolsPane(lesson, isSec)}
      </div>

      <!-- Tab 6: STANDARDIZED QUIZ (10 MCQs + 5 TF + Essay) -->
      <div class="tab-pane-content ${state.activeLessonTab === 'quiz' ? 'active' : ''}" id="tab-quiz">
        <div class="quiz-cockpit">
          ${(() => {
            const isUserFullyAuthorized = isApproved || isAdmin;
            const displayedMcqs = isUserFullyAuthorized ? quiz.mcq : (quiz.mcq || []).slice(0, 5);
            const hasLockedMcqs = !isUserFullyAuthorized && (quiz.mcq || []).length > 5;
            const displayedTfs = isUserFullyAuthorized ? quiz.tf : (quiz.tf || []).slice(0, 5);
            const hasLockedTfs = !isUserFullyAuthorized && (quiz.tf || []).length > 5;
            const displayedEssays = isUserFullyAuthorized ? essays : (essays || []).slice(0, 5);
            const hasLockedEssays = !isUserFullyAuthorized && (essays || []).length > 5;
            const totalPreviewCount = displayedMcqs.length + displayedTfs.length;

            return `
              <div class="quiz-header-banner">
                <div>
                  <h3 style="font-size:1.25rem; font-weight:800; margin-bottom:4px;">📝 الاختبار المقنن والتقييم الإلكتروني الفوري</h3>
                  <p style="font-size:0.88rem; opacity:0.9;">مكون من ${dN(quiz.mcq.length)} فقرات اختيار من متعدد بأربع خيارات أفقية + ${dN(quiz.tf.length)} فقرات صواب وخطأ${essays.length ? (' + ' + dN(essays.length) + ' مسائل مقالية') : ''}</p>
                </div>
                <div class="quiz-score-badge" id="quiz-live-score">
                  ${isUserFullyAuthorized 
                    ? `الدرجة: ${dN(quizStats.correctCount)} / ${dN(totalAutoQ)}`
                    : `الدرجة: ${dN(quizStats.correctCount)} / ${dN(totalPreviewCount)} (معاينة ${dN(5)} أسئلة)`
                  }
                </div>
              </div>

              <!-- Part 1: 10 MCQs with 4 Horizontal Options -->
              <div class="quiz-part-title">
                <span>🔹 القسم الأول: أسئلة الاختيار من متعدد (${dN(quiz.mcq.length)} فقرات - ${dN(4)} خيارات أفقية)${!isUserFullyAuthorized ? ` [معاينة ${dN(5)} أسئلة]` : ''}</span>
                <span style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">(لكل فقرة خيار واحد فقط صحيح)</span>
              </div>

              <div class="mcq-list">
                ${displayedMcqs.map((mcq, qIdx) => {
                  const userAns = quizStats.userAnswers['mcq-' + qIdx];
                  const isAnswered = userAns !== undefined;
                  const uid = lesson.id + '-mcq-' + (qIdx + 1);
                  const inExam = examApi && examApi.hasQuestion(uid);
                  const letters = isSec ? ['A', 'B', 'C', 'D'] : ['أ', 'ب', 'ج', 'د'];
                  return `
                    <div class="question-card" id="card-mcq-${qIdx}">
                      <div class="question-header" style="justify-content:space-between; width:100%;">
                        <div style="display:flex; align-items:flex-start; gap:10px; flex:1;">
                          <span class="q-badge">س ${dN(qIdx + 1)}</span>
                          <span class="q-text">${mH(mcq.q)}</span>
                        </div>
                        <div class="q-inline-tools">
                          ${mcq.difficulty ? `<span class="qb-pill">${escHtml(dN(mcq.difficulty))}</span>` : ''}
                          <button type="button" class="qb-act-btn copy-word-btn" onclick="window.Platform.copyLessonQuestionToWord('${lesson.id}', 'mcq', ${qIdx})">📋 نسخ لـ Word</button>
                          <button type="button" class="qb-act-btn add-exam-btn ${inExam ? 'added' : ''}" onclick="window.Platform.toggleLessonQuestionInExam('${lesson.id}', 'mcq', ${qIdx})">${inExam ? '✓ مضاف' : '➕ للاختبار'}</button>
                        </div>
                      </div>
                      ${renderQuestionFigure(mcq, isSec)}
                      <div class="mcq-options-horizontal">
                        ${mcq.options.map((opt, optIdx) => {
                          let btnClass = 'opt-btn';
                          if (isAnswered) {
                            if (optIdx === mcq.correct) btnClass += ' correct';
                            else if (optIdx === userAns) btnClass += ' wrong';
                          }
                          return `
                            <button class="${btnClass}" ${isAnswered ? 'disabled' : ''} onclick="window.Platform.answerMCQ(${qIdx}, ${optIdx})">
                              <span class="opt-letter">${letters[optIdx]}</span>
                              <span class="opt-text">${mH(opt)}</span>
                            </button>
                          `;
                        }).join('')}
                      </div>
                      <div class="q-explanation-box ${isAnswered ? 'show' : ''}" id="exp-mcq-${qIdx}">
                        <strong>💡 التفسير الرياضي:</strong> ${mH(mcq.explanation)}
                      </div>
                    </div>
                  `;
                }).join('')}
                ${hasLockedMcqs ? `
                  <div class="quiz-locked-gate">
                    <div class="qlg-shield-icon">🔒</div>
                    <div class="qlg-info">
                      <div class="qlg-title">الأسئلة المقننة المتبقية (من س ${dN(6)} إلى س ${dN(10)}) مخصصة للأعضاء المعتمدين والمدير العام</div>
                      <div class="qlg-desc">
                        وفق ضوابط المنصة، يُسمح لغير الأعضاء المعتمدين بمعاينة ${dN(5)} أسئلة فقط لكل نوع. سجّل دخولك واطلب اعتماد العضوية فوراً لفتح كافة أسئلة الاختبار المقنن بالكامل (${dN(10)} اختيار من متعدد + ${dN(5)} صواب وخطأ + ${dN(3)} مقالي) مع التفسيرات الرياضية، وإتاحة تصديرها لـ Word وبنك الأسئلة الشامل.
                      </div>
                    </div>
                    <button type="button" class="qlg-action-btn" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()">
                      🔑 تسجيل الدخول / طلب اعتماد العضوية ↗
                    </button>
                  </div>
                ` : ''}
              </div>

              <!-- Part 2: 5 True / False Questions -->
              <div class="quiz-part-title">
                <span>🔹 القسم الثاني: أسئلة الصواب والخطأ (${dN(quiz.tf.length)} فقرات)${!isUserFullyAuthorized && hasLockedTfs ? ` [معاينة ${dN(5)} أسئلة]` : ''}</span>
                <span style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">(حدد صواب أو خطأ مع التبرير)</span>
              </div>

              <div class="tf-list">
                ${displayedTfs.map((tf, qIdx) => {
                  const userAns = quizStats.userAnswers['tf-' + qIdx];
                  const isAnswered = userAns !== undefined;
                  const uid = lesson.id + '-tf-' + (qIdx + 1);
                  const inExam = examApi && examApi.hasQuestion(uid);
                  let trueClass = 'tf-btn opt-true';
                  let falseClass = 'tf-btn opt-false';

                  if (isAnswered) {
                    if (tf.is_true) {
                      trueClass += ' correct';
                      if (userAns === false) falseClass += ' wrong';
                    } else {
                      falseClass += ' correct';
                      if (userAns === true) trueClass += ' wrong';
                    }
                  }

                  return `
                    <div class="question-card" id="card-tf-${qIdx}">
                      <div class="question-header" style="justify-content:space-between; width:100%;">
                        <div style="display:flex; align-items:flex-start; gap:10px; flex:1;">
                          <span class="q-badge" style="background:#059669;">س ${dN(qIdx + quiz.mcq.length + 1)}</span>
                          <span class="q-text">${mH(tf.statement)}</span>
                        </div>
                        <div class="q-inline-tools">
                          ${tf.difficulty ? `<span class="qb-pill">${escHtml(dN(tf.difficulty))}</span>` : ''}
                          <button type="button" class="qb-act-btn copy-word-btn" onclick="window.Platform.copyLessonQuestionToWord('${lesson.id}', 'tf', ${qIdx})">📋 نسخ لـ Word</button>
                          <button type="button" class="qb-act-btn add-exam-btn ${inExam ? 'added' : ''}" onclick="window.Platform.toggleLessonQuestionInExam('${lesson.id}', 'tf', ${qIdx})">${inExam ? '✓ مضاف' : '➕ للاختبار'}</button>
                        </div>
                      </div>
                      ${renderQuestionFigure(tf, isSec)}
                      <div class="tf-options-horizontal">
                        <button class="${trueClass}" ${isAnswered ? 'disabled' : ''} onclick="window.Platform.answerTF(${qIdx}, true)">
                          <span>✓ صواب</span>
                        </button>
                        <button class="${falseClass}" ${isAnswered ? 'disabled' : ''} onclick="window.Platform.answerTF(${qIdx}, false)">
                          <span>✗ خطأ</span>
                        </button>
                      </div>
                      <div class="q-explanation-box ${isAnswered ? 'show' : ''}" id="exp-tf-${qIdx}">
                        <strong>💡 التفسير الرياضي:</strong> ${mH(tf.explanation)}
                      </div>
                    </div>
                  `;
                }).join('')}
                ${hasLockedTfs ? `
                  <div class="quiz-locked-gate">
                    <div class="qlg-shield-icon">🔒</div>
                    <div class="qlg-info">
                      <div class="qlg-title">بقية أسئلة الصواب والخطأ مخصصة للأعضاء المعتمدين</div>
                      <div class="qlg-desc">سجّل دخولك واطلب الاعتماد لفتح كامل الأسئلة.</div>
                    </div>
                    <button type="button" class="qlg-action-btn" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()">🔑 طلب الاعتماد ↗</button>
                  </div>
                ` : ''}
              </div>

              ${displayedEssays.length ? `
                <!-- Part 3: Essay & Application Problems -->
                <div class="quiz-part-title">
                  <span>🔹 القسم الثالث: المسائل المقالية والتطبيقية (${dN(essays.length)} مسائل)${!isUserFullyAuthorized && hasLockedEssays ? ` [معاينة ${dN(5)} مسائل]` : ''}</span>
                  <span style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">(تُستخدم في الاختبارات الكتابية والنسخ لـ Word)</span>
                </div>
                <div class="tf-list">
                  ${displayedEssays.map((es, eIdx) => {
                    const uid = lesson.id + '-essay-' + (eIdx + 1);
                    const inExam = examApi && examApi.hasQuestion(uid);
                    return `
                      <div class="question-card" id="card-essay-${eIdx}">
                        <div class="question-header" style="justify-content:space-between; width:100%;">
                          <div style="display:flex; align-items:flex-start; gap:10px; flex:1;">
                            <span class="q-badge" style="background:#7c3aed;">س ${dN(eIdx + quiz.mcq.length + quiz.tf.length + 1)}</span>
                            <span class="q-text">${mH(es.q)}</span>
                          </div>
                          <div class="q-inline-tools">
                            <span class="qb-pill marks-pill">${window.ArabicUtils ? window.ArabicUtils.formatMark(es.marks || 2, isSec) : dN(2) + ' درجة'}</span>
                            <button type="button" class="qb-act-btn copy-word-btn" onclick="window.Platform.copyLessonQuestionToWord('${lesson.id}', 'essay', ${eIdx})">📋 نسخ لـ Word</button>
                            <button type="button" class="qb-act-btn add-exam-btn ${inExam ? 'added' : ''}" onclick="window.Platform.toggleLessonQuestionInExam('${lesson.id}', 'essay', ${eIdx})">${inExam ? '✓ مضاف' : '➕ للاختبار'}</button>
                          </div>
                        </div>
                        ${renderQuestionFigure(es, isSec)}
                        <div style="display:flex; gap:8px; margin-top:8px;">
                          <button type="button" class="ws-toggle-btn" onclick="window.Platform.toggleWsSolution('essay-sol-${eIdx}')">💡 إظهار الحل النموذجي</button>
                        </div>
                        <div class="ws-solution-box" id="essay-sol-${eIdx}">
                          <strong>الحل النموذجي:</strong> ${mH(es.ans)}
                        </div>
                      </div>
                    `;
                  }).join('')}
                  ${hasLockedEssays ? `
                    <div class="quiz-locked-gate">
                      <div class="qlg-shield-icon">🔒</div>
                      <div class="qlg-info">
                        <div class="qlg-title">بقية المسائل المقالية مخصصة للأعضاء المعتمدين</div>
                        <div class="qlg-desc">سجّل دخولك واطلب الاعتماد للوصول غير المحدود.</div>
                      </div>
                      <button type="button" class="qlg-action-btn" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()">🔑 طلب الاعتماد ↗</button>
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            `;
          })()}

          <!-- Bottom Actions & Reset -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:24px; padding-top:16px; border-top:1px solid var(--border-light); flex-wrap:wrap; gap:10px;">
            <button class="nav-btn" onclick="window.Platform.resetQuiz('${lesson.id}')">🔄 إعادة الاختبار</button>
            <div style="display:flex; gap:8px;">
              ${hasBookActions ? `<button class="nav-btn" onclick="window.Platform.addAllLessonQuestionsToExam('${lesson.id}')">➕ إضافة كل أسئلة الدرس للاختبار</button>` : ''}
              <button class="nav-btn primary" onclick="window.PrintAndHtmlManager ? window.PrintAndHtmlManager.triggerPrint('quiz') : window.print()">🖨️ طباعة تقرير النتيجة</button>
            </div>
          </div>
        </div>
      </div>
    `;

    viewportArea.innerHTML = html;
    } catch (err) {
      console.error('Critical error in renderLessonCockpit:', err);
      if (viewportArea) {
        viewportArea.innerHTML = `
          <div style="padding:40px 20px; text-align:center; background:#ffffff; border-radius:16px; margin:20px; box-shadow:0 4px 20px rgba(0,0,0,0.06);">
            <div style="font-size:2.5rem; margin-bottom:12px;">⚠️</div>
            <h3 style="font-weight:800; color:#dc2626; margin-bottom:8px;">تنبيه: حدث تعذر في تحميل الدرس</h3>
            <p style="color:#64748b; font-size:0.9rem; margin-bottom:16px;">يرجى النقر على زر إعادة التهيئة لتحديث العرض فوراً.</p>
            <button type="button" class="nav-btn primary" onclick="window.Platform.selectLesson('g6-t1-c1-l1')">🔄 إعادة تحميل الدرس</button>
          </div>
        `;
      }
    }
  }

  // Fallback for roadmap lessons
  function renderUnfinishedLessonPlaceholder(lessonId) {
    viewportArea.innerHTML = `
      <div class="objectives-card" style="text-align:center; padding:48px 24px;">
        <span style="font-size:3.5rem;">🏗️</span>
        <h2 style="font-size:1.6rem; font-weight:800; margin:16px 0 8px 0;">هذا الدرس مدرج في الخطة التعليمية وجاهز للتوسعة</h2>
        <p style="color:var(--text-muted); max-width:600px; margin:0 auto 24px auto;">
          تم تسجيل هذا الدرس بكافة معاييره وتصنيفه الهيكلي حسب الفصلين الدراسيين (الأول والثاني). يمكنك استخدام "استوديو إضافة المناهج" لإدراج محتوى هذا الدرس أو اختباراته مباشرة!
        </p>
        <div style="display:flex; gap:10px; justify-content:center;">
          <button class="nav-btn primary" onclick="window.Platform.switchView('builder')">➕ إضافة محتوى الدرس الآن</button>
          <button class="nav-btn" onclick="window.Platform.selectLesson('g6-t1-c4-l1')">الرجوع للدروس المكتملة</button>
        </div>
      </div>
    `;
  }

  // ================= Interactive Tools Pane =================
  function renderLessonToolsPane(lesson, isSecFlag) {
    const isSec = typeof isSecFlag === 'boolean' ? isSecFlag : isSecondaryLesson(lesson);
    const dN = (v) => fmtStageDigits(v, isSec);
    const tools = lesson.lesson_tools || {};
    const features = tools.features || [];
    const actions = tools.quick_actions || [];
    const toolUrl = getRelevantToolFile(lesson.id);

    return `
      <div class="lesson-tools-container">
        <!-- Tools Header Banner -->
        <div class="tools-header-card" style="background:var(--bg-card); border:1px solid var(--border-light); border-radius:12px; padding:18px 20px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
            <div>
              <div class="tools-badge-pill">🛠️ ${escHtml(dN(tools.widget_badge || 'بيئة التعلم الرقمية والمختبر النشط'))}</div>
              <h3 style="font-size:1.25rem; font-weight:800; margin:6px 0; color:var(--text-main);">${escHtml(dN(tools.title || ('مختبر ' + lesson.title)))}</h3>
              <p style="color:var(--text-muted); font-size:0.92rem; max-width:700px;">${escHtml(dN(tools.description || 'أداة تفاعلية مخصصة تدمج النمذجة البصرية بالتطبيق العملي المباشر.'))}</p>
            </div>
            <div>
              <a href="${toolUrl}" target="_blank" class="nav-btn primary">
                ↗️ فتح الأداة في شاشة كاملة
              </a>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          ${actions.length ? `
            <div class="tools-actions-bar" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; border-top:1px solid var(--border-light); padding-top:12px;">
              ${actions.map(act => `
                <button class="nav-btn" type="button" onclick="window.Platform.runToolAction('${act.id}', '${lesson.id}')">
                  <span>${act.icon}</span>
                  <span>${escHtml(dN(act.label))}</span>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- Features Grid -->
        ${features.length ? `
          <div class="tools-features-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:16px;">
            ${features.map(f => `
              <div style="background:var(--bg-card); border:1px solid var(--border-light); border-radius:8px; padding:10px 14px; font-size:0.88rem; display:flex; align-items:center; gap:8px;">
                <span style="color:var(--primary); font-weight:bold;">✦</span>
                <span>${escHtml(dN(f))}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Interactive Whiteboard & Tool IFrame -->
        <div class="tool-embed-container">
          <iframe class="tool-embed-iframe" src="${toolUrl}" title="${escHtml(dN(tools.title || 'المختبر التفاعلي'))}"></iframe>
        </div>
      </div>
    `;
  }

  function runToolAction(actionId, lessonId) {
    const lesson = window.CURRICULUM_DATA.lessons[lessonId];
    if (!lesson) return;
    if (actionId === 'whiteboard') {
      window.open('عرض_السبورة_التفاعلي_الشامل_المثلثات_SSS_SAS.html', '_blank');
    } else if (actionId === 'simulate') {
      const url = getRelevantToolFile(lessonId);
      window.open(url, '_blank');
    } else if (actionId === 'generate') {
      if (window.ArabicUtils && window.ArabicUtils.showToast) {
        window.ArabicUtils.showToast(`🎯 تم تجهيز نشاط تطبيقي إضافي لدرس: ${lesson.title}`, 'info', isSecondaryLesson(lesson));
      } else {
        alert(`🎯 تم تجهيز نشاط تطبيقي إضافي لدرس: ${lesson.title}`);
      }
    } else {
      const url = getRelevantToolFile(lessonId);
      window.open(url, '_blank');
    }
  }

  // Determine relevant micro-app file based on lesson ID
  function getRelevantToolFile(lessonId) {
    if (lessonId.startsWith('g1s') || lessonId.startsWith('g2s') || lessonId.startsWith('g3s')) {
      return 'عرض_السبورة_التفاعلي_الشامل_المثلثات_SSS_SAS.html';
    }
    if (lessonId.startsWith('g3m') || lessonId.startsWith('g2m') || lessonId.startsWith('g1m')) {
      return 'صيغ_معادلة_المستقيم_حقيبة_تفاعلية.html';
    }
    return 'عرض_السبورة_التفاعلي_الشامل_المثلثات_SSS_SAS.html';
  }

  // ================= Quiz Logic =================
  function answerMCQ(qIdx, optIdx) {
    const isApproved = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isApproved === 'function' && window.FirebaseAuthManager.isApproved();
    const isAdmin = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isAdmin === 'function' && window.FirebaseAuthManager.isAdmin();
    if (!isApproved && !isAdmin && qIdx >= 5) {
      if (window.FirebaseAuthManager && window.FirebaseAuthManager.showToast) {
        const curSec = isSecondaryLesson(state.currentLessonId);
        window.FirebaseAuthManager.showToast(`عفواً، الأسئلة من س ${fmtStageDigits(6, curSec)} إلى س ${fmtStageDigits(10, curSec)} وبقية الاختبار المقنن متاحة حصرياً للأعضاء المعتمدين والمدير العام.`, 'warning');
      }
      return;
    }

    const lesson = window.CURRICULUM_DATA.lessons[state.currentLessonId];
    if (!lesson) return;
    const mcq = lesson.quiz.mcq[qIdx];
    if (!mcq) return;

    if (!state.quizScores[lesson.id]) {
      state.quizScores[lesson.id] = { answeredCount: 0, correctCount: 0, userAnswers: {} };
    }
    const qState = state.quizScores[lesson.id];
    if (qState.userAnswers['mcq-' + qIdx] !== undefined) return; // already answered

    qState.userAnswers['mcq-' + qIdx] = optIdx;
    qState.answeredCount++;
    if (optIdx === mcq.correct) {
      qState.correctCount++;
    }

    saveQuizScores();
    savePlatformState({ updateHash: false });
    renderLessonCockpit();
  }

  function answerTF(qIdx, boolAns) {
    const isApproved = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isApproved === 'function' && window.FirebaseAuthManager.isApproved();
    const isAdmin = window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isAdmin === 'function' && window.FirebaseAuthManager.isAdmin();
    if (!isApproved && !isAdmin && qIdx >= 5) {
      if (window.FirebaseAuthManager && window.FirebaseAuthManager.showToast) {
        window.FirebaseAuthManager.showToast('عفواً، الأسئلة بعد السؤال الخامس متاحة حصرياً للأعضاء المعتمدين والمدير العام.', 'warning');
      }
      return;
    }

    const lesson = window.CURRICULUM_DATA.lessons[state.currentLessonId];
    if (!lesson) return;
    const tf = lesson.quiz.tf[qIdx];
    if (!tf) return;

    if (!state.quizScores[lesson.id]) {
      state.quizScores[lesson.id] = { answeredCount: 0, correctCount: 0, userAnswers: {} };
    }
    const qState = state.quizScores[lesson.id];
    if (qState.userAnswers['tf-' + qIdx] !== undefined) return;

    qState.userAnswers['tf-' + qIdx] = boolAns;
    qState.answeredCount++;
    if (boolAns === tf.is_true) {
      qState.correctCount++;
    }

    saveQuizScores();
    savePlatformState({ updateHash: false });
    renderLessonCockpit();
  }

  function resetQuiz(lessonId) {
    if (state.quizScores[lessonId]) {
      delete state.quizScores[lessonId];
    }
    saveQuizScores();
    renderLessonCockpit();
  }

  // Toggle Worksheet Solution
  function toggleWsSolution(id) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('open');
  }

  function toggleAllSolutions() {
    document.querySelectorAll('.ws-solution-box').forEach(box => {
      box.classList.toggle('open');
    });
  }

  function triggerFlashTransition() {
    const flashBar = document.getElementById('nav-flash-bar');
    if (flashBar) {
      flashBar.classList.remove('flash-active');
      void flashBar.offsetWidth;
      flashBar.classList.add('flash-active');
    }
    const container = document.getElementById('view-container');
    if (container) {
      container.classList.remove('flash-enter');
      void container.offsetWidth;
      container.classList.add('flash-enter');
    }
  }

  function switchLessonTab(tabName) {
    state.activeLessonTab = tabName;
    pendingScrollRestore = null;
    savePlatformState({ scrollY: 0, updateHash: true });
    triggerFlashTransition();
    renderLessonCockpit();
    setTimeout(() => {
      const targetPane = document.getElementById('tab-' + tabName) || document.querySelector('.lesson-nav-tabs');
      if (targetPane && typeof targetPane.scrollIntoView === 'function') {
        targetPane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 40);
  }

  function openGrade(gradeId) {
    state.activeGradeId = gradeId || null;
    if (window.IXLDirectory && typeof window.IXLDirectory.resetGradeFilters === 'function') {
      window.IXLDirectory.resetGradeFilters();
    }
    switchView('ixl-grade');
  }

  function switchView(viewName) {
    state.activeView = viewName;
    pendingScrollRestore = null;
    document.querySelectorAll('.view-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.view === viewName);
    });
    savePlatformState({ scrollY: 0, updateHash: true });
    triggerFlashTransition();
    renderCurrentView();
  }

  // ================= Related Subject Pills Helper (No Stacking) =================
  function renderRelatedSubjectPillsHtml(sub, viewTarget) {
    const related = (window.SubjectsRegistry && typeof window.SubjectsRegistry.getRelatedSubjects === 'function')
      ? window.SubjectsRegistry.getRelatedSubjects(sub.id)
      : [sub];
    const switchCmd = viewTarget === 'visual-tree'
      ? `window.Platform.selectSubject('__SID__'); window.Platform.switchView('visual-tree');`
      : `window.Platform.selectSubject('__SID__')`;
    const branchPills = related.map(s => `
      <button type="button" class="subject-pill-btn ${s.id === sub.id ? 'active' : ''}" onclick="${switchCmd.replace('__SID__', s.id)}">
        <span>${s.icon}</span>
        <span>${escHtml(s.name)}</span>
      </button>
    `).join('');
    return `
      <div class="subject-pills-bar" aria-label="المواد المرتبطة بالاختيار الأساسي">
        <span class="subject-pills-scope-lbl">${related.length > 1 ? '🌿 تفريع الاختيار الأساسي:' : '📌 الاختيار الأساسي:'}</span>
        ${branchPills}
        <button type="button" class="subject-pill-btn subject-switch-other-btn" onclick="window.Platform.toggleSubjectMenu(event)">
          <span>📚</span>
          <span>تبديل المادة الأساسية ▾</span>
        </button>
      </div>
    `;
  }

  // ================= Subject Hub & Ready-to-Populate View =================
  function renderSubjectHubView() {
    const sub = getActiveSubjectObj();
    const stages = getActiveStages();
    const ph = state.selectedPlaceholder;
    const childBranches = (window.SubjectsRegistry && typeof window.SubjectsRegistry.getChildSubjects === 'function')
      ? window.SubjectsRegistry.getChildSubjects(sub.id)
      : [];
    const parentSub = (sub.parentId && window.SubjectsRegistry)
      ? window.SubjectsRegistry.getSubject(sub.parentId)
      : null;

    let focusedBannerHtml = '';
    if (ph && ph.gradeId) {
      let targetGradeName = ph.gradeId;
      let targetTermName = ph.termId === 'term2' ? 'الفصل الدراسي الثاني' : (ph.termId === 'nafis' ? 'حقيبة نافس الوطنية' : 'الفصل الدراسي الأول');
      stages.forEach(st => {
        (st.grades || []).forEach(g => {
          if (g.id === ph.gradeId) targetGradeName = g.name;
        });
      });
      focusedBannerHtml = `
        <div class="hub-focus-card">
          <div class="hub-focus-info">
            <span class="hub-focus-pill">${sub.icon} ${escHtml(sub.name)} • ${escHtml(targetTermName)}</span>
            <h3>${escHtml(targetGradeName)}</h3>
            <p>هذا القسم منظّم ومهيأ بالكامل لاستقبال دروس وملفات وأسئلة <strong>${escHtml(sub.name)}</strong> (${escHtml(targetGradeName)} — ${escHtml(targetTermName)}).</p>
          </div>
          <div class="hub-focus-actions">
            <button type="button" class="nav-btn primary" onclick="window.Platform.openBuilderFor('${sub.id}', '${ph.gradeId}', '${ph.termId}')">➕ إضافة درس لهذا الفصل الآن</button>
            ${sub.id !== 'math' ? `<button type="button" class="nav-btn" onclick="window.Platform.selectSubject('math')">📐 العودة إلى الرياضيات</button>` : ''}
          </div>
        </div>
      `;
    }

    const html = `
      <div class="subject-hub-container">
        <div class="subject-hub-hero" style="--sub-accent:${sub.accent || '#2563eb'}">
          <div class="subject-hub-hero-main">
            <div class="subject-hub-icon">${sub.icon}</div>
            <div>
              <h2>مادة ${escHtml(sub.name)}</h2>
              <p>${escHtml(sub.tagline || '')} — منظّمة لجميع المراحل الدراسية والفصلين الدراسيين</p>
            </div>
          </div>
          <div class="subject-hub-hero-actions">
            ${parentSub ? `<button type="button" class="nav-btn" onclick="window.Platform.selectSubject('${parentSub.id}')">${parentSub.icon} العودة إلى ${escHtml(parentSub.name)}</button>` : ''}
            <button type="button" class="nav-btn primary" onclick="window.Platform.openBuilderFor('${sub.id}', '', 'term1')">➕ إضافة درس جديد</button>
            <button type="button" class="nav-btn" onclick="window.Platform.switchView('visual-tree')">🗺️ خريطة المناهج</button>
          </div>
        </div>

        ${renderRelatedSubjectPillsHtml(sub, 'subject-hub')}

        ${childBranches.length ? `
          <div class="science-branches-panel">
            <div class="sbp-head">
              <strong>🧪 تفريع العلوم في المرحلة الثانوية (نظام المسارات)</strong>
              <span>اختر الفرع التخصصي لعرض مناهجه واختباراته بشكل مستقل:</span>
            </div>
            <div class="sbp-cards">
              ${childBranches.map(ch => {
                const cst = window.SubjectsRegistry.getSubjectStats(ch.id);
                return `
                  <button type="button" class="sbp-card" onclick="window.Platform.selectSubject('${ch.id}')">
                    <span class="sbp-icon" style="--sub-accent:${ch.accent}">${ch.icon}</span>
                    <span class="sbp-body">
                      <strong>${escHtml(ch.name)}</strong>
                      <small>${escHtml(ch.statusLabel)}</small>
                    </span>
                    <span class="sbp-go">${cst.totalLessons > 0 ? (fmtStageDigits(cst.totalLessons, true) + ' درساً ◂') : 'فتح ◂'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${focusedBannerHtml}

        <div class="subject-stages-stack">
          ${stages.map(stage => {
            const stageIsSec = stage.id === 'secondary';
            const f = (v) => escHtml(fmtStageDigits(v, stageIsSec));
            return `
              <section class="subject-stage-card">
                <div class="subject-stage-head">
                  <h3>${stage.icon} ${f(stage.name)}</h3>
                  <span class="subject-stage-badge">${f((stage.grades || []).length)} صفوف</span>
                </div>
                <div class="subject-grades-grid">
                  ${(stage.grades || []).map(grade => {
                    return `
                      <div class="subject-grade-card">
                        <div class="sgc-title">${f(grade.name)}</div>
                        <div class="sgc-terms">
                          ${(grade.terms || []).map(term => {
                            const lessonCount = (term.chapters || []).reduce((acc, c) => acc + ((c.lessons || []).length), 0);
                            const hasLessons = lessonCount > 0;
                            const firstLessonId = hasLessons ? ((term.chapters.find(c => (c.lessons || []).length > 0) || {}).lessons[0].id) : '';
                            return `
                              <button type="button" class="sgc-term-chip ${hasLessons ? 'has-data' : ''} ${term.id === 'nafis' ? 'is-nafis' : ''}"
                                onclick="${hasLessons ? `window.Platform.selectLesson('${firstLessonId}')` : `window.Platform.openBuilderFor('${sub.id}', '${grade.id}', '${term.id}')`}">
                                <span>${f(term.name)}</span>
                                <span class="sgc-term-stat">${hasLessons ? (f(lessonCount) + ' درساً ◂') : '+ إضافة'}</span>
                              </button>
                            `;
                          }).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </section>
            `;
          }).join('')}
        </div>
      </div>
    `;

    viewportArea.innerHTML = html;
  }

  // ================= Visual Tree View =================
  function renderVisualTree() {
    const sub = getActiveSubjectObj();
    const stages = getActiveStages();

    let html = `
      <div class="visual-tree-container">
        <div class="tree-canvas-header">
          <div>
            <h2 style="font-size:1.35rem; font-weight:800; color:var(--text-main);">🗺️ خريطة المناهج الشاملة — ${sub.icon} ${escHtml(sub.name)}</h2>
            <p style="color:var(--text-muted); font-size:0.88rem;">المراحل والصفوف والفصلين الدراسيين التابعة للاختيار الأساسي فقط:</p>
          </div>
          <button class="nav-btn primary" onclick="window.PrintAndHtmlManager ? window.PrintAndHtmlManager.triggerPrint('tree') : window.print()">🖨️ طباعة الخريطة</button>
        </div>

        <div style="margin-bottom:18px;">
          ${renderRelatedSubjectPillsHtml(sub, 'visual-tree')}
        </div>

        <div class="tree-chart-wrapper">
    `;

    stages.forEach(stage => {
      const stageIsSec = stage.id === 'secondary';
      const f = (v) => escHtml(fmtStageDigits(v, stageIsSec));
      html += `
        <div style="margin-bottom:24px; background:var(--bg-page); border:1px solid var(--border-light); border-radius:var(--radius-lg); padding:18px;">
          <h3 style="font-size:1.12rem; font-weight:800; color:var(--primary); margin-bottom:14px;">${stage.icon} ${f(stage.name)}</h3>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
      `;

      (stage.grades || []).forEach(grade => {
        html += `
          <div class="tree-node-card">
            <h4 style="font-size:0.98rem; font-weight:800; color:var(--text-main); margin-bottom:8px;">🎓 ${f(grade.name)}</h4>
            <div style="display:flex; flex-direction:column; gap:6px;">
        `;

        (grade.terms || []).forEach(term => {
          if (state.termFilter !== 'all' && term.id !== state.termFilter) return;
          const chapters = term.chapters || [];
          const hasCh = chapters.length > 0;
          html += `
            <div style="background:var(--bg-card); border-right:3px solid ${term.id === 'nafis' ? '#d97706' : (hasCh ? '#2563eb' : '#cbd5e1')}; padding:8px 12px; border-radius:6px;">
              <div style="font-weight:700; font-size:0.83rem; color:${term.id === 'nafis' ? '#b45309' : 'var(--text-main)'}; margin-bottom:3px;">${term.icon || (term.id === 'nafis' ? '' : '📅 ')}${f(term.name)}</div>
              <div style="font-size:0.76rem; color:var(--text-muted);">
                ${hasCh
                  ? chapters.map(ch => `<span style="display:block; padding:1.5px 0;">• ${f(ch.number)}: ${f(ch.title)}</span>`).join('')
                  : `<span style="opacity:0.75;">مهيأ لإدراج الوحدات والدروس</span>`}
              </div>
            </div>
          `;
        });

        html += `
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    viewportArea.innerHTML = html;
  }

  // ================= Specialized Suites View =================
  function renderSuitesView() {
    const rawTools = window.CURRICULUM_DATA.tools || [];
    const tools = rawTools.filter(t => !/سقراط|socratic/i.test(((t && t.title) || '') + ' ' + ((t && t.file) || '') + ' ' + ((t && t.desc) || '')));
    let html = `
      <div class="visual-tree-container">
        <div class="tree-canvas-header">
          <div>
            <h2 style="font-size:1.35rem; font-weight:800; color:var(--text-main);">🌟 الأجنحة والأدوات التفاعلية المدمجة</h2>
            <p style="color:var(--text-muted); font-size:0.88rem;">السبورات الذكية وميادين المسابقات وسجلات المتابعة:</p>
          </div>
        </div>
        <div class="vault-grid">
          ${tools.map(tool => {
            const itemIsSec = /ثانوي/.test((tool.target || '') + ' ' + (tool.title || ''));
            const f = (v) => escHtml(fmtStageDigits(v, itemIsSec));
            return `
            <div class="vault-item-card">
              <div>
                <div style="font-size:2.2rem; margin-bottom:10px;">${tool.icon}</div>
                <h3 style="font-size:1.1rem; font-weight:800; color:var(--text-main); margin-bottom:6px;">${f(tool.title)}</h3>
                <span class="meta-badge" style="margin-bottom:10px;">${f(tool.target)}</span>
                <p style="color:var(--text-muted); font-size:0.86rem; line-height:1.6;">${f(tool.desc)}</p>
              </div>
              <div style="display:flex; gap:8px;">
                <a href="${tool.file}" target="_blank" class="nav-btn primary" style="flex:1; justify-content:center;">
                  🚀 تشغيل الأداة
                </a>
              </div>
            </div>
          `;
          }).join('')}
        </div>
      </div>
    `;
    viewportArea.innerHTML = html;
  }

  // ================= Vault & PDF Downloads View =================
  function renderVaultView() {
    const rawDownloads = window.CURRICULUM_DATA.vault_downloads || [];
    const downloads = rawDownloads.filter(d => !/سقراط|socratic/i.test(((d && d.title) || '') + ' ' + ((d && d.html) || '') + ' ' + ((d && d.pdf) || '')));
    let html = `
      <div class="visual-tree-container">
        <div class="tree-canvas-header">
          <div>
            <h2 style="font-size:1.35rem; font-weight:800; color:var(--text-main);">📥 مركز التحميل والطباعة (PDF Vault)</h2>
            <p style="color:var(--text-muted); font-size:0.88rem;">تحميل وتصفح الحقائب الشاملة وسجلات المتابعة والشهادات الرسمية بجودة طباعة كاملة:</p>
          </div>
        </div>
        <div class="vault-grid">
          ${downloads.map(item => {
            const itemIsSec = /ثانوي/.test((item.badge || '') + ' ' + (item.title || ''));
            const f = (v) => escHtml(fmtStageDigits(v, itemIsSec));
            return `
            <div class="vault-item-card">
              <div>
                <span class="meta-badge green" style="margin-bottom:8px;">${f(item.badge)}</span>
                <h3 style="font-size:1.02rem; font-weight:800; color:var(--text-main); line-height:1.5;">${f(item.title)}</h3>
              </div>
              <div style="display:flex; gap:8px;">
                <a href="${item.pdf}" download class="nav-btn primary" style="flex:1; justify-content:center;">
                  📥 تحميل PDF
                </a>
                <a href="${item.html}" target="_blank" class="nav-btn" style="flex:1; justify-content:center;">
                  🌐 معاينة الويب
                </a>
              </div>
            </div>
          `;
          }).join('')}
        </div>
      </div>
    `;
    viewportArea.innerHTML = html;
  }

  // ================= Builder View (Multi-Subject × All 12 Grades × Both Terms) =================
  function renderBuilderView() {
    const pre = state.builderPrefill || { subjectId: state.activeSubject || 'math', gradeId: 'g6', termId: 'term1' };
    const allSubs = window.SubjectsRegistry ? window.SubjectsRegistry.getAllSubjects() : [getActiveSubjectObj()];
    const gradesList = window.SubjectsRegistry ? window.SubjectsRegistry.getFlatGradesList(pre.subjectId) : [];

    let html = `
      <div class="objectives-card">
        <div class="card-section-title">
          <span>➕ استوديو إضافة الدروس لجميع المواد والمراحل</span>
        </div>
        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:20px;">
          أضف درساً جديداً لأي مادة دراسية ولأي صف من المراحل الثلاث وفي أي فصل دراسي ليظهر مباشرة في دليل المناهج:
        </p>
        <form onsubmit="window.Platform.saveNewLesson(event)" style="display:flex; flex-direction:column; gap:14px; max-width:720px;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
            <div>
              <label style="display:block; font-weight:700; font-size:0.86rem; margin-bottom:6px;">المادة الدراسية:</label>
              <select id="new-lesson-subject" onchange="window.Platform.syncBuilderGrades(this.value)" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-light); background:var(--bg-card); color:var(--text-main);">
                ${allSubs.map(s => `<option value="${s.id}" ${s.id === pre.subjectId ? 'selected' : ''}>${s.icon} ${escHtml(s.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="display:block; font-weight:700; font-size:0.86rem; margin-bottom:6px;">الصف والمرحلة الدراسية:</label>
              <select id="new-lesson-grade" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-light); background:var(--bg-card); color:var(--text-main);">
                ${gradesList.map(g => `<option value="${g.id}" ${g.id === pre.gradeId ? 'selected' : ''}>${g.stageIcon} ${escHtml(g.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="display:block; font-weight:700; font-size:0.86rem; margin-bottom:6px;">الفصل الدراسي / المسار:</label>
              <select id="new-lesson-term" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-light); background:var(--bg-card); color:var(--text-main);">
                <option value="term1" ${pre.termId === 'term1' ? 'selected' : ''}>الفصل الدراسي الأول</option>
                <option value="term2" ${pre.termId === 'term2' ? 'selected' : ''}>الفصل الدراسي الثاني</option>
                <option value="nafis" ${pre.termId === 'nafis' ? 'selected' : ''}>🏆 حقيبة نافس الوطنية</option>
              </select>
            </div>
          </div>
          <div>
            <label style="display:block; font-weight:700; font-size:0.86rem; margin-bottom:6px;">عنوان الدرس الجديد:</label>
            <input id="new-lesson-title" type="text" placeholder="مثال: الدرس ١-١: العنوان الرئيسي للدرس" required style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-light); background:var(--bg-card); color:var(--text-main);">
          </div>
          <div>
            <label style="display:block; font-weight:700; font-size:0.86rem; margin-bottom:6px;">أهداف الدرس (كل هدف في سطر):</label>
            <textarea id="new-lesson-objectives" rows="4" placeholder="الهدف الأول...&#10;الهدف الثاني..." style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-light); background:var(--bg-card); color:var(--text-main);"></textarea>
          </div>
          <button type="submit" class="nav-btn primary" style="padding:12px; font-size:0.96rem; justify-content:center;">
            💾 حفظ الدرس وإدراجه مباشرة في شجرة المنهج
          </button>
        </form>
      </div>
    `;
    viewportArea.innerHTML = html;
    state.builderPrefill = null;
  }

  function syncBuilderGrades(subjectId) {
    const sel = document.getElementById('new-lesson-grade');
    if (!sel || !window.SubjectsRegistry) return;
    const gradesList = window.SubjectsRegistry.getFlatGradesList(subjectId);
    sel.innerHTML = gradesList.map(g => `<option value="${g.id}">${g.stageIcon} ${escHtml(g.name)}</option>`).join('');
  }

  function saveNewLesson(e) {
    e.preventDefault();
    const subjectId = (document.getElementById('new-lesson-subject') && document.getElementById('new-lesson-subject').value) || 'math';
    const rawTitle = document.getElementById('new-lesson-title').value.trim();
    const grade = document.getElementById('new-lesson-grade').value;
    const term = document.getElementById('new-lesson-term').value;
    const objsText = document.getElementById('new-lesson-objectives').value.trim();
    const isSec = isSecondaryLesson(grade);
    const subObj = window.SubjectsRegistry ? window.SubjectsRegistry.getSubject(subjectId) : { name: 'الرياضيات' };
    const gradesList = window.SubjectsRegistry ? window.SubjectsRegistry.getFlatGradesList(subjectId) : [];
    const gMeta = gradesList.find(g => g.id === grade) || { name: grade, stageId: isSec ? 'secondary' : (grade.endsWith('m') ? 'intermediate' : 'elementary'), stageName: '' };
    const title = fmtStageDigits(rawTitle, isSec);
    const objs = objsText.split('\n').map(o => fmtStageDigits(o.trim(), isSec)).filter(Boolean);

    const newId = `${subjectId}-${grade}-custom-${Date.now()}`;
    const newLessonObj = {
      id: newId,
      subjectId: subjectId,
      subjectName: subObj.name,
      gradeId: grade,
      stageId: gMeta.stageId,
      number: 'جديد',
      title: title,
      grade: gMeta.name,
      stage: gMeta.stageName || '',
      term: term === 'term2' ? 'الفصل الدراسي الثاني' : (term === 'nafis' ? 'حقيبة نافس الوطنية' : 'الفصل الدراسي الأول'),
      term_id: term,
      chapter: 'الدروس المضافة بواسطة المعلم',
      pages: 'درس مضاف',
      status: 'completed',
      badge: 'مضاف حديثاً',
      objectives: objs.length ? objs : ['تحقيق إتقان نواتج التعلم المستهدفة في الدرس.'],
      plan_5es: {
        engage: 'تهيئة جاذبة لربط مفاهيم الدرس بالواقع.',
        explore: 'نشاط استقصائي تعاوني للمتعلمين.',
        explain: 'عرض وشرح المفاهيم والأفكار الرئيسة.',
        elaborate: 'تطبيقات حياتية وتدريبات متدرجة.',
        evaluate: 'تقويم ختامي للتحقق من الفهم.'
      },
      summary: {
        concept: title,
        methods: ['استيعاب المفاهيم الأساسية', 'التطبيق العملي على الأمثلة'],
        golden_rule: 'الممارسة المنظمة والتدريب المتدرج يرسخان الفهم.',
        solved_example: 'مثال تطبيقي مباشر على فكرة الدرس.'
      },
      worksheet: {
        title: `ورقة عمل: ${title}`,
        questions: [{ "q": "سؤال تدريبي أول", "ans": "إجابة السؤال الأول" }]
      },
      quiz: {
        mcq: [
          {
            "q": `السؤال الأول حول ${title}:`,
            "options": ["خيار أ", "خيار ب", "خيار ج", "خيار د"],
            "correct": 0,
            "explanation": "التفسير التعليمي للإجابة الصحيحة."
          }
        ],
        tf: [
          {
            "statement": "عبارة تقويمية مرتبطة بمفهوم الدرس.",
            "is_true": true,
            "explanation": "تفسير الإجابة."
          }
        ]
      }
    };

    window.CURRICULUM_DATA.lessons[newId] = newLessonObj;
    if (window.SubjectsRegistry && typeof window.SubjectsRegistry.saveCustomLessonRecord === 'function') {
      window.SubjectsRegistry.saveCustomLessonRecord({
        id: newId,
        subjectId: subjectId,
        gradeId: grade,
        termId: term,
        lesson: newLessonObj
      });
    }
    state.activeSubject = subjectId;
    updateSubjectSwitcherUI();
    if (window.ArabicUtils && window.ArabicUtils.showToast) {
      window.ArabicUtils.showToast('✓ تم حفظ وإدراج الدرس الجديد بنجاح في شجرة المنهج!', 'success', isSec);
    }
    selectLesson(newId);
  }

  function toggleTheme() {
    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn && typeof themeBtn.click === 'function') {
      themeBtn.click();
      return;
    }
    if (typeof document !== 'undefined' && document.body) {
      const isDark = document.body.getAttribute('data-theme') === 'dark';
      if (isDark) document.body.removeAttribute('data-theme');
      else document.body.setAttribute('data-theme', 'dark');
      savePlatformState({ updateHash: false });
    }
  }

  // Export Platform API
  window.Platform = {
    selectLesson,
    toggleNode,
    expandAll,
    collapseAll,
    toggleSidebar,
    closeSidebarMobile,
    toggleMobileNav,
    closeMobileNav,
    toggleMoreMenu,
    toggleSubjectMenu,
    selectSubject,
    openEmptyTerm,
    openBuilderFor,
    syncBuilderGrades,
    openCurrentLessonHtmlGenerator,
    toggleTheme,
    goToPrevLesson,
    goToNextLesson,
    toggleCrumbDropdown,
    selectFirstLessonOfStage,
    selectFirstLessonOfGrade,
    selectFirstLessonOfTerm,
    selectFirstLessonOfChapter,
    switchLessonTab,
    openGrade,
    switchView,
    answerMCQ,
    answerTF,
    resetQuiz,
    toggleWsSolution,
    toggleAllSolutions,
    saveNewLesson,
    copyLessonQuestionToWord,
    toggleLessonQuestionInExam,
    addAllLessonQuestionsToExam,
    openImageLightbox,
    closeImageLightbox,
    runToolAction,
    findLessonPath,
    renderCurrentView,
    restorePlatformState,
    savePlatformState,
    syncUrlHash,
    getState: () => ({
      activeSubject: state.activeSubject,
      activeView: state.activeView,
      currentLessonId: state.currentLessonId,
      activeLessonTab: state.activeLessonTab,
      termFilter: state.termFilter
    })
  };

})();
