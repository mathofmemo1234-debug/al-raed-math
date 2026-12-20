/**
 * ==========================================================================
 * منصة الرائد التعليمية الذكية | دفتر متابعة الطلاب التفاعلي
 * Student Follow-up & Tracking Notebook Manager
 * - مصنف حسب: الحساب (معلم) -> الفصل الدراسي -> الصف -> الفصل -> الأسبوع
 * - يدعم إنشاء الدفاتر وتوزيعها على كل حساب على حدة (للمدير العام)
 * - يدعم نسخ ولصق أسماء الطلاب دفعة واحدة أو الكتابة اليدوية
 * - يدعم تحرير مكونات الدفتر (إضافة/تعديل/حذف/تغيير النوع والدرجة العظمى)
 * - مزامنة سحابية فورية مع Firebase Firestore + حفظ محلي للعمل بدون إنترنت
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const LOCAL_PREFIX = 'alraed_followup_v1_';
  const FIRESTORE_COLLECTION = 'follow_up_notebooks';

  const DEFAULT_GRADES = [
    'أول ابتدائي', 'ثاني ابتدائي', 'ثالث ابتدائي', 'رابع ابتدائي', 'خامس ابتدائي', 'سادس ابتدائي',
    'أول متوسط', 'ثاني متوسط', 'ثالث متوسط',
    'أول ثانوي', 'ثاني ثانوي', 'ثالث ثانوي'
  ];

  const DEFAULT_SEMESTERS = [
    'الفصل الدراسي الأول',
    'الفصل الدراسي الثاني',
    'الفصل الدراسي الثالث'
  ];

  const DEFAULT_COMPONENTS = [
    { id: 'c_att', name: 'الحضور', type: 'status', max: 0 },
    { id: 'c_part', name: 'المشاركة والتفاعل', type: 'score', max: 5 },
    { id: 'c_hw', name: 'الواجبات', type: 'score', max: 5 },
    { id: 'c_task', name: 'المهام الأدائية', type: 'score', max: 5 },
    { id: 'c_quiz', name: 'اختبار قصير', type: 'score', max: 5 },
    { id: 'c_note', name: 'ملاحظات', type: 'text', max: 0 }
  ];

  const STATUS_CYCLE = ['', '✓', 'غ', 'ت', '!'];
  const STATUS_LABELS = {
    '': '—',
    '✓': 'حاضر ✓',
    'غ': 'غائب',
    'ت': 'متأخر',
    '!': 'ملاحظة'
  };

  let state = {
    targetUid: null,
    targetUserName: '',
    data: { notebooks: [] }, // { notebooks: [ { id, title, semester, grade, section, subject, components: [], students: [], records: { weekNum: { studentId: { compId: val } } }, updatedAt } ] }
    activeNotebookId: null,
    activeWeek: 1,
    viewMode: 'week', // 'week' | 'summary'
    searchQuery: '',
    syncStatus: 'idle', // 'idle' | 'syncing' | 'saved' | 'local' | 'error'
    container: null
  };

  let saveTimer = null;

  function uid() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFirestore() {
    try {
      if (window.firebase && window.firebase.apps && window.firebase.apps.length && typeof window.firebase.firestore === 'function') {
        return window.firebase.firestore();
      }
    } catch (e) {}
    return null;
  }

  function getCurrentUser() {
    if (window.FirebaseAuthManager && typeof window.FirebaseAuthManager.getCurrentUser === 'function') {
      return window.FirebaseAuthManager.getCurrentUser();
    }
    return null;
  }

  function isAdmin() {
    return Boolean(window.FirebaseAuthManager && typeof window.FirebaseAuthManager.isAdmin === 'function' && window.FirebaseAuthManager.isAdmin());
  }

  function getUsersDirectory() {
    if (window.FirebaseAuthManager && typeof window.FirebaseAuthManager.getUsersDirectory === 'function') {
      return window.FirebaseAuthManager.getUsersDirectory() || [];
    }
    return [];
  }

  function showToast(msg, type) {
    if (window.ArabicUtils && typeof window.ArabicUtils.showToast === 'function') {
      window.ArabicUtils.showToast(msg, type || 'info');
    } else if (window.FirebaseAuthManager && typeof window.FirebaseAuthManager.showToast === 'function') {
      window.FirebaseAuthManager.showToast(msg, type || 'info');
    } else {
      console.log('[FollowUp]', msg);
    }
  }

  function resolveInitialTargetUser() {
    const cur = getCurrentUser();
    if (!cur) {
      state.targetUid = 'guest-local';
      state.targetUserName = 'زائر (حفظ محلي)';
      return;
    }
    if (!state.targetUid || !isAdmin()) {
      state.targetUid = cur.uid || cur.email || 'default-user';
      state.targetUserName = cur.displayName || cur.email || 'حسابي';
    } else {
      // Admin may have selected another user; verify display name
      const users = getUsersDirectory();
      const found = users.find(u => (u.uid || u.email) === state.targetUid);
      if (found) {
        state.targetUserName = found.displayName || found.email || state.targetUid;
      }
    }
  }

  function loadLocalData(targetUid) {
    try {
      const raw = localStorage.getItem(LOCAL_PREFIX + targetUid);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.notebooks)) {
          return parsed;
        }
      }
    } catch (e) {}
    return { notebooks: [] };
  }

  function saveLocalData(targetUid, data) {
    try {
      localStorage.setItem(LOCAL_PREFIX + targetUid, JSON.stringify(data));
    } catch (e) {
      console.warn('FollowUp localStorage save warning:', e);
    }
  }

  async function loadAccountData(targetUid) {
    state.data = loadLocalData(targetUid);
    if (state.data.notebooks.length > 0) {
      if (!state.data.notebooks.some(n => n.id === state.activeNotebookId)) {
        state.activeNotebookId = state.data.notebooks[0].id;
      }
    } else {
      state.activeNotebookId = null;
    }

    const db = getFirestore();
    if (db && targetUid && targetUid !== 'guest-local') {
      state.syncStatus = 'syncing';
      updateSyncBadge();
      try {
        const doc = await db.collection(FIRESTORE_COLLECTION).doc(targetUid).get();
        if (doc.exists) {
          const cloudData = doc.data();
          if (cloudData && Array.isArray(cloudData.notebooks)) {
            state.data = { notebooks: cloudData.notebooks };
            saveLocalData(targetUid, state.data);
            if (state.data.notebooks.length > 0) {
              if (!state.data.notebooks.some(n => n.id === state.activeNotebookId)) {
                state.activeNotebookId = state.data.notebooks[0].id;
              }
            } else {
              state.activeNotebookId = null;
            }
          }
        }
        state.syncStatus = 'saved';
      } catch (e) {
        console.warn('FollowUp cloud load fallback to local:', e);
        state.syncStatus = 'local';
      }
      renderUI();
    } else {
      state.syncStatus = 'local';
      renderUI();
    }
  }

  function persistData(immediate) {
    if (!state.targetUid) return;
    saveLocalData(state.targetUid, state.data);

    const db = getFirestore();
    if (!db || state.targetUid === 'guest-local') {
      state.syncStatus = 'local';
      updateSyncBadge();
      return;
    }

    state.syncStatus = 'syncing';
    updateSyncBadge();

    const doPush = async () => {
      try {
        await db.collection(FIRESTORE_COLLECTION).doc(state.targetUid).set({
          ownerUid: state.targetUid,
          ownerName: state.targetUserName,
          notebooks: state.data.notebooks,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        state.syncStatus = 'saved';
      } catch (e) {
        console.warn('FollowUp cloud save error:', e);
        state.syncStatus = 'error';
      }
      updateSyncBadge();
    };

    if (saveTimer) clearTimeout(saveTimer);
    if (immediate) {
      doPush();
    } else {
      saveTimer = setTimeout(doPush, 600);
    }
  }

  function updateSyncBadge() {
    const el = document.getElementById('fu-sync-badge');
    if (!el) return;
    if (state.syncStatus === 'syncing') {
      el.innerHTML = '⏳ جاري الحفظ السحابي...';
      el.style.background = '#fef3c7';
      el.style.color = '#92400e';
    } else if (state.syncStatus === 'saved') {
      el.innerHTML = '☁️ محفوظ سحابياً';
      el.style.background = '#dcfce7';
      el.style.color = '#166534';
    } else if (state.syncStatus === 'error') {
      el.innerHTML = '⚠️ محفوظ محلياً (تعذر السحابة)';
      el.style.background = '#fee2e2';
      el.style.color = '#991b1b';
    } else {
      el.innerHTML = '💾 محفوظ محلياً';
      el.style.background = '#e0f2fe';
      el.style.color = '#075985';
    }
  }

  function getActiveNotebook() {
    if (!state.activeNotebookId) return null;
    return state.data.notebooks.find(n => n.id === state.activeNotebookId) || null;
  }

  function ensureWeekRecord(nb, weekNum, studentId) {
    if (!nb.records) nb.records = {};
    const wk = String(weekNum);
    if (!nb.records[wk]) nb.records[wk] = {};
    if (!nb.records[wk][studentId]) nb.records[wk][studentId] = {};
    return nb.records[wk][studentId];
  }

  function calcStudentWeekTotal(nb, weekNum, studentId) {
    const rec = (nb.records && nb.records[String(weekNum)] && nb.records[String(weekNum)][studentId]) || {};
    let total = 0;
    let maxTotal = 0;
    (nb.components || []).forEach(c => {
      if (c.type === 'score') {
        maxTotal += Number(c.max || 0);
        const v = parseFloat(rec[c.id]);
        if (!isNaN(v)) total += v;
      }
    });
    return { total, maxTotal };
  }

  function calcStudentSemesterSummary(nb, studentId) {
    let grandTotal = 0;
    let weeksRecorded = 0;
    let absences = 0;
    let lates = 0;
    const compTotals = {};
    (nb.components || []).forEach(c => { compTotals[c.id] = 0; });

    for (let w = 1; w <= 18; w++) {
      const rec = nb.records && nb.records[String(w)] && nb.records[String(w)][studentId];
      if (!rec) continue;
      let hasAny = false;
      (nb.components || []).forEach(c => {
        const val = rec[c.id];
        if (val !== undefined && val !== '') {
          hasAny = true;
          if (c.type === 'score') {
            const num = parseFloat(val);
            if (!isNaN(num)) {
              compTotals[c.id] += num;
              grandTotal += num;
            }
          } else if (c.type === 'status') {
            if (val === 'غ') absences++;
            if (val === 'ت') lates++;
          }
        }
      });
      if (hasAny) weeksRecorded++;
    }
    return { grandTotal, weeksRecorded, absences, lates, compTotals };
  }

  function parseBulkNames(rawText) {
    if (!rawText) return [];
    const lines = rawText.split(/\r?\n/);
    const names = [];
    for (let line of lines) {
      let clean = line.trim();
      if (!clean) continue;
      // Handle tab-separated (copied from Excel with index column)
      if (clean.includes('\t')) {
        const parts = clean.split('\t').map(p => p.trim()).filter(Boolean);
        // Pick the longest Arabic/text part (skip pure numbers)
        const textPart = parts.find(p => !/^[\d٠-٩\.\-\)]+$/.test(p)) || parts[0];
        clean = textPart || '';
      }
      // Strip leading numbering like "1- ", "1. ", "١) ", etc.
      clean = clean.replace(/^[\d٠-٩]+\s*[\-\.\)\/\\:]\s*/, '').trim();
      if (clean.length >= 2) {
        names.push(clean);
      }
    }
    return names;
  }

  function injectStyles() {
    if (document.getElementById('fu-styles')) return;
    const style = document.createElement('style');
    style.id = 'fu-styles';
    style.textContent = `
      .fu-wrapper { padding: 16px 20px 40px; max-width: 1400px; margin: 0 auto; direction: rtl; }
      .fu-top-card { background: var(--card-bg, #fff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 16px; padding: 18px 20px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(15,23,42,0.04); }
      .fu-header-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
      .fu-title { font-size: 1.35rem; font-weight: 900; color: var(--text-primary, #0f172a); display: flex; align-items: center; gap: 10px; }
      .fu-sync-badge { font-size: 0.78rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
      .fu-admin-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; background: linear-gradient(135deg, rgba(245,158,11,0.12), rgba(234,179,8,0.06)); border: 1px solid rgba(245,158,11,0.35); border-radius: 12px; padding: 10px 14px; margin-bottom: 14px; }
      .fu-admin-bar label { font-weight: 800; font-size: 0.88rem; color: #92400e; display: flex; align-items: center; gap: 6px; }
      [data-theme="dark"] .fu-admin-bar label { color: #fcd34d; }
      .fu-select, .fu-input { background: var(--input-bg, #f8fafc); color: var(--text-primary, #0f172a); border: 1px solid var(--border-color, #cbd5e1); border-radius: 10px; padding: 8px 12px; font-family: inherit; font-size: 0.9rem; font-weight: 600; }
      .fu-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px; border: 1px solid var(--border-color, #cbd5e1); background: var(--card-bg, #fff); color: var(--text-primary, #0f172a); font-family: inherit; font-size: 0.86rem; font-weight: 700; cursor: pointer; transition: all 0.15s; }
      .fu-btn:hover { transform: translateY(-1px); box-shadow: 0 3px 8px rgba(0,0,0,0.08); }
      .fu-btn.primary { background: #2563eb; color: #fff; border-color: #2563eb; }
      .fu-btn.primary:hover { background: #1d4ed8; }
      .fu-btn.success { background: #059669; color: #fff; border-color: #059669; }
      .fu-btn.danger { background: #dc2626; color: #fff; border-color: #dc2626; }
      .fu-btn.amber { background: #d97706; color: #fff; border-color: #d97706; }
      .fu-btn.sm { padding: 5px 10px; font-size: 0.8rem; }
      .fu-notebooks-strip { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .fu-nb-pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 12px; border: 1.5px solid var(--border-color, #cbd5e1); background: var(--input-bg, #f8fafc); color: var(--text-primary, #1e293b); font-weight: 700; font-size: 0.88rem; cursor: pointer; transition: all 0.15s; }
      .fu-nb-pill.active { background: #1e40af; color: #fff; border-color: #1e40af; box-shadow: 0 4px 12px rgba(30,64,175,0.25); }
      .fu-nb-pill .fu-nb-meta { font-size: 0.74rem; opacity: 0.85; font-weight: 600; }
      .fu-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
      .fu-weeks-bar { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; margin-bottom: 14px; }
      .fu-week-btn { min-width: 44px; padding: 6px 9px; border-radius: 8px; border: 1px solid var(--border-color, #cbd5e1); background: var(--card-bg, #fff); color: var(--text-primary, #334155); font-family: inherit; font-size: 0.8rem; font-weight: 700; cursor: pointer; }
      .fu-week-btn.active { background: #0f766e; color: #fff; border-color: #0f766e; }
      .fu-week-btn.has-data { border-color: #10b981; }
      .fu-table-wrap { overflow-x: auto; background: var(--card-bg, #fff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; }
      .fu-table { width: 100%; border-collapse: collapse; min-width: 720px; }
      .fu-table th { background: var(--input-bg, #f1f5f9); color: var(--text-primary, #0f172a); font-weight: 800; font-size: 0.84rem; padding: 11px 10px; border-bottom: 2px solid var(--border-color, #cbd5e1); text-align: center; white-space: nowrap; }
      .fu-table th.name-col { text-align: right; min-width: 210px; }
      .fu-table td { padding: 8px 8px; border-bottom: 1px solid var(--border-color, #e2e8f0); text-align: center; vertical-align: middle; }
      .fu-table td.name-cell { text-align: right; font-weight: 700; color: var(--text-primary, #0f172a); }
      .fu-table tr:hover td { background: rgba(37,99,235,0.03); }
      .fu-score-input { width: 62px; text-align: center; padding: 6px 4px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; background: var(--input-bg, #f8fafc); color: var(--text-primary, #0f172a); font-family: inherit; font-weight: 800; font-size: 0.9rem; }
      .fu-score-input:focus { outline: 2px solid #2563eb; border-color: #2563eb; }
      .fu-text-input { width: 150px; padding: 6px 8px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; background: var(--input-bg, #f8fafc); color: var(--text-primary, #0f172a); font-family: inherit; font-size: 0.84rem; }
      .fu-status-btn { min-width: 54px; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--border-color, #cbd5e1); background: var(--input-bg, #f8fafc); font-family: inherit; font-weight: 800; font-size: 0.85rem; cursor: pointer; }
      .fu-status-btn[data-val="✓"] { background: #dcfce7; color: #166534; border-color: #86efac; }
      .fu-status-btn[data-val="غ"] { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
      .fu-status-btn[data-val="ت"] { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
      .fu-status-btn[data-val="!"] { background: #ede9fe; color: #5b21b6; border-color: #c4b5fd; }
      .fu-total-badge { display: inline-block; padding: 4px 10px; border-radius: 8px; font-weight: 900; font-size: 0.86rem; background: #eff6ff; color: #1d4ed8; }
      .fu-empty-box { text-align: center; padding: 42px 20px; color: var(--text-secondary, #64748b); }
      .fu-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.58); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }
      .fu-modal { background: var(--card-bg, #fff); color: var(--text-primary, #0f172a); border-radius: 16px; width: 100%; max-width: 620px; max-height: 90vh; overflow-y: auto; padding: 22px; box-shadow: 0 20px 50px rgba(0,0,0,0.3); direction: rtl; }
      .fu-modal h3 { margin: 0 0 14px; font-size: 1.15rem; font-weight: 900; display: flex; align-items: center; justify-content: space-between; }
      .fu-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 14px; }
      .fu-field label { display: block; font-size: 0.82rem; font-weight: 800; margin-bottom: 5px; color: var(--text-secondary, #475569); }
      .fu-field input, .fu-field select, .fu-field textarea { width: 100%; box-sizing: border-box; }
      .fu-comp-row { display: grid; grid-template-columns: 1.5fr 1fr 80px auto; gap: 8px; align-items: center; margin-bottom: 8px; padding: 8px; background: var(--input-bg, #f8fafc); border-radius: 10px; border: 1px solid var(--border-color, #e2e8f0); }
    `;
    document.head.appendChild(style);
  }

  function renderUI() {
    if (!state.container) return;
    injectStyles();

    const admin = isAdmin();
    const users = admin ? getUsersDirectory() : [];
    const nb = getActiveNotebook();

    let adminBarHtml = '';
    if (admin) {
      const optionsHtml = users.map(u => {
        const id = u.uid || u.email;
        const label = `${u.displayName || u.email} (${u.role === 'admin' ? 'المدير العام' : (u.role === 'approved' ? 'معلم معتمد' : 'بانتظار الاعتماد')})`;
        return `<option value="${esc(id)}" ${id === state.targetUid ? 'selected' : ''}>${esc(label)}</option>`;
      }).join('');

      adminBarHtml = `
        <div class="fu-admin-bar">
          <label>👑 إدارة دفاتر الحسابات (المدير العام):</label>
          <select class="fu-select" id="fu-account-select" onchange="window.FollowUpManager.switchAccount(this.value)" style="min-width:260px;">
            ${optionsHtml || `<option value="${esc(state.targetUid)}">${esc(state.targetUserName)}</option>`}
          </select>
          <span style="font-size:0.8rem; color:var(--text-secondary,#64748b);">
            الدفاتر التي تنشئها هنا تُحفظ مباشرة داخل حساب <strong>${esc(state.targetUserName)}</strong> وتظهر له عند دخوله.
          </span>
        </div>
      `;
    }

    const notebooksStripHtml = state.data.notebooks.length
      ? state.data.notebooks.map(item => `
          <button type="button" class="fu-nb-pill ${item.id === state.activeNotebookId ? 'active' : ''}" onclick="window.FollowUpManager.selectNotebook('${esc(item.id)}')">
            <span>📘 ${esc(item.grade)} — فصل (${esc(item.section)})</span>
            <span class="fu-nb-meta">${esc(item.semester)} | ${(item.students || []).length} طالب</span>
          </button>
        `).join('')
      : `<span style="font-size:0.88rem; color:var(--text-secondary,#64748b);">لا توجد دفاتر متابعة لهذا الحساب بعد. اضغط «+ إنشاء دفتر متابعة جديد» للبدء.</span>`;

    let bodyHtml = '';
    if (!nb) {
      bodyHtml = `
        <div class="fu-top-card fu-empty-box">
          <div style="font-size:3rem; margin-bottom:10px;">📋</div>
          <h3 style="margin:0 0 8px; font-weight:900; color:var(--text-primary,#0f172a);">ابدأ بإنشاء أول دفتر متابعة للطلاب</h3>
          <p style="max-width:520px; margin:0 auto 18px; line-height:1.7;">
            حدد الفصل الدراسي والصف والفصل، ثم الصق أسماء الطلاب دفعة واحدة أو اكتبها يدوياً، وحرّر مكونات التقييم كما تشاء.
          </p>
          <button type="button" class="fu-btn primary" onclick="window.FollowUpManager.openNotebookModal()">➕ إنشاء دفتر متابعة جديد</button>
        </div>
      `;
    } else {
      // Weeks bar (1..18)
      const weeksHtml = Array.from({ length: 18 }, (_, i) => i + 1).map(w => {
        const hasData = nb.records && nb.records[String(w)] && Object.keys(nb.records[String(w)]).length > 0;
        return `<button type="button" class="fu-week-btn ${state.viewMode === 'week' && state.activeWeek === w ? 'active' : ''} ${hasData ? 'has-data' : ''}" onclick="window.FollowUpManager.selectWeek(${w})">أ${w}</button>`;
      }).join('');

      const filteredStudents = (nb.students || []).filter(s => {
        if (!state.searchQuery) return true;
        return (s.name || '').toLowerCase().includes(state.searchQuery.toLowerCase());
      });

      let tableHtml = '';
      if (state.viewMode === 'week') {
        const compHeaders = (nb.components || []).map(c => `
          <th>
            <div>${esc(c.name)}</div>
            ${c.type === 'score' ? `<div style="font-size:0.72rem; color:#2563eb;">(من ${c.max})</div>` : ''}
          </th>
        `).join('');

        const rowsHtml = filteredStudents.length
          ? filteredStudents.map((st, idx) => {
              const rec = (nb.records && nb.records[String(state.activeWeek)] && nb.records[String(state.activeWeek)][st.id]) || {};
              const { total, maxTotal } = calcStudentWeekTotal(nb, state.activeWeek, st.id);

              const cells = (nb.components || []).map(c => {
                const val = rec[c.id] !== undefined ? rec[c.id] : '';
                if (c.type === 'score') {
                  return `<td><input type="number" step="0.5" min="0" max="${c.max || 100}" class="fu-score-input" value="${esc(val)}" onchange="window.FollowUpManager.updateCell('${esc(st.id)}','${esc(c.id)}',this.value)" /></td>`;
                } else if (c.type === 'status') {
                  return `<td><button type="button" class="fu-status-btn" data-val="${esc(val)}" title="اضغط للتبديل (حاضر / غائب / متأخر / ملاحظة)" onclick="window.FollowUpManager.cycleStatus('${esc(st.id)}','${esc(c.id)}')">${esc(val || '—')}</button></td>`;
                } else {
                  return `<td><input type="text" class="fu-text-input" placeholder="ملاحظة..." value="${esc(val)}" onchange="window.FollowUpManager.updateCell('${esc(st.id)}','${esc(c.id)}',this.value)" /></td>`;
                }
              }).join('');

              return `
                <tr>
                  <td style="font-weight:800; color:var(--text-secondary,#64748b); width:42px;">${idx + 1}</td>
                  <td class="name-cell">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                      <span contenteditable="true" onblur="window.FollowUpManager.renameStudent('${esc(st.id)}', this.innerText)" title="اضغط لتعديل الاسم" style="outline:none; flex:1;">${esc(st.name)}</span>
                      <button type="button" class="fu-btn sm" style="padding:2px 6px; border:none; background:transparent; color:#ef4444;" title="حذف الطالب" onclick="window.FollowUpManager.deleteStudent('${esc(st.id)}')">✕</button>
                    </div>
                  </td>
                  ${cells}
                  <td><span class="fu-total-badge">${total}${maxTotal ? ' / ' + maxTotal : ''}</span></td>
                </tr>
              `;
            }).join('')
          : `<tr><td colspan="${(nb.components || []).length + 3}" class="fu-empty-box">لا يوجد طلاب في هذا الدفتر بعد. اضغط «📋 لصق أسماء الطلاب» أو أضف طالباً يدوياً من الأعلى.</td></tr>`;

        tableHtml = `
          <div class="fu-table-wrap">
            <table class="fu-table">
              <thead>
                <tr>
                  <th>م</th>
                  <th class="name-col">اسم الطالب</th>
                  ${compHeaders}
                  <th>المجموع</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        `;
      } else {
        // Semester Summary Mode
        const scoreComps = (nb.components || []).filter(c => c.type === 'score');
        const compHeaders = scoreComps.map(c => `<th>مجموع ${esc(c.name)}</th>`).join('');

        const rowsHtml = filteredStudents.length
          ? filteredStudents.map((st, idx) => {
              const sum = calcStudentSemesterSummary(nb, st.id);
              const compCells = scoreComps.map(c => `<td style="font-weight:700;">${sum.compTotals[c.id] || 0}</td>`).join('');
              return `
                <tr>
                  <td style="font-weight:800; color:var(--text-secondary,#64748b);">${idx + 1}</td>
                  <td class="name-cell">${esc(st.name)}</td>
                  <td>${sum.weeksRecorded}</td>
                  <td style="color:#dc2626; font-weight:800;">${sum.absences}</td>
                  <td style="color:#d97706; font-weight:800;">${sum.lates}</td>
                  ${compCells}
                  <td><span class="fu-total-badge">${sum.grandTotal}</span></td>
                </tr>
              `;
            }).join('')
          : `<tr><td colspan="${scoreComps.length + 6}" class="fu-empty-box">لا يوجد طلاب لعرض الملخص.</td></tr>`;

        tableHtml = `
          <div class="fu-table-wrap">
            <table class="fu-table">
              <thead>
                <tr>
                  <th>م</th>
                  <th class="name-col">اسم الطالب</th>
                  <th>أسابيع مرصودة</th>
                  <th>الغياب</th>
                  <th>التأخر</th>
                  ${compHeaders}
                  <th>المجموع الكلي</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        `;
      }

      bodyHtml = `
        <div class="fu-top-card">
          <div class="fu-toolbar">
            <div>
              <div style="font-size:1.1rem; font-weight:900; color:var(--text-primary,#0f172a);">
                📘 ${esc(nb.grade)} — فصل (${esc(nb.section)})
                <span style="font-size:0.85rem; font-weight:700; color:#2563eb; margin-right:8px;">${esc(nb.semester)}</span>
                ${nb.subject ? `<span style="font-size:0.82rem; color:var(--text-secondary,#64748b);">• ${esc(nb.subject)}</span>` : ''}
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="fu-btn success" onclick="window.FollowUpManager.openBulkPasteModal()">📋 لصق أسماء الطلاب</button>
              <button type="button" class="fu-btn amber" onclick="window.FollowUpManager.openComponentsModal()">⚙️ تحرير المكونات</button>
              <button type="button" class="fu-btn" onclick="window.FollowUpManager.openNotebookModal('${esc(nb.id)}')">✏️ بيانات الدفتر</button>
              <button type="button" class="fu-btn" onclick="window.FollowUpManager.printCurrent()">🖨️ طباعة</button>
              <button type="button" class="fu-btn" onclick="window.FollowUpManager.exportCSV()">📥 Excel/CSV</button>
              <button type="button" class="fu-btn danger sm" onclick="window.FollowUpManager.deleteNotebook('${esc(nb.id)}')" title="حذف هذا الدفتر">🗑️ حذف الدفتر</button>
            </div>
          </div>

          <div class="fu-weeks-bar">
            <span style="font-weight:800; font-size:0.85rem; margin-left:6px;">📅 الأسبوع:</span>
            ${weeksHtml}
            <button type="button" class="fu-week-btn ${state.viewMode === 'summary' ? 'active' : ''}" style="margin-right:6px; padding:6px 12px;" onclick="window.FollowUpManager.setViewMode('summary')">📊 ملخص الفصل</button>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <div style="display:flex; gap:8px; flex:1; max-width:420px;">
              <input type="text" id="fu-quick-add-student" class="fu-input" style="flex:1;" placeholder="اكتب اسم طالب جديد واضغط Enter..." onkeydown="if(event.key==='Enter'){window.FollowUpManager.quickAddStudent();}" />
              <button type="button" class="fu-btn primary sm" onclick="window.FollowUpManager.quickAddStudent()">➕ إضافة</button>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              ${state.viewMode === 'week' ? `<button type="button" class="fu-btn sm" onclick="window.FollowUpManager.markAllPresent()">✓ تحضير الكل للأسبوع ${state.activeWeek}</button>` : ''}
              <input type="search" class="fu-input" style="width:200px;" placeholder="🔍 بحث عن طالب..." value="${esc(state.searchQuery)}" oninput="window.FollowUpManager.setSearch(this.value)" />
            </div>
          </div>

          ${tableHtml}
        </div>
      `;
    }

    state.container.innerHTML = `
      <div class="fu-wrapper">
        <div class="fu-top-card">
          <div class="fu-header-row">
            <div class="fu-title">
              <span>📋 دفتر متابعة الطلاب</span>
              <span id="fu-sync-badge" class="fu-sync-badge"></span>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="fu-btn primary" onclick="window.FollowUpManager.openNotebookModal()">➕ إنشاء دفتر متابعة جديد</button>
              <button type="button" class="fu-btn" onclick="window.Platform && window.Platform.switchView('cockpit')">↩️ العودة للدرس</button>
            </div>
          </div>

          ${adminBarHtml}

          <div class="fu-notebooks-strip">
            ${notebooksStripHtml}
          </div>
        </div>

        ${bodyHtml}
      </div>
    `;

    updateSyncBadge();
  }

  function closeModal() {
    const existing = document.getElementById('fu-modal-backdrop');
    if (existing) existing.remove();
  }

  function openModal(html) {
    closeModal();
    const div = document.createElement('div');
    div.id = 'fu-modal-backdrop';
    div.className = 'fu-modal-backdrop';
    div.onclick = (e) => { if (e.target === div) closeModal(); };
    div.innerHTML = `<div class="fu-modal">${html}</div>`;
    document.body.appendChild(div);
  }

  const FollowUpManager = {
    render(container) {
      state.container = container;
      resolveInitialTargetUser();
      renderUI();
      loadAccountData(state.targetUid);
    },

    switchAccount(newUid) {
      if (!isAdmin()) return;
      state.targetUid = newUid;
      const users = getUsersDirectory();
      const found = users.find(u => (u.uid || u.email) === newUid);
      state.targetUserName = found ? (found.displayName || found.email) : newUid;
      state.activeNotebookId = null;
      state.activeWeek = 1;
      state.viewMode = 'week';
      loadAccountData(newUid);
    },

    selectNotebook(nbId) {
      state.activeNotebookId = nbId;
      state.viewMode = 'week';
      renderUI();
    },

    selectWeek(weekNum) {
      state.activeWeek = weekNum;
      state.viewMode = 'week';
      renderUI();
    },

    setViewMode(mode) {
      state.viewMode = mode;
      renderUI();
    },

    setSearch(q) {
      state.searchQuery = q || '';
      renderUI();
    },

    openNotebookModal(editId) {
      const existing = editId ? state.data.notebooks.find(n => n.id === editId) : null;
      const semOpts = DEFAULT_SEMESTERS.map(s => `<option value="${esc(s)}" ${(existing ? existing.semester : DEFAULT_SEMESTERS[0]) === s ? 'selected' : ''}>${esc(s)}</option>`).join('');
      const gradeOpts = DEFAULT_GRADES.map(g => `<option value="${esc(g)}" ${(existing ? existing.grade : 'سادس ابتدائي') === g ? 'selected' : ''}>${esc(g)}</option>`).join('');

      openModal(`
        <h3>
          <span>${existing ? '✏️ تعديل بيانات الدفتر' : '➕ إنشاء دفتر متابعة جديد'}</span>
          <button type="button" class="fu-btn sm" onclick="window.FollowUpManager.closeModal()">✕</button>
        </h3>
        <div class="fu-form-grid">
          <div class="fu-field">
            <label>الفصل الدراسي</label>
            <select id="fu-nb-semester" class="fu-select">${semOpts}</select>
          </div>
          <div class="fu-field">
            <label>الصف الدراسي</label>
            <select id="fu-nb-grade" class="fu-select">${gradeOpts}</select>
          </div>
          <div class="fu-field">
            <label>الفصل / الشعبة (مثال: 1 أو أ)</label>
            <input id="fu-nb-section" class="fu-input" value="${esc(existing ? existing.section : '1')}" placeholder="1" />
          </div>
          <div class="fu-field">
            <label>المادة (اختياري)</label>
            <input id="fu-nb-subject" class="fu-input" value="${esc(existing ? (existing.subject || '') : 'الرياضيات')}" placeholder="الرياضيات" />
          </div>
        </div>
        ${!existing ? `
          <div class="fu-field" style="margin-bottom:14px;">
            <label>أسماء الطلاب (اختياري — يمكنك اللصق الآن، اسم في كل سطر)</label>
            <textarea id="fu-nb-initial-students" class="fu-input" rows="5" placeholder="أحمد محمد العتيبي&#10;خالد سعد القحطاني&#10;فهد عبدالله الدوسري"></textarea>
          </div>
        ` : ''}
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="fu-btn" onclick="window.FollowUpManager.closeModal()">إلغاء</button>
          <button type="button" class="fu-btn primary" onclick="window.FollowUpManager.saveNotebook('${esc(editId || '')}')">💾 حفظ الدفتر</button>
        </div>
      `);
    },

    saveNotebook(editId) {
      const semester = document.getElementById('fu-nb-semester').value.trim();
      const grade = document.getElementById('fu-nb-grade').value.trim();
      const section = document.getElementById('fu-nb-section').value.trim() || '1';
      const subject = document.getElementById('fu-nb-subject').value.trim();

      if (editId) {
        const nb = state.data.notebooks.find(n => n.id === editId);
        if (nb) {
          nb.semester = semester;
          nb.grade = grade;
          nb.section = section;
          nb.subject = subject;
          nb.updatedAt = new Date().toISOString();
        }
      } else {
        const rawNames = (document.getElementById('fu-nb-initial-students') || {}).value || '';
        const names = parseBulkNames(rawNames);
        const newNb = {
          id: uid(),
          semester,
          grade,
          section,
          subject,
          components: JSON.parse(JSON.stringify(DEFAULT_COMPONENTS)),
          students: names.map(name => ({ id: uid(), name })),
          records: {},
          updatedAt: new Date().toISOString()
        };
        state.data.notebooks.push(newNb);
        state.activeNotebookId = newNb.id;
        state.activeWeek = 1;
        state.viewMode = 'week';
      }

      closeModal();
      persistData(true);
      renderUI();
      showToast(editId ? 'تم تحديث بيانات الدفتر بنجاح' : 'تم إنشاء دفتر المتابعة بنجاح', 'success');
    },

    deleteNotebook(nbId) {
      if (!confirm('هل أنت متأكد من حذف هذا الدفتر بجميع طلابه ودرجاته؟')) return;
      state.data.notebooks = state.data.notebooks.filter(n => n.id !== nbId);
      state.activeNotebookId = state.data.notebooks.length ? state.data.notebooks[0].id : null;
      persistData(true);
      renderUI();
      showToast('تم حذف الدفتر', 'info');
    },

    openBulkPasteModal() {
      const nb = getActiveNotebook();
      if (!nb) return;
      openModal(`
        <h3>
          <span>📋 لصق أسماء الطلاب دفعة واحدة</span>
          <button type="button" class="fu-btn sm" onclick="window.FollowUpManager.closeModal()">✕</button>
        </h3>
        <p style="font-size:0.85rem; color:var(--text-secondary,#64748b); margin-top:0;">
          انسخ عمود الأسماء من نظام نور أو Excel أو Word والصقه هنا (اسم في كل سطر). سيتم تنظيف الأرقام والمسافات تلقائياً.
        </p>
        <div class="fu-field" style="margin-bottom:12px;">
          <textarea id="fu-bulk-textarea" class="fu-input" rows="9" placeholder="1- أحمد محمد&#10;2- سعد عبدالله&#10;3- عمر خالد"></textarea>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <label style="font-size:0.84rem; font-weight:700; display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input type="checkbox" id="fu-bulk-replace" />
            استبدال القائمة الحالية بالكامل
          </label>
          <div style="display:flex; gap:8px;">
            <button type="button" class="fu-btn" onclick="window.FollowUpManager.closeModal()">إلغاء</button>
            <button type="button" class="fu-btn success" onclick="window.FollowUpManager.applyBulkPaste()">✅ اعتماد الأسماء</button>
          </div>
        </div>
      `);
    },

    applyBulkPaste() {
      const nb = getActiveNotebook();
      if (!nb) return;
      const raw = (document.getElementById('fu-bulk-textarea') || {}).value || '';
      const replace = Boolean((document.getElementById('fu-bulk-replace') || {}).checked);
      const names = parseBulkNames(raw);
      if (!names.length) {
        showToast('لم يتم العثور على أسماء صالحة للصق', 'warning');
        return;
      }
      const newStudents = names.map(name => ({ id: uid(), name }));
      if (replace) {
        nb.students = newStudents;
      } else {
        nb.students = (nb.students || []).concat(newStudents);
      }
      closeModal();
      persistData(true);
      renderUI();
      showToast(`تمت إضافة ${names.length} طالب بنجاح`, 'success');
    },

    quickAddStudent() {
      const nb = getActiveNotebook();
      const input = document.getElementById('fu-quick-add-student');
      if (!nb || !input) return;
      const name = input.value.trim();
      if (!name) return;
      nb.students = nb.students || [];
      nb.students.push({ id: uid(), name });
      input.value = '';
      persistData(false);
      renderUI();
      setTimeout(() => {
        const el = document.getElementById('fu-quick-add-student');
        if (el) el.focus();
      }, 30);
    },

    renameStudent(studentId, newName) {
      const nb = getActiveNotebook();
      if (!nb) return;
      const st = (nb.students || []).find(s => s.id === studentId);
      const clean = (newName || '').trim();
      if (st && clean && st.name !== clean) {
        st.name = clean;
        persistData(false);
      }
    },

    deleteStudent(studentId) {
      const nb = getActiveNotebook();
      if (!nb) return;
      if (!confirm('حذف هذا الطالب من الدفتر؟')) return;
      nb.students = (nb.students || []).filter(s => s.id !== studentId);
      persistData(true);
      renderUI();
    },

    updateCell(studentId, compId, value) {
      const nb = getActiveNotebook();
      if (!nb) return;
      const rec = ensureWeekRecord(nb, state.activeWeek, studentId);
      rec[compId] = value;
      persistData(false);
      // Update total cell without full re-render to keep focus smooth
      renderUI();
    },

    cycleStatus(studentId, compId) {
      const nb = getActiveNotebook();
      if (!nb) return;
      const rec = ensureWeekRecord(nb, state.activeWeek, studentId);
      const cur = rec[compId] || '';
      const nextIdx = (STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length;
      rec[compId] = STATUS_CYCLE[nextIdx];
      persistData(false);
      renderUI();
    },

    markAllPresent() {
      const nb = getActiveNotebook();
      if (!nb) return;
      const statusComp = (nb.components || []).find(c => c.type === 'status');
      if (!statusComp) {
        showToast('لا يوجد مكون من نوع (رموز حضور) في هذا الدفتر', 'info');
        return;
      }
      (nb.students || []).forEach(st => {
        const rec = ensureWeekRecord(nb, state.activeWeek, st.id);
        if (!rec[statusComp.id]) rec[statusComp.id] = '✓';
      });
      persistData(true);
      renderUI();
      showToast(`تم تحضير جميع الطلاب للأسبوع ${state.activeWeek}`, 'success');
    },

    openComponentsModal() {
      const nb = getActiveNotebook();
      if (!nb) return;
      const rows = (nb.components || []).map((c, idx) => `
        <div class="fu-comp-row" data-comp-id="${esc(c.id)}">
          <input type="text" class="fu-input fu-c-name" value="${esc(c.name)}" placeholder="اسم المكون" />
          <select class="fu-select fu-c-type">
            <option value="score" ${c.type === 'score' ? 'selected' : ''}>درجة رقمية</option>
            <option value="status" ${c.type === 'status' ? 'selected' : ''}>رموز (✓ غ ت !)</option>
            <option value="text" ${c.type === 'text' ? 'selected' : ''}>نص / ملاحظة</option>
          </select>
          <input type="number" class="fu-input fu-c-max" value="${c.max || 0}" min="0" max="100" title="الدرجة العظمى" />
          <button type="button" class="fu-btn danger sm" onclick="this.parentElement.remove()">✕</button>
        </div>
      `).join('');

      openModal(`
        <h3>
          <span>⚙️ تحرير مكونات الدفتر</span>
          <button type="button" class="fu-btn sm" onclick="window.FollowUpManager.closeModal()">✕</button>
        </h3>
        <p style="font-size:0.83rem; color:var(--text-secondary,#64748b); margin-top:0;">
          يمكنك تعديل أسماء الأعمدة أو تغيير نوعها والدرجة العظمى أو إضافة مكونات جديدة وحذف غير المطلوب.
        </p>
        <div id="fu-comps-list">${rows}</div>
        <div style="margin:12px 0;">
          <button type="button" class="fu-btn sm" onclick="window.FollowUpManager.addComponentRow()">➕ إضافة مكون جديد</button>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="fu-btn" onclick="window.FollowUpManager.closeModal()">إلغاء</button>
          <button type="button" class="fu-btn primary" onclick="window.FollowUpManager.saveComponents()">💾 حفظ المكونات</button>
        </div>
      `);
    },

    addComponentRow() {
      const list = document.getElementById('fu-comps-list');
      if (!list) return;
      const div = document.createElement('div');
      div.className = 'fu-comp-row';
      div.dataset.compId = uid();
      div.innerHTML = `
        <input type="text" class="fu-input fu-c-name" value="مكون جديد" placeholder="اسم المكون" />
        <select class="fu-select fu-c-type">
          <option value="score" selected>درجة رقمية</option>
          <option value="status">رموز (✓ غ ت !)</option>
          <option value="text">نص / ملاحظة</option>
        </select>
        <input type="number" class="fu-input fu-c-max" value="5" min="0" max="100" title="الدرجة العظمى" />
        <button type="button" class="fu-btn danger sm" onclick="this.parentElement.remove()">✕</button>
      `;
      list.appendChild(div);
    },

    saveComponents() {
      const nb = getActiveNotebook();
      const list = document.getElementById('fu-comps-list');
      if (!nb || !list) return;
      const newComps = [];
      list.querySelectorAll('.fu-comp-row').forEach(row => {
        const name = row.querySelector('.fu-c-name').value.trim();
        const type = row.querySelector('.fu-c-type').value;
        const max = parseFloat(row.querySelector('.fu-c-max').value) || 0;
        if (name) {
          newComps.push({ id: row.dataset.compId || uid(), name, type, max });
        }
      });
      if (!newComps.length) {
        showToast('يجب الإبقاء على مكون واحد على الأقل', 'warning');
        return;
      }
      nb.components = newComps;
      closeModal();
      persistData(true);
      renderUI();
      showToast('تم حفظ مكونات الدفتر بنجاح', 'success');
    },

    printCurrent() {
      const nb = getActiveNotebook();
      if (!nb) return;
      const w = window.open('', '_blank');
      if (!w) return;
      const title = `كشف متابعة الطلاب — ${nb.grade} (فصل ${nb.section}) — ${nb.semester} — ${state.viewMode === 'week' ? 'الأسبوع ' + state.activeWeek : 'ملخص الفصل'}`;
      const compHeaders = (nb.components || []).map(c => `<th>${esc(c.name)}${c.type === 'score' ? ` (${c.max})` : ''}</th>`).join('');
      const rows = (nb.students || []).map((st, idx) => {
        const rec = (nb.records && nb.records[String(state.activeWeek)] && nb.records[String(state.activeWeek)][st.id]) || {};
        const { total, maxTotal } = calcStudentWeekTotal(nb, state.activeWeek, st.id);
        const cells = (nb.components || []).map(c => `<td>${esc(rec[c.id] || '')}</td>`).join('');
        return `<tr><td>${idx + 1}</td><td style="text-align:right;font-weight:700;">${esc(st.name)}</td>${cells}<td><strong>${total}${maxTotal ? '/' + maxTotal : ''}</strong></td></tr>`;
      }).join('');

      w.document.write(`
        <!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${esc(title)}</title>
        <style>
          body{font-family:'Tajawal',Arial,sans-serif;padding:20px;color:#0f172a;}
          h2{text-align:center;margin:0 0 6px;} .sub{text-align:center;color:#475569;margin-bottom:16px;font-size:14px;}
          table{width:100%;border-collapse:collapse;font-size:13px;}
          th,td{border:1px solid #334155;padding:6px 8px;text-align:center;}
          th{background:#f1f5f9;}
          @media print{button{display:none;}}
        </style></head><body>
        <h2>${esc(title)}</h2>
        <div class="sub">المعلم: ${esc(state.targetUserName)} ${nb.subject ? ' | المادة: ' + esc(nb.subject) : ''}</div>
        <table><thead><tr><th>م</th><th>اسم الطالب</th>${compHeaders}<th>المجموع</th></tr></thead><tbody>${rows}</tbody></table>
        <script>window.onload=function(){window.print();};</script>
        </body></html>
      `);
      w.document.close();
    },

    exportCSV() {
      const nb = getActiveNotebook();
      if (!nb) return;
      const headers = ['م', 'اسم الطالب'].concat((nb.components || []).map(c => c.name)).concat(['المجموع']);
      const lines = [headers.join(',')];
      (nb.students || []).forEach((st, idx) => {
        const rec = (nb.records && nb.records[String(state.activeWeek)] && nb.records[String(state.activeWeek)][st.id]) || {};
        const { total } = calcStudentWeekTotal(nb, state.activeWeek, st.id);
        const vals = [idx + 1, `"${(st.name || '').replace(/"/g, '""')}"`]
          .concat((nb.components || []).map(c => `"${String(rec[c.id] || '').replace(/"/g, '""')}"`))
          .concat([total]);
        lines.push(vals.join(','));
      });
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `دفتر_متابعة_${nb.grade}_فصل_${nb.section}_اسبوع_${state.activeWeek}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },

    closeModal
  };

  global.FollowUpManager = FollowUpManager;
})(typeof window !== 'undefined' ? window : globalThis);
