/**
 * ==========================================================================
 * بنك الأسئلة الشامل (الأول المتوسط ١م • السادس الابتدائي ٦ب)
 * منصة الرائد التعليمية الذكية للرياضيات | أ. محمد عبدالله جمعة
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const PAGE_SIZE = 20;

  const BOOKS_CONFIG = {
    g3s: {
      id: 'g3s',
      label: 'الثالث الثانوي (3 ث)',
      heading: '🏦 بنك أسئلة الصف الثالث الثانوي (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات 3-1 • 4 فصول • 22 درساً + 8 اختبارات فصول ومنتصفات فصول • 540 سؤالاً • 12 شكلاً هندسياً • أرقام إنجليزية ومعادلات KaTeX/LTR وجاهز للنسخ المباشر إلى Word'
    },
    g2s: {
      id: 'g2s',
      label: 'الثاني الثانوي (2 ث)',
      heading: '🏦 بنك أسئلة الصف الثاني الثانوي (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات 2-1 • 4 فصول • 26 درساً + 8 اختبارات فصول ومنتصفات فصول • 612 سؤالاً • أرقام إنجليزية ومعادلات LTR وجاهز للنسخ المباشر إلى Word'
    },
    g1s: {
      id: 'g1s',
      label: 'الأول الثانوي (1 ث)',
      heading: '🏦 بنك أسئلة الصف الأول الثانوي (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات «1 ث» • 4 فصول • 27 درساً + 8 اختبارات فصول ومنتصفات فصول • 630 سؤالاً • أرقام إنجليزية ومعادلات LTR وجاهز للنسخ المباشر إلى Word'
    },
    g3m: {
      id: 'g3m',
      label: 'الثالث المتوسط (٣ م)',
      heading: '🏦 بنك أسئلة الصف الثالث المتوسط (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات «٣ م» • ٥ فصول • ٢٥ درساً + ١٠ اختبارات فصول ومنتصفات فصول • ٦٣٠ سؤالاً • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    g2m: {
      id: 'g2m',
      label: 'الثاني المتوسط (٢ م)',
      heading: '🏦 بنك أسئلة الصف الثاني المتوسط (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات «٢ م» • ٥ فصول • ٣٧ درساً + ١٠ اختبارات فصول ومنتصفات فصول • ٨٤٦ سؤالاً • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    g1m: {
      id: 'g1m',
      label: 'الأول المتوسط (١ م)',
      heading: '🏦 بنك أسئلة الصف الأول المتوسط (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات «١ م» • ٤ فصول • ٣١ درساً + ٨ اختبارات فصول ومنتصفات فصول • ٧٠٢ سؤالاً • مع ٣٨ شكلاً وصورة تعليمية وجاهز للنسخ المباشر إلى Word'
    },
    g6: {
      id: 'g6',
      label: 'السادس الابتدائي (٦ ب)',
      heading: '🏦 بنك أسئلة الصف السادس الابتدائي (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الرياضيات «٦ ب» • ٥ فصول • ٣٥ درساً + ١٠ اختبارات فصول ومنتصفات فصول • ٨١٠ أسئلة • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    g6_nafis: {
      id: 'g6_nafis',
      label: '🏆 نافس — سادس (٦ ب)',
      heading: '🏆 بنك أسئلة حقيبة واختبارات نافس الوطنية — الصف السادس الابتدائي',
      subtitle: 'قسم منفصل بالكامل لحقيبة نافس الوطنية • ٦ مجالات • ٢٦ درساً للنواتج التعليمية + ٤ نماذج محاكاة شاملة • ٤٠٦ أسئلة (٢٧٦ اختيار من متعدد + ٧٨ صواب وخطأ + ٥٢ مقالي) • ٦٨ شكلاً وصورة تعليمية • أرقام عربية مشرقية ١٠٠٪ وكسور رأسية مكدسة'
    },
    sci_g1m: {
      id: 'sci_g1m',
      label: '🔬 علوم — أول متوسط (١ م)',
      heading: '🔬 بنك أسئلة العلوم — الصف الأول المتوسط (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب العلوم «أول متوسط ف١» • ٣ وحدات • ٦ فصول • ١٤ درساً + ٦ مراجعات فصول واختبارات مقننة • ٣٦٠ سؤالاً مصنفاً • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    arb_g1m: {
      id: 'arb_g1m',
      label: '📖 لغتي — أول متوسط (١ م)',
      heading: '📖 بنك أسئلة لغتي الخالدة — الصف الأول المتوسط (الفصل الدراسي الأول)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب لغتي الخالدة «أول متوسط ف١» • ٣ وحدات (القيم الإسلامية • الأعلام • الوطن) • ٣٦ درساً ومكوناً لغوياً + ٣ نماذج اختبارات • ٣٣٠ سؤالاً مصنفاً • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    eng_g1m: {
      id: 'eng_g1m',
      label: '🇬🇧 الإنجليزية — SuperGoal 1 (١ م)',
      heading: '🇬🇧 بنك أسئلة اللغة الإنجليزية SuperGoal 1 — الصف الأول المتوسط (الفصلان الأول والثاني)',
      subtitle: 'شامل لجزأي المقرر (Part 1 & Part 2: Units 1–16 + 4 Expansions) • ٣٢ درساً + ٤ مراجعات شاملة • ٣١٥ سؤالاً مصنفاً (Grammar, Vocabulary, Reading & Writing) بنظام الخيارات الإنجليزية A/B/C/D وجاهز للنسخ والتصدير إلى Word'
    },
    soc_g1m: {
      id: 'soc_g1m',
      label: '🌍 الاجتماعيات — أول متوسط (١ م)',
      heading: '🌍 بنك أسئلة الدراسات الاجتماعية — الصف الأول المتوسط (الفصلان الأول والثاني)',
      subtitle: 'مستخرج ومنقح بالكامل من مقرر الدراسات الاجتماعية «١ م» • ٨ وحدات (ف١ + ف٢) • ٣٥ درساً + ٨ تقاويم وحدات • ٢٧٩ سؤالاً مصنفاً • أرقام عربية مشرقية ١٠٠٪ وجاهز للنسخ المباشر إلى Word'
    },
    chem_g1s: {
      id: 'chem_g1s',
      label: '🧪 كيمياء 1 — أول ثانوي (1 ث)',
      heading: '🧪 بنك أسئلة كيمياء 1 — الصف الأول الثانوي (نظام المسارات)',
      subtitle: 'مستخرج ومنقح بالكامل من كتاب الطالب ودليل التجارب العلمية لمقرر كيمياء 1 • 5 فصول شاملة • 18 درساً + 5 تقاويم فصول واختبارات مقننة • 176 سؤالاً مصنفاً + 46 سؤال أوراق عمل • أرقام عالمية 0-9'
    }
  };

  const QB_STATE_KEY = 'alraed_qb_state_v1';

  const state = {
    bookId: global.GRADE3S_BOOK_DATA ? 'g3s' : (global.GRADE2S_BOOK_DATA ? 'g2s' : (global.GRADE1S_BOOK_DATA ? 'g1s' : (global.GRADE3M_BOOK_DATA ? 'g3m' : (global.GRADE2M_BOOK_DATA ? 'g2m' : (global.GRADE1M_BOOK_DATA ? 'g1m' : 'g6'))))),
    chapterId: 'all',
    lessonId: 'all',
    type: 'all', // 'all' | 'mcq' | 'tf' | 'matching' | 'essay'
    difficulty: 'all', // 'all' | 'سهل' | 'متوسط' | 'تحدٍّ'
    onlyImages: false,
    search: '',
    includeAnswersOnCopy: false,
    showAllBooks: false,
    page: 1,
    matchingSeed: 0,
    selectedUids: new Set(),
    revealedAnswers: new Set(),
    container: null
  };

  const MATCH_LETTERS_AR = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع'];
  const MATCH_LETTERS_EN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
  const matchingBankCache = {};

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 123456789;
  }

  function makePrng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(arr, rng) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function buildMatchingObject(opts) {
    const pickedPairs = opts.pickedPairs;
    const validPool = opts.validPool;
    const seenAnswers = opts.seenAnswers;
    const utils = getUtils();
    const rng = opts.rng;
    const normTxt = function (v) {
      return utils && utils.normalizeSearchText ? utils.normalizeSearchText(String(v || '')) : String(v || '').trim().toLowerCase();
    };

    // Add 1 unique distractor option from other wrong MCQ choices
    let distractor = '';
    for (let pIdx = 0; pIdx < pickedPairs.length && !distractor; pIdx++) {
      const oArr = pickedPairs[pIdx].options || [];
      for (let o = 0; o < oArr.length; o++) {
        if (o === pickedPairs[pIdx].correct) continue;
        const dTxt = String(oArr[o] || '').trim();
        const dNorm = normTxt(dTxt);
        if (dTxt && !seenAnswers.has(dNorm)) {
          distractor = dTxt;
          seenAnswers.add(dNorm);
          break;
        }
      }
    }
    if (!distractor) {
      for (let vIdx = 0; vIdx < validPool.length && !distractor; vIdx++) {
        const oArr = validPool[vIdx].options || [];
        for (let o = 0; o < oArr.length; o++) {
          const dTxt = String(oArr[o] || '').trim();
          const dNorm = normTxt(dTxt);
          if (dTxt && !seenAnswers.has(dNorm)) {
            distractor = dTxt;
            seenAnswers.add(dNorm);
            break;
          }
        }
      }
    }
    if (!distractor) distractor = opts.isSec ? 'None of the above' : 'لا يوجد مما سبق';

    const rItems = pickedPairs.map(function (p) { return String(p.q || p.statement || '').trim(); });
    const rawLeft = pickedPairs.map(function (p) { return String(p.options[p.correct] || '').trim(); }).concat([distractor]);
    const indexed = rawLeft.map(function (text, origIdx) { return { text: text, origIdx: origIdx }; });
    const shuffled = seededShuffle(indexed, rng);
    const leftItems = shuffled.map(function (it) { return it.text; });
    const matches = pickedPairs.map(function (_, rIdx) {
      return shuffled.findIndex(function (it) { return it.origIdx === rIdx; });
    });

    const rowCount = rItems.length;
    return {
      uid: opts.uid,
      gradeId: opts.bookId,
      type: 'matching',
      typeLabel: 'مزاوجة',
      chapterId: opts.chapterId,
      chapterIds: opts.chapterIds,
      chapterNumber: opts.chapterNumber,
      chapterTitle: opts.chapterTitle,
      lessonId: opts.lessonId,
      lessonNumber: opts.lessonNumber || '',
      lessonTitle: opts.lessonTitle,
      difficulty: rowCount >= 5 ? 'متوسط' : 'سهل',
      marks: rowCount,
      q: opts.isSec ? 'صل من العمود (A) ما يناسبه من العمود (B) فيما يلي:' : 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:',
      rowCount: rowCount,
      leftCount: leftItems.length,
      rightItems: rItems,
      leftItems: leftItems,
      matches: matches,
      colWidths: { numA: 5, colA: 40, ans: 10, letB: 5, colB: 40 },
      image: '',
      imageCaption: ''
    };
  }

  function getBookMatchingQuestions(bookId, data) {
    const bid = bookId || state.bookId;
    const cacheKey = bid + ':' + (state.matchingSeed || 0);
    if (matchingBankCache[cacheKey]) return matchingBankCache[cacheKey];

    const rawBank = (data && Array.isArray(data.flatQuestionBank)) ? data.flatQuestionBank : [];
    const chapters = (data && Array.isArray(data.chapters)) ? data.chapters : [];
    const isSec = isSecondaryBook(bid);
    const utils = getUtils();
    const normTxt = function (v) {
      return utils && utils.normalizeSearchText ? utils.normalizeSearchText(String(v || '')) : String(v || '').trim().toLowerCase();
    };
    const rng = makePrng(hashSeed(cacheKey));

    // Filter self-contained MCQs suitable for clean matching tables
    const validPool = rawBank.filter(function (q) {
      if (!q || q.type !== 'mcq' || q.image || q.fig) return false;
      if (!Array.isArray(q.options) || typeof q.correct !== 'number') return false;
      const ans = String(q.options[q.correct] || '').trim();
      const stem = String(q.q || q.statement || '').trim();
      return !!stem && stem.length <= 190 && !!ans;
    });

    const out = [];
    const existingUids = new Set();
    rawBank.forEach(function (q) {
      if (q && q.type === 'matching' && Array.isArray(q.rightItems) && Array.isArray(q.leftItems)) {
        existingUids.add(q.uid);
        out.push(q);
      }
    });

    if (validPool.length < 4) {
      matchingBankCache[cacheKey] = out;
      return out;
    }

    // Group valid MCQs by chapterId
    const byChap = {};
    const chapMeta = {};
    chapters.forEach(function (ch) {
      chapMeta[ch.id] = ch;
    });
    validPool.forEach(function (q) {
      const cid = q.chapterId || 'ch0';
      if (!byChap[cid]) byChap[cid] = [];
      byChap[cid].push(q);
      if (!chapMeta[cid]) chapMeta[cid] = { id: cid, number: q.chapterNumber || '', title: q.chapterTitle || '' };
    });

    const chapIds = Object.keys(byChap).filter(function (cid) { return byChap[cid].length > 0; });
    chapIds.forEach(function (cid) {
      byChap[cid] = seededShuffle(byChap[cid], rng);
    });
    const chapCursors = {};
    chapIds.forEach(function (cid) { chapCursors[cid] = 0; });

    // A) Cross-Chapter Diverse Matching Questions (6–8 sets spanning multiple chapters!)
    const usedGlobalUids = new Set();
    const rowPattern = [4, 5, 4, 6, 5, 4, 5, 4];
    if (chapIds.length >= 2) {
      const targetCrossSets = Math.min(8, Math.max(6, Math.floor(validPool.length / 6)));
      for (let sIdx = 0; sIdx < targetCrossSets; sIdx++) {
        const targetRows = rowPattern[sIdx % rowPattern.length];
        const pickedPairs = [];
        const seenAnswers = new Set();
        const rotatedChaps = chapIds.slice(sIdx % chapIds.length).concat(chapIds.slice(0, sIdx % chapIds.length));

        // First pass: unused questions round-robin across chapters
        for (let pass = 0; pass < 2 && pickedPairs.length < targetRows; pass++) {
          let progressed = true;
          let rounds = 0;
          while (pickedPairs.length < targetRows && progressed && rounds < 20) {
            progressed = false;
            rounds++;
            for (let c = 0; c < rotatedChaps.length && pickedPairs.length < targetRows; c++) {
              const cid = rotatedChaps[c];
              const list = byChap[cid];
              if (!list || !list.length) continue;
              for (let tries = 0; tries < list.length; tries++) {
                const idx = (chapCursors[cid] + tries) % list.length;
                const cand = list[idx];
                if (pass === 0 && usedGlobalUids.has(cand.uid)) continue;
                if (pickedPairs.some(function (p) { return p.uid === cand.uid; })) continue;
                const ansNorm = normTxt(cand.options[cand.correct]);
                if (!ansNorm || seenAnswers.has(ansNorm)) continue;
                seenAnswers.add(ansNorm);
                pickedPairs.push(cand);
                usedGlobalUids.add(cand.uid);
                chapCursors[cid] = (idx + 1) % list.length;
                progressed = true;
                break;
              }
            }
          }
        }

        if (pickedPairs.length >= 3) {
          const distinctChapIds = [];
          const distinctChapNums = [];
          pickedPairs.forEach(function (p) {
            const cid = p.chapterId || 'ch0';
            if (distinctChapIds.indexOf(cid) === -1) {
              distinctChapIds.push(cid);
              const meta = chapMeta[cid];
              const label = (meta && meta.number) ? String(meta.number) : String(p.chapterNumber || cid);
              if (label && distinctChapNums.indexOf(label) === -1) distinctChapNums.push(label);
            }
          });
          if (distinctChapIds.length >= 2) {
            const uid = 'qb-match-' + bid + '-mix-' + (sIdx + 1);
            if (!existingUids.has(uid)) {
              existingUids.add(uid);
              out.push(buildMatchingObject({
                uid: uid,
                bookId: bid,
                isSec: isSec,
                pickedPairs: pickedPairs,
                validPool: validPool,
                seenAnswers: seenAnswers,
                rng: rng,
                chapterId: 'mixed',
                chapterIds: distinctChapIds,
                chapterNumber: 'فصول متنوعة',
                chapterTitle: 'أسئلة متنوعة من كل الفصول',
                lessonId: 'mixed',
                lessonNumber: '',
                lessonTitle: 'متنوع: ' + distinctChapNums.join(' • ')
              }));
            }
          }
        }
      }
    }

    // B) Per-Chapter Diverse Matching Questions (1 per chapter with >= 4 valid MCQs across lessons)
    chapIds.forEach(function (cid, chIdx) {
      const list = byChap[cid];
      if (!list || list.length < 4) return;
      const byLesson = {};
      list.forEach(function (q) {
        const lid = q.lessonId || 'l0';
        if (!byLesson[lid]) byLesson[lid] = [];
        byLesson[lid].push(q);
      });
      const lessonIds = seededShuffle(Object.keys(byLesson), rng);
      const pickedPairs = [];
      const seenAnswers = new Set();
      const targetRows = Math.min(5, Math.max(4, list.length >= 10 ? 5 : 4));

      let rounds = 0;
      while (pickedPairs.length < targetRows && rounds < 10) {
        rounds++;
        for (let l = 0; l < lessonIds.length && pickedPairs.length < targetRows; l++) {
          const lList = byLesson[lessonIds[l]];
          for (let j = 0; j < lList.length; j++) {
            const cand = lList[j];
            if (pickedPairs.some(function (p) { return p.uid === cand.uid; })) continue;
            const ansNorm = normTxt(cand.options[cand.correct]);
            if (!ansNorm || seenAnswers.has(ansNorm)) continue;
            seenAnswers.add(ansNorm);
            pickedPairs.push(cand);
            break;
          }
        }
      }

      if (pickedPairs.length >= 3) {
        const meta = chapMeta[cid] || {};
        const uid = 'qb-match-' + bid + '-ch-' + (chIdx + 1);
        if (!existingUids.has(uid)) {
          existingUids.add(uid);
          out.push(buildMatchingObject({
            uid: uid,
            bookId: bid,
            isSec: isSec,
            pickedPairs: pickedPairs,
            validPool: validPool,
            seenAnswers: seenAnswers,
            rng: rng,
            chapterId: cid,
            chapterIds: [cid],
            chapterNumber: meta.number || pickedPairs[0].chapterNumber || '',
            chapterTitle: meta.title || pickedPairs[0].chapterTitle || '',
            lessonId: 'mixed',
            lessonNumber: '',
            lessonTitle: 'دروس متنوعة — ' + (meta.title || pickedPairs[0].chapterTitle || '')
          }));
        }
      }
    });

    matchingBankCache[cacheKey] = out;
    return out;
  }

  function getCombinedBank(bookId) {
    const bid = bookId || state.bookId;
    const data = getBookData(bid);
    const raw = (data && Array.isArray(data.flatQuestionBank)) ? data.flatQuestionBank : [];
    const matchingQs = getBookMatchingQuestions(bid, data);
    if (!matchingQs.length) return raw;
    const existing = new Set(raw.map(function (q) { return q && q.uid; }));
    const extra = matchingQs.filter(function (q) { return q && !existing.has(q.uid); });
    return raw.concat(extra);
  }

  function saveBankState() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(QB_STATE_KEY, JSON.stringify({
        bookId: state.bookId,
        chapterId: state.chapterId,
        lessonId: state.lessonId,
        type: state.type,
        difficulty: state.difficulty,
        onlyImages: !!state.onlyImages,
        search: state.search || '',
        includeAnswersOnCopy: !!state.includeAnswersOnCopy,
        page: state.page || 1,
        revealedAnswers: Array.from(state.revealedAnswers)
      }));
    } catch (e) {}
  }

  function restoreBankState() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(QB_STATE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      if (saved.bookId && BOOKS_CONFIG[saved.bookId]) state.bookId = saved.bookId;
      if (typeof saved.chapterId === 'string') state.chapterId = saved.chapterId;
      if (typeof saved.lessonId === 'string') state.lessonId = saved.lessonId;
      if (typeof saved.type === 'string') state.type = saved.type;
      if (typeof saved.difficulty === 'string') state.difficulty = saved.difficulty;
      state.onlyImages = !!saved.onlyImages;
      if (typeof saved.search === 'string') state.search = saved.search;
      state.includeAnswersOnCopy = !!saved.includeAnswersOnCopy;
      state.page = Math.max(1, parseInt(saved.page, 10) || 1);
      if (Array.isArray(saved.revealedAnswers)) {
        state.revealedAnswers = new Set(saved.revealedAnswers);
      }
    } catch (e) {}
  }

  restoreBankState();

  function getUtils() {
    return global.ArabicUtils;
  }

  function isUserApproved() {
    return !!(global.FirebaseAuthManager && typeof global.FirebaseAuthManager.isApproved === 'function' && global.FirebaseAuthManager.isApproved());
  }

  function isSecondaryBook(bid) {
    const id = bid || state.bookId;
    return id === 'g1s' || id === 'g2s' || id === 'g3s' || id === 'eng_g1m' || id === 'chem_g1s';
  }

  function getBookData(bookId) {
    const id = bookId || state.bookId;
    if (id === 'g3s' && global.GRADE3S_BOOK_DATA) return global.GRADE3S_BOOK_DATA;
    if (id === 'g2s' && global.GRADE2S_BOOK_DATA) return global.GRADE2S_BOOK_DATA;
    if (id === 'g1s' && global.GRADE1S_BOOK_DATA) return global.GRADE1S_BOOK_DATA;
    if (id === 'g3m' && global.GRADE3M_BOOK_DATA) return global.GRADE3M_BOOK_DATA;
    if (id === 'g2m' && global.GRADE2M_BOOK_DATA) return global.GRADE2M_BOOK_DATA;
    if (id === 'g1m' && global.GRADE1M_BOOK_DATA) return global.GRADE1M_BOOK_DATA;
    if (id === 'sci_g1m' && global.SCIENCE_GRADE1M_BOOK_DATA) return global.SCIENCE_GRADE1M_BOOK_DATA;
    if (id === 'arb_g1m' && global.ARABIC_GRADE1M_BOOK_DATA) return global.ARABIC_GRADE1M_BOOK_DATA;
    if (id === 'eng_g1m' && global.ENGLISH_GRADE1M_BOOK_DATA) return global.ENGLISH_GRADE1M_BOOK_DATA;
    if (id === 'soc_g1m' && global.SOCIAL_GRADE1M_BOOK_DATA) return global.SOCIAL_GRADE1M_BOOK_DATA;
    if (id === 'chem_g1s' && global.CHEMISTRY_GRADE1S_BOOK_DATA) return global.CHEMISTRY_GRADE1S_BOOK_DATA;
    if (id === 'g6_nafis' && global.GRADE6_NAFIS_DATA) return global.GRADE6_NAFIS_DATA;
    if (id === 'g6' && global.GRADE6_BOOK_DATA) return global.GRADE6_BOOK_DATA;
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
    return { bookMeta: {}, chapters: [], lessons: {}, flatQuestionBank: [] };
  }

  function getFilteredQuestions() {
    const utils = getUtils();
    const bank = getCombinedBank();
    const searchNorm = utils.normalizeSearchText(state.search);
    const approved = isUserApproved();

    const typeCounters = { mcq: 0, tf: 0, matching: 0, essay: 0 };
    const maxPerType = approved ? Infinity : 5;

    return bank.filter(function (q) {
      if (state.chapterId !== 'all') {
        if (q.type === 'matching') {
          const inMulti = Array.isArray(q.chapterIds) && q.chapterIds.indexOf(state.chapterId) !== -1;
          if (q.chapterId !== state.chapterId && !inMulti) return false;
        } else if (q.chapterId !== state.chapterId) {
          return false;
        }
      }
      if (state.lessonId !== 'all' && q.lessonId !== state.lessonId) return false;
      if (state.type !== 'all' && q.type !== state.type) return false;
      if (state.difficulty !== 'all' && q.difficulty !== state.difficulty) return false;
      if (state.onlyImages && !q.image && !q.fig) return false;

      if (searchNorm) {
        const parts = [
          q.q,
          q.lessonTitle,
          q.chapterTitle,
          q.explanation || '',
          q.ans || '',
          q.imageCaption || '',
          Array.isArray(q.options) ? q.options.join(' ') : '',
          Array.isArray(q.rightItems) ? q.rightItems.join(' ') : '',
          Array.isArray(q.leftItems) ? q.leftItems.join(' ') : ''
        ].join(' ');
        if (!utils.normalizeSearchText(parts).includes(searchNorm)) return false;
      }

      if (!approved) {
        const t = q.type || 'mcq';
        if ((typeCounters[t] || 0) >= maxPerType) return false;
        typeCounters[t] = (typeCounters[t] || 0) + 1;
      }

      return true;
    });
  }

  function getSelectedQuestionObjects() {
    const bank = getCombinedBank();
    return bank.filter(function (q) {
      return state.selectedUids.has(q.uid);
    });
  }

  function getQuestionByUid(uid) {
    const bank = getCombinedBank();
    for (let i = 0; i < bank.length; i++) {
      if (bank[i].uid === uid) return bank[i];
    }
    return null;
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
      : { activeSubject: activeSubject, showEmpty: false, bookIds: Object.keys(BOOKS_CONFIG), sub: null };

    if (switchModel.showEmpty && switchModel.sub) {
      const subObj = switchModel.sub;
      const isSciBranch = subObj.parentId === 'science';
      state.container.innerHTML = `
        <div class="qb-wrapper" dir="rtl">
          <div class="qb-hero-banner">
            <div>
              <h2>${subObj.icon} بنك أسئلة مادة ${utils.escapeHtml(subObj.name)}</h2>
              <p>${utils.escapeHtml(subObj.tagline || 'هذا المسار منظّم ومهيأ لاستقبال أسئلة وبنوك المادة فور إضافة محتواها.')}</p>
            </div>
          </div>
          <div class="qb-locked-gate-banner" style="margin:18px 0; background:linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border:2px dashed #94a3b8; border-radius:14px; padding:24px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
            <div>
              <h3 style="margin:0 0 6px 0; font-size:1.08rem; font-weight:800; color:#0f172a;">${subObj.icon} لم يتم إدراج بنك أسئلة لمادة «${utils.escapeHtml(subObj.name)}» بعد</h3>
              <p style="margin:0; font-size:0.9rem; color:#475569;">لاختيار كتب أخرى أو التبديل إلى مادة مفعّلة دون تكدس في العرض، يمكنك استخدام الخيارات التالية:</p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              ${isSciBranch && global.CHEMISTRY_GRADE1S_BOOK_DATA ? `<button type="button" class="nav-btn primary" onclick="window.Platform && window.Platform.selectSubject('chemistry')">🧪 استعراض كيمياء 1</button>` : ''}
              <button type="button" class="nav-btn" onclick="window.Platform && window.Platform.openBuilderFor('${utils.escapeHtml(subObj.id)}', '', 'term1')">➕ إضافة درس لهذه المادة</button>
              <button type="button" class="nav-btn" onclick="window.QuestionBank.toggleShowAllBooks(true)">👁️ عرض الكتب المتاحة الأخرى</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (switchModel.bookIds && switchModel.bookIds.length && !switchModel.bookIds.includes(state.bookId)) {
      state.bookId = switchModel.bookIds[0];
      state.chapterId = 'all';
      state.lessonId = 'all';
      state.page = 1;
      state.selectedUids.clear();
    }

    const data = getBookData();
    const bank = getCombinedBank();
    const chapters = data.chapters || [];

    const totalMcq = bank.filter(function (q) { return q.type === 'mcq'; }).length;
    const totalTf = bank.filter(function (q) { return q.type === 'tf'; }).length;
    const totalMatching = bank.filter(function (q) { return q.type === 'matching'; }).length;
    const totalEssay = bank.filter(function (q) { return q.type === 'essay'; }).length;
    const totalIllustrated = bank.filter(function (q) { return !!(q.image || q.fig); }).length;
    const bookInfo = BOOKS_CONFIG[state.bookId] || BOOKS_CONFIG.g1m;
    const isSec = isSecondaryBook();
    const dNum = function (v) {
      return isSec ? utils.toWesternDigits(v == null ? '' : v) : utils.toEasternDigits(v == null ? '' : v);
    };

    const filtered = getFilteredQuestions();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const approved = isUserApproved();
    const activePage = Math.max(1, Math.min(state.page || 1, totalPages));
    if (approved) state.page = activePage;

    const startIdx = (activePage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    // قائمة الدروس المتاحة حسب الفصل المختار
    let availableLessons = [];
    chapters.forEach(function (ch) {
      if (state.chapterId === 'all' || ch.id === state.chapterId) {
        (ch.lessons || []).forEach(function (ls) {
          availableLessons.push(ls);
        });
      }
    });

    const selectedCount = state.selectedUids.size;
    const selCounts = { mcq: 0, tf: 0, matching: 0, essay: 0 };
    if (selectedCount > 0) {
      getSelectedQuestionObjects().forEach(function (q) {
        const isMatch = q && (q.type === 'matching' || (Array.isArray(q.rightItems) && q.rightItems.length > 0 && Array.isArray(q.leftItems) && q.leftItems.length > 0));
        if (isMatch) selCounts.matching++;
        else if (q && q.type === 'mcq') selCounts.mcq++;
        else if (q && q.type === 'tf') selCounts.tf++;
        else selCounts.essay++;
      });
    }
    const selHintText = 'اختيار من متعدد: ' + dNum(selCounts.mcq) +
      ' • صواب وخطأ: ' + dNum(selCounts.tf) +
      ' • مزاوجة: ' + dNum(selCounts.matching) +
      ' • مقالي: ' + dNum(selCounts.essay);
    const examApi = global.ExamBuilder;

    const html = `
      <div class="qb-wrapper" dir="rtl">
        <!-- ترويسة بنك الأسئلة والإحصائيات -->
        <div class="qb-hero-banner">
          <div>
            <div class="qb-grade-switcher" role="group" aria-label="اختيار المرحلة الدراسية">
              ${(switchModel.bookIds || []).map(function (bid) {
                const cfg = BOOKS_CONFIG[bid];
                if (!cfg) return '';
                const btnPrefix = (bid === 'g6_nafis' || bid === 'sci_g1m' || bid === 'chem_g1s' || bid === 'arb_g1m' || bid === 'eng_g1m' || bid === 'soc_g1m') ? '' : '📘 ';
                return '<button type="button" class="qb-grade-btn ' + (state.bookId === bid ? 'active' : '') +
                  '" onclick="window.QuestionBank.setBook(\'' + bid + '\')">' + btnPrefix + utils.escapeHtml(cfg.label) + '</button>';
              }).join('')}
              <button type="button" class="qb-grade-btn qb-scope-toggle-btn ${state.showAllBooks ? 'active' : ''}" onclick="window.QuestionBank.toggleShowAllBooks()" title="تبديل عرض الكتب حسب المادة المختارة فقط أو جميع المواد">
                ${state.showAllBooks ? '🎯 حسب المادة المختارة' : '👁️ عرض كل المواد'}
              </button>
            </div>
            <h2>${utils.escapeHtml(bookInfo.heading)}</h2>
            <p>${utils.escapeHtml(bookInfo.subtitle)}</p>
          </div>
          <div class="qb-stats-row">
            <div class="qb-stat-pill">
              <span class="qb-stat-num">${dNum(bank.length)}</span>
              <span class="qb-stat-lbl">إجمالي الأسئلة</span>
            </div>
            <div class="qb-stat-pill">
              <span class="qb-stat-num">${dNum(totalMcq)}</span>
              <span class="qb-stat-lbl">اختيار من متعدد</span>
            </div>
            <div class="qb-stat-pill">
              <span class="qb-stat-num">${dNum(totalTf)}</span>
              <span class="qb-stat-lbl">صواب وخطأ</span>
            </div>
            <div class="qb-stat-pill">
              <span class="qb-stat-num">${dNum(totalMatching)}</span>
              <span class="qb-stat-lbl">مزاوجة</span>
            </div>
            <div class="qb-stat-pill">
              <span class="qb-stat-num">${dNum(totalEssay)}</span>
              <span class="qb-stat-lbl">مسائل مقالية</span>
            </div>
            ${totalIllustrated ? `
              <div class="qb-stat-pill">
                <span class="qb-stat-num">${dNum(totalIllustrated)}</span>
                <span class="qb-stat-lbl">أسئلة مصورة</span>
              </div>
            ` : ''}
            <div class="qb-stat-pill accent">
              <span class="qb-stat-num">${dNum(selectedCount)}</span>
              <span class="qb-stat-lbl">محدد للنسخ</span>
            </div>
          </div>
        </div>

        <!-- شريط تمييز حالة العضوية في بنك الأسئلة -->
        ${isUserApproved() ? `
          <div class="qb-tier-banner approved">
            <div class="qb-tier-icon">🌟</div>
            <div class="qb-tier-info">
              <strong>عضوية معتمدة رسمياً (كامل الصلاحيات) ✓</strong>
              <span>وصول كامل وتصفح شامل لبنك الأسئلة مع إمكانية إضافة وتوليد الأسئلة وتصديرها بصيغة Word بلا أي قيود.</span>
            </div>
            <span class="qb-tier-tag approved">وصول غير محدود ∞</span>
          </div>
        ` : `
          <div class="qb-tier-banner preview">
            <div class="qb-tier-icon">🔒</div>
            <div class="qb-tier-info">
              <strong>نسخة المعاينة المجانية (محدد بـ ${dNum(5)} أسئلة كحد أقصى لكل نوع)</strong>
              <span>يمكنك استعراض الأسئلة وإضافة حتى ${dNum(5)} أسئلة فقط من كل نوع لمنشئ الاختبارات. لفتح البنك بالكامل، يُرجى طلب الاعتماد.</span>
            </div>
            <button type="button" class="qb-tier-btn" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()">
              طلب الاعتماد الكامل ↗
            </button>
          </div>
        `}

        <!-- شريط التصفية والبحث -->
        <div class="qb-filter-card">
          <div class="qb-filter-grid">
            <div class="qb-filter-field">
              <label for="qb-filter-chapter">الفصل (الوحدة):</label>
              <select id="qb-filter-chapter" onchange="window.QuestionBank.setFilter('chapterId', this.value)">
                <option value="all" ${state.chapterId === 'all' ? 'selected' : ''}>جميع الفصول (${dNum(chapters.length)} فصول)</option>
                ${chapters.map(function (ch) {
                  return '<option value="' + utils.escapeHtml(ch.id) + '"' + (state.chapterId === ch.id ? ' selected' : '') + '>' +
                    utils.escapeHtml(dNum(ch.number + ': ' + ch.title)) + '</option>';
                }).join('')}
              </select>
            </div>

            <div class="qb-filter-field">
              <label for="qb-filter-lesson">الدرس:</label>
              <select id="qb-filter-lesson" onchange="window.QuestionBank.setFilter('lessonId', this.value)">
                <option value="all" ${state.lessonId === 'all' ? 'selected' : ''}>جميع الدروس (${dNum(availableLessons.length)})</option>
                ${availableLessons.map(function (ls) {
                  return '<option value="' + utils.escapeHtml(ls.id) + '"' + (state.lessonId === ls.id ? ' selected' : '') + '>' +
                    utils.escapeHtml(dNum(ls.number + ' ' + ls.title)) + '</option>';
                }).join('')}
              </select>
            </div>

            <div class="qb-filter-field">
              <label for="qb-filter-type">نوع السؤال:</label>
              <select id="qb-filter-type" onchange="window.QuestionBank.setFilter('type', this.value)">
                <option value="all" ${state.type === 'all' ? 'selected' : ''}>جميع الأنواع</option>
                <option value="mcq" ${state.type === 'mcq' ? 'selected' : ''}>اختيار من متعدد</option>
                <option value="tf" ${state.type === 'tf' ? 'selected' : ''}>صواب وخطأ</option>
                <option value="matching" ${state.type === 'matching' ? 'selected' : ''}>مزاوجة (فصول متنوعة)</option>
                <option value="essay" ${state.type === 'essay' ? 'selected' : ''}>مسألة مقالية</option>
              </select>
            </div>

            <div class="qb-filter-field">
              <label for="qb-filter-diff">مستوى الصعوبة:</label>
              <select id="qb-filter-diff" onchange="window.QuestionBank.setFilter('difficulty', this.value)">
                <option value="all" ${state.difficulty === 'all' ? 'selected' : ''}>جميع المستويات</option>
                <option value="سهل" ${state.difficulty === 'سهل' ? 'selected' : ''}>سهل</option>
                <option value="متوسط" ${state.difficulty === 'متوسط' ? 'selected' : ''}>متوسط</option>
                <option value="تحدٍّ" ${state.difficulty === 'تحدٍّ' ? 'selected' : ''}>تحدٍّ</option>
              </select>
            </div>

            <div class="qb-filter-field qb-search-field">
              <label for="qb-filter-search">بحث في نص السؤال أو الإجابة:</label>
              <input id="qb-filter-search" type="text" value="${utils.escapeHtml(state.search)}"
                placeholder="${isSec ? 'اكتب كلمة مفتاحية أو عدداً (مثال: البرهان، ميل، 25)...' : 'اكتب كلمة مفتاحية أو عدداً (مثال: القاسم، كسر، ٢٥)...'}"
                oninput="window.QuestionBank.setSearch(this.value)">
            </div>
          </div>

          <div class="qb-filter-footer">
            <span class="qb-result-count">
              ${isUserApproved() ? `
                عرض <strong>${dNum(filtered.length)}</strong> سؤال من أصل <strong>${dNum(bank.length)}</strong>
                • صفحة <strong>${dNum(state.page)}</strong> من <strong>${dNum(totalPages)}</strong>
              ` : `
                🔒 وضع المعاينة: تم حصر العرض في <strong>${dNum(filtered.length)}</strong> أسئلة (${dNum(5)} أسئلة للنوع كحد أقصى) • باقي بنك الأسئلة (${dNum(bank.length)} سؤالاً) مخصص للأعضاء المعتمدين
              `}
            </span>
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
              ${totalIllustrated ? `
                <label class="qb-checkbox-toggle">
                  <input type="checkbox" ${state.onlyImages ? 'checked' : ''}
                    onchange="window.QuestionBank.toggleOnlyImages(this.checked)">
                  <span>📷 الأسئلة المصورة فقط (${dNum(totalIllustrated)})</span>
                </label>
              ` : ''}
              ${totalMatching ? '<button class="nav-btn" type="button" onclick="window.QuestionBank.shuffleMatchingBank()" title="إعادة تشكيل أسئلة المزاوجة من فقرات متنوعة عبر جميع الفصول">🔄 تنويع أسئلة المزاوجة</button>' : ''}
              <button class="nav-btn" type="button" onclick="window.QuestionBank.resetFilters()">🔄 إعادة ضبط التصفية</button>
            </div>
          </div>
        </div>

        <!-- شريط الإجراءات الجماعية والنسخ إلى Word -->
        <div class="qb-bulk-bar">
          <div class="qb-bulk-left">
            <button class="nav-btn" type="button" onclick="window.QuestionBank.selectAllOnPage()">☑️ تحديد الكل في هذه الصفحة</button>
            <button class="nav-btn" type="button" onclick="window.QuestionBank.clearSelection()">✖️ إلغاء التحديد (${dNum(selectedCount)})</button>
            <label class="qb-checkbox-toggle">
              <input type="checkbox" ${state.includeAnswersOnCopy ? 'checked' : ''}
                onchange="window.QuestionBank.toggleIncludeAnswers(this.checked)">
              <span>تضمين الإجابة النموذجية عند النسخ لـ Word</span>
            </label>
          </div>
          <div class="qb-bulk-right">
            <button class="nav-btn primary" type="button" onclick="window.QuestionBank.copySelectedToWord()">
              📋 نسخ الأسئلة المحددة لـ Word (${dNum(selectedCount)})
            </button>
            <button class="nav-btn success-btn" type="button" onclick="window.QuestionBank.addSelectedToExam()">
              ➕ إضافة المحددة لمنشئ الاختبارات
            </button>
            <button class="nav-btn" style="border-color:#059669;color:#047857;" type="button" title="${selectedCount ? ('المحدد حسب النوع — ' + utils.escapeHtml(selHintText)) : 'حدد أسئلة أولاً ثم اضغط لتكوين اختبار منها'}" onclick="window.QuestionBank.buildExamFromSelected()">
              🎯 تكوين اختبار من المحدد (${dNum(selectedCount)})
            </button>
          </div>
          ${selectedCount > 0 ? `<div class="qb-sel-type-hint">💡 تلميح المحدد (${dNum(selectedCount)}): <strong>اختيار من متعدد: ${dNum(selCounts.mcq)}</strong> • <strong>صواب وخطأ: ${dNum(selCounts.tf)}</strong> • <strong>مزاوجة: ${dNum(selCounts.matching)}</strong> • <strong>مقالي: ${dNum(selCounts.essay)}</strong></div>` : ''}
        </div>

        <!-- قائمة الأسئلة -->
        <div class="qb-questions-list">
          ${(() => {
            if (!pageItems.length) {
              return `
                <div class="objectives-card" style="text-align:center; padding:40px;">
                  <h3>لا توجد أسئلة مطابقة لمعايير التصفية الحالية</h3>
                  <p style="color:var(--text-muted); margin:8px 0 16px 0;">جرّب مسح نص البحث أو اختيار «جميع الفصول والدروس».</p>
                  <button class="nav-btn primary" type="button" onclick="window.QuestionBank.resetFilters()">عرض جميع الأسئلة</button>
                </div>
              `;
            }
            const approved = isUserApproved();
            const visitorTypeCounts = { mcq: 0, tf: 0, matching: 0, essay: 0 };

            const isSec = isSecondaryBook();
            const choiceLetters = (isSec && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : utils.CHOICE_LETTERS;
            const matchLetters = isSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;

            return pageItems.map(function (q, i) {
              let displayNum;
              if (approved) {
                displayNum = isSec ? String(startIdx + i + 1) : utils.toEasternDigits(startIdx + i + 1);
              } else {
                const t = q.type || 'mcq';
                visitorTypeCounts[t] = (visitorTypeCounts[t] || 0) + 1;
                displayNum = isSec ? String(visitorTypeCounts[t]) : utils.toEasternDigits(visitorTypeCounts[t]);
              }
              const isSelected = state.selectedUids.has(q.uid);
              const isRevealed = state.revealedAnswers.has(q.uid);
              const inExam = examApi && examApi.hasQuestion(q.uid);
              const typeBadgeClass = q.type === 'mcq' ? 'type-mcq' : (q.type === 'tf' ? 'type-tf' : (q.type === 'matching' ? 'type-matching' : 'type-essay'));
              const diffBadgeClass = q.difficulty === 'سهل' ? 'diff-easy' : (q.difficulty === 'متوسط' ? 'diff-med' : 'diff-hard');

              let bodyHtml = '';
              let answerDetailHtml = '';

              if (q.type === 'mcq') {
                bodyHtml = '<div class="qb-mcq-options">' + q.options.map(function (opt, oIdx) {
                  const letter = choiceLetters[oIdx] || (isSec ? 'A' : 'أ');
                  const isCorrectOpt = isRevealed && oIdx === q.correct;
                  return (
                    '<div class="qb-mcq-opt ' + (isCorrectOpt ? 'is-correct' : '') + '">' +
                    '<span class="opt-letter">' + letter + '</span>' +
                    '<span>' + utils.renderMathHtml(opt, isSec) + '</span>' +
                    '</div>'
                  );
                }).join('') + '</div>';

                const corrLetter = choiceLetters[q.correct] || (isSec ? 'A' : 'أ');
                answerDetailHtml =
                  '<strong>الإجابة الصحيحة:</strong> ' + corrLetter + ') ' +
                  utils.renderMathHtml(q.options[q.correct] || '', isSec) +
                  (q.explanation ? '<br><strong>التفسير:</strong> ' + utils.renderMathHtml(q.explanation, isSec) : '');
              } else if (q.type === 'tf') {
                bodyHtml =
                  '<div class="qb-tf-preview">' +
                  '<span class="qb-tf-chip ' + (isRevealed && q.is_true ? 'is-correct' : '') + '">( &nbsp; ) صواب</span>' +
                  '<span class="qb-tf-chip ' + (isRevealed && !q.is_true ? 'is-correct' : '') + '">( &nbsp; ) خطأ</span>' +
                  '</div>';

                answerDetailHtml =
                  '<strong>الإجابة الصحيحة:</strong> ' + (q.is_true ? 'صواب (✓)' : 'خطأ (✗)') +
                  (q.explanation ? '<br><strong>التفسير:</strong> ' + utils.renderMathHtml(q.explanation, isSec) : '');
              } else if (q.type === 'matching') {
                const rItems = Array.isArray(q.rightItems) ? q.rightItems : [];
                const lItems = Array.isArray(q.leftItems) ? q.leftItems : [];
                const mArr = Array.isArray(q.matches) ? q.matches : [];
                const colAHdr = isSec ? '( A )' : '( أ )';
                const colBHdr = isSec ? '( B )' : '( ب )';
                const maxRows = Math.max(rItems.length, lItems.length);
                let rowsHtml = '';
                for (let r = 0; r < maxRows; r++) {
                  const hasR = r < rItems.length;
                  const hasL = r < lItems.length;
                  const ansIdx = mArr[r];
                  const ansLetter = (hasR && typeof ansIdx === 'number' && ansIdx >= 0 && ansIdx < matchLetters.length) ? matchLetters[ansIdx] : '';
                  const bLetter = hasL ? (matchLetters[r] || '') : '';
                  rowsHtml += '<tr>' +
                    '<td class="qb-match-num">' + (hasR ? dNum(r + 1) : '') + '</td>' +
                    '<td class="qb-match-col">' + (hasR ? utils.renderMathHtml(rItems[r], isSec) : '') + '</td>' +
                    '<td class="qb-match-ans' + (isRevealed && ansLetter ? ' revealed' : '') + '">' + (isRevealed && ansLetter ? utils.escapeHtml(ansLetter) : '&nbsp;') + '</td>' +
                    '<td class="qb-match-let">' + utils.escapeHtml(bLetter) + '</td>' +
                    '<td class="qb-match-col">' + (hasL ? utils.renderMathHtml(lItems[r], isSec) : '') + '</td>' +
                    '</tr>';
                }
                bodyHtml =
                  '<div class="qb-match-table-wrap">' +
                  '<table class="qb-match-table" dir="rtl">' +
                  '<thead><tr><th colspan="2">' + colAHdr + '</th><th>الإجابة</th><th colspan="2">' + colBHdr + '</th></tr></thead>' +
                  '<tbody>' + rowsHtml + '</tbody>' +
                  '</table></div>';
                const summary = rItems.map(function (_, r) {
                  const ansIdx = mArr[r];
                  const lLet = (typeof ansIdx === 'number' && ansIdx >= 0 && ansIdx < matchLetters.length) ? matchLetters[ansIdx] : '—';
                  return '(' + dNum(r + 1) + ' ← ' + lLet + ')';
                }).join(' | ');
                answerDetailHtml = '<strong>مفتاح المزاوجة:</strong> ' + utils.escapeHtml(summary);
              } else {
                bodyHtml = '<div class="qb-essay-hint">✍️ مسألة تطبيقية مفتوحة (' + dNum(q.lines || 3) + ' أسطر للإجابة)</div>';
                answerDetailHtml = '<strong>الحل النموذجي:</strong> ' + utils.renderMathHtml(q.ans || '', isSec);
              }

              const chLessonPill = isSec
                ? (utils.escapeHtml(dNum(q.chapterNumber || '')) + ' • ' + utils.escapeHtml(dNum((q.lessonNumber || '') + ' ' + (q.lessonTitle || ''))))
                : (utils.escapeHtml(utils.toEasternDigits(q.chapterNumber || '')) + ' • ' + utils.escapeHtml(utils.toEasternDigits((q.lessonNumber || '') + ' ' + (q.lessonTitle || ''))));

              const capText = q.imageCaption ? dNum(q.imageCaption) : '';
              const qImg = q.image || q.fig || '';

              return `
                <div class="qb-question-card ${isSelected ? 'selected' : ''}">
                  <div class="qb-q-top">
                    <label class="qb-q-select-label">
                      <input type="checkbox" ${isSelected ? 'checked' : ''}
                        onchange="window.QuestionBank.toggleSelect('${utils.escapeHtml(q.uid)}', this.checked)">
                      <span class="q-badge">س ${displayNum}</span>
                    </label>
                    <div class="qb-q-badges">
                      <span class="qb-pill chapter-pill">${chLessonPill}</span>
                      <span class="qb-pill ${typeBadgeClass}">${utils.escapeHtml(q.typeLabel)}</span>
                      ${qImg ? '<span class="qb-pill" style="background:#e0f2fe;color:#0369a1;">🖼️ مصور</span>' : ''}
                      <span class="qb-pill ${diffBadgeClass}">${utils.escapeHtml(q.difficulty)}</span>
                      <span class="qb-pill marks-pill">${utils.escapeHtml(utils.formatMark(q.marks, isSec))}</span>
                    </div>
                  </div>

                  <div class="qb-q-text">${utils.renderMathHtml(q.q, isSec)}</div>
                  ${qImg ? (
                    '<div class="q-figure-box">' +
                    '<img class="q-figure-img" src="' + utils.escapeHtml(qImg) + '" alt="' + utils.escapeHtml(capText || 'شكل السؤال') + '" loading="lazy" title="اضغط للتكبير" data-caption="' + utils.escapeHtml(capText) + '" onclick="if(window.Platform&&window.Platform.openImageLightbox){window.Platform.openImageLightbox(this.getAttribute(\'src\'),this.getAttribute(\'data-caption\'));}" />' +
                    (capText ? '<div class="q-figure-caption">' + utils.escapeHtml(capText) + '</div>' : '') +
                    '</div>'
                  ) : ''}
                  ${bodyHtml}

                  ${isRevealed ? '<div class="qb-answer-box">' + answerDetailHtml + '</div>' : ''}

                  <div class="qb-q-actions">
                    <button type="button" class="qb-act-btn" onclick="window.QuestionBank.toggleRevealAnswer('${utils.escapeHtml(q.uid)}')">
                      ${isRevealed ? '🙈 إخفاء الإجابة' : '💡 إظهار الإجابة النموذجية'}
                    </button>
                    <div class="qb-q-actions-left">
                      <button type="button" class="qb-act-btn copy-word-btn" onclick="window.QuestionBank.copySingleToWord('${utils.escapeHtml(q.uid)}')">
                        📋 نسخ السؤال لـ Word
                      </button>
                      <button type="button" class="qb-act-btn add-exam-btn ${inExam ? 'added' : ''}" onclick="window.QuestionBank.toggleExamQuestion('${utils.escapeHtml(q.uid)}')">
                        ${inExam ? '✓ مضاف للاختبار (إزالة)' : '➕ أضف للاختبار'}
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('');
          })()}
        </div>

        ${!isUserApproved() ? `
          <div class="qb-locked-gate-banner" style="margin:20px 0; background:linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%); border:2px dashed #f59e0b; border-radius:12px; padding:20px 24px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:14px;">
              <span style="font-size:2rem;">🔒</span>
              <div>
                <h4 style="margin:0 0 4px 0; font-size:1.05rem; font-weight:800; color:#92400e;">تم إيقاف العرض عند الحد المسموح به للمعاينة (${dNum(5)} أسئلة لكل نوع)</h4>
                <p style="margin:0; font-size:0.88rem; color:#78350f;">
                  لبقية أسئلة بنك الأسئلة الشامل (أكثر من ${dNum(450)} سؤالاً لكل صف دراسي) وميزات النسخ الكامل لـ Word والتوليد الشامل للاختبارات، سجّل دخولك واطلب اعتماد حسابك.
                </p>
              </div>
            </div>
            <button type="button" class="nav-btn primary" onclick="window.FirebaseAuthManager && window.FirebaseAuthManager.openAuthModal()" style="font-weight:700;">
              🔑 تسجيل الدخول وطلب الاعتماد ↗
            </button>
          </div>
        ` : ''}

        <!-- الترقيم والتنقل بين الصفحات -->
        ${renderPagination(totalPages, activePage)}
      </div>
    `;

    state.container.innerHTML = html;

    // استعادة تركيز خانة البحث إذا كان المستخدم يكتب فيها
    const searchEl = document.getElementById('qb-filter-search');
    if (searchEl && state._keepSearchFocus) {
      searchEl.focus();
      const len = searchEl.value.length;
      searchEl.setSelectionRange(len, len);
      state._keepSearchFocus = false;
    }
  }

  function renderPagination(totalPages, curPage) {
    if (totalPages <= 1) return '';
    const pageNow = curPage || state.page || 1;
    const utils = getUtils();
    const isSec = isSecondaryBook();
    let pagesHtml = '';
    const maxButtons = 7;
    let startP = Math.max(1, pageNow - 3);
    let endP = Math.min(totalPages, startP + maxButtons - 1);
    if (endP - startP + 1 < maxButtons) {
      startP = Math.max(1, endP - maxButtons + 1);
    }

    for (let p = startP; p <= endP; p++) {
      pagesHtml += '<button type="button" class="qb-page-btn ' + (p === pageNow ? 'active' : '') +
        '" onclick="window.QuestionBank.goToPage(' + p + ')">' + (isSec ? String(p) : utils.toEasternDigits(p)) + '</button>';
    }

    return `
      <div class="qb-pagination">
        <button type="button" class="qb-page-btn" ${pageNow <= 1 ? 'disabled' : ''}
          onclick="window.QuestionBank.goToPage(${pageNow - 1})">◀ السابق</button>
        ${pagesHtml}
        <button type="button" class="qb-page-btn" ${pageNow >= totalPages ? 'disabled' : ''}
          onclick="window.QuestionBank.goToPage(${pageNow + 1})">التالي ▶</button>
      </div>
    `;
  }

  function setBook(bookId, opts) {
    if (!BOOKS_CONFIG[bookId]) return;
    if (opts && opts.fromSubjectSwitch) state.showAllBooks = false;
    if (state.bookId === bookId) return;
    state.bookId = bookId;
    state.chapterId = 'all';
    state.lessonId = 'all';
    state.onlyImages = false;
    state.page = 1;
    state.selectedUids.clear();
    saveBankState();
    if (global.ExamBuilder && typeof global.ExamBuilder.updateBadge === 'function') {
      global.ExamBuilder.updateBadge();
    }
    render();
  }

  function toggleShowAllBooks(forceVal) {
    state.showAllBooks = typeof forceVal === 'boolean' ? forceVal : !state.showAllBooks;
    state.page = 1;
    render();
  }

  function toggleOnlyImages(checked) {
    state.onlyImages = !!checked;
    state.page = 1;
    saveBankState();
    render();
  }

  function setFilter(key, val) {
    state[key] = val;
    if (key === 'chapterId') {
      state.lessonId = 'all';
    }
    state.page = 1;
    saveBankState();
    render();
  }

  function setSearch(val) {
    state.search = val;
    state.page = 1;
    state._keepSearchFocus = true;
    saveBankState();
    render();
  }

  function resetFilters() {
    state.chapterId = 'all';
    state.lessonId = 'all';
    state.type = 'all';
    state.difficulty = 'all';
    state.onlyImages = false;
    state.search = '';
    state.page = 1;
    saveBankState();
    render();
  }

  function goToPage(p) {
    state.page = p;
    saveBankState();
    render();
    if (state.container) state.container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toggleSelect(uid, checked) {
    if (checked) state.selectedUids.add(uid);
    else state.selectedUids.delete(uid);
    render();
  }

  function selectAllOnPage() {
    const filtered = getFilteredQuestions();
    const startIdx = (state.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
    pageItems.forEach(function (q) {
      state.selectedUids.add(q.uid);
    });
    render();
  }

  function clearSelection() {
    state.selectedUids.clear();
    render();
  }

  function toggleIncludeAnswers(checked) {
    state.includeAnswersOnCopy = !!checked;
    saveBankState();
  }

  function toggleRevealAnswer(uid) {
    if (state.revealedAnswers.has(uid)) state.revealedAnswers.delete(uid);
    else state.revealedAnswers.add(uid);
    saveBankState();
    render();
  }

  function copySingleToWord(uid) {
    const q = getQuestionByUid(uid);
    if (!q) return;
    getUtils().copyQuestionsToWord([q], {
      includeAnswers: state.includeAnswersOnCopy,
      numbered: false,
      isSecondary: isSecondaryBook()
    });
  }

  function copySelectedToWord() {
    const selected = getSelectedQuestionObjects();
    const isSec = isSecondaryBook();
    if (!selected.length) {
      getUtils().showToast('يرجى تحديد سؤال واحد على الأقل للنسخ إلى Word.', 'warning', isSec);
      return;
    }
    const approved = isUserApproved();
    if (!approved) {
      const counts = { mcq: 0, tf: 0, matching: 0, essay: 0 };
      const safeList = [];
      let hadExcess = false;
      selected.forEach(function (q) {
        const t = q.type || 'mcq';
        if ((counts[t] || 0) < 5) {
          counts[t] = (counts[t] || 0) + 1;
          safeList.push(q);
        } else {
          hadExcess = true;
        }
      });
      if (hadExcess) {
        getUtils().showToast('🔒 تم تقييد النسخ إلى ' + (isSec ? '5' : '٥') + ' أسئلة كحد أقصى لكل نوع لغير الأعضاء المعتمدين.', 'warning', isSec);
      }
      getUtils().copyQuestionsToWord(safeList, {
        includeAnswers: state.includeAnswersOnCopy,
        numbered: true,
        isSecondary: isSec
      });
      return;
    }
    getUtils().copyQuestionsToWord(selected, {
      includeAnswers: state.includeAnswersOnCopy,
      numbered: true,
      isSecondary: isSec
    });
  }

  function toggleExamQuestion(uid) {
    const q = getQuestionByUid(uid);
    if (!q || !global.ExamBuilder) return;
    if (global.ExamBuilder.hasQuestion(uid)) {
      global.ExamBuilder.removeQuestion(uid);
      getUtils().showToast('تمت إزالة السؤال من منشئ الاختبارات.', 'info', isSecondaryBook());
    } else {
      global.ExamBuilder.addQuestion(q);
    }
    render();
  }

  function addSelectedToExam() {
    const selected = getSelectedQuestionObjects();
    if (!selected.length) {
      getUtils().showToast('يرجى تحديد سؤال واحد على الأقل لإضافته للاختبار.', 'warning', isSecondaryBook());
      return;
    }
    if (global.ExamBuilder) {
      global.ExamBuilder.addQuestions(selected);
      render();
    }
  }

  function buildExamFromSelected() {
    const selected = getSelectedQuestionObjects();
    if (!selected.length) {
      getUtils().showToast('يرجى تحديد الأسئلة أولاً لتكوين اختبار منها.', 'warning', isSecondaryBook());
      return;
    }
    if (global.ExamBuilder) {
      if (typeof global.ExamBuilder.setBook === 'function' && global.ExamBuilder.getCurrentBookId && global.ExamBuilder.getCurrentBookId() !== state.bookId) {
        global.ExamBuilder.setBook(state.bookId);
      }
      if (global.Platform && typeof global.Platform.switchView === 'function') {
        global.Platform.switchView('exam-builder');
      }
      if (typeof global.ExamBuilder.openSubsetBuilder === 'function') {
        global.ExamBuilder.openSubsetBuilder(selected);
      }
    }
  }

  function shuffleMatchingBank() {
    state.matchingSeed = (state.matchingSeed || 0) + 1;
    const validSet = new Set(getCombinedBank().map(function (q) { return q && q.uid; }));
    Array.from(state.selectedUids).forEach(function (uid) {
      if (!validSet.has(uid)) state.selectedUids.delete(uid);
    });
    render();
    const utils = getUtils();
    if (utils && utils.showToast) {
      utils.showToast('🔄 تم تنويع أسئلة المزاوجة من فقرات مختلفة عبر جميع الفصول!', 'info', isSecondaryBook());
    }
  }

  global.QuestionBank = {
    render: render,
    setBook: setBook,
    toggleShowAllBooks: toggleShowAllBooks,
    getBookData: getBookData,
    getCombinedBank: getCombinedBank,
    shuffleMatchingBank: shuffleMatchingBank,
    getCurrentBookId: function () { return state.bookId; },
    getState: function () {
      return {
        bookId: state.bookId,
        chapterId: state.chapterId,
        lessonId: state.lessonId,
        type: state.type,
        difficulty: state.difficulty,
        onlyImages: !!state.onlyImages,
        search: state.search || '',
        page: state.page || 1
      };
    },
    isUserApproved: isUserApproved,
    toggleOnlyImages: toggleOnlyImages,
    setFilter: setFilter,
    setSearch: setSearch,
    resetFilters: resetFilters,
    goToPage: goToPage,
    toggleSelect: toggleSelect,
    selectAllOnPage: selectAllOnPage,
    clearSelection: clearSelection,
    toggleIncludeAnswers: toggleIncludeAnswers,
    toggleRevealAnswer: toggleRevealAnswer,
    copySingleToWord: copySingleToWord,
    copySelectedToWord: copySelectedToWord,
    toggleExamQuestion: toggleExamQuestion,
    addSelectedToExam: addSelectedToExam,
    buildExamFromSelected: buildExamFromSelected
  };
})(typeof window !== 'undefined' ? window : globalThis);
