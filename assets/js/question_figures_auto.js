/**
 * Automatic Geometric, Graph & Scientific SVG Figure Engine
 * Generates crisp, mathematically exact SVG figures for questions that need
 * visual diagrams across Question Bank, Lesson View, Exam Builder, Print & Word Export.
 */
(function (global) {
  'use strict';

  const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toWestern(s) {
    return String(s == null ? '' : s)
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/٫/g, '.')
      .replace(/،/g, ',');
  }

  function toEastern(s) {
    return String(s == null ? '' : s).replace(/\d/g, function (d) {
      return EASTERN_DIGITS[Number(d)] || d;
    });
  }

  function fmtNum(s, isSec) {
    const str = String(s == null ? '' : s);
    return isSec ? toWestern(str) : toEastern(str);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(s) {
    return String(s == null ? '' : s)
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&radic;/gi, '√')
      .replace(/&le;/gi, '≤')
      .replace(/&ge;/gi, '≥')
      .replace(/&ne;/gi, '≠')
      .replace(/&deg;/gi, '°')
      .replace(/&times;/gi, '×')
      .replace(/\\dfrac|\\frac/g, '')
      .replace(/\\triangle/g, '△')
      .replace(/\\angle/g, '∠')
      .replace(/\\cong/g, '≅')
      .replace(/\\parallel/g, '∥')
      .replace(/\\perp/g, '⊥')
      .replace(/\\overline\{([^}]*)\}/g, '$1')
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanExpr(s) {
    return String(s == null ? '' : s)
      .replace(/[{}]/g, '')
      .replace(/\\overline/g, '')
      .replace(/\\angle/g, '∠')
      .replace(/\\triangle/g, '△')
      .replace(/\\sqrt/g, '√')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function svgToDataUrl(svgStr) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  }

  function svgDoc(w, h, body) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/>' +
      '<defs>' +
      '<marker id="arrBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#1d4ed8"/></marker>' +
      '<marker id="arrDark" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L5,3 L0,6 Z" fill="#334155"/></marker>' +
      '<marker id="arrRed" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#dc2626"/></marker>' +
      '</defs>' +
      '<style>' +
      'text{font-family:"Segoe UI",Tahoma,Arial,sans-serif;dominant-baseline:central;}' +
      '.lbl{font-size:14.5px;font-weight:800;fill:#000000;}' +
      '.vtx{font-size:16px;font-weight:900;fill:#1e3a8a;}' +
      '.ang{font-size:14px;font-weight:800;fill:#b91c1c;}' +
      '.dim{font-size:14.5px;font-weight:800;fill:#0369a1;}' +
      '.sub{font-size:12.5px;font-weight:700;fill:#1e293b;}' +
      '</style>' +
      body +
      '</svg>'
    );
  }

  function tickMark(x1, y1, x2, y2, count, color) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 6;
    const ny = (dx / len) * 6;
    const ux = (dx / len) * 3.5;
    const uy = (dy / len) * 3.5;
    let out = '';
    const offsets = count === 2 ? [-1, 1] : [0];
    offsets.forEach(function (k) {
      const cx = mx + ux * k;
      const cy = my + uy * k;
      out += '<line x1="' + (cx - nx).toFixed(1) + '" y1="' + (cy - ny).toFixed(1) +
             '" x2="' + (cx + nx).toFixed(1) + '" y2="' + (cy + ny).toFixed(1) +
             '" stroke="' + (color || '#dc2626') + '" stroke-width="2" stroke-linecap="round"/>';
    });
    return out;
  }

  function pillText(x, y, txt, cls, bg) {
    const safe = esc(txt);
    const approxW = Math.max(24, safe.length * 7.8 + 12);
    return (
      '<rect x="' + (x - approxW / 2).toFixed(1) + '" y="' + (y - 11).toFixed(1) + '" width="' + approxW.toFixed(1) + '" height="22" rx="6" fill="' + (bg || 'rgba(255,255,255,0.92)') + '" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" class="' + (cls || 'lbl') + '">' + safe + '</text>'
    );
  }

  // ==================== 1. TRIANGLES ====================
  function drawEquilateralTriangle(v, sideLabels, topNote, isSec) {
    const w = 320, h = 210;
    const A = [160, 34], B = [72, 174], C = [248, 174];
    let body =
      '<polygon points="' + A.join(',') + ' ' + B.join(',') + ' ' + C.join(',') + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>' +
      tickMark(A[0], A[1], B[0], B[1], 1) +
      tickMark(B[0], B[1], C[0], C[1], 1) +
      tickMark(A[0], A[1], C[0], C[1], 1) +
      '<text x="' + A[0] + '" y="18" text-anchor="middle" class="vtx">' + esc(v[0]) + '</text>' +
      '<text x="' + (B[0] - 14) + '" y="' + (B[1] + 4) + '" text-anchor="middle" class="vtx">' + esc(v[1]) + '</text>' +
      '<text x="' + (C[0] + 14) + '" y="' + (C[1] + 4) + '" text-anchor="middle" class="vtx">' + esc(v[2]) + '</text>';

    if (sideLabels[0]) body += pillText(94, 98, fmtNum(sideLabels[0], isSec), 'dim');
    if (sideLabels[1]) body += pillText(160, 192, fmtNum(sideLabels[1], isSec), 'dim');
    if (sideLabels[2]) body += pillText(226, 98, fmtNum(sideLabels[2], isSec), 'dim');
    if (topNote) body += '<text x="160" y="16" text-anchor="middle" class="sub">' + esc(fmtNum(topNote, isSec)) + '</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawIsoscelesTriangle(v, legLeft, legRight, baseLbl, vertexAng, baseAng, isSec) {
    const w = 320, h = 215;
    const T = [160, 32], L = [78, 174], R = [242, 174];
    let body =
      '<polygon points="' + T.join(',') + ' ' + L.join(',') + ' ' + R.join(',') + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>' +
      tickMark(T[0], T[1], L[0], L[1], 2) +
      tickMark(T[0], T[1], R[0], R[1], 2) +
      '<text x="' + T[0] + '" y="17" text-anchor="middle" class="vtx">' + esc(v[0]) + '</text>' +
      '<text x="' + (L[0] - 14) + '" y="' + (L[1] + 4) + '" text-anchor="middle" class="vtx">' + esc(v[1]) + '</text>' +
      '<text x="' + (R[0] + 14) + '" y="' + (R[1] + 4) + '" text-anchor="middle" class="vtx">' + esc(v[2]) + '</text>';

    if (legLeft) body += pillText(98, 96, fmtNum(legLeft, isSec), 'dim');
    if (legRight) body += pillText(222, 96, fmtNum(legRight, isSec), 'dim');
    if (baseLbl) body += pillText(160, 194, fmtNum(baseLbl, isSec), 'dim');
    if (vertexAng) {
      body += '<path d="M 145,58 A 28,28 0 0,0 175,58" fill="none" stroke="#dc2626" stroke-width="1.8"/>';
      body += '<text x="160" y="72" text-anchor="middle" class="ang">' + esc(fmtNum(vertexAng, isSec)) + '</text>';
    }
    if (baseAng) {
      body += '<path d="M 96,174 A 22,22 0 0,0 89,155" fill="none" stroke="#dc2626" stroke-width="1.8"/>';
      body += '<text x="116" y="160" text-anchor="middle" class="ang">' + esc(fmtNum(baseAng, isSec)) + '</text>';
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawRightTriangle(legV, legH, hyp, angTop, angRight, isSec) {
    const w = 320, h = 210;
    const T = [74, 34], C = [74, 170], R = [254, 170];
    let body =
      '<polygon points="' + T.join(',') + ' ' + C.join(',') + ' ' + R.join(',') + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polyline points="74,154 90,154 90,170" fill="none" stroke="#dc2626" stroke-width="1.8"/>';

    if (legV) body += pillText(44, 102, fmtNum(legV, isSec), 'dim');
    if (legH) body += pillText(164, 190, fmtNum(legH, isSec), 'dim');
    if (hyp) body += pillText(180, 92, fmtNum(hyp, isSec), 'ang');
    if (angTop) {
      body += '<path d="M 74,60 A 26,26 0 0,0 95,52" fill="none" stroke="#dc2626" stroke-width="1.8"/>';
      body += '<text x="104" y="72" text-anchor="middle" class="ang">' + esc(fmtNum(angTop, isSec)) + '</text>';
    }
    if (angRight) {
      body += '<path d="M 226,170 A 28,28 0 0,1 232,152" fill="none" stroke="#dc2626" stroke-width="1.8"/>';
      body += '<text x="206" y="156" text-anchor="middle" class="ang">' + esc(fmtNum(angRight, isSec)) + '</text>';
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawGeneralTriangle(v, sides, angs, extAng, isSec) {
    const w = 340, h = 215;
    const A = [148, 34], B = [56, 170], C = [232, 170];
    let body =
      '<polygon points="' + A.join(',') + ' ' + B.join(',') + ' ' + C.join(',') + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>';
    if (extAng) {
      body += '<line x1="232" y1="170" x2="314" y2="170" stroke="#1e3a8a" stroke-width="2.2" stroke-dasharray="5,3"/>';
      body += '<path d="M 220,151 A 23,23 0 0,1 255,170" fill="none" stroke="#dc2626" stroke-width="2"/>';
      body += pillText(278, 146, fmtNum(extAng, isSec), 'ang');
    }
    body +=
      '<text x="' + A[0] + '" y="18" text-anchor="middle" class="vtx">' + esc(v[0]) + '</text>' +
      '<text x="' + (B[0] - 14) + '" y="' + (B[1] + 4) + '" text-anchor="middle" class="vtx">' + esc(v[1]) + '</text>' +
      '<text x="' + (C[0] + (extAng ? 0 : 14)) + '" y="' + (C[1] + 18) + '" text-anchor="middle" class="vtx">' + esc(v[2]) + '</text>';
    if (sides[0]) body += pillText(88, 96, fmtNum(sides[0], isSec), 'dim');
    if (sides[1]) body += pillText(144, 192, fmtNum(sides[1], isSec), 'dim');
    if (sides[2]) body += pillText(206, 96, fmtNum(sides[2], isSec), 'dim');
    if (angs[0]) body += '<text x="148" y="64" text-anchor="middle" class="ang">' + esc(fmtNum(angs[0], isSec)) + '</text>';
    if (angs[1]) body += '<text x="88" y="156" text-anchor="middle" class="ang">' + esc(fmtNum(angs[1], isSec)) + '</text>';
    if (angs[2]) body += '<text x="202" y="156" text-anchor="middle" class="ang">' + esc(fmtNum(angs[2], isSec)) + '</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawCongruentTriangles(v1, v2, s1, s2, isSec) {
    const w = 360, h = 195;
    let body =
      '<polygon points="88,36 32,154 152,154" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '<polygon points="264,36 208,154 328,154" fill="#ecfdf5" stroke="#047857" stroke-width="2.2"/>' +
      '<text x="180" y="96" text-anchor="middle" class="vtx" style="font-size:18px;">≅</text>' +
      '<text x="88" y="21" text-anchor="middle" class="vtx">' + esc(v1[0]) + '</text>' +
      '<text x="22" y="162" text-anchor="middle" class="vtx">' + esc(v1[1]) + '</text>' +
      '<text x="158" y="162" text-anchor="middle" class="vtx">' + esc(v1[2]) + '</text>' +
      '<text x="264" y="21" text-anchor="middle" class="vtx" style="fill:#047857">' + esc(v2[0]) + '</text>' +
      '<text x="198" y="162" text-anchor="middle" class="vtx" style="fill:#047857">' + esc(v2[1]) + '</text>' +
      '<text x="334" y="162" text-anchor="middle" class="vtx" style="fill:#047857">' + esc(v2[2]) + '</text>';
    if (s1 && s1[0]) body += '<text x="48" y="92" text-anchor="middle" class="dim">' + esc(fmtNum(s1[0], isSec)) + '</text>';
    if (s1 && s1[1]) body += '<text x="92" y="172" text-anchor="middle" class="dim">' + esc(fmtNum(s1[1], isSec)) + '</text>';
    if (s1 && s1[2]) body += '<text x="130" y="92" text-anchor="middle" class="dim">' + esc(fmtNum(s1[2], isSec)) + '</text>';
    if (s2 && s2[0]) body += '<text x="224" y="92" text-anchor="middle" class="dim">' + esc(fmtNum(s2[0], isSec)) + '</text>';
    if (s2 && s2[1]) body += '<text x="268" y="172" text-anchor="middle" class="dim">' + esc(fmtNum(s2[1], isSec)) + '</text>';
    if (s2 && s2[2]) body += '<text x="306" y="92" text-anchor="middle" class="dim">' + esc(fmtNum(s2[2], isSec)) + '</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 2. ANGLES & PARALLEL LINES ====================
  function drawAnglePair(kind, lbl1, lbl2, isSec) {
    const w = 320, h = 190;
    let body = '';
    if (kind === 'complementary') {
      body =
        '<line x1="78" y1="30" x2="78" y2="155" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<line x1="78" y1="155" x2="255" y2="155" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<polyline points="78,139 94,139 94,155" fill="none" stroke="#64748b" stroke-width="1.6"/>' +
        '<line x1="78" y1="155" x2="215" y2="62" stroke="#2563eb" stroke-width="2.2"/>' +
        '<path d="M 78,108 A 47,47 0 0,1 118,128" fill="none" stroke="#dc2626" stroke-width="2"/>' +
        '<path d="M 134,117 A 68,68 0 0,1 146,155" fill="none" stroke="#059669" stroke-width="2"/>' +
        pillText(118, 86, fmtNum(lbl1, isSec), 'ang') +
        pillText(196, 132, fmtNum(lbl2, isSec), 'dim');
    } else if (kind === 'supplementary') {
      body =
        '<line x1="34" y1="145" x2="286" y2="145" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<circle cx="160" cy="145" r="3.5" fill="#1e3a8a"/>' +
        '<line x1="160" y1="145" x2="232" y2="48" stroke="#2563eb" stroke-width="2.4"/>' +
        '<path d="M 118,145 A 42,42 0 0,1 185,111" fill="none" stroke="#dc2626" stroke-width="2"/>' +
        '<path d="M 190,104 A 52,52 0 0,1 212,145" fill="none" stroke="#059669" stroke-width="2"/>' +
        pillText(114, 96, fmtNum(lbl1, isSec), 'ang') +
        pillText(234, 118, fmtNum(lbl2, isSec), 'dim');
    } else {
      // vertical angles (X intersection)
      body =
        '<line x1="48" y1="45" x2="272" y2="148" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<line x1="48" y1="148" x2="272" y2="45" stroke="#2563eb" stroke-width="2.5"/>' +
        '<path d="M 118,77 A 46,46 0 0,1 118,116" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
        '<path d="M 202,77 A 46,46 0 0,0 202,116" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
        pillText(74, 96, fmtNum(lbl1, isSec), 'ang') +
        pillText(246, 96, fmtNum(lbl2, isSec), 'ang');
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawParallelTransversal(lineLabels, pairType, lblA, lblB, isSec, dualTrans) {
    const w = 340, h = 210;
    let body =
      '<line x1="34" y1="68" x2="306" y2="68" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<line x1="34" y1="148" x2="306" y2="148" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<polyline points="274,63 284,68 274,73" fill="none" stroke="#1e3a8a" stroke-width="2"/>' +
      '<polyline points="274,143 284,148 274,153" fill="none" stroke="#1e3a8a" stroke-width="2"/>' +
      '<text x="20" y="68" text-anchor="middle" class="vtx">' + esc(lineLabels[0] || 'a') + '</text>' +
      '<text x="20" y="148" text-anchor="middle" class="vtx">' + esc(lineLabels[1] || 'b') + '</text>';

    if (pairType === 'perp') {
      body +=
        '<line x1="170" y1="22" x2="170" y2="190" stroke="#2563eb" stroke-width="2.3"/>' +
        '<polyline points="170,84 186,84 186,68" fill="none" stroke="#dc2626" stroke-width="1.8"/>' +
        '<polyline points="170,164 186,164 186,148" fill="none" stroke="#059669" stroke-width="1.8"/>' +
        '<text x="202" y="54" text-anchor="middle" class="ang">' + fmtNum('90°', isSec) + '</text>';
      return svgToDataUrl(svgDoc(w, h, body));
    }

    body += '<line x1="112" y1="188" x2="228" y2="26" stroke="#2563eb" stroke-width="2.3"/>';
    if (dualTrans) {
      body += '<line x1="215" y1="188" x2="275" y2="26" stroke="#059669" stroke-width="2.1"/>';
    }

    if (pairType === 'alt_int') {
      body += pillText(152, 86, fmtNum(lblA, isSec), 'ang');
      body += pillText(186, 130, fmtNum(lblB, isSec), 'dim');
    } else if (pairType === 'corresponding') {
      body += pillText(224, 50, fmtNum(lblA, isSec), 'ang');
      body += pillText(172, 130, fmtNum(lblB, isSec), 'dim');
    } else if (pairType === 'consecutive_int') {
      body += pillText(214, 88, fmtNum(lblA, isSec), 'ang');
      body += pillText(184, 130, fmtNum(lblB, isSec), 'dim');
    } else if (pairType === 'alt_ext') {
      body += pillText(154, 48, fmtNum(lblA, isSec), 'ang');
      body += pillText(188, 168, fmtNum(lblB, isSec), 'dim');
    } else {
      body += pillText(220, 48, fmtNum(lblA || '∠1', isSec), 'ang');
      body += pillText(178, 130, fmtNum(lblB || '؟', isSec), 'dim');
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 3. QUADRILATERALS & POLYGONS ====================
  function drawRectangle(wLbl, hLbl, centerLbl, frameLbl, isSec) {
    const w = 320, h = 195;
    let body = '';
    if (frameLbl) {
      body += '<rect x="52" y="24" width="216" height="142" fill="#fde68a" stroke="#b45309" stroke-width="2"/>';
      body += '<rect x="78" y="44" width="164" height="102" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>';
      body += pillText(160, 95, fmtNum(centerLbl || '', isSec), 'dim');
      body += pillText(254, 95, fmtNum(frameLbl, isSec), 'ang');
    } else {
      body += '<rect x="64" y="40" width="192" height="110" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>';
      body += '<polyline points="64,136 78,136 78,150" fill="none" stroke="#64748b" stroke-width="1.5"/>';
      if (wLbl) body += pillText(160, 170, fmtNum(wLbl, isSec), 'dim');
      if (hLbl) body += pillText(278, 95, fmtNum(hLbl, isSec), 'dim');
      if (centerLbl) body += pillText(160, 95, fmtNum(centerLbl, isSec), 'ang');
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawSquare(sideLbl, centerLbl, diagLbl, isSec) {
    const w = 300, h = 195;
    let body =
      '<rect x="85" y="34" width="130" height="130" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
      tickMark(85, 34, 215, 34, 1) +
      tickMark(215, 34, 215, 164, 1) +
      tickMark(85, 164, 215, 164, 1) +
      tickMark(85, 34, 85, 164, 1);
    if (diagLbl) {
      body += '<line x1="85" y1="164" x2="215" y2="34" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>';
      body += pillText(152, 98, fmtNum(diagLbl, isSec), 'ang');
    }
    if (sideLbl) body += pillText(150, 178, fmtNum(sideLbl, isSec), 'dim');
    if (centerLbl && !diagLbl) body += pillText(150, 99, fmtNum(centerLbl, isSec), 'ang');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawParallelogram(bLbl, hLbl, diagonalMode, vLabels, isSec) {
    const w = 330, h = 200;
    const v = vLabels || ['A', 'B', 'C', 'D'];
    let body =
      '<polygon points="96,42 268,42 230,156 58,156" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>';
    if (diagonalMode) {
      body += '<line x1="96" y1="42" x2="230" y2="156" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>';
    } else if (hLbl) {
      body += '<line x1="96" y1="42" x2="96" y2="156" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4,3"/>';
      body += '<polyline points="96,142 110,142 110,156" fill="none" stroke="#dc2626" stroke-width="1.5"/>';
      body += pillText(120, 98, fmtNum(hLbl, isSec), 'ang');
    }
    if (vLabels) {
      body += '<text x="86" y="28" text-anchor="middle" class="vtx">' + esc(v[0]) + '</text>';
      body += '<text x="278" y="28" text-anchor="middle" class="vtx">' + esc(v[1]) + '</text>';
      body += '<text x="242" y="168" text-anchor="middle" class="vtx">' + esc(v[2]) + '</text>';
      body += '<text x="46" y="168" text-anchor="middle" class="vtx">' + esc(v[3]) + '</text>';
    }
    if (bLbl) body += pillText(144, 178, fmtNum(bLbl, isSec), 'dim');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawYardWithFlowerbed(rectW, rectH, bedB, bedH, isSec) {
    const w = 340, h = 200;
    const body =
      '<rect x="44" y="34" width="252" height="128" fill="#cbd5e1" stroke="#334155" stroke-width="2.2"/>' +
      '<polygon points="132,68 232,68 208,128 108,128" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>' +
      '<line x1="132" y1="68" x2="132" y2="128" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,2"/>' +
      pillText(170, 178, fmtNum(rectW, isSec), 'dim') +
      pillText(24, 98, fmtNum(rectH, isSec), 'dim') +
      pillText(166, 140, fmtNum(bedB, isSec), 'lbl') +
      pillText(152, 96, fmtNum(bedH, isSec), 'ang');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawRhombus(isSec) {
    const w = 310, h = 205;
    const body =
      '<polygon points="155,26 262,102 155,178 48,102" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<line x1="155" y1="26" x2="155" y2="178" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,3"/>' +
      '<line x1="48" y1="102" x2="262" y2="102" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,3"/>' +
      '<polyline points="155,88 169,88 169,102" fill="none" stroke="#dc2626" stroke-width="1.6"/>' +
      '<circle cx="155" cy="102" r="3.5" fill="#0f172a"/>' +
      '<text x="155" y="14" text-anchor="middle" class="vtx">A</text>' +
      '<text x="276" y="102" text-anchor="middle" class="vtx">B</text>' +
      '<text x="155" y="192" text-anchor="middle" class="vtx">C</text>' +
      '<text x="34" y="102" text-anchor="middle" class="vtx">D</text>' +
      '<text x="142" y="116" text-anchor="middle" class="ang">M</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawSimilarTrapezoids(isSec) {
    const w = 350, h = 195;
    const body =
      '<polygon points="48,64 114,64 134,142 28,142" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '<text x="81" y="50" text-anchor="middle" class="dim">' + fmtNum('١٠ سم', isSec) + '</text>' +
      '<text x="142" y="104" text-anchor="middle" class="dim">' + fmtNum('١٤ سم', isSec) + '</text>' +
      '<text x="81" y="162" text-anchor="middle" class="vtx">أ ب جـ د</text>' +
      '<text x="166" y="104" text-anchor="middle" class="vtx" style="font-size:18px;">∼</text>' +
      '<polygon points="210,44 304,44 332,156 184,156" fill="#ecfdf5" stroke="#047857" stroke-width="2.2"/>' +
      '<text x="257" y="28" text-anchor="middle" class="dim">' + fmtNum('١٥ سم', isSec) + '</text>' +
      '<text x="330" y="102" text-anchor="middle" class="ang">' + fmtNum('؟', isSec) + '</text>' +
      '<text x="257" y="174" text-anchor="middle" class="vtx" style="fill:#047857">س ص ع ل</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawRegularPolygon(sides, label, isSec) {
    const w = 280, h = 195;
    const cx = 140, cy = 98, r = 68;
    const n = Math.min(12, Math.max(5, sides || 6));
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    const body =
      '<polygon points="' + pts.join(' ') + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/>' +
      pillText(cx, cy, fmtNum(label || (sides + ' أضلاع'), isSec), 'vtx');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 4. 3D SOLIDS ====================
  function drawCuboid(lLbl, wLbl, hLbl, options, isSec) {
    const w = 340, h = 215;
    const opts = options || {};
    let body =
      // Back hidden edges
      '<line x1="110" y1="36" x2="110" y2="132" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      '<line x1="110" y1="132" x2="270" y2="132" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      '<line x1="72" y1="168" x2="110" y2="132" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      // Front face
      '<rect x="72" y="72" width="160" height="96" fill="rgba(219,234,254,0.55)" stroke="#1e3a8a" stroke-width="2.2"/>' +
      // Top & side faces
      '<polygon points="72,72 110,36 270,36 232,72" fill="rgba(191,219,254,0.5)" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<polygon points="232,72 270,36 270,132 232,168" fill="rgba(147,197,253,0.45)" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>';

    if (opts.waterRatio) {
      const wh = Math.round(96 * opts.waterRatio);
      const wy = 168 - wh;
      body += '<rect x="73" y="' + wy + '" width="158" height="' + wh + '" fill="rgba(56,189,248,0.45)" stroke="#0284c7" stroke-width="1.5"/>';
      body += pillText(152, wy + wh / 2, fmtNum(opts.waterLbl || '', isSec), 'dim');
    }
    if (opts.spaceDiag) {
      body += '<line x1="72" y1="168" x2="270" y2="36" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,3"/>';
      body += '<line x1="72" y1="168" x2="270" y2="132" stroke="#059669" stroke-width="1.8" stroke-dasharray="4,3"/>';
    }
    if (opts.vertices) {
      body +=
        '<text x="60" y="172" class="vtx">A</text><text x="234" y="178" class="vtx">B</text>' +
        '<text x="278" y="134" class="vtx">C</text><text x="102" y="128" class="vtx">D</text>' +
        '<text x="60" y="68" class="vtx">E</text><text x="232" y="64" class="vtx">F</text>' +
        '<text x="278" y="34" class="vtx">G</text><text x="104" y="26" class="vtx">H</text>';
    }
    if (lLbl) body += pillText(152, 188, fmtNum(lLbl, isSec), 'dim');
    if (wLbl) body += pillText(264, 158, fmtNum(wLbl, isSec), 'dim');
    if (hLbl) body += pillText(46, 120, fmtNum(hLbl, isSec), 'ang');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawCylinder(rLbl, hLbl, isSec) {
    const w = 300, h = 210;
    const body =
      '<path d="M 92,58 L 92,154 A 58,18 0 0,0 208,154 L 208,58" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<ellipse cx="150" cy="58" rx="58" ry="18" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<path d="M 92,154 A 58,18 0 0,1 208,154" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      '<line x1="150" y1="58" x2="208" y2="58" stroke="#dc2626" stroke-width="2"/>' +
      '<circle cx="150" cy="58" r="3" fill="#dc2626"/>' +
      pillText(180, 40, fmtNum(rLbl || 'r', isSec), 'ang') +
      pillText(246, 108, fmtNum(hLbl || 'h', isSec), 'dim');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawPyramid(kind, layers, isSec) {
    const w = 320, h = 205;
    let body = '';
    if (kind === 'spheres') {
      const counts = [1, 4, 9, 16, 25];
      for (let i = 0; i < 5; i++) {
        const y = 32 + i * 32;
        const barW = 28 + i * 44;
        body += '<rect x="' + (160 - barW / 2) + '" y="' + y + '" width="' + barW + '" height="24" rx="8" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.8"/>';
        body += '<text x="160" y="' + (y + 12) + '" text-anchor="middle" class="lbl">' + fmtNum(counts[i] + ' كرة', isSec) + '</text>';
      }
      return svgToDataUrl(svgDoc(w, h, body));
    }
    body =
      '<polygon points="160,26 78,150 184,174 248,136" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<line x1="160" y1="26" x2="184" y2="174" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '<line x1="78" y1="150" x2="136" y2="124" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      '<line x1="136" y1="124" x2="248" y2="136" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      '<line x1="160" y1="26" x2="136" y2="124" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3"/>' +
      pillText(160, 188, fmtNum(layers || 'هرم رباعي', isSec), 'dim');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawTriangularPrism(isSec) {
    const w = 320, h = 200;
    const body =
      '<polygon points="62,158 188,158 125,62" fill="rgba(219,234,254,0.65)" stroke="#1e3a8a" stroke-width="2.3"/>' +
      '<polygon points="160,122 266,122 214,34" fill="none" stroke="#94a3b8" stroke-width="1.7" stroke-dasharray="4,3"/>' +
      '<line x1="125" y1="62" x2="214" y2="34" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '<line x1="188" y1="158" x2="266" y2="122" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '<line x1="62" y1="158" x2="160" y2="122" stroke="#94a3b8" stroke-width="1.7" stroke-dasharray="4,3"/>' +
      '<line x1="214" y1="34" x2="214" y2="122" stroke="#dc2626" stroke-width="2"/>' +
      '<line x1="62" y1="158" x2="188" y2="158" stroke="#059669" stroke-width="2.8"/>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 5. CIRCLES & PINHOLE & COLLINEAR ====================
  function drawCircleFigure(opts, isSec) {
    const w = 310, h = 205;
    const cx = 155, cy = 102, r = 68;
    let body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>';
    body += '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#dc2626"/>';
    if (opts.chordDist) {
      // Sprinkler r=10, dist=8 chord problem
      body += '<line x1="88" y1="138" x2="222" y2="138" stroke="#0f172a" stroke-width="3"/>';
      body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="138" stroke="#059669" stroke-width="2" stroke-dasharray="4,2"/>';
      body += '<line x1="' + cx + '" y1="' + cy + '" x2="210" y2="138" stroke="#dc2626" stroke-width="2"/>';
      body += pillText(195, 110, fmtNum(opts.rLbl, isSec), 'ang');
      body += pillText(130, 120, fmtNum(opts.dLbl, isSec), 'dim');
      body += pillText(155, 156, fmtNum(opts.chordLbl || '؟', isSec), 'lbl');
    } else if (opts.nPoints) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
        body += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="#dc2626"/>';
      }
      body += '<line x1="223" y1="102" x2="121" y2="43" stroke="#2563eb" stroke-width="1.5"/>';
      body += '<line x1="223" y1="102" x2="121" y2="161" stroke="#2563eb" stroke-width="1.5"/>';
      body += '<line x1="121" y1="43" x2="121" y2="161" stroke="#2563eb" stroke-width="1.5"/>';
    } else {
      body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#dc2626" stroke-width="2.2"/>';
      if (opts.rLbl) body += pillText(cx + r / 2, cy - 18, fmtNum(opts.rLbl, isSec), 'ang');
      if (opts.centerLbl) body += '<text x="' + (cx - 10) + '" y="' + (cy + 14) + '" class="vtx">' + esc(fmtNum(opts.centerLbl, isSec)) + '</text>';
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawIndirectMoon(isSec) {
    const w = 360, h = 195;
    const body =
      '<circle cx="44" cy="98" r="7" fill="#0f172a"/>' +
      '<text x="44" y="122" text-anchor="middle" class="sub">العين</text>' +
      '<line x1="44" y1="98" x2="310" y2="34" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="4,3"/>' +
      '<line x1="44" y1="98" x2="310" y2="162" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="4,3"/>' +
      '<line x1="118" y1="80" x2="118" y2="116" stroke="#dc2626" stroke-width="4"/>' +
      '<circle cx="310" cy="98" r="32" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>' +
      '<text x="310" y="98" text-anchor="middle" class="lbl">القمر</text>' +
      pillText(82, 148, fmtNum('٧٥ سم', isSec), 'dim') +
      pillText(126, 56, fmtNum('٠٫٦ سم', isSec), 'ang') +
      pillText(205, 166, fmtNum('٣٨٦٠٠٠ كم', isSec), 'dim');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawCollinearSegment(labels, isSec) {
    const w = 330, h = 120;
    const xs = [46, 126, 206, 284];
    let body = '<line x1="36" y1="62" x2="294" y2="62" stroke="#1e3a8a" stroke-width="2.6"/>';
    labels.forEach(function (lbl, idx) {
      const x = xs[idx] || 46 + idx * 70;
      body += '<circle cx="' + x + '" cy="62" r="4.5" fill="#dc2626"/>';
      body += '<text x="' + x + '" y="38" text-anchor="middle" class="vtx">' + esc(fmtNum(lbl, isSec)) + '</text>';
    });
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 6. COORDINATE PLANE, LINES & CONICS ====================
  function drawCoordScene(scene, isSec) {
    const w = 330, h = 230;
    const padL = 36, padR = 24, padT = 22, padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pts = scene.points || [];
    const lines = scene.lines || [];
    let minX = -6, maxX = 6, minY = -6, maxY = 6;
    const allX = [], allY = [];
    pts.forEach(function (p) { allX.push(p.x); allY.push(p.y); });
    lines.forEach(function (ln) {
      if (ln.p1) { allX.push(ln.p1[0]); allY.push(ln.p1[1]); }
      if (ln.p2) { allX.push(ln.p2[0]); allY.push(ln.p2[1]); }
    });
    if (scene.bounds) {
      minX = scene.bounds[0]; maxX = scene.bounds[1]; minY = scene.bounds[2]; maxY = scene.bounds[3];
    } else if (allX.length) {
      minX = Math.min(-2, Math.min.apply(null, allX) - 2);
      maxX = Math.max(2, Math.max.apply(null, allX) + 2);
      minY = Math.min(-2, Math.min.apply(null, allY) - 2);
      maxY = Math.max(2, Math.max.apply(null, allY) + 2);
    }
    const span = Math.max(maxX - minX, maxY - minY, 6);
    const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
    minX = midX - span / 2; maxX = midX + span / 2;
    minY = midY - span / 2; maxY = midY + span / 2;

    function sx(x) { return padL + ((x - minX) / (maxX - minX)) * plotW; }
    function sy(y) { return padT + ((maxY - y) / (maxY - minY)) * plotH; }

    let body = '<rect x="' + padL + '" y="' + padT + '" width="' + plotW + '" height="' + plotH + '" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>';
    // grid
    const step = span <= 12 ? 1 : (span <= 24 ? 2 : Math.ceil(span / 8));
    for (let gx = Math.ceil(minX / step) * step; gx <= maxX; gx += step) {
      const px = sx(gx);
      body += '<line x1="' + px.toFixed(1) + '" y1="' + padT + '" x2="' + px.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0" stroke-width="1"/>';
    }
    for (let gy = Math.ceil(minY / step) * step; gy <= maxY; gy += step) {
      const py = sy(gy);
      body += '<line x1="' + padL + '" y1="' + py.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + py.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>';
    }
    // axes
    const ax0 = Math.max(padL, Math.min(padL + plotW, sx(0)));
    const ay0 = Math.max(padT, Math.min(padT + plotH, sy(0)));
    body += '<line x1="' + padL + '" y1="' + ay0.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + ay0.toFixed(1) + '" stroke="#475569" stroke-width="1.6"/>';
    body += '<line x1="' + ax0.toFixed(1) + '" y1="' + padT + '" x2="' + ax0.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#475569" stroke-width="1.6"/>';
    body += '<text x="' + (padL + plotW + 10) + '" y="' + ay0.toFixed(1) + '" class="sub">' + (isSec ? 'x' : 'س') + '</text>';
    body += '<text x="' + ax0.toFixed(1) + '" y="' + (padT - 10) + '" text-anchor="middle" class="sub">' + (isSec ? 'y' : 'ص') + '</text>';

    // Optional polygons
    if (scene.polygon && scene.polygon.length >= 3) {
      const pStr = scene.polygon.map(function (p) { return sx(p[0]).toFixed(1) + ',' + sy(p[1]).toFixed(1); }).join(' ');
      body += '<polygon points="' + pStr + '" fill="rgba(37,99,235,0.18)" stroke="#1d4ed8" stroke-width="2.2"/>';
    }
    if (scene.polygon2 && scene.polygon2.length >= 3) {
      const p2Str = scene.polygon2.map(function (p) { return sx(p[0]).toFixed(1) + ',' + sy(p[1]).toFixed(1); }).join(' ');
      body += '<polygon points="' + p2Str + '" fill="rgba(16,185,129,0.16)" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>';
    }
    if (scene.rightLegs && pts.length === 2) {
      const pA = pts[0], pB = pts[1];
      body += '<polyline points="' + sx(pA.x).toFixed(1) + ',' + sy(pA.y).toFixed(1) + ' ' +
        sx(pB.x).toFixed(1) + ',' + sy(pA.y).toFixed(1) + ' ' +
        sx(pB.x).toFixed(1) + ',' + sy(pB.y).toFixed(1) + '" fill="none" stroke="#059669" stroke-width="1.8" stroke-dasharray="4,3"/>';
    }

    // Lines
    lines.forEach(function (ln) {
      if (ln.vertical != null) {
        const vx = sx(ln.vertical);
        body += '<line x1="' + vx.toFixed(1) + '" y1="' + padT + '" x2="' + vx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="' + (ln.color || '#dc2626') + '" stroke-width="2" stroke-dasharray="' + (ln.dash || '5,3') + '"/>';
      } else if (ln.horizontal != null) {
        const hy = sy(ln.horizontal);
        body += '<line x1="' + padL + '" y1="' + hy.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + hy.toFixed(1) + '" stroke="' + (ln.color || '#dc2626') + '" stroke-width="2" stroke-dasharray="' + (ln.dash || '5,3') + '"/>';
      } else if (ln.p1 && ln.p2) {
        body += '<line x1="' + sx(ln.p1[0]).toFixed(1) + '" y1="' + sy(ln.p1[1]).toFixed(1) +
          '" x2="' + sx(ln.p2[0]).toFixed(1) + '" y2="' + sy(ln.p2[1]).toFixed(1) +
          '" stroke="' + (ln.color || '#1d4ed8') + '" stroke-width="2.4" stroke-dasharray="' + (ln.dash || '') + '"/>';
      }
    });

    // Optional curve points
    if (scene.curvePts && scene.curvePts.length >= 2) {
      const d = scene.curvePts.map(function (pt, idx) {
        return (idx === 0 ? 'M ' : ' L ') + sx(pt[0]).toFixed(1) + ' ' + sy(pt[1]).toFixed(1);
      }).join('');
      body += '<path d="' + d + '" fill="none" stroke="' + (scene.curveColor || '#1d4ed8') + '" stroke-width="2.4"/>';
    }
    if (scene.circle) {
      const rx = (scene.circle.rx / (maxX - minX)) * plotW;
      const ry = (scene.circle.ry / (maxY - minY)) * plotH;
      body += '<ellipse cx="' + sx(scene.circle.cx).toFixed(1) + '" cy="' + sy(scene.circle.cy).toFixed(1) +
        '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="rgba(37,99,235,0.12)" stroke="#1d4ed8" stroke-width="2.4"/>';
    }

    // Points
    pts.forEach(function (p) {
      const px = sx(p.x), py = sy(p.y);
      body += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.5" fill="' + (p.color || '#dc2626') + '" stroke="#ffffff" stroke-width="1.2"/>';
      if (p.label) {
        const dy = py < padT + 20 ? 14 : -13;
        body += '<text x="' + px.toFixed(1) + '" y="' + (py + dy).toFixed(1) + '" text-anchor="middle" class="lbl" style="font-size:11px;fill:' + (p.color || '#0f172a') + '">' + esc(fmtNum(p.label, isSec)) + '</text>';
      }
    });

    if (scene.note) body += pillText(w / 2, h - 12, fmtNum(scene.note, isSec), 'dim');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawParabolaFigure(orient, vertexLbl, focusLbl, dirLbl, isSec) {
    const w = 320, h = 210;
    let body =
      '<line x1="36" y1="105" x2="290" y2="105" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="160" y1="22" x2="160" y2="190" stroke="#94a3b8" stroke-width="1.4"/>';
    if (orient === 'right') {
      body += '<path d="M 224,40 Q 90,105 224,170" fill="none" stroke="#1d4ed8" stroke-width="2.6"/>';
      body += '<line x1="112" y1="30" x2="112" y2="180" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>';
      body += '<circle cx="157" cy="105" r="4.5" fill="#1e3a8a"/><circle cx="195" cy="105" r="4.5" fill="#dc2626"/>';
      if (vertexLbl) body += pillText(146, 126, fmtNum(vertexLbl, isSec), 'vtx');
      if (focusLbl) body += pillText(224, 124, fmtNum(focusLbl, isSec), 'ang');
      if (dirLbl) body += pillText(74, 52, fmtNum(dirLbl, isSec), 'dim');
    } else if (orient === 'left') {
      body += '<path d="M 96,40 Q 230,105 96,170" fill="none" stroke="#1d4ed8" stroke-width="2.6"/>';
      body += '<line x1="208" y1="30" x2="208" y2="180" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>';
      body += '<circle cx="163" cy="105" r="4.5" fill="#1e3a8a"/><circle cx="125" cy="105" r="4.5" fill="#dc2626"/>';
      if (vertexLbl) body += pillText(182, 124, fmtNum(vertexLbl, isSec), 'vtx');
      if (focusLbl) body += pillText(104, 124, fmtNum(focusLbl, isSec), 'ang');
    } else if (orient === 'down') {
      body += '<path d="M 76,168 Q 160,30 244,168" fill="none" stroke="#1d4ed8" stroke-width="2.6"/>';
      body += '<line x1="56" y1="54" x2="264" y2="54" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>';
      body += '<circle cx="160" cy="99" r="4.5" fill="#1e3a8a"/><circle cx="160" cy="136" r="4.5" fill="#dc2626"/>';
      if (vertexLbl) body += pillText(160, 82, fmtNum(vertexLbl, isSec), 'vtx');
      if (focusLbl) body += pillText(160, 156, fmtNum(focusLbl, isSec), 'ang');
    } else {
      // up
      body += '<path d="M 76,44 Q 160,182 244,44" fill="none" stroke="#1d4ed8" stroke-width="2.6"/>';
      body += '<line x1="56" y1="158" x2="264" y2="158" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>';
      body += '<circle cx="160" cy="113" r="4.5" fill="#1e3a8a"/><circle cx="160" cy="76" r="4.5" fill="#dc2626"/>';
      if (vertexLbl) body += pillText(160, 132, fmtNum(vertexLbl, isSec), 'vtx');
      if (focusLbl) body += pillText(160, 56, fmtNum(focusLbl, isSec), 'ang');
      if (dirLbl) body += pillText(254, 174, fmtNum(dirLbl, isSec), 'dim');
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawEllipseFigure(aLbl, bLbl, eLbl, isSec) {
    const w = 320, h = 200;
    const body =
      '<line x1="34" y1="100" x2="286" y2="100" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="160" y1="22" x2="160" y2="178" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<ellipse cx="160" cy="100" rx="100" ry="56" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '<circle cx="96" cy="100" r="4" fill="#dc2626"/><circle cx="224" cy="100" r="4" fill="#dc2626"/>' +
      '<circle cx="160" cy="100" r="3.5" fill="#0f172a"/>' +
      pillText(160, 174, fmtNum(aLbl || '2a', isSec), 'dim') +
      (bLbl ? pillText(224, 54, fmtNum(bLbl, isSec), 'ang') : '') +
      (eLbl ? pillText(104, 80, fmtNum(eLbl, isSec), 'lbl') : '');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawHyperbolaFigure(isSec) {
    const w = 320, h = 200;
    const body =
      '<line x1="34" y1="100" x2="286" y2="100" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="160" y1="20" x2="160" y2="180" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="60" y1="28" x2="260" y2="172" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,3"/>' +
      '<line x1="60" y1="172" x2="260" y2="28" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,3"/>' +
      '<path d="M 62,36 Q 134,100 62,164" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>' +
      '<path d="M 258,36 Q 186,100 258,164" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>' +
      '<circle cx="82" cy="100" r="4" fill="#dc2626"/><circle cx="238" cy="100" r="4" fill="#dc2626"/>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 7. NUMBER LINE & CHARTS & PATTERNS ====================
  function drawNumberLine(minV, maxV, pts, midPt, isSec) {
    const w = 340, h = 135;
    const xL = 34, xR = 306, y = 78;
    const sx = function (v) { return xL + ((v - minV) / (maxV - minV || 1)) * (xR - xL); };
    let body = '<line x1="20" y1="' + y + '" x2="320" y2="' + y + '" stroke="#334155" stroke-width="2.2"/>';
    const step = (maxV - minV) <= 12 ? 1 : 2;
    for (let v = minV; v <= maxV; v += step) {
      const x = sx(v);
      body += '<line x1="' + x.toFixed(1) + '" y1="' + (y - 6) + '" x2="' + x.toFixed(1) + '" y2="' + (y + 6) + '" stroke="#475569" stroke-width="1.5"/>';
      body += '<text x="' + x.toFixed(1) + '" y="' + (y + 22) + '" text-anchor="middle" class="sub">' + fmtNum(v, isSec) + '</text>';
    }
    if (midPt != null) {
      const xm = sx(midPt);
      body += '<circle cx="' + xm.toFixed(1) + '" cy="' + y + '" r="4.5" fill="#059669"/>';
      body += '<text x="' + xm.toFixed(1) + '" y="' + (y - 20) + '" text-anchor="middle" class="dim">' + fmtNum('المنتصف ' + midPt, isSec) + '</text>';
    }
    (pts || []).forEach(function (v) {
      const xv = sx(v);
      body += '<circle cx="' + xv.toFixed(1) + '" cy="' + y + '" r="5.5" fill="#dc2626"/>';
    });
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawDotPlot(vals, counts, title, isSec) {
    const w = 350, h = 195;
    const xL = 36, xR = 314, yBase = 152;
    let body = '<text x="175" y="18" text-anchor="middle" class="lbl">' + esc(fmtNum(title || 'التمثيل بالنقاط', isSec)) + '</text>';
    body += '<line x1="24" y1="' + yBase + '" x2="326" y2="' + yBase + '" stroke="#334155" stroke-width="2"/>';
    const n = vals.length;
    vals.forEach(function (v, idx) {
      const x = xL + (idx / Math.max(1, n - 1)) * (xR - xL);
      body += '<line x1="' + x.toFixed(1) + '" y1="' + (yBase - 4) + '" x2="' + x.toFixed(1) + '" y2="' + (yBase + 5) + '" stroke="#475569" stroke-width="1.5"/>';
      body += '<text x="' + x.toFixed(1) + '" y="' + (yBase + 20) + '" text-anchor="middle" class="lbl">' + fmtNum(v, isSec) + '</text>';
      const c = counts[idx] || 0;
      for (let j = 0; j < c; j++) {
        const cy = yBase - 14 - j * 16;
        body += '<text x="' + x.toFixed(1) + '" y="' + cy + '" text-anchor="middle" class="ang" style="font-size:15px;">×</text>';
      }
    });
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawBarChart(labels, values, title, isSec) {
    const w = 350, h = 210;
    const xL = 44, xR = 324, yT = 36, yB = 166;
    const maxV = Math.max.apply(null, values) || 10;
    let body = '<text x="175" y="18" text-anchor="middle" class="lbl">' + esc(fmtNum(title, isSec)) + '</text>';
    body += '<line x1="' + xL + '" y1="' + yT + '" x2="' + xL + '" y2="' + yB + '" stroke="#334155" stroke-width="2"/>';
    body += '<line x1="' + xL + '" y1="' + yB + '" x2="' + xR + '" y2="' + yB + '" stroke="#334155" stroke-width="2"/>';
    const colors = ['#2563eb', '#059669', '#d97706', '#dc2626'];
    const slotW = (xR - xL) / labels.length;
    labels.forEach(function (lbl, i) {
      const barH = ((values[i] || 0) / maxV) * (yB - yT - 12);
      const bx = xL + i * slotW + slotW * 0.2;
      const bw = slotW * 0.6;
      const by = yB - barH;
      body += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + barH.toFixed(1) + '" rx="4" fill="' + colors[i % colors.length] + '"/>';
      body += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 10).toFixed(1) + '" text-anchor="middle" class="sub">' + fmtNum(values[i], isSec) + '</text>';
      body += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (yB + 18) + '" text-anchor="middle" class="lbl" style="font-size:11.5px;">' + esc(lbl) + '</text>';
    });
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawLineChart(labels, values, title, isSec) {
    const w = 350, h = 210;
    const xL = 52, xR = 318, yT = 38, yB = 166;
    const maxV = Math.max.apply(null, values) || 10;
    const minV = 0;
    let body = '<text x="175" y="18" text-anchor="middle" class="lbl">' + esc(fmtNum(title, isSec)) + '</text>';
    body += '<line x1="' + xL + '" y1="' + yT + '" x2="' + xL + '" y2="' + yB + '" stroke="#334155" stroke-width="2"/>';
    body += '<line x1="' + xL + '" y1="' + yB + '" x2="' + xR + '" y2="' + yB + '" stroke="#334155" stroke-width="2"/>';
    const coords = values.map(function (v, i) {
      const px = xL + ((i + 0.5) / values.length) * (xR - xL);
      const py = yB - ((v - minV) / (maxV - minV || 1)) * (yB - yT - 12);
      return [px, py, v, labels[i]];
    });
    body += '<polyline points="' + coords.map(function (c) { return c[0].toFixed(1) + ',' + c[1].toFixed(1); }).join(' ') + '" fill="none" stroke="#2563eb" stroke-width="2.6"/>';
    coords.forEach(function (c) {
      body += '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="4.5" fill="#dc2626"/>';
      body += '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] - 12).toFixed(1) + '" text-anchor="middle" class="sub">' + fmtNum(c[2], isSec) + '</text>';
      body += '<text x="' + c[0].toFixed(1) + '" y="' + (yB + 18) + '" text-anchor="middle" class="sub">' + esc(fmtNum(c[3], isSec)) + '</text>';
    });
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawSquaresPattern(mode, isSec) {
    const w = 340, h = 155;
    let body = '';
    if (mode === 'matchsticks') {
      // 1 square (4), 2 squares (7), 3 squares (10)
      [[30, 1], [110, 2], [218, 3]].forEach(function (cfg) {
        const x0 = cfg[0], cnt = cfg[1];
        for (let i = 0; i < cnt; i++) {
          body += '<rect x="' + (x0 + i * 26) + '" y="46" width="26" height="26" fill="none" stroke="#b45309" stroke-width="3" rx="2"/>';
        }
        body += '<text x="' + (x0 + (cnt * 26) / 2) + '" y="96" text-anchor="middle" class="dim">' + fmtNum(cnt + ' مربع (' + (3 * cnt + 1) + ')', isSec) + '</text>';
      });
    } else {
      // s + 2 squares
      [[28, 1, 3], [122, 2, 4], [226, 3, 5]].forEach(function (cfg) {
        const x0 = cfg[0], step = cfg[1], sq = cfg[2];
        for (let i = 0; i < sq; i++) {
          const rx = x0 + (i % 3) * 20, ry = 36 + Math.floor(i / 3) * 20;
          body += '<rect x="' + rx + '" y="' + ry + '" width="18" height="18" fill="#bfdbfe" stroke="#1e3a8a" stroke-width="1.6"/>';
        }
        body += '<text x="' + (x0 + 28) + '" y="108" text-anchor="middle" class="dim">' + fmtNum('شكل ' + step + ' (' + sq + ')', isSec) + '</text>';
      });
    }
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== 8. SCIENCE & CHEMISTRY ====================
  function drawGraduatedCylinder(isSec) {
    const w = 320, h = 210;
    const body =
      // Cylinder 1 (50 ml)
      '<rect x="64" y="34" width="54" height="142" fill="#f8fafc" stroke="#334155" stroke-width="2.2" rx="4"/>' +
      '<rect x="66" y="104" width="50" height="70" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>' +
      '<text x="91" y="190" text-anchor="middle" class="dim">' + fmtNum('٥٠ مل', isSec) + '</text>' +
      // Arrow
      '<line x1="138" y1="104" x2="180" y2="104" stroke="#1d4ed8" stroke-width="2.4" marker-end="url(#arrBlue)"/>' +
      // Cylinder 2 (64 ml + sphere)
      '<rect x="202" y="34" width="54" height="142" fill="#f8fafc" stroke="#334155" stroke-width="2.2" rx="4"/>' +
      '<rect x="204" y="80" width="50" height="94" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/>' +
      '<circle cx="229" cy="158" r="11" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>' +
      '<text x="229" y="190" text-anchor="middle" class="ang">' + fmtNum('٦٤ مل', isSec) + '</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawMotionVector(isSec) {
    const w = 300, h = 195;
    const body =
      '<line x1="90" y1="158" x2="90" y2="54" stroke="#1d4ed8" stroke-width="3" marker-end="url(#arrBlue)"/>' +
      '<line x1="90" y1="54" x2="210" y2="54" stroke="#dc2626" stroke-width="3" marker-end="url(#arrRed)"/>' +
      '<circle cx="90" cy="158" r="4.5" fill="#0f172a"/>' +
      pillText(54, 108, fmtNum('شمالاً', isSec), 'dim') +
      pillText(152, 34, fmtNum('شرقاً', isSec), 'ang');
    return svgToDataUrl(svgDoc(w, h, body));
  }

  function drawPercentBarsChem() {
    const w = 340, h = 205;
    const body =
      '<text x="170" y="18" text-anchor="middle" class="lbl">النسب المئوية للعناصر (C, H, O)</text>' +
      '<line x1="46" y1="36" x2="46" y2="160" stroke="#334155" stroke-width="2"/>' +
      '<line x1="46" y1="160" x2="314" y2="160" stroke="#334155" stroke-width="2"/>' +
      '<rect x="76" y="64" width="38" height="96" fill="#334155"/><text x="95" y="52" text-anchor="middle" class="sub">54.5% C</text>' +
      '<rect x="148" y="142" width="38" height="18" fill="#0284c7"/><text x="167" y="130" text-anchor="middle" class="sub">9.1% H</text>' +
      '<rect x="220" y="96" width="38" height="64" fill="#dc2626"/><text x="239" y="84" text-anchor="middle" class="sub">36.4% O</text>' +
      '<text x="170" y="182" text-anchor="middle" class="dim">الأسيتالدهيد وحمض البيوتانويك (الصيغة الأولية نفسها)</text>';
    return svgToDataUrl(svgDoc(w, h, body));
  }

  // ==================== QUESTION CLASSIFIER & SPEC BUILDER ====================
  function extractNums(str) {
    const s = toWestern(str);
    return (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  }

  function extractCoordPairs(str) {
    const s = toWestern(str);
    const out = [];
    const re = /\(\s*(-?\d+(?:\.\d+)?)\s*[,،]\s*(-?\d+(?:\.\d+)?)\s*\)/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      out.push([Number(m[1]), Number(m[2])]);
    }
    return out;
  }

  function pickFigureForQuestion(q, isSec) {
    if (!q || !q.q || q.image || q.fig) return null;
    const raw = String(q.q);
    const txt = stripHtml(raw);
    const wTxt = toWestern(txt);
    const lt = String(q.lessonTitle || '');

    // Skip pure conceptual/verbal theory statements that don't need diagrams
    if (/^(?:نفي العبارة|العكس|المعكوس|المعاكس الإيجابي|العبارة الشرطية|تخمين|أي العبارات الآتية تمثل المعاكس|كيف تُصاغ العبارة|بيّن نوع التبرير|لكتابة برهان غير مباشر|مسلمة جمع أطوال القطع|تطابق القطع المستقيمة يحقق|إذا وقعت نقطتان في مستوى|المستقيم m يحتوي على الأقل|المبرر هو:|أثبت نظرية|اذكر نص نظرية|برهن هندسياً|ما المثال المضاد|يُستعمل التمثيل|أي مما يأتي يُعد من العناصر|يوضع التكرار عادة|التمثيل بالخطوط هو الأنسب|كلما زاد ميل الخط الصاعد|العمود الذي يحتوي|وجود عدد على خط الأعداد|أي من البيانات الآتية لا يمكن|يشترط لإنشاء|في التمثيل بالنقاط، القيمة|تساعد الفجوات|التمثيل البياني المناسب|يُعد التمثيل بالقطاعات الدائرية|عند قراءة عبارة|في التمثيل بالأعمدة إذا كان التدريج|التحول الهندسي الذي ينتج|يحافظ كل من|عند إزاحة نقطة|تُقاس المساحة السطحية|في التمثيل بالخطوط، يدل انخفاض|أي وحدة مناسبة|ما الوحدة المترية|اكتب الوحدة المناسبة|زاد الطالب طول قاعدة|محيط المربع الذي طول ضلعه ض يُعطى|مجموع النسب المئوية|المستقيمان اللذان يقعان|قانون حساب ميل|في الانعكاس حول محور|صورة الشكل الناتجة|الانسحاب هو انتقال|في الانسحاب، تدل الإشارة|الدوران بزاوية ١٨٠° حول نقطة الأصل يعطي|الانعكاس والانسحاب والدوران جميعها|تساعد خطوة رسم|في المثلث القائم الزاوية، يساوي مربع|يمكن أن يكون طول إحدى ساقي|يُستعمل الخط المتقطع|يعطي التمثيل البياني دائماً|الزاوية التي قياسها أقل|المستقيمان المتعامدان هما|في مثلث قائم الزاوية، أطول أضلاع المثلث دائماً|مركز الدائرة المحيطة بمثلث|تتقاطع المستقيمات|في مثلث متطابق الأضلاع، تنطبق|الزاويتان الحادتان في أي مثلث قائم الزاوية تكونان|إذا قطع خط رأسي|إذا اجتاز التمثيل البياني|أي الاختبارات الآتية|التمثيل البياني لأي دالة|أكبر عدد ممكن لنقاط التحول|سلوك طرفي التمثيل البياني يحدده|إذا كانت الدالة زوجية|الاختلاف المركزي لأي|لتحديد نوع القطع المخروطي|الرأس في أي قطع مكافئ|البؤرة تقع دائماً|كم حلاً حقيقياً|يمكن لنظام يتكون|التمثيل البياني للمتباينة المركبة|التمثيل البياني الذي يتكون من سهمين|التمثيل البياني لمتباينة الربط|التمثيل البياني للمتتابعة الحسابية|متوسط معدل التغير|مجال الدالة العكسية|القاسم|العامل)/.test(txt)) {
      return null;
    }

    // 1) Chemistry & Science specific visuals
    if (/مخبار مدرج/.test(txt)) {
      return { image: drawGraduatedCylinder(isSec), caption: 'ارتفاع الماء في المخبار المدرج قبل الغمر وبعده' };
    }
    if (/متجهاً شمالاً ثم انعطف شرقاً/.test(txt)) {
      return { image: drawMotionVector(isSec), caption: 'اتجاه الحركة شمالاً ثم شرقاً' };
    }
    if (/كثافة النيكل.*كثافة الرصاص/.test(txt) || /جدول الكثافة/.test(txt)) {
      return {
        image: svgToDataUrl(svgDoc(320, 180,
          '<rect x="52" y="54" width="76" height="76" fill="#cbd5e1" stroke="#334155" stroke-width="2.2"/><text x="90" y="92" text-anchor="middle" class="lbl">' + fmtNum('٤ سم³', isSec) + '</text>' +
          '<rect x="192" y="54" width="76" height="76" fill="#94a3b8" stroke="#1e293b" stroke-width="2.2"/><text x="230" y="92" text-anchor="middle" class="lbl">' + fmtNum('٤ سم³', isSec) + '</text>' +
          pillText(90, 152, fmtNum('المادة ١', isSec), 'dim') + pillText(230, 152, fmtNum('المادة ٢', isSec), 'ang')
        )),
        caption: 'توضيح لعينات الكتلة والحجم والكثافة'
      };
    }
    if (/رسم النسب المئوية/.test(txt)) {
      return { image: drawPercentBarsChem(), caption: 'النسب المئوية الكتلية للكربون والهيدروجين والأكسجين (ص 184)' };
    }

    // 2) Specific named charts & patterns
    if (/أزهار الحديقة/.test(txt)) {
      return { image: drawBarChart(['الياسمين', 'القرنفل', 'الفل', 'الجوري'], [38, 27, 13, 9], 'أزهار الحديقة', isSec), caption: 'التمثيل بالأعمدة لبيانات أزهار الحديقة' };
    }
    if (/كتلة قطة/.test(txt)) {
      return { image: drawLineChart(['أ١', 'أ٢', 'أ٣', 'أ٤'], [100, 200, 250, 400], 'تغير كتلة القطة (جم)', isSec), caption: 'التمثيل بالخطوط لتغير الكتلة عبر الأسابيع' };
    }
    if (/زوار حديقة خلال أربعة أسابيع/.test(txt)) {
      return { image: drawLineChart(['أ١', 'أ٢', 'أ٣', 'أ٤'], [400, 550, 700, 850], 'أعداد زوار الحديقة', isSec), caption: 'تصاعد أعداد الزوار عبر أربعة أسابيع' };
    }
    if (/كتل (?:طلاب صف|19 طالبا|١٩ طالباً)|التمثيل بالنقاط.*34/.test(wTxt)) {
      return { image: drawDotPlot([33, 34, 35, 36, 37, 38, 39], [2, 2, 2, 3, 5, 3, 2], 'كتل الطلاب (كجم)', isSec), caption: 'التمثيل بالنقاط لكتل ١٩ طالباً بالكيلوجرام' };
    }
    if (/مبالغ الـ 20 طالبا|مبالغ الـ ٢٠ طالباً/.test(wTxt)) {
      return { image: drawDotPlot([5, 6, 7, 8, 9, 10, 11], [1, 2, 3, 4, 5, 3, 2], 'مبالغ الطلاب (بالريال)', isSec), caption: 'التمثيل بالنقاط لمبالغ ٢٠ طالباً' };
    }
    if (/أعواد ثقاب لتكوين مربعات/.test(txt)) {
      return { image: drawSquaresPattern('matchsticks', isSec), caption: 'نمط أعواد الثقاب لتكوين مربعات متجاورة' };
    }
    if (/عدد المربعات في الشكل رقم س/.test(txt)) {
      return { image: drawSquaresPattern('tiles', isSec), caption: 'النمط الهندسي لعدد المربعات: س + ٢' };
    }

    // 3) Special Geometry Word Problems
    if (/جهاز رش دائري/.test(txt)) {
      return { image: drawCircleFigure({ chordDist: true, rLbl: '١٠ م', dLbl: '٨ م', chordLbl: 'حافة الطريق = ؟' }, isSec), caption: 'نطاق جهاز الرش الدائري وحافة الطريق' };
    }
    if (/شاهد طالب القمر كاملاً/.test(txt)) {
      return { image: drawIndirectMoon(isSec), caption: 'القياس غير المباشر لتقدير قطر القمر' };
    }
    if (/هرم رباعي القاعدة مكوّن من ٥ طبقات/.test(txt)) {
      return { image: drawPyramid('spheres', '', isSec), caption: 'طبقات الهرم الخمس من الكرات' };
    }
    if (/حوض زهور على شكل متوازي أضلاع/.test(txt)) {
      return { image: drawYardWithFlowerbed('٤٠ م', '٢٠ م', '١٢ م', '٥ م', isSec), caption: 'الساحة المستطيلة وبداخلها حوض الزهور' };
    }
    if (/صورة أبعادها.*محاطة بإطار/.test(txt)) {
      return { image: drawRectangle('10 in', '8 in', 'الصورة', 'الإطار: x', isSec), caption: 'الصورة والإطار ذو العرض المنتظم x' };
    }
    if (/سلك جسر معلق.*\(0,\s*5\)/.test(wTxt)) {
      return { image: drawParabolaFigure('up', '(0, 5)', 'البؤرة (+373)', '', isSec), caption: 'سلك الجسر المعلق على شكل قطع مكافئ' };
    }
    if (/سلك جسر معلق.*\(±250,\s*200\)/.test(wTxt) || /سلك جسر معلق.*250/.test(wTxt)) {
      return { image: drawParabolaFigure('up', '(0, 0)', '(±250, 200)', '', isSec), caption: 'قطع مكافئ رأسه (0, 0) ويمر بالنقطتين (±250, 200)' };
    }
    if (/طبق استقبال فضائي/.test(txt)) {
      return { image: drawParabolaFigure('up', '(0, 0)', 'البؤرة (0, p)', 'x² = 16y', isSec), caption: 'مقطع طبق الاستقبال على شكل قطع مكافئ' };
    }
    if (/بركة سباحة على شكل قطع ناقص/.test(txt)) {
      return { image: drawEllipseFigure('2a = 30 m', '2b = ?', 'e = 0.68', isSec), caption: 'بركة السباحة الإهليلجية (القطع الناقص)' };
    }
    if (/خزان ماء على شكل منشور رباعي/.test(txt)) {
      return { image: drawCuboid('٨٠ سم', '٤٠ سم', '٥٠ سم', { waterRatio: 0.7, waterLbl: 'ماء: ٣٥ سم' }, isSec), caption: 'خزان الماء المنشوري وارتفاع الماء الحالي' };
    }
    if (/متوازي المستطيلات.*ABCDEFGH/i.test(txt)) {
      return { image: drawCuboid('', '', '', { vertices: true }, isSec), caption: 'متوازي المستطيلات ABCDEFGH' };
    }
    if (/منشور ثلاثي.*الحامل/.test(txt)) {
      return { image: drawTriangularPrism(isSec), caption: 'المستقيمات المتخالفة في المنشور الثلاثي' };
    }
    if (/AC\s*=\s*BD/.test(wTxt) && /B بين/.test(wTxt)) {
      return { image: drawCollinearSegment(['A', 'B', 'C', 'D'], isSec), caption: 'النقاط A, B, C, D على استقامة واحدة' };
    }

    // 4) Triangle problems (Equilateral, Isosceles, Right, General, Congruent, Coordinate)
    if (/مثلث|△|\\triangle/.test(txt)) {
      // Congruent triangles pair
      if (/△أ ب جـ.*△د هـ و/.test(txt)) {
        return { image: drawCongruentTriangles(['أ', 'ب', 'جـ'], ['د', 'هـ', 'و'], ['٥ سم', '٦ سم', '٣ سم'], ['٥ سم', '٦ سم', '٣ سم'], isSec), caption: 'المثلثان المتطابقان △أ ب جـ ≅ △د هـ و' };
      }
      // Coordinate triangles (check coordinates before generic triangle)
      const pairs = extractCoordPairs(txt);
      if (pairs.length >= 2 || /\(-?a,\s*0\)|\(2a,\s*0\)/i.test(wTxt)) {
        if (/\(0,\s*0\).*\(a,\s*0\)/i.test(wTxt)) {
          return { image: drawCoordScene({ points: [{ x: 0, y: 0, label: '(0, 0)' }, { x: 4, y: 0, label: '(a, 0)' }, { x: 0, y: 4, label: '(0, a)', color: '#1d4ed8' }], polygon: [[0, 0], [4, 0], [0, 4]], bounds: [-1, 6, -1, 6] }, isSec), caption: 'المثلث القائم المتطابق الضلعين في المستوى الإحداثي' };
        }
        if (/\(-a,\s*0\).*\(a,\s*0\)/i.test(wTxt)) {
          return { image: drawCoordScene({ points: [{ x: -4, y: 0, label: '(-a, 0)' }, { x: 4, y: 0, label: '(a, 0)' }, { x: 0, y: 5, label: '(0, b)', color: '#1d4ed8' }], polygon: [[-4, 0], [4, 0], [0, 5]], bounds: [-6, 6, -1, 7] }, isSec), caption: 'المثلث المتطابق الضلعين على محور السينات' };
        }
        if (/\(2a,\s*0\).*\(0,\s*2a\)/i.test(wTxt)) {
          return { image: drawCoordScene({ points: [{ x: 0, y: 0, label: 'C(0,0)' }, { x: 4, y: 0, label: 'A(2a,0)' }, { x: 0, y: 4, label: 'B(0,2a)' }, { x: 2, y: 2, label: 'M(a,a)', color: '#059669' }], polygon: [[0, 0], [4, 0], [0, 4]], lines: [{ p1: [0, 0], p2: [2, 2], color: '#059669', dash: '4,3' }], bounds: [-1, 6, -1, 6] }, isSec), caption: 'المثلث △ABC ونقطة منتصف الوتر M' };
        }
        if (pairs.length === 3) {
          const hasTrans = /انسحاب|انعكاس|دوران/.test(txt);
          const pts = pairs.map(function (pr, idx) {
            return { x: pr[0], y: pr[1], label: '(' + pr[0] + ',' + pr[1] + ')' };
          });
          return { image: drawCoordScene({ points: pts, polygon: pairs, note: hasTrans ? 'التحويل الهندسي على المثلث' : '' }, isSec), caption: 'تمثيل المثلث في المستوى الإحداثي' };
        }
        if (pairs.length === 2) {
          const pts = pairs.map(function (pr) { return { x: pr[0], y: pr[1], label: '(' + pr[0] + ',' + pr[1] + ')' }; });
          return { image: drawCoordScene({ points: pts, polygon: [pairs[0], pairs[1], [pairs[1][0], pairs[0][1]]], rightLegs: true }, isSec), caption: 'تمثيل رأسَي المثلث القائم في المستوى الإحداثي' };
        }
      }

      // Equilateral triangle
      if (/متطابق الأضلاع/.test(txt)) {
        // Explicit check for AB = ... and BC = ...
        const mAB = wTxt.match(/AB\s*=\s*([^،,و\n]+)/i);
        const mBC = wTxt.match(/BC\s*=\s*([^،,و\n]+)/i);
        const mAC = wTxt.match(/AC\s*=\s*([^،,و\n]+)/i);
        if (mAB || mBC || mAC) {
          return {
            image: drawEquilateralTriangle(['A', 'B', 'C'], [
              mAB ? cleanExpr(mAB[1]) : '',
              mBC ? cleanExpr(mBC[1]) : '',
              mAC ? cleanExpr(mAC[1]) : 'المحيط = ؟'
            ], 'AB = BC = AC', isSec),
            caption: 'المثلث △ABC متطابق الأضلاع'
          };
        }
        const nums = extractNums(wTxt);
        if (/محيط.*36/.test(wTxt)) return { image: drawEquilateralTriangle(['A', 'B', 'C'], ['?', '?', '?'], 'المحيط = 36 cm', isSec), caption: 'مثلث متطابق الأضلاع محيطه 36 cm' };
        if (/محيط.*51/.test(wTxt)) return { image: drawEquilateralTriangle(['أ', 'ب', 'جـ'], ['ل', 'ل', 'ل'], 'المحيط = ٥١ سم', isSec), caption: 'مثلث متطابق الأضلاع محيطه ٥١ سم' };
        if (/ارتفاع.*18/.test(wTxt)) {
          return { image: drawEquilateralTriangle(['A', 'B', 'C'], ['18 ft', '18 ft', '18 ft'], 'الارتفاع = ؟', isSec), caption: 'مثلث متطابق الأضلاع طول ضلعه 18 ft' };
        }
        if (/خارجية/.test(txt)) return { image: drawGeneralTriangle(['A', 'B', 'C'], ['', '', ''], ['60°', '60°', '60°'], '؟', isSec), caption: 'الزاوية الخارجية لمثلث متطابق الأضلاع' };
        if (nums.length === 1) return { image: drawEquilateralTriangle(['A', 'B', 'C'], [String(nums[0]), String(nums[0]), String(nums[0])], '', isSec), caption: 'مثلث متطابق الأضلاع' };
      }

      // Isosceles triangle
      if (/متطابق الضلعين/.test(txt)) {
        if (/3x \+ 2.*2x \+ 8|2x \+ 8.*3x \+ 2/.test(wTxt)) {
          return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '3x + 2', '3x + 2', '2x + 8', '', '', isSec), caption: 'مثلث متطابق الضلعين محيطه 48 cm' };
        }
        if (/3y - 1.*4y - 9.*y \+ 11/.test(wTxt)) {
          return { image: drawIsoscelesTriangle(['Q', 'R', 'S'], '3y - 1', 'y + 11', '4y - 9', '', '', isSec), caption: 'المثلث △QRS متطابق الضلعين (QR = QS)' };
        }
        if (/2x \+ 3.*4x - 5/.test(wTxt)) {
          return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '2x + 3', '4x - 5', '10', '', '', isSec), caption: 'مثلث متطابق الضلعين قاعدته 10' };
        }
        if (/3x - 1.*2x \+ 4/.test(wTxt)) {
          return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '3x - 1', '2x + 4', '10', '', '', isSec), caption: 'مثلث متطابق الضلعين' };
        }
        if (/زاوية.*الرأس.*40/.test(wTxt)) return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '', '', '', '40°', '؟', isSec), caption: 'زاوية الرأس 40° وزاويتا القاعدة متطابقتان' };
        if (/زاوية.*رأسه.*52/.test(wTxt)) return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '', '', '', '52°', '؟', isSec), caption: 'زاوية الرأس 52° وزاويتا القاعدة متطابقتان' };
        if (/زاويتي القاعدة 55/.test(wTxt)) return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '', '', '', '؟', '55°', isSec), caption: 'زاوية القاعدة 55° وزاوية الرأس مجهولة' };
        if (/4x.*x \+ 30/.test(wTxt)) return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '', '', '', '(4x)°', '(x+30)°', isSec), caption: 'مثلث متطابق الضلعين بالزوايا الجبرية' };
        if (/60/.test(wTxt)) return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '', '', '', '', '60°', isSec), caption: 'مثلث متطابق الضلعين إحدى زواياه 60°' };
      }

      // Right triangle / Pythagorean
      if (/قائم الزاوية|فيثاغورس/.test(txt)) {
        const nums = extractNums(wTxt);
        if (/2x.*3x/.test(wTxt)) return { image: drawRightTriangle('', '', '', '2x', '3x', isSec), caption: 'مثلث قائم الزاوية زواياه الحادة 2x و 3x' };
        if (/تزيد بمقدار 20/.test(wTxt)) return { image: drawRightTriangle('', '', '', 'س + ٢٠', 'س', isSec), caption: 'الزاويتان الحادتان في مثلث قائم الزاوية' };
        if (/متطابق الضلعين.*4/.test(wTxt)) return { image: drawRightTriangle('٤ سم', '٤ سم', '؟', '', '', isSec), caption: 'مثلث قائم متطابق الضلعين ساقاه ٤ سم' };
        if (/وتره\s*(\d+)/.test(wTxt) && nums.length >= 2) {
          const hyp = nums[0], leg = nums[1];
          const u = /سم|cm/i.test(wTxt) ? ' سم' : (/متر|م\b/.test(wTxt) ? ' م' : '');
          return { image: drawRightTriangle(leg + u, '؟', hyp + u, '', '', isSec), caption: 'مثلث قائم الزاوية: الوتر ' + fmtNum(hyp + u, isSec) + ' وإحدى الساقين ' + fmtNum(leg + u, isSec) };
        }
        if (/ساقيه/.test(wTxt) && nums.length >= 2) {
          const u = /سم|cm/i.test(wTxt) ? (isSec ? ' cm' : ' سم') : (/ملم/.test(wTxt) ? ' ملم' : (/ft/i.test(wTxt) ? ' ft' : (/متر|م\b/.test(wTxt) ? ' م' : '')));
          return { image: drawRightTriangle(nums[0] + u, nums[1] + u, '؟', '', '', isSec), caption: 'مثلث قائم الزاوية طولا ساقيه ' + fmtNum(nums[0] + u + ' و ' + nums[1] + u, isSec) };
        }
        if (nums.length >= 3) {
          return { image: drawRightTriangle(String(nums[0]), String(nums[1]), String(nums[2]), '', '', isSec), caption: 'التحقق من مثلث أطوال أضلاعه ' + fmtNum(nums.slice(0, 3).join('، '), isSec) };
        }
        return { image: drawRightTriangle('أ', 'ب', 'جـ', '', '', isSec), caption: 'مثلث قائم الزاوية (أ² + ب² = جـ²)' };
      }

      // Specific triangle side / angle problems
      if (/AB\s*=\s*9.*BC\s*=\s*7.*AC\s*=\s*5/.test(wTxt)) {
        return { image: drawGeneralTriangle(['A', 'B', 'C'], ['9', '7', '5'], [], '', isSec), caption: 'المثلث △ABC بأطوال أضلاعه 9, 7, 5' };
      }
      if (/AB\s*=\s*AC\s*=\s*8.*BC\s*=\s*11/.test(wTxt)) {
        return { image: drawIsoscelesTriangle(['A', 'B', 'C'], '8', '8', '11', '', '', isSec), caption: 'المثلث △ABC فيه AB = AC = 8 و BC = 11' };
      }
      if (/m∠X\s*=\s*80.*m∠Y\s*=\s*60.*m∠Z\s*=\s*40/.test(wTxt)) {
        return { image: drawGeneralTriangle(['X', 'Y', 'Z'], [], ['80°', '60°', '40°'], '', isSec), caption: 'المثلث △XYZ بزواياه 80°, 60°, 40°' };
      }
      if (/m∠P\s*=\s*45.*m∠Q\s*=\s*85/.test(wTxt)) {
        return { image: drawGeneralTriangle(['P', 'Q', 'R'], [], ['45°', '85°', '؟'], '', isSec), caption: 'المثلث △PQR فيه m∠P = 45° و m∠Q = 85°' };
      }
      if (/5,\s*7,\s*10|هيرو/.test(wTxt)) {
        return { image: drawGeneralTriangle(['A', 'B', 'C'], ['5 m', '7 m', '10 m'], [], '', isSec), caption: 'مثلث أطوال أضلاعه 5 m, 7 m, 10 m' };
      }
      if (/زاويتين.*50.*65/.test(wTxt)) return { image: drawGeneralTriangle(['أ', 'ب', 'جـ'], [], ['50°', '65°', '؟'], '', isSec), caption: 'مثلث قياس زاويتين فيه ٥٠° و ٦٥°' };
      if (/زاويتين.*42.*72/.test(wTxt)) return { image: drawGeneralTriangle(['A', 'B', 'C'], [], ['42°', '72°', '؟'], '', isSec), caption: 'مثلث قياس زاويتين داخليتين فيه 42° و 72°' };
      if (/زاويتين.*36.*57/.test(wTxt)) return { image: drawGeneralTriangle(['A', 'B', 'C'], [], ['36°', '57°', ''], '؟', isSec), caption: 'الزاوية الخارجية والزاويتان البعيدتان 36° و 57°' };
      if (/خارجية.*130/.test(wTxt)) return { image: drawGeneralTriangle(['A', 'B', 'C'], [], ['x', 'x + 20', ''], '130°', isSec), caption: 'مثلث زاويته الخارجية 130°' };
      if (/خارجية.*115/.test(wTxt)) return { image: drawGeneralTriangle(['A', 'B', 'C'], [], ['x', '', ''], '115°', isSec), caption: 'الزاوية الخارجية 115° للمثلث' };
      if (/قاعدته 10 سم وارتفاعه 6 سم/.test(wTxt)) {
        return { image: svgToDataUrl(svgDoc(320, 195,
          '<polygon points="160,34 62,158 258,158" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
          '<line x1="160" y1="34" x2="160" y2="158" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<polyline points="160,144 174,144 174,158" fill="none" stroke="#dc2626" stroke-width="1.5"/>' +
          pillText(198, 98, fmtNum('٦ سم', isSec), 'ang') + pillText(160, 178, fmtNum('١٠ سم', isSec), 'dim')
        )), caption: 'مثلث قاعدته ١٠ سم وارتفاعه ٦ سم' };
      }
      if (/س \+ 3.*2 س - 1.*10/.test(wTxt) || /س \+ 3/.test(wTxt) && /مربع طول ضلعه/.test(txt)) {
        return { image: drawGeneralTriangle(['أ', 'ب', 'جـ'], ['س + ٣', '١٠ سم', '٢س - ١'], [], '', isSec), caption: 'مثلث أضلاعه (س+٣)، (٢س-١)، ١٠ ومربع ضلعه (س+٢)' };
      }
      if (/مضلعين|مثلثين متجاورين/.test(txt)) {
        return { image: drawCongruentTriangles(['A', 'B', 'C'], ['D', 'E', 'F'], [], [], isSec), caption: 'تمثيل توضيحي لتطابق/مقارنة المثلثين' };
      }
      if (/برهن نظرية مجموع قياسات زوايا المثلث/.test(txt)) {
        return { image: drawGeneralTriangle(['A', 'B', 'C'], [], ['∠1', '∠2', '∠3'], '', isSec), caption: 'مجموع قياسات زوايا المثلث يساوي 180°' };
      }
      if (/الزاوية المحصورة بين الضلعين AB و BC/.test(wTxt)) {
        return { image: drawGeneralTriangle(['B', 'A', 'C'], ['AB', '', 'BC'], ['∠B', '', ''], '', isSec), caption: 'المثلث △ABC والزاوية المحصورة' };
      }
      if (/الضلع المحصور بين الزاويتين ∠P و ∠Q/.test(wTxt)) {
        return { image: drawGeneralTriangle(['R', 'P', 'Q'], ['', 'PQ', ''], ['', '∠P', '∠Q'], '', isSec), caption: 'المثلث △PQR والضلع المحصور بين ∠P و ∠Q' };
      }
      if (/زواياهما 50°، 60°، 70°/.test(wTxt)) {
        return { image: drawCongruentTriangles(['A', 'B', 'C'], ['D', 'E', 'F'], ['50°', '60°', '70°'], ['50°', '60°', '70°'], isSec), caption: 'مثلثان لهما الزوايا نفسها 50°، 60°، 70°' };
      }
    }

    // 5) Parallel lines + transversal & Angle pairs
    if (/متوازي(?:ين|ان)|موازي|قاطع|متناظرتين|متبادلتين|متحالفتين/.test(txt) && /زاوي|∠|°/.test(txt)) {
      if (/عمودياً على أحد مستقيمين متوازيين/.test(txt)) {
        return { image: drawParallelTransversal(['m', 'n'], 'perp', '90°', '', isSec), caption: 'القاطع العمودي على مستقيمين متوازيين' };
      }
      if (/سلم خشبي/.test(txt)) {
        return { image: drawParallelTransversal(['م', 'ن'], 'alt_int', '∠٢ = ؟', '∠٣ = ٤٠°', isSec), caption: 'المستقيمان المتوازيان م، ن والقاطع في السلم' };
      }
      if (/∠14\s*=\s*118|∠10/.test(wTxt)) {
        return { image: drawParallelTransversal(['p', 'q'], 'corresponding', '∠14 = 118°', '∠10 = ؟', isSec, true), caption: 'مستقيمان متوازيان يقطعهما قاطعان (الزاويتان المتناظرتان)' };
      }
      const pairType = /متبادلتين داخلياً/.test(txt) ? 'alt_int' :
        (/متناظرتين/.test(txt) ? 'corresponding' :
          (/متبادلتين خارجياً/.test(txt) ? 'alt_ext' : 'consecutive_int'));
      const degMatches = wTxt.match(/\([^)]+\)°?|\d+(?:\.\d+)?°/g) || [];
      let lblA = degMatches[0] || '∠١';
      let lblB = degMatches[1] || '؟';
      if (/2x \+ 3.*3x - 8/.test(wTxt)) { lblA = '2x + 3'; lblB = '3x - 8'; }
      else if (/3x - 15.*2x \+ 20/.test(wTxt)) { lblA = '3x - 15'; lblB = '2x + 20'; }
      else if (/2x و 3x/.test(wTxt)) { lblA = '2x'; lblB = '3x'; }
      else if (/68°/.test(wTxt)) { lblA = '68°'; lblB = '؟'; }
      return { image: drawParallelTransversal(isSec ? ['a', 'b'] : ['أ', 'ب'], pairType, lblA, lblB, isSec), caption: 'مستقيمان متوازيان يقطعهما قاطع' };
    }

    if (/متتامتان|متتامتين/.test(txt)) {
      const m = wTxt.match(/2x \+ 3.*3x - 8/);
      if (m) return { image: drawAnglePair('complementary', '2x + 3', '3x - 8', isSec), caption: 'زاويتان متتامتان مجموعهما 90°' };
      const nums = extractNums(wTxt);
      const a1 = nums.find(function (n) { return n > 5 && n < 90; });
      return { image: drawAnglePair('complementary', (a1 ? a1 + '°' : '∠١'), '؟', isSec), caption: 'زاويتان متتامتان مجموع قياسيهما ٩٠°' };
    }

    if (/متجاورتين على مستقيم|متكاملتان|متكاملتين/.test(txt)) {
      const nums = extractNums(wTxt);
      const a1 = nums.find(function (n) { return n > 10 && n < 180; });
      return { image: drawAnglePair('supplementary', (a1 ? a1 + '°' : '∠١'), '؟', isSec), caption: 'زاويتان متكاملتان مجموع قياسيهما ١٨٠°' };
    }

    if (/متقابلتين بالرأس|متقابلتان بالرأس/.test(txt)) {
      const nums = extractNums(wTxt);
      const exprMatch = wTxt.match(/\([^\)]+\)°?/);
      const a1 = exprMatch ? exprMatch[0] : (nums[0] ? nums[0] + '°' : '∠١');
      const a2 = nums.find(function (n) { return n > 15 && n < 180 && String(n) !== a1.replace('°', ''); });
      return { image: drawAnglePair('vertical', a1, a2 ? a2 + '°' : 'س°', isSec), caption: 'زاويتان متقابلتان بالرأس متطابقتان' };
    }

    // 6) Quadrilaterals & Polygons
    if (/المعين ABCD/i.test(wTxt)) {
      return { image: drawRhombus(isSec), caption: 'المعين ABCD وتقاطع قطريه في M' };
    }
    if (/الشكل الرباعي WXYZ/i.test(wTxt)) {
      return { image: drawParallelogram('', '', true, ['X', 'Y', 'Z', 'W'], isSec), caption: 'الشكل الرباعي WXYZ والقطر XZ' };
    }
    if (/شبه المنحرف/.test(txt)) {
      return { image: drawSimilarTrapezoids(isSec), caption: 'تشابه شبهي المنحرف أ ب جـ د ∼ س ص ع ل' };
    }
    if (/متوازي (?:الأضلاع|أضلاع)/.test(txt)) {
      const pairs = extractCoordPairs(txt);
      if (pairs.length >= 4) {
        return {
          image: drawCoordScene({
            points: pairs.map(function (p, i) { return { x: p[0], y: p[1], label: ['A', 'B', 'C', 'D'][i] + '(' + p[0] + ',' + p[1] + ')' }; }),
            polygon: pairs
          }, isSec),
          caption: 'الشكل الرباعي ABCD في المستوى الإحداثي'
        };
      }
      const nums = extractNums(wTxt);
      if (/مساحة متوازي أضلاع تساوي 84/.test(wTxt)) return { image: drawParallelogram('القاعدة = ؟', '٧ سم', false, null, isSec), caption: 'متوازي أضلاع مساحته ٨٤ سم² وارتفاعه ٧ سم' };
      if (/قاعدته.*3\/5/.test(wTxt)) return { image: drawParallelogram('٢ ٣/٥ سم', '٣/٤ سم', false, null, isSec), caption: 'متوازي أضلاع قاعدته ٢ ٣/٥ سم وارتفاعه ٣/٤ سم' };
      if (/زاويتين متتاليتين/.test(txt)) return { image: drawParallelogram('', '', false, ['أ', 'ب', 'جـ', 'د'], isSec), caption: 'متوازي الأضلاع أ ب جـ د' };
      return { image: drawParallelogram(nums[0] ? nums[0] + ' سم' : 'القاعدة', nums[1] ? nums[1] + ' سم' : 'الارتفاع', /القطر/.test(txt), null, isSec), caption: 'متوازي أضلاع' };
    }
    if (/مستطيل(?:اً|ان)?/.test(txt) && /\d/.test(wTxt)) {
      const nums = extractNums(wTxt);
      if (/محيطه 24/.test(wTxt) && /يزيد.*4/.test(wTxt)) return { image: drawRectangle('ع + ٤', 'ع', 'المحيط = ٢٤ سم', '', isSec), caption: 'مستطيل محيطه ٢٤ سم وطوله يزيد بـ ٤ سم' };
      if (/محيطه 24/.test(wTxt) && /عرضه 5/.test(wTxt)) return { image: drawRectangle('الطول = ؟', '٥ سم', 'المحيط = ٢٤ سم', '', isSec), caption: 'مستطيل محيطه ٢٤ سم وعرضه ٥ سم' };
      if (/محيطه 240/.test(wTxt)) return { image: drawRectangle('ع + ٢٠', 'ع', 'المحيط = ٢٤٠ م', '', isSec), caption: 'ملعب مستطيل محيطه ٢٤٠ م' };
      if (/مساحته 104.*محيطه 42/.test(wTxt)) return { image: drawRectangle('الطول', 'العرض', '١٠٤ سم²', '', isSec), caption: 'مستطيل مساحته ١٠٤ سم² ومحيطه ٤٢ سم' };
      if (/مساحته 48/.test(wTxt)) return { image: drawRectangle('٨ سم', 'العرض = ؟', '٤٨ سم²', '', isSec), caption: 'طاولة مستطيلة مساحتها ٤٨ سم² وطولها ٨ سم' };
      if (/عرض مستطيل س وطوله يزيد بمقدار 4/.test(wTxt)) return { image: drawRectangle('س + ٤', 'س', 'المحيط = ٤(س+١)', '', isSec), caption: 'تساوي محيط مستطيل ومربع' };
      if (nums.length >= 2) {
        const u = /متر|م\b/.test(wTxt) ? ' م' : ' سم';
        return { image: drawRectangle(nums[0] + u, nums[1] + u, '', '', isSec), caption: 'تمثيل أبعاد المستطيل' };
      }
    }
    if (/مربع(?:اً|ان)?/.test(txt) && /\d/.test(wTxt)) {
      const nums = extractNums(wTxt);
      if (/محيط المربع أ يساوي 28.*42/.test(wTxt)) return { image: drawSquare('أ: محيط ٢٨', 'ب: محيط ٤٢', '', isSec), caption: 'مقارنة المربعين المتشابهين أ و ب' };
      if (/قطر مربع ضلعه 14/.test(wTxt)) return { image: drawSquare('١٤ م', '', 'القطر = ؟', isSec), caption: 'قطر مربع طول ضلعه ١٤ متراً' };
      if (nums.length >= 1) return { image: drawSquare(String(nums[0]), /مساحته|مساحة/.test(txt) ? fmtNum(nums[0], isSec) : '', '', isSec), caption: 'شكل المربع ومعطياته' };
    }
    if (/مضلع مكون من ١٢ ضلعاً|مضلع.*12/.test(wTxt)) {
      return { image: drawRegularPolygon(12, '١٢ ضلعاً', isSec), caption: 'مضلع ذو ١٢ ضلعاً' };
    }

    // 6b) Triangle Centers (Centroid, Incenter, Circumcenter), Midsegment, Inequality & Flagpole
    if (/مركز المثلث|القطعة المتوسطة/.test(txt)) {
      const w = 320, h = 210;
      const body =
        '<polygon points="160,30 62,174 258,174" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.3"/>' +
        '<line x1="160" y1="30" x2="160" y2="174" stroke="#dc2626" stroke-width="2.2"/>' +
        '<line x1="62" y1="174" x2="209" y2="102" stroke="#059669" stroke-width="1.6" stroke-dasharray="4,3"/>' +
        '<line x1="258" y1="174" x2="111" y2="102" stroke="#059669" stroke-width="1.6" stroke-dasharray="4,3"/>' +
        '<circle cx="160" cy="126" r="5" fill="#dc2626"/>' +
        pillText(186, 126, fmtNum('المركز', isSec), 'ang') +
        pillText(160, 190, fmtNum('نقطة المنتصف', isSec), 'dim');
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'مركز المثلث (تلاقي القطع المتوسطة بنسبة ٢ : ١)' };
    }
    if (/مركز الدائرة الداخلية|أكبر دائرة يمكن رسمها داخل/.test(txt)) {
      const w = 310, h = 205;
      const body =
        '<polygon points="155,26 56,174 254,174" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.3"/>' +
        '<circle cx="155" cy="126" r="47" fill="rgba(16,185,129,0.16)" stroke="#059669" stroke-width="2.2"/>' +
        '<circle cx="155" cy="126" r="4" fill="#dc2626"/>' +
        pillText(155, 190, fmtNum('مركز الدائرة الداخلية', isSec), 'dim');
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'الدائرة الداخلية للمثلث (متساوية البعد عن الأضلاع)' };
    }
    if (/مركز الدائرة المحيطة|الدائرة التي تمر بجميع رؤوس|مستشفى مركزي|غرفة المدير/.test(txt)) {
      const w = 310, h = 205;
      const body =
        '<circle cx="155" cy="105" r="76" fill="rgba(219,234,254,0.28)" stroke="#0284c7" stroke-width="2" stroke-dasharray="5,3"/>' +
        '<polygon points="155,29 84,132 226,132" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.3"/>' +
        '<circle cx="155" cy="105" r="4" fill="#dc2626"/>' +
        pillText(155, 192, fmtNum('مركز الدائرة المحيطة', isSec), 'dim');
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'الدائرة المحيطة برؤوس المثلث الثلاثة' };
    }
    if (/منتصفي ضلعي مثلث/.test(txt)) {
      const w = 310, h = 200;
      const body =
        '<polygon points="155,28 58,170 252,170" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/>' +
        '<line x1="106.5" y1="99" x2="203.5" y2="99" stroke="#dc2626" stroke-width="2.4"/>' +
        pillText(155, 82, fmtNum('القطعة المنصفة = ½ القاعدة', isSec), 'ang');
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'القطعة المنصفة في المثلث' };
    }
    if (/سارية العلم/.test(txt)) {
      const w = 340, h = 195;
      const body =
        '<line x1="52" y1="160" x2="292" y2="160" stroke="#334155" stroke-width="2.2"/>' +
        '<line x1="256" y1="160" x2="256" y2="36" stroke="#1e3a8a" stroke-width="3.2"/>' +
        '<line x1="130" y1="160" x2="130" y2="108" stroke="#059669" stroke-width="3"/>' +
        '<line x1="52" y1="160" x2="256" y2="36" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4,3"/>' +
        pillText(92, 178, fmtNum('٩ أقدام', isSec), 'ang') +
        pillText(192, 178, fmtNum('٢١ قدماً', isSec), 'dim');
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'المثلثان المتشابهان في قياس ارتفاع سارية العلم' };
    }
    if (/مثلث.*RS\s*=\s*3\.9|ضلعاه 10.*16/.test(wTxt)) {
      return { image: drawGeneralTriangle(['R', 'S', 'T'], /3\.9/.test(wTxt) ? ['3.9', '4.6', '5.2'] : ['10', 'x = ؟', '16'], [], '', isSec), caption: 'المثلث ومعطيات أطوال أضلاعه' };
    }
    if (/أطوال أضلاع الأول 16/.test(wTxt)) {
      return { image: drawCongruentTriangles(['A', 'B', 'C'], ['D', 'E', 'F'], ['16', '20', '24'], ['12', '15', '18'], isSec), caption: 'مقارنة مثلثين متشابهين' };
    }
    if (/الأحصنة الدوارة/.test(txt)) {
      return { image: drawRightTriangle('gR', 'v²', '', 'θ', '', isSec), caption: 'المثلث القائم لزاوية الميل θ في اللعبة الدوارة' };
    }
    if (/نقاط ص، ع، ل، م على خط الأعداد/.test(txt)) {
      return { image: drawNumberLine(-4, 2, [-3, -2, -1, 0], null, isSec), caption: 'ترتيب النقاط ص، ع، ل، م على خط الأعداد' };
    }
    if (/خط الأعداد|س ≥ -3|س \+ 8 ≥ 3|-6 س ≤ 42|-7 < 2 س|3 س \+ 4 < -5|\|2 س - 4\||\s*\|س - 1\||\s*\|2 س \+ 5\||بين 9 و10|بين 4\.0|الكسر 5\/4/.test(wTxt)) {
      let minV = -6, maxV = 6, pts = [0], mid = null;
      if (/س - 1.*=\s*4/.test(wTxt)) { minV = -5; maxV = 7; pts = [-3, 5]; mid = 1; }
      else if (/2\s*س \+ 5.*=\s*9/.test(wTxt)) { minV = -9; maxV = 4; pts = [-7, 2]; }
      else if (/2\s*س - 4.*≤\s*8/.test(wTxt)) { minV = -4; maxV = 8; pts = [-2, 6]; mid = 2; }
      else if (/بين 4\.0 و 4\.1/.test(wTxt)) { return { image: drawNumberLine(4, 5, [4.01], null, isSec), caption: 'موقع ٤٫٠١ على خط الأعداد' }; }
      else if (/بين 9 و10/.test(wTxt)) { minV = 8; maxV = 11; pts = [10]; }
      else if (/5\/4/.test(wTxt)) { minV = 0; maxV = 3; pts = [1.25]; }
      return { image: drawNumberLine(minV, maxV, pts, mid, isSec), caption: 'التمثيل على خط الأعداد' };
    }
    if (/أشكال فن/.test(txt)) {
      const w = 310, h = 185;
      const body =
        '<circle cx="122" cy="94" r="58" fill="rgba(37,99,235,0.16)" stroke="#1d4ed8" stroke-width="2.2"/>' +
        '<circle cx="188" cy="94" r="58" fill="rgba(16,185,129,0.16)" stroke="#059669" stroke-width="2.2"/>' +
        '<text x="90" y="94" text-anchor="middle" class="lbl">أ</text>' +
        '<text x="155" y="94" text-anchor="middle" class="ang">أ ∩ ب</text>' +
        '<text x="220" y="94" text-anchor="middle" class="lbl">ب</text>';
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'مخطط فن للمجموعات المتداخلة' };
    }
    if (/المخطط السهمي/.test(txt)) {
      const w = 310, h = 185;
      const body =
        '<rect x="46" y="34" width="66" height="118" rx="14" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>' +
        '<rect x="198" y="34" width="66" height="118" rx="14" fill="#ecfdf5" stroke="#047857" stroke-width="2"/>' +
        '<text x="79" y="20" text-anchor="middle" class="vtx">المجال</text>' +
        '<text x="231" y="20" text-anchor="middle" class="vtx" style="fill:#047857">المدى</text>' +
        '<line x1="112" y1="62" x2="194" y2="62" stroke="#2563eb" stroke-width="2" marker-end="url(#arrBlue)"/>' +
        '<line x1="112" y1="94" x2="194" y2="122" stroke="#2563eb" stroke-width="2" marker-end="url(#arrBlue)"/>' +
        '<line x1="112" y1="124" x2="194" y2="94" stroke="#2563eb" stroke-width="2" marker-end="url(#arrBlue)"/>';
      return { image: svgToDataUrl(svgDoc(w, h, body)), caption: 'المخطط السهمي بين المجال والمدى' };
    }
    if (/تماثل دوراني|محور تماثل|تبليط|مضلع منتظم.*160|ذو 15 ضلع|1620|الخماسي|السداسي|الثماني/.test(wTxt)) {
      const sides = /خماسي/.test(txt) ? 5 : (/سداسي/.test(txt) ? 6 : (/ثماني/.test(txt) ? 8 : 10));
      return { image: drawRegularPolygon(sides, /مستطيل/.test(txt) ? 'محاور التماثل' : (sides + ' أضلاع'), isSec), caption: 'المضلع المنتظم وخصائص التماثل والزوايا' };
    }

    // 7) 3D Solids
    if (/متوازي مستطيلات|منشور رباعي|مكعب/.test(txt)) {
      const nums = extractNums(wTxt);
      if (/طول قطره الفراغي|12 سم.*5 سم.*8 سم/.test(wTxt)) {
        return { image: drawCuboid('١٢ سم', '٥ سم', '٨ سم', { spaceDiag: true }, isSec), caption: 'القطر الفراغي في متوازي المستطيلات (١٢×٥×٨)' };
      }
      if (/مكعب/.test(txt) && nums.length >= 1) {
        return { image: drawCuboid(String(nums[0]), String(nums[0]), String(nums[0]), {}, isSec), caption: 'مكعب طول حرفه ' + fmtNum(nums[0], isSec) };
      }
      if (/قاعدته مربعة طول ضلعها 5.*12/.test(wTxt)) return { image: drawCuboid('٥ سم', '٥ سم', '١٢ سم', {}, isSec), caption: 'منشور رباعي قاعدته مربعة ٥×٥ وارتفاعه ١٢ سم' };
      if (/10 سم.*6 سم.*4 سم/.test(wTxt)) return { image: drawCuboid('١٠ سم', '٦ سم', '٤ سم', {}, isSec), caption: 'منشور رباعي أبعاده ١٠×٦×٤ سم' };
      if (/حجمه 350.*25/.test(wTxt)) return { image: drawCuboid('القاعدة: ٢٥ سم²', '', 'ع = ؟', {}, isSec), caption: 'منشور رباعي حجمه ٣٥٠ سم³' };
      if (/حجمه 72.*طوله 6.*ارتفاعه 3/.test(wTxt)) return { image: drawCuboid('٦ سم', '؟', '٣ سم', {}, isSec), caption: 'منشور رباعي حجمه ٧٢ سم³' };
      if (/6x\^3 \+ 19x\^2/.test(wTxt)) return { image: drawCuboid('القاعدة = ؟', '', 'x + 3', {}, isSec), caption: 'متوازي مستطيلات حجمه معلوم وارتفاعه x + 3' };
      if (/w \+ 8.*w - 5/.test(wTxt)) return { image: drawCuboid('w + 8', 'w', 'w - 5', {}, isSec), caption: 'منشور متوازي مستطيلات أبعاده w, w+8, w-5' };
      return { image: drawCuboid('ل', 'ض', 'ع', {}, isSec), caption: 'منشور رباعي (متوازي مستطيلات)' };
    }
    if (/أسطوانة/.test(txt)) {
      if (/500/.test(wTxt)) return { image: drawCylinder('r = ؟', 'h = r', isSec), caption: 'أسطوانة حجمها 500 in³ وارتفاعها يساوي نصف قطرها' };
      return { image: drawCylinder('نق', 'ع', isSec), caption: 'نموذج الأسطوانة' };
    }
    if (/هرم/.test(txt)) {
      return { image: drawPyramid('solid', 'هرم رباعي', isSec), caption: 'الهرم الرباعي (الأوجه والأحرف والرؤوس)' };
    }

    // 8) Circle
    if (/دائرة/.test(txt) && /\d/.test(wTxt)) {
      const nums = extractNums(wTxt);
      if (/مركزها \(1,\s*-2\)/.test(wTxt)) {
        return { image: drawCoordScene({ points: [{ x: 1, y: -2, label: '(1,-2)' }, { x: -3, y: 3, label: '(-3,3)', color: '#059669' }], circle: { cx: 1, cy: -2, rx: 2, ry: 2 }, lines: [{ p1: [1, -2], p2: [-3, 3], color: '#059669', dash: '4,3' }] }, isSec), caption: 'انسحاب مركز الدائرة في المستوى الإحداثي' };
      }
      if (/نصف قطرها 7/.test(wTxt)) return { image: drawCircleFigure({ rLbl: '٧ سم' }, isSec), caption: 'دائرة نصف قطرها ٧ سم' };
      if (/مساحتها 42/.test(wTxt)) return { image: drawCircleFigure({ rLbl: 'نق ≈ ؟', centerLbl: 'م = ٤٢' }, isSec), caption: 'دائرة مساحتها ٤٢ سم²' };
      if (/n نقطة على دائرة/.test(txt)) return { image: drawCircleFigure({ nPoints: true }, isSec), caption: 'توصيل نقاط على محيط الدائرة' };
      return { image: drawCircleFigure({ rLbl: nums[0] ? String(nums[0]) : 'r' }, isSec), caption: 'تمثيل الدائرة' };
    }

    // 9) Coordinate Transformations, Midpoint, Distance, Slope, Lines, Systems
    const cPairs = extractCoordPairs(txt);
    if (cPairs.length === 1 && /تقع النقطة|أين تقع|في أي ربع|مستقيم.*يمر|دوران/.test(txt)) {
      const p = cPairs[0];
      return {
        image: drawCoordScene({
          points: [{ x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }],
          lines: /أفقي|موازٍ لمحور السينات/.test(txt) ? [{ horizontal: p[1], color: '#1d4ed8' }] : (/رأسي/.test(txt) ? [{ vertical: p[0], color: '#dc2626' }] : [])
        }, isSec),
        caption: /دوران/.test(txt) ? 'دوران النقطة في المستوى الإحداثي' : 'تحديد موقع النقطة في المستوى الإحداثي'
      };
    }
    if (/البعد بين المستقيمين|البعد بين النقطة/.test(txt)) {
      return {
        image: drawCoordScene({
          lines: /x\s*=/.test(wTxt) ? [{ vertical: -4, color: '#1d4ed8' }, { vertical: 6, color: '#059669' }, { p1: [-4, 1], p2: [6, 1], color: '#dc2626', dash: '4,3' }]
            : [{ p1: [-4, -1], p2: [4, 3], color: '#1d4ed8' }, { p1: [-4, -4], p2: [4, 0], color: '#059669' }, { p1: [0, 1], p2: [1.3, -1.3], color: '#dc2626', dash: '4,3' }],
          note: 'البعد العمودي d'
        }, isSec),
        caption: 'المسافة العمودية بين مستقيمين متوازيين'
      };
    }
    if (/المتباينة|نظام المتباينتين/.test(txt)) {
      return {
        image: drawCoordScene({
          polygon: [[-4, -4], [4, 4], [-4, 4]],
          lines: [{ p1: [-4, -4], p2: [4, 4], color: '#1d4ed8', dash: /≥|≤/.test(txt) ? '' : '5,3' }],
          bounds: [-5, 5, -5, 5],
          note: /≥|≤/.test(txt) ? 'خط متصل' : 'خط متقطع'
        }, isSec),
        caption: 'تمثيل المتباينة الخطية والمستقيم الحدي ومنطقة التظليل'
      };
    }
    if (/إزاحة f بمقدار 3 وحدات يساراً ووحدتين لأسفل|g\(x\) =/.test(wTxt) && /x|التقارب/.test(wTxt)) {
      return {
        image: drawCoordScene({
          lines: [{ vertical: -3, color: '#dc2626', dash: '5,3' }, { horizontal: -2, color: '#059669', dash: '5,3' }],
          bounds: [-6, 4, -6, 4],
          note: 'خطا التقارب: x = -3 , y = -2'
        }, isSec),
        caption: 'إزاحة الدالة المقلوبة وخطا التقارب'
      };
    }
    if (/انعكاس|انسحاب|دوران|المستوى الإحداثي|المنتصف|المسافة بين النقطتين|ميل المستقيم|معادلة المستقيم|التمثيل البياني/.test(txt) || cPairs.length >= 2) {
      // Transformations on polygons
      if (cPairs.length >= 3 && /انعكاس/.test(txt)) {
        const acrossY = /الصادات/.test(txt);
        const imgPoly = cPairs.map(function (p) { return acrossY ? [-p[0], p[1]] : [p[0], -p[1]]; });
        const allPts = cPairs.map(function (p, i) { return { x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }; });
        return { image: drawCoordScene({ points: allPts, polygon: cPairs, polygon2: imgPoly, lines: [acrossY ? { vertical: 0, color: '#059669' } : { horizontal: 0, color: '#059669' }] }, isSec), caption: 'المضلع وصورته بالانعكاس في المستوى الإحداثي' };
      }
      if (cPairs.length >= 3 && /انسحاب/.test(txt)) {
        let dx = 0, dy = 0;
        if (/وحدتان إلى اليمين و 3 وحدات إلى الأعلى/.test(wTxt)) { dx = 2; dy = 3; }
        else if (/وحدة واحدة إلى اليمين و4 وحدات إلى أسفل/.test(wTxt)) { dx = 1; dy = -4; }
        else if (/4 وحدات إلى اليسار و3 وحدات إلى أعلى/.test(wTxt)) { dx = -4; dy = 3; }
        const imgPoly = (dx || dy) ? cPairs.map(function (p) { return [p[0] + dx, p[1] + dy]; }) : null;
        return {
          image: drawCoordScene({
            points: cPairs.map(function (p) { return { x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }; }),
            polygon: cPairs,
            polygon2: imgPoly
          }, isSec),
          caption: 'تمثيل الشكل الهندسي في المستوى الإحداثي'
        };
      }
      if (cPairs.length >= 3 && /دوران/.test(txt)) {
        let rotFn = function (p) { return [-p[0], -p[1]]; };
        if (/90°/.test(wTxt)) rotFn = function (p) { return [-p[1], p[0]]; };
        else if (/270°/.test(wTxt)) rotFn = function (p) { return [p[1], -p[0]]; };
        const imgPoly = cPairs.map(rotFn);
        return {
          image: drawCoordScene({
            points: cPairs.map(function (p) { return { x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }; }),
            polygon: cPairs,
            polygon2: imgPoly
          }, isSec),
          caption: 'الدوران حول نقطة الأصل في المستوى الإحداثي'
        };
      }
      if (cPairs.length >= 3) {
        return {
          image: drawCoordScene({
            points: cPairs.map(function (p) { return { x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }; }),
            polygon: cPairs
          }, isSec),
          caption: 'المضلع المحدد بالنقاط المعطاة في المستوى الإحداثي'
        };
      }
      if (cPairs.length === 2) {
        const p1 = cPairs[0], p2 = cPairs[1];
        const isMid = /المنتصف/.test(txt);
        const isDist = /المسافة/.test(txt);
        const pts = [
          { x: p1[0], y: p1[1], label: '(' + p1[0] + ',' + p1[1] + ')' },
          { x: p2[0], y: p2[1], label: '(' + p2[0] + ',' + p2[1] + ')' }
        ];
        if (isMid) {
          pts.push({ x: (p1[0] + p2[0]) / 2, y: (p1[1] + p2[1]) / 2, label: 'م = ؟', color: '#059669' });
        }
        return {
          image: drawCoordScene({
            points: pts,
            lines: [{ p1: p1, p2: p2, color: '#1d4ed8' }],
            rightLegs: isDist
          }, isSec),
          caption: isDist ? 'حساب المسافة بين نقطتين في المستوى الإحداثي' : 'القطعة المستقيمة الواصلة بين النقطتين'
        };
      }
      if (cPairs.length === 1 && /انعكاس/.test(txt)) {
        const p = cPairs[0];
        if (/س = 5/.test(wTxt)) {
          return { image: drawCoordScene({ points: [{ x: p[0], y: p[1], label: 'ك(' + p[0] + ',' + p[1] + ')' }, { x: 10 - p[0], y: p[1], label: 'كَ(؟)', color: '#059669' }], lines: [{ vertical: 5, color: '#dc2626' }], bounds: [0, 10, 0, 8] }, isSec), caption: 'الانعكاس حول المستقيم الرأسي س = ٥' };
        }
        const acrossY = /الصادات/.test(txt);
        const imgPt = acrossY ? [-p[0], p[1]] : [p[0], -p[1]];
        return {
          image: drawCoordScene({
            points: [{ x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }, { x: imgPt[0], y: imgPt[1], label: 'الصورة(؟)', color: '#059669' }],
            lines: [acrossY ? { vertical: 0, color: '#dc2626' } : { horizontal: 0, color: '#dc2626' }]
          }, isSec),
          caption: acrossY ? 'الانعكاس حول محور الصادات' : 'الانعكاس حول محور السينات'
        };
      }
      if (cPairs.length === 1 && /انسحاب/.test(txt)) {
        const p = cPairs[0];
        return {
          image: drawCoordScene({
            points: [{ x: p[0], y: p[1], label: '(' + p[0] + ',' + p[1] + ')' }]
          }, isSec),
          caption: 'تمثيل النقطة قبل الانسحاب في المستوى الإحداثي'
        };
      }
    }

    // Systems of equations / LP / Conics / Functions
    if (/س = 3 و ص = -2|نظام الآتي بيانياً|ص = -2 س \+ 5|y = 2x.*x \+ y = 6/.test(wTxt)) {
      if (/س = 3 و ص = -2/.test(wTxt)) {
        return {
          image: drawCoordScene({
            lines: [{ vertical: 3, color: '#1d4ed8', dash: '' }, { horizontal: -2, color: '#059669', dash: '' }],
            points: [{ x: 3, y: -2, label: '(3, -2)', color: '#dc2626' }],
            bounds: [-2, 6, -5, 4]
          }, isSec),
          caption: 'تقاطع المستقيمين س = ٣ و ص = -٢'
        };
      }
      return {
        image: drawCoordScene({
          lines: [{ p1: [-1, 7], p2: [4, -3], color: '#1d4ed8' }, { p1: [-2, -3], p2: [5, 4], color: '#059669' }],
          points: [{ x: 2, y: 1, label: 'نقطة التقاطع', color: '#dc2626' }],
          bounds: [-3, 6, -4, 7]
        }, isSec),
        caption: 'التمثيل البياني لنظام المعادلتين الخطيتين'
      };
    }
    if (/6 س \+ 3 ص = -9|ص = 3 س \+ 2.*ص = -3 س \+ 2|ص = -2 س \+ 3|المستقيم الأفقي المار|المستقيم الرأسي المار|النقطة التي يمر بها المستقيم|ميل المستقيم الممثل بالمعادلة|5 س = 3 س \+ 14/.test(wTxt)) {
      if (/5 س = 3 س \+ 14/.test(wTxt)) {
        return { image: drawRectangle('س', '٥', 'المساحة = ٥س', '', isSec), caption: 'مساواة مساحتي الشكلين: ٥س = ٣س + ١٤' };
      }
      if (/أفقي المار بالنقطة/.test(txt)) {
        return { image: drawCoordScene({ lines: [{ horizontal: -7, color: '#1d4ed8', dash: '' }], points: [{ x: 3, y: -7, label: '(٣,-٧)' }], bounds: [-2, 7, -10, 2] }, isSec), caption: 'المستقيم الأفقي المار بالنقطة (٣، -٧)' };
      }
      if (/رأسي المار بالنقطة/.test(txt)) {
        return { image: drawCoordScene({ lines: [{ vertical: 5, color: '#dc2626', dash: '' }], points: [{ x: 5, y: -2, label: '(٥,-٢)' }], bounds: [-1, 8, -5, 4] }, isSec), caption: 'المستقيم الرأسي المار بالنقطة (٥، -٢)' };
      }
      return {
        image: drawCoordScene({ lines: [{ p1: [-3, -7], p2: [3, 5], color: '#1d4ed8' }, { p1: [-3, 7], p2: [3, -5], color: '#059669' }], bounds: [-4, 4, -6, 6] }, isSec),
        caption: 'التمثيل البياني للمعادلات الخطية بصيغة الميل والمقطع'
      };
    }
    if (/البرمجة الخطية/.test(txt)) {
      return {
        image: drawCoordScene({
          polygon: [[0, 5], [2, -3], [-4, -3]],
          points: [{ x: 0, y: 5, label: '(0, 5)' }, { x: 2, y: -3, label: '(2, -3)' }, { x: -4, y: -3, label: '(-4, -3)' }],
          bounds: [-5, 4, -5, 7]
        }, isSec),
        caption: 'منطقة الحل المحدودة في مسألة البرمجة الخطية'
      };
    }
    if (/معدل التغير|ميل المستقيم المار|معادلة المستقيم|المستقيم.*الموازي|المستقيم.*المعامد|التمثيل البياني للمعادلة/.test(txt)) {
      if (/\(5,\s*-3\).*\(5,\s*4\)|\(6,\s*-3\).*\(6,\s*4\)|\(4,\s*2\).*\(4,\s*8\)/.test(wTxt)) {
        return { image: drawCoordScene({ lines: [{ vertical: 5, color: '#dc2626', dash: '' }], note: 'مستقيم رأسي' }, isSec), caption: 'مستقيم رأسي يوازي محور الصادات' };
      }
      if (/\(-2,\s*8\).*\(3,\s*8\)|\(1,\s*5\).*\(3,\s*5\)|\(5,\s*-2\).*\(3,\s*-2\)|\(6,\s*3\).*\(-6,\s*3\)|ميله يساوي صفراً/.test(wTxt)) {
        return { image: drawCoordScene({ lines: [{ horizontal: 3, color: '#059669', dash: '' }], note: 'مستقيم أفقي (الميل = 0)' }, isSec), caption: 'مستقيم أفقي يوازي محور السينات' };
      }
      if (/موازي/.test(txt)) {
        return { image: drawCoordScene({ lines: [{ p1: [-3, -4], p2: [4, 3], color: '#1d4ed8' }, { p1: [-3, -1], p2: [4, 6], color: '#059669', dash: '5,3' }], note: 'مستقيمان متوازيان (نفس الميل)' }, isSec), caption: 'مستقيمان متوازيان في المستوى الإحداثي' };
      }
      if (/معامد|عمودي/.test(txt)) {
        return { image: drawCoordScene({ lines: [{ p1: [-4, -3], p2: [4, 5], color: '#1d4ed8' }, { p1: [-3, 4], p2: [5, -4], color: '#dc2626' }], points: [{ x: 1, y: 2, label: '⊥', color: '#0f172a' }], note: 'مستقيمان متعامدان' }, isSec), caption: 'مستقيمان متعامدان (حاصل ضرب ميليهما = −1)' };
      }
      return { image: drawCoordScene({ lines: [{ p1: [-4, -3], p2: [4, 5], color: '#1d4ed8' }], points: [{ x: -1, y: 0, label: 'نقطة 1' }, { x: 2, y: 3, label: 'نقطة 2' }] }, isSec), caption: 'التمثيل البياني للمستقيم في المستوى الإحداثي' };
    }
    if (/القطع المكافئ|قطع مكافئ|y\^2 \+ 6y - 12x|\(y - 9\)\^2|\(x - 5\)\^2|\(y - 4\)\^2|\(x - 3\)\^2|\(x - 1\)\^2|\(y - 7\)\^2|4x\^2 - 12xy|6y\^2 - 24y|4x\^2 \+ 8xy/.test(wTxt)) {
      let orient = 'up';
      if (/y\s*[+-]?\s*\d*\)\^2\s*=\s*-|6y\^2/.test(wTxt)) orient = 'left';
      else if (/y\s*[+-]?\s*\d*\)\^2\s*=|y\^2 \+ 6y/.test(wTxt)) orient = 'right';
      else if (/x\s*[+-]?\s*\d*\)\^2\s*=\s*-/.test(wTxt)) orient = 'down';
      return { image: drawParabolaFigure(orient, 'الرأس', 'البؤرة', 'الدليل', isSec), caption: 'التمثيل الهندسي للقطع المكافئ' };
    }
    if (/القطع الناقص|قطع ناقص|4x\^2 \+ 9y\^2|x\^2 \+ 4y\^2|3x\^2 \+ 2xy \+ 3y\^2/.test(wTxt)) {
      return { image: drawEllipseFigure('المحور الأكبر 2a', 'المحور الأصغر 2b', 'البؤرتان', isSec), caption: 'التمثيل الهندسي للقطع الناقص' };
    }
    if (/القطع الزائد|قطع زائد|9y\^2 - 16x\^2|2x\^2 = 5y\^2|xy = 8|\(y - 4\)\^2\s*\/\s*4/.test(wTxt)) {
      return { image: drawHyperbolaFigure(isSec), caption: 'التمثيل الهندسي للقطع الزائد وخطي التقارب' };
    }
    if (/3x\^2 \+ 3y\^2/.test(wTxt)) {
      return { image: drawCircleFigure({ rLbl: 'r', centerLbl: '(2,-1)' }, isSec), caption: 'التمثيل الهندسي لمعادلة الدائرة' };
    }
    if (/قيمة مطلقة|2\s*س\s*-\s*6.*=\s*8/.test(wTxt)) {
      return { image: drawNumberLine(-2, 8, [-1, 7], 3, isSec), caption: 'تمثيل الحل {-١، ٧} على خط الأعداد ونقطة المنتصف ٣' };
    }
    if (/سلوك طرفي|كثيرات الحدود|فإن طرفي/.test(txt) || /\|x\||\(x \+ 5\)\^3|1\/x|f\(x\) = -3x\^4/.test(wTxt)) {
      const pts = [];
      for (let x = -4; x <= 4; x += 0.5) {
        const y = /x\^4/.test(wTxt) ? -0.15 * x * x * x * x + 2 : (/x\^3/.test(wTxt) ? -0.12 * x * x * x : Math.abs(x) - 1);
        pts.push([x, Math.max(-5, Math.min(5, y))]);
      }
      return { image: drawCoordScene({ curvePts: pts, bounds: [-5, 5, -5, 5], note: 'منحنى الدالة' }, isSec), caption: 'تمثيل بياني توضيحي لمنحنى الدالة' };
    }

    // 10) Remaining geometric / chart keywords safety net
    if (/تقاس الزاوية|الزاوية|∠/.test(txt)) {
      return { image: drawAnglePair('supplementary', '∠١', '∠٢', isSec), caption: 'رسم توضيحي للعلاقة بين الزوايا' };
    }
    if (/تقاطع خط مستقيم مع دائرة/.test(txt)) {
      return { image: drawCoordScene({ circle: { cx: 0, cy: 0, rx: 3, ry: 3 }, lines: [{ p1: [-4, -1], p2: [4, 3], color: '#dc2626' }, { p1: [-4, 3], p2: [4, 3], color: '#059669' }], bounds: [-5, 5, -5, 5] }, isSec), caption: 'حالات تقاطع المستقيم مع الدائرة (قاطع، مماس، لا يقطع)' };
    }
    if (/علاقة خطية متناسبة/.test(txt)) {
      return { image: drawCoordScene({ lines: [{ p1: [0, 0], p2: [5, 5], color: '#1d4ed8' }, { p1: [-2, 1], p2: [4, 5], color: '#dc2626', dash: '5,3' }], points: [{ x: 0, y: 0, label: '(٠,٠)' }], note: 'المتناسبة تمر بنقطة الأصل' }, isSec), caption: 'مقارنة العلاقة الخطية المتناسبة وغير المتناسبة' };
    }
    if (/التمثيل البياني الذي يبدأ بقيمة ثابتة/.test(txt)) {
      return { image: drawLineChart(['١', '٢', '٣', '٤', '٥'], [30, 30, 60, 90, 90], 'تغير القيمة عبر الزمن', isSec), caption: 'ثبات ثم ارتفاع خطي ثم ثبات' };
    }

    return null;
  }

  function applyToQuestion(q, isSec) {
    if (!q || typeof q !== 'object') return false;
    if (q.image || q.fig) return false;
    const picked = pickFigureForQuestion(q, isSec);
    if (!picked || !picked.image) return false;
    q.image = picked.image;
    if (!q.imageCaption && picked.caption) q.imageCaption = picked.caption;
    return true;
  }

  function applyToBook(bookData, isSec) {
    if (!bookData || typeof bookData !== 'object') return 0;
    let count = 0;
    if (Array.isArray(bookData.flatQuestionBank)) {
      bookData.flatQuestionBank.forEach(function (q) {
        if (applyToQuestion(q, isSec)) count++;
      });
    }
    if (bookData.lessons && typeof bookData.lessons === 'object') {
      Object.keys(bookData.lessons).forEach(function (lid) {
        const l = bookData.lessons[lid];
        if (!l) return;
        ['mcq', 'tf', 'essay', 'questions'].forEach(function (k) {
          if (Array.isArray(l[k])) {
            l[k].forEach(function (q) {
              if (applyToQuestion(q, isSec)) count++;
            });
          }
        });
      });
    }
    if (bookData.chapterAssessments && typeof bookData.chapterAssessments === 'object') {
      Object.keys(bookData.chapterAssessments).forEach(function (cid) {
        const c = bookData.chapterAssessments[cid];
        if (!c) return;
        ['mcq', 'tf', 'essay', 'questions'].forEach(function (k) {
          if (Array.isArray(c[k])) {
            c[k].forEach(function (q) {
              if (applyToQuestion(q, isSec)) count++;
            });
          }
        });
      });
    }
    return count;
  }

  function initAllBooks() {
    const map = [
      ['GRADE6_BOOK_DATA', false],
      ['GRADE6_NAFIS_DATA', false],
      ['GRADE1M_BOOK_DATA', false],
      ['GRADE2M_BOOK_DATA', false],
      ['GRADE3M_BOOK_DATA', false],
      ['GRADE1S_BOOK_DATA', true],
      ['GRADE2S_BOOK_DATA', true],
      ['GRADE3S_BOOK_DATA', true],
      ['SCIENCE_GRADE1M_BOOK_DATA', false],
      ['CHEMISTRY_GRADE1S_BOOK_DATA', true],
    ];
    let totalAttached = 0;
    map.forEach(function (pair) {
      if (global[pair[0]]) {
        totalAttached += applyToBook(global[pair[0]], pair[1]);
      }
    });
    if (Array.isArray(global.RAED_SAVED_EXAMS)) {
      global.RAED_SAVED_EXAMS.forEach(function (ex) {
        if (!ex || !Array.isArray(ex.questions)) return;
        const isSec = ex.bookId === 'g1s' || ex.bookId === 'g2s' || ex.bookId === 'g3s' || ex.bookId === 'chem_g1s';
        ex.questions.forEach(function (q) {
          if (applyToQuestion(q, isSec)) totalAttached++;
        });
      });
    }
    return totalAttached;
  }

  global.QuestionFiguresAuto = {
    initAllBooks: initAllBooks,
    applyToQuestion: applyToQuestion,
    pickFigureForQuestion: pickFigureForQuestion
  };

  initAllBooks();
})(typeof window !== 'undefined' ? window : globalThis);
