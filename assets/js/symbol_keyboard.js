/**
 * ==========================================================================
 * لوحة مفاتيح الرموز الرياضية (إنجليزي/عربي) والكيميائية والعلمية عند الطلب
 * منصة الرائد التعليمية الذكية | أ. محمد عبدالله جمعة
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const LAYOUTS = {
    math_en: {
      id: 'math_en',
      label: '📐 رياضيات (إنجليزي)',
      rows: [
        [
          { label: '0', ins: '0' }, { label: '1', ins: '1' }, { label: '2', ins: '2' }, { label: '3', ins: '3' },
          { label: '4', ins: '4' }, { label: '5', ins: '5' }, { label: '6', ins: '6' }, { label: '7', ins: '7' },
          { label: '8', ins: '8' }, { label: '9', ins: '9' }, { label: '.', ins: '.' },
          { label: '+', ins: '+' }, { label: '-', ins: '-' }, { label: '×', ins: '×' }, { label: '÷', ins: '÷' },
          { label: '=', ins: '=' }
        ],
        [
          { label: 'x', ins: 'x' }, { label: 'y', ins: 'y' }, { label: 'z', ins: 'z' },
          { label: 'a', ins: 'a' }, { label: 'b', ins: 'b' }, { label: 'c', ins: 'c' }, { label: 'n', ins: 'n' },
          { label: 'θ', ins: 'θ' }, { label: 'π', ins: 'π' }, { label: '∞', ins: '∞' },
          { label: '≠', ins: '≠' }, { label: '<', ins: '<' }, { label: '>', ins: '>' },
          { label: '≤', ins: '≤' }, { label: '≥', ins: '≥' }, { label: '±', ins: '±' }, { label: '≈', ins: '≈' }
        ],
        [
          { label: 'f(x)', ins: 'f(x) ' }, { label: '( )', ins: '(|)', cls: 'kb-wide' },
          { label: '|x|', ins: '|x|' }, { label: 'x²', ins: '^2' }, { label: 'x³', ins: '^3' },
          { label: 'أس ^', ins: '^{|}', cls: 'kb-wide' }, { label: 'كسر ÷', ins: '\\dfrac{|}{}', cls: 'kb-wide' },
          { label: '√ جذر', ins: '\\sqrt{|}', cls: 'kb-wide' }, { label: '$ $', ins: '$|$', cls: 'kb-wide' },
          { label: '°', ins: '^\\circ' }, { label: 'sin', ins: '\\sin(' }, { label: 'cos', ins: '\\cos(' },
          { label: 'tan', ins: '\\tan(' }, { label: 'log', ins: '\\log(' }, { label: '△', ins: '△' }, { label: '∠', ins: '∠' }
        ]
      ]
    },
    math_ar: {
      id: 'math_ar',
      label: '📏 رياضيات (عربي)',
      rows: [
        [
          { label: '٠', ins: '٠' }, { label: '١', ins: '١' }, { label: '٢', ins: '٢' }, { label: '٣', ins: '٣' },
          { label: '٤', ins: '٤' }, { label: '٥', ins: '٥' }, { label: '٦', ins: '٦' }, { label: '٧', ins: '٧' },
          { label: '٨', ins: '٨' }, { label: '٩', ins: '٩' }, { label: '٫', ins: '٫' },
          { label: '+', ins: '+' }, { label: '-', ins: '-' }, { label: '×', ins: '×' }, { label: '÷', ins: '÷' },
          { label: '=', ins: '=' }
        ],
        [
          { label: 'س', ins: 'س' }, { label: 'ص', ins: 'ص' }, { label: 'ع', ins: 'ع' },
          { label: 'م', ins: 'م' }, { label: 'ن', ins: 'ن' }, { label: 'أ', ins: 'أ' },
          { label: 'ب', ins: 'ب' }, { label: 'ج', ins: 'ج' }, { label: 'د(س)', ins: 'د(س) ' },
          { label: '≠', ins: '≠' }, { label: '<', ins: '<' }, { label: '>', ins: '>' },
          { label: '≤', ins: '≤' }, { label: '≥', ins: '≥' }, { label: '±', ins: '±' }, { label: '≈', ins: '≈' }
        ],
        [
          { label: 'كسر /', ins: '(|/)', cls: 'kb-wide' }, { label: 'جذر()', ins: 'جذر(|)', cls: 'kb-wide' },
          { label: '^٢', ins: '^٢' }, { label: '^٣', ins: '^٣' }, { label: 'أس ^', ins: '^(|)' },
          { label: '( )', ins: '(|)' }, { label: '٪', ins: '٪' }, { label: '°', ins: '°' },
          { label: 'π', ins: 'π' }, { label: 'سم²', ins: ' سم²' }, { label: 'سم³', ins: ' سم³' },
          { label: 'م²', ins: ' م²' }, { label: 'لتر', ins: ' لتر' }
        ]
      ]
    },
    chem_sci: {
      id: 'chem_sci',
      label: '🧪 كيمياء وفيزياء وعلوم',
      rows: [
        [
          { label: '→', ins: ' → ' }, { label: '←', ins: ' ← ' }, { label: '⇌', ins: ' ⇌ ' },
          { label: 'Δ', ins: 'Δ' }, { label: '↑', ins: '↑' }, { label: '↓', ins: '↓' },
          { label: '(s)', ins: '(s)' }, { label: '(l)', ins: '(l)' }, { label: '(g)', ins: '(g)' }, { label: '(aq)', ins: '(aq)' },
          { label: '⁺', ins: '⁺' }, { label: '⁻', ins: '⁻' }, { label: '²⁺', ins: '²⁺' }, { label: '²⁻', ins: '²⁻' },
          { label: '³⁺', ins: '³⁺' }, { label: '°C', ins: '°C' }
        ],
        [
          { label: '₀', ins: '₀' }, { label: '₁', ins: '₁' }, { label: '₂', ins: '₂' },
          { label: '₃', ins: '₃' }, { label: '₄', ins: '₄' }, { label: '₅', ins: '₅' },
          { label: '₆', ins: '₆' }, { label: '₇', ins: '₇' }, { label: '₈', ins: '₈' }, { label: '₉', ins: '₉' },
          { label: 'H₂O', ins: 'H₂O' }, { label: 'CO₂', ins: 'CO₂' }, { label: 'O₂', ins: 'O₂' },
          { label: 'H₂', ins: 'H₂' }, { label: 'N₂', ins: 'N₂' }, { label: 'Cl₂', ins: 'Cl₂' }
        ],
        [
          { label: 'NaCl', ins: 'NaCl' }, { label: 'HCl', ins: 'HCl' }, { label: 'H₂SO₄', ins: 'H₂SO₄' },
          { label: 'NaOH', ins: 'NaOH' }, { label: 'NH₃', ins: 'NH₃' }, { label: 'CH₄', ins: 'CH₄' },
          { label: 'e⁻', ins: 'e⁻' }, { label: 'p⁺', ins: 'p⁺' }, { label: 'n⁰', ins: 'n⁰' },
          { label: 'mol', ins: ' mol' }, { label: 'g/mol', ins: ' g/mol' },
          { label: 'λ', ins: 'λ' }, { label: 'μ', ins: 'μ' }, { label: 'Ω', ins: 'Ω' },
          { label: 'α', ins: 'α' }, { label: 'β', ins: 'β' }, { label: 'γ', ins: 'γ' }, { label: '×10^', ins: ' × 10^{|}' }
        ]
      ]
    }
  };

  const state = {
    open: false,
    activeTab: 'math_en',
    lastTargetEl: null,
    lastTargetId: ''
  };

  function isEditableEl(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (tag === 'INPUT') {
      const t = String(el.type || 'text').toLowerCase();
      return (t === 'text' || t === 'search') && !el.readOnly && !el.disabled;
    }
    return false;
  }

  function resolveDefaultTab(explicitTab) {
    if (explicitTab && LAYOUTS[explicitTab]) return explicitTab;
    try {
      let subjectId = '';
      let isSec = false;
      if (global.Platform && typeof global.Platform.getState === 'function') {
        const pst = global.Platform.getState();
        if (pst) {
          subjectId = pst.activeSubject || '';
          if (pst.activeView === 'exam-builder' && global.ExamBuilder && typeof global.ExamBuilder.getCurrentBookId === 'function') {
            const bid = global.ExamBuilder.getCurrentBookId();
            if (global.SubjectsRegistry && typeof global.SubjectsRegistry.getBookSubjectId === 'function') {
              subjectId = global.SubjectsRegistry.getBookSubjectId(bid);
            }
            isSec = bid === 'g1s' || bid === 'g2s' || bid === 'g3s' || bid === 'chem_g1s' || bid === 'eng_g1m';
          } else if (pst.currentLessonId && global.ArabicUtils && typeof global.ArabicUtils.isSecondaryStage === 'function') {
            isSec = !!global.ArabicUtils.isSecondaryStage(pst.currentLessonId);
          }
        }
      }
      if (subjectId === 'chemistry' || subjectId === 'physics' || subjectId === 'biology' || subjectId === 'science') {
        return 'chem_sci';
      }
      if (subjectId === 'math' || !subjectId) {
        return isSec ? 'math_en' : 'math_ar';
      }
      return isSec ? 'math_en' : 'math_ar';
    } catch (e) {
      return 'math_en';
    }
  }

  function resolveTargetElement(explicitTarget) {
    if (typeof document === 'undefined') return null;
    if (typeof explicitTarget === 'string' && explicitTarget) {
      const byId = document.getElementById(explicitTarget);
      if (isEditableEl(byId)) return byId;
    } else if (isEditableEl(explicitTarget)) {
      return explicitTarget;
    }
    if (isEditableEl(document.activeElement) && document.activeElement.id !== 'nav-search') {
      return document.activeElement;
    }
    if (state.lastTargetId) {
      const prevById = document.getElementById(state.lastTargetId);
      if (isEditableEl(prevById)) return prevById;
    }
    if (isEditableEl(state.lastTargetEl) && (!document.body || document.body.contains(state.lastTargetEl))) {
      return state.lastTargetEl;
    }
    const candidates = ['ce-custom-query', 'eb-cust-q'];
    for (let i = 0; i < candidates.length; i++) {
      const c = document.getElementById(candidates[i]);
      if (isEditableEl(c)) return c;
    }
    const inlineEdit = document.querySelector('.eb-inline-edit-form textarea, .eb-custom-form textarea, .ce-query-input');
    return isEditableEl(inlineEdit) ? inlineEdit : null;
  }

  function ensureContainer() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('raed-symbol-keyboard');
    if (!el) {
      el = document.createElement('div');
      el.id = 'raed-symbol-keyboard';
      el.className = 'raed-symbol-kb';
      el.setAttribute('dir', 'rtl');
      document.body.appendChild(el);
    }
    return el;
  }

  function open(opts) {
    const o = opts || {};
    const target = resolveTargetElement(o.targetId || o.targetEl);
    if (target) {
      state.lastTargetEl = target;
      if (target.id) state.lastTargetId = target.id;
    }
    if (o.tab && LAYOUTS[o.tab]) {
      state.activeTab = o.tab;
    } else {
      state.activeTab = resolveDefaultTab();
    }
    state.open = true;
    render();
    if (target && typeof target.focus === 'function') {
      try { target.focus(); } catch (e) {}
    }
  }

  function close() {
    state.open = false;
    const el = typeof document !== 'undefined' ? document.getElementById('raed-symbol-keyboard') : null;
    if (el) el.style.display = 'none';
  }

  function toggle(opts) {
    const o = opts || {};
    const target = resolveTargetElement(o.targetId || o.targetEl);
    if (state.open && (!o.tab || o.tab === state.activeTab)) {
      if (target && state.lastTargetId && target.id === state.lastTargetId) {
        close();
        return;
      }
      if (!o.targetId && !o.targetEl) {
        close();
        return;
      }
    }
    open(o);
  }

  function switchTab(tabId) {
    if (!LAYOUTS[tabId]) return;
    state.activeTab = tabId;
    render();
  }

  function dispatchInput(el) {
    try {
      if (typeof Event === 'function') {
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (e) {}
  }

  function insertText(rawTemplate) {
    const el = resolveTargetElement();
    if (!el) return;
    state.lastTargetEl = el;
    if (el.id) state.lastTargetId = el.id;

    const val = String(el.value || '');
    const start = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
    const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : start;

    const caretMarker = rawTemplate.indexOf('|');
    const inserted = caretMarker !== -1 ? rawTemplate.replace('|', '') : rawTemplate;
    const nextVal = val.slice(0, start) + inserted + val.slice(end);
    el.value = nextVal;

    const nextCaret = caretMarker !== -1 ? (start + caretMarker) : (start + inserted.length);
    if (typeof el.focus === 'function') {
      try { el.focus(); } catch (e) {}
    }
    if (typeof el.setSelectionRange === 'function') {
      try { el.setSelectionRange(nextCaret, nextCaret); } catch (e) {}
    }
    dispatchInput(el);
  }

  function backspace() {
    const el = resolveTargetElement();
    if (!el) return;
    const val = String(el.value || '');
    const start = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
    const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : start;
    if (start === 0 && end === 0) return;

    let nextVal = val;
    let nextPos = start;
    if (end > start) {
      nextVal = val.slice(0, start) + val.slice(end);
    } else {
      nextVal = val.slice(0, start - 1) + val.slice(start);
      nextPos = Math.max(0, start - 1);
    }
    el.value = nextVal;
    if (typeof el.focus === 'function') {
      try { el.focus(); } catch (e) {}
    }
    if (typeof el.setSelectionRange === 'function') {
      try { el.setSelectionRange(nextPos, nextPos); } catch (e) {}
    }
    dispatchInput(el);
  }

  function render() {
    const el = ensureContainer();
    if (!el) return;
    if (!state.open) {
      el.style.display = 'none';
      return;
    }

    const activeLayout = LAYOUTS[state.activeTab] || LAYOUTS.math_en;
    const tabBtns = Object.keys(LAYOUTS).map(function (key) {
      const l = LAYOUTS[key];
      const act = l.id === activeLayout.id;
      return '<button type="button" class="sk-tab-btn ' + (act ? 'active' : '') + '" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard.switchTab(\'' + l.id + '\')">' + l.label + '</button>';
    }).join('');

    const rowsHtml = activeLayout.rows.map(function (row) {
      return '<div class="sk-row">' + row.map(function (k) {
        const cls = 'sk-key' + (k.cls ? ' ' + k.cls : '');
        const encoded = k.ins.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return '<button type="button" class="' + cls + '" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard.insertText(\'' + encoded + '\')">' + k.label + '</button>';
      }).join('') + '</div>';
    }).join('');

    el.innerHTML = `
      <div class="sk-header">
        <div class="sk-tabs">${tabBtns}</div>
        <button type="button" class="sk-close-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard.close()" title="إخفاء لوحة المفاتيح">✕ إغلاق</button>
      </div>
      <div class="sk-grid">${rowsHtml}</div>
      <div class="sk-footer">
        <button type="button" class="sk-util-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard.insertText(' ')">␣ مسافة</button>
        <button type="button" class="sk-util-btn" onmousedown="event.preventDefault()" onclick="window.SymbolKeyboard.backspace()">⌫ مسح</button>
        <span class="sk-hint">تُدرج الرموز في موضع المؤشر داخل الحقل المحدد</span>
      </div>
    `;
    el.style.display = 'block';
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('focusin', function (e) {
      const t = e && e.target;
      if (isEditableEl(t) && t.id !== 'nav-search') {
        state.lastTargetEl = t;
        if (t.id) state.lastTargetId = t.id;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.open) close();
    });
  }

  global.SymbolKeyboard = {
    LAYOUTS: LAYOUTS,
    open: open,
    close: close,
    toggle: toggle,
    switchTab: switchTab,
    insertText: insertText,
    backspace: backspace,
    resolveDefaultTab: resolveDefaultTab,
    getState: function () { return { open: state.open, activeTab: state.activeTab, lastTargetId: state.lastTargetId }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
