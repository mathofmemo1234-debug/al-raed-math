/**
 * ==========================================================================
 * سجل المواد والمراحل والصفوف والفصول الدراسية الموحّد
 * منصة الرائد التعليمية الذكية | أ. محمد عبدالله جمعة
 * يدعم جميع المواد الدراسية والمراحل الثلاث (١٢ صفاً × فصلين دراسيين + مسارات نافس)
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const CUSTOM_LESSONS_KEY = 'alraed_custom_lessons_v2';

  // القالب القياسي لجميع المراحل والصفوف والفصلين الدراسيين في التعليم العام السعودي
  const STANDARD_STAGES_BLUEPRINT = [
    {
      id: 'elementary',
      name: 'المرحلة الابتدائية',
      icon: '🎒',
      grades: [
        { id: 'g1', name: 'الصف الأول الابتدائي', shortName: '١ ب' },
        { id: 'g2', name: 'الصف الثاني الابتدائي', shortName: '٢ ب' },
        { id: 'g3', name: 'الصف الثالث الابتدائي', shortName: '٣ ب', hasNafis: true },
        { id: 'g4', name: 'الصف الرابع الابتدائي', shortName: '٤ ب' },
        { id: 'g5', name: 'الصف الخامس الابتدائي', shortName: '٥ ب' },
        { id: 'g6', name: 'الصف السادس الابتدائي', shortName: '٦ ب', hasNafis: true }
      ]
    },
    {
      id: 'intermediate',
      name: 'المرحلة المتوسطة',
      icon: '📐',
      grades: [
        { id: 'g1m', name: 'الصف الأول المتوسط', shortName: '١ م' },
        { id: 'g2m', name: 'الصف الثاني المتوسط', shortName: '٢ م' },
        { id: 'g3m', name: 'الصف الثالث المتوسط', shortName: '٣ م', hasNafis: true }
      ]
    },
    {
      id: 'secondary',
      name: 'المرحلة الثانوية (المسارات)',
      icon: '🎓',
      grades: [
        { id: 'g1s', name: 'الصف الأول الثانوي', shortName: '1 ث' },
        { id: 'g2s', name: 'الصف الثاني الثانوي', shortName: '2 ث' },
        { id: 'g3s', name: 'الصف الثالث الثانوي', shortName: '3 ث' }
      ]
    }
  ];

  // علوم الابتدائي والمتوسط، وفروع العلوم للمرحلة الثانوية
  const SCIENCE_GENERAL_STAGES_BLUEPRINT = STANDARD_STAGES_BLUEPRINT.slice(0, 2);
  const SECONDARY_STAGES_BLUEPRINT = STANDARD_STAGES_BLUEPRINT.slice(2, 3);

  // القالب المخصص لمسار القدرات والتحصيلي
  const QUDURAT_STAGES_BLUEPRINT = [
    {
      id: 'secondary',
      name: 'المرحلة الثانوية والاختبارات الوطنية',
      icon: '🎯',
      grades: [
        { id: 'qud_quant', name: 'القدرات العامة — القسم الكمي', shortName: 'كمي' },
        { id: 'qud_verbal', name: 'القدرات العامة — القسم اللفظي', shortName: 'لفظي' },
        { id: 'tahsili_sci', name: 'التحصيلي العلمي الشامل', shortName: 'تحصيلي' }
      ]
    }
  ];

  const SUBJECTS = [
    {
      id: 'math',
      name: 'الرياضيات',
      shortName: 'الرياضيات',
      icon: '📐',
      accent: '#2563eb',
      tagline: 'مناهج الرياضيات لجميع المراحل + حقيبة نافس',
      status: 'active',
      statusLabel: 'متاحة ومكتملة',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: true,
      supportsMathTools: true,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'science',
      name: 'العلوم',
      shortName: 'العلوم',
      icon: '🔬',
      accent: '#059669',
      tagline: 'العلوم العامة (الابتدائي والمتوسط) وفروع الثانوي',
      status: 'active',
      statusLabel: 'متاحة (١م ف١) + فروع الثانوي',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: true,
      supportsMathTools: false,
      childIds: ['chemistry', 'physics', 'biology'],
      blueprint: SCIENCE_GENERAL_STAGES_BLUEPRINT
    },
    {
      id: 'chemistry',
      name: 'الكيمياء',
      shortName: 'الكيمياء',
      icon: '🧪',
      accent: '#0d9488',
      parentId: 'science',
      tagline: 'كيمياء 1 • 2 • 3 (المرحلة الثانوية — المسارات)',
      status: 'active',
      statusLabel: 'متاحة (كيمياء 1 — ف1)',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: SECONDARY_STAGES_BLUEPRINT
    },
    {
      id: 'physics',
      name: 'الفيزياء',
      shortName: 'الفيزياء',
      icon: '⚡',
      accent: '#4338ca',
      parentId: 'science',
      tagline: 'فيزياء 1 • 2 • 3 (المرحلة الثانوية — المسارات)',
      status: 'ready',
      statusLabel: 'مهيأة للإدراج',
      hasQuestionBank: false,
      hasExamBuilder: false,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: SECONDARY_STAGES_BLUEPRINT
    },
    {
      id: 'biology',
      name: 'الأحياء',
      shortName: 'الأحياء',
      icon: '🧬',
      accent: '#16a34a',
      parentId: 'science',
      tagline: 'أحياء 1 • 2 • 3 (المرحلة الثانوية — المسارات)',
      status: 'ready',
      statusLabel: 'مهيأة للإدراج',
      hasQuestionBank: false,
      hasExamBuilder: false,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: SECONDARY_STAGES_BLUEPRINT
    },
    {
      id: 'arabic',
      name: 'لغتي',
      shortName: 'لغتي',
      icon: '📖',
      accent: '#b45309',
      tagline: 'لغتي الجميلة والخالدة والكفايات اللغوية',
      status: 'active',
      statusLabel: 'متاحة (أول متوسط ف١)',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: true,
      supportsMathTools: false,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'english',
      name: 'اللغة الإنجليزية',
      shortName: 'الإنجليزية',
      icon: '🇬🇧',
      accent: '#4f46e5',
      tagline: 'We Can • Super Goal • Mega Goal',
      status: 'active',
      statusLabel: 'متاحة (SuperGoal 1 ف١+ف٢)',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'islamic',
      name: 'الدراسات الإسلامية',
      shortName: 'الإسلامية',
      icon: '🕌',
      accent: '#0f766e',
      tagline: 'القرآن والتجويد والتوحيد والفقه والحديث والتفسير',
      status: 'ready',
      statusLabel: 'مهيأة للإدراج',
      hasQuestionBank: false,
      hasExamBuilder: false,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'social',
      name: 'الدراسات الاجتماعية',
      shortName: 'الاجتماعيات',
      icon: '🌍',
      accent: '#c2410c',
      tagline: 'التاريخ والجغرافيا والمواطنة لجميع المراحل',
      status: 'active',
      statusLabel: 'متاحة (أول متوسط ف١+ف٢)',
      hasQuestionBank: true,
      hasExamBuilder: true,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'digital',
      name: 'المهارات الرقمية',
      shortName: 'الرقمية',
      icon: '💻',
      accent: '#0284c7',
      tagline: 'المهارات الرقمية والتقنية الرقمية وعلوم البيانات',
      status: 'ready',
      statusLabel: 'مهيأة للإدراج',
      hasQuestionBank: false,
      hasExamBuilder: false,
      hasNafisTrack: false,
      supportsMathTools: false,
      blueprint: STANDARD_STAGES_BLUEPRINT
    },
    {
      id: 'qudurat',
      name: 'القدرات والتحصيلي',
      shortName: 'القدرات',
      icon: '🎯',
      accent: '#7c3aed',
      tagline: 'تدريبات قياس (الكمي واللفظي والتحصيلي العلمي)',
      status: 'ready',
      statusLabel: 'مهيأة للإدراج',
      hasQuestionBank: false,
      hasExamBuilder: false,
      hasNafisTrack: false,
      supportsMathTools: true,
      blueprint: QUDURAT_STAGES_BLUEPRINT
    }
  ];

  // بيانات المناهج المخصصة المضافة من استوديو المعلم (محفوظة محلياً)
  function loadCustomLessons() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(CUSTOM_LESSONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomLessonRecord(record) {
    try {
      if (typeof localStorage === 'undefined' || !record || !record.id) return;
      const list = loadCustomLessons().filter(item => item && item.id !== record.id);
      list.push(record);
      localStorage.setItem(CUSTOM_LESSONS_KEY, JSON.stringify(list));
    } catch (e) { /* ignore quota */ }
  }

  function getSubject(subjectId) {
    return SUBJECTS.find(s => s.id === subjectId) || SUBJECTS[0];
  }

  function getAllSubjects() {
    return SUBJECTS.slice();
  }

  function getPrimarySubjects() {
    return SUBJECTS.filter(s => !s.parentId);
  }

  function getChildSubjects(subjectId) {
    return SUBJECTS.filter(s => s.parentId === subjectId);
  }

  function getRootSubjectId(subjectId) {
    const sub = getSubject(subjectId);
    return sub.parentId || sub.id;
  }

  function getRelatedSubjects(subjectId) {
    const rootId = getRootSubjectId(subjectId);
    const rootSub = getSubject(rootId);
    const children = getChildSubjects(rootId);
    return children.length ? [rootSub].concat(children) : [rootSub];
  }

  function buildEmptyTermsForGrade(subject, gradeMeta) {
    const terms = [
      { id: 'term1', name: 'الفصل الدراسي الأول', chapters: [] },
      { id: 'term2', name: 'الفصل الدراسي الثاني', chapters: [] }
    ];
    if (subject.hasNafisTrack && gradeMeta.hasNafis) {
      terms.push({
        id: 'nafis',
        name: '🏆 حقيبة واختبارات نافس الوطنية (منفصلة)',
        chapters: []
      });
    }
    return terms;
  }

  /**
   * إثراء شجرة الرياضيات (CURRICULUM_DATA.stages) بجميع المراحل والصفوف الـ ١٢ والفصلين الدراسيين
   * مع الحفاظ الكامل على الصفوف والفصول المكتملة (٦ب، نافس ٦ب، ١م، ٢م، ٣م، ١ث، ٢ث، ٣ث)
   */
  function enrichMathCurriculumStages(curriculumData) {
    if (!curriculumData || !Array.isArray(curriculumData.stages)) return;
    const mathSub = getSubject('math');

    const existingStagesMap = Object.create(null);
    curriculumData.stages.forEach(st => {
      existingStagesMap[st.id] = st;
    });

    const unifiedStages = mathSub.blueprint.map(stBp => {
      const existingSt = existingStagesMap[stBp.id] || { id: stBp.id, name: stBp.name, icon: stBp.icon, grades: [] };
      const existingGradesMap = Object.create(null);
      (existingSt.grades || []).forEach(g => {
        existingGradesMap[g.id] = g;
      });

      const unifiedGrades = stBp.grades.map(gBp => {
        const existingG = existingGradesMap[gBp.id];
        if (existingG) {
          // تأكد من وجود الفصلين الدراسيين + نافس عند اللزوم
          const terms = Array.isArray(existingG.terms) ? existingG.terms : [];
          if (!terms.some(t => t.id === 'term1')) {
            terms.unshift({ id: 'term1', name: 'الفصل الدراسي الأول', chapters: [] });
          }
          if (!terms.some(t => t.id === 'term2')) {
            const insertIdx = terms.findIndex(t => t.id === 'nafis');
            const t2 = { id: 'term2', name: 'الفصل الدراسي الثاني', chapters: [] };
            if (insertIdx >= 0) terms.splice(insertIdx, 0, t2);
            else terms.push(t2);
          }
          if (gBp.hasNafis && !terms.some(t => t.id === 'nafis')) {
            terms.push({ id: 'nafis', name: '🏆 حقيبة واختبارات نافس الوطنية (منفصلة)', chapters: [] });
          }
          existingG.terms = terms;
          existingG.shortName = existingG.shortName || gBp.shortName;
          existingG.hasContent = terms.some(t => (t.chapters || []).some(ch => (ch.lessons || []).length > 0));
          return existingG;
        }
        return {
          id: gBp.id,
          name: gBp.name,
          shortName: gBp.shortName,
          badge: 'جاهز لإدراج المنهج',
          status: 'planned',
          hasContent: false,
          terms: buildEmptyTermsForGrade(mathSub, gBp)
        };
      });

      return {
        id: stBp.id,
        name: existingSt.name || stBp.name,
        icon: existingSt.icon || stBp.icon,
        grades: unifiedGrades
      };
    });

    curriculumData.stages = unifiedStages;
  }

  /**
   * بناء شجرة المراحل والصفوف والفصول لأي مادة (بما فيها الدروس المخصصة المضافة)
   */
  function getStagesForSubject(subjectId) {
    const sub = getSubject(subjectId);
    const customList = loadCustomLessons().filter(item => (item.subjectId || 'math') === sub.id);

    if (sub.id === 'math' && global.CURRICULUM_DATA && Array.isArray(global.CURRICULUM_DATA.stages)) {
      const stages = global.CURRICULUM_DATA.stages;
      attachCustomLessonsToStages(stages, customList, 'math');
      return stages;
    }

    // للمواد الأخرى: نبني شجرة كاملة بجميع المراحل والصفوف والفصلين الدراسيين
    const stages = sub.blueprint.map(stBp => ({
      id: stBp.id,
      name: stBp.name,
      icon: stBp.icon,
      grades: stBp.grades.map(gBp => {
        const terms = buildEmptyTermsForGrade(sub, gBp);
        let hasContent = false;
        let badge = 'مهيأ لإدراج المحتوى';
        let status = 'planned';

        // ربط كتاب العلوم للصف الأول المتوسط — الفصل الأول تلقائياً عند تحميله
        if (sub.id === 'science' && gBp.id === 'g1m' && global.SCIENCE_GRADE1M_BOOK_DATA && Array.isArray(global.SCIENCE_GRADE1M_BOOK_DATA.chapters)) {
          const t1 = terms.find(t => t.id === 'term1');
          if (t1) {
            const book = global.SCIENCE_GRADE1M_BOOK_DATA;
            t1.chapters = book.chapters.map(ch => ({
              id: ch.id,
              number: ch.number,
              title: ch.title,
              pages: ch.pages || '',
              lessons_count: (ch.lessons || []).length,
              status: 'completed',
              badge: ch.badge || 'مكتمل بالكامل',
              lessons: (ch.lessons || []).map(l => {
                const fullL = (book.lessons && book.lessons[l.id]) || {};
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
            hasContent = true;
            status = 'completed';
            badge = (book.bookMeta && book.bookMeta.badge) || 'مكتمل ١٠٠٪ (٦ فصول)';
          }
        }

        // ربط كتاب كيمياء 1 (أول ثانوي — مسارات) تحت مادة الكيمياء (الفصل الأول فقط)
        if (sub.id === 'chemistry' && gBp.id === 'g1s' && global.CHEMISTRY_GRADE1S_BOOK_DATA && Array.isArray(global.CHEMISTRY_GRADE1S_BOOK_DATA.chapters)) {
          const t1 = terms.find(t => t.id === 'term1');
          if (t1) {
            const book = global.CHEMISTRY_GRADE1S_BOOK_DATA;
            t1.chapters = book.chapters.map(ch => ({
              id: ch.id,
              number: ch.number,
              title: ch.title,
              pages: ch.pages || '',
              lessons_count: (ch.lessons || []).length,
              status: 'completed',
              badge: ch.badge || 'مكتمل بالكامل',
              lessons: (ch.lessons || []).map(l => {
                const fullL = (book.lessons && book.lessons[l.id]) || {};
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
            hasContent = true;
            status = 'completed';
            badge = (book.bookMeta && book.bookMeta.badge) || 'مكتمل 100% (5 فصول)';
          }
        }

        // ربط كتاب لغتي الخالدة للصف الأول المتوسط — الفصل الأول تلقائياً عند تحميله
        if (sub.id === 'arabic' && gBp.id === 'g1m' && global.ARABIC_GRADE1M_BOOK_DATA && Array.isArray(global.ARABIC_GRADE1M_BOOK_DATA.chapters)) {
          const t1 = terms.find(t => t.id === 'term1');
          if (t1) {
            const book = global.ARABIC_GRADE1M_BOOK_DATA;
            t1.chapters = book.chapters.map(ch => ({
              id: ch.id,
              number: ch.number,
              title: ch.title,
              pages: ch.pages || '',
              lessons_count: (ch.lessons || []).length,
              status: 'completed',
              badge: ch.badge || 'مكتملة بالكامل',
              lessons: (ch.lessons || []).map(l => {
                const fullL = (book.lessons && book.lessons[l.id]) || {};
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
            hasContent = true;
            status = 'completed';
            badge = (book.bookMeta && book.bookMeta.badge) || 'مكتمل ١٠٠٪ (٣ وحدات • ٣٩ درساً)';
          }
        }

        // ربط كتاب اللغة الإنجليزية SuperGoal 1 للصف الأول المتوسط — الفصلين الأول والثاني
        if (sub.id === 'english' && gBp.id === 'g1m' && global.ENGLISH_GRADE1M_BOOK_DATA && Array.isArray(global.ENGLISH_GRADE1M_BOOK_DATA.chapters)) {
          const book = global.ENGLISH_GRADE1M_BOOK_DATA;
          const mapChList = list => list.map(ch => ({
            id: ch.id,
            number: ch.number,
            title: ch.title,
            pages: ch.pages || '',
            lessons_count: (ch.lessons || []).length,
            status: 'completed',
            badge: ch.badge || 'Complete',
            lessons: (ch.lessons || []).map(l => {
              const fullL = (book.lessons && book.lessons[l.id]) || {};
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
          const t1 = terms.find(t => t.id === 'term1');
          const t2 = terms.find(t => t.id === 'term2');
          const t1Chs = book.term1Chapters || book.chapters.filter(c => c.term_id !== 'term2');
          const t2Chs = book.term2Chapters || book.chapters.filter(c => c.term_id === 'term2');
          if (t1 && t1Chs.length) t1.chapters = mapChList(t1Chs);
          if (t2 && t2Chs.length) t2.chapters = mapChList(t2Chs);
          hasContent = true;
          status = 'completed';
          badge = (book.bookMeta && book.bookMeta.badge) || 'مكتمل 100% (SuperGoal 1 ف1+ف2)';
        }

        // ربط مقرر الدراسات الاجتماعية للصف الأول المتوسط — الفصلين الأول والثاني
        if (sub.id === 'social' && gBp.id === 'g1m' && global.SOCIAL_GRADE1M_BOOK_DATA && Array.isArray(global.SOCIAL_GRADE1M_BOOK_DATA.chapters)) {
          const book = global.SOCIAL_GRADE1M_BOOK_DATA;
          const mapSocCh = list => list.map(ch => ({
            id: ch.id,
            number: ch.number,
            title: ch.title,
            pages: ch.pages || '',
            lessons_count: (ch.lessons || []).length,
            status: 'completed',
            badge: ch.badge || 'مكتملة بالكامل',
            lessons: (ch.lessons || []).map(l => {
              const fullL = (book.lessons && book.lessons[l.id]) || {};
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
          const t1 = terms.find(t => t.id === 'term1');
          const t2 = terms.find(t => t.id === 'term2');
          const t1Chs = book.term1Chapters || book.chapters.filter(c => c.term_id !== 'term2');
          const t2Chs = book.term2Chapters || book.chapters.filter(c => c.term_id === 'term2');
          if (t1 && t1Chs.length) t1.chapters = mapSocCh(t1Chs);
          if (t2 && t2Chs.length) t2.chapters = mapSocCh(t2Chs);
          hasContent = true;
          status = 'completed';
          badge = (book.bookMeta && book.bookMeta.badge) || 'مكتمل ١٠٠٪ (٨ وحدات • ف١+ف٢)';
        }

        return {
          id: sub.id + '-' + gBp.id,
          rawGradeId: gBp.id,
          name: gBp.name,
          shortName: gBp.shortName,
          badge,
          status,
          hasContent,
          terms
        };
      })
    }));

    attachCustomLessonsToStages(stages, customList, sub.id);
    return stages;
  }

  function attachCustomLessonsToStages(stages, customList, subjectId) {
    if (!Array.isArray(customList) || !customList.length) return;
    customList.forEach(item => {
      if (!item || !item.lesson || !item.id) return;
      if (global.CURRICULUM_DATA && global.CURRICULUM_DATA.lessons) {
        global.CURRICULUM_DATA.lessons[item.id] = item.lesson;
      }
      const targetGradeId = subjectId === 'math' ? item.gradeId : (subjectId + '-' + item.gradeId);
      const targetTermId = item.termId || 'term1';
      for (let s = 0; s < stages.length; s++) {
        const grade = (stages[s].grades || []).find(g => g.id === targetGradeId || g.rawGradeId === item.gradeId);
        if (!grade) continue;
        let term = (grade.terms || []).find(t => t.id === targetTermId);
        if (!term) {
          term = { id: targetTermId, name: targetTermId === 'term2' ? 'الفصل الدراسي الثاني' : (targetTermId === 'nafis' ? '🏆 نافس' : 'الفصل الدراسي الأول'), chapters: [] };
          grade.terms.push(term);
        }
        const chId = targetGradeId + '-' + targetTermId + '-custom';
        let ch = (term.chapters || []).find(c => c.id === chId);
        if (!ch) {
          ch = {
            id: chId,
            number: 'دروس مضافة',
            title: 'الدروس المضافة بواسطة المعلم',
            status: 'completed',
            lessons: []
          };
          term.chapters.push(ch);
        }
        if (!ch.lessons.some(l => l.id === item.id)) {
          ch.lessons.push({
            id: item.id,
            number: item.lesson.number || 'جديد',
            title: item.lesson.title || 'درس مضاف',
            pages: item.lesson.pages || '',
            status: 'completed'
          });
        }
        grade.hasContent = true;
        if (grade.status === 'planned') {
          grade.status = 'active';
          grade.badge = 'يحتوي دروساً مضافة';
        }
        break;
      }
    });
  }

  function getFlatGradesList(subjectId) {
    const sub = getSubject(subjectId || 'math');
    const out = [];
    sub.blueprint.forEach(st => {
      st.grades.forEach(g => {
        out.push({
          stageId: st.id,
          stageName: st.name,
          stageIcon: st.icon,
          id: g.id,
          name: g.name,
          shortName: g.shortName,
          hasNafis: !!g.hasNafis
        });
      });
    });
    return out;
  }

  function getSubjectStats(subjectId) {
    const stages = getStagesForSubject(subjectId);
    let totalGrades = 0;
    let activeGrades = 0;
    let totalChapters = 0;
    let totalLessons = 0;
    stages.forEach(st => {
      (st.grades || []).forEach(g => {
        totalGrades++;
        let gLessons = 0;
        (g.terms || []).forEach(t => {
          (t.chapters || []).forEach(ch => {
            const cnt = (ch.lessons || []).length;
            if (cnt > 0) totalChapters++;
            gLessons += cnt;
          });
        });
        if (gLessons > 0) activeGrades++;
        totalLessons += gLessons;
      });
    });
    return { totalGrades, activeGrades, totalChapters, totalLessons };
  }

  const BOOK_CATALOG = {
    g3s: { subjectId: 'math', globalKey: 'GRADE3S_BOOK_DATA' },
    g2s: { subjectId: 'math', globalKey: 'GRADE2S_BOOK_DATA' },
    g1s: { subjectId: 'math', globalKey: 'GRADE1S_BOOK_DATA' },
    g3m: { subjectId: 'math', globalKey: 'GRADE3M_BOOK_DATA' },
    g2m: { subjectId: 'math', globalKey: 'GRADE2M_BOOK_DATA' },
    g1m: { subjectId: 'math', globalKey: 'GRADE1M_BOOK_DATA' },
    g6: { subjectId: 'math', globalKey: 'GRADE6_BOOK_DATA' },
    g6_nafis: { subjectId: 'math', globalKey: 'GRADE6_NAFIS_DATA' },
    sci_g1m: { subjectId: 'science', globalKey: 'SCIENCE_GRADE1M_BOOK_DATA' },
    chem_g1s: { subjectId: 'chemistry', globalKey: 'CHEMISTRY_GRADE1S_BOOK_DATA' },
    arb_g1m: { subjectId: 'arabic', globalKey: 'ARABIC_GRADE1M_BOOK_DATA' },
    eng_g1m: { subjectId: 'english', globalKey: 'ENGLISH_GRADE1M_BOOK_DATA' },
    soc_g1m: { subjectId: 'social', globalKey: 'SOCIAL_GRADE1M_BOOK_DATA' }
  };
  const BOOK_ORDER = ['g3s', 'g2s', 'g1s', 'g3m', 'g2m', 'g1m', 'g6', 'g6_nafis', 'sci_g1m', 'chem_g1s', 'arb_g1m', 'eng_g1m', 'soc_g1m'];

  function getLoadedBookIds() {
    return BOOK_ORDER.filter(function (bid) {
      const meta = BOOK_CATALOG[bid];
      return !!(meta && global[meta.globalKey]);
    });
  }

  function getBookSubjectId(bookId) {
    return (BOOK_CATALOG[bookId] && BOOK_CATALOG[bookId].subjectId) || 'math';
  }

  function getBookIdsForSubject(subjectId, options) {
    const loaded = getLoadedBookIds();
    if (!subjectId) return loaded;
    const sub = getSubject(subjectId);
    const includeChildren = !options || options.includeChildren !== false;
    const allowedIds = new Set([sub.id]);
    if (includeChildren && Array.isArray(sub.childIds)) {
      sub.childIds.forEach(function (cid) { allowedIds.add(cid); });
    }
    return loaded.filter(function (bid) {
      return allowedIds.has(getBookSubjectId(bid));
    });
  }

  function getSubjectBookSwitchModel(subjectId, showAll) {
    const loaded = getLoadedBookIds();
    const sub = subjectId ? getSubject(subjectId) : null;
    if (showAll || !subjectId) {
      return { activeSubject: subjectId || '', showEmpty: false, bookIds: loaded, sub: sub };
    }
    const matching = getBookIdsForSubject(subjectId, { includeChildren: true });
    return {
      activeSubject: subjectId,
      showEmpty: matching.length === 0,
      bookIds: matching,
      sub: sub
    };
  }

  global.SubjectsRegistry = {
    getAllSubjects,
    getPrimarySubjects,
    getChildSubjects,
    getRootSubjectId,
    getRelatedSubjects,
    getLoadedBookIds,
    getBookSubjectId,
    getBookIdsForSubject,
    getSubjectBookSwitchModel,
    getSubject,
    getStagesForSubject,
    getFlatGradesList,
    getSubjectStats,
    enrichMathCurriculumStages,
    loadCustomLessons,
    saveCustomLessonRecord
  };
})(typeof window !== 'undefined' ? window : globalThis);
