/**
 * ==========================================================================
 * حلال الأسئلة الذكي بالتصوير (كاميرا / رفع صورة) وباركود QR
 * منصة الرائد التعليمية الذكية | أ. محمد عبدالله جمعة
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const SOLVE_QR_URL = 'https://mjumaa-math.vercel.app/#solve=photo';
  const QR_IMG_PATH = 'assets/img/solve_photo_qr.png?v=20261216_v38';

  const state = {
    open: false,
    tab: 'camera', // 'camera' | 'qr'
    imageDataUrl: '',
    imageBase64: '',
    imageMimeType: 'image/jpeg',
    note: '',
    subjectId: 'auto',
    isSecondary: true,
    level: 'متوسط منهجي',
    loading: false,
    errorMsg: '',
    fallbackPrompt: false,
    fallbackText: '',
    result: null,
    revealCheck: false,
    webcamActive: false,
    mediaStream: null
  };

  function getUtils() {
    return global.ArabicUtils || null;
  }

  function escHtml(str) {
    const u = getUtils();
    if (u && typeof u.escapeHtml === 'function') return u.escapeHtml(str == null ? '' : String(str));
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmt(text, isSec) {
    const u = getUtils();
    if (text === null || text === undefined) return '';
    if (u && typeof u.renderMathHtml === 'function') return u.renderMathHtml(String(text), !!isSec);
    return escHtml(String(text));
  }

  function fmtNum(text, isSec) {
    const u = getUtils();
    const s = text == null ? '' : String(text);
    if (!u) return s;
    return isSec ? u.toWesternDigits(s) : u.toEasternDigits(s);
  }

  function syncDefaultsFromPlatform() {
    try {
      if (global.Platform && typeof global.Platform.getState === 'function') {
        const pst = global.Platform.getState();
        if (pst && pst.activeSubject) {
          state.subjectId = pst.activeSubject;
        }
        const u = getUtils();
        if (pst && pst.currentLessonId && u && typeof u.isSecondaryStage === 'function') {
          state.isSecondary = !!u.isSecondaryStage(pst.currentLessonId) ||
            state.subjectId === 'chemistry' || state.subjectId === 'physics' || state.subjectId === 'biology';
        } else {
          state.isSecondary = state.subjectId === 'chemistry' || state.subjectId === 'physics' || state.subjectId === 'biology';
        }
      }
    } catch (e) {}
  }

  function stopWebcam() {
    if (state.mediaStream && typeof state.mediaStream.getTracks === 'function') {
      try {
        state.mediaStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
    }
    state.mediaStream = null;
    state.webcamActive = false;
  }

  function ensureModalElement() {
    if (typeof document === 'undefined') return null;
    let modal = document.getElementById('raed-photo-solver-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'raed-photo-solver-modal';
      modal.className = 'raed-modal-backdrop ps-modal-backdrop';
      modal.onclick = function (e) {
        if (e.target === modal) close();
      };
      document.body.appendChild(modal);
    }
    return modal;
  }

  function open(tabMode) {
    syncDefaultsFromPlatform();
    state.open = true;
    if (tabMode === 'qr' || tabMode === 'camera') {
      state.tab = tabMode;
    }
    const modal = ensureModalElement();
    if (!modal) return;
    renderModal();
    modal.style.display = 'flex';
  }

  function close() {
    stopWebcam();
    state.open = false;
    const modal = typeof document !== 'undefined' ? document.getElementById('raed-photo-solver-modal') : null;
    if (modal) modal.style.display = 'none';
  }

  function switchTab(tab) {
    if (tab !== 'camera' && tab !== 'qr') return;
    if (tab !== 'camera') stopWebcam();
    state.tab = tab;
    renderModal();
  }

  function getSubjectOptions() {
    const base = [
      { id: 'auto', name: 'تحديد تلقائي من الصورة', icon: '✨' }
    ];
    if (global.SubjectsRegistry && typeof global.SubjectsRegistry.getAllSubjects === 'function') {
      global.SubjectsRegistry.getAllSubjects().forEach(function (s) {
        base.push({ id: s.id, name: s.name, icon: s.icon });
      });
    } else {
      base.push(
        { id: 'math', name: 'الرياضيات', icon: '📐' },
        { id: 'science', name: 'العلوم', icon: '🔬' },
        { id: 'chemistry', name: 'الكيمياء', icon: '🧪' },
        { id: 'physics', name: 'الفيزياء', icon: '⚡' },
        { id: 'biology', name: 'الأحياء', icon: '🧬' }
      );
    }
    return base;
  }

  function compressImageElement(img, outMime) {
    const maxDim = 1280;
    let w = img.naturalWidth || img.width || 1024;
    let h = img.naturalHeight || img.height || 1024;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.max(1, Math.round(w * ratio));
      h = Math.max(1, Math.round(h * ratio));
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const mime = outMime === 'image/png' ? 'image/jpeg' : (outMime || 'image/jpeg');
    const dataUrl = canvas.toDataURL(mime, 0.84);
    const commaIdx = dataUrl.indexOf(',');
    return {
      dataUrl: dataUrl,
      mimeType: mime,
      base64: commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : ''
    };
  }

  function handleImageFile(file) {
    if (!file || !/^image\//i.test(file.type || 'image/jpeg')) {
      state.errorMsg = 'يرجى اختيار ملف صورة صالح (JPG / PNG / WebP).';
      renderModal();
      return;
    }
    stopWebcam();
    state.errorMsg = '';
    state.fallbackPrompt = false;
    state.result = null;

    const reader = new FileReader();
    reader.onload = function (ev) {
      const rawUrl = ev && ev.target ? ev.target.result : '';
      if (!rawUrl) return;
      const img = new Image();
      img.onload = function () {
        try {
          const compressed = compressImageElement(img, 'image/jpeg');
          state.imageDataUrl = compressed.dataUrl;
          state.imageMimeType = compressed.mimeType;
          state.imageBase64 = compressed.base64;
        } catch (err) {
          const commaIdx = rawUrl.indexOf(',');
          state.imageDataUrl = rawUrl;
          state.imageMimeType = file.type || 'image/jpeg';
          state.imageBase64 = commaIdx !== -1 ? rawUrl.slice(commaIdx + 1) : '';
        }
        renderModal();
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  async function startWebcam() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      state.errorMsg = 'المتصفح لا يدعم الكاميرا المباشرة هنا؛ استخدم زر «📷 تصوير / رفع صورة».';
      renderModal();
      return;
    }
    stopWebcam();
    state.errorMsg = '';
    state.webcamActive = true;
    renderModal();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false
      });
      if (!state.open || !state.webcamActive) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      state.mediaStream = stream;
      const videoEl = document.getElementById('ps-webcam-video');
      if (videoEl) {
        videoEl.srcObject = stream;
        if (typeof videoEl.play === 'function') videoEl.play().catch(function () {});
      }
    } catch (err) {
      stopWebcam();
      state.errorMsg = 'تعذر تشغيل الكاميرا المباشرة (تأكد من منح إذن الكاميرا أو استخدم زر التقاط/رفع صورة).';
      renderModal();
    }
  }

  function captureWebcamFrame() {
    const videoEl = document.getElementById('ps-webcam-video');
    if (!videoEl || !videoEl.videoWidth) {
      state.errorMsg = 'انتظر لحظة حتى تجهز صورة الكاميرا ثم أعد المحاولة.';
      renderModal();
      return;
    }
    const maxDim = 1280;
    let w = videoEl.videoWidth;
    let h = videoEl.videoHeight;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.max(1, Math.round(w * ratio));
      h = Math.max(1, Math.round(h * ratio));
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const commaIdx = dataUrl.indexOf(',');
    state.imageDataUrl = dataUrl;
    state.imageMimeType = 'image/jpeg';
    state.imageBase64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : '';
    state.result = null;
    state.errorMsg = '';
    state.fallbackPrompt = false;
    stopWebcam();
    renderModal();
  }

  function clearImage() {
    stopWebcam();
    state.imageDataUrl = '';
    state.imageBase64 = '';
    state.result = null;
    state.errorMsg = '';
    state.fallbackPrompt = false;
    renderModal();
  }

  async function solveImage() {
    if (!state.imageBase64 && !state.note.trim()) {
      state.errorMsg = 'التقط صورة للسؤال أو حمّل صورة أولاً.';
      renderModal();
      return;
    }
    state.loading = true;
    state.errorMsg = '';
    state.fallbackPrompt = false;
    state.revealCheck = false;
    renderModal();

    const canCallNetwork = typeof fetch === 'function' &&
      typeof window !== 'undefined' &&
      window.location &&
      /^https?:$/i.test(window.location.protocol);

    if (!canCallNetwork) {
      state.loading = false;
      state.fallbackPrompt = true;
      state.errorMsg = 'قراءة الصور تلقائياً تتطلب تشغيل المنصة عبر الخادم (Vercel) مع اتصال بالإنترنت. يمكنك كتابة نص السؤال أدناه لحله فوراً محلياً.';
      renderModal();
      return;
    }

    try {
      const subObj = getSubjectOptions().find(function (s) { return s.id === state.subjectId; });
      const payload = {
        topic: state.note.trim(),
        subjectId: state.subjectId === 'auto' ? '' : state.subjectId,
        subjectName: (subObj && subObj.id !== 'auto') ? subObj.name : '',
        isSecondary: !!state.isSecondary,
        grade: state.isSecondary ? 'المرحلة الثانوية' : 'المرحلة الابتدائية / المتوسطة',
        level: state.level || 'متوسط منهجي',
        imageBase64: state.imageBase64 || '',
        imageMimeType: state.imageMimeType || 'image/jpeg'
      };

      const resp = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await resp.json().catch(function () { return null; });
      if (resp.ok && json && json.ok && json.data) {
        state.loading = false;
        state.result = json.data;
        state.errorMsg = '';
        state.fallbackPrompt = false;
        renderModal();
        return;
      }

      state.loading = false;
      state.fallbackPrompt = true;
      state.errorMsg = (json && json.message)
        ? json.message
        : 'تعذّر تحليل الصورة عبر الخادم حالياً. يمكنك كتابة نص السؤال أدناه للحصول على الحل المحلي.';
    } catch (err) {
      state.loading = false;
      state.fallbackPrompt = true;
      state.errorMsg = 'تعذّر الاتصال بخادم تحليل الصور (/api/explain). يمكنك كتابة نص السؤال أدناه لحله محلياً فوراً.';
    }
    renderModal();
  }

  async function solveFallbackText(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const q = String(state.fallbackText || '').trim();
    if (!q) return;

    const ce = global.ConceptExplainer;
    if (ce && typeof ce.solveMath === 'function') {
      const solved = ce.solveMath(q, state.isSecondary);
      if (solved) {
        state.result = {
          title: solved.title,
          summary: solved.summary,
          steps: solved.steps || [],
          workedExample: solved.workedExample || { problem: q, steps: [], finalAnswer: '' },
          commonMistake: solved.commonMistake || '',
          quickCheck: solved.quickCheck || { question: '', answer: '' }
        };
        state.errorMsg = '';
        state.fallbackPrompt = false;
        renderModal();
        return;
      }
    }

    // Try text-only /api/explain fallback if online without image
    state.note = q;
    state.imageBase64 = '';
    state.loading = true;
    renderModal();
    try {
      const resp = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: q,
          subjectId: state.subjectId === 'auto' ? '' : state.subjectId,
          isSecondary: !!state.isSecondary,
          level: state.level
        })
      });
      const json = await resp.json().catch(function () { return null; });
      state.loading = false;
      if (resp.ok && json && json.ok && json.data) {
        state.result = json.data;
        state.errorMsg = '';
        state.fallbackPrompt = false;
        renderModal();
        return;
      }
    } catch (err2) {
      state.loading = false;
    }
    state.errorMsg = 'لم يتمكن المحرك المحلي وحده من حل هذه الصيغة الحرة دون اتصال بخادم الذكاء الاصطناعي (Gemini API).';
    renderModal();
  }

  function copyResultToWord() {
    const r = state.result;
    if (!r) return;
    const ex = r.workedExample || {};
    const html = `
      <div dir="rtl" lang="ar" style="direction:rtl; text-align:right; font-family:'Traditional Arabic','Cairo',serif; line-height:1.8; color:#0f172a;">
        <h3 style="color:#1e3a8a; margin-bottom:6px;">${fmtNum(r.title || 'حل السؤال', state.isSecondary)}</h3>
        ${r.summary ? '<p style="background:#eff6ff; padding:10px 14px; border-right:4px solid #2563eb;"><strong>الفكرة الأساسية:</strong> ' + fmtNum(r.summary, state.isSecondary) + '</p>' : ''}
        ${ex.problem ? '<p><strong>نص السؤال:</strong> ' + fmtNum(ex.problem, state.isSecondary) + '</p>' : ''}
        ${(ex.steps && ex.steps.length) ? '<ol>' + ex.steps.map(function (s) { return '<li>' + fmtNum(s, state.isSecondary) + '</li>'; }).join('') + '</ol>' : ''}
        ${ex.finalAnswer ? '<p style="color:#047857;"><strong>الإجابة النهائية:</strong> ' + fmtNum(ex.finalAnswer, state.isSecondary) + '</p>' : ''}
        ${r.commonMistake ? '<p style="background:#fffbeb; padding:8px 12px; border-right:4px solid #f59e0b;"><strong>تنبيه الخطأ الشائع:</strong> ' + fmtNum(r.commonMistake, state.isSecondary) + '</p>' : ''}
      </div>
    `;
    const u = getUtils();
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard.write === 'function') {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([r.title + '\n' + (ex.problem || '') + '\n' + (ex.finalAnswer || '')], { type: 'text/plain' })
      });
      navigator.clipboard.write([item]).then(function () {
        if (u && u.showToast) u.showToast('✓ تم نسخ الحل منسقاً للوورد بنجاح.');
      }).catch(function () {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText((r.title || '') + '\n' + (ex.problem || '') + '\n' + (ex.steps || []).join('\n') + '\n' + (ex.finalAnswer || ''));
      if (u && u.showToast) u.showToast('✓ تم نسخ نص الحل.');
    }
  }

  function printQrCard() {
    const win = window.open('', '_blank', 'width=640,height=820');
    if (!win) {
      window.print();
      return;
    }
    const baseHref = window.location.href.replace(/[^/]*$/, '');
    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, nofollow">
  <base href="${baseHref}">
  <title>باركود حل أي سؤال بالتصوير — منصة الرائد</title>
  <style>
    @page { size: A4 portrait; margin: 18mm; }
    body { font-family: 'Cairo', 'Tajawal', 'Segoe UI', Arial, sans-serif; display:flex; justify-content:center; align-items:center; min-height:92vh; margin:0; background:#fff; color:#0f172a; }
    .card { border: 3px solid #0d9488; border-radius: 24px; padding: 34px 38px; text-align: center; max-width: 480px; width: 100%; }
    h1 { font-size: 24px; color: #1e3a8a; margin: 0 0 6px; font-weight: 900; }
    .sub { font-size: 15px; color: #475569; margin-bottom: 20px; font-weight: 600; }
    .qr-box { border: 2px solid #cbd5e1; border-radius: 18px; padding: 16px; display: inline-block; background: #fff; }
    .qr-box img { width: 280px; height: 280px; display: block; }
    .url { margin-top: 16px; font-family: monospace; font-size: 15px; font-weight: 700; color: #0d9488; direction: ltr; background: #f0fdfa; padding: 8px 14px; border-radius: 10px; display: inline-block; }
    .hint { margin-top: 16px; font-size: 15px; color: #334155; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <h1>📸 باركود حل أي سؤال بالتصوير</h1>
    <div class="sub">منصة الرائد التعليمية الذكية • أ. محمد عبدالله جمعة</div>
    <div class="qr-box">
      <img src="${QR_IMG_PATH}" alt="باركود حل الأسئلة بالتصوير">
    </div>
    <div><span class="url">${SOLVE_QR_URL}</span></div>
    <div class="hint">امسح الباركود بكاميرا الجوال، ثم صوّر أي سؤال أو حمّل صورته للحصول على الحل خطوة بخطوة</div>
  </div>
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };<\/script>
</body>
</html>`);
    win.document.close();
  }

  function copySolveLink() {
    const u = getUtils();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SOLVE_QR_URL).then(function () {
        if (u && u.showToast) u.showToast('✓ تم نسخ رابط الحل بالتصوير: ' + SOLVE_QR_URL);
      });
    } else {
      prompt('انسخ رابط الحل بالتصوير:', SOLVE_QR_URL);
    }
  }

  function renderResultHtml() {
    const r = state.result;
    if (!r) return '';
    const isSec = !!state.isSecondary;
    const ex = r.workedExample || {};
    const stepsHtml = (Array.isArray(r.steps) && r.steps.length)
      ? '<div class="ps-res-sec"><strong>🔹 القاعدة / طريقة الحل:</strong><ol>' +
        r.steps.map(function (s) { return '<li>' + fmt(s, isSec) + '</li>'; }).join('') +
        '</ol></div>'
      : '';
    const exStepsHtml = (Array.isArray(ex.steps) && ex.steps.length)
      ? '<ol class="ps-ex-steps">' + ex.steps.map(function (s) { return '<li>' + fmt(s, isSec) + '</li>'; }).join('') + '</ol>'
      : '';
    const qc = r.quickCheck || {};
    return `
      <div class="ps-result-card ${isSec ? 'is-sec-stage' : 'is-ar-stage'}">
        <div class="ps-result-head">
          <h4>✅ ${fmt(r.title || 'الحل التفصيلي للسؤال', isSec)}</h4>
          <button type="button" class="ce-action-btn primary" onclick="window.PhotoSolver.copyResultToWord()">📋 نسخ لـ Word</button>
        </div>
        ${r.summary ? `<div class="ps-summary"><strong>📌 الفكرة:</strong> ${fmt(r.summary, isSec)}</div>` : ''}
        ${stepsHtml}
        <div class="ps-example">
          ${ex.problem ? `<div class="ps-problem"><strong>السؤال المقروء:</strong> ${fmt(ex.problem, isSec)}</div>` : ''}
          ${exStepsHtml}
          ${ex.finalAnswer ? `<div class="ps-final">✅ <strong>الإجابة النهائية:</strong> ${fmt(ex.finalAnswer, isSec)}</div>` : ''}
        </div>
        ${r.commonMistake ? `<div class="ps-mistake">⚠️ <strong>تنبيه الخطأ الشائع:</strong> ${fmt(r.commonMistake, isSec)}</div>` : ''}
        ${qc.question ? `
          <div class="ps-check">
            <div class="ps-check-row">
              <strong>✍️ تدريب تحقق مشابه:</strong>
              <button type="button" class="ce-mini-btn" onclick="window.PhotoSolver.toggleCheck()">
                ${state.revealCheck ? '🙈 إخفاء' : '👁️ الحل'}
              </button>
            </div>
            <div>${fmt(qc.question, isSec)}</div>
            ${state.revealCheck ? `<div class="ps-check-ans"><strong>الإجابة:</strong> ${fmt(qc.answer || '', isSec)}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderModal() {
    const modal = typeof document !== 'undefined' ? document.getElementById('raed-photo-solver-modal') : null;
    if (!modal) return;

    const subOpts = getSubjectOptions();

    const cameraBodyHtml = `
      <div class="ps-capture-area ${state.imageDataUrl ? 'has-image' : ''}"
           ondragover="event.preventDefault(); this.classList.add('drag-over');"
           ondragleave="this.classList.remove('drag-over');"
           ondrop="event.preventDefault(); this.classList.remove('drag-over'); window.PhotoSolver.onDropFile(event);">
        ${state.webcamActive ? `
          <div class="ps-webcam-box">
            <video id="ps-webcam-video" autoplay playsinline muted></video>
            <div class="ps-webcam-actions">
              <button type="button" class="nav-btn primary" onclick="window.PhotoSolver.captureWebcamFrame()">📸 التقاط اللقطة</button>
              <button type="button" class="nav-btn" onclick="window.PhotoSolver.stopWebcamAndRefresh()">✖ إغلاق الكاميرا</button>
            </div>
          </div>
        ` : (state.imageDataUrl ? `
          <div class="ps-preview-box">
            <img src="${state.imageDataUrl}" alt="صورة السؤال المراد حله">
            <button type="button" class="ps-clear-img-btn" onclick="window.PhotoSolver.clearImage()" title="إزالة الصورة">✖ إزالة</button>
          </div>
        ` : `
          <div class="ps-empty-drop">
            <div class="ps-drop-icon">📷</div>
            <div class="ps-drop-title">صوّر السؤال بالكاميرا أو حمّل صورته (أو الصق Ctrl+V)</div>
            <div class="ps-drop-sub">يدعم أسئلة الرياضيات والكيمياء والفيزياء والأحياء والعلوم وسائر المواد</div>
          </div>
        `)}

        <div class="ps-trigger-row">
          <label class="nav-btn primary ps-file-label">
            <span>📷 تصوير بالكاميرا</span>
            <input type="file" accept="image/*" capture="environment" onchange="window.PhotoSolver.onFileInput(this)" style="display:none;">
          </label>
          <label class="nav-btn ps-file-label">
            <span>🖼️ تحميل صورة</span>
            <input type="file" accept="image/*" onchange="window.PhotoSolver.onFileInput(this)" style="display:none;">
          </label>
          <button type="button" class="nav-btn" onclick="window.PhotoSolver.startWebcam()">🎥 كاميرا المتصفح</button>
        </div>
      </div>

      <div class="ps-options-grid">
        <select aria-label="المادة" onchange="window.PhotoSolver.setField('subjectId', this.value)">
          ${subOpts.map(function (s) {
            return '<option value="' + escHtml(s.id) + '" ' + (state.subjectId === s.id ? 'selected' : '') + '>' + s.icon + ' ' + escHtml(s.name) + '</option>';
          }).join('')}
        </select>
        <select aria-label="المرحلة والأرقام" onchange="window.PhotoSolver.setStageSecondary(this.value === 'sec')">
          <option value="sec" ${state.isSecondary ? 'selected' : ''}>ثانوي / أرقام 0-9 وصيغ علمية</option>
          <option value="ar" ${!state.isSecondary ? 'selected' : ''}>ابتدائي ومتوسط / أرقام عربية ٠-٩</option>
        </select>
      </div>

      <div class="ps-solve-bar">
        <input type="text" id="ps-note-input" class="ps-note-input" value="${escHtml(state.note)}" placeholder="ملاحظة اختيارية (مثال: حل السؤال رقم 3 أو أوجد قيمة x)"
          oninput="window.PhotoSolver.setField('note', this.value)">
        <button type="button" class="ce-camera-btn ce-kb-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard && window.SymbolKeyboard.toggle({ targetId: 'ps-note-input' })" title="لوحة مفاتيح الرموز">⌨️</button>
        <button type="button" class="nav-btn primary" ${state.loading ? 'disabled' : ''} onclick="window.PhotoSolver.solveImage()">
          ${state.loading ? '⏳ جاري القراءة والحل...' : '✨ حل السؤال الآن'}
        </button>
      </div>

      ${state.errorMsg ? `<div class="ps-error-box">⚠️ ${escHtml(state.errorMsg)}</div>` : ''}

      ${state.fallbackPrompt ? `
        <form class="ps-fallback-form" onsubmit="window.PhotoSolver.solveFallbackText(event)">
          <input type="text" id="ps-fallback-input" value="${escHtml(state.fallbackText)}" placeholder="اكتب نص السؤال أو المعادلة الظاهرة في الصورة لحلها محلياً (مثال: 2x + 5 = 13)"
            oninput="window.PhotoSolver.setField('fallbackText', this.value)">
          <button type="button" class="ce-camera-btn ce-kb-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard && window.SymbolKeyboard.toggle({ targetId: 'ps-fallback-input' })" title="لوحة مفاتيح الرموز">⌨️</button>
          <button type="submit" class="nav-btn primary">🧮 حلّ الآن</button>
        </form>
      ` : ''}

      ${renderResultHtml()}
    `;

    const qrBodyHtml = `
      <div class="ps-qr-panel">
        <p class="ps-qr-desc">امسح هذا الباركود بكاميرا الجوال للدخول الفوري إلى أداة <strong>حل أي سؤال بالتصوير أو رفع صورة</strong>:</p>
        <div class="ps-qr-frame">
          <img src="${QR_IMG_PATH}" alt="باركود حل الأسئلة بالتصوير">
        </div>
        <div class="ps-qr-url-wrap">
          <a href="${SOLVE_QR_URL}" target="_blank" rel="noopener noreferrer">${SOLVE_QR_URL}</a>
        </div>
        <div class="ps-qr-actions">
          <button type="button" class="nav-btn primary" onclick="window.PhotoSolver.switchTab('camera')">📷 فتح الكاميرا / الصورة الآن</button>
          <button type="button" class="nav-btn" onclick="window.PhotoSolver.copySolveLink()">📋 نسخ الرابط</button>
          <button type="button" class="nav-btn" onclick="window.PhotoSolver.printQrCard()">🖨️ طباعة بطاقة QR</button>
        </div>
      </div>
    `;

    modal.innerHTML = `
      <div class="raed-auth-dialog ps-dialog" dir="rtl" onclick="event.stopPropagation()">
        <div class="raed-auth-header">
          <div class="ps-head-title">
            <span style="font-size:1.45rem;">📸</span>
            <div>
              <h3>حل أي سؤال بالتصوير أو الصورة + QR</h3>
              <small>كاميرا مباشرة • تحميل صورة • باركود جاهز للمسح بالجوال</small>
            </div>
          </div>
          <button type="button" class="raed-modal-close" onclick="window.PhotoSolver.close()" aria-label="إغلاق">✖</button>
        </div>

        <div class="ps-tabs">
          <button type="button" class="ps-tab-btn ${state.tab === 'camera' ? 'active' : ''}" onclick="window.PhotoSolver.switchTab('camera')">📷 تصوير / تحميل صورة</button>
          <button type="button" class="ps-tab-btn ${state.tab === 'qr' ? 'active' : ''}" onclick="window.PhotoSolver.switchTab('qr')">📱 باركود QR للجوال</button>
        </div>

        <div class="raed-auth-body ps-body">
          ${state.tab === 'camera' ? cameraBodyHtml : qrBodyHtml}
        </div>
      </div>
    `;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('paste', function (e) {
      if (!state.open || state.tab !== 'camera') return;
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (let i = 0; i < items.length; i++) {
        if (items[i] && items[i].type && items[i].type.indexOf('image/') === 0) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            handleImageFile(f);
            break;
          }
        }
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.open) close();
    });
  }

  global.PhotoSolver = {
    SOLVE_QR_URL: SOLVE_QR_URL,
    QR_IMG_PATH: QR_IMG_PATH,
    open: open,
    close: close,
    switchTab: switchTab,
    onFileInput: function (inputEl) {
      if (inputEl && inputEl.files && inputEl.files[0]) {
        handleImageFile(inputEl.files[0]);
      }
    },
    onDropFile: function (e) {
      if (e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    },
    startWebcam: startWebcam,
    captureWebcamFrame: captureWebcamFrame,
    stopWebcamAndRefresh: function () { stopWebcam(); renderModal(); },
    clearImage: clearImage,
    solveImage: solveImage,
    solveFallbackText: solveFallbackText,
    copyResultToWord: copyResultToWord,
    printQrCard: printQrCard,
    copySolveLink: copySolveLink,
    toggleCheck: function () { state.revealCheck = !state.revealCheck; renderModal(); },
    setField: function (k, v) { state[k] = v; },
    setStageSecondary: function (isSec) { state.isSecondary = !!isSec; },
    getState: function () { return Object.assign({}, state, { mediaStream: null }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
