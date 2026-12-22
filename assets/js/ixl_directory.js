/**
 * ==========================================================================
 * منصة الرائد التعليمية — فهرسة IXL الذكية (الدخول على الصف أولاً + مستويات الاجتياز)
 * IXL-Style Grade-First Directory, Core Skills & SmartScore Mastery Controller
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const MASTERY_STORAGE_KEY = 'alraed_ixl_mastery_v1';
  const ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع'];
  const GRADE_COLORS = {
    g1: '#00aeef',
    g2: '#52b700',
    g3: '#f59e0b',
    g4: '#8b5cf6',
    g5: '#ec4899',
    g6: '#00aeef',
    g1m: '#52b700',
    g2m: '#0d9488',
    g3m: '#7c3aed',
    g1s: '#e11d48',
    g2s: '#ea580c',
    g3s: '#2563eb'
  };

  const SOLVED_PDFS = [
    { label: 'سادس ابتدائي — الفصل الثالث (العمليات على الكسور العشرية)', file: 'الفصل_الثالث_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g6' },
    { label: 'سادس ابتدائي — الفصل الرابع (الكسور الاعتيادية والعشرية)', file: 'الفصل_الرابع_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g6' },
    { label: 'أول متوسط — الفصل الثالث (المعادلات الخطية والدوال)', file: 'الفصل_الثالث_المعادلات_الخطية_والدوال_أول_متوسط_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g1m' },
    { label: 'أول متوسط — الفصل الرابع (النسبة والتناسب)', file: 'الفصل_الرابع_النسبة_والتناسب_أول_متوسط_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g1m' },
    { label: 'ثالث متوسط — الفصل الرابع (المتباينات الخطية)', file: 'الفصل_الرابع_المتباينات_الخطية_ثالث_متوسط_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g3m' },
    { label: 'ثالث متوسط — الفصل الخامس (أنظمة المعادلات الخطية)', file: 'الفصل_الخامس_أنظمة_المعادلات_الخطية_ثالث_متوسط_محلول_بالكامل_أ_محمد_عبدالله.pdf', grade: 'g3m' }
  ];

  const SUBJECT_BOOKS = [
    { subject: 'arabic', grade: 'g1m', label: 'كتاب لغتي الخالدة — أول متوسط (الفصل الدراسي الأول - PDF)', file: 'assets/books/arabic_g1m_t1.pdf' },
    { subject: 'english', grade: 'g1m', label: 'كتاب Super Goal 1 — أول متوسط (PDF)', file: 'assets/books/english_sg1.pdf' },
    { subject: 'social', grade: 'g1m', label: 'كتاب الدراسات الاجتماعية — أول متوسط (PDF)', file: 'assets/books/social_g1m.pdf' },
    { subject: 'science', grade: 'g1m', label: 'كتاب العلوم — أول متوسط (الجزء ١: ص ١–٧٥ PDF)', file: 'assets/books/science_g1m_p1.pdf' },
    { subject: 'science', grade: 'g1m', label: 'كتاب العلوم — أول متوسط (الجزء ٢: ص ٧٦–١٥٠ PDF)', file: 'assets/books/science_g1m_p2.pdf' },
    { subject: 'science', grade: 'g1m', label: 'كتاب العلوم — أول متوسط (الجزء ٣: ص ١٥١–٢٢٦ PDF)', file: 'assets/books/science_g1m_p3.pdf' }
  ];

  let activeStageFilter = 'all';
  let homeSearchQuery = '';
  let gradeTermFilter = 'all';
  let gradeSkillFilter = 'all'; // 'all' | 'core' | 'mastered' | 'practice'
  let gradeSearchQuery = '';

  function loadMasteryMap() {
    try {
      const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {};
  }

  function saveMasteryMap(map) {
    try {
      localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(map || {}));
    } catch (e) {}
  }

  function getSkillScore(lessonId) {
    const map = loadMasteryMap();
    const s = Number(map[lessonId] || 0);
    return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
  }

  function recordSkillScore(lessonId, score) {
    if (!lessonId) return;
    const map = loadMasteryMap();
    const prev = Number(map[lessonId] || 0);
    const next = Math.max(prev, Math.max(0, Math.min(100, Math.round(Number(score) || 0))));
    map[lessonId] = next;
    saveMasteryMap(map);
  }

  function getMasteryInfo(score) {
    if (score >= 100) return { cls: 'lvl-4', icon: '🏆', label: 'إتقان ١٠٠' };
    if (score >= 90) return { cls: 'lvl-3', icon: '🏅', label: 'تميز ' + toArabicDigits(score) };
    if (score >= 80) return { cls: 'lvl-2', icon: '⭐', label: 'متقن ' + toArabicDigits(score) };
    if (score > 0) return { cls: 'lvl-1', icon: '📈', label: 'تدريب ' + toArabicDigits(score) };
    return { cls: 'lvl-0', icon: '○', label: 'ابدأ' };
  }

  function isCoreSkill(lesson, lIdx) {
    if (!lesson || lesson.isAssessment) return false;
    return lIdx < 2; // First two foundational lessons of every chapter are Core Skills
  }

  function toArabicDigits(val) {
    return String(val).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getGradeColor(gradeId, idx) {
    const cleanId = String(gradeId || '').replace(/^[a-z]+-/, '');
    if (GRADE_COLORS[cleanId]) return GRADE_COLORS[cleanId];
    const palette = ['#52b700', '#00aeef', '#7c3aed', '#0d9488', '#ea580c', '#e11d48', '#2563eb'];
    return palette[(idx || 0) % palette.length];
  }

  function getGradeShortBadge(grade) {
    if (grade.shortName) return toArabicDigits(grade.shortName);
    const id = String(grade.id || '');
    if (id.includes('g6')) return '٦ ب';
    if (id.includes('g5')) return '٥ ب';
    if (id.includes('g4')) return '٤ ب';
    if (id.includes('g3m')) return '٣ م';
    if (id.includes('g2m')) return '٢ م';
    if (id.includes('g1m')) return '١ م';
    if (id.includes('g3s')) return '٣ ث';
    if (id.includes('g2s')) return '٢ ث';
    if (id.includes('g1s')) return '١ ث';
    if (id.includes('g3')) return '٣ ب';
    if (id.includes('g2')) return '٢ ب';
    if (id.includes('g1')) return '١ ب';
    return '📚';
  }

  function collectGradeData(stages) {
    const masteryMap = loadMasteryMap();
    const list = [];
    let colorIdx = 0;
    (stages || []).forEach(stage => {
      (stage.grades || []).forEach(grade => {
        const chapters = [];
        let lessonCount = 0;
        let masteredCount = 0;
        let trophies = 0;
        let medals = 0;
        let stars = 0;

        (grade.terms || []).forEach(term => {
          (term.chapters || []).forEach(ch => {
            const lessons = ch.lessons || [];
            lessonCount += lessons.length;
            lessons.forEach(l => {
              const sc = Number(masteryMap[l.id] || 0);
              if (sc >= 80) masteredCount++;
              if (sc >= 100) trophies++;
              else if (sc >= 90) medals++;
              else if (sc >= 80) stars++;
            });
            chapters.push({
              termId: term.id || 'term1',
              termName: term.name || 'الفصل الدراسي الأول',
              chapter: ch
            });
          });
        });
        const pct = lessonCount > 0 ? Math.round((masteredCount / lessonCount) * 100) : 0;
        list.push({
          stageId: stage.id,
          stageName: stage.name,
          stageIcon: stage.icon || '📚',
          grade: grade,
          chapters: chapters,
          lessonCount: lessonCount,
          masteredCount: masteredCount,
          masteryPct: pct,
          trophies,
          medals,
          stars,
          color: getGradeColor(grade.id, colorIdx++)
        });
      });
    });
    return list;
  }

  function getSubjectsList() {
    if (global.SubjectsRegistry && typeof global.SubjectsRegistry.getAllSubjects === 'function') {
      return global.SubjectsRegistry.getAllSubjects().filter(s => !s.parentId || s.status === 'active');
    }
    return [{ id: 'math', name: 'الرياضيات', icon: '📐' }];
  }

  function renderHome(container, ctx) {
    if (!container) return;
    const sub = ctx.subject || { id: 'math', name: 'الرياضيات', icon: '📐', tagline: '' };
    const stages = ctx.stages || [];
    const allGrades = collectGradeData(stages);
    const subjects = getSubjectsList();

    const activeGrades = allGrades.filter(g => g.lessonCount > 0);
    const emptyGrades = allGrades.filter(g => g.lessonCount === 0);
    const totalLessons = activeGrades.reduce((acc, g) => acc + g.lessonCount, 0);
    const totalMastered = activeGrades.reduce((acc, g) => acc + g.masteredCount, 0);

    const q = homeSearchQuery.trim().toLowerCase();
    const filteredActive = activeGrades.filter(item => {
      if (activeStageFilter !== 'all' && item.stageId !== activeStageFilter) return false;
      if (!q) return true;
      if (item.grade.name.toLowerCase().includes(q) || item.stageName.toLowerCase().includes(q)) return true;
      return item.chapters.some(c =>
        (c.chapter.title || '').toLowerCase().includes(q) ||
        (c.chapter.lessons || []).some(l => (l.title || '').toLowerCase().includes(q))
      );
    });

    const stageTabs = [
      { id: 'all', label: 'جميع المراحل' },
      ...stages.map(st => ({ id: st.id, label: st.name }))
    ];

    container.innerHTML = `
      <div class="ixl-page">
        <!-- IXL-Style Clean Hero -->
        <section class="ixl-hero">
          <div class="ixl-hero-top">
            <div>
              <h1 class="ixl-hero-title">${sub.icon || '📐'} ${esc(sub.name)} — اختر الصف للبدء</h1>
              <p class="ixl-hero-sub">منصة تفاعلية بمستويات اجتياز ومهارات أساسية على طراز IXL • أ. محمد عبدالله جمعة</p>
            </div>
            <div class="ixl-hero-stats">
              <span class="ixl-stat-pill">🎓 ${toArabicDigits(activeGrades.length)} صفوف متاحة</span>
              <span class="ixl-stat-pill">✨ ${toArabicDigits(totalLessons)} مهارة</span>
              <span class="ixl-stat-pill">🏆 المتقنة: ${toArabicDigits(totalMastered)}</span>
            </div>
          </div>

          <div class="ixl-subject-bar" role="tablist" aria-label="المواد الدراسية">
            ${subjects.slice(0, 7).map(s => `
              <button type="button" class="ixl-subject-tab ${s.id === sub.id ? 'active' : ''}" onclick="window.Platform.selectSubject('${esc(s.id)}')">
                <span>${s.icon || '📘'}</span>
                <span>${esc(s.name)}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Stage Filter & Instant Search -->
        <div class="ixl-controls-row">
          <div class="ixl-stage-pills">
            ${stageTabs.map(st => `
              <button type="button" class="ixl-stage-pill ${activeStageFilter === st.id ? 'active' : ''}" onclick="window.IXLDirectory.setStageFilter('${esc(st.id)}')">
                ${esc(st.label)}
              </button>
            `).join('')}
          </div>

          <div class="ixl-search-box">
            <span class="ixl-search-icon">🔍</span>
            <input type="text" id="ixl-home-search" value="${esc(homeSearchQuery)}" placeholder="ابحث عن صف أو مهارة أساسية..." oninput="window.IXLDirectory.setHomeSearch(this.value)">
          </div>
        </div>

        <!-- Primary Grade Cards Grid (Zero Clutter) -->
        <div class="ixl-section-heading">
          <h2>الصفوف الدراسية</h2>
        </div>

        ${filteredActive.length ? `
          <div class="ixl-grade-grid">
            ${filteredActive.map(item => {
              const previewChapters = item.chapters.slice(0, 3);
              return `
                <article class="ixl-grade-card" style="--grade-color:${item.color}" onclick="window.Platform.openGrade('${esc(item.grade.id)}')">
                  <div>
                    <div class="ixl-grade-card-head">
                      <div class="ixl-grade-badge">${esc(getGradeShortBadge(item.grade))}</div>
                      <div>
                        <h3 class="ixl-grade-title">${esc(item.grade.name)}</h3>
                        <div class="ixl-grade-meta">${esc(item.stageName)}</div>
                      </div>
                    </div>

                    <ul class="ixl-grade-preview" style="margin-top:14px;">
                      ${previewChapters.map(c => `<li>${esc(c.chapter.title || c.chapter.number)}</li>`).join('')}
                    </ul>

                    <div class="ixl-progress-wrap">
                      <div class="ixl-progress-meta">
                        <span>مستوى الاجتياز: ${toArabicDigits(item.masteryPct)}٪</span>
                        <span>${toArabicDigits(item.masteredCount)} / ${toArabicDigits(item.lessonCount)} مهارة</span>
                      </div>
                      <div class="ixl-progress-track">
                        <div class="ixl-progress-fill" style="width:${item.masteryPct}%"></div>
                      </div>
                    </div>
                  </div>

                  <div class="ixl-grade-card-foot">
                    <span class="ixl-skill-count">★ مهارات أساسية • ${toArabicDigits(item.chapters.length)} فصول</span>
                    <span class="ixl-enter-btn">دخول الصف ←</span>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="ixl-chapter-card" style="text-align:center; padding:40px 20px; margin-bottom:28px;">
            <div style="font-size:2rem; margin-bottom:8px;">📚</div>
            <h3 style="margin:0 0 6px;">لا توجد صفوف مطابقة للبحث الحالي</h3>
            <p style="margin:0; color:var(--ixl-muted);">جرّب مسح كلمة البحث أو اختيار "جميع المراحل".</p>
          </div>
        `}

        ${emptyGrades.length ? `
          <details class="ixl-more-grades-details">
            <summary>
              <span>➕ صفوف أخرى مهيأة لإضافة الدروس (${toArabicDigits(emptyGrades.length)} صفوف)</span>
              <span>▾</span>
            </summary>
            <div class="ixl-more-grades-grid">
              ${emptyGrades.map(item => `
                <button type="button" class="ixl-mini-grade-btn" onclick="window.Platform.openBuilderFor('${esc(sub.id)}', '${esc(item.grade.id)}', 'term1')">
                  ${esc(item.grade.name)} — إضافة درس
                </button>
              `).join('')}
            </div>
          </details>
        ` : ''}

        ${sub.id === 'math' ? `
          <section class="ixl-pdf-shelf">
            <div class="ixl-section-heading" style="margin-bottom:4px;">
              <h2>📕 الكتب المحلولة بالكامل بخط واضح ومعتمد (Simplified Arabic — PDF)</h2>
            </div>
            <p style="margin:0; font-size:0.88rem; color:var(--ixl-muted);">حلول مفصلة باللون الأحمر وبأرقام عربية وكسور عمودية — أ. محمد عبدالله</p>
            <div class="ixl-pdf-grid">
              ${SOLVED_PDFS.map(pdf => `
                <a class="ixl-pdf-link" href="${encodeURI(pdf.file)}" target="_blank" rel="noopener">
                  <span>📄</span>
                  <span>${esc(pdf.label)}</span>
                </a>
              `).join('')}
            </div>
          </section>
        ` : ''}

        ${(() => {
          const subjectBooks = SUBJECT_BOOKS.filter(b => b.subject === sub.id);
          if (!subjectBooks.length) return '';
          return `
            <section class="ixl-pdf-shelf">
              <div class="ixl-section-heading" style="margin-bottom:4px;">
                <h2>📘 الكتب الدراسية المعتمدة (${esc(sub.name)} — PDF)</h2>
              </div>
              <p style="margin:0; font-size:0.88rem; color:var(--ixl-muted);">تحميل وعرض كتاب الطالب مباشرة داخل المنصة</p>
              <div class="ixl-pdf-grid">
                ${subjectBooks.map(book => `
                  <a class="ixl-pdf-link" href="${encodeURI(book.file)}" target="_blank" rel="noopener">
                    <span>📘</span>
                    <span>${esc(book.label)}</span>
                  </a>
                `).join('')}
              </div>
            </section>
          `;
        })()}
      </div>
    `;
  }

  function renderGradeIndex(container, ctx) {
    if (!container) return;
    const sub = ctx.subject || { id: 'math', name: 'الرياضيات', icon: '📐' };
    const stages = ctx.stages || [];
    const allGrades = collectGradeData(stages);
    const activeGrades = allGrades.filter(g => g.lessonCount > 0);

    let current = allGrades.find(g => g.grade.id === ctx.gradeId);
    if (!current) current = activeGrades[0] || allGrades[0];
    if (!current) {
      renderHome(container, ctx);
      return;
    }

    const termsMap = new Map();
    current.chapters.forEach(c => {
      if (!termsMap.has(c.termId)) termsMap.set(c.termId, c.termName);
    });
    const terms = Array.from(termsMap.entries());

    // Collect top Core Skills for Spotlight Strip
    const coreSkills = [];
    current.chapters.forEach((entry, cIdx) => {
      const letter = ARABIC_LETTERS[cIdx % ARABIC_LETTERS.length];
      (entry.chapter.lessons || []).forEach((l, lIdx) => {
        if (isCoreSkill(l, lIdx) && coreSkills.length < 6) {
          coreSkills.push({
            id: l.id,
            code: letter + '.' + toArabicDigits(lIdx + 1),
            title: l.title,
            score: getSkillScore(l.id)
          });
        }
      });
    });

    const q = gradeSearchQuery.trim().toLowerCase();
    const visibleChapters = current.chapters.filter(c => {
      if (gradeTermFilter !== 'all' && c.termId !== gradeTermFilter) return false;
      const lessons = c.chapter.lessons || [];
      return lessons.some((l, lIdx) => {
        const sc = getSkillScore(l.id);
        if (gradeSkillFilter === 'core' && !isCoreSkill(l, lIdx)) return false;
        if (gradeSkillFilter === 'mastered' && sc < 80) return false;
        if (gradeSkillFilter === 'practice' && sc >= 80) return false;
        if (!q) return true;
        return (l.title || '').toLowerCase().includes(q) || (c.chapter.title || '').toLowerCase().includes(q);
      });
    });

    const gradePdfs = [
      ...(sub.id === 'math' ? SOLVED_PDFS.filter(p => p.grade === current.grade.id).map(p => ({ ...p, icon: '📕' })) : []),
      ...SUBJECT_BOOKS.filter(b => b.subject === sub.id && b.grade === current.grade.id).map(b => ({ ...b, icon: '📘' }))
    ];

    container.innerHTML = `
      <div class="ixl-page" style="--grade-color:${current.color}">
        <!-- Breadcrumb -->
        <nav class="ixl-breadcrumb" aria-label="مسار التنقل">
          <button type="button" onclick="window.Platform.switchView('ixl-home')">🏠 الرئيسية (الصفوف)</button>
          <span>‹</span>
          <span>${esc(sub.name)}</span>
          <span>‹</span>
          <strong style="color:var(--ixl-text);">${esc(current.grade.name)}</strong>
        </nav>

        <!-- Quick Grade Switcher (IXL-Style) -->
        <div class="ixl-grade-switcher">
          ${activeGrades.map(g => `
            <button type="button" class="ixl-grade-pill ${g.grade.id === current.grade.id ? 'active' : ''}" style="--grade-color:${g.color}" onclick="window.Platform.openGrade('${esc(g.grade.id)}')">
              ${esc(getGradeShortBadge(g.grade))} • ${esc(g.grade.name.replace('الصف ', ''))}
            </button>
          `).join('')}
        </div>

        <!-- Grade Header Banner with Mastery Progress -->
        <section class="ixl-grade-banner">
          <div style="flex:1; min-width:260px;">
            <h1>${esc(current.grade.name)} — ${esc(sub.name)}</h1>
            <p>${esc(current.stageName)} • ${toArabicDigits(current.chapters.length)} فصول • ${toArabicDigits(current.lessonCount)} مهارة تفاعلية</p>
            <div class="ixl-progress-wrap" style="max-width:440px;">
              <div class="ixl-progress-meta">
                <span>التقدم العام: ${toArabicDigits(current.masteryPct)}٪ (${toArabicDigits(current.masteredCount)} / ${toArabicDigits(current.lessonCount)} مهارة متقنة)</span>
                <span>🏆 ${toArabicDigits(current.trophies)} • 🏅 ${toArabicDigits(current.medals)} • ⭐ ${toArabicDigits(current.stars)}</span>
              </div>
              <div class="ixl-progress-track">
                <div class="ixl-progress-fill" style="width:${current.masteryPct}%"></div>
              </div>
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="ixl-stage-pill" onclick="window.Platform.switchView('ixl-home')">← جميع الصفوف</button>
            <button type="button" class="ixl-enter-btn" onclick="window.Platform.openBuilderFor('${esc(sub.id)}', '${esc(current.grade.id)}', 'term1')">➕ إضافة مهارة</button>
          </div>
        </section>

        <!-- IXL Mastery Levels Legend -->
        <div class="ixl-mastery-legend">
          <strong style="font-size:0.9rem;">🎯 مستويات الاجتياز (SmartScore):</strong>
          <div class="ixl-legend-items">
            <span class="ixl-mastery-pill lvl-0">○ لم تبدأ (٠)</span>
            <span class="ixl-mastery-pill lvl-1">📈 قيد التدريب (١–٧٩)</span>
            <span class="ixl-mastery-pill lvl-2">⭐ متقن (٨٠–٨٩)</span>
            <span class="ixl-mastery-pill lvl-3">🏅 تميز (٩٠–٩٩)</span>
            <span class="ixl-mastery-pill lvl-4">🏆 إتقان كامل (١٠٠)</span>
          </div>
        </div>

        <!-- Core / Foundational Skills Spotlight Strip -->
        ${coreSkills.length ? `
          <section class="ixl-core-skills-strip">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <strong style="font-size:1rem; color:var(--ixl-text);">★ المهارات الأساسية المقترحة لهذا الصف</strong>
              <span style="font-size:0.82rem; color:var(--ixl-muted);">اضغط على أي مهارة للبدء والتدرب ورفع مستوى الاجتياز</span>
            </div>
            <div class="ixl-core-chips">
              ${coreSkills.map(sk => {
                const m = getMasteryInfo(sk.score);
                return `
                  <button type="button" class="ixl-core-chip" onclick="window.Platform.selectLesson('${esc(sk.id)}')">
                    <span style="color:var(--grade-color); font-weight:900;">${sk.code}</span>
                    <span>${esc(sk.title)}</span>
                    <span class="ixl-mastery-pill ${m.cls}">${m.icon} ${m.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        <!-- Term Filter, Skill Status Filter & Search -->
        <div class="ixl-controls-row">
          <div class="ixl-stage-pills">
            <button type="button" class="ixl-stage-pill ${gradeTermFilter === 'all' ? 'active' : ''}" onclick="window.IXLDirectory.setGradeTermFilter('all')">الكل</button>
            ${terms.map(([tid, tname]) => `
              <button type="button" class="ixl-stage-pill ${gradeTermFilter === tid ? 'active' : ''}" onclick="window.IXLDirectory.setGradeTermFilter('${esc(tid)}')">
                ${esc(tname)}
              </button>
            `).join('')}
            <button type="button" class="ixl-stage-pill ${gradeSkillFilter === 'core' ? 'active' : ''}" onclick="window.IXLDirectory.setGradeSkillFilter( '${gradeSkillFilter === 'core' ? 'all' : 'core'}' )">★ الأساسية فقط</button>
            <button type="button" class="ixl-stage-pill ${gradeSkillFilter === 'mastered' ? 'active' : ''}" onclick="window.IXLDirectory.setGradeSkillFilter( '${gradeSkillFilter === 'mastered' ? 'all' : 'mastered'}' )">⭐ المتقنة</button>
          </div>

          <div class="ixl-search-box">
            <span class="ixl-search-icon">🔍</span>
            <input type="text" id="ixl-grade-search" value="${esc(gradeSearchQuery)}" placeholder="ابحث عن مهارة في هذا الصف..." oninput="window.IXLDirectory.setGradeSearch(this.value)">
          </div>
        </div>

        ${gradePdfs.length ? `
          <div class="ixl-pdf-grid" style="margin-bottom:24px;">
            ${gradePdfs.map(pdf => `
              <a class="ixl-pdf-link" href="${encodeURI(pdf.file)}" target="_blank" rel="noopener">
                <span>${pdf.icon || '📕'}</span>
                <span>${esc(pdf.label)}</span>
              </a>
            `).join('')}
          </div>
        ` : ''}

        <!-- IXL-Style Categorized Skill Columns -->
        <div class="ixl-skills-grid">
          ${visibleChapters.map((entry, idx) => {
            const letter = ARABIC_LETTERS[idx % ARABIC_LETTERS.length];
            const ch = entry.chapter;
            const lessons = (ch.lessons || []).filter((l, lIdx) => {
              const sc = getSkillScore(l.id);
              if (gradeSkillFilter === 'core' && !isCoreSkill(l, lIdx)) return false;
              if (gradeSkillFilter === 'mastered' && sc < 80) return false;
              if (gradeSkillFilter === 'practice' && sc >= 80) return false;
              if (!q) return true;
              return (l.title || '').toLowerCase().includes(q) || (ch.title || '').toLowerCase().includes(q);
            });
            return `
              <section class="ixl-chapter-card">
                <div class="ixl-chapter-head">
                  <div class="ixl-chapter-letter">${letter}</div>
                  <div>
                    <h2 class="ixl-chapter-title">${esc(ch.title || ch.number)}</h2>
                    <div class="ixl-chapter-sub">${esc(entry.termName)} ${ch.pages ? '• ' + esc(ch.pages) : ''}</div>
                  </div>
                </div>

                <ul class="ixl-skill-list">
                  ${lessons.map((lesson, lIdx) => {
                    const sc = getSkillScore(lesson.id);
                    const m = getMasteryInfo(sc);
                    const core = isCoreSkill(lesson, lIdx);
                    return `
                      <li>
                        <button type="button" class="ixl-skill-item" onclick="window.Platform.selectLesson('${esc(lesson.id)}')">
                          <span class="ixl-skill-code">${letter}.${toArabicDigits(lIdx + 1)}</span>
                          <span class="ixl-skill-name">${esc(lesson.title)}</span>
                          ${core ? '<span class="ixl-core-star">★ أساسية</span>' : ''}
                          ${lesson.isAssessment ? '<span class="ixl-skill-tag">اختبار</span>' : ''}
                          <span class="ixl-mastery-pill ${m.cls}">${m.icon} ${m.label}</span>
                        </button>
                      </li>
                    `;
                  }).join('')}
                </ul>
              </section>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  global.IXLDirectory = {
    renderHome,
    renderGradeIndex,
    recordSkillScore,
    getSkillScore,
    setStageFilter: function (stageId) {
      activeStageFilter = stageId || 'all';
      if (global.Platform && global.Platform.renderCurrentView) global.Platform.renderCurrentView();
    },
    setHomeSearch: function (val) {
      homeSearchQuery = String(val || '');
      if (global.Platform && global.Platform.renderCurrentView) {
        global.Platform.renderCurrentView();
        const el = document.getElementById('ixl-home-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }
    },
    setGradeTermFilter: function (termId) {
      gradeTermFilter = termId || 'all';
      if (global.Platform && global.Platform.renderCurrentView) global.Platform.renderCurrentView();
    },
    setGradeSkillFilter: function (filterVal) {
      gradeSkillFilter = filterVal || 'all';
      if (global.Platform && global.Platform.renderCurrentView) global.Platform.renderCurrentView();
    },
    setGradeSearch: function (val) {
      gradeSearchQuery = String(val || '');
      if (global.Platform && global.Platform.renderCurrentView) {
        global.Platform.renderCurrentView();
        const el = document.getElementById('ixl-grade-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }
    },
    resetGradeFilters: function () {
      gradeTermFilter = 'all';
      gradeSkillFilter = 'all';
      gradeSearchQuery = '';
    }
  };
})(window);
