/**
 * ==========================================================================
 * محرك التصدير المزدوج للاختبارات (Word .docx + PDF + معاينة A4 حية)
 * منصة الرائد التعليمية الذكية للرياضيات | الصف السادس الابتدائي
 * يدعم العمل مع السيرفر المحلي (/api/export/*) والعمل المباشر دون خادم (file:///)
 * ==========================================================================
 */

(function (global) {
  'use strict';

  function getUtils() {
    return global.ArabicUtils;
  }

  function escXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function isMatchingQuestion(q) {
    return !!(q && (q.type === 'matching' || (Array.isArray(q.rightItems) && Array.isArray(q.leftItems))));
  }

  function resolveExamFontCfg(options) {
    const o = options || {};
    const validFonts = [
      'auto', 'Cambria Math', 'Times New Roman', 'KaTeX_Main',
      'Traditional Arabic', 'Simplified Arabic', 'Sakkal Majalla', 'Cairo', 'Amiri',
      'Arial', 'Calibri', 'Tahoma', 'Segoe UI', 'Segoe UI Symbol'
    ];
    const mathFont = validFonts.indexOf(o.mathFont) !== -1 ? o.mathFont : 'auto';
    const latinOnlyFonts = ['auto', 'Cambria Math', 'Times New Roman', 'KaTeX_Main', 'Segoe UI Symbol'];
    const docArabicFont = (mathFont !== 'auto' && latinOnlyFonts.indexOf(mathFont) === -1)
      ? mathFont
      : 'Traditional Arabic';
    const docLatinFont = mathFont === 'auto'
      ? 'Times New Roman'
      : (mathFont === 'KaTeX_Main' ? 'Cambria Math' : mathFont);
    const rawSz = Number(o.mathFontSize);
    // الافتراضي المعتمد: 15 غامق أسود (قابل للتحرير)
    const mathFontSize = (Number.isFinite(rawSz) && rawSz >= 9 && rawSz <= 20) ? rawSz : 15;
    const mathFontStyle = (['normal', 'bold', 'italic', 'bold-italic'].indexOf(o.mathFontStyle) !== -1)
      ? o.mathFontStyle
      : 'bold';
    const mathFontScope = (o.mathFontScope === 'math' || o.mathFontScope === 'all') ? o.mathFontScope : 'all';
    const mathFontColor = /^#[0-9a-fA-F]{6}$/.test(String(o.mathFontColor || '')) ? String(o.mathFontColor).toLowerCase() : '#000000';
    const gapKey = (['compact', 'normal', 'wide', 'extra'].indexOf(o.questionGap) !== -1) ? o.questionGap : 'normal';
    const gapMap = {
      compact: { px: 4, tw: 60 },
      normal: { px: 12, tw: 170 },
      wide: { px: 20, tw: 280 },
      extra: { px: 38, tw: 520 }
    };
    const rawTarget = o.targetPages;
    let targetPages = 'auto';
    if (rawTarget !== undefined && rawTarget !== null && String(rawTarget) !== 'auto' && String(rawTarget).trim() !== '') {
      const parsedTp = parseInt(String(rawTarget), 10);
      if (!isNaN(parsedTp) && parsedTp >= 2 && parsedTp <= 12) {
        targetPages = parsedTp;
      }
    }
    const marginKey = (['narrow', 'normal', 'medium', 'wide'].indexOf(o.pageMargin) !== -1) ? o.pageMargin : 'normal';
    const marginMap = {
      narrow: { mm: 5, padMm: 3, previewMm: 8, docxTw: 454 },
      normal: { mm: 8, padMm: 5, previewMm: 13, docxTw: 680 },
      medium: { mm: 12, padMm: 8, previewMm: 18, docxTw: 964 },
      wide:   { mm: 16, padMm: 11, previewMm: 24, docxTw: 1247 }
    };
    const isBold = mathFontStyle === 'bold' || mathFontStyle === 'bold-italic';
    const isItalic = mathFontStyle === 'italic' || mathFontStyle === 'bold-italic';
    return {
      mathFont: mathFont,
      mathFontSize: mathFontSize,
      mathFontStyle: mathFontStyle,
      mathFontScope: mathFontScope,
      mathFontColor: mathFontColor,
      colorHex: mathFontColor.replace('#', '').toUpperCase(),
      questionGap: gapKey,
      gapPx: gapMap[gapKey].px,
      gapTw: gapMap[gapKey].tw,
      targetPages: targetPages,
      pageMargin: marginKey,
      marginMm: marginMap[marginKey].mm,
      padMm: marginMap[marginKey].padMm,
      previewPadMm: marginMap[marginKey].previewMm,
      docxMarTw: marginMap[marginKey].docxTw,
      docxVertMarTw: marginMap[marginKey].docxTw,
      docxTopMarTw: marginMap[marginKey].docxTw,
      docxBotMarTw: marginMap[marginKey].docxTw,
      docxFooterTw: 300,
      docxBorderSpace: 18,
      docxLineTw: 0,
      isBold: isBold,
      isItalic: isItalic,
      sizeDelta: mathFontSize - 12,
      baseSizeDelta: mathFontSize - 12,
      bodyFontPx: 11.5,
      docArabicFont: docArabicFont,
      docLatinFont: docLatinFont,
      scale: 1,
      fontScale: 1,
      figScale: 1,
      hdrScale: 1,
      padPx: 5,
      padTw: 48,
      lineHeight: 1.58,
      essayDotH: 22,
      solBeforeTw: 20,
      solAfterTw: 25,
      strictScaled: false
    };
  }

  function buildScaledLayoutCfg(baseCfg, scale) {
    const c = Object.assign({}, baseCfg);
    if (!Number.isFinite(scale) || Math.abs(scale - 1.0) < 0.008) {
      return c;
    }
    c.strictScaled = true;
    c.scale = scale;
    c.baseSizeDelta = baseCfg.sizeDelta || 0;
    const baseGapRef = Math.min(baseCfg.gapPx || 12, 14);
    const baseGapTwRef = Math.min(baseCfg.gapTw || 170, 200);
    if (scale < 1.0) {
      const tDown = Math.max(0, Math.min(1, (1.0 - scale) / 0.75));
      const fScale = Math.max(0.45, Math.pow(scale, 0.56));
      c.fontScale = fScale;
      c.bodyFontPx = Math.round((13.2 - 3.4 * tDown) * 10) / 10;
      c.mathFontSize = Math.max(7.2, Math.min(24, Math.round(baseCfg.mathFontSize * Math.pow(scale, 0.54) * 10) / 10));
      c.sizeDelta = c.mathFontSize - 12;
      c.figScale = Math.round((1.0 - 0.12 * tDown) * 100) / 100;
      c.hdrScale = Math.round((1.0 - 0.44 * tDown) * 100) / 100;
      c.padPx = Math.round((6.0 - 2.6 * tDown) * 10) / 10;
      c.padTw = Math.round(56 - 28 * tDown);
      c.lineHeight = Math.round((1.58 - 0.22 * tDown) * 100) / 100;
      c.docxLineTw = Math.round(305 - 60 * tDown);
      c.gapPx = Math.round((baseGapRef - (baseGapRef - 3.6) * tDown) * 10) / 10;
      c.gapTw = Math.round(baseGapTwRef - (baseGapTwRef - 40) * tDown);
      c.essayDotH = Math.round((22 - 10 * tDown) * 10) / 10;
      c.solBeforeTw = Math.round(20 - 13 * tDown);
      c.solAfterTw = Math.round(25 - 16 * tDown);
      if (scale < 0.94) {
        c.marginMm = Math.min(baseCfg.marginMm, 5);
        c.padMm = 2.5;
        c.previewPadMm = 6;
        c.docxMarTw = Math.min(baseCfg.docxMarTw, 420);
        c.docxTopMarTw = 360;
        c.docxBotMarTw = 450;
        c.docxVertMarTw = 405;
        c.docxFooterTw = 170;
        c.docxBorderSpace = 10;
      }
    } else {
      const upFont = Math.min(2.25, Math.pow(scale, 0.86));
      c.fontScale = upFont;
      c.bodyFontPx = Math.min(24.0, Math.round(13.2 * Math.pow(scale, 0.84) * 10) / 10);
      c.mathFontSize = Math.min(24.0, Math.round(baseCfg.mathFontSize * Math.pow(scale, 0.80) * 10) / 10);
      c.sizeDelta = c.mathFontSize - 12;
      c.figScale = Math.min(1.42, Math.round(Math.pow(scale, 0.55) * 100) / 100);
      c.hdrScale = 1.0;
      c.padPx = Math.min(12.0, Math.round(6.0 * Math.pow(scale, 0.55) * 10) / 10);
      c.padTw = Math.min(115, Math.round(52 * Math.pow(scale, 0.55)));
      c.lineHeight = Math.min(1.96, Math.round(1.58 * Math.pow(scale, 0.25) * 100) / 100);
      c.docxLineTw = Math.min(365, Math.round(305 * Math.pow(scale, 0.22)));
      c.gapPx = Math.min(34.0, Math.max(baseCfg.gapPx, Math.round(Math.max(8, baseCfg.gapPx) * Math.pow(scale, 0.90) * 10) / 10));
      c.gapTw = Math.min(460, Math.max(baseCfg.gapTw, Math.round(Math.max(100, baseCfg.gapTw) * Math.pow(scale, 0.95))));
      c.essayDotH = Math.min(38.0, Math.round(22 * Math.pow(scale, 0.70) * 10) / 10);
      c.solBeforeTw = Math.min(45, Math.round(20 * scale));
      c.solAfterTw = Math.min(55, Math.round(25 * scale));
    }
    return c;
  }

  function getFontHeightFactor(fontName) {
    const f = String(fontName || '').toLowerCase();
    if (f.indexOf('cairo') !== -1) return 1.32;
    if (f.indexOf('arial') !== -1 || f.indexOf('tahoma') !== -1 || f.indexOf('calibri') !== -1 || f.indexOf('segoe') !== -1) return 1.12;
    if (f.indexOf('majalla') !== -1 || f.indexOf('amiri') !== -1) return 1.14;
    return 1.0;
  }

  function estimateQuestionWeightTw(q, cfg, opts) {
    if (!q) return 900;
    const o = opts || {};
    const fScale = (cfg && cfg.fontScale) ? cfg.fontScale : 1.0;
    const figScale = (cfg && cfg.figScale) ? cfg.figScale : 1.0;
    const isAll = !!(cfg && cfg.mathFontScope === 'all');
    const padTw = (cfg && cfg.padTw !== undefined) ? cfg.padTw : 48;
    const lineTwFactor = (cfg && cfg.docxLineTw) ? (cfg.docxLineTw / 240) : 1.08;
    const effFam = (cfg && cfg.mathFont && cfg.mathFont !== 'auto') ? cfg.mathFont : (cfg ? cfg.docArabicFont : 'Traditional Arabic');
    const famMult = getFontHeightFactor(effFam);

    // Effective font pt in Word for question body text
    const bodyPt = isAll
      ? ((cfg && cfg.mathFontSize) || 12)
      : Math.max(7.0, 10.5 * fScale);
    const lineH = Math.max(150, bodyPt * 20 * 1.18 * famMult * lineTwFactor);

    const rawQ = String(q.q || q.statement || '');
    const textLen = rawQ.replace(/<[^>]+>/g, '').length;
    const hasMathTall = /\\(?:d?frac|sqrt|sum|int|lim)|ar-frac|ar-mixed|\$|\^|ar-pow|sec-pow/.test(rawQ);
    const mathBoost = hasMathTall ? Math.round(bodyPt * 8) : 0;

    // Prompt characters per line on ~18.5cm RTL column
    const promptCPL = Math.max(54, Math.round(86 * (11.0 / Math.max(8.0, bodyPt)) * (1.0 / Math.min(1.15, famMult))));
    const promptLines = Math.max(1, Math.ceil(Math.max(1, textLen) / promptCPL));

    // Embedded figure height in twips (exact if dimensions known, realistic default otherwise)
    const hasImg = !!(q.image || q.fig || (q._imagePngBytes && q._imagePngBytes.length));
    let imgTw = 0;
    if (hasImg) {
      const isCompactFig = q.type === 'tf' || isMatchingQuestion(q);
      const maxWcm = isCompactFig ? Math.max(2.9, 4.6 * figScale) : Math.max(3.8, 6.2 * figScale);
      const maxHcm = isCompactFig ? Math.max(1.4, 2.0 * figScale) : Math.max(1.8, 2.5 * figScale);
      if (q._imageWidthPx > 0 && q._imageHeightPx > 0) {
        const cmPerPx = 2.54 / 96;
        const natW = q._imageWidthPx * cmPerPx;
        const natH = q._imageHeightPx * cmPerPx;
        const fitS = Math.min(maxWcm / Math.max(0.1, natW), maxHcm / Math.max(0.1, natH), 1.0);
        imgTw = Math.round(natH * fitS * 567) + 90;
      } else {
        imgTw = Math.round(maxHcm * 0.78 * 567) + 90;
      }
      if (q.imageCaption) imgTw += 210;
    }

    const gapTw = o.noGap ? 0 : ((cfg && cfg.gapTw !== undefined) ? cfg.gapTw : 140);
    let bodyTw = 900;

    if (q.type === 'mcq') {
      const qOpts = Array.isArray(q.options) ? q.options : [];
      const optPt = isAll ? bodyPt : Math.max(7.0, 10.0 * fScale);
      const optCPL = Math.max(13, Math.round(20.5 * (10.5 / Math.max(8.0, optPt)) * (1.0 / Math.min(1.15, famMult))));
      let maxOptLines = 1;
      let optHasTall = false;
      for (let i = 0; i < qOpts.length; i++) {
        const os = String(qOpts[i] || '');
        const cleanLen = os.replace(/<[^>]+>/g, '').length;
        maxOptLines = Math.max(maxOptLines, Math.ceil(Math.max(1, cleanLen) / optCPL));
        if (/\\(?:d?frac|sqrt)|ar-frac|\^|ar-pow/.test(os)) optHasTall = true;
      }
      const row0 = promptLines * lineH + mathBoost + imgTw + padTw * 2 + 40;
      const optLineH = Math.max(145, optPt * 20 * 1.15 * famMult * lineTwFactor);
      const row1 = maxOptLines * optLineH + (optHasTall ? 90 : 0) + padTw * 2 + 40;
      bodyTw = row0 + row1 + 80;
    } else if (q.type === 'tf') {
      const tfHdrTw = o.isFirstTfInRun ? (lineH + padTw * 2 + 50) : 0;
      const tfRow = promptLines * lineH + mathBoost + imgTw + padTw * 2 + 40;
      bodyTw = tfHdrTw + tfRow;
    } else if (isMatchingQuestion(q)) {
      const rLen = Array.isArray(q.rightItems) ? q.rightItems.length : 0;
      const lLen = Array.isArray(q.leftItems) ? q.leftItems.length : 0;
      const rc = Math.max(rLen, lLen, 3);
      const hdrRow = lineH + padTw * 2 + 50;
      const pRow = o.showMatchPrompt ? (promptLines * lineH + imgTw + padTw * 2 + 40) : 0;
      const rowH = Math.max(175, lineH + padTw * 2 + 30);
      bodyTw = pRow + hdrRow + rc * rowH + 60;
    } else {
      const rawL = Number(q.lines);
      const lc = (!isNaN(rawL) && rawL > 0) ? Math.max(2, Math.min(10, Math.round(rawL))) : 3;
      const dotPt = Math.max(7.0, Math.round(10 * fScale * 2) / 2);
      const solBef = (cfg && cfg.solBeforeTw !== undefined) ? cfg.solBeforeTw : 20;
      const solAft = (cfg && cfg.solAfterTw !== undefined) ? cfg.solAfterTw : 25;
      const perDotTw = dotPt * 20 * 1.15 * lineTwFactor + solBef + solAft;
      const row0 = promptLines * lineH + mathBoost + imgTw + padTw * 2 + 40;
      const row1 = lc * perDotTw + padTw * 2 + 40;
      bodyTw = row0 + row1 + 80;
    }
    return Math.max(220, Math.round(bodyTw + gapTw));
  }

  function estimateQuestionWeight(q, cfg) {
    return estimateQuestionWeightTw(q, cfg);
  }

  function computePagePlan(sectionsOrExamData, headerArg, optionsArg, cfgArg) {
    let sections = sectionsOrExamData;
    let header = headerArg;
    let options = optionsArg;
    let cfg = cfgArg;
    if (sectionsOrExamData && !Array.isArray(sectionsOrExamData) && Array.isArray(sectionsOrExamData.questions)) {
      header = sectionsOrExamData.header || {};
      options = sectionsOrExamData.options || {};
      sections = groupQuestions(sectionsOrExamData.questions, options.groupByType !== false, options);
      cfg = resolveExamFontCfg(options);
    }
    sections = Array.isArray(sections) ? sections : [];
    header = header || {};
    options = options || {};
    cfg = cfg || resolveExamFontCfg(options);

    const includeHeader = header.includeHeader !== false;
    const includeRibbons = header.includeRibbons !== false;
    const includeStudentBox = header.includeStudentBox !== false;
    const includeTeacher = header.includeTeacher !== false;
    const includePrincipal = header.includePrincipal !== false;
    const hasInstructions = !!((header.instructions || '').trim());
    const hasCustomFullHdr = !!((header.customFullHeaderDataUrl || '').trim());

    const baseP1OverheadTw =
      (includeRibbons ? 640 : 40) +
      (includeHeader ? (hasCustomFullHdr ? 1900 : 1780) : 40) +
      (includeStudentBox ? 820 : 0) +
      (hasInstructions ? 420 : 0) +
      200;
    const baseClosingOverheadTw =
      460 +
      ((includeTeacher || includePrincipal) ? 620 : 0) +
      (includeRibbons ? 540 : 0) +
      160;

    const rawItems = [];
    sections.forEach(function (sec, secIdx) {
      const items = (sec && Array.isArray(sec.items)) ? sec.items : [];
      const runs = splitTypeRuns(items);
      let flatInSec = 0;
      runs.forEach(function (rg) {
        rg.items.forEach(function (q, idxInRun) {
          rawItems.push({
            q: q,
            secIdx: secIdx,
            qIdxInSec: flatInSec,
            qIdxInRun: idxInRun,
            isTF: rg.type === 'tf',
            isLastInRun: idxInRun === rg.items.length - 1,
            runLen: rg.items.length
          });
          flatInSec++;
        });
      });
    });

    const N = rawItems.length;
    if (N === 0) {
      return {
        breakSet: {},
        naturalPageStarts: {},
        examPages: 1,
        totalPages: 1,
        targetPages: cfg.targetPages,
        questionPageNumbers: [],
        effectiveFontCfg: cfg
      };
    }

    function buildWeightedItems(effCfg) {
      const hs = effCfg.hdrScale || 1.0;
      const topTw = (effCfg.docxTopMarTw !== undefined) ? effCfg.docxTopMarTw : effCfg.docxMarTw;
      const botTw = (effCfg.docxBotMarTw !== undefined) ? effCfg.docxBotMarTw : effCfg.docxMarTw;
      const footTw = (effCfg.docxFooterTw !== undefined) ? effCfg.docxFooterTw : 300;
      const rawUsable = 16838 - topTw - Math.max(botTw, footTw + 220) - 240;
      const safeCap = Math.round(rawUsable * 0.94);
      const p1Ov = Math.round(baseP1OverheadTw * hs);
      const closeOv = Math.round(baseClosingOverheadTw * hs);
      const weights = rawItems.map(function (it) {
        const secBannerTw = it.qIdxInSec === 0 ? Math.round(880 * hs) : 0;
        const isMergedTfMid = it.isTF && !it.isLastInRun;
        const showMatchPrompt = it.q && isMatchingQuestion(it.q) && (options.groupByType === false || it.runLen > 1 || !!(it.q.image || it.q.fig) || !isDefaultMatchingPrompt(it.q.q || it.q.statement || ''));
        return estimateQuestionWeightTw(it.q, effCfg, {
          noGap: isMergedTfMid,
          isFirstTfInRun: it.isTF && it.qIdxInRun === 0,
          showMatchPrompt: showMatchPrompt
        }) + secBannerTw;
      });
      return { p1Ov: p1Ov, closeOv: closeOv, safeCap: safeCap, weights: weights };
    }

    function simulateNatural(sim, flags) {
      let pages = 1;
      let used = sim.p1Ov;
      let lastQPage = 1;
      const pageNums = [];
      const naturalStarts = {};
      for (let i = 0; i < N; i++) {
        const w = sim.weights[i];
        if (i > 0) {
          if (flags && flags[i]) {
            pages += 1;
            used = 0;
          } else if (used + w > sim.safeCap && used > 1200) {
            pages += 1;
            used = 0;
            naturalStarts[i] = pages;
          }
        }
        pageNums.push(pages);
        lastQPage = pages;
        used += w;
      }
      if (used + sim.closeOv > sim.safeCap) {
        pages += 1;
        used = sim.closeOv;
      } else {
        used += sim.closeOv;
      }
      const fillRatio = sim.safeCap > 0 ? Math.min(1, used / sim.safeCap) : 1;
      return { pages: pages, pageNums: pageNums, naturalStarts: naturalStarts, lastQPage: lastQPage, lastUsed: used, fillRatio: fillRatio };
    }

    const targetP = (typeof cfg.targetPages === 'number' && cfg.targetPages >= 2) ? cfg.targetPages : 0;
    let effCfg = cfg;
    const manualFlags = {};
    for (let i = 1; i < N; i++) {
      if (rawItems[i].q && rawItems[i].q.pageBreakBefore) manualFlags[i] = true;
    }

    // Never inject automatic hard page breaks during compression!
    let breakFlags = Object.assign({}, manualFlags);

    if (targetP >= 2) {
      // خوارزمية صارمة: دائماً نبحث عن أكبر حجم خط وتباعد يُعبئ الصفحات المطلوبة (targetP) كاملة دون تجاوز
      const sweepGrid = [2.50, 2.20, 1.95, 1.72, 1.52, 1.36, 1.22, 1.10, 1.00, 0.92, 0.84, 0.76, 0.68, 0.60, 0.52, 0.44, 0.36, 0.30, 0.28];
      function fitsTargetStrict(simRes) {
        return simRes.pages < targetP || (simRes.pages === targetP && simRes.fillRatio <= 0.975);
      }
      let loScale = sweepGrid[sweepGrid.length - 1];
      let hiScale = loScale;
      for (let si = 0; si < sweepGrid.length; si++) {
        const candScale = sweepGrid[si];
        const candRes = simulateNatural(buildWeightedItems(buildScaledLayoutCfg(cfg, candScale)), manualFlags);
        if (fitsTargetStrict(candRes)) {
          loScale = candScale;
          hiScale = si > 0 ? sweepGrid[si - 1] : candScale;
          break;
        }
      }
      if (hiScale > loScale) {
        for (let b = 0; b < 14; b++) {
          const midScale = (loScale + hiScale) / 2;
          const midRes = simulateNatural(buildWeightedItems(buildScaledLayoutCfg(cfg, midScale)), manualFlags);
          if (fitsTargetStrict(midRes)) {
            loScale = midScale;
          } else {
            hiScale = midScale;
          }
        }
      }
      effCfg = buildScaledLayoutCfg(cfg, Math.floor(loScale * 1000) / 1000);
      let fitCheckRes = simulateNatural(buildWeightedItems(effCfg), manualFlags);
      for (let g = 0; g < 12 && fitCheckRes.pages > targetP && loScale > 0.28; g++) {
        loScale = Math.max(0.28, Math.floor((loScale - 0.012) * 1000) / 1000);
        effCfg = buildScaledLayoutCfg(cfg, loScale);
        fitCheckRes = simulateNatural(buildWeightedItems(effCfg), manualFlags);
      }
      const lastQPage = fitCheckRes.lastQPage || (fitCheckRes.pageNums.length ? fitCheckRes.pageNums[fitCheckRes.pageNums.length - 1] : 1);
      const hitTarget = (fitCheckRes.pages === targetP && lastQPage === targetP);

      // ONLY for ultra-short exams that still fall short of targetP even after max 2.50x font expansion, add balanced DP breaks
      if (!hitTarget && fitCheckRes.pages < targetP && N >= targetP) {
        const kPages = Math.min(targetP, N);
        const sim = buildWeightedItems(effCfg);
        const prefix = [0];
        for (let i = 0; i < N; i++) prefix.push(prefix[i] + sim.weights[i]);
        const totalAll = sim.p1Ov + prefix[N] + sim.closeOv;
        const idealPerPage = totalAll / kPages;
        const INF = 1e15;
        const dp = [];
        const parent = [];
        for (let p = 0; p <= kPages; p++) {
          dp.push(new Array(N + 1).fill(INF));
          parent.push(new Array(N + 1).fill(-1));
        }
        dp[0][0] = 0;
        for (let p = 1; p <= kPages; p++) {
          const extraOv = (p === 1 ? sim.p1Ov : 0) + (p === kPages ? sim.closeOv : 0);
          for (let end = p; end <= N - (kPages - p); end++) {
            for (let start = p - 1; start < end; start++) {
              if (dp[p - 1][start] >= INF) continue;
              const segW = prefix[end] - prefix[start];
              const cost = dp[p - 1][start] + Math.pow((segW + extraOv) - idealPerPage, 2);
              if (cost < dp[p][end]) {
                dp[p][end] = cost;
                parent[p][end] = start;
              }
            }
          }
        }
        let curEnd = N;
        for (let p = kPages; p >= 2; p--) {
          const prevStart = parent[p][curEnd];
          if (prevStart > 0 && prevStart < N) breakFlags[prevStart] = true;
          curEnd = prevStart > 0 ? prevStart : (p - 1);
        }
      }
    }

    const finalSim = buildWeightedItems(effCfg);
    const finalRes = simulateNatural(finalSim, breakFlags);
    if (targetP >= 2 && finalRes.pages === targetP && finalRes.lastUsed > 0) {
      const targetFillTw = Math.round(finalSim.safeCap * 0.965);
      const slackTw = Math.max(0, targetFillTw - finalRes.lastUsed);
      if (slackTw > 40) {
        effCfg = Object.assign({}, effCfg, { closingExtraBeforeTw: Math.min(2200, slackTw) });
      }
    }

    const explicitBreakPages = {};
    let explicitPage = 1;
    for (let i = 0; i < N; i++) {
      if (i > 0 && breakFlags[i]) {
        explicitPage += 1;
        explicitBreakPages[i] = explicitPage;
      }
    }

    const includeAnswerKey = options.includeAnswerKey !== false;
    const examPages = finalRes.pages;
    return {
      breakSet: explicitBreakPages,
      naturalPageStarts: finalRes.naturalStarts,
      examPages: examPages,
      totalPages: examPages + (includeAnswerKey ? 1 : 0),
      targetPages: cfg.targetPages,
      questionPageNumbers: finalRes.pageNums,
      effectiveFontCfg: effCfg
    };
  }

  function buildDynamicMathFontCss(cfg) {
    if (!cfg) return '';
    const hasCustomFamily = cfg.mathFont !== 'auto';
    const famCss = hasCustomFamily
      ? ("'" + cfg.mathFont + "', 'KaTeX_Main', 'Cambria Math', 'Arial', 'Tahoma', serif")
      : "'Arial', 'Tahoma', 'Segoe UI', sans-serif";
    const weightCss = cfg.isBold ? '700' : '400';
    const styleCss = cfg.isItalic ? 'italic' : 'normal';
    const isAll = cfg.mathFontScope === 'all';
    const forceStrict = !!cfg.strictScaled;
    const fS = cfg.fontScale || 1.0;
    const bodyPx = cfg.bodyFontPx || Math.max(11.0, Math.round(13.0 * fS * 10) / 10);

    const mathDecls = [];
    if (hasCustomFamily) mathDecls.push('font-family: ' + famCss + ' !important;');
    if (isAll) {
      mathDecls.push('font-size: ' + cfg.mathFontSize + 'pt !important;');
    } else if (forceStrict && (cfg.scale || 1) < 1) {
      mathDecls.push('font-size: ' + Math.max(8.5, cfg.mathFontSize) + 'pt !important;');
    } else {
      mathDecls.push('font-size: ' + cfg.mathFontSize + 'pt !important;');
    }
    mathDecls.push('font-weight: ' + weightCss + ' !important;');
    mathDecls.push('font-style: ' + styleCss + ' !important;');
    mathDecls.push('color: ' + cfg.mathFontColor + ' !important;');

    const rules = [];
    rules.push('.a4-doc-sheet { font-family: ' + famCss + ' !important; }');
    const mathSel = '.a4-doc-sheet .katex, .a4-doc-sheet .sec-math, .a4-doc-sheet .ltr-math, .a4-doc-sheet .ar-pow, .a4-doc-sheet .sec-pow, .a4-doc-sheet .ar-frac, .a4-doc-sheet .ar-mixed, .a4-doc-sheet .ar-mixed-whole, .a4-doc-sheet .sec-matrix-container';
    rules.push(mathSel + ' { ' + mathDecls.join(' ') + ' }');

    if (isAll || forceStrict) {
      const qDecls = [];
      if (isAll) {
        qDecls.push('font-family: ' + famCss + ' !important;');
        qDecls.push('font-size: ' + cfg.mathFontSize + 'pt !important;');
        qDecls.push('font-style: ' + styleCss + ' !important;');
        qDecls.push('color: ' + cfg.mathFontColor + ' !important;');
      } else {
        qDecls.push('font-size: ' + bodyPx + 'px !important;');
      }
      const qSel = '.a4-doc-sheet .a4-doc-mcq-tbl td, .a4-doc-sheet .a4-doc-tf-tbl td, .a4-doc-sheet .a4-doc-tf-tbl th, .a4-doc-sheet .a4-doc-match-tbl td, .a4-doc-sheet .a4-doc-match-tbl th, .a4-doc-sheet .a4-doc-es-tbl td';
      rules.push(qSel + ' { ' + qDecls.join(' ') + ' word-spacing: 0.04em !important; }');
      if (isAll) {
        rules.push('.a4-doc-sheet .a4-doc-prompt, .a4-doc-sheet .a4-doc-es-prompt, .a4-doc-sheet .a4-doc-num, .a4-doc-sheet .a4-doc-mcq-let, .a4-doc-sheet .a4-doc-tf-num, .a4-doc-sheet .a4-doc-m-num, .a4-doc-sheet .a4-doc-m-let, .a4-doc-sheet .a4-doc-tf-tbl th, .a4-doc-sheet .a4-doc-match-tbl th, .a4-doc-sheet .a4-doc-mcq-opt, .a4-doc-sheet .a4-doc-tf-stmt, .a4-doc-sheet .a4-doc-m-right, .a4-doc-sheet .a4-doc-m-left { font-weight: ' + weightCss + ' !important; color: ' + cfg.mathFontColor + ' !important; }');
      } else {
        rules.push('.a4-doc-sheet .a4-doc-prompt, .a4-doc-sheet .a4-doc-es-prompt, .a4-doc-sheet .a4-doc-mcq-opt, .a4-doc-sheet .a4-doc-tf-stmt, .a4-doc-sheet .a4-doc-m-right, .a4-doc-sheet .a4-doc-m-left { font-weight: ' + weightCss + ' !important; color: ' + cfg.mathFontColor + ' !important; }');
      }
      rules.push('.a4-doc-sheet .a4-doc-es-tbl .a4-doc-es-dot { font-size: ' + Math.max(10, Math.round(11.5 * fS * 10) / 10) + 'px !important; height: ' + (cfg.essayDotH || 22) + 'px !important; font-weight: 700 !important; color: ' + cfg.mathFontColor + ' !important; }');
    }

    const secTitleCss = isAll ? ((cfg.mathFontSize + 3) + 'pt') : ((bodyPx + 3) + 'px');
    rules.push('.a4-doc-sheet .a4-doc-sec-title { font-size: ' + secTitleCss + ' !important; color: ' + cfg.mathFontColor + ' !important; font-weight: 800 !important; }');
    rules.push('.a4-doc-sheet .a4-doc-sec-title-txt { display: inline-block; border-bottom: 2px solid ' + cfg.mathFontColor + ' !important; padding-bottom: 2px; }');

    rules.push('.a4-paper-sheet.a4-doc-sheet { padding: ' + cfg.previewPadMm + 'mm !important; }');
    rules.push('.a4-doc-sheet .a4-doc-mcq-tbl, .a4-doc-sheet .a4-doc-tf-tbl, .a4-doc-sheet .a4-doc-es-tbl, .a4-doc-sheet .a4-doc-match-tbl { margin-bottom: ' + cfg.gapPx + 'px !important; break-inside: avoid; page-break-inside: avoid; }');
    rules.push('.a4-doc-sheet .a4-doc-tf-tbl { break-inside: auto !important; page-break-inside: auto !important; }');
    rules.push('.a4-doc-sheet .a4-doc-tf-tbl tr { break-inside: avoid !important; page-break-inside: avoid !important; }');
    const padPx = (cfg.padPx !== undefined) ? cfg.padPx : 5;
    const lh = cfg.lineHeight || 1.58;
    rules.push('.a4-doc-sheet .a4-doc-mcq-tbl td, .a4-doc-sheet .a4-doc-tf-tbl td, .a4-doc-sheet .a4-doc-tf-tbl th, .a4-doc-sheet .a4-doc-es-tbl td, .a4-doc-sheet .a4-doc-match-tbl td, .a4-doc-sheet .a4-doc-match-tbl th { padding: ' + padPx + 'px 8px !important; line-height: ' + lh + ' !important; }');

    if (forceStrict) {
      const figS = cfg.figScale || 1.0;
      const hS = cfg.hdrScale || 1.0;
      rules.push('.a4-doc-sheet .a4-q-fig { margin: ' + Math.max(1, Math.round(2 * figS)) + 'px auto ' + Math.max(1, Math.round(2 * figS)) + 'px auto !important; padding: ' + Math.max(1, Math.round(2 * figS)) + 'px !important; border: none !important; background: transparent !important; }');
      rules.push('.a4-doc-sheet .a4-q-fig img { max-width: ' + Math.round(230 * figS) + 'px !important; max-height: ' + Math.round(105 * figS) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-q-fig.a4-q-fig-tf img { max-width: ' + Math.round(170 * figS) + 'px !important; max-height: ' + Math.round(78 * figS) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-q-fig-cap { font-size: 11px !important; color: #000000 !important; font-weight: 700 !important; }');
      rules.push('.a4-doc-sheet .a4-sec { margin-bottom: ' + Math.max(2, Math.round(6 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-sec-bar { margin: ' + Math.max(2, Math.round(6 * hS)) + 'px 0 ' + Math.max(2, Math.round(4 * hS)) + 'px 0 !important; }');
      rules.push('.a4-doc-sheet .a4-doc-top-ribbon { max-height: ' + Math.max(16, Math.round(34 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-bot-ribbon { max-height: ' + Math.max(14, Math.round(28 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-hdr-tbl { margin-bottom: ' + Math.max(2, Math.round(6 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-hdr-right { font-size: ' + Math.max(8.5, Math.round(11.5 * hS * 10) / 10) + 'px !important; line-height: 1.25 !important; }');
      rules.push('.a4-doc-sheet .a4-doc-title { font-size: ' + Math.max(10.5, Math.round(14 * hS * 10) / 10) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-sub { font-size: ' + Math.max(8.5, Math.round(11 * hS * 10) / 10) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-school-logo { max-height: ' + Math.max(36, Math.round(74 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-moe-logo { max-height: ' + Math.max(24, Math.round(46 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-stu-tbl { margin-bottom: ' + Math.max(2, Math.round(6 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-stu-tbl td { padding: ' + Math.max(1, Math.round(4 * hS)) + 'px 6px !important; font-size: ' + Math.max(9, Math.round(12 * hS * 10) / 10) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-closing { margin-top: ' + Math.max(3, Math.round(8 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-blessing { font-size: ' + Math.max(9.5, Math.round(13 * hS * 10) / 10) + 'px !important; margin-bottom: ' + Math.max(2, Math.round(5 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-sig-tbl { margin-bottom: ' + Math.max(2, Math.round(5 * hS)) + 'px !important; }');
      rules.push('.a4-doc-sheet .a4-doc-sig-tbl td { font-size: ' + Math.max(9, Math.round(12 * hS * 10) / 10) + 'px !important; padding: ' + Math.max(1, Math.round(2 * hS)) + 'px 4px !important; }');
    }

    return '<style id="raed-dynamic-exam-css">' + rules.join('\n') + '</style>';
  }

  function resolveMatchingColWidths(q, options) {
    const raw = (q && q.colWidths) || (options && options.matchingColWidths) || {};
    let numA = Number(raw.numA);
    let colA = Number(raw.colA);
    let ans = Number(raw.ans);
    let letB = Number(raw.letB);
    let colB = Number(raw.colB);
    if (!Number.isFinite(numA) || numA < 3 || numA > 18) numA = 5;
    if (!Number.isFinite(colA) || colA < 12 || colA > 70) colA = 40;
    if (!Number.isFinite(ans) || ans < 5 || ans > 25) ans = 10;
    if (!Number.isFinite(letB) || letB < 3 || letB > 18) letB = 5;
    if (!Number.isFinite(colB) || colB < 12 || colB > 70) colB = 40;
    const sum = numA + colA + ans + letB + colB;
    if (Math.abs(sum - 100) > 0.01 && sum > 0) {
      const s = 100 / sum;
      numA = Math.round(numA * s * 10) / 10;
      colA = Math.round(colA * s * 10) / 10;
      ans = Math.round(ans * s * 10) / 10;
      letB = Math.round(letB * s * 10) / 10;
      colB = Math.round((100 - numA - colA - ans - letB) * 10) / 10;
    }
    return { numA: numA, colA: colA, ans: ans, letB: letB, colB: colB };
  }

  const MATCH_LETTERS_AR = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع'];
  const MATCH_LETTERS_EN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];

  function isDefaultMatchingPrompt(txt) {
    const t = String(txt || '').trim();
    if (!t) return true;
    return t.indexOf('زاوج بين فقرات العمود') === 0 || t.indexOf('صل من العمود') === 0;
  }

  function formatMatchingAnswerSummary(q, isSec, utils) {
    const d = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? (utils && utils.toWesternDigits ? utils.toWesternDigits(s) : s) : (utils ? utils.toEasternDigits(s) : s);
    };
    const mLetters = isSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;
    const rItems = Array.isArray(q && q.rightItems) ? q.rightItems : [];
    const matches = Array.isArray(q && q.matches) ? q.matches : [];
    return rItems.map(function (_, rIdx) {
      const lIdx = Number(matches[rIdx]);
      const rNum = d(rIdx + 1);
      const lLet = (!isNaN(lIdx) && lIdx >= 0 && lIdx < mLetters.length) ? mLetters[lIdx] : '—';
      return '(' + rNum + ' ← ' + lLet + ')';
    }).join('  |  ');
  }

  function isEssayItem(q) {
    return !!(q && q.type !== 'mcq' && q.type !== 'tf' && !isMatchingQuestion(q));
  }

  function resolveEssayRequiredCount(options) {
    const o = options || {};
    const raw = o.essayRequiredCount;
    if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
      if (String(raw) === 'all') return null;
      const n = parseInt(String(raw), 10);
      if (!isNaN(n) && n >= 1) return n;
    }
    if (o.essayChooseOne) return 1;
    return null;
  }

  function groupQuestions(questions, groupByType, options) {
    const list = Array.isArray(questions) ? questions : [];
    if (!groupByType) {
      return [{ title: 'أسئلة الاختبار', type: 'mixed', items: list }];
    }
    const mcqs = list.filter(function (q) { return q.type === 'mcq'; });
    const tfs = list.filter(function (q) { return q.type === 'tf'; });
    const matchings = list.filter(isMatchingQuestion);
    const essays = list.filter(isEssayItem);

    const reqEssay = resolveEssayRequiredCount(options);
    let defaultEssayDesc = 'أجب عن المسائل الآتية موضحاً خطوات الحل:';
    if (reqEssay !== null && reqEssay >= 1 && reqEssay < essays.length) {
      if (reqEssay === 1 && essays.length === 2) {
        defaultEssayDesc = 'حل أحد السؤالين التاليين فقط:';
      } else if (reqEssay === 1) {
        defaultEssayDesc = 'أجب عن سؤال واحد فقط من المسائل الآتية موضحاً خطوات الحل:';
      } else if (reqEssay === 2) {
        defaultEssayDesc = 'أجب عن سؤالين فقط من المسائل الآتية موضحاً خطوات الحل:';
      } else {
        defaultEssayDesc = 'أجب عن ' + reqEssay + ' أسئلة فقط من المسائل الآتية موضحاً خطوات الحل:';
      }
    }
    const customEssayDesc = (options && options.essaySectionTitle && String(options.essaySectionTitle).trim())
      ? String(options.essaySectionTitle).trim()
      : defaultEssayDesc;

    const ordinals = ['السؤال الأول', 'السؤال الثاني', 'السؤال الثالث', 'السؤال الرابع'];
    const defs = [
      { type: 'mcq', desc: 'اختر الإجابة الصحيحة لكل فقرة مما يأتي:', items: mcqs },
      { type: 'tf', desc: 'ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة الخاطئة:', items: tfs },
      { type: 'matching', desc: 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:', items: matchings },
      { type: 'essay', desc: customEssayDesc, items: essays }
    ];
    const sections = [];
    let ordIdx = 0;
    defs.forEach(function (d) {
      if (d.items.length) {
        const prefix = ordinals[ordIdx] ? (ordinals[ordIdx] + ': ') : '';
        sections.push({ title: prefix + d.desc, type: d.type, items: d.items });
        ordIdx++;
      }
    });
    return sections;
  }

  function computeTotalMarks(questions, options) {
    const utils = getUtils();
    const list = Array.isArray(questions) ? questions : [];
    const reqEssay = resolveEssayRequiredCount(options);
    let sum = 0;
    const essayMarks = [];
    list.forEach(function (q) {
      const m = utils.toWesternNumber(q.marks !== undefined ? q.marks : 1, 1);
      if (isEssayItem(q)) {
        essayMarks.push(m);
      } else {
        sum += m;
      }
    });
    if (reqEssay !== null && reqEssay >= 1 && essayMarks.length > reqEssay) {
      const sorted = essayMarks.slice().sort(function (a, b) { return b - a; });
      for (let i = 0; i < reqEssay; i++) sum += sorted[i];
    } else {
      for (let i = 0; i < essayMarks.length; i++) sum += essayMarks[i];
    }
    return Math.round(sum * 100) / 100;
  }

  const WORD_CHOICE_LETTERS = ['أ', 'ب', 'جـ', 'د', 'هـ', 'و'];

  function splitTypeRuns(items) {
    const runs = [];
    (items || []).forEach(function (q) {
      const qt = isMatchingQuestion(q)
        ? 'matching'
        : ((q.type === 'mcq' || q.type === 'tf' || q.type === 'essay')
          ? q.type
          : (q.options ? 'mcq' : (typeof q.is_true === 'boolean' ? 'tf' : 'essay')));
      if (!runs.length || runs[runs.length - 1].type !== qt) {
        runs.push({ type: qt, items: [q] });
      } else {
        runs[runs.length - 1].items.push(q);
      }
    });
    return runs;
  }

  /**
   * بناء HTML معاينة ورقة الاختبار A4 بنظام RTL وأرقام مشرقية
   * مطابق لترويسة وجداول وحدود النموذج الرسمي المعتمد
   */
  function buildExamPreviewHTML(examData, opts) {
    const utils = getUtils();
    const o = Object.assign({ forPrint: false }, opts || {});
    const header = examData.header || {};
    const questions = examData.questions || [];
    const options = examData.options || {};

    const isSec = typeof examData.isSecondary === 'boolean'
      ? examData.isSecondary
      : (examData.bookId
        ? !!(utils && utils.isSecondaryStage && utils.isSecondaryStage(examData.bookId))
        : !!((utils && utils.isSecondaryStage && utils.isSecondaryStage(header)) || (questions[0] && utils && utils.isSecondaryStage && utils.isSecondaryStage(questions[0]))));
    const dNum = function (v) {
      const s = v === null || v === undefined ? '' : String(v);
      return isSec ? (utils && utils.toWesternDigits ? utils.toWesternDigits(s) : s) : (utils ? utils.toEasternDigits(s) : s);
    };
    const choiceLetters = (isSec && utils && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : WORD_CHOICE_LETTERS;

    function formatExamPagesPhrase(pageCount, forSec) {
      const n = Math.max(1, Math.round(Number(pageCount) || 1));
      const d = function (v) {
        const s = String(v);
        return forSec ? (utils && utils.toWesternDigits ? utils.toWesternDigits(s) : s) : (utils ? utils.toEasternDigits(s) : s);
      };
      if (n === 1) return 'الأسئلة في صفحة واحدة';
      if (n === 2) return 'الأسئلة في صفحتين';
      if (n <= 10) return 'الأسئلة في ' + d(n) + ' صفحات';
      return 'الأسئلة في ' + d(n) + ' صفحة';
    }

    const totalMarks = computeTotalMarks(questions, options);
    const totalStr = utils.formatMarkShort(totalMarks, isSec);
    const sections = groupQuestions(questions, options.groupByType !== false, options);
    const includeHeader = header.includeHeader !== false;
    const includeLogo = header.includeLogo !== false;
    const includeMoeLogo = header.includeMoeLogo !== false;
    const includeRibbons = header.includeRibbons !== false;
    const includeStudentBox = header.includeStudentBox !== false;
    const includeBorder = header.includeBorder !== false;
    const customFullHeaderSrc = (header.customFullHeaderDataUrl || '').trim();
    const includeAnswerKey = options.includeAnswerKey !== false;
    const baseFontCfg = resolveExamFontCfg(options);
    const pagePlan = computePagePlan(sections, header, options, baseFontCfg);
    const fontCfg = pagePlan.effectiveFontCfg || baseFontCfg;
    const dynamicFontCss = buildDynamicMathFontCss(fontCfg);
    const breakSet = pagePlan.breakSet || {};
    const naturalStarts = pagePlan.naturalPageStarts || {};
    const nextHintHtml = '<div class="a4-next-page-hint"><span class="a4-hint-side"></span><span class="a4-page-num-lbl"></span><span class="a4-hint-next">انتقل للصفحة التالية ◀</span></div>';
    function makeBreakHtml(pageNo) {
      if (o.forPrint) return nextHintHtml + '<div class="a4-page-break"></div>';
      return nextHintHtml + '<div class="a4-page-break a4-page-divider" data-page-label="صفحة ' + dNum(pageNo) + '"></div>';
    }
    function makeGuideHtml(pageNo) {
      if (o.forPrint) return '';
      return nextHintHtml + '<div class="a4-page-guide" data-page-label="بداية صفحة ' + dNum(pageNo) + '"></div>';
    }

    function renderA4Figure(q, extraClass) {
      const imgSrc = q && (q.image || q.fig);
      if (!imgSrc) return '';
      const cap = q.imageCaption ? utils.escapeHtml(dNum(q.imageCaption)) : '';
      return (
        '<div class="a4-q-fig ' + (extraClass || '') + '" title="اضغط لتكبير الشكل">' +
        '<img src="' + utils.escapeHtml(imgSrc) + '" alt="' + (cap || 'شكل السؤال') + '" data-caption="' + cap + '" onclick="if(window.Platform&&window.Platform.openImageLightbox){window.Platform.openImageLightbox(this.getAttribute(\'src\'),this.getAttribute(\'data-caption\'));}" />' +
        (cap ? '<div class="a4-q-fig-cap">' + cap + '</div>' : '') +
        '</div>'
      );
    }

    function formatMathForDoc(text) {
      if (text === null || text === undefined) return '';
      if (utils && utils.renderMathHtml) {
        return utils.renderMathHtml(text, isSec);
      }
      let s = String(text);
      if (s.indexOf('&lt;') !== -1 && (s.indexOf('ar-pow') !== -1 || s.indexOf('span') !== -1)) {
        s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      }
      const powers = [];
      s = s.replace(/<span\s+class=["']ar-pow["']\s*>\s*<span\s+class=["']ar-base["']>([\s\S]*?)<\/span>\s*<sup\s+class=["']ar-exp["']>([\s\S]*?)<\/sup>\s*<\/span>/gi, function (_, base, exp) {
        const ph = '___ARPOW_' + powers.length + '___';
        powers.push({ base: dNum(base), exp: dNum(exp) });
        return ph;
      });
      s = utils.escapeHtml(dNum(s));
      powers.forEach(function (p, i) {
        const ph = '___ARPOW_' + i + '___';
        s = s.replace(ph, '<span class="ar-pow"><span class="ar-base">' + p.base + '</span><sup class="ar-exp">' + p.exp + '</sup></span>');
      });
      return s;
    }

    let globalQ = 0;
    const sectionsHtml = sections.map(function (sec) {
      const secMarks = computeTotalMarks(sec.items, options);
      const secMarksStr = utils.formatMarkShort(secMarks, isSec);
      const secStartFlatIdx = globalQ;
      const secBreakPage = breakSet[secStartFlatIdx];
      const secGuidePage = !secBreakPage ? naturalStarts[secStartFlatIdx] : 0;
      const secBreakBeforeHtml = (sec.items.length && secBreakPage)
        ? makeBreakHtml(secBreakPage)
        : ((sec.items.length && secGuidePage) ? makeGuideHtml(secGuidePage) : '');
      const secHeader =
        '<div class="a4-doc-sec-bar">' +
        '<div class="a4-doc-sec-title"><span class="a4-doc-sec-title-txt">' + utils.escapeHtml(dNum(sec.title)) + '</span></div>' +
        '<table class="a4-doc-score-box" dir="rtl">' +
        '<tr><td class="a4-doc-score-top">الدرجة</td></tr>' +
        '<tr><td class="a4-doc-score-val"><span class="a4-doc-score-blank"></span> / ' + utils.escapeHtml(secMarksStr) + '</td></tr>' +
        '</table>' +
        '</div>';

      let secLocalIdx = 0;
      let secQ = 0;
      const runTables = splitTypeRuns(sec.items).map(function (runGrp) {
        const rtype = runGrp.type;
        const ritems = runGrp.items;

        if (rtype === 'mcq') {
          const tbodies = ritems.map(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalIdx === 0;
            secLocalIdx++;
            secQ++;
            globalQ++;
            const qBreakHtml = (!isFirstInSec && breakSet[qFlatIdx])
              ? makeBreakHtml(breakSet[qFlatIdx])
              : ((!isFirstInSec && naturalStarts[qFlatIdx]) ? makeGuideHtml(naturalStarts[qFlatIdx]) : '');
            const qText = formatMathForDoc(q.q || q.statement || '');
            const qOpts = (q.options || []).slice(0, 4);
            while (qOpts.length < 4) qOpts.push('');
            const optTds = qOpts.map(function (opt, idx) {
              const letCh = choiceLetters[idx] || (isSec ? 'A' : 'أ');
              return (
                '<td class="a4-doc-mcq-let">' + letCh + '</td>' +
                '<td class="a4-doc-mcq-opt">' + formatMathForDoc(opt) + '</td>'
              );
            }).join('');
            return (
              qBreakHtml +
              '<table class="a4-doc-mcq-tbl" dir="rtl">' +
              '<tbody class="a4-q-pair">' +
              '<tr>' +
              '<td rowspan="2" class="a4-doc-num">' + dNum(secQ) + '</td>' +
              '<td colspan="8" class="a4-doc-prompt">' + qText + renderA4Figure(q) + '</td>' +
              '</tr>' +
              '<tr>' + optTds + '</tr>' +
              '</tbody></table>'
            );
          }).join('');
          return tbodies;
        }

        if (rtype === 'tf') {
          // دمج عبارات صواب وخطأ المتتالية في جدول واحد متصل (دون تكرار الترويسة أو إضافة فراغات بينها)
          const chunks = [];
          let curChunk = null;
          ritems.forEach(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalIdx === 0;
            secLocalIdx++;
            secQ++;
            globalQ++;
            const hasHardBreak = !isFirstInSec && !!breakSet[qFlatIdx];
            const guidePage = (!o.forPrint && !hasHardBreak && !isFirstInSec) ? (naturalStarts[qFlatIdx] || 0) : 0;
            if (!curChunk || hasHardBreak || guidePage) {
              curChunk = { breakPage: hasHardBreak ? breakSet[qFlatIdx] : 0, guidePage: guidePage, rows: [] };
              chunks.push(curChunk);
            }
            curChunk.rows.push({ q: q, num: secQ });
          });
          return chunks.map(function (ch) {
            const brk = ch.breakPage ? makeBreakHtml(ch.breakPage) : (ch.guidePage ? makeGuideHtml(ch.guidePage) : '');
            const rowsHtml = ch.rows.map(function (r) {
              return (
                '<tr>' +
                '<td class="a4-doc-tf-num">' + dNum(r.num) + '</td>' +
                '<td class="a4-doc-tf-stmt">' + formatMathForDoc(r.q.statement || r.q.q || '') + renderA4Figure(r.q, 'a4-q-fig-tf') + '</td>' +
                '<td class="a4-doc-tf-ans">( &nbsp;&nbsp;&nbsp;&nbsp; )</td>' +
                '</tr>'
              );
            }).join('');
            return (
              brk +
              '<table class="a4-doc-tf-tbl" dir="rtl">' +
              '<thead><tr><th colspan="3">ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:</th></tr></thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
              '</table>'
            );
          }).join('');
        }

        if (rtype === 'matching') {
          const mLetters = isSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;
          const colAHdr = isSec ? '( A )' : '( أ )';
          const colBHdr = isSec ? '( B )' : '( ب )';
          return ritems.map(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalIdx === 0;
            secLocalIdx++;
            secQ++;
            globalQ++;
            const qBreakHtml = (!isFirstInSec && breakSet[qFlatIdx])
              ? makeBreakHtml(breakSet[qFlatIdx])
              : ((!isFirstInSec && naturalStarts[qFlatIdx]) ? makeGuideHtml(naturalStarts[qFlatIdx]) : '');
            const rItems = Array.isArray(q.rightItems) ? q.rightItems : [];
            const lItems = Array.isArray(q.leftItems) ? q.leftItems : [];
            const rowCount = Math.max(rItems.length, lItems.length);
            const rawPrompt = (q.q || q.statement || '').trim();
            const hasFig = !!(q.image || q.fig);
            const showSubPrompt = (options.groupByType === false) || ritems.length > 1 || hasFig || !isDefaultMatchingPrompt(rawPrompt);
            const promptText = formatMathForDoc(rawPrompt || 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:');
            const cw = resolveMatchingColWidths(q, options);
            const bodyRows = [];
            for (let r = 0; r < rowCount; r++) {
              const hasR = r < rItems.length;
              const hasL = r < lItems.length;
              const bLet = hasL ? (mLetters[r] || '') : '';
              bodyRows.push(
                '<tr>' +
                '<td class="a4-doc-m-num" style="width:' + cw.numA + '%;">' + (hasR ? dNum(r + 1) : '') + '</td>' +
                '<td class="a4-doc-m-right" style="width:' + cw.colA + '%;">' + (hasR ? formatMathForDoc(rItems[r]) : '') + '</td>' +
                '<td class="a4-doc-m-mid" style="width:' + cw.ans + '%;">&nbsp;</td>' +
                '<td class="a4-doc-m-let" style="width:' + cw.letB + '%;">' + utils.escapeHtml(bLet) + '</td>' +
                '<td class="a4-doc-m-left" style="width:' + cw.colB + '%;">' + (hasL ? formatMathForDoc(lItems[r]) : '') + '</td>' +
                '</tr>'
              );
            }
            return (
              qBreakHtml +
              '<table class="a4-doc-match-tbl" dir="rtl">' +
              '<thead>' +
              (showSubPrompt ? ('<tr><th colspan="5" class="a4-doc-m-prompt">' + dNum(secQ) + ' - ' + promptText + renderA4Figure(q, 'a4-q-fig-tf') + '</th></tr>') : '') +
              '<tr>' +
              '<th colspan="2" style="width:' + (cw.numA + cw.colA) + '%;">' + colAHdr + '</th>' +
              '<th style="width:' + cw.ans + '%;">الإجابة</th>' +
              '<th colspan="2" style="width:' + (cw.letB + cw.colB) + '%;">' + colBHdr + '</th>' +
              '</tr>' +
              '</thead>' +
              '<tbody>' + bodyRows.join('') + '</tbody>' +
              '</table>'
            );
          }).join('');
        }

        const esBodies = ritems.map(function (q) {
          const qFlatIdx = globalQ;
          const isFirstInSec = secLocalIdx === 0;
          secLocalIdx++;
          secQ++;
          globalQ++;
          const qBreakHtml = (!isFirstInSec && breakSet[qFlatIdx])
            ? makeBreakHtml(breakSet[qFlatIdx])
            : ((!isFirstInSec && naturalStarts[qFlatIdx]) ? makeGuideHtml(naturalStarts[qFlatIdx]) : '');
          const qText = formatMathForDoc(q.q || q.statement || '');
          const lc = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(q.lines, 3))));
          let dotsHtml = '';
          for (let l = 0; l < lc; l++) {
            dotsHtml += '<div class="a4-doc-es-dot">' + (l === 0 ? '<strong>الحل / </strong>' : '') + '</div>';
          }
          return (
            qBreakHtml +
            '<table class="a4-doc-es-tbl" dir="rtl">' +
            '<tbody class="a4-q-pair">' +
            '<tr>' +
            '<td rowspan="2" class="a4-doc-es-num">' + dNum(secQ) + '</td>' +
            '<td class="a4-doc-es-prompt">' + qText + renderA4Figure(q) + '</td>' +
            '</tr>' +
            '<tr>' +
            '<td class="a4-doc-es-sol">' + dotsHtml + '</td>' +
            '</tr>' +
            '</tbody></table>'
          );
        }).join('');
        return esBodies;
      }).join('');

      return secBreakBeforeHtml + '<section class="a4-sec">' + secHeader + runTables + '</section>';
    }).join('');

    let answerKeyHtml = '';
    if (includeAnswerKey && questions.length) {
      const ordered = [];
      sections.forEach(function (s) {
        s.items.forEach(function (it, idxInSec) { ordered.push({ q: it, numInSec: idxInSec + 1 }); });
      });
      const akRows = ordered.map(function (entry) {
        const q = entry.q;
        let tLbl = 'اختيار من متعدد';
        let ansTxt = '';
        if (q.type === 'mcq') {
          const cIdx = typeof q.correct === 'number' ? q.correct : 0;
          const letter = choiceLetters[cIdx] || (isSec ? 'A' : 'أ');
          const optVal = (q.options && q.options[cIdx]) ? q.options[cIdx] : '';
          ansTxt = letter + ') ' + optVal + (q.explanation ? (' — ' + q.explanation) : '');
        } else if (q.type === 'tf') {
          tLbl = 'صواب وخطأ';
          ansTxt = (q.is_true ? 'صواب (✓)' : 'خطأ (✗)') + (q.explanation ? (' — ' + q.explanation) : '');
        } else if (isMatchingQuestion(q)) {
          tLbl = 'مزاوجة';
          ansTxt = formatMatchingAnswerSummary(q, isSec, utils);
        } else {
          tLbl = 'مسألة مقالية';
          ansTxt = q.ans || '';
        }
        return (
          '<tr>' +
          '<td class="a4-c-num">' + dNum(entry.numInSec) + '</td>' +
          '<td>' + tLbl + '</td>' +
          '<td class="a4-ak-ans">' + formatMathForDoc(ansTxt) + '</td>' +
          '<td class="a4-c-num">' + utils.escapeHtml(utils.formatMarkShort(q.marks !== undefined ? q.marks : 1, isSec)) + '</td>' +
          '</tr>'
        );
      }).join('');

      answerKeyHtml =
        '<div class="a4-page-break a4-ak-break"></div>' +
        '<div class="a4-ak-header">نموذج الإجابة وتوزيع الدرجات — ' + utils.escapeHtml(dNum(header.examTitle || 'اختبار الرياضيات')) + '</div>' +
        '<table class="a4-ak-tbl" dir="rtl">' +
        '<thead><tr><th class="a4-c-num">س</th><th>النوع</th><th>الإجابة النموذجية والشرح</th><th class="a4-c-num">الدرجة</th></tr></thead>' +
        '<tbody>' + akRows + '</tbody>' +
        '</table>' +
        '<div class="a4-ak-total">المجموع الكلي للدرجات: ' + utils.escapeHtml(totalStr) + ' درجة</div>' +
        '<div class="a4-page-footer-num a4-ak-footer-num">صفحة ' + dNum((pagePlan.examPages || 1) + 1) + '</div>';
    }

    const instructions = (header.instructions || '').trim();
    const instHtml = instructions
      ? '<div class="a4-inst-box"><strong>تعليمات:</strong> ' + utils.escapeHtml(dNum(instructions)) + '</div>'
      : '';

    const logoSrc = (header.customLogoDataUrl || '').trim() || 'assets/img/my_logo.png';
    const logoHtml = includeLogo
      ? '<img src="' + utils.escapeHtml(logoSrc) + '" alt="شعار المدرسة" class="a4-doc-school-logo" onerror="this.style.display=\'none\'">'
      : '';

    const rightLinesHtml = [
      header.ministry !== undefined ? header.ministry : 'المملكة العربية السعودية',
      header.district !== undefined ? header.district : 'الإدارة العامة للتعليم بمحافظة جدة',
      header.schoolCompany !== undefined ? header.schoolCompany : '',
      header.school !== undefined ? header.school : 'منصة الرائد التعليمية',
      header.stage !== undefined ? header.stage : ''
    ].filter(function (v) { return (v || '').trim(); }).map(function (v) {
      return '<div>' + utils.escapeHtml(dNum(v)) + '</div>';
    }).join('');

    const examDateStr = (header.examDate || '').trim();
    const headerBlockHtml = !includeHeader
      ? ''
      : (customFullHeaderSrc
        ? '<div class="a4-doc-custom-hdr" style="text-align:center; border-bottom:3px solid #3F9E35; padding-bottom:6px; margin-bottom:6px;"><img src="' + utils.escapeHtml(customFullHeaderSrc) + '" alt="الترويسة المخصصة" style="max-width:100%; max-height:115px; width:auto; display:block; margin:0 auto;"></div>'
        : `
      <table class="a4-doc-hdr-tbl" dir="rtl">
        <tr>
          <td class="a4-doc-hdr-right">${rightLinesHtml}</td>
          <td class="a4-doc-hdr-mid">
            ${includeMoeLogo ? '<img src="assets/img/moe_logo.png" alt="وزارة التعليم" class="a4-doc-moe-logo" onerror="this.style.display=\'none\'">' : ''}
            <div class="a4-doc-title">${utils.escapeHtml(dNum(header.examTitle !== undefined ? header.examTitle : 'اختبار مادة الرياضيات'))}</div>
            <div class="a4-doc-sub">المادة: ${utils.escapeHtml(dNum(header.subject !== undefined ? header.subject : 'الرياضيات'))} &nbsp;|&nbsp; الصف: ${utils.escapeHtml(dNum(header.grade || ''))} &nbsp;|&nbsp; الفصل: ${utils.escapeHtml(dNum(header.term !== undefined ? header.term : 'الأول'))}</div>
            <div class="a4-doc-sub">العام الدراسي: ${utils.escapeHtml(dNum(header.year !== undefined ? header.year : (isSec ? '1448 هـ' : '١٤٤٨ هـ')))} &nbsp;|&nbsp; الزمن: ${utils.escapeHtml(dNum(header.duration !== undefined ? header.duration : (isSec ? '45 دقيقة' : '٤٥ دقيقة')))}${examDateStr ? (' &nbsp;|&nbsp; التاريخ: ' + utils.escapeHtml(dNum(examDateStr))) : ''} &nbsp;|&nbsp; <span class="a4-hdr-pages-phrase" data-is-sec="${isSec ? '1' : '0'}">${utils.escapeHtml(formatExamPagesPhrase(pagePlan.examPages, isSec))}</span></div>
          </td>
          <td class="a4-doc-hdr-left">${logoHtml}</td>
        </tr>
      </table>`);

    const studentBoxHtml = includeStudentBox ? `
      <table class="a4-doc-stu-tbl" dir="rtl">
        <tr>
          <td class="a4-doc-stu-lbl">اسم الطالب</td>
          <td class="a4-doc-stu-fill">................................................................................</td>
          <td class="a4-doc-score-top">الدرجة الكلية</td>
        </tr>
        <tr>
          <td class="a4-doc-stu-lbl">الصف</td>
          <td class="a4-doc-stu-fill">${utils.escapeHtml(dNum(header.grade || ''))} &nbsp;/&nbsp; ( &nbsp;&nbsp;&nbsp;&nbsp; )</td>
          <td class="a4-doc-score-val">&nbsp;&nbsp;&nbsp;&nbsp; / ${utils.escapeHtml(totalStr)}</td>
        </tr>
      </table>` : '';

    const includeTeacher = header.includeTeacher !== false;
    const includePrincipal = header.includePrincipal !== false;
    const teacherName = utils.escapeHtml(dNum(header.teacher !== undefined ? header.teacher : 'أ. محمد عبدالله جمعة'));
    const principalName = utils.escapeHtml(dNum(header.principal || ''));
    const sigCellsHtml = [];
    if (includeTeacher) sigCellsHtml.push('<td><div>معلم المادة</div><div>' + teacherName + '</div></td>');
    if (includePrincipal) sigCellsHtml.push('<td><div>مدير المدرسة</div><div>' + principalName + '</div></td>');
    const sigTableHtml = sigCellsHtml.length
      ? '<table class="a4-doc-sig-tbl" dir="rtl"><tr>' + sigCellsHtml.join('') + '</tr></table>'
      : '';

    const docBodyContent = `
      ${dynamicFontCss}
      ${includeRibbons ? '<img src="assets/img/exam_top_ribbon.png" alt="" class="a4-doc-top-ribbon" onerror="this.style.display=\'none\'">' : ''}
      ${headerBlockHtml}
      ${studentBoxHtml}

      ${instHtml}
      ${sectionsHtml || '<div style="text-align:center; padding:32px; color:#64748b;">لا توجد أسئلة مضافة للاختبار بعد.</div>'}

      <div class="a4-doc-closing">
        <div class="a4-doc-blessing">انتهت الأسئلة &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; مع خالص الدعوات بالتوفيق والنجاح</div>
        ${sigTableHtml}
        ${includeRibbons ? '<img src="assets/img/exam_bottom_ribbon.png" alt="جيل ينتج المعرفة" class="a4-doc-bot-ribbon" onerror="this.style.display=\'none\'">' : ''}
        <div class="a4-page-footer-num a4-closing-footer-num">صفحة ${dNum(pagePlan.examPages || 1)}</div>
      </div>
      ${answerKeyHtml}
    `;

    if (!o.forPrint) {
      const borderStyle = includeBorder ? '' : ' style="border:none !important; outline:none !important; box-shadow:none !important;"';
      return '<div class="a4-paper-sheet a4-doc-sheet" dir="rtl" lang="ar"' + borderStyle + '>' + docBodyContent + '</div>';
    }

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>${utils.escapeHtml(dNum(header.examTitle || 'اختبار الرياضيات'))}</title>
<link rel="stylesheet" href="assets/vendor/katex/katex.min.css">
<style>
  .katex, .sec-math .katex, .ltr-math .katex { direction: ltr !important; unicode-bidi: isolate !important; font-style: normal !important; font-weight: 400 !important; font-family: KaTeX_Main, 'Times New Roman', serif !important; vertical-align: middle !important; }
  .ar-frac { display: inline-flex !important; flex-direction: column !important; align-items: center !important; vertical-align: middle !important; line-height: 1.05 !important; margin: 0 3px !important; font-weight: 700 !important; font-size: 0.92em !important; }
  .ar-frac-num { display: block !important; padding: 0 3px 1.5px 3px !important; border-bottom: 1.4px solid #000 !important; text-align: center !important; }
  .ar-frac-den { display: block !important; padding: 1.5px 3px 0 3px !important; text-align: center !important; }
  .ar-mixed { display: inline-flex !important; flex-direction: row !important; direction: rtl !important; align-items: center !important; vertical-align: middle !important; white-space: nowrap !important; unicode-bidi: isolate !important; gap: 3px !important; margin: 0 3px !important; }
  .ar-mixed-whole { display: inline-block !important; font-weight: 700 !important; font-size: 1.08em !important; line-height: 1 !important; }
  .sec-exp { font-size: 0.72em !important; font-weight: 700 !important; font-style: normal !important; vertical-align: super !important; line-height: 0 !important; }
  .sec-matrix-container { display: inline-flex; align-items: stretch; vertical-align: middle; margin: 0 4px; direction: ltr !important; unicode-bidi: isolate; font-family: 'Cambria Math', 'Times New Roman', serif; line-height: 1.2; }
  .sec-det-container { border-left: 1.8px solid #000; border-right: 1.8px solid #000; padding: 2px 6px; }
  .sec-bracket-container { border-left: 1.8px solid #000; border-right: 1.8px solid #000; position: relative; padding: 2px 6px; }
  .sec-matrix-table { display: inline-flex; flex-direction: column; justify-content: center; gap: 3px; padding: 1px; }
  .sec-matrix-row { display: flex; justify-content: space-around; gap: 10px; }
  .sec-matrix-cell { min-width: 16px; text-align: center; font-size: 0.95em; white-space: nowrap; }
  @page { size: A4 portrait; margin: ${fontCfg.marginMm}mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Arial', 'Tahoma', 'Segoe UI', sans-serif; direction: rtl; text-align: right; background: #fff; color: #000; font-size: 13px; line-height: 1.58; word-spacing: 0.04em; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page-frame-fixed { position: fixed; top: 0; right: 0; bottom: 0; left: 0; border: 2px solid #000; box-shadow: inset 0 0 0 2px #fff, inset 0 0 0 3.2px #000; pointer-events: none; z-index: 9999; ${includeBorder ? '' : 'display:none !important;'} }
  .print-body-wrap { padding: ${Math.max(2, fontCfg.padMm)}mm ${fontCfg.padMm}mm; }
  .a4-page-guide { display: none !important; }
  .a4-doc-top-ribbon { width: 100%; max-height: 36px; display: block; object-fit: cover; margin-bottom: 3px; }
  .a4-doc-hdr-tbl { width: 100%; border-collapse: collapse; border-bottom: 3px solid #3F9E35; margin-bottom: 6px; }
  .a4-doc-hdr-tbl td { border: none; padding: 3px 6px 6px 6px; vertical-align: middle; }
  .a4-doc-hdr-right { width: 35%; text-align: center; font-weight: 700; font-size: 11.5px; line-height: 1.42; }
  .a4-doc-hdr-mid { width: 41%; text-align: center; }
  .a4-doc-hdr-left { width: 24%; text-align: center; }
  .a4-doc-moe-logo { max-height: 48px; width: auto; display: block; margin: 0 auto 3px auto; }
  .a4-doc-school-logo { max-width: 118px; max-height: 76px; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; }
  .a4-doc-title { font-size: 14px; font-weight: 800; color: #000; }
  .a4-doc-sub { font-size: 11px; color: #1e293b; font-weight: 600; margin-top: 2px; }
  .a4-doc-stu-tbl { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  .a4-doc-stu-tbl td { border: 1px solid #000; padding: 4px 8px; font-size: 12px; }
  .a4-doc-stu-lbl { width: 14%; background: #ffffff; font-weight: 800; text-align: center; }
  .a4-doc-stu-fill { width: 67%; text-align: right; font-weight: 700; }
  .a4-doc-score-top { width: 19%; background: #ffffff; font-weight: 800; text-align: center; font-size: 11.5px; padding: 3px 6px; border: 1px solid #000; }
  .a4-doc-score-val { width: 19%; font-weight: 800; text-align: center; font-size: 13px; padding: 3px 6px; border: 1px solid #000; }
  .a4-inst-box { background: #ffffff; border: 1px solid #64748b; border-right: 3px solid #000000; padding: 4px 8px; margin-bottom: 6px; font-size: 11px; }
  .a4-sec { margin-bottom: 8px; }
  .a4-doc-sec-bar { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 7px 0 4px 0; break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
  .a4-doc-sec-title { flex: 1; text-align: right; font-weight: 800; font-size: 16px; color: #000; }
  .a4-doc-sec-title-txt { display: inline-block; border-bottom: 2px solid #000000; padding-bottom: 2px; }
  .a4-doc-score-box { width: 19%; min-width: 110px; border-collapse: collapse; flex-shrink: 0; break-inside: avoid; page-break-inside: avoid; }
  .a4-doc-score-blank { display: inline-block; min-width: 28px; }
  .a4-doc-mcq-tbl, .a4-doc-tf-tbl, .a4-doc-es-tbl, .a4-doc-match-tbl { width: 100%; border-collapse: collapse; margin-bottom: 6px; border: 1.2px solid #000; }
  tbody.a4-q-pair { break-inside: avoid; }
  .a4-doc-mcq-tbl td, .a4-doc-tf-tbl td, .a4-doc-tf-tbl th, .a4-doc-es-tbl td, .a4-doc-match-tbl td, .a4-doc-match-tbl th { border: 1px solid #000; padding: 3px 5px; font-size: 10.5px; vertical-align: middle; }
  .a4-doc-match-tbl { break-inside: avoid; }
  .a4-doc-match-tbl th { background: #ffffff; font-weight: 800; text-align: center; }
  .a4-doc-match-tbl th.a4-doc-m-prompt { text-align: right; }
  .a4-doc-m-num { width: 5%; text-align: center; font-weight: 800; }
  .a4-doc-m-right { width: 40%; text-align: right; font-weight: 700; color: #000; }
  .a4-doc-m-mid { width: 10%; text-align: center; font-weight: 700; white-space: nowrap; }
  .a4-doc-m-let { width: 5%; text-align: center; font-weight: 800; }
  .a4-doc-m-left { width: 40%; text-align: right; font-weight: 700; color: #000; }
  .a4-doc-num { width: 5.5%; text-align: center; font-weight: 800; background: #fff; }
  .a4-doc-prompt { width: 94.5%; background: #ffffff; font-weight: 700; text-align: right; vertical-align: top; }
  .a4-doc-mcq-let { width: 4.5%; text-align: center; font-weight: 800; background: #fff; }
  .a4-doc-mcq-opt { width: 19.1%; text-align: right; font-weight: 700; color: #000; background: #fff; }
  .a4-doc-tf-tbl th { background: #ffffff; font-weight: 800; text-align: center; }
  .a4-doc-tf-tbl tr { break-inside: avoid; }
  .a4-doc-tf-num { width: 8%; text-align: center; font-weight: 800; }
  .a4-doc-tf-stmt { width: 78%; text-align: right; font-weight: 700; color: #000; }
  .a4-doc-tf-ans { width: 14%; text-align: center; font-weight: 700; white-space: nowrap; }
  .a4-doc-es-num { width: 8%; text-align: center; font-weight: 800; background: #fff; }
  .a4-doc-es-prompt { width: 92%; background: #ffffff; font-weight: 700; text-align: right; vertical-align: top; }
  .a4-doc-es-sol { width: 92%; background: #fff; vertical-align: top; padding: 5px 8px; }
  .a4-doc-es-dot { border-bottom: 1px dotted #475569; height: 22px; margin-top: 2px; font-size: 11.5px; font-weight: 700; color: #000; }
  .a4-q-fig { text-align: center; margin: 4px auto 2px auto; padding: 2px 4px; border: none; border-radius: 4px; background: transparent; display: block; width: fit-content; max-width: 94%; cursor: zoom-in; }
  @media screen { .a4-q-fig { position: relative; } .a4-q-fig::after { content: '🔍'; position: absolute; top: 0; left: 0; font-size: 11px; line-height: 1; opacity: .75; pointer-events: none; } }
  @media print { .a4-q-fig { cursor: default; } }
  .a4-q-fig img { max-width: 230px; max-height: 105px; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; }
  .a4-q-fig.a4-q-fig-tf img { max-width: 170px; max-height: 78px; }
  .a4-q-fig-cap { font-size: 11px; color: #000; font-weight: 700; margin-top: 2px; }
  .a4-doc-closing { break-inside: avoid; margin-top: 10px; }
  .a4-doc-blessing { text-align: center; font-weight: 800; font-size: 13px; margin-bottom: 6px; }
  .a4-doc-sig-tbl { width: 100%; border-collapse: collapse; border: none; margin-bottom: 6px; }
  .a4-doc-sig-tbl td { width: 50%; border: none; text-align: center; font-weight: 700; font-size: 12px; padding: 2px 6px; }
  .a4-doc-bot-ribbon { width: 100%; max-height: 28px; display: block; object-fit: contain; }
  .a4-page-break { page-break-before: always; break-before: page; border: none !important; margin: 0 !important; height: 0 !important; }
  .a4-page-divider::after { display: none !important; }
  .a4-next-page-hint { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 800; font-size: 10.5px; line-height: 1.15; color: #000000; background: #ffffff; padding: 2px 4px 0 4px; margin: 1px 0 0 0; break-inside: avoid; page-break-inside: avoid; break-before: avoid; page-break-before: avoid; }
  .a4-hint-side { flex: 1; }
  .a4-page-num-lbl { flex: 1; text-align: center; font-weight: 900; font-size: 11.5px; color: #000000; }
  .a4-hint-next { flex: 1; text-align: left; }
  .a4-page-footer-num { text-align: center; font-weight: 900; font-size: 11.5px; line-height: 1.15; color: #000000; background: #ffffff; margin-top: 4px; break-inside: avoid; page-break-inside: avoid; }
  .a4-ak-header { text-align: center; font-size: 15px; font-weight: 800; color: #047857; border: 2px solid #047857; background: #ecfdf5; padding: 7px; margin-bottom: 8px; }
  .a4-ak-tbl { width: 100%; border-collapse: collapse; }
  .a4-ak-tbl th, .a4-ak-tbl td { border: 1px solid #6ee7b7; padding: 4px 7px; font-size: 11.5px; }
  .a4-ak-tbl th { background: #d1fae5; color: #065f46; }
  .a4-c-num { width: 38px; text-align: center; font-weight: 800; color: #1e3a8a; }
  .a4-ak-ans { color: #065f46; font-weight: 600; }
  .a4-ak-total { margin-top: 8px; text-align: left; font-weight: 800; color: #1e3a8a; }
  /* صياغة الأسس والقوى الرياضية (الأس دائماً في أعلى يسار الأساس بالأرقام المشرقية) */
  .ar-pow {
    display: inline-flex !important;
    flex-direction: row !important;
    direction: rtl !important;
    align-items: flex-start !important;
    unicode-bidi: isolate !important;
    vertical-align: baseline !important;
    margin: 0 2px !important;
    line-height: 1 !important;
    position: relative !important;
  }
  .ar-base {
    display: inline-block !important;
    font-family: inherit !important;
    font-size: 1em !important;
    line-height: 1.15 !important;
  }
  .ar-exp {
    display: inline-block !important;
    font-size: 0.62em !important;
    font-weight: 800 !important;
    line-height: 1 !important;
    font-family: inherit !important;
    transform: translateY(-0.48em) !important;
    position: relative !important;
    top: -0.1em !important;
    margin-right: 2px !important;
    margin-left: 1px !important;
    color: inherit !important;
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
</style>
</head>
<body>
  <div class="page-frame-fixed"></div>
  <div class="print-body-wrap"><div class="a4-doc-sheet">${docBodyContent}</div></div>
  <script>
  (function () {
    var TARGET_P = ${(typeof fontCfg.targetPages === 'number' && fontCfg.targetPages >= 2) ? fontCfg.targetPages : 0};
    var BASE_MARGIN_MM = ${fontCfg.marginMm};
    var BASE_PAD_MM = ${Math.max(2, fontCfg.padMm)};
    var IS_ALL = ${fontCfg.mathFontScope === 'all' ? 'true' : 'false'};
    var ORIG_MATH_PT = ${baseFontCfg.mathFontSize};
    var ORIG_GAP_PX = ${baseFontCfg.gapPx};
    var INIT_SCALE = ${fontCfg.scale || 1.0};
    var ORIG_BOLD = ${fontCfg.isBold ? 'true' : 'false'};
    var ORIG_COLOR = '${fontCfg.mathFontColor || '#000000'}';
    var BASE_MATH_PT = ${fontCfg.mathFontSize};
    var BASE_BODY_PX = ${fontCfg.bodyFontPx || Math.max(7.2, Math.round(11.5 * (fontCfg.fontScale || 1) * 10) / 10)};
    var BASE_GAP_PX = ${fontCfg.gapPx};
    var BASE_PAD_PX = ${fontCfg.padPx !== undefined ? fontCfg.padPx : 5};
    var BASE_LH = ${fontCfg.lineHeight || 1.48};
    var BASE_DOT_H = ${fontCfg.essayDotH || 22};
    var BASE_FIG_S = ${fontCfg.figScale || 1.0};
    var BASE_HDR_S = ${fontCfg.hdrScale || 1.0};
    var IS_SEC_NUMS = ${isSec ? 'true' : 'false'};

    function toStageDigits(n) {
      var s = String(n);
      if (IS_SEC_NUMS) return s;
      var e = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
      return s.replace(/\\d/g, function (d) { return e[Number(d)] || d; });
    }

    function updateHeaderPagePhrase(pagesCount) {
      var n = Math.max(1, Math.round(Number(pagesCount) || 1));
      var phrase = (n === 1) ? 'الأسئلة في صفحة واحدة' : ((n === 2) ? 'الأسئلة في صفحتين' : ((n <= 10) ? ('الأسئلة في ' + toStageDigits(n) + ' صفحات') : ('الأسئلة في ' + toStageDigits(n) + ' صفحة')));
      var els = document.querySelectorAll('.a4-hdr-pages-phrase');
      for (var i = 0; i < els.length; i++) els[i].textContent = phrase;
    }

    function measurePxPerMm() {
      var probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;width:100mm;height:100mm;top:-9999px;';
      document.body.appendChild(probe);
      var h = probe.getBoundingClientRect().height || 377.95;
      document.body.removeChild(probe);
      return h / 100;
    }

    function simulateExamPages(pageH) {
      var sheet = document.querySelector('.a4-doc-sheet');
      if (!sheet) return { pages: 1, lastUsed: 0, wrapNodes: [] };
      var blocks = [];
      var stopEl = sheet.querySelector('.a4-ak-break, .a4-ak-header');
      function isBeforeStop(el) {
        if (!stopEl || !el) return true;
        return !!(el.compareDocumentPosition(stopEl) & Node.DOCUMENT_POSITION_FOLLOWING);
      }
      var sel = '.a4-doc-top-ribbon, .a4-doc-custom-hdr, .a4-doc-hdr-tbl, .a4-doc-stu-tbl, .a4-inst-box, .a4-doc-sec-bar, .a4-doc-mcq-tbl, .a4-doc-tf-tbl thead, .a4-doc-tf-tbl tbody tr, .a4-doc-match-tbl, .a4-doc-es-tbl, .a4-doc-closing, .a4-page-break';
      var nodes = sheet.querySelectorAll(sel);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n === stopEl || !isBeforeStop(n)) break;
        if (n.classList && n.classList.contains('a4-page-break')) {
          blocks.push({ node: n, isBreak: true, h: 0, mb: 0 });
          continue;
        }
        var cs = window.getComputedStyle(n);
        var h = n.getBoundingClientRect().height;
        var mb = parseFloat(cs.marginBottom) || 0;
        var mt = parseFloat(cs.marginTop) || 0;
        if (h > 0) blocks.push({ node: n, isBreak: false, h: h + mt, mb: mb, keepNext: n.classList.contains('a4-doc-sec-bar'), isClosing: n.classList.contains('a4-doc-closing') });
      }
      var pages = 1, used = 0, lastQPage = 1;
      var wrapNodes = [];
      var hadBreakJustBefore = false;
      for (var b = 0; b < blocks.length; b++) {
        var bl = blocks[b];
        if (bl.isBreak) { pages++; used = 0; hadBreakJustBefore = true; continue; }
        var extraNext = (bl.keepNext && b + 1 < blocks.length && !blocks[b + 1].isBreak) ? Math.min(blocks[b + 1].h, pageH * 0.45) : 0;
        var hintRes = (!bl.isClosing && !hadBreakJustBefore) ? 26 : 0;
        if (used > 20 && used + bl.h + extraNext + hintRes > pageH) {
          pages++;
          used = 0;
          if (!hadBreakJustBefore && !bl.isClosing) {
            wrapNodes.push(bl.node);
          }
        }
        hadBreakJustBefore = false;
        if (!bl.isClosing) lastQPage = pages;
        used += bl.h + bl.mb;
      }
      return { pages: pages, lastQPage: lastQPage, lastUsed: used, wrapNodes: wrapNodes };
    }

    function insertPrintTransitions(wrapNodes) {
      if (!wrapNodes || !wrapNodes.length) return;
      for (var i = 0; i < wrapNodes.length; i++) {
        var target = wrapNodes[i];
        if (!target || !target.parentNode) continue;
        var hint = document.createElement('div');
        hint.className = 'a4-next-page-hint';
        hint.innerHTML = '<span class="a4-hint-side"></span><span class="a4-page-num-lbl">صفحة ' + toStageDigits(i + 1) + '</span><span class="a4-hint-next">انتقل للصفحة التالية ◀</span>';
        var brk = document.createElement('div');
        brk.className = 'a4-page-break';
        if (target.tagName === 'TR') {
          var tbody = target.parentNode;
          var tbl = tbody && tbody.parentNode;
          if (tbl && tbl.classList && tbl.classList.contains('a4-doc-tf-tbl') && tbl.parentNode) {
            var newTbl = document.createElement('table');
            newTbl.className = tbl.className;
            newTbl.setAttribute('dir', 'rtl');
            var origHead = tbl.querySelector('thead');
            if (origHead) newTbl.appendChild(origHead.cloneNode(true));
            var newTbody = document.createElement('tbody');
            while (target) {
              var nxt = target.nextElementSibling;
              newTbody.appendChild(target);
              target = nxt;
            }
            newTbl.appendChild(newTbody);
            tbl.parentNode.insertBefore(hint, tbl.nextSibling);
            tbl.parentNode.insertBefore(brk, hint.nextSibling);
            tbl.parentNode.insertBefore(newTbl, brk.nextSibling);
          }
        } else {
          target.parentNode.insertBefore(hint, target);
          target.parentNode.insertBefore(brk, target);
        }
      }
    }

    function applyLiveScale(s) {
      var styleEl = document.getElementById('raed-live-fit-css');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'raed-live-fit-css';
        document.head.appendChild(styleEl);
      }
      var gapRef = Math.min(ORIG_GAP_PX || 12, 14);
      var bodyPx, mathPt, gapPx, padPx, lh, dotH, figS, hdrS;
      if (s <= 1.0) {
        var tDown = Math.max(0, Math.min(1, (1.0 - s) / 0.75));
        bodyPx = Math.round((13.2 - 3.4 * tDown) * 10) / 10;
        mathPt = Math.max(7.2, Math.min(24.0, Math.round(ORIG_MATH_PT * Math.pow(s, 0.54) * 10) / 10));
        gapPx = Math.round((gapRef - (gapRef - 3.6) * tDown) * 10) / 10;
        padPx = Math.round((6.0 - 2.6 * tDown) * 10) / 10;
        lh = Math.round((1.58 - 0.22 * tDown) * 100) / 100;
        dotH = Math.round((22 - 10 * tDown) * 10) / 10;
        figS = Math.round((1.0 - 0.12 * tDown) * 100) / 100;
        hdrS = Math.round((1.0 - 0.44 * tDown) * 100) / 100;
      } else {
        bodyPx = Math.min(24.0, Math.round(13.2 * Math.pow(s, 0.84) * 10) / 10);
        mathPt = Math.min(24.0, Math.round(ORIG_MATH_PT * Math.pow(s, 0.80) * 10) / 10);
        gapPx = Math.min(34.0, Math.round(Math.max(8, gapRef) * Math.pow(s, 0.90) * 10) / 10);
        padPx = Math.min(12.0, Math.round(6.0 * Math.pow(s, 0.55) * 10) / 10);
        lh = Math.min(1.96, Math.round(1.58 * Math.pow(s, 0.25) * 100) / 100);
        dotH = Math.min(38.0, Math.round(22 * Math.pow(s, 0.70) * 10) / 10);
        figS = Math.min(1.42, Math.round(Math.pow(s, 0.55) * 100) / 100);
        hdrS = 1.0;
      }
      var qTxtDecl = IS_ALL ? ('font-size:' + mathPt + 'pt !important;') : ('font-size:' + bodyPx + 'px !important;');
      var secTitleCss = IS_ALL ? ((mathPt + 3) + 'pt') : ((bodyPx + 3) + 'px');
      var qWeightCss = ORIG_BOLD ? '700' : '400';
      styleEl.textContent = [
        '.a4-doc-sheet .a4-doc-mcq-tbl td, .a4-doc-sheet .a4-doc-tf-tbl td, .a4-doc-sheet .a4-doc-tf-tbl th, .a4-doc-sheet .a4-doc-match-tbl td, .a4-doc-sheet .a4-doc-match-tbl th, .a4-doc-sheet .a4-doc-es-tbl td { ' + qTxtDecl + ' padding:' + padPx + 'px 8px !important; line-height:' + lh + ' !important; word-spacing:0.04em !important; color:' + ORIG_COLOR + ' !important; }',
        '.a4-doc-sheet .a4-doc-mcq-opt, .a4-doc-sheet .a4-doc-tf-stmt, .a4-doc-sheet .a4-doc-m-right, .a4-doc-sheet .a4-doc-m-left { font-weight:' + qWeightCss + ' !important; color:' + ORIG_COLOR + ' !important; }',
        '.a4-doc-sheet .a4-doc-sec-title { font-size:' + secTitleCss + ' !important; color:' + ORIG_COLOR + ' !important; font-weight:800 !important; }',
        '.a4-doc-sheet .a4-doc-sec-title-txt { display:inline-block; border-bottom:2px solid ' + ORIG_COLOR + ' !important; padding-bottom:2px; }',
        '.a4-doc-sheet .a4-doc-es-tbl .a4-doc-es-dot { color:' + ORIG_COLOR + ' !important; font-weight:700 !important; }',
        '.a4-doc-sheet .katex, .a4-doc-sheet .sec-math, .a4-doc-sheet .ltr-math, .a4-doc-sheet .ar-pow, .a4-doc-sheet .sec-pow, .a4-doc-sheet .ar-mixed { font-size:' + mathPt + 'pt !important; }',
        '.a4-doc-sheet .ar-frac { font-size:' + Math.max(6.8, Math.round(mathPt * 0.84 * 10) / 10) + 'pt !important; line-height:1.0 !important; margin:0 2px !important; }',
        '.a4-doc-sheet .a4-doc-mcq-tbl, .a4-doc-sheet .a4-doc-tf-tbl, .a4-doc-sheet .a4-doc-es-tbl, .a4-doc-sheet .a4-doc-match-tbl { margin-bottom:' + gapPx + 'px !important; }',
        '.a4-doc-sheet .a4-doc-es-dot { height:' + dotH + 'px !important; }',
        '.a4-doc-sheet .a4-q-fig img { max-width:' + Math.round(230 * figS) + 'px !important; max-height:' + Math.round(105 * figS) + 'px !important; }',
        '.a4-doc-sheet .a4-q-fig.a4-q-fig-tf img { max-width:' + Math.round(170 * figS) + 'px !important; max-height:' + Math.round(78 * figS) + 'px !important; }',
        '.a4-doc-sheet .a4-doc-school-logo { max-height:' + Math.max(30, Math.round(74 * hdrS)) + 'px !important; }',
        '.a4-doc-sheet .a4-doc-moe-logo { max-height:' + Math.max(20, Math.round(46 * hdrS)) + 'px !important; }',
        '.a4-doc-sheet .a4-doc-top-ribbon { max-height:' + Math.max(14, Math.round(34 * hdrS)) + 'px !important; }',
        '.a4-doc-sheet .a4-doc-bot-ribbon { max-height:' + Math.max(12, Math.round(28 * hdrS)) + 'px !important; }'
      ].join('\\n');
    }

    function runFit() {
      var pxPerMm = measurePxPerMm();
      var pageH = (297 - 2 * BASE_MARGIN_MM - 2 * BASE_PAD_MM) * pxPerMm - 28;
      var curScale = INIT_SCALE || 1.0;
      applyLiveScale(curScale);
      var res = simulateExamPages(pageH);
      if (TARGET_P >= 2) {
        var lo = 0.25, hi = 2.40;
        if (res.pages > TARGET_P) {
          hi = curScale;
          lo = curScale;
          for (var step = 0; step < 14 && res.pages > TARGET_P; step++) {
            hi = lo;
            lo = Math.max(0.25, lo * 0.86);
            applyLiveScale(lo);
            res = simulateExamPages(pageH);
            if (lo <= 0.25) break;
          }
        } else {
          lo = curScale;
          hi = curScale;
          for (var g = 0; g < 14; g++) {
            var up = Math.min(2.40, lo * 1.12);
            applyLiveScale(up);
            var upRes = simulateExamPages(pageH);
            if (upRes.pages <= TARGET_P) {
              lo = up;
              res = upRes;
              if (lo >= 2.39) { hi = lo; break; }
            } else {
              hi = up;
              break;
            }
          }
        }
        if (hi > lo + 0.002) {
          for (var b = 0; b < 16; b++) {
            var mid = (lo + hi) / 2;
            applyLiveScale(mid);
            var mr = simulateExamPages(pageH);
            if (mr.pages <= TARGET_P && (mr.pages < TARGET_P || mr.lastUsed <= pageH * 0.98)) {
              lo = mid;
            } else {
              hi = mid;
            }
          }
        }
        curScale = lo;
        applyLiveScale(curScale);
        res = simulateExamPages(pageH);
        for (var guard = 0; guard < 4 && res.pages > TARGET_P && curScale > 0.25; guard++) {
          curScale = Math.max(0.25, curScale * 0.98);
          applyLiveScale(curScale);
          res = simulateExamPages(pageH);
        }
        if (res.pages === TARGET_P && res.lastUsed < pageH - 18) {
          var sheetEl = document.querySelector('.a4-doc-sheet');
          var closingEl = sheetEl && sheetEl.querySelector('.a4-doc-closing');
          if (closingEl) {
            var slackPx = Math.max(0, (pageH - 14) - res.lastUsed);
            var allTables = sheetEl.querySelectorAll('.a4-doc-mcq-tbl, .a4-doc-es-tbl, .a4-doc-match-tbl');
            var pageStartLimit = res.wrapNodes && res.wrapNodes.length ? res.wrapNodes[res.wrapNodes.length - 1].getBoundingClientRect().top : -1e9;
            var lastPageDots = [];
            var lastPageTbls = [];
            for (var ti = 0; ti < allTables.length; ti++) {
              if (allTables[ti].getBoundingClientRect().top >= pageStartLimit - 5) {
                lastPageTbls.push(allTables[ti]);
                var ds = allTables[ti].querySelectorAll('.a4-doc-es-dot');
                for (var di = 0; di < ds.length; di++) lastPageDots.push(ds[di]);
              }
            }
            var usedSlack = 0;
            if (lastPageDots.length) {
              var perDot = Math.min(12, Math.floor((slackPx * 0.35) / lastPageDots.length));
              if (perDot > 0) {
                var baseDotH = parseFloat(window.getComputedStyle(lastPageDots[0]).height) || 16;
                for (var d2 = 0; d2 < lastPageDots.length; d2++) {
                  lastPageDots[d2].style.setProperty('height', (baseDotH + perDot) + 'px', 'important');
                }
                usedSlack += perDot * lastPageDots.length;
              }
            }
            if (lastPageTbls.length) {
              var perTbl = Math.min(10, Math.floor((slackPx * 0.25) / lastPageTbls.length));
              if (perTbl > 0) {
                var baseMb = parseFloat(window.getComputedStyle(lastPageTbls[0]).marginBottom) || 6;
                for (var t2 = 0; t2 < lastPageTbls.length; t2++) {
                  lastPageTbls[t2].style.setProperty('margin-bottom', (baseMb + perTbl) + 'px', 'important');
                }
                usedSlack += perTbl * lastPageTbls.length;
              }
            }
            var remClose = Math.max(0, slackPx - usedSlack);
            var curCloseMt = parseFloat(window.getComputedStyle(closingEl).marginTop) || 8;
            if (remClose > 2) {
              closingEl.style.setProperty('margin-top', Math.round(curCloseMt + remClose) + 'px', 'important');
            }
            var afterAnchor = simulateExamPages(pageH);
            if (afterAnchor.pages > TARGET_P) {
              closingEl.style.setProperty('margin-top', Math.max(8, Math.round(curCloseMt + remClose * 0.5)) + 'px', 'important');
              res = simulateExamPages(pageH);
            } else {
              res = afterAnchor;
            }
          }
        }
      }
      insertPrintTransitions(res.wrapNodes);
      var allHints = document.querySelectorAll('.a4-next-page-hint .a4-page-num-lbl');
      for (var hiIdx = 0; hiIdx < allHints.length; hiIdx++) {
        allHints[hiIdx].textContent = 'صفحة ' + toStageDigits(hiIdx + 1);
      }
      var closeFooter = document.querySelector('.a4-closing-footer-num');
      if (closeFooter) closeFooter.textContent = 'صفحة ' + toStageDigits(res.pages || 1);
      var akFooter = document.querySelector('.a4-ak-footer-num');
      if (akFooter) akFooter.textContent = 'صفحة ' + toStageDigits((res.pages || 1) + 1);
      updateHeaderPagePhrase(res.pages);
      window.__RAED_FIT_DONE = { pages: res.pages, targetP: TARGET_P, fillPct: Math.round((res.lastUsed / Math.max(1, pageH)) * 100), scale: Math.round(curScale * 100) / 100 };
      if (window.__RAED_AUTO_PRINT && !window.__RAED_PRINTED) {
        window.__RAED_PRINTED = true;
        setTimeout(function () { window.print(); }, 60);
      }
    }

    function waitImgsThenFit() {
      var imgs = document.querySelectorAll('img');
      var pending = 0;
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        runFit();
      }
      for (var i = 0; i < imgs.length; i++) {
        if (!imgs[i].complete) {
          pending++;
          imgs[i].addEventListener('load', function () { if (--pending <= 0) finish(); });
          imgs[i].addEventListener('error', function () { if (--pending <= 0) finish(); });
        }
      }
      if (pending === 0) finish();
      else setTimeout(finish, 1500);
    }

    if (document.readyState === 'complete') waitImgsThenFit();
    else window.addEventListener('load', waitImgsThenFit);
  })();
  </script>
</body>
</html>`;
  }

  // ========================================================================
  // Pure-JS Offline OOXML (.docx) ZIP (Store + CRC32) Builder
  // ========================================================================
  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const buf = Buffer.from(str, 'utf8');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }

  function createZipStore(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(function (file) {
      const nameBytes = encodeUtf8(file.name);
      const dataBytes = typeof file.content === 'string' ? encodeUtf8(file.content) : file.content;
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      const cd = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cd.set(nameBytes, 46);
      centralParts.push(cd);

      offset += lh.length + dataBytes.length;
    });

    let cdSize = 0;
    centralParts.forEach(function (p) { cdSize += p.length; });

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + cdSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    localParts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    centralParts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return out;
  }

  function wRun(text, opts) {
    const utils = getUtils();
    const o = Object.assign({
      sizePt: 14,
      bold: false,
      italic: false,
      underline: false,
      color: '000000',
      sup: false,
      isSecondary: false,
      ltr: false,
      fontAscii: '',
      fontCs: '',
      mathFontCfg: null
    }, opts || {});
    let textStr = String(text || '');
    // استخراج الكسور والجذور الحقيقية لتحويلها إلى معادلات OMML أصلية قابلة للتحرير في Word (.docx)
    const ommlNodes = [];
    const stashOmmlFrac = function (numStr, denStr, leadSign) {
      const idx = ommlNodes.length;
      ommlNodes.push({ kind: 'frac', num: String(numStr || '').trim(), den: String(denStr || '').trim(), sign: leadSign || '' });
      return '___OMMLNODE' + idx + '___';
    };
    const stashOmmlRad = function (radStr, degStr) {
      const idx = ommlNodes.length;
      ommlNodes.push({ kind: 'rad', rad: String(radStr || '').trim(), deg: String(degStr || '').trim() });
      return '___OMMLNODE' + idx + '___';
    };
    const stashOmmlBar = function (exprStr) {
      const idx = ommlNodes.length;
      ommlNodes.push({ kind: 'bar', expr: String(exprStr || '').trim() });
      return '___OMMLNODE' + idx + '___';
    };
    const stashOmmlVec = function (exprStr) {
      const idx = ommlNodes.length;
      ommlNodes.push({ kind: 'vec', expr: String(exprStr || '').trim() });
      return '___OMMLNODE' + idx + '___';
    };
    const _extractBalancedBraceArg = function (str, openBraceIdx) {
      let p = openBraceIdx + 1;
      let depth = 1;
      while (p < str.length && depth > 0) {
        if (str[p] === '{') depth++;
        else if (str[p] === '}') depth--;
        p++;
      }
      return depth === 0 ? { text: str.slice(openBraceIdx + 1, p - 1), nextIdx: p } : null;
    };
    const _extractBalancedTexFracs = function (texStr) {
      let s = String(texStr || '');
      let guard = 0;
      while (/\\d?frac\s*\{/.test(s) && guard < 20) {
        guard++;
        const m = /(-)?\\d?frac\s*\{/.exec(s);
        if (!m) break;
        const startIdx = m.index;
        const sign = m[1] || '';
        const numArg = _extractBalancedBraceArg(s, startIdx + m[0].length - 1);
        if (!numArg) break;
        let p = numArg.nextIdx;
        while (p < s.length && /\s/.test(s[p])) p++;
        if (s[p] !== '{') break;
        const denArg = _extractBalancedBraceArg(s, p);
        if (!denArg) break;
        const numClean = utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(numArg.text) : numArg.text;
        const denClean = utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(denArg.text) : denArg.text;
        const tok = stashOmmlFrac(numClean, denClean, sign);
        s = s.slice(0, startIdx) + tok + s.slice(denArg.nextIdx);
      }
      guard = 0;
      while (/\\sqrt(?:\[[^\]]+\])?\s*\{/.test(s) && guard < 20) {
        guard++;
        const rm = /\\sqrt(?:\[([^\]]+)\])?\s*\{/.exec(s);
        if (!rm) break;
        const radArg = _extractBalancedBraceArg(s, rm.index + rm[0].length - 1);
        if (!radArg) break;
        const degClean = rm[1] ? (utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(rm[1]) : rm[1]) : '';
        const radClean = utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(radArg.text) : radArg.text;
        const rtok = stashOmmlRad(radClean, degClean);
        s = s.slice(0, rm.index) + rtok + s.slice(radArg.nextIdx);
      }
      guard = 0;
      while (/\\overline\s*\{/.test(s) && guard < 20) {
        guard++;
        const bm = /\\overline\s*\{/.exec(s);
        if (!bm) break;
        const barArg = _extractBalancedBraceArg(s, bm.index + bm[0].length - 1);
        if (!barArg) break;
        const barClean = utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(barArg.text) : barArg.text;
        s = s.slice(0, bm.index) + stashOmmlBar(barClean) + s.slice(barArg.nextIdx);
      }
      guard = 0;
      while (/\\(?:overrightarrow|vec)\s*\{/.test(s) && guard < 20) {
        guard++;
        const vm = /\\(?:overrightarrow|vec)\s*\{/.exec(s);
        if (!vm) break;
        const vecArg = _extractBalancedBraceArg(s, vm.index + vm[0].length - 1);
        if (!vecArg) break;
        const vecClean = utils && utils.latexToReadableUnicode ? utils.latexToReadableUnicode(vecArg.text) : vecArg.text;
        s = s.slice(0, vm.index) + stashOmmlVec(vecClean) + s.slice(vecArg.nextIdx);
      }
      return s;
    };
    // Convert $...$ LaTeX blocks (3S calculus/logs/trig/conics/geometry) cleanly to Unicode/OMML before DOCX XML run building
    if (utils && utils.latexToReadableUnicode && (textStr.indexOf('$') !== -1 || textStr.indexOf('\\(') !== -1 || textStr.indexOf('\\[') !== -1)) {
      const fmtWordTex = function (tex) {
        const preFrac = _extractBalancedTexFracs(tex);
        const u = utils.latexToReadableUnicode(preFrac);
        return o.isSecondary
          ? ('<span class="sec-math ltr-math" dir="ltr">\u200E' + u + '\u200E</span>')
          : utils.toEasternDigits(u);
      };
      textStr = textStr
        .replace(/\$\$([\s\S]+?)\$\$/g, function (_, tex) { return fmtWordTex(tex); })
        .replace(/\\\[([\s\S]+?)\\\]/g, function (_, tex) { return fmtWordTex(tex); })
        .replace(/\\\(([\s\S]+?)\\\)/g, function (_, tex) { return fmtWordTex(tex); })
        .replace(/(^|[^\\])\$([^\$]+?)\$/g, function (_, pre, tex) { return pre + fmtWordTex(tex); });
    }
    // Normalize LaTeX / legacy / bracket matrices cleanly before Word XML run serialization
    // so formatMathExponents never injects KaTeX HTML/MathML into DOCX XML runs
    const _cleanRowSpan = function (html) {
      return String(html || '')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;|\u00a0/g, '  ')
        .replace(/&minus;|−/g, '-')
        .trim();
    };
    textStr = textStr
      .replace(/\\begin\{(vmatrix|matrix)\}([\s\S]*?)\\end\{\1\}/g, function (_, env, body) {
        const rows = body.trim().split('\\\\').map(function (r) {
          return r.split('&').map(function (c) { return c.trim(); }).join('  ');
        });
        return '| ' + rows.join(' ; ') + ' |';
      })
      .replace(/\\begin\{(bmatrix|pmatrix)\}([\s\S]*?)\\end\{\1\}/g, function (_, env, body) {
        const rows = body.trim().split('\\\\').map(function (r) {
          return r.split('&').map(function (c) { return c.trim(); }).join('  ');
        });
        return '[ ' + rows.join(' ; ') + ' ]';
      })
      .replace(/\|\s*(<span\s+class=["']sec-row["']>[\s\S]*?<\/span>(?:\s*,\s*<span\s+class=["']sec-row["']>[\s\S]*?<\/span>)*)\s*\|/gi, function (_, body) {
        const rows = (body.match(/<span\s+class=["']sec-row["']>[\s\S]*?<\/span>/gi) || []).map(_cleanRowSpan);
        return rows.length ? ('| ' + rows.join(' ; ') + ' |') : _;
      })
      .replace(/<span\s+class=["']sec-brack["']>\[<\/span>\s*([\s\S]*?)\s*<span\s+class=["']sec-brack["']>\]<\/span>/gi, function (_, body) {
        const rowSpans = body.match(/<span\s+class=["']sec-row["']>[\s\S]*?<\/span>/gi);
        if (rowSpans && rowSpans.length) {
          return '[ ' + rowSpans.map(_cleanRowSpan).join(' ; ') + ' ]';
        }
        return '[ ' + _cleanRowSpan(body) + ' ]';
      })
      .replace(/\|\s*\[(\[[^\[\]]+\](?:\s*,\s*\[[^\[\]]+\])*)\]\s*\|/g, function (_, body) {
        const rows = (body.match(/\[([^\[\]]+)\]/g) || []).map(function (r) { return r.slice(1, -1).split(',').map(function (c) { return c.trim(); }).join('  '); });
        return rows.length ? ('| ' + rows.join(' ; ') + ' |') : _;
      })
      .replace(/\[(\[[^\[\]]+\](?:\s*,\s*\[[^\[\]]+\])*)\]/g, function (_, body) {
        const rows = (body.match(/\[([^\[\]]+)\]/g) || []).map(function (r) { return r.slice(1, -1).split(',').map(function (c) { return c.trim(); }).join('  '); });
        return rows.length ? ('[ ' + rows.join(' ; ') + ' ]') : _;
      });
    if (utils && utils.formatMathExponents) {
      textStr = utils.formatMathExponents(textStr, !!o.isSecondary);
    }
    // الثانوي: عزل الأعداد السالبة/العمليات العددية في مدى LTR لمنع انقلاب إشارة السالب
    if (o.isSecondary && utils && utils.isolateSecNumberRuns) {
      textStr = utils.isolateSecNumberRuns(textStr);
    }
    const cleanOmmlSide = function (raw) {
      const subMap = { '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉' };
      const supMap = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','n':'ⁿ','ن':'ⁿ' };
      return String(raw || '')
        .replace(/<sub\b[^>]*>([0-9٠-٩]+)<\/sub>/gi, (_, d) => Array.from(d).map(c => subMap[c] || c).join(''))
        .replace(/<sup\b[^>]*>([0-9٠-٩nن]+)<\/sup>/gi, (_, d) => Array.from(d).map(c => supMap[c] || c).join(''))
        .replace(/<[^>]+>/g, '')
        .trim();
    };
    if (!o.isSecondary) {
      textStr = textStr.replace(/<span\s+class=["']ar-mixed["'][^>]*>\s*<span\s+class=["']ar-frac["'][^>]*>\s*<span\s+class=["']ar-frac-num["'][^>]*>([\s\S]*?)<\/span>\s*<span\s+class=["']ar-frac-den["'][^>]*>([\s\S]*?)<\/span>\s*<\/span>\s*<span\s+class=["']ar-mixed-whole["'][^>]*>([\s\S]*?)<\/span>\s*<\/span>/gi, function (_, n, d, w) {
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), '') + '\u200F ' + cleanOmmlSide(w);
      });
      textStr = textStr.replace(/(-)?<span\s+class=["']ar-frac["'][^>]*>\s*<span\s+class=["']ar-frac-num["'][^>]*>([\s\S]*?)<\/span>\s*<span\s+class=["']ar-frac-den["'][^>]*>([\s\S]*?)<\/span>\s*<\/span>/gi, function (_, neg, n, d) {
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), neg || '');
      });
      if (utils && utils.toEasternDigits) {
        const eastNodes = [];
        let eastStr = utils.toEasternDigits(textStr).replace(/<span\s+class=["']ar-pow["'][^>]*>[\s\S]*?<\/span>|<sup\b[^>]*>[\s\S]*?<\/sup>|<sub\b[^>]*>[\s\S]*?<\/sub>/gi, function (tag) {
          const ph = '___OMMLFN' + eastNodes.length + '___';
          eastNodes.push(tag);
          return ph;
        });
        const rehydrate = function (s) {
          let r = String(s || '');
          for (let i = eastNodes.length - 1; i >= 0; i--) r = r.split('___OMMLFN' + i + '___').join(eastNodes[i]);
          return cleanOmmlSide(r);
        };
        eastStr = eastStr.replace(/([٠-٩]+)(?:\s+[وي]|\s+)\s*([٠-٩]+(?:٫[٠-٩]+)?|□)\s*\/\s*([٠-٩]+(?:٫[٠-٩]+)?|□)(?![٠-٩٫\/])/g, function (full, whole, n, d, offset, str) {
          const before = str.slice(0, offset);
          if (/[٠-٩٫□]\s*\/\s*$/.test(before)) return full;
          if (/^(?:١٤|١٩|٢٠)[٠-٩]{2}$/.test(whole) || /^(?:١٤|١٩|٢٠)[٠-٩]{2}$/.test(n) || /^(?:١٤|١٩|٢٠)[٠-٩]{2}$/.test(d)) return full;
          return stashOmmlFrac(n, d, '') + '\u200F ' + whole;
        });
        eastStr = eastStr.replace(/((?:(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض]|[٠-٩]+)?)\(([^()\n]{1,180})\)\s*\/\s*\(([^()\n]{1,180})\)/g, function (full, coef, n, d) {
          const cn = rehydrate(n), cd = rehydrate(d);
          if (/[\u0621-\u064A]{2,}/.test(cn) || /[\u0621-\u064A]{2,}/.test(cd)) return full;
          return stashOmmlFrac((coef || '') + (coef ? '(' + cn + ')' : cn), cd, '');
        });
        eastStr = eastStr.replace(/((?:(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض]|[٠-٩]+)?)\(([^()\n]{1,180})\)\s*\/\s*([٠-٩]+(?:٫[٠-٩]+)?|□|___OMMLFN\d+___|(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض](?![\u0621-\u064A]))/g, function (full, coef, n, d) {
          const cn = rehydrate(n), cd = rehydrate(d);
          if (/[\u0621-\u064A]{2,}/.test(cn)) return full;
          return stashOmmlFrac((coef || '') + (coef ? '(' + cn + ')' : cn), cd, '');
        });
        eastStr = eastStr.replace(/(?<![\u0621-\u064A٠-٩٫\/])([٠-٩]+(?:٫[٠-٩]+)?|□|___OMMLFN\d+___|(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض](?![\u0621-\u064A]))\s*\/\s*\(([^()\n]{1,180})\)/g, function (full, n, d) {
          const cn = rehydrate(n), cd = rehydrate(d);
          if (/[\u0621-\u064A]{2,}/.test(cd)) return full;
          return stashOmmlFrac(cn, cd, '');
        });
        eastStr = eastStr.replace(/(?<![\u0621-\u064A٠-٩٫\/])(-)?([٠-٩]+(?:٫[٠-٩]+)?|□|___OMMLFN\d+___|(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض](?![\u0621-\u064A]))\s*\/\s*([٠-٩]+(?:٫[٠-٩]+)?|□|___OMMLFN\d+___|(?<![\u0621-\u064A])[أبجدسصعنتلكهمفقض](?![\u0621-\u064A]))(?![\u0621-\u064A٠-٩٫\/])/g, function (full, neg, n, d) {
          const cn = rehydrate(n), cd = rehydrate(d);
          if (/^(?:١٤|١٩|٢٠)[٠-٩]{2}$/.test(cn) || /^(?:١٤|١٩|٢٠)[٠-٩]{2}$/.test(cd)) return full;
          return stashOmmlFrac(cn, cd, neg || '');
        });
        for (let i = eastNodes.length - 1; i >= 0; i--) eastStr = eastStr.split('___OMMLFN' + i + '___').join(eastNodes[i]);
        textStr = eastStr;
      }
    } else {
      // الثانوي: تحويل الكسور المكتوبة بصيغة (2/3) أو ((x1 + x2)/2) أو -3/4 إلى كسور OMML أفقية في Word (.docx) مع حماية التواريخ والوحدات
      textStr = textStr.replace(/<span\s+class=["']ar-frac["'][^>]*>\s*<span\s+class=["']ar-frac-num["'][^>]*>([\s\S]*?)<\/span>\s*<span\s+class=["']ar-frac-den["'][^>]*>([\s\S]*?)<\/span>\s*<\/span>/gi, function (_, n, d) {
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), '');
      });
      const isSecUnitOrWord = function (sPart) {
        const clean = cleanOmmlSide(sPart);
        if (!clean || /[\u0621-\u064A]{2,}|https?:/.test(clean)) return true;
        return /^(?:km|cm|mm|kg|mg|ml|hr|hrs|sec|min|deg|rad|sin|cos|tan|cot|sec|csc|log|ln|AM|PM)$/i.test(clean);
      };
      textStr = textStr.replace(/\(([^()\n]{1,180})\)\s*\/\s*\(([^()\n]{1,180})\)/g, function (full, n, d) {
        if (isSecUnitOrWord(n) || isSecUnitOrWord(d)) return full;
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), '');
      });
      textStr = textStr.replace(/\(([^()\n]{1,180})\)\s*\/\s*([0-9]+(?:\.[0-9]+)?|[A-Za-z](?:_[A-Za-z0-9]+|[0-9])?)/g, function (full, n, d) {
        if (isSecUnitOrWord(n) || isSecUnitOrWord(d)) return full;
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), '');
      });
      textStr = textStr.replace(/(?<![A-Za-z0-9._\/:])([0-9]+(?:\.[0-9]+)?|[A-Za-z](?:_[A-Za-z0-9]+|[0-9])?)\s*\/\s*\(([^()\n]{1,180})\)/g, function (full, n, d) {
        if (isSecUnitOrWord(n) || isSecUnitOrWord(d)) return full;
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), '');
      });
      textStr = textStr.replace(/(?<![A-Za-z0-9._\/:])(-)?([0-9]+(?:\.[0-9]+)?|[A-Za-z](?:_[A-Za-z0-9]+|[0-9])?)\s*\/\s*([0-9]+(?:\.[0-9]+)?|[A-Za-z](?:_[A-Za-z0-9]+|[0-9])?)(?![A-Za-z0-9._\/])/g, function (full, neg, n, d) {
        if (/^(?:14|19|20)[0-9]{2}$/.test(n) || /^(?:14|19|20)[0-9]{2}$/.test(d)) return full;
        if (isSecUnitOrWord(n) || isSecUnitOrWord(d)) return full;
        return stashOmmlFrac(cleanOmmlSide(n), cleanOmmlSide(d), neg || '');
      });
    }

    function _buildOmmlNodeXml(nodeObj, useBold, useItalic, runColor, sz) {
      const normPart = function (val) {
        const str = String(val || '').replace(/<[^>]+>/g, '');
        return escXml(o.isSecondary
          ? (utils && utils.toWesternDigits ? utils.toWesternDigits(str) : str)
          : (utils && utils.toEasternDigits ? utils.toEasternDigits(str) : str));
      };
      const mathFontXml = '<w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math" w:cs="Traditional Arabic"/>';
      const rPrInner =
        '<w:rPr>' +
        mathFontXml +
        (useBold ? '<w:b/><w:bCs/>' : '') +
        (useItalic ? '<w:i/><w:iCs/>' : '') +
        '<w:color w:val="' + runColor + '"/>' +
        '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>' +
        '</w:rPr>';
      const makeMathRun = function (txt) {
        return '<m:r><m:rPr><m:nor/></m:rPr>' + rPrInner + '<m:t xml:space="preserve">' + txt + '</m:t></m:r>';
      };
      if (nodeObj.kind === 'bar') {
        return (
          '<m:oMath><m:bar>' +
          '<m:barPr><m:pos m:val="top"/></m:barPr>' +
          '<m:e>' + makeMathRun(normPart(nodeObj.expr)) + '</m:e>' +
          '</m:bar></m:oMath>'
        );
      }
      if (nodeObj.kind === 'vec') {
        return (
          '<m:oMath><m:acc>' +
          '<m:accPr><m:chr m:val="→"/></m:accPr>' +
          '<m:e>' + makeMathRun(normPart(nodeObj.expr)) + '</m:e>' +
          '</m:acc></m:oMath>'
        );
      }
      if (nodeObj.kind === 'rad') {
        const hasDeg = !!(nodeObj.deg && nodeObj.deg.trim());
        return (
          '<m:oMath><m:rad>' +
          '<m:radPr>' + (hasDeg ? '<m:degHide m:val="0"/>' : '<m:degHide m:val="1"/>') + '</m:radPr>' +
          '<m:deg>' + (hasDeg ? makeMathRun(normPart(nodeObj.deg)) : '') + '</m:deg>' +
          '<m:e>' + makeMathRun(normPart(nodeObj.rad)) + '</m:e>' +
          '</m:rad></m:oMath>'
        );
      }
      const signRun = nodeObj.sign ? makeMathRun('−') : '';
      return (
        '<m:oMath>' +
        signRun +
        '<m:f>' +
        '<m:fPr><m:type m:val="bar"/></m:fPr>' +
        '<m:num>' + makeMathRun(normPart(nodeObj.num)) + '</m:num>' +
        '<m:den>' + makeMathRun(normPart(nodeObj.den)) + '</m:den>' +
        '</m:f>' +
        '</m:oMath>'
      );
    }

    function _buildSingleRunXml(t, vAlignMode, isLtr, isMathSpan) {
      const cleanText = String(t || '').replace(/<[^>]+>/g, '');
      const isScript = (vAlignMode === 'sup' || vAlignMode === 'sub' || vAlignMode === true);
      const mCfg = o.mathFontCfg;
      const applyMathCfg = !!(mCfg && (mCfg.mathFontScope === 'all' || isMathSpan || o.ltr || isScript));
      let basePt = o.sizePt;
      if (applyMathCfg) {
        if (mCfg.mathFontScope === 'all') {
          basePt = mCfg.mathFontSize;
        } else if (mCfg.strictScaled && (mCfg.scale || 1) < 1) {
          basePt = Math.max(7.5, Math.round((o.sizePt + (mCfg.baseSizeDelta || 0)) * (mCfg.fontScale || 1) * 2) / 2);
        } else if (mCfg.sizeDelta) {
          basePt = Math.max(7.5, basePt + mCfg.sizeDelta);
        }
      } else if (mCfg && mCfg.strictScaled && basePt) {
        basePt = Math.max(7.0, Math.round(basePt * (mCfg.fontScale || 1) * 2) / 2);
      }
      const sizeVal = isScript ? Math.max(6.0, Math.round(basePt * 0.68)) : basePt;
      const sz = String(Math.round(sizeVal * 2));
      const useLtr = !!(isLtr || o.ltr);
      let asciiFont = o.fontAscii || (useLtr ? 'Times New Roman' : (mCfg ? mCfg.docArabicFont : 'Traditional Arabic'));
      let csFont = o.fontCs || (mCfg ? mCfg.docArabicFont : 'Traditional Arabic');
      if (applyMathCfg && mCfg.mathFont && mCfg.mathFont !== 'auto') {
        const isLatinMath = (mCfg.mathFont === 'Cambria Math' || mCfg.mathFont === 'Times New Roman' || mCfg.mathFont === 'KaTeX_Main' || mCfg.mathFont === 'Segoe UI Symbol');
        const wordMathName = mCfg.mathFont === 'KaTeX_Main' ? 'Cambria Math' : mCfg.mathFont;
        asciiFont = wordMathName;
        if (!isLatinMath) {
          csFont = wordMathName;
        }
      }
      const fontXml = '<w:rFonts w:ascii="' + escXml(asciiFont) + '" w:hAnsi="' + escXml(asciiFont) + '" w:cs="' + escXml(csFont) + '" w:eastAsia="' + escXml(asciiFont) + '"/>';
      const useBold = (applyMathCfg && mCfg.mathFontScope === 'all')
        ? !!mCfg.isBold
        : !!(o.bold || (applyMathCfg && mCfg.isBold));
      const runColor = (applyMathCfg && mCfg.colorHex) ? mCfg.colorHex : o.color;
      const useItalic = !!(o.italic || (applyMathCfg && mCfg.isItalic));
      const useUnderline = !!o.underline;
      const vAlignXml = (vAlignMode === 'sup' || vAlignMode === true)
        ? '<w:vertAlign w:val="superscript"/>'
        : (vAlignMode === 'sub' ? '<w:vertAlign w:val="subscript"/>' : '');

      const SUB_DIGITS_MAP = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−' };
      const SUP_ION_MAP = { '⁺': '+', '⁻': '−', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n' };

      const emitStyledSegment = function (segText, segFontXml, segSz, segVAlign, forceLtr) {
        if (!segText) return '';
        const digitsNorm = o.isSecondary
          ? (utils && utils.toWesternDigits ? utils.toWesternDigits(segText) : segText)
          : utils.toEasternDigits(segText);
        return (
          '<w:r>' +
          '<w:rPr>' +
          segFontXml +
          (useBold ? '<w:b/><w:bCs/>' : '') +
          (useItalic ? '<w:i/><w:iCs/>' : '') +
          (useUnderline ? '<w:u w:val="single"/>' : '') +
          '<w:color w:val="' + runColor + '"/>' +
          '<w:sz w:val="' + segSz + '"/><w:szCs w:val="' + segSz + '"/>' +
          segVAlign +
          (forceLtr ? '' : '<w:rtl/>') +
          '</w:rPr>' +
          '<w:t xml:space="preserve">' + escXml(digitsNorm) + '</w:t>' +
          '</w:r>'
        );
      };

      const symbolSplitPat = /([₀-₉₊₋]+|[⁺⁻]|(?<=[A-Za-z0-9\)\]])[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+|[\u2190-\u21FF\u25A0-\u25FF\u2600-\u27BF✓✗□]+|[\u0370-\u03FF\u2100-\u214F\u2200-\u22FF\u2300-\u23FF√∛∜∞≤≥≠≈±∓×÷·−≅∼⊥∥∠∡△∧∨↔…ℝℕℤℚℂ]+)/g;
      const emitTextRun = function (seg) {
        if (!seg) return '';
        let normSeg = String(seg);
        if (o.isSecondary) {
          normSeg = normSeg.replace(/([0-9A-Za-z\)])°(?!\u200E)/g, '$1°\u200E');
        }
        if (!symbolSplitPat.test(normSeg)) {
          return emitStyledSegment(normSeg, fontXml, sz, vAlignXml, useLtr);
        }
        symbolSplitPat.lastIndex = 0;
        let xmlOut = '';
        let pos = 0;
        let m;
        const symUiFontXml = '<w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:cs="Traditional Arabic"/>';
        const cambriaFontXml = '<w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math" w:cs="Traditional Arabic"/>';
        while ((m = symbolSplitPat.exec(normSeg)) !== null) {
          if (m.index > pos) {
            xmlOut += emitStyledSegment(normSeg.slice(pos, m.index), fontXml, sz, vAlignXml, useLtr);
          }
          const tok = m[0];
          const ch0 = tok.charAt(0);
          if (SUB_DIGITS_MAP[ch0]) {
            const plainSub = Array.from(tok).map(function (c) { return SUB_DIGITS_MAP[c] || c; }).join('');
            xmlOut += emitStyledSegment(plainSub, cambriaFontXml, sz, '<w:vertAlign w:val="subscript"/>', true);
          } else if (SUP_ION_MAP[ch0]) {
            const plainSup = Array.from(tok).map(function (c) { return SUP_ION_MAP[c] || c; }).join('');
            xmlOut += emitStyledSegment(plainSup, cambriaFontXml, sz, '<w:vertAlign w:val="superscript"/>', true);
          } else if (/^[\u2190-\u21FF\u25A0-\u25FF\u2600-\u27BF✓✗□]+$/.test(tok)) {
            xmlOut += emitStyledSegment(tok, symUiFontXml, sz, vAlignXml, true);
          } else {
            xmlOut += emitStyledSegment(tok, cambriaFontXml, sz, vAlignXml, true);
          }
          pos = symbolSplitPat.lastIndex;
        }
        if (pos < normSeg.length) {
          xmlOut += emitStyledSegment(normSeg.slice(pos), fontXml, sz, vAlignXml, useLtr);
        }
        return xmlOut;
      };

      if (ommlNodes.length && cleanText.indexOf('___OMMLNODE') !== -1) {
        return cleanText.split(/(___OMMLNODE\d+___)/).map(function (part) {
          const fm = /^___OMMLNODE(\d+)___$/.exec(part);
          if (fm) {
            const fObj = ommlNodes[parseInt(fm[1], 10)];
            return fObj ? _buildOmmlNodeXml(fObj, useBold, useItalic, runColor, sz) : '';
          }
          return emitTextRun(part);
        }).join('');
      }
      return emitTextRun(cleanText);
    }

    function _emitInlineScripts(segText, baseLtr, isMathSpan) {
      if (segText.indexOf('ar-pow') === -1 && segText.indexOf('sec-pow') === -1 && segText.indexOf('<sub') === -1) {
        return _buildSingleRunXml(segText, o.sup ? 'sup' : '', baseLtr, isMathSpan);
      }
      const scriptPat = /<span\s+class=["'][^"']*(?:ar-pow|sec-pow)[^"']*["'][^>]*>\s*<span\s+class=["'][^"']*(?:ar-base|sec-base)[^"']*["'][^>]*>([\s\S]*?)<\/span>\s*<sup\s+class=["'][^"']*(?:ar-exp|sec-exp)[^"']*["'][^>]*>([\s\S]*?)<\/sup>\s*<\/span>|<sub\b[^>]*>([\s\S]*?)<\/sub>/gi;
      let xml = '';
      let idx = 0;
      let m;
      while ((m = scriptPat.exec(segText)) !== null) {
        if (m.index > idx) {
          xml += _emitInlineScripts(segText.substring(idx, m.index), baseLtr, isMathSpan);
        }
        if (m[1] !== undefined) {
          const innerLtr = !!(baseLtr || o.isSecondary || m[0].indexOf('sec-pow') !== -1);
          xml += _emitInlineScripts(m[1], innerLtr, true);
          xml += _buildSingleRunXml(m[2], 'sup', innerLtr, true);
        } else if (m[3] !== undefined) {
          xml += _buildSingleRunXml(m[3], 'sub', !!(baseLtr || o.isSecondary), true);
        }
        idx = scriptPat.lastIndex;
      }
      if (idx < segText.length) {
        const tail = segText.substring(idx);
        if (tail) xml += _buildSingleRunXml(tail, o.sup ? 'sup' : '', baseLtr, isMathSpan);
      }
      return xml;
    }

    if (textStr.indexOf('ar-pow') === -1 && textStr.indexOf('sec-pow') === -1 && textStr.indexOf('sec-math') === -1 && textStr.indexOf('ltr-math') === -1 && textStr.indexOf('<sub') === -1) {
      return _buildSingleRunXml(textStr, o.sup ? 'sup' : '', false, false);
    }

    // Unwrap outer sec-math/ltr-math containers cleanly while keeping nested sec-pow/sub intact
    const outerPat = /<span\s+class=["'][^"']*(?:sec-math|ltr-math)[^"']*["'][^>]*>/gi;
    if (textStr.indexOf('sec-math') === -1 && textStr.indexOf('ltr-math') === -1) {
      return _emitInlineScripts(textStr, false, false);
    }

    let outXml = '';
    let cursor = 0;
    let openMatch;
    while ((openMatch = outerPat.exec(textStr)) !== null) {
      if (openMatch.index < cursor) continue;
      if (openMatch.index > cursor) {
        outXml += _emitInlineScripts(textStr.substring(cursor, openMatch.index), false, false);
      }
      let depth = 1;
      let pos = outerPat.lastIndex;
      const tagScan = /<\/?span\b[^>]*>/gi;
      tagScan.lastIndex = pos;
      let tMatch;
      let closeStart = -1;
      let closeEnd = pos;
      while ((tMatch = tagScan.exec(textStr)) !== null) {
        if (tMatch[0].charAt(1) === '/') {
          depth--;
          if (depth === 0) {
            closeStart = tMatch.index;
            closeEnd = tagScan.lastIndex;
            break;
          }
        } else {
          depth++;
        }
      }
      if (closeStart !== -1) {
        const innerContent = textStr.substring(pos, closeStart);
        outXml += _emitInlineScripts(innerContent, true, true);
        cursor = closeEnd;
        outerPat.lastIndex = cursor;
      } else {
        outXml += _emitInlineScripts(textStr.substring(openMatch.index), true, true);
        cursor = textStr.length;
        break;
      }
    }
    if (cursor < textStr.length) {
      outXml += _emitInlineScripts(textStr.substring(cursor), false, false);
    }
    return outXml;
  }

  function wPara(runsXml, opts) {
    const o = Object.assign({ align: 'right', before: 40, after: 60, keepNext: false, lineTw: 0, lineRule: 'auto' }, opts || {});
    const lineAttr = (o.lineTw && o.lineTw > 0) ? (' w:line="' + o.lineTw + '" w:lineRule="' + o.lineRule + '"') : '';
    return (
      '<w:p>' +
      '<w:pPr>' +
      (o.keepNext ? '<w:keepNext/>' : '') +
      '<w:bidi/>' +
      '<w:spacing w:before="' + o.before + '" w:after="' + o.after + '"' + lineAttr + '/>' +
      '<w:jc w:val="' + o.align + '"/>' +
      '</w:pPr>' +
      runsXml +
      '</w:p>'
    );
  }

  function tinySpacerPara(lineTw) {
    const tw = Math.max(10, Math.round(lineTw || 20));
    return (
      '<w:p><w:pPr><w:bidi/>' +
      '<w:spacing w:before="0" w:after="0" w:line="' + tw + '" w:lineRule="exact"/>' +
      '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>' +
      '</w:pPr></w:p>'
    );
  }

  function wCell(parasXml, widthDxa, opts) {
    const o = Object.assign({
      fill: '',
      borders: null,
      vMerge: '',
      gridSpan: 0,
      vAlign: 'center',
      marTop: 50,
      marBot: 50,
      marLeft: 75,
      marRight: 75
    }, opts || {});
    const shd = o.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fill + '"/>' : '';
    const gSpan = o.gridSpan > 1 ? '<w:gridSpan w:val="' + o.gridSpan + '"/>' : '';
    const vM = o.vMerge === 'restart'
      ? '<w:vMerge w:val="restart"/>'
      : (o.vMerge === 'continue' ? '<w:vMerge/>' : '');
    let bdrXml = '';
    if (o.borders && typeof o.borders === 'object') {
      const sideXml = ['top', 'left', 'bottom', 'right'].map(function (side) {
        const s = o.borders[side];
        if (!s) return '';
        if (s === 'none') return '<w:' + side + ' w:val="none"/>';
        return '<w:' + side + ' w:val="single" w:sz="' + (s.sz || 4) + '" w:space="0" w:color="' + (s.color || '000000') + '"/>';
      }).join('');
      if (sideXml) bdrXml = '<w:tcBorders>' + sideXml + '</w:tcBorders>';
    }
    return (
      '<w:tc>' +
      '<w:tcPr>' +
      '<w:tcW w:w="' + Math.round(widthDxa) + '" w:type="dxa"/>' +
      gSpan +
      vM +
      bdrXml +
      shd +
      '<w:tcMar><w:top w:w="' + o.marTop + '" w:type="dxa"/><w:bottom w:w="' + o.marBot + '" w:type="dxa"/><w:left w:w="' + o.marLeft + '" w:type="dxa"/><w:right w:w="' + o.marRight + '" w:type="dxa"/></w:tcMar>' +
      '<w:vAlign w:val="' + o.vAlign + '"/>' +
      '</w:tcPr>' +
      (parasXml || '<w:p><w:pPr><w:bidi/></w:pPr></w:p>') +
      '</w:tc>'
    );
  }

  function wTable(rowsXml, borders, borderColor, colWidthsDxa) {
    const bc = borderColor || '000000';
    const totalW = colWidthsDxa ? colWidthsDxa.reduce(function (a, b) { return a + Math.round(b); }, 0) : 10488;
    const gridXml = colWidthsDxa
      ? '<w:tblGrid>' + colWidthsDxa.map(function (w) { return '<w:gridCol w:w="' + Math.round(w) + '"/>'; }).join('') + '</w:tblGrid>'
      : '';
    const tblBorders = borders
      ? '<w:tblBorders>' +
        '<w:top w:val="single" w:sz="6" w:space="0" w:color="' + bc + '"/>' +
        '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="' + bc + '"/>' +
        '<w:left w:val="single" w:sz="6" w:space="0" w:color="' + bc + '"/>' +
        '<w:right w:val="single" w:sz="6" w:space="0" w:color="' + bc + '"/>' +
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="' + bc + '"/>' +
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="' + bc + '"/>' +
        '</w:tblBorders>'
      : '<w:tblBorders>' +
        '<w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>' +
        '<w:insideH w:val="none"/><w:insideV w:val="none"/>' +
        '</w:tblBorders>';

    return (
      '<w:tbl>' +
      '<w:tblPr>' +
      '<w:bidiVisual/>' +
      '<w:tblW w:w="' + totalW + '" w:type="dxa"/>' +
      '<w:jc w:val="center"/>' +
      tblBorders +
      '<w:tblLayout w:type="fixed"/>' +
      '</w:tblPr>' +
      gridXml +
      rowsXml +
      '</w:tbl>'
    );
  }

  function parseImageDimensions(bytes) {
    try {
      if (!bytes || bytes.length < 24) return { width: 400, height: 240, ext: 'png' };
      // PNG header check
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const w = dv.getUint32(16, false);
        const h = dv.getUint32(20, false);
        if (w > 0 && h > 0) return { width: w, height: h, ext: 'png' };
      }
      // JPEG SOF check
      if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
        let i = 2;
        while (i + 9 < bytes.length) {
          if (bytes[i] !== 0xFF) break;
          const marker = bytes[i + 1];
          const segLen = (bytes[i + 2] << 8) | bytes[i + 3];
          if ((marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC5 && marker <= 0xC7)) {
            const h = (bytes[i + 5] << 8) | bytes[i + 6];
            const w = (bytes[i + 7] << 8) | bytes[i + 8];
            if (w > 0 && h > 0) return { width: w, height: h, ext: 'jpg' };
          }
          if (segLen < 2) break;
          i += 2 + segLen;
        }
        return { width: 400, height: 240, ext: 'jpg' };
      }
    } catch (e) { /* fallback */ }
    return { width: 400, height: 240, ext: 'png' };
  }

  function decodeDataUrlToBytes(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') return null;
    const m = dataUrl.match(/^\s*data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)\s*$/i);
    if (!m) return null;
    const cleanB64 = m[2].replace(/\s+/g, '');
    try {
      let bytes;
      if (typeof atob === 'function') {
        const bin = atob(cleanB64);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } else {
        const buf = Buffer.from(cleanB64, 'base64');
        bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
      }
      const dims = parseImageDimensions(bytes);
      return { bytes: bytes, width: dims.width, height: dims.height, ext: dims.ext };
    } catch (e) {
      return null;
    }
  }

  function buildInlineDrawingRun(rId, docPrId, name, wPx, hPx, maxWcm, maxHcm) {
    const emuPerPx = 9525; // 96 DPI
    const maxW = Math.round((maxWcm || 9.8) * 360000);
    const maxH = Math.round((maxHcm || 5.2) * 360000);
    const rawW = Math.max(1, wPx) * emuPerPx;
    const rawH = Math.max(1, hPx) * emuPerPx;
    const scale = Math.min(maxW / rawW, maxH / rawH, 1.0);
    const cx = Math.max(280000, Math.round(rawW * scale));
    const cy = Math.max(140000, Math.round(rawH * scale));
    const safeName = escXml(name || ('fig_' + docPrId + '.png'));
    return (
      '<w:r><w:drawing>' +
      '<wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
      '<wp:effectExtent l="0" t="0" r="0" b="0"/>' +
      '<wp:docPr id="' + docPrId + '" name="' + safeName + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic>' +
      '<pic:nvPicPr><pic:cNvPr id="' + docPrId + '" name="' + safeName + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + rId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic>' +
      '</a:graphicData></a:graphic>' +
      '</wp:inline>' +
      '</w:drawing></w:r>'
    );
  }

  function buildDrawingParaXml(rId, docPrId, name, wPx, hPx, maxWcm, maxHcm, captionText, keepNext, isSecondary) {
    const utils = getUtils();
    const runXml = buildInlineDrawingRun(rId, docPrId, name, wPx, hPx, maxWcm, maxHcm);
    const drawingPara =
      '<w:p>' +
      '<w:pPr><w:bidi/><w:jc w:val="center"/><w:spacing w:before="40" w:after="20"/>' + (keepNext ? '<w:keepNext/>' : '') + '</w:pPr>' +
      runXml +
      '</w:p>';

    if (!captionText) return drawingPara;
    const capNorm = isSecondary
      ? (utils && utils.toWesternDigits ? utils.toWesternDigits(captionText) : String(captionText))
      : utils.toEasternDigits(captionText);
    return drawingPara + wPara(
      wRun(capNorm, { sizePt: 10, color: '475569', isSecondary: !!isSecondary }),
      { align: 'center', before: 0, after: 40 }
    );
  }

  function buildOfflineDocxBytes(examData) {
    const utils = getUtils();
    const header = examData.header || {};
    const questions = examData.questions || [];
    const options = examData.options || {};
    const isSec = typeof examData.isSecondary === 'boolean'
      ? examData.isSecondary
      : (examData.bookId
        ? !!(utils && utils.isSecondaryStage && utils.isSecondaryStage(examData.bookId))
        : !!((utils && utils.isSecondaryStage && utils.isSecondaryStage(header)) || (questions[0] && utils && utils.isSecondaryStage && utils.isSecondaryStage(questions[0]))));
    const choiceLetters = (isSec && utils && utils.SECONDARY_CHOICE_LETTERS) ? utils.SECONDARY_CHOICE_LETTERS : WORD_CHOICE_LETTERS;
    const totalMarks = computeTotalMarks(questions, options);
    const totalStr = utils.formatMarkShort(totalMarks, isSec);
    const sections = groupQuestions(questions, options.groupByType !== false, options);
    const includeHeader = header.includeHeader !== false;
    const includeLogo = header.includeLogo !== false;
    const includeMoeLogo = header.includeMoeLogo !== false;
    const includeRibbons = header.includeRibbons !== false;
    const includeStudentBox = header.includeStudentBox !== false;
    const includeBorder = header.includeBorder !== false;
    const customFullHeaderSrc = (header.customFullHeaderDataUrl || '').trim();
    const includeAnswerKey = options.includeAnswerKey !== false;

    const baseFontCfg = resolveExamFontCfg(options);
    const docPagePlan = computePagePlan(sections, header, options, baseFontCfg);
    const fontCfg = docPagePlan.effectiveFontCfg || baseFontCfg;
    const docBreakSet = docPagePlan.breakSet || {};
    const DOC_PAGE_BREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    const docFigS = fontCfg.figScale || 1.0;
    const docHdrS = fontCfg.hdrScale || 1.0;
    const docPadTw = (fontCfg.padTw !== undefined) ? fontCfg.padTw : 50;
    const contentW = Math.max(8200, 11906 - (2 * fontCfg.docxMarTw));
    const scaleCols = function (cols) {
      const sum = cols.reduce(function (a, b) { return a + b; }, 0) || 1;
      const ratio = contentW / sum;
      const out = cols.map(function (c) {
        return Math.max(320, Math.round(c * ratio));
      });
      const diff = contentW - out.reduce(function (a, b) { return a + b; }, 0);
      out[out.length - 1] += diff;
      return out;
    };
    const ed = function (v) {
      const s = v == null ? '' : String(v);
      return isSec ? (utils && utils.toWesternDigits ? utils.toWesternDigits(s) : s) : utils.toEasternDigits(s);
    };
    const docLineTw = (fontCfg.strictScaled && fontCfg.docxLineTw) ? fontCfg.docxLineTw : 0;
    const secRun = function (txt, rOpts) {
      const ro = Object.assign({
        isSecondary: isSec,
        fontAscii: fontCfg.docLatinFont,
        fontCs: fontCfg.docArabicFont
      }, rOpts || {});
      if (fontCfg.strictScaled && ro.sizePt && !ro.keepExactSize) {
        ro.sizePt = Math.max(7.5, Math.round(ro.sizePt * docHdrS * 2) / 2);
      }
      return wRun(txt, ro);
    };
    const qRun = function (txt, rOpts) {
      return wRun(txt, Object.assign({ isSecondary: isSec, mathFontCfg: fontCfg }, rOpts || {}));
    };
    const qPara = function (runsXml, pOpts) {
      const po = Object.assign({}, pOpts || {});
      if (docLineTw && !po.lineTw) po.lineTw = docLineTw;
      return wPara(runsXml, po);
    };
    // فقرة فاصلة بارتفاع دقيق صغير (1pt font) لمنع تمدد Normal style
    const gapPara = tinySpacerPara(fontCfg.gapTw);

    const mediaFiles = [];
    const mediaRelList = [];
    const mediaByKey = {};
    const usedExts = { png: false, jpg: false };
    let nextImgNum = 1;
    let nextDocPrId = 1;

    function registerMedia(key, bytes, wPx, hPx, extHint) {
      if (!bytes || !bytes.length) return null;
      let reg = mediaByKey[key];
      if (!reg) {
        const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        const dims = parseImageDimensions(b);
        const ext = (extHint === 'jpg' || dims.ext === 'jpg') ? 'jpg' : 'png';
        usedExts[ext] = true;
        const fname = 'img_' + nextImgNum + '.' + ext;
        const rId = 'rIdImg' + nextImgNum;
        nextImgNum++;
        reg = { fname: fname, rId: rId, wPx: wPx || dims.width, hPx: hPx || dims.height };
        mediaByKey[key] = reg;
        mediaFiles.push({ name: 'word/media/' + fname, content: b });
        mediaRelList.push({ rId: rId, target: 'media/' + fname });
      }
      return reg;
    }

    function assetParaXml(key, assetObj, maxWcm, maxHcm, captionText) {
      if (!assetObj || !assetObj.bytes || !assetObj.bytes.length) return '';
      const reg = registerMedia(key, assetObj.bytes, assetObj.width, assetObj.height, assetObj.ext);
      if (!reg) return '';
      const docId = nextDocPrId++;
      return buildDrawingParaXml(reg.rId, docId, reg.fname, reg.wPx, reg.hPx, maxWcm, maxHcm, captionText || '', false, isSec);
    }

    function maybeImageXml(q, maxWcm, maxHcm) {
      if (!q) return '';
      let b = q._imagePngBytes;
      let wPx = q._imageWidthPx;
      let hPx = q._imageHeightPx;
      let ext = 'png';
      if ((!b || !b.length) && q.image && /^data:image\//i.test(q.image)) {
        const decoded = decodeDataUrlToBytes(q.image);
        if (decoded) {
          b = decoded.bytes;
          wPx = decoded.width;
          hPx = decoded.height;
          ext = decoded.ext;
        }
      }
      if (!b || !b.length) return '';
      const key = q.image || ('inline_' + nextImgNum);
      const reg = registerMedia(key, b, wPx, hPx, ext);
      if (!reg) return '';
      const docId = nextDocPrId++;
      return buildDrawingParaXml(reg.rId, docId, reg.fname, reg.wPx, reg.hPx, maxWcm, maxHcm, q.imageCaption || '', false, isSec);
    }

    const bodyParts = [];

    // 1. Editable Top Spacer + Top Ribbon + Custom or 3-Column Editable Header
    bodyParts.push(tinySpacerPara(15));
    const assetsMap = examData._offlineAssets || {};
    const bannerWidthCm = Number(((contentW / 1440) * 2.54).toFixed(2));
    if (includeRibbons && assetsMap.topRibbon) {
      const topPara = assetParaXml('__top_ribbon__', assetsMap.topRibbon, bannerWidthCm, Math.max(0.45, +(0.95 * docHdrS).toFixed(2)));
      if (topPara) bodyParts.push(topPara);
    }

    const hdrWidths = scaleCols([3742, 4082, 2664]);
    const hdrBottomBdr = { bottom: { sz: 18, color: '3F9E35' }, top: 'none', left: 'none', right: 'none' };
    let customFullHdrAsset = assetsMap.customFullHeader || null;
    if (!customFullHdrAsset && header.customFullHeaderDataUrl) {
      customFullHdrAsset = decodeDataUrlToBytes(header.customFullHeaderDataUrl);
    }

    const hdrMarTop = Math.max(10, Math.round(30 * docHdrS));
    const hdrMarBot = Math.max(18, Math.round(55 * docHdrS));
    if (!includeHeader) {
      // خيار عدم وجود ترويسة
    } else if (customFullHdrAsset) {
      const chPara = assetParaXml('__custom_full_hdr__', customFullHdrAsset, bannerWidthCm, Math.max(1.5, +(3.1 * docHdrS).toFixed(2)));
      if (chPara) bodyParts.push(chPara);
      bodyParts.push(tinySpacerPara(Math.max(15, Math.round(35 * docHdrS))));
    } else {
      const rightLinesList = [
        header.ministry !== undefined ? header.ministry : 'المملكة العربية السعودية',
        header.district !== undefined ? header.district : 'الإدارة العامة للتعليم بمحافظة جدة',
        header.schoolCompany !== undefined ? header.schoolCompany : '',
        header.school !== undefined ? header.school : 'منصة الرائد التعليمية',
        header.stage !== undefined ? header.stage : ''
      ].filter(function (v) { return (v || '').trim(); });
      const rightLinesXml = rightLinesList.length
        ? rightLinesList.map(function (v, idx) {
            return qPara(secRun(ed(v), { sizePt: idx === 0 ? 12 : 11.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: Math.max(5, Math.round(15 * docHdrS)) });
          }).join('')
        : tinySpacerPara(15);

      const moeXml = (includeMoeLogo && assetsMap.moeLogo)
        ? assetParaXml('__moe_logo__', assetsMap.moeLogo, Math.max(2.4, +(4.2 * docHdrS).toFixed(2)), Math.max(0.75, +(1.45 * docHdrS).toFixed(2)))
        : '';
      const docExamPages = docPagePlan.examPages || 1;
      const docPagesPhrase = (docExamPages === 1)
        ? 'الأسئلة في صفحة واحدة'
        : ((docExamPages === 2)
          ? 'الأسئلة في صفحتين'
          : ((docExamPages <= 10) ? ('الأسئلة في ' + ed(docExamPages) + ' صفحات') : ('الأسئلة في ' + ed(docExamPages) + ' صفحة')));
      const dateStrDocx = (header.examDate || '').trim();
      const midXml =
        moeXml +
        qPara(secRun(ed(header.examTitle !== undefined ? header.examTitle : 'اختبار مادة الرياضيات'), { sizePt: 13.5, bold: true, color: '000000' }), { align: 'center', before: Math.max(5, Math.round(15 * docHdrS)), after: Math.max(5, Math.round(15 * docHdrS)) }) +
        qPara(secRun('المادة: ' + ed(header.subject !== undefined ? header.subject : 'الرياضيات') + '  |  الصف: ' + ed(header.grade || '') + '  |  الفصل: ' + ed(header.term !== undefined ? header.term : 'الأول'), { sizePt: 11, bold: true, color: '0F172A' }), { align: 'center', before: 0, after: Math.max(5, Math.round(15 * docHdrS)) }) +
        qPara(secRun('العام الدراسي: ' + ed(header.year !== undefined ? header.year : (isSec ? '1448 هـ' : '١٤٤٨ هـ')) + '  |  الزمن: ' + ed(header.duration !== undefined ? header.duration : (isSec ? '45 دقيقة' : '٤٥ دقيقة')) + (dateStrDocx ? ('  |  التاريخ: ' + ed(dateStrDocx)) : '') + '  |  ' + docPagesPhrase, { sizePt: 11, color: '000000' }), { align: 'center', before: 0, after: Math.max(5, Math.round(15 * docHdrS)) });

      let schoolLogoAsset = assetsMap.schoolLogo || null;
      if (!schoolLogoAsset && includeLogo && header.customLogoDataUrl) {
        schoolLogoAsset = decodeDataUrlToBytes(header.customLogoDataUrl);
      }
      const leftXml = (includeLogo && schoolLogoAsset)
        ? assetParaXml('__school_logo__', schoolLogoAsset, Math.max(2.2, +(4.1 * docHdrS).toFixed(2)), Math.max(1.0, +(2.2 * docHdrS).toFixed(2)))
        : tinySpacerPara(15);

      const hdrRow =
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell(rightLinesXml, hdrWidths[0], { borders: hdrBottomBdr, marTop: hdrMarTop, marBot: hdrMarBot }) +
        wCell(midXml, hdrWidths[1], { borders: hdrBottomBdr, marTop: hdrMarTop, marBot: hdrMarBot }) +
        wCell(leftXml, hdrWidths[2], { borders: hdrBottomBdr, marTop: hdrMarTop, marBot: hdrMarBot }) +
        '</w:tr>';
      bodyParts.push(wTable(hdrRow, false, '000000', hdrWidths));
      bodyParts.push(tinySpacerPara(Math.max(15, Math.round(35 * docHdrS))));
    }

    // 2. Student Info + Total Score Box (optional & scaled to margin width)
    const stuMar = Math.min(48, Math.max(16, docPadTw));
    if (includeStudentBox) {
      const stuWidths = scaleCols([1587, 6917, 1984]);
      const stuRow0 =
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell(qPara(secRun('اسم الطالب', { sizePt: 12, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), stuWidths[0], { marTop: stuMar, marBot: stuMar }) +
        wCell(qPara(secRun('..................................................................................', { sizePt: 11, color: '475569' }), { before: 0, after: 0 }), stuWidths[1], { marTop: stuMar, marBot: stuMar }) +
        wCell(qPara(secRun('الدرجة الكلية', { sizePt: 11.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), stuWidths[2], { marTop: stuMar, marBot: stuMar }) +
        '</w:tr>';
      const stuRow1 =
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell(qPara(secRun('الصف', { sizePt: 12, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), stuWidths[0], { marTop: stuMar, marBot: stuMar }) +
        wCell(qPara(secRun(ed(header.grade || '') + '   /   (          )', { sizePt: 12, bold: true, color: '000000' }), { before: 0, after: 0 }), stuWidths[1], { marTop: stuMar, marBot: stuMar }) +
        wCell(qPara(secRun('          /  ' + totalStr, { sizePt: 13, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), stuWidths[2], { marTop: stuMar, marBot: stuMar }) +
        '</w:tr>';
      bodyParts.push(wTable(stuRow0 + stuRow1, true, '000000', stuWidths));
    }

    if ((header.instructions || '').trim()) {
      bodyParts.push(wPara(
        secRun('تعليمات: ', { sizePt: 11.5, bold: true, color: '1E3A8A' }) +
        secRun(ed(header.instructions), { sizePt: 11.5, color: '475569' }),
        { before: 50, after: 40 }
      ));
    }

    // 3. Questions Sections (matching exact .doc tables for ANY count of questions)
    const boxBdr = {
      top: { sz: 6, color: '000000' },
      left: { sz: 6, color: '000000' },
      bottom: { sz: 6, color: '000000' },
      right: { sz: 6, color: '000000' }
    };
    const noBdr = { top: 'none', left: 'none', bottom: 'none', right: 'none' };

    let globalQ = 0;
    sections.forEach(function (sec) {
      const secMarks = computeTotalMarks(sec.items, options);
      const secMarksStr = utils.formatMarkShort(secMarks, isSec);
      const effDocQPt = fontCfg.mathFontScope === 'all'
        ? fontCfg.mathFontSize
        : (fontCfg.strictScaled ? Math.max(7.5, Math.round(10.5 * (fontCfg.fontScale || 1) * 2) / 2) : 10.5);
      const docSecTitlePt = effDocQPt + 3;
      const shWidths = scaleCols([8504, 1984]);
      const shRows =
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell(wPara(secRun(ed(sec.title), { sizePt: docSecTitlePt, bold: true, underline: true, color: '000000', keepExactSize: true }), { before: 0, after: 0, keepNext: true }), shWidths[0], { vMerge: 'restart', borders: noBdr, marTop: Math.min(35, docPadTw), marBot: Math.min(35, docPadTw) }) +
        wCell(wPara(secRun('الدرجة', { sizePt: 11, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), shWidths[1], { borders: boxBdr, marTop: Math.min(35, docPadTw), marBot: Math.min(35, docPadTw) }) +
        '</w:tr>' +
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell('', shWidths[0], { vMerge: 'continue', borders: noBdr, marTop: Math.min(35, docPadTw), marBot: Math.min(35, docPadTw) }) +
        wCell(wPara(secRun('          /  ' + secMarksStr, { sizePt: 12, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), shWidths[1], { borders: boxBdr, marTop: Math.min(35, docPadTw), marBot: Math.min(35, docPadTw) }) +
        '</w:tr>';
      if (sec.items.length && docBreakSet[globalQ]) {
        bodyParts.push(DOC_PAGE_BREAK);
      } else {
        bodyParts.push(tinySpacerPara(Math.max(15, Math.round(55 * docHdrS))));
      }
      bodyParts.push(wTable(shRows, false, '000000', shWidths));
      bodyParts.push(tinySpacerPara(Math.max(15, Math.round(35 * docHdrS))));

      let secLocalDocIdx = 0;
      let secQDoc = 0;
      splitTypeRuns(sec.items).forEach(function (runGrp) {
        const rtype = runGrp.type;
        const ritems = runGrp.items;

        if (rtype === 'mcq') {
          const mcqWidths = scaleCols([567, 482, 1998, 482, 1998, 482, 1998, 482, 1999]);
          const promptSpanW = mcqWidths.slice(1).reduce(function (a, b) { return a + b; }, 0);
          const rowsMeta = ritems.map(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalDocIdx === 0;
            secLocalDocIdx++;
            secQDoc++;
            globalQ++;
            const breakBefore = !isFirstInSec && !!docBreakSet[qFlatIdx];
            const qImgXml = maybeImageXml(q, Math.max(3.8, +(6.2 * docFigS).toFixed(2)), Math.max(1.8, +(2.5 * docFigS).toFixed(2)));
            const promptParas =
              qPara(qRun(ed(q.q || q.statement || ''), { sizePt: 10.5, bold: true, color: '000000' }), { before: 0, after: qImgXml ? 15 : 0, keepNext: true }) +
              qImgXml;
            const qOpts = (q.options || []).slice(0, 4);
            while (qOpts.length < 4) qOpts.push('');
            const optCells = qOpts.map(function (opt, oIdx) {
              return (
                wCell(qPara(qRun(choiceLetters[oIdx] || (isSec ? 'A' : 'أ'), { sizePt: 10, bold: true, color: '000000', ltr: isSec }), { align: 'center', before: 0, after: 0 }), mcqWidths[1 + 2 * oIdx], { marLeft: 25, marRight: 25, marTop: docPadTw, marBot: docPadTw }) +
                wCell(qPara(qRun(ed(opt), { sizePt: 10 }), { before: 0, after: 0 }), mcqWidths[2 + 2 * oIdx], { marLeft: 45, marRight: 45, marTop: docPadTw, marBot: docPadTw })
              );
            }).join('');

            const xml =
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell(qPara(qRun(ed(secQDoc), { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0, keepNext: true }), mcqWidths[0], { vMerge: 'restart', marLeft: 25, marRight: 25, marTop: docPadTw, marBot: docPadTw }) +
              wCell(promptParas, promptSpanW, { gridSpan: 8, vAlign: 'top', marTop: docPadTw, marBot: docPadTw }) +
              '</w:tr>' +
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell('', mcqWidths[0], { vMerge: 'continue', marLeft: 25, marRight: 25, marTop: docPadTw, marBot: docPadTw }) +
              optCells +
              '</w:tr>';
            return { xml: xml, breakBefore: breakBefore };
          });
          rowsMeta.forEach(function (rm, i) {
            if (rm.breakBefore) bodyParts.push(DOC_PAGE_BREAK);
            bodyParts.push(wTable(rm.xml, true, '000000', mcqWidths));
            const nextBreaks = (i + 1 < rowsMeta.length) && rowsMeta[i + 1].breakBefore;
            if (i < rowsMeta.length - 1 && !nextBreaks) bodyParts.push(gapPara);
          });
        } else if (rtype === 'tf') {
          const tfWidths = scaleCols([794, 8220, 1474]);
          const tfHdr =
            '<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' +
            wCell(
              qPara(qRun('ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0, keepNext: true }),
              tfWidths[0] + tfWidths[1] + tfWidths[2],
              { gridSpan: 3, marTop: docPadTw, marBot: docPadTw }
            ) +
            '</w:tr>';
          // دمج صفوف صواب وخطأ المتتالية في جدول واحد متصل لتفادي الفراغات وتكرار الترويسة
          const tfChunks = [];
          let curTfChunk = null;
          ritems.forEach(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalDocIdx === 0;
            secLocalDocIdx++;
            secQDoc++;
            globalQ++;
            const breakBefore = !isFirstInSec && !!docBreakSet[qFlatIdx];
            if (!curTfChunk || breakBefore) {
              curTfChunk = { breakBefore: breakBefore, rowsXml: [] };
              tfChunks.push(curTfChunk);
            }
            const tfImg = maybeImageXml(q, Math.max(2.9, +(4.6 * docFigS).toFixed(2)), Math.max(1.4, +(2.0 * docFigS).toFixed(2)));
            curTfChunk.rowsXml.push(
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell(qPara(qRun(ed(secQDoc), { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), tfWidths[0], { marTop: docPadTw, marBot: docPadTw }) +
              wCell(qPara(qRun(ed(q.statement || q.q || ''), { sizePt: 10.5, color: '000000' }), { before: 0, after: tfImg ? 15 : 0 }) + tfImg, tfWidths[1], { marTop: docPadTw, marBot: docPadTw }) +
              wCell(qPara(qRun('(          )', { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), tfWidths[2], { marTop: docPadTw, marBot: docPadTw }) +
              '</w:tr>'
            );
          });
          tfChunks.forEach(function (tc) {
            if (tc.breakBefore) bodyParts.push(DOC_PAGE_BREAK);
            bodyParts.push(wTable(tfHdr + tc.rowsXml.join(''), true, '000000', tfWidths));
          });
        } else if (rtype === 'matching') {
          const mLetters = isSec ? MATCH_LETTERS_EN : MATCH_LETTERS_AR;
          const colAHdr = isSec ? '( A )' : '( أ )';
          const colBHdr = isSec ? '( B )' : '( ب )';
          const mTotalW = contentW;
          ritems.forEach(function (q, mi) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalDocIdx === 0;
            secLocalDocIdx++;
            secQDoc++;
            globalQ++;
            if (!isFirstInSec && docBreakSet[qFlatIdx]) {
              bodyParts.push(DOC_PAGE_BREAK);
            }
            const cw = resolveMatchingColWidths(q, options);
            const rawWidths = [
              Math.round((mTotalW * cw.numA) / 100),
              Math.round((mTotalW * cw.colA) / 100),
              Math.round((mTotalW * cw.ans) / 100),
              Math.round((mTotalW * cw.letB) / 100),
              0
            ];
            rawWidths[4] = Math.max(400, mTotalW - rawWidths[0] - rawWidths[1] - rawWidths[2] - rawWidths[3]);
            const mWidths = rawWidths;

            const rItems = Array.isArray(q.rightItems) ? q.rightItems : [];
            const lItems = Array.isArray(q.leftItems) ? q.leftItems : [];
            const rowCount = Math.max(rItems.length, lItems.length);
            const mImg = maybeImageXml(q, Math.max(2.9, +(4.6 * docFigS).toFixed(2)), Math.max(1.4, +(2.0 * docFigS).toFixed(2)));
            const rawPrompt = (q.q || q.statement || '').trim();
            const showSubPrompt = (options.groupByType === false) || ritems.length > 1 || !!mImg || !isDefaultMatchingPrompt(rawPrompt);
            const promptRow = showSubPrompt ? (
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell(
                wPara(qRun(ed(secQDoc) + ' - ' + ed(rawPrompt || 'صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:'), { sizePt: 10.5, bold: true, color: '000000' }), { before: 0, after: mImg ? 15 : 0, keepNext: true }) + mImg,
                mTotalW,
                { gridSpan: 5, vAlign: 'top', marTop: docPadTw, marBot: docPadTw }
              ) +
              '</w:tr>'
            ) : '';
            const hdrRowM =
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell(wPara(qRun(colAHdr, { sizePt: 11, bold: true, color: '000000', ltr: isSec }), { align: 'center', before: 0, after: 0, keepNext: true }), mWidths[0] + mWidths[1], { gridSpan: 2, marTop: docPadTw, marBot: docPadTw }) +
              wCell(wPara(qRun('الإجابة', { sizePt: 11, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0, keepNext: true }), mWidths[2], { marTop: docPadTw, marBot: docPadTw }) +
              wCell(wPara(qRun(colBHdr, { sizePt: 11, bold: true, color: '000000', ltr: isSec }), { align: 'center', before: 0, after: 0, keepNext: true }), mWidths[3] + mWidths[4], { gridSpan: 2, marTop: docPadTw, marBot: docPadTw }) +
              '</w:tr>';
            const bodyRowsM = [];
            for (let r = 0; r < rowCount; r++) {
              const hasR = r < rItems.length;
              const hasL = r < lItems.length;
              const bLet = hasL ? (mLetters[r] || '') : '';
              bodyRowsM.push(
                '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
                wCell(wPara(qRun(hasR ? ed(r + 1) : '', { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), mWidths[0], { marLeft: 25, marRight: 25, marTop: docPadTw, marBot: docPadTw }) +
                wCell(wPara(qRun(hasR ? ed(rItems[r]) : '', { sizePt: 10.5, color: '000000' }), { before: 0, after: 0 }), mWidths[1], { marTop: docPadTw, marBot: docPadTw }) +
                wCell(wPara(qRun('', { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0 }), mWidths[2], { marTop: docPadTw, marBot: docPadTw }) +
                wCell(wPara(qRun(bLet, { sizePt: 10.5, bold: true, color: '000000', ltr: isSec }), { align: 'center', before: 0, after: 0 }), mWidths[3], { marLeft: 25, marRight: 25, marTop: docPadTw, marBot: docPadTw }) +
                wCell(wPara(qRun(hasL ? ed(lItems[r]) : '', { sizePt: 10.5, color: '000000' }), { before: 0, after: 0 }), mWidths[4], { marTop: docPadTw, marBot: docPadTw }) +
                '</w:tr>'
              );
            }
            bodyParts.push(wTable(promptRow + hdrRowM + bodyRowsM.join(''), true, '000000', mWidths));
            const nextBreaksM = (mi + 1 < ritems.length) && !!docBreakSet[globalQ];
            if (!nextBreaksM) bodyParts.push(gapPara);
          });
        } else {
          const esWidths = scaleCols([794, 9694]);
          const esMeta = ritems.map(function (q) {
            const qFlatIdx = globalQ;
            const isFirstInSec = secLocalDocIdx === 0;
            secLocalDocIdx++;
            secQDoc++;
            globalQ++;
            const breakBefore = !isFirstInSec && !!docBreakSet[qFlatIdx];
            const qImgXml = maybeImageXml(q, Math.max(3.8, +(6.2 * docFigS).toFixed(2)), Math.max(1.8, +(2.5 * docFigS).toFixed(2)));
            const lc = Math.max(2, Math.min(10, Math.round(utils.toWesternNumber(q.lines, 3))));
            let solParas = '';
            const solBef = fontCfg.solBeforeTw !== undefined ? fontCfg.solBeforeTw : 20;
            const solAft = fontCfg.solAfterTw !== undefined ? fontCfg.solAfterTw : 25;
            const dotSz = Math.max(7.0, Math.round(10 * (fontCfg.fontScale || 1) * 2) / 2);
            for (let l = 0; l < lc; l++) {
              const prefix = l === 0 ? 'الحل /  ' : '';
              solParas += qPara(secRun(prefix + '....................................................................................................', { sizePt: dotSz, bold: l === 0, color: '475569' }), { before: solBef, after: solAft });
            }
            const xml =
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell(qPara(qRun(ed(secQDoc), { sizePt: 10.5, bold: true, color: '000000' }), { align: 'center', before: 0, after: 0, keepNext: true }), esWidths[0], { vMerge: 'restart', marTop: docPadTw, marBot: docPadTw }) +
              wCell(qPara(qRun(ed(q.q || q.statement || ''), { sizePt: 10.5, bold: true, color: '000000' }), { before: 0, after: qImgXml ? 15 : 0, keepNext: true }) + qImgXml, esWidths[1], { vAlign: 'top', marTop: docPadTw, marBot: docPadTw }) +
              '</w:tr>' +
              '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
              wCell('', esWidths[0], { vMerge: 'continue', marTop: docPadTw, marBot: docPadTw }) +
              wCell(solParas, esWidths[1], { vAlign: 'top', marTop: docPadTw, marBot: docPadTw }) +
              '</w:tr>';
            return { xml: xml, breakBefore: breakBefore };
          });
          esMeta.forEach(function (em, i) {
            if (em.breakBefore) bodyParts.push(DOC_PAGE_BREAK);
            bodyParts.push(wTable(em.xml, true, '000000', esWidths));
            const nextBreaks = (i + 1 < esMeta.length) && esMeta[i + 1].breakBefore;
            if (i < esMeta.length - 1 && !nextBreaks) bodyParts.push(gapPara);
          });
        }

        const runEndsBeforeBreak = !!docBreakSet[globalQ];
        if (!runEndsBeforeBreak) {
          bodyParts.push(tinySpacerPara(Math.max(15, Math.round(45 * docHdrS))));
        }
      });
    });

    // 4. Closing Blessing + Teacher & Principal Signatures + Bottom Ribbon
    bodyParts.push(wPara(
      secRun('انتهت الأسئلة                   مع خالص الدعوات بالتوفيق والنجاح', { sizePt: 13, bold: true, color: '000000' }),
      { align: 'center', before: Math.round(90 * docHdrS) + (fontCfg.closingExtraBeforeTw || 0), after: Math.round(50 * docHdrS), keepNext: true }
    ));

    const includeTeacher = header.includeTeacher !== false;
    const includePrincipal = header.includePrincipal !== false;
    const teacherName = header.teacher !== undefined ? header.teacher : 'أ. محمد عبدالله جمعة';
    const principalName = header.principal || '';
    const sigItems = [];
    if (includeTeacher) sigItems.push({ role: 'معلم المادة', name: teacherName });
    if (includePrincipal) sigItems.push({ role: 'مدير المدرسة', name: principalName });
    if (sigItems.length) {
      const sigWidths = sigItems.length === 2 ? scaleCols([5244, 5244]) : [contentW];
      const sigMar = Math.min(40, Math.max(12, docPadTw));
      const sigCellsXml = sigItems.map(function (item, idx) {
        return wCell(
          qPara(secRun(item.role, { sizePt: 12, bold: true, color: '000000' }), { align: 'center', before: 0, after: Math.max(5, Math.round(15 * docHdrS)) }) +
          qPara(secRun(ed(item.name), { sizePt: 12, bold: true, color: '0F172A' }), { align: 'center', before: 0, after: 0 }),
          sigWidths[idx],
          { borders: noBdr, marTop: sigMar, marBot: sigMar }
        );
      }).join('');
      const sigRow = '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + sigCellsXml + '</w:tr>';
      bodyParts.push(wTable(sigRow, false, '000000', sigWidths));
    }

    if (includeRibbons && assetsMap.bottomRibbon) {
      const botPara = assetParaXml('__bot_ribbon__', assetsMap.bottomRibbon, bannerWidthCm, Math.max(0.40, +(0.85 * docHdrS).toFixed(2)));
      if (botPara) bodyParts.push(botPara);
    }

    // 5. Optional Answer Key Page
    if (includeAnswerKey && questions.length) {
      bodyParts.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      bodyParts.push(wPara(
        secRun('نموذج الإجابة وتوزيع الدرجات — ' + ed(header.examTitle || 'اختبار الرياضيات'), { sizePt: 14.5, bold: true, color: '1E3A8A' }),
        { align: 'center', before: 40, after: 100 }
      ));

      const ordered = [];
      sections.forEach(function (s) { s.items.forEach(function (it, idxInSec) { ordered.push({ q: it, numInSec: idxInSec + 1 }); }); });
      const akWidths = scaleCols([900, 1800, 6588, 1200]);
      const akRows = [
        '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
        wCell(wPara(secRun('السؤال', { sizePt: 12, bold: true, color: '047857' }), { align: 'center', before: 0, after: 0 }), akWidths[0], { fill: 'D1FAE5' }) +
        wCell(wPara(secRun('النوع', { sizePt: 12, bold: true, color: '047857' }), { before: 0, after: 0 }), akWidths[1], { fill: 'D1FAE5' }) +
        wCell(wPara(secRun('الإجابة النموذجية والشرح', { sizePt: 12, bold: true, color: '047857' }), { before: 0, after: 0 }), akWidths[2], { fill: 'D1FAE5' }) +
        wCell(wPara(secRun('الدرجة', { sizePt: 12, bold: true, color: '047857' }), { align: 'center', before: 0, after: 0 }), akWidths[3], { fill: 'D1FAE5' }) +
        '</w:tr>'
      ];
      ordered.forEach(function (entry) {
        const q = entry.q;
        let tLbl = 'اختيار من متعدد';
        let ansTxt = '';
        if (q.type === 'mcq') {
          const c = typeof q.correct === 'number' ? q.correct : 0;
          const letter = choiceLetters[c] || (isSec ? 'A' : 'أ');
          ansTxt = letter + ') ' + ((q.options && q.options[c]) || '') + (q.explanation ? ' — ' + q.explanation : '');
        } else if (q.type === 'tf') {
          tLbl = 'صواب وخطأ';
          ansTxt = (q.is_true ? 'صواب (✓)' : 'خطأ (✗)') + (q.explanation ? ' — ' + q.explanation : '');
        } else if (isMatchingQuestion(q)) {
          tLbl = 'مزاوجة';
          ansTxt = formatMatchingAnswerSummary(q, isSec, utils);
        } else {
          tLbl = 'مسألة مقالية';
          ansTxt = q.ans || '';
        }
        akRows.push(
          '<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
          wCell(wPara(secRun(ed(entry.numInSec), { sizePt: 11.5, bold: true, color: '1E3A8A' }), { align: 'center', before: 0, after: 0 }), akWidths[0]) +
          wCell(wPara(secRun(tLbl, { sizePt: 11.5 }), { before: 0, after: 0 }), akWidths[1]) +
          wCell(wPara(secRun(ed(ansTxt), { sizePt: 11.5, color: '047857' }), { before: 0, after: 0 }), akWidths[2]) +
          wCell(wPara(secRun(utils.formatMarkShort(q.marks !== undefined ? q.marks : 1, isSec), { sizePt: 11.5, bold: true }), { align: 'center', before: 0, after: 0 }), akWidths[3]) +
          '</w:tr>'
        );
      });
      bodyParts.push(wTable(akRows.join(''), true, '047857', akWidths));
      bodyParts.push(wPara(secRun('المجموع الكلي للدرجات: ' + totalStr + ' درجة', { sizePt: 13, bold: true, color: '1E3A8A' }), { align: 'left', before: 100 }));
    }

    const pgBdrSp = (fontCfg.docxBorderSpace !== undefined) ? fontCfg.docxBorderSpace : 18;
    const pgBordersXml = includeBorder
      ? '<w:pgBorders w:offsetFrom="page">' +
        '<w:top w:val="thinThickSmallGap" w:sz="24" w:space="' + pgBdrSp + '" w:color="000000"/>' +
        '<w:left w:val="thinThickSmallGap" w:sz="24" w:space="' + pgBdrSp + '" w:color="000000"/>' +
        '<w:bottom w:val="thickThinSmallGap" w:sz="24" w:space="' + pgBdrSp + '" w:color="000000"/>' +
        '<w:right w:val="thinThickSmallGap" w:sz="24" w:space="' + pgBdrSp + '" w:color="000000"/>' +
        '</w:pgBorders>'
      : '';

    const docTopTw = (fontCfg.docxTopMarTw !== undefined) ? fontCfg.docxTopMarTw : fontCfg.docxMarTw;
    const docBotTw = (fontCfg.docxBotMarTw !== undefined) ? fontCfg.docxBotMarTw : fontCfg.docxMarTw;
    const docFootTw = (fontCfg.docxFooterTw !== undefined) ? fontCfg.docxFooterTw : 300;
    const documentXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
      'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<w:body>' +
      bodyParts.join('') +
      tinySpacerPara(20) +
      '<w:sectPr>' +
      '<w:footerReference w:type="default" r:id="rIdFooter1"/>' +
      '<w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="' + docTopTw + '" w:right="' + fontCfg.docxMarTw + '" w:bottom="' + docBotTw + '" w:left="' + fontCfg.docxMarTw + '" w:header="' + docFootTw + '" w:footer="' + docFootTw + '" w:gutter="0"/>' +
      pgBordersXml +
      '<w:bidi/>' +
      '</w:sectPr>' +
      '</w:body>' +
      '</w:document>';

    const contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      (usedExts.png ? '<Default Extension="png" ContentType="image/png"/>' : '') +
      (usedExts.jpg ? '<Default Extension="jpg" ContentType="image/jpeg"/>' : '') +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
      '</Types>';

    const relsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';

    const wordRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rIdFontTable" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>' +
      '<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
      '<Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
      mediaRelList.map(function (rel) {
        return '<Relationship Id="' + rel.rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + escXml(rel.target) + '"/>';
      }).join('') +
      '</Relationships>';

    const stylesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
      '<w:name w:val="Normal"/>' +
      '<w:pPr><w:bidi/></w:pPr>' +
      '<w:rPr><w:rFonts w:ascii="' + escXml(fontCfg.docLatinFont) + '" w:hAnsi="' + escXml(fontCfg.docLatinFont) + '" w:cs="' + escXml(fontCfg.docArabicFont) + '"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:rtl/></w:rPr>' +
      '</w:style>' +
      '</w:styles>';

    const fontDefs = [
      { name: 'Traditional Arabic', charset: 'B2', family: 'roman', alt: 'Simplified Arabic' },
      { name: 'Simplified Arabic', charset: 'B2', family: 'swiss', alt: 'Traditional Arabic' },
      { name: 'Sakkal Majalla', charset: 'B2', family: 'swiss', alt: 'Traditional Arabic' },
      { name: 'Cairo', charset: 'B2', family: 'swiss', alt: 'Arial' },
      { name: 'Amiri', charset: 'B2', family: 'roman', alt: 'Traditional Arabic' },
      { name: 'Cambria Math', charset: '00', family: 'roman', alt: 'Times New Roman' },
      { name: 'Times New Roman', charset: '00', family: 'roman', alt: '' },
      { name: 'Segoe UI Symbol', charset: '00', family: 'swiss', alt: 'Cambria Math' },
      { name: 'Segoe UI', charset: '00', family: 'swiss', alt: 'Arial' },
      { name: 'Arial', charset: 'B2', family: 'swiss', alt: '' },
      { name: 'Calibri', charset: '00', family: 'swiss', alt: 'Arial' },
      { name: 'Tahoma', charset: 'B2', family: 'swiss', alt: 'Arial' },
      { name: 'Symbol', charset: '02', family: 'decorative', alt: 'Cambria Math' }
    ];
    const fontTableXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      fontDefs.map(function (f) {
        return (
          '<w:font w:name="' + escXml(f.name) + '">' +
          (f.alt ? '<w:altName w:val="' + escXml(f.alt) + '"/>' : '') +
          '<w:charset w:val="' + f.charset + '"/>' +
          '<w:family w:val="' + f.family + '"/>' +
          '<w:pitch w:val="variable"/>' +
          '</w:font>'
        );
      }).join('') +
      '</w:fonts>';

    const settingsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">' +
      '<w:zoom w:percent="100"/>' +
      '<w:updateFields w:val="true"/>' +
      '<w:defaultTabStop w:val="720"/>' +
      '<w:characterSpacingControl w:val="doNotCompress"/>' +
      '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word/2013/wordml" w:val="15"/></w:compat>' +
      '<m:mathPr>' +
      '<m:mathFont m:val="Cambria Math"/>' +
      '<m:brkBin m:val="before"/><m:brkBinSub m:val="--"/><m:smallFrac m:val="0"/>' +
      '<m:dispDef/><m:lMargin m:val="0"/><m:rMargin m:val="0"/>' +
      '<m:defJc m:val="centerGroup"/><m:wrapIndent m:val="1440"/><m:intLim m:val="subSup"/><m:naryLim m:val="undOvr"/>' +
      '</m:mathPr>' +
      '<w:themeFontLang w:val="en-US" w:bidi="ar-SA"/>' +
      '</w:settings>';

    const footPt = Math.max(9.5, fontCfg.strictScaled && (fontCfg.scale || 1) < 1 ? 9.5 : 10.5);
    const examPagesLimit = docPagePlan.examPages || 1;
    const docNextPageFieldXml = examPagesLimit > 1
      ? ('<w:r><w:fldChar w:fldCharType="begin"/></w:r>' +
         '<w:r><w:instrText xml:space="preserve"> IF </w:instrText></w:r>' +
         '<w:r><w:fldChar w:fldCharType="begin"/></w:r>' +
         '<w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>' +
         '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
         '<w:r><w:t>1</w:t></w:r>' +
         '<w:r><w:fldChar w:fldCharType="end"/></w:r>' +
         '<w:r><w:instrText xml:space="preserve"> &lt; ' + examPagesLimit + ' "انتقل للصفحة التالية ◀" "" </w:instrText></w:r>' +
         '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
         secRun('انتقل للصفحة التالية ◀', { sizePt: footPt, bold: true, color: '000000' }) +
         '<w:r><w:fldChar w:fldCharType="end"/></w:r>')
      : '';
    const footerXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      wPara(
        wRun('صفحة ', { sizePt: footPt, bold: true, color: '000000', isSecondary: isSec, fontAscii: fontCfg.docLatinFont, fontCs: fontCfg.docArabicFont }) +
        '<w:fldSimple w:instr="PAGE">' + wRun('1', { sizePt: footPt, bold: true, color: '000000', isSecondary: isSec, fontAscii: fontCfg.docLatinFont, fontCs: fontCfg.docArabicFont }) + '</w:fldSimple>' +
        wRun(' من ', { sizePt: footPt, bold: true, color: '000000', isSecondary: isSec, fontAscii: fontCfg.docLatinFont, fontCs: fontCfg.docArabicFont }) +
        '<w:fldSimple w:instr="NUMPAGES">' + wRun('1', { sizePt: footPt, bold: true, color: '000000', isSecondary: isSec, fontAscii: fontCfg.docLatinFont, fontCs: fontCfg.docArabicFont }) + '</w:fldSimple>' +
        (docNextPageFieldXml ? (secRun('          ', { sizePt: footPt }) + docNextPageFieldXml) : ''),
        { align: 'center', before: 0, after: 0 }
      ) +
      '</w:ftr>';

    const zipEntries = [
      { name: '[Content_Types].xml', content: contentTypesXml },
      { name: '_rels/.rels', content: relsXml },
      { name: 'word/_rels/document.xml.rels', content: wordRelsXml },
      { name: 'word/styles.xml', content: stylesXml },
      { name: 'word/fontTable.xml', content: fontTableXml },
      { name: 'word/settings.xml', content: settingsXml },
      { name: 'word/footer1.xml', content: footerXml },
      { name: 'word/document.xml', content: documentXml }
    ].concat(mediaFiles);

    return createZipStore(zipEntries);
  }

  async function isServerAvailable() {
    if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:') {
      return false;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(function () { ctrl.abort(); }, 1500);
      const res = await fetch('/api/health', { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return false;
      const json = await res.json();
      return !!json.ok;
    } catch (e) {
      return false;
    }
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function defaultExportBaseName(examData) {
    const grade = (examData.header && examData.header.grade) || '';
    const fallback = grade.indexOf('ثانوي') !== -1
      ? 'اختبار_الرياضيات_أول_ثانوي'
      : (grade.indexOf('متوسط') !== -1 ? 'اختبار_الرياضيات_أول_متوسط' : 'اختبار_الرياضيات_سادس');
    return ((examData.header && examData.header.examTitle) || fallback).replace(/[\\/:*?"<>|]/g, '_');
  }

  function rasterizeSvgToPngAsset(svgSrc) {
    return new Promise(function (resolve) {
      if (!svgSrc || typeof Image === 'undefined' || typeof document === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = function () {
        try {
          const nw = img.naturalWidth || img.width || 360;
          const nh = img.naturalHeight || img.height || 220;
          const scale = 3;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(nw * scale));
          canvas.height = Math.max(1, Math.round(nh * scale));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngUrl = canvas.toDataURL('image/png');
          const dec = decodeDataUrlToBytes(pngUrl);
          resolve(dec ? { bytes: dec.bytes, width: nw, height: nh, ext: 'png' } : null);
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = function () { resolve(null); };
      img.src = svgSrc;
    });
  }

  async function fetchImageAsset(src) {
    if (!src) return null;
    if (/^data:image\/svg\+xml/i.test(src)) return rasterizeSvgToPngAsset(src);
    if (/^data:image\//i.test(src)) return decodeDataUrlToBytes(src);
    if (typeof fetch !== 'function') return null;
    if (typeof window !== 'undefined' && window.location && !/^https?:/i.test(window.location.protocol)) {
      return null;
    }
    try {
      const resp = await fetch(src);
      if (!resp.ok) return null;
      if (/\.svg(?:$|\?)/i.test(src) || (resp.headers && /svg/i.test(resp.headers.get('content-type') || ''))) {
        const svgText = await resp.text();
        return rasterizeSvgToPngAsset('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText));
      }
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const dims = parseImageDimensions(bytes);
      return { bytes: bytes, width: dims.width, height: dims.height, ext: dims.ext };
    } catch (e) {
      return null;
    }
  }

  async function hydrateOfflineQuestionImages(examData) {
    const questions = examData.questions || [];
    const header = examData.header || {};
    const cache = {};

    const clonedQuestions = await Promise.all(questions.map(async function (q) {
      if (!q || !q.image || q._imagePngBytes) return q;
      if (/^data:image\/svg\+xml/i.test(q.image)) {
        if (!cache[q.image]) cache[q.image] = rasterizeSvgToPngAsset(q.image);
        const svgRes = await cache[q.image];
        if (!svgRes) return q;
        return Object.assign({}, q, {
          _imagePngBytes: svgRes.bytes,
          _imageWidthPx: svgRes.width,
          _imageHeightPx: svgRes.height
        });
      }
      if (/^data:image\//i.test(q.image)) {
        const dec = decodeDataUrlToBytes(q.image);
        if (!dec) return q;
        return Object.assign({}, q, {
          _imagePngBytes: dec.bytes,
          _imageWidthPx: dec.width,
          _imageHeightPx: dec.height
        });
      }
      if (!cache[q.image]) cache[q.image] = fetchImageAsset(q.image);
      const res = await cache[q.image];
      if (!res) return q;
      return Object.assign({}, q, {
        _imagePngBytes: res.bytes,
        _imageWidthPx: res.width,
        _imageHeightPx: res.height
      });
    }));

    const existingAssets = Object.assign({}, examData._offlineAssets || {});
    const includeHeader = header.includeHeader !== false;
    const logoSrc = (header.customLogoDataUrl || '').trim() || 'assets/img/my_logo.png';
    const fullHdrSrc = (header.customFullHeaderDataUrl || '').trim();
    const assetFetches = await Promise.all([
      header.includeRibbons === false
        ? Promise.resolve(null)
        : (existingAssets.topRibbon ? Promise.resolve(existingAssets.topRibbon) : fetchImageAsset('assets/img/exam_top_ribbon.png')),
      (!includeHeader || header.includeMoeLogo === false || fullHdrSrc)
        ? Promise.resolve(null)
        : (existingAssets.moeLogo ? Promise.resolve(existingAssets.moeLogo) : fetchImageAsset('assets/img/moe_logo.png')),
      header.includeRibbons === false
        ? Promise.resolve(null)
        : (existingAssets.bottomRibbon ? Promise.resolve(existingAssets.bottomRibbon) : fetchImageAsset('assets/img/exam_bottom_ribbon.png')),
      (!includeHeader || header.includeLogo === false || fullHdrSrc)
        ? Promise.resolve(null)
        : (existingAssets.schoolLogo ? Promise.resolve(existingAssets.schoolLogo) : fetchImageAsset(logoSrc))
    ]);

    return Object.assign({}, examData, {
      questions: clonedQuestions,
      _offlineAssets: {
        topRibbon: assetFetches[0] || null,
        moeLogo: assetFetches[1] || null,
        bottomRibbon: assetFetches[2] || null,
        schoolLogo: assetFetches[3] || null,
        customFullHeader: fullHdrSrc ? decodeDataUrlToBytes(fullHdrSrc) : (existingAssets.customFullHeader || null)
      }
    });
  }

  async function exportDocx(examData) {
    const utils = getUtils();
    const isSec = typeof examData.isSecondary === 'boolean'
      ? examData.isSecondary
      : (examData.bookId ? !!(utils && utils.isSecondaryStage && utils.isSecondaryStage(examData.bookId)) : false);
    if (!examData.questions || !examData.questions.length) {
      utils.showToast('يرجى إضافة سؤال واحد على الأقل قبل التصدير.', 'warning', isSec);
      return;
    }
    const baseName = defaultExportBaseName(examData);

    if (await isServerAvailable()) {
      try {
        utils.showToast('جاري توليد ملف Word (.docx) بالصياغة المدرسية الرسمية...', 'info', isSec);
        const res = await fetch('/api/export/docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(examData)
        });
        if (res.ok) {
          const blob = await res.blob();
          triggerDownload(blob, baseName + '.docx');
          utils.showToast('✓ تم تنزيل ملف Word (.docx) جاهز للتعديل!', 'success', isSec);
          return;
        }
      } catch (e) {
        // المتابعة للمولد المحلي بدون خادم
      }
    }

    const hydrated = await hydrateOfflineQuestionImages(examData);
    const bytes = buildOfflineDocxBytes(hydrated);
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    triggerDownload(blob, baseName + '.docx');
    utils.showToast('✓ تم إنشاء وتنزيل ملف Word (.docx) محلياً!', 'success', isSec);
  }

  async function exportPdf(examData) {
    const utils = getUtils();
    const isSec = typeof examData.isSecondary === 'boolean'
      ? examData.isSecondary
      : (examData.bookId ? !!(utils && utils.isSecondaryStage && utils.isSecondaryStage(examData.bookId)) : false);
    if (!examData.questions || !examData.questions.length) {
      utils.showToast('يرجى إضافة سؤال واحد على الأقل قبل التصدير.', 'warning', isSec);
      return;
    }
    const baseName = defaultExportBaseName(examData);

    if (await isServerAvailable()) {
      try {
        utils.showToast('جاري توليد ملف PDF للطباعة بجودة A4...', 'info', isSec);
        const res = await fetch('/api/export/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(examData)
        });
        if (res.ok) {
          const blob = await res.blob();
          triggerDownload(blob, baseName + '.pdf');
          utils.showToast('✓ تم تنزيل ملف PDF جاهز للطباعة!', 'success', isSec);
          return;
        }
      } catch (e) {
        // fallback below
      }
    }

    // Fallback: Dedicated A4 Print Window (wait for live DOM auto-fit before printing when targetPages >= 2)
    const html = buildExamPreviewHTML(examData, { forPrint: true });
    const win = window.open('', '_blank');
    if (win) {
      win.__RAED_AUTO_PRINT = true;
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      // Always wait for live page measurement + transition hints before auto-printing
      setTimeout(function () { if (!win.__RAED_PRINTED) { win.__RAED_PRINTED = true; win.print(); } }, 2100);
      utils.showToast('تم فتح نافذة الطباعة؛ اختر «حفظ بتنسيق PDF».', 'info', isSec);
    } else {
      utils.showToast('يرجى السماح بالنوافذ المنبثقة أو تشغيل الخادم للتصدير المباشر.', 'warning', isSec);
    }
  }

  function refineLivePreviewFit(containerEl, examData) {
    if (typeof document === 'undefined' || !containerEl || !examData) return null;
    const sheet = containerEl.querySelector('.a4-doc-sheet');
    if (!sheet) return null;
    const utils = getUtils();
    const header = examData.header || {};
    const options = examData.options || {};
    const questions = examData.questions || [];
    if (!questions.length) return null;

    const baseFontCfg = resolveExamFontCfg(options);
    const pagePlan = computePagePlan(examData);
    const fontCfg = pagePlan.effectiveFontCfg || baseFontCfg;
    const TARGET_P = (typeof baseFontCfg.targetPages === 'number' && baseFontCfg.targetPages >= 2) ? baseFontCfg.targetPages : 0;
    if (TARGET_P < 2) return pagePlan;

    const isSec = typeof examData.isSecondary === 'boolean'
      ? examData.isSecondary
      : (examData.bookId
        ? !!(utils && utils.isSecondaryStage && utils.isSecondaryStage(examData.bookId))
        : !!((utils && utils.isSecondaryStage && utils.isSecondaryStage(header)) || (questions[0] && utils && utils.isSecondaryStage && utils.isSecondaryStage(questions[0]))));

    const sheetW = sheet.getBoundingClientRect().width || sheet.offsetWidth || 793.7;
    const pxPerMm = sheetW / 210;
    const previewPadPerPageMm = (2 * (fontCfg.previewPadMm || 6)) / Math.max(1, TARGET_P || 1);
    const pageH = (297 - 2 * fontCfg.marginMm - previewPadPerPageMm) * pxPerMm - 18;

    const staleGuides = sheet.querySelectorAll('.a4-page-guide, .a4-next-page-hint');
    for (let i = 0; i < staleGuides.length; i++) {
      if (staleGuides[i].parentNode) staleGuides[i].parentNode.removeChild(staleGuides[i]);
    }
    const anchoredNodes = sheet.querySelectorAll('[data-raed-anchored]');
    for (let i = 0; i < anchoredNodes.length; i++) {
      anchoredNodes[i].style.removeProperty('height');
      anchoredNodes[i].style.removeProperty('margin-bottom');
      anchoredNodes[i].style.removeProperty('margin-top');
      anchoredNodes[i].removeAttribute('data-raed-anchored');
    }

    const IS_ALL = fontCfg.mathFontScope === 'all';
    const ORIG_MATH_PT = baseFontCfg.mathFontSize;
    const ORIG_GAP_PX = Math.min(baseFontCfg.gapPx || 12, 14);
    const INIT_SCALE = fontCfg.scale || 1.0;
    const ORIG_BOLD = !!fontCfg.isBold;
    const ORIG_COLOR = fontCfg.mathFontColor || '#000000';

    function applyPreviewScale(s) {
      let styleEl = document.getElementById('raed-live-preview-fit-css');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'raed-live-preview-fit-css';
        document.head.appendChild(styleEl);
      }
      let bodyPx, mathPt, gapPx, padPx, lh, dotH, figS, hdrS;
      if (s <= 1.0) {
        const tDown = Math.max(0, Math.min(1, (1.0 - s) / 0.75));
        bodyPx = Math.round((13.2 - 3.4 * tDown) * 10) / 10;
        mathPt = Math.max(7.2, Math.min(24.0, Math.round(ORIG_MATH_PT * Math.pow(s, 0.54) * 10) / 10));
        gapPx = Math.round((ORIG_GAP_PX - (ORIG_GAP_PX - 3.6) * tDown) * 10) / 10;
        padPx = Math.round((6.0 - 2.6 * tDown) * 10) / 10;
        lh = Math.round((1.58 - 0.22 * tDown) * 100) / 100;
        dotH = Math.round((22 - 10 * tDown) * 10) / 10;
        figS = Math.round((1.0 - 0.12 * tDown) * 100) / 100;
        hdrS = Math.round((1.0 - 0.44 * tDown) * 100) / 100;
      } else {
        bodyPx = Math.min(24.0, Math.round(13.2 * Math.pow(s, 0.84) * 10) / 10);
        mathPt = Math.min(24.0, Math.round(ORIG_MATH_PT * Math.pow(s, 0.80) * 10) / 10);
        gapPx = Math.min(34.0, Math.round(Math.max(8, ORIG_GAP_PX) * Math.pow(s, 0.90) * 10) / 10);
        padPx = Math.min(12.0, Math.round(6.0 * Math.pow(s, 0.55) * 10) / 10);
        lh = Math.min(1.96, Math.round(1.58 * Math.pow(s, 0.25) * 100) / 100);
        dotH = Math.min(38.0, Math.round(22 * Math.pow(s, 0.70) * 10) / 10);
        figS = Math.min(1.42, Math.round(Math.pow(s, 0.55) * 100) / 100);
        hdrS = 1.0;
      }
      const qTxtDecl = IS_ALL ? ('font-size:' + mathPt + 'pt !important;') : ('font-size:' + bodyPx + 'px !important;');
      const secTitleCss = IS_ALL ? ((mathPt + 3) + 'pt') : ((bodyPx + 3) + 'px');
      const qWeightCss = ORIG_BOLD ? '700' : '400';
      const root = '#eb-live-preview-box .a4-doc-sheet';
      styleEl.textContent = [
        root + ' .a4-doc-mcq-tbl td, ' + root + ' .a4-doc-tf-tbl td, ' + root + ' .a4-doc-tf-tbl th, ' + root + ' .a4-doc-match-tbl td, ' + root + ' .a4-doc-match-tbl th, ' + root + ' .a4-doc-es-tbl td { ' + qTxtDecl + ' padding:' + padPx + 'px 8px !important; line-height:' + lh + ' !important; word-spacing:0.04em !important; color:' + ORIG_COLOR + ' !important; }',
        root + ' .a4-doc-mcq-opt, ' + root + ' .a4-doc-tf-stmt, ' + root + ' .a4-doc-m-right, ' + root + ' .a4-doc-m-left { font-weight:' + qWeightCss + ' !important; color:' + ORIG_COLOR + ' !important; }',
        root + ' .a4-doc-sec-title { font-size:' + secTitleCss + ' !important; color:' + ORIG_COLOR + ' !important; font-weight:800 !important; }',
        root + ' .a4-doc-sec-title-txt { display:inline-block; border-bottom:2px solid ' + ORIG_COLOR + ' !important; padding-bottom:2px; }',
        root + ' .a4-doc-es-tbl .a4-doc-es-dot { color:' + ORIG_COLOR + ' !important; font-weight:700 !important; }',
        root + ' .katex, ' + root + ' .sec-math, ' + root + ' .ltr-math, ' + root + ' .ar-pow, ' + root + ' .sec-pow, ' + root + ' .ar-mixed { font-size:' + mathPt + 'pt !important; }',
        root + ' .ar-frac { font-size:' + Math.max(6.8, Math.round(mathPt * 0.84 * 10) / 10) + 'pt !important; line-height:1.0 !important; margin:0 2px !important; }',
        root + ' .a4-doc-mcq-tbl, ' + root + ' .a4-doc-tf-tbl, ' + root + ' .a4-doc-es-tbl, ' + root + ' .a4-doc-match-tbl { margin-bottom:' + gapPx + 'px !important; }',
        root + ' .a4-doc-es-dot { height:' + dotH + 'px !important; }',
        root + ' .a4-q-fig img { max-width:' + Math.round(230 * figS) + 'px !important; max-height:' + Math.round(105 * figS) + 'px !important; }',
        root + ' .a4-q-fig.a4-q-fig-tf img { max-width:' + Math.round(170 * figS) + 'px !important; max-height:' + Math.round(78 * figS) + 'px !important; }',
        root + ' .a4-doc-school-logo { max-height:' + Math.max(30, Math.round(74 * hdrS)) + 'px !important; }',
        root + ' .a4-doc-moe-logo { max-height:' + Math.max(20, Math.round(46 * hdrS)) + 'px !important; }',
        root + ' .a4-doc-top-ribbon { max-height:' + Math.max(14, Math.round(34 * hdrS)) + 'px !important; }',
        root + ' .a4-doc-bot-ribbon { max-height:' + Math.max(12, Math.round(28 * hdrS)) + 'px !important; }'
      ].join('\n');
    }

    function simPreview() {
      const blocks = [];
      const stopEl = sheet.querySelector('.a4-ak-break, .a4-ak-header');
      function isBeforeStop(el) {
        if (!stopEl || !el) return true;
        return !!(el.compareDocumentPosition(stopEl) & 4);
      }
      const sel = '.a4-doc-top-ribbon, .a4-doc-custom-hdr, .a4-doc-hdr-tbl, .a4-doc-stu-tbl, .a4-inst-box, .a4-doc-sec-bar, .a4-doc-mcq-tbl, .a4-doc-tf-tbl thead, .a4-doc-tf-tbl tbody tr, .a4-doc-match-tbl, .a4-doc-es-tbl, .a4-doc-closing, .a4-page-break';
      const nodes = sheet.querySelectorAll(sel);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n === stopEl || !isBeforeStop(n)) break;
        if (n.classList && n.classList.contains('a4-page-break')) {
          blocks.push({ node: n, isBreak: true, h: 0, mb: 0 });
          continue;
        }
        const cs = window.getComputedStyle(n);
        const h = n.getBoundingClientRect().height;
        const mb = parseFloat(cs.marginBottom) || 0;
        const mt = parseFloat(cs.marginTop) || 0;
        if (h > 0) blocks.push({ node: n, isBreak: false, h: h + mt, mb: mb, keepNext: n.classList.contains('a4-doc-sec-bar'), isClosing: n.classList.contains('a4-doc-closing') });
      }
      let pages = 1, used = 0, hadBreakJustBefore = false;
      const wrapNodes = [];
      const manualBreaks = [];
      for (let b = 0; b < blocks.length; b++) {
        const bl = blocks[b];
        if (bl.isBreak) {
          manualBreaks.push(bl.node);
          pages++;
          used = 0;
          hadBreakJustBefore = true;
          continue;
        }
        const extraNext = (bl.keepNext && b + 1 < blocks.length && !blocks[b + 1].isBreak) ? Math.min(blocks[b + 1].h, pageH * 0.45) : 0;
        if (used > 20 && used + bl.h + extraNext > pageH) {
          pages++;
          used = 0;
          if (!hadBreakJustBefore && !bl.isClosing) {
            wrapNodes.push({ node: bl.node, pageNo: pages });
          }
        }
        hadBreakJustBefore = false;
        used += bl.h + bl.mb;
      }
      return { pages: pages, lastUsed: used, wrapNodes: wrapNodes, manualBreaks: manualBreaks };
    }

    let lo = INIT_SCALE, hi = INIT_SCALE;
    applyPreviewScale(INIT_SCALE);
    let res = simPreview();
    if (res.pages > TARGET_P) {
      for (let s = 0; s < 14 && res.pages > TARGET_P; s++) {
        hi = lo;
        lo = Math.max(0.25, lo * 0.86);
        applyPreviewScale(lo);
        res = simPreview();
        if (lo <= 0.25) break;
      }
    } else {
      for (let g = 0; g < 14; g++) {
        const up = Math.min(2.40, lo * 1.12);
        applyPreviewScale(up);
        const upRes = simPreview();
        if (upRes.pages <= TARGET_P) {
          lo = up;
          res = upRes;
          if (lo >= 2.39) { hi = lo; break; }
        } else {
          hi = up;
          break;
        }
      }
    }
    if (hi > lo + 0.002) {
      for (let b = 0; b < 14; b++) {
        const mid = (lo + hi) / 2;
        applyPreviewScale(mid);
        const mr = simPreview();
        if (mr.pages <= TARGET_P && (mr.pages < TARGET_P || mr.lastUsed <= pageH * 0.98)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
    }
    applyPreviewScale(lo);
    res = simPreview();
    for (let guard = 0; guard < 4 && res.pages > TARGET_P && lo > 0.25; guard++) {
      lo = Math.max(0.25, lo * 0.98);
      applyPreviewScale(lo);
      res = simPreview();
    }

    if (res.pages === TARGET_P && res.lastUsed < pageH - 18) {
      const closingEl = sheet.querySelector('.a4-doc-closing');
      if (closingEl) {
        const slackPx = Math.max(0, (pageH - 14) - res.lastUsed);
        const allTables = sheet.querySelectorAll('.a4-doc-mcq-tbl, .a4-doc-es-tbl, .a4-doc-match-tbl');
        const pageStartLimit = res.wrapNodes && res.wrapNodes.length ? res.wrapNodes[res.wrapNodes.length - 1].node.getBoundingClientRect().top : -1e9;
        const lastPageDots = [];
        const lastPageTbls = [];
        for (let ti = 0; ti < allTables.length; ti++) {
          if (allTables[ti].getBoundingClientRect().top >= pageStartLimit - 5) {
            lastPageTbls.push(allTables[ti]);
            const ds = allTables[ti].querySelectorAll('.a4-doc-es-dot');
            for (let di = 0; di < ds.length; di++) lastPageDots.push(ds[di]);
          }
        }
        let usedSlack = 0;
        if (lastPageDots.length) {
          const perDot = Math.min(12, Math.floor((slackPx * 0.35) / lastPageDots.length));
          if (perDot > 0) {
            const baseDotH = parseFloat(window.getComputedStyle(lastPageDots[0]).height) || 16;
            for (let d2 = 0; d2 < lastPageDots.length; d2++) {
              lastPageDots[d2].setAttribute('data-raed-anchored', '1');
              lastPageDots[d2].style.setProperty('height', (baseDotH + perDot) + 'px', 'important');
            }
            usedSlack += perDot * lastPageDots.length;
          }
        }
        if (lastPageTbls.length) {
          const perTbl = Math.min(10, Math.floor((slackPx * 0.25) / lastPageTbls.length));
          if (perTbl > 0) {
            const baseMb = parseFloat(window.getComputedStyle(lastPageTbls[0]).marginBottom) || 6;
            for (let t2 = 0; t2 < lastPageTbls.length; t2++) {
              lastPageTbls[t2].setAttribute('data-raed-anchored', '1');
              lastPageTbls[t2].style.setProperty('margin-bottom', (baseMb + perTbl) + 'px', 'important');
            }
            usedSlack += perTbl * lastPageTbls.length;
          }
        }
        const remClose = Math.max(0, slackPx - usedSlack);
        const curCloseMt = parseFloat(window.getComputedStyle(closingEl).marginTop) || 8;
        if (remClose > 2) {
          closingEl.setAttribute('data-raed-anchored', '1');
          closingEl.style.setProperty('margin-top', Math.round(curCloseMt + remClose) + 'px', 'important');
        }
        const afterAnchor = simPreview();
        if (afterAnchor.pages > TARGET_P) {
          closingEl.style.setProperty('margin-top', Math.max(8, Math.round(curCloseMt + remClose * 0.5)) + 'px', 'important');
          res = simPreview();
        } else {
          res = afterAnchor;
        }
      }
    }

    function dNumLocal(n) {
      const s = String(n);
      if (isSec) return s;
      const e = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
      return s.replace(/\d/g, function (d) { return e[Number(d)] || d; });
    }

    res.manualBreaks.forEach(function (brk) {
      if (!brk.parentNode) return;
      const hEl = document.createElement('div');
      hEl.className = 'a4-next-page-hint';
      hEl.innerHTML = '<span class="a4-hint-side"></span><span class="a4-page-num-lbl"></span><span class="a4-hint-next">انتقل للصفحة التالية ◀</span>';
      brk.parentNode.insertBefore(hEl, brk);
    });
    res.wrapNodes.forEach(function (item) {
      const target = item.node;
      if (!target || !target.parentNode) return;
      const hEl = document.createElement('div');
      hEl.className = 'a4-next-page-hint';
      hEl.innerHTML = '<span class="a4-hint-side"></span><span class="a4-page-num-lbl"></span><span class="a4-hint-next">انتقل للصفحة التالية ◀</span>';
      const gEl = document.createElement('div');
      gEl.className = 'a4-page-guide';
      gEl.setAttribute('data-page-label', 'بداية صفحة ' + dNumLocal(item.pageNo));
      if (target.tagName === 'TR') {
        const tbl = target.parentNode && target.parentNode.parentNode;
        if (tbl && tbl.parentNode) {
          tbl.parentNode.insertBefore(hEl, tbl);
          tbl.parentNode.insertBefore(gEl, tbl);
        }
      } else {
        target.parentNode.insertBefore(hEl, target);
        target.parentNode.insertBefore(gEl, target);
      }
    });

    const numLbls = sheet.querySelectorAll('.a4-next-page-hint .a4-page-num-lbl');
    for (let i = 0; i < numLbls.length; i++) {
      numLbls[i].textContent = 'صفحة ' + dNumLocal(i + 1);
    }
    const closeFooterEl = sheet.querySelector('.a4-closing-footer-num');
    if (closeFooterEl) closeFooterEl.textContent = 'صفحة ' + dNumLocal(res.pages || 1);
    const akFooterEl = sheet.querySelector('.a4-ak-footer-num');
    if (akFooterEl) akFooterEl.textContent = 'صفحة ' + dNumLocal((res.pages || 1) + 1);

    const phraseEls = sheet.querySelectorAll('.a4-hdr-pages-phrase');
    if (phraseEls.length) {
      const n = Math.max(1, Math.round(res.pages || 1));
      const phrase = (n === 1) ? 'الأسئلة في صفحة واحدة' : ((n === 2) ? 'الأسئلة في صفحتين' : ((n <= 10) ? ('الأسئلة في ' + dNumLocal(n) + ' صفحات') : ('الأسئلة في ' + dNumLocal(n) + ' صفحة')));
      for (let i = 0; i < phraseEls.length; i++) phraseEls[i].textContent = phrase;
    }

    const fillPct = Math.round((res.lastUsed / Math.max(1, pageH)) * 100);
    containerEl.dataset.fitInfo = JSON.stringify({ pages: res.pages, targetP: TARGET_P, fillPct: fillPct, scale: Math.round(lo * 100) / 100 });
    return { examPages: res.pages, fillPct: fillPct, scale: lo };
  }

  global.ExamExporter = {
    buildExamPreviewHTML: buildExamPreviewHTML,
    refineLivePreviewFit: refineLivePreviewFit,
    buildOfflineDocxBytes: buildOfflineDocxBytes,
    exportDocx: exportDocx,
    exportPdf: exportPdf,
    groupQuestions: groupQuestions,
    computeTotalMarks: computeTotalMarks,
    resolveEssayRequiredCount: resolveEssayRequiredCount,
    computePagePlan: computePagePlan,
    resolveExamFontCfg: resolveExamFontCfg,
    resolveMatchingColWidths: resolveMatchingColWidths,
    MATCH_LETTERS_AR: MATCH_LETTERS_AR,
    MATCH_LETTERS_EN: MATCH_LETTERS_EN
  };
})(typeof window !== 'undefined' ? window : globalThis);
