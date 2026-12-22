# -*- coding: utf-8 -*-
"""
Smart Mathematics Platform Local Server + High-Precision RTL Exam Export Engine
- Serves static files from the workspace root
- GET  /api/health       -> {"ok": true, "docx": true, "pdf": true}
- POST /api/export/docx  -> Native Microsoft Word (.docx) with strict RTL (w:bidi, w:rtl, w:bidiVisual, w:szCs) and Eastern Arabic numerals
- POST /api/export/pdf   -> Print-ready A4 RTL PDF rendered via Microsoft Edge Headless
"""

import argparse
import base64
import http.server
import io
import json
import os
import re
import socketserver
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
LOGO_PATH = os.path.join(DIRECTORY, "assets", "img", "logo.png")
EDGE_PATHS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

_TRANS = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
_EASTERN_TO_ASCII = str.maketrans("٠١٢٣٤٥٦٧٨٩٫", "0123456789.")
CHOICE_LETTERS = ["أ", "ب", "ج", "د"]
WORD_CHOICE_LETTERS = ["أ", "ب", "جـ", "د"]
SECONDARY_CHOICE_LETTERS = ["A", "B", "C", "D"]


def to_eastern(val):
    if val is None:
        return ""
    text = str(val)
    text = re.sub(r"(?<=[0-9٠-٩])\.(?=[0-9٠-٩])", "٫", text)
    return text.translate(_TRANS)


def to_western(val):
    if val is None:
        return ""
    return str(val).translate(_EASTERN_TO_ASCII)


def format_stage_digits(val, is_sec=False):
    return to_western(val) if is_sec else to_eastern(val)


def is_secondary_payload(payload):
    if not isinstance(payload, dict):
        return False
    if isinstance(payload.get("isSecondary"), bool):
        return payload["isSecondary"]
    opts = payload.get("options") or {}
    if isinstance(opts.get("isSecondary"), bool):
        return opts["isSecondary"]

    book_id = str(payload.get("bookId") or "").strip().lower()
    if book_id in ("g1s", "g2s", "g3s"):
        return True
    if book_id in ("g6", "g1m", "g2m", "g3m"):
        return False

    header = payload.get("header") or {}
    stage_grade = f"{header.get('stage', '')} {header.get('grade', '')}"
    if "ثانوي" in stage_grade:
        return True
    if any(k in stage_grade for k in ("متوسط", "ابتدائي", "السادس")):
        return False

    questions = payload.get("questions") or []
    for q in questions:
        if not isinstance(q, dict):
            continue
        qb = str(q.get("bookId") or q.get("gradeId") or "").strip().lower()
        if qb in ("g1s", "g2s", "g3s") or q.get("stageId") == "secondary":
            return True
        if qb in ("g6", "g1m", "g2m", "g3m"):
            return False
    return False


def to_number(val, default=1.0):
    if isinstance(val, (int, float)):
        return float(val)
    if val is None:
        return float(default)
    s = str(val).translate(_EASTERN_TO_ASCII).replace(",", ".").strip()
    try:
        return float(s)
    except ValueError:
        return float(default)


def format_num_clean(val, is_sec=False):
    num = round(to_number(val, 0.0), 2)
    if abs(num - round(num)) < 1e-6:
        return format_stage_digits(str(int(round(num))), is_sec=is_sec)
    s = f"{num:.2f}".rstrip("0").rstrip(".")
    return format_stage_digits(s, is_sec=is_sec)


def format_mark_phrase(val, is_sec=False):
    num = round(to_number(val, 1.0), 2)
    if abs(num - 1.0) < 1e-6:
        return "1 درجة" if is_sec else "١ درجة"
    if abs(num - 2.0) < 1e-6:
        return "درجتان"
    num_str = format_num_clean(num, is_sec=is_sec)
    if 3 <= num <= 10 and abs(num - round(num)) < 1e-6:
        return f"{num_str} درجات"
    return f"{num_str} درجة"


def find_edge_exe():
    for p in EDGE_PATHS:
        if os.path.isfile(p):
            return p
    return None


IMG_ROOT_DIR = os.path.realpath(os.path.join(DIRECTORY, "assets", "img"))
TOP_RIBBON_PATH = os.path.join(IMG_ROOT_DIR, "exam_top_ribbon.png")
MOE_LOGO_PATH = os.path.join(IMG_ROOT_DIR, "moe_logo.png")
BOTTOM_RIBBON_PATH = os.path.join(IMG_ROOT_DIR, "exam_bottom_ribbon.png")
_IMAGE_B64_CACHE = {}


def get_logo_base64():
    if os.path.isfile(LOGO_PATH):
        with open(LOGO_PATH, "rb") as f:
            return base64.b64encode(f.read()).decode("ascii")
    return ""


def get_static_asset_base64(path_obj):
    if path_obj and os.path.isfile(path_obj):
        cached = _IMAGE_B64_CACHE.get(path_obj)
        if cached is not None:
            return cached
        try:
            with open(path_obj, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("ascii")
            _IMAGE_B64_CACHE[path_obj] = b64
            return b64
        except OSError:
            return ""
    return ""


def resolve_safe_image_path(rel_path):
    if not rel_path or not isinstance(rel_path, str):
        return None
    cleaned = rel_path.strip().replace("\\", "/").lstrip("/")
    if not cleaned.startswith("assets/img/") or ".." in cleaned:
        return None
    ext = os.path.splitext(cleaned)[1].lower()
    if ext not in (".png", ".jpg", ".jpeg"):
        return None
    abs_path = os.path.realpath(os.path.join(DIRECTORY, cleaned.replace("/", os.sep)))
    if not (abs_path == IMG_ROOT_DIR or abs_path.startswith(IMG_ROOT_DIR + os.sep)):
        return None
    if not os.path.isfile(abs_path):
        return None
    return abs_path


def decode_data_url_image(data_url):
    if not data_url or not isinstance(data_url, str):
        return None, ""
    m = re.match(r"^\s*data:image/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)\s*$", data_url, re.IGNORECASE)
    if not m:
        return None, ""
    fmt = m.group(1).lower()
    raw_b64 = re.sub(r"\s+", "", m.group(2))
    try:
        raw_bytes = base64.b64decode(raw_b64, validate=True)
    except Exception:
        return None, ""
    if not raw_bytes or len(raw_bytes) > 8 * 1024 * 1024:
        return None, ""
    # Normalize any exotic webp/gif to PNG so python-docx and Edge HTML never reject it
    if fmt in ("webp", "gif"):
        try:
            from PIL import Image as PILImage
            with PILImage.open(io.BytesIO(raw_bytes)) as im:
                out_buf = io.BytesIO()
                im.convert("RGBA").save(out_buf, format="PNG")
                return out_buf.getvalue(), "image/png"
        except Exception:
            return None, ""
    mime = "image/jpeg" if fmt in ("jpg", "jpeg") else "image/png"
    return raw_bytes, mime


def resolve_image_bytes(src_or_data_url):
    if not src_or_data_url or not isinstance(src_or_data_url, str):
        return None, ""
    s = src_or_data_url.strip()
    if s.startswith("data:image/"):
        return decode_data_url_image(s)
    abs_path = resolve_safe_image_path(s)
    if not abs_path:
        return None, ""
    try:
        with open(abs_path, "rb") as f:
            data = f.read()
        ext = os.path.splitext(abs_path)[1].lower()
        mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
        return data, mime
    except OSError:
        return None, ""


def get_image_base64(rel_or_data_url):
    raw_bytes, _ = resolve_image_bytes(rel_or_data_url)
    if not raw_bytes:
        return ""
    return base64.b64encode(raw_bytes).decode("ascii")


def get_image_data_uri(rel_or_data_url):
    raw_bytes, mime = resolve_image_bytes(rel_or_data_url)
    if not raw_bytes or not mime:
        return ""
    return f"data:{mime};base64,{base64.b64encode(raw_bytes).decode('ascii')}"


def _esc_plain(s, is_sec=False):
    if s is None or s == "":
        return ""
    text = format_stage_digits(str(s), is_sec=is_sec)
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def _esc_html(s, is_sec=False):
    if not s:
        return ""
    text = str(s)
    saved = []

    def _idx_token(idx):
        # Use letters only so numeral translation never mutates placeholders
        chars = []
        n = idx
        for _ in range(4):
            chars.append(chr(65 + (n % 26)))
            n //= 26
        return "".join(reversed(chars))

    def _keep(rendered):
        tok = _idx_token(len(saved))
        ph = f"___STAGEMARKER_{tok}___"
        saved.append((ph, rendered))
        return ph

    # 1) Fractional spans
    text = re.sub(
        r'<span class="ar-frac"><span class="ar-frac-num">([\s\S]*?)</span><span class="ar-frac-den">([\s\S]*?)</span></span>',
        lambda m: _keep(
            f'<span class="sec-math" dir="ltr">({_esc_plain(m.group(1), True)})/({_esc_plain(m.group(2), True)})</span>'
            if is_sec
            else f'<span class="ar-frac"><span class="ar-frac-num">{_esc_plain(m.group(1), False)}</span><span class="ar-frac-den">{_esc_plain(m.group(2), False)}</span></span>'
        ),
        text,
    )

    # 2) Arabic powers
    text = re.sub(
        r'<span class="ar-pow"><span class="ar-base">([\s\S]*?)</span><sup class="ar-exp">([\s\S]*?)</sup></span>',
        lambda m: _keep(
            f'<span class="sec-pow">{_esc_plain(m.group(1), True)}<sup>{_esc_plain(m.group(2), True)}</sup></span>'
            if is_sec
            else f'<span class="ar-pow"><span class="ar-base">{_esc_plain(m.group(1), False)}</span><sup class="ar-exp">{_esc_plain(m.group(2), False)}</sup></span>'
        ),
        text,
    )

    # 3) Secondary powers (unwrap nested <span class="sec-base"> before escaping so n²/x² render cleanly)
    def _clean_sec_pow_base(raw_base):
        return re.sub(r'<span\s+class="[^"]*\bsec-base\b[^"]*"[^>]*>([\s\S]*?)</span>', r'\1', raw_base)

    text = re.sub(
        r'<span class="sec-pow"[^>]*>([\s\S]*?)<sup[^>]*>([\s\S]*?)</sup></span>',
        lambda m: _keep(
            f'<span class="sec-pow">{_esc_plain(_clean_sec_pow_base(m.group(1)), True)}<sup>{_esc_plain(m.group(2), True)}</sup></span>'
            if is_sec
            else f'<span class="ar-pow"><span class="ar-base">{_esc_plain(_clean_sec_pow_base(m.group(1)), False)}</span><sup class="ar-exp">{_esc_plain(m.group(2), False)}</sup></span>'
        ),
        text,
    )

    # 4) Subscripts
    text = re.sub(
        r'<span class="(ar-sub|sec-sub)"[^>]*>([\s\S]*?)</span>',
        lambda m: _keep(
            f'<span class="sec-sub">{_esc_plain(m.group(2), True)}</span>'
            if is_sec
            else f'<span class="ar-sub">{_esc_plain(m.group(2), False)}</span>'
        ),
        text,
    )

    # 5) Standalone <sup> / <sub>
    text = re.sub(
        r'<sup[^>]*>([\s\S]*?)</sup>',
        lambda m: _keep(f'<sup>{_esc_plain(m.group(1), is_sec)}</sup>'),
        text,
    )
    text = re.sub(
        r'<sub[^>]*>([\s\S]*?)</sub>',
        lambda m: _keep(f'<sub>{_esc_plain(m.group(1), is_sec)}</sub>'),
        text,
    )

    # 6) Secondary LTR math wrappers & nested sec-base (preserve on secondary, unwrap on elementary/middle)
    def _restore_inner(raw_inner):
        esc_in = _esc_plain(raw_inner, is_sec=is_sec)
        for _ in range(3):
            prev_in = esc_in
            for ph, val in saved:
                esc_in = esc_in.replace(ph, val)
            if esc_in == prev_in:
                break
        return esc_in

    text = re.sub(
        r'<span\s+class="[^"]*\bsec-base\b[^"]*"[^>]*>([\s\S]*?)</span>',
        lambda m: _keep(f'<span class="sec-base">{_restore_inner(m.group(1))}</span>' if is_sec else _restore_inner(m.group(1))),
        text,
    )
    for _ in range(2):
        text = re.sub(
            r'<span\s+class="([^"]*(?:sec-math|ltr-math)[^"]*)"[^>]*>([\s\S]*?)</span>',
            lambda m: _keep(
                f'<span class="{m.group(1)}" dir="ltr">{_restore_inner(m.group(2))}</span>'
                if is_sec
                else _restore_inner(m.group(2))
            ),
            text,
        )

    text = _esc_plain(text, is_sec=is_sec)
    for _ in range(3):
        prev = text
        for ph, val in saved:
            text = text.replace(ph, val)
        if text == prev:
            break
    if not is_sec and "/" in text:
        parts = re.split(r'(<[^>]+>)', text)
        out_parts = []
        for seg in parts:
            if not seg or seg.startswith("<") or "/" not in seg:
                out_parts.append(seg)
                continue
            def _repl_mixed_html(m):
                before = seg[:m.start()]
                if re.search(r'[٠-٩٫□]\s*/\s*$', before):
                    return m.group(0)
                w, n, d = m.group(1), m.group(2), m.group(3)
                if re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', w) or re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', n) or re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', d):
                    return m.group(0)
                return f'<span class="ar-mixed" dir="rtl"><span class="ar-frac"><span class="ar-frac-num">{n}</span><span class="ar-frac-den">{d}</span></span><span class="ar-mixed-whole">{w}</span></span>'
            seg = re.sub(
                r'([٠-٩]+)(?:\s+[وي]|\s+)\s*([٠-٩]+(?:٫[٠-٩]+)?|□)\s*/\s*([٠-٩]+(?:٫[٠-٩]+)?|□)(?![٠-٩٫/])',
                _repl_mixed_html,
                seg,
            )
            seg = re.sub(
                r'(?<![٠-٩٫/])([٠-٩]+(?:٫[٠-٩]+)?|□)\s*/\s*([٠-٩]+(?:٫[٠-٩]+)?|□)(?![٠-٩٫/])',
                lambda fm: fm.group(0) if (re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', fm.group(1)) or re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', fm.group(2))) else f'<span class="ar-frac"><span class="ar-frac-num">{fm.group(1)}</span><span class="ar-frac-den">{fm.group(2)}</span></span>',
                seg,
            )
            out_parts.append(seg)
        text = "".join(out_parts)
    return text


def _is_matching_q(q):
    return isinstance(q, dict) and (
        q.get("type") == "matching"
        or (isinstance(q.get("rightItems"), list) and isinstance(q.get("leftItems"), list))
    )


MATCH_LETTERS_AR = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي", "ك", "ل", "م", "ن", "س", "ع"]
MATCH_LETTERS_EN = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P"]


def _is_default_matching_prompt(txt):
    t = str(txt or "").strip()
    return (not t) or t.startswith("زاوج بين فقرات العمود") or t.startswith("صل من العمود")


def _resolve_matching_col_widths(q, options):
    raw = (q or {}).get("colWidths") or (options or {}).get("matchingColWidths") or {}
    def _c(v, lo, hi, default):
        try:
            n = float(v)
            return n if (lo <= n <= hi) else default
        except (TypeError, ValueError):
            return default
    num_a = _c(raw.get("numA"), 3, 18, 5.0)
    col_a = _c(raw.get("colA"), 12, 70, 40.0)
    ans = _c(raw.get("ans"), 5, 25, 10.0)
    let_b = _c(raw.get("letB"), 3, 18, 5.0)
    col_b = _c(raw.get("colB"), 12, 70, 40.0)
    s = num_a + col_a + ans + let_b + col_b
    if abs(s - 100.0) > 0.01 and s > 0:
        k = 100.0 / s
        num_a = round(num_a * k, 1)
        col_a = round(col_a * k, 1)
        ans = round(ans * k, 1)
        let_b = round(let_b * k, 1)
        col_b = round(100.0 - num_a - col_a - ans - let_b, 1)
    return {"numA": num_a, "colA": col_a, "ans": ans, "letB": let_b, "colB": col_b}


def _format_matching_answer_summary(q, is_sec=False):
    letters = MATCH_LETTERS_EN if is_sec else MATCH_LETTERS_AR
    r_items = q.get("rightItems") or []
    matches = q.get("matches") or []
    parts = []
    for r_idx in range(len(r_items)):
        r_num = format_stage_digits(str(r_idx + 1), is_sec)
        try:
            l_idx = int(matches[r_idx])
        except (IndexError, TypeError, ValueError):
            l_idx = -1
        l_let = letters[l_idx] if (0 <= l_idx < len(letters)) else "—"
        parts.append(f"({r_num} ← {l_let})")
    return "  |  ".join(parts)


def _resolve_exam_font_cfg(options):
    o = options or {}
    valid_fonts = {
        "auto", "Cambria Math", "Times New Roman", "KaTeX_Main",
        "Traditional Arabic", "Simplified Arabic", "Sakkal Majalla", "Cairo", "Amiri",
        "Arial", "Calibri", "Tahoma", "Segoe UI", "Segoe UI Symbol"
    }
    math_font = o.get("mathFont") if o.get("mathFont") in valid_fonts else "auto"
    try:
        raw_sz = float(o.get("mathFontSize", 12))
    except (TypeError, ValueError):
        raw_sz = 12.0
    math_size = raw_sz if 7.0 <= raw_sz <= 20.0 else 12.0
    math_style = o.get("mathFontStyle") if o.get("mathFontStyle") in ("normal", "bold", "italic", "bold-italic") else "normal"
    math_scope = o.get("mathFontScope") if o.get("mathFontScope") in ("all", "math") else "all"
    gap_key = o.get("questionGap") if o.get("questionGap") in ("compact", "normal", "wide", "extra") else "normal"
    gap_map = {"compact": 4, "normal": 10, "wide": 20, "extra": 38}
    gap_tw_map = {"compact": 50, "normal": 120, "wide": 240, "extra": 460}
    raw_tp = o.get("targetPages")
    target_pages = 0
    if raw_tp is not None and str(raw_tp) != "auto" and str(raw_tp).strip() != "":
        try:
            tp_val = int(str(raw_tp))
            if 2 <= tp_val <= 12:
                target_pages = tp_val
        except (TypeError, ValueError):
            target_pages = 0
    scale_override = None
    if o.get("_scaleOverride") is not None:
        try:
            sv = float(o.get("_scaleOverride"))
            if 0.25 <= sv <= 1.6:
                scale_override = sv
        except (TypeError, ValueError):
            scale_override = None
    return {
        "mathFont": math_font,
        "mathFontSize": math_size,
        "mathFontStyle": math_style,
        "mathFontScope": math_scope,
        "questionGap": gap_key,
        "gapPx": gap_map[gap_key],
        "gapTw": gap_tw_map[gap_key],
        "targetPages": target_pages,
        "isBold": math_style in ("bold", "bold-italic"),
        "isItalic": math_style in ("italic", "bold-italic"),
        "sizeDelta": math_size - 12.0,
        "baseSizeDelta": math_size - 12.0,
        "bodyFontPx": 11.5,
        "marginMm": 8.0,
        "padMm": 4.0,
        "docxMarTw": 680,
        "docxTopMarTw": 680,
        "docxBotMarTw": 680,
        "docxFooterTw": 300,
        "docxBorderSpace": 18,
        "docxLineTw": 0,
        "figScale": 1.0,
        "fontScale": 1.0,
        "hdrScale": 1.0,
        "scale": 1.0,
        "padPx": 4,
        "padTw": 48,
        "lineHeight": 1.48,
        "essayDotH": 22,
        "solBeforeTw": 20,
        "solAfterTw": 25,
        "strictScaled": False,
        "docArabicFont": str(o.get("docArabicFont") or "Traditional Arabic"),
        "scaleOverride": scale_override,
    }


def _resolve_essay_required_count_py(options):
    o = options or {}
    raw = o.get("essayRequiredCount")
    if raw is not None and str(raw).strip() != "":
        if str(raw) == "all":
            return None
        try:
            n = int(str(raw))
            if n >= 1:
                return n
        except (TypeError, ValueError):
            pass
    if o.get("essayChooseOne"):
        return 1
    return None


def _compute_total_marks_py(questions, options):
    req = _resolve_essay_required_count_py(options)
    total = 0.0
    essay_marks = []
    for q in (questions or []):
        m = to_number((q or {}).get("marks", 1), 1.0)
        qt = (q or {}).get("type")
        is_essay = (qt not in ("mcq", "tf")) and (not _is_matching_q(q))
        if is_essay:
            essay_marks.append(m)
        else:
            total += m
    if req is not None and req >= 1 and len(essay_marks) > req:
        essay_marks.sort(reverse=True)
        total += sum(essay_marks[:req])
    else:
        total += sum(essay_marks)
    return round(total, 2)


def _group_questions(questions, group_by_type=True, options=None):
    if not group_by_type:
        return [{"title": "أسئلة الاختبار", "items": questions}]
    mcqs = [q for q in questions if q.get("type") == "mcq"]
    tfs = [q for q in questions if q.get("type") == "tf"]
    matchings = [q for q in questions if _is_matching_q(q)]
    essays = [q for q in questions if q.get("type") not in ("mcq", "tf") and not _is_matching_q(q)]

    req_e = _resolve_essay_required_count_py(options)
    default_essay_desc = "أجب عن المسائل الآتية موضحاً خطوات الحل:"
    if req_e is not None and req_e >= 1 and req_e < len(essays):
        if req_e == 1 and len(essays) == 2:
            default_essay_desc = "حل أحد السؤالين التاليين فقط:"
        elif req_e == 1:
            default_essay_desc = "أجب عن سؤال واحد فقط من المسائل الآتية موضحاً خطوات الحل:"
        elif req_e == 2:
            default_essay_desc = "أجب عن سؤالين فقط من المسائل الآتية موضحاً خطوات الحل:"
        else:
            default_essay_desc = f"أجب عن {req_e} أسئلة فقط من المسائل الآتية موضحاً خطوات الحل:"
    custom_desc = str((options or {}).get("essaySectionTitle") or "").strip() or default_essay_desc

    sections = []
    ordinals = ["السؤال الأول", "السؤال الثاني", "السؤال الثالث", "السؤال الرابع"]
    groups = [
        ("اختر الإجابة الصحيحة لكل فقرة مما يأتي:", mcqs),
        ("ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة الخاطئة:", tfs),
        ("صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:", matchings),
        (custom_desc, essays),
    ]
    idx = 0
    for desc, items in groups:
        if items:
            sec_title = f"{ordinals[idx]}: {desc}" if idx < len(ordinals) else desc
            sections.append({"title": sec_title, "items": items})
            idx += 1
    return sections


# ============================================================================
# Native RTL Microsoft Word (.docx) Builder via python-docx + lxml
# ============================================================================
def _split_type_runs(items):
    runs = []
    for q in items:
        if _is_matching_q(q):
            qt = "matching"
        else:
            qt = q.get("type")
            if qt not in ("mcq", "tf", "essay"):
                qt = "mcq" if q.get("options") else ("tf" if isinstance(q.get("is_true"), bool) else "essay")
        if not runs or runs[-1]["type"] != qt:
            runs.append({"type": qt, "items": [q]})
        else:
            runs[-1]["items"].append(q)
    return runs


def _get_font_height_factor_py(font_name):
    f = str(font_name or "").lower()
    if "cairo" in f:
        return 1.32
    if any(k in f for k in ("arial", "tahoma", "calibri", "segoe")):
        return 1.12
    if "majalla" in f or "amiri" in f:
        return 1.14
    return 1.0


def _build_scaled_layout_cfg_py(base_cfg, scale):
    c = dict(base_cfg)
    if abs(scale - 1.0) < 0.015:
        return c
    c["strictScaled"] = True
    c["scale"] = scale
    c["baseSizeDelta"] = float(base_cfg.get("sizeDelta", 0.0))
    if scale < 1.0:
        f_scale = max(0.40, scale ** 0.90)
        c["fontScale"] = f_scale
        c["bodyFontPx"] = max(7.2, round(11.5 * f_scale, 1))
        c["mathFontSize"] = max(7.0, min(20.0, round(float(base_cfg["mathFontSize"]) * f_scale * 2) / 2.0))
        c["sizeDelta"] = c["mathFontSize"] - 12.0
        c["figScale"] = max(0.28, round(scale ** 1.05, 2))
        c["hdrScale"] = max(0.55, round(scale ** 0.72, 2))
        c["padPx"] = max(1, int(round(5 * (scale ** 0.95))))
        c["padTw"] = max(10, int(round(48 * (scale ** 0.95))))
        c["lineHeight"] = max(1.12, round(1.48 - (1.0 - scale) * 0.56, 2))
        c["docxLineTw"] = max(205, int(round(256 - (1.0 - scale) * 80)))
        c["gapPx"] = max(2, int(round(base_cfg["gapPx"] * (scale ** 1.45))))
        c["gapTw"] = max(18, int(round(int(base_cfg.get("gapTw", 120)) * (scale ** 1.45))))
        c["essayDotH"] = max(11, int(round(22 * (scale ** 0.95))))
        c["solBeforeTw"] = max(4, int(round(20 * (scale ** 1.1))))
        c["solAfterTw"] = max(4, int(round(25 * (scale ** 1.1))))
        if scale < 0.94:
            c["marginMm"] = min(float(base_cfg.get("marginMm", 8.0)), 5.0)
            c["padMm"] = 2.5
            c["docxMarTw"] = min(int(base_cfg.get("docxMarTw", 680)), 420)
            c["docxTopMarTw"] = 360
            c["docxBotMarTw"] = 450
            c["docxFooterTw"] = 170
            c["docxBorderSpace"] = 10
    else:
        up_font = min(1.15, scale)
        c["fontScale"] = up_font
        c["bodyFontPx"] = min(14.0, round(11.5 * min(1.18, scale), 1))
        c["mathFontSize"] = min(20.0, round(float(base_cfg["mathFontSize"]) * up_font * 2) / 2.0)
        c["sizeDelta"] = c["mathFontSize"] - 12.0
        c["figScale"] = min(1.25, round(scale, 2))
        c["hdrScale"] = 1.0
        c["padPx"] = min(11, int(round(5 * scale)))
        c["padTw"] = min(105, int(round(48 * scale)))
        c["lineHeight"] = min(1.85, round(1.48 * (scale ** 0.45), 2))
        c["docxLineTw"] = min(280, int(round(240 * (scale ** 0.25))))
        c["gapPx"] = min(52, max(int(base_cfg["gapPx"]), int(round(base_cfg["gapPx"] * (scale ** 1.6)))))
        c["gapTw"] = min(620, max(int(base_cfg.get("gapTw", 120)), int(round(int(base_cfg.get("gapTw", 120)) * (scale ** 1.6)))))
        c["essayDotH"] = min(34, int(round(22 * (scale ** 0.85))))
        c["solBeforeTw"] = min(45, int(round(20 * scale)))
        c["solAfterTw"] = min(55, int(round(25 * scale)))
    return c


def _estimate_question_weight_py(q, font_cfg, no_gap=False, is_first_tf_in_run=False, show_match_prompt=False):
    if not q:
        return 900
    f_scale = float(font_cfg.get("fontScale", 1.0))
    fig_s = float(font_cfg.get("figScale", 1.0))
    is_all = font_cfg.get("mathFontScope") == "all"
    pad_tw = float(font_cfg.get("padTw", 48))
    line_tw = float(font_cfg.get("docxLineTw") or 0)
    line_tw_factor = (line_tw / 240.0) if line_tw > 0 else 1.08
    eff_fam = font_cfg.get("mathFont") if (font_cfg.get("mathFont") and font_cfg.get("mathFont") != "auto") else font_cfg.get("docArabicFont", "Traditional Arabic")
    fam_mult = _get_font_height_factor_py(eff_fam)

    body_pt = float(font_cfg.get("mathFontSize", 12.0)) if is_all else max(7.0, 10.5 * f_scale)
    line_h = max(150.0, body_pt * 20.0 * 1.18 * fam_mult * line_tw_factor)

    raw_q = str(q.get("q") or q.get("statement") or "")
    text_len = len(re.sub(r"<[^>]+>", "", raw_q))
    has_tall = bool(re.search(r"\\(?:d?frac|sqrt|sum|int|lim)|ar-frac|ar-mixed|\$|\^|ar-pow|sec-pow", raw_q))
    math_boost = int(round(body_pt * 8.0)) if has_tall else 0
    prompt_cpl = max(36, int(round(62.0 * (10.5 / max(7.0, body_pt)) * (1.0 / min(1.22, fam_mult)))))
    prompt_lines = max(1, (max(1, text_len) + prompt_cpl - 1) // prompt_cpl)

    img_src = q.get("image") or q.get("fig") or ""
    img_tw = 0.0
    if img_src:
        qt = q.get("type")
        is_compact = (qt == "tf") or _is_matching_q(q)
        max_w_cm = max(2.6, 6.8 * fig_s) if is_compact else max(3.0, 10.2 * fig_s)
        max_h_cm = max(0.95, 3.2 * fig_s) if is_compact else max(1.1, 4.4 * fig_s)
        img_bytes, _ = resolve_image_bytes(img_src) if isinstance(img_src, str) else (None, None)
        if img_bytes:
            try:
                from PIL import Image
                with Image.open(io.BytesIO(img_bytes)) as im:
                    w_px, h_px = im.size
                cm_per_px = 2.54 / 96.0
                nat_w = max(0.1, w_px * cm_per_px)
                nat_h = max(0.1, h_px * cm_per_px)
                fit_s = min(max_w_cm / nat_w, max_h_cm / nat_h, 1.0)
                img_tw = nat_h * fit_s * 567.0 + 90.0
            except Exception:
                img_tw = max_h_cm * 0.88 * 567.0 + 90.0
        else:
            img_tw = max_h_cm * 0.88 * 567.0 + 90.0
        if q.get("imageCaption"):
            img_tw += 210.0

    gap_tw = 0.0 if no_gap else float(font_cfg.get("gapTw", 120))
    qt = q.get("type")
    if qt == "mcq":
        opts = q.get("options") or []
        opt_pt = body_pt if is_all else max(7.0, 10.0 * f_scale)
        opt_cpl = max(9, int(round(15.5 * (10.0 / max(7.0, opt_pt)) * (1.0 / min(1.22, fam_mult)))))
        max_opt_lines = 1
        opt_tall = False
        for o_val in opts:
            os_txt = str(o_val or "")
            cl_len = len(re.sub(r"<[^>]+>", "", os_txt))
            max_opt_lines = max(max_opt_lines, (max(1, cl_len) + opt_cpl - 1) // opt_cpl)
            if re.search(r"\\(?:d?frac|sqrt)|ar-frac|\^|ar-pow", os_txt):
                opt_tall = True
        row0 = prompt_lines * line_h + math_boost + img_tw + pad_tw * 2 + 40
        opt_line_h = max(145.0, opt_pt * 20.0 * 1.15 * fam_mult * line_tw_factor)
        row1 = max_opt_lines * opt_line_h + (90.0 if opt_tall else 0.0) + pad_tw * 2 + 40
        body_tw = row0 + row1 + 80
    elif qt == "tf":
        tf_hdr = (line_h + pad_tw * 2 + 50) if is_first_tf_in_run else 0.0
        body_tw = tf_hdr + prompt_lines * line_h + math_boost + img_tw + pad_tw * 2 + 40
    elif _is_matching_q(q):
        rc = max(len(q.get("rightItems") or []), len(q.get("leftItems") or []), 3)
        hdr_row = line_h + pad_tw * 2 + 50
        p_row = (prompt_lines * line_h + img_tw + pad_tw * 2 + 40) if show_match_prompt else 0.0
        row_h = max(175.0, line_h + pad_tw * 2 + 30)
        body_tw = p_row + hdr_row + rc * row_h + 60
    else:
        lc = max(2, min(10, int(round(to_number(q.get("lines", 3), 3)))))
        dot_pt = max(7.0, round(10.0 * f_scale * 2.0) / 2.0)
        sol_bef = float(font_cfg.get("solBeforeTw", 20))
        sol_aft = float(font_cfg.get("solAfterTw", 25))
        per_dot = dot_pt * 20.0 * 1.15 * line_tw_factor + sol_bef + sol_aft
        row0 = prompt_lines * line_h + math_boost + img_tw + pad_tw * 2 + 40
        row1 = lc * per_dot + pad_tw * 2 + 40
        body_tw = row0 + row1 + 80
    return max(220, int(round(body_tw + gap_tw)))


def _compute_page_breaks_py(sections, header, font_cfg):
    include_header = bool((header or {}).get("includeHeader", True))
    include_ribbons = bool((header or {}).get("includeRibbons", True))
    include_student = bool((header or {}).get("includeStudentBox", True))
    include_teacher = bool((header or {}).get("includeTeacher", True))
    include_principal = bool((header or {}).get("includePrincipal", True))
    has_ins = bool(((header or {}).get("instructions") or "").strip())
    has_custom_hdr = bool(((header or {}).get("customFullHeaderDataUrl") or "").strip())
    base_p1_ov = (
        (640 if include_ribbons else 40)
        + ((1900 if has_custom_hdr else 1780) if include_header else 40)
        + (820 if include_student else 0)
        + (420 if has_ins else 0)
        + 200
    )
    base_close_ov = 460 + (620 if (include_teacher or include_principal) else 0) + (540 if include_ribbons else 0) + 160

    raw_items = []
    for sec in sections:
        items = sec.get("items") or []
        runs = _split_type_runs(items)
        flat_in_sec = 0
        for rg in runs:
            r_items = rg["items"]
            for idx_r, q in enumerate(r_items):
                raw_items.append((q, flat_in_sec == 0, idx_r, rg["type"] == "tf", idx_r == len(r_items) - 1, len(r_items)))
                flat_in_sec += 1

    n = len(raw_items)
    manual_breaks = {i for i in range(1, n) if raw_items[i][0] and raw_items[i][0].get("pageBreakBefore")}
    if n < 2:
        if font_cfg.get("scaleOverride") is not None:
            return manual_breaks, _build_scaled_layout_cfg_py(font_cfg, float(font_cfg["scaleOverride"]))
        return manual_breaks, font_cfg

    if font_cfg.get("scaleOverride") is not None:
        return manual_breaks, _build_scaled_layout_cfg_py(font_cfg, float(font_cfg["scaleOverride"]))

    def _sim(eff):
        hs = float(eff.get("hdrScale", 1.0))
        top_tw = float(eff.get("docxTopMarTw", eff.get("docxMarTw", 680)))
        bot_tw = float(eff.get("docxBotMarTw", eff.get("docxMarTw", 680)))
        foot_tw = float(eff.get("docxFooterTw", 300))
        raw_usable = 16838.0 - top_tw - max(bot_tw, foot_tw + 220.0) - 240.0
        safe_cap = int(round(raw_usable * 0.94))
        p1_ov = int(round(base_p1_ov * hs))
        cl_ov = int(round(base_close_ov * hs))
        weights = []
        for q, is_sec_first, idx_r, is_tf, is_last_in_run, run_len in raw_items:
            sec_b = int(round(880 * hs)) if is_sec_first else 0
            show_mp = bool(q and _is_matching_q(q) and (run_len > 1 or q.get("image") or q.get("fig") or (not _is_default_matching_prompt(q.get("q") or q.get("statement") or ""))))
            weights.append(_estimate_question_weight_py(q, eff, no_gap=(is_tf and not is_last_in_run), is_first_tf_in_run=(is_tf and idx_r == 0), show_match_prompt=show_mp) + sec_b)
        return p1_ov, cl_ov, safe_cap, weights

    def _sim_pages(p1_ov, cl_ov, safe_cap, weights, flags):
        pages = 1
        used = p1_ov
        last_q_page = 1
        for i in range(n):
            w = weights[i]
            if i > 0:
                if i in flags:
                    pages += 1
                    used = 0
                elif used + w > safe_cap and used > 1200:
                    pages += 1
                    used = 0
            last_q_page = pages
            used += w
        if used + cl_ov > safe_cap:
            pages += 1
        return pages, last_q_page

    break_indices = set(manual_breaks)
    eff_cfg = font_cfg
    target_p = int(font_cfg.get("targetPages") or 0)
    if target_p >= 2:
        base_pages, _ = _sim_pages(*_sim(font_cfg), manual_breaks)
        if base_pages > target_p:
            # Compress via continuous flow ONLY (ZERO automatic hard page breaks!)
            scale_grid = [1.0, 0.96, 0.92, 0.88, 0.84, 0.80, 0.76, 0.72, 0.68, 0.64, 0.60, 0.56, 0.52, 0.48, 0.44, 0.40, 0.36, 0.34]
            eff_cfg = _build_scaled_layout_cfg_py(font_cfg, scale_grid[-1])
            for s in scale_grid:
                cand = _build_scaled_layout_cfg_py(font_cfg, s)
                cp, _ = _sim_pages(*_sim(cand), manual_breaks)
                if cp <= target_p:
                    eff_cfg = cand
                    break
        elif base_pages < target_p:
            expand_grid = [1.06, 1.12, 1.18, 1.25, 1.32, 1.40, 1.48]
            hit_target = False
            best_exp = font_cfg
            for s in expand_grid:
                cand = _build_scaled_layout_cfg_py(font_cfg, s)
                cp, lqp = _sim_pages(*_sim(cand), manual_breaks)
                if cp <= target_p:
                    best_exp = cand
                    if cp == target_p and lqp == target_p:
                        hit_target = True
                else:
                    break
            eff_cfg = best_exp
            if (not hit_target) and n >= target_p:
                p1_ov, cl_ov, safe_cap, weights = _sim(eff_cfg)
                k_pages = min(target_p, n)
                prefix = [0]
                for w in weights:
                    prefix.append(prefix[-1] + w)
                ideal = (p1_ov + prefix[n] + cl_ov) / k_pages
                inf = 1e15
                dp = [[inf] * (n + 1) for _ in range(k_pages + 1)]
                parent = [[-1] * (n + 1) for _ in range(k_pages + 1)]
                dp[0][0] = 0.0
                for p in range(1, k_pages + 1):
                    extra_ov = (p1_ov if p == 1 else 0) + (cl_ov if p == k_pages else 0)
                    for end in range(p, n - (k_pages - p) + 1):
                        for start in range(p - 1, end):
                            if dp[p - 1][start] >= inf:
                                continue
                            seg_w = prefix[end] - prefix[start]
                            cost = dp[p - 1][start] + ((seg_w + extra_ov) - ideal) ** 2
                            if cost < dp[p][end]:
                                dp[p][end] = cost
                                parent[p][end] = start
                cur_end = n
                for p in range(k_pages, 1, -1):
                    prev_start = parent[p][cur_end]
                    if 0 < prev_start < n:
                        break_indices.add(prev_start)
                    cur_end = prev_start if prev_start > 0 else (p - 1)

    return break_indices, eff_cfg


def _split_run_by_breaks(ritems, run_start_idx, sec_start_idx, break_indices):
    chunks = []
    cur = []
    cur_break = False
    for offset, q in enumerate(ritems):
        g_idx = run_start_idx + offset
        is_sec_first = (g_idx == sec_start_idx)
        starts_new_page = (not is_sec_first) and (g_idx in break_indices)
        if starts_new_page and cur:
            chunks.append((cur, cur_break))
            cur = [q]
            cur_break = True
        else:
            if starts_new_page and not cur:
                cur_break = True
            cur.append(q)
    if cur:
        chunks.append((cur, cur_break))
    return chunks


def build_docx_bytes(payload):
    from docx import Document
    from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml import OxmlElement, parse_xml
    from docx.oxml.ns import nsdecls, qn
    from docx.shared import Cm, Pt, RGBColor

    header = payload.get("header") or {}
    questions = payload.get("questions") or []
    options = payload.get("options") or {}

    include_header = bool(header.get("includeHeader", True))
    include_logo = bool(header.get("includeLogo", True))
    include_answer_key = bool(options.get("includeAnswerKey", True))
    group_by_type = bool(options.get("groupByType", True))
    base_font_cfg = _resolve_exam_font_cfg(options)
    sections = _group_questions(questions, group_by_type=group_by_type, options=options)
    docx_break_indices, font_cfg = _compute_page_breaks_py(sections, header, base_font_cfg)
    is_sec = is_secondary_payload(payload)
    choices = SECONDARY_CHOICE_LETTERS if is_sec else WORD_CHOICE_LETTERS
    fig_s = float(font_cfg.get("figScale", 1.0))
    hdr_s = float(font_cfg.get("hdrScale", 1.0))
    f_scale = float(font_cfg.get("fontScale", 1.0))
    pad_tw = int(font_cfg.get("padTw", 48))
    is_tight = bool(font_cfg.get("strictScaled") and float(font_cfg.get("scale", 1.0)) < 0.94)

    doc = Document()

    # Page setup: A4 portrait (21.0 x 29.7 cm), scaled margins when strictly targeting pages
    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    top_cm = (float(font_cfg.get("docxTopMarTw", 680)) / 567.0) if is_tight else 1.2
    bot_cm = (float(font_cfg.get("docxBotMarTw", 680)) / 567.0) if is_tight else 1.2
    h_cm = (float(font_cfg.get("docxMarTw", 680)) / 567.0) if is_tight else 1.25
    foot_cm = (float(font_cfg.get("docxFooterTw", 300)) / 567.0) if is_tight else 0.53
    sec.top_margin = Cm(top_cm)
    sec.bottom_margin = Cm(bot_cm)
    sec.right_margin = Cm(h_cm)
    sec.left_margin = Cm(h_cm)
    sec.header_distance = Cm(foot_cm)
    sec.footer_distance = Cm(foot_cm)

    sect_pr = sec._sectPr
    bdr_sp = int(font_cfg.get("docxBorderSpace", 18))
    # Apply double page border (thinThickSmallGap / thickThinSmallGap) in valid schema position right after pgMar
    pg_borders = parse_xml(
        f'<w:pgBorders {nsdecls("w")} w:offsetFrom="page">'
        f'<w:top w:val="thinThickSmallGap" w:sz="24" w:space="{bdr_sp}" w:color="000000"/>'
        f'<w:left w:val="thinThickSmallGap" w:sz="24" w:space="{bdr_sp}" w:color="000000"/>'
        f'<w:bottom w:val="thickThinSmallGap" w:sz="24" w:space="{bdr_sp}" w:color="000000"/>'
        f'<w:right w:val="thinThickSmallGap" w:sz="24" w:space="{bdr_sp}" w:color="000000"/>'
        f'</w:pgBorders>'
    )
    old_pgb = sect_pr.find(qn("w:pgBorders"))
    if old_pgb is not None:
        sect_pr.remove(old_pgb)
    pg_mar = sect_pr.find(qn("w:pgMar"))
    if pg_mar is not None:
        pg_mar.addnext(pg_borders)
    else:
        sect_pr.insert(0, pg_borders)

    if sect_pr.find(qn("w:bidi")) is None:
        sect_pr.append(OxmlElement("w:bidi"))

    # Configure Normal style for Arabic RTL
    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Traditional Arabic"
    normal_style.font.size = Pt(13)
    rpr_style = normal_style._element.get_or_add_rPr()
    rfonts_style = rpr_style.find(qn("w:rFonts"))
    if rfonts_style is None:
        rfonts_style = OxmlElement("w:rFonts")
        rpr_style.insert(0, rfonts_style)
    rfonts_style.set(qn("w:ascii"), "Traditional Arabic")
    rfonts_style.set(qn("w:hAnsi"), "Traditional Arabic")
    rfonts_style.set(qn("w:cs"), "Traditional Arabic")

    def set_p_rtl(p, align=WD_ALIGN_PARAGRAPH.RIGHT, space_before=1, space_after=1, line_spacing=1.12, keep_together=False, keep_next=False):
        p.alignment = align
        pf = p.paragraph_format
        pf.space_before = Pt(space_before)
        pf.space_after = Pt(space_after)
        if font_cfg.get("strictScaled") and float(font_cfg.get("docxLineTw") or 0) > 0:
            eff_ls = float(font_cfg["docxLineTw"]) / 240.0
            pf.line_spacing = min(line_spacing, eff_ls) if float(font_cfg.get("scale", 1.0)) < 1.0 else max(line_spacing, eff_ls)
        else:
            pf.line_spacing = line_spacing
        pf.keep_together = keep_together
        pf.keep_with_next = keep_next
        ppr = p._p.get_or_add_pPr()
        if ppr.find(qn("w:bidi")) is None:
            ppr.append(OxmlElement("w:bidi"))

    def add_tiny_spacer(parent_doc, pt_h=2.0):
        p = parent_doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = Pt(max(0.5, float(pt_h)))
        r = p.add_run("")
        r.font.size = Pt(1)
        ppr = p._p.get_or_add_pPr()
        if ppr.find(qn("w:bidi")) is None:
            ppr.append(OxmlElement("w:bidi"))
        return p

    def _create_single_run(p, text_str, size_val, bold_val, is_sup=False, is_sub=False, color_val=None, font_val="Traditional Arabic", is_ltr=False, italic_val=False, apply_math_font=False, is_math_span=False):
        clean = format_stage_digits(text_str, is_sec=is_sec)
        use_math_cfg = apply_math_font and (font_cfg["mathFontScope"] == "all" or is_math_span or is_ltr or is_sup or is_sub)
        if use_math_cfg and font_cfg["mathFontScope"] == "all":
            eff_size = max(7.0, float(font_cfg["mathFontSize"]))
        elif use_math_cfg and font_cfg.get("strictScaled") and float(font_cfg.get("scale", 1.0)) < 1.0:
            eff_size = max(7.0, round((size_val + float(font_cfg.get("baseSizeDelta", 0.0))) * f_scale * 2.0) / 2.0)
        elif use_math_cfg and font_cfg["sizeDelta"]:
            eff_size = max(7.0, size_val + font_cfg["sizeDelta"])
        elif font_cfg.get("strictScaled"):
            eff_size = max(7.0, round(size_val * f_scale * 2.0) / 2.0)
        else:
            eff_size = size_val
        eff_bold = bool(bold_val or (use_math_cfg and font_cfg["isBold"]))
        eff_italic = bool(italic_val or (use_math_cfg and font_cfg["isItalic"]))
        ascii_font = font_val
        cs_font = font_val
        if use_math_cfg and font_cfg["mathFont"] != "auto":
            chosen = "Cambria Math" if font_cfg["mathFont"] == "KaTeX_Main" else font_cfg["mathFont"]
            is_latin_math = font_cfg["mathFont"] in ("Cambria Math", "Times New Roman", "KaTeX_Main")
            ascii_font = chosen
            if not is_latin_math:
                cs_font = chosen

        run = p.add_run(clean)
        run.bold = eff_bold
        run.italic = eff_italic
        run.font.name = ascii_font
        run.font.size = Pt(eff_size)
        if color_val:
            run.font.color.rgb = color_val
        if is_sup:
            run.font.superscript = True
        elif is_sub:
            run.font.subscript = True
        rpr = run._r.get_or_add_rPr()
        rfonts = rpr.find(qn("w:rFonts"))
        if rfonts is None:
            rfonts = OxmlElement("w:rFonts")
            rpr.insert(0, rfonts)
        rfonts.set(qn("w:ascii"), ascii_font)
        rfonts.set(qn("w:hAnsi"), ascii_font)
        rfonts.set(qn("w:cs"), cs_font)
        if not is_ltr and rpr.find(qn("w:rtl")) is None:
            rpr.append(OxmlElement("w:rtl"))
        sz_val = str(int(round(eff_size * 2)))
        for tag in ("w:sz", "w:szCs"):
            el = rpr.find(qn(tag))
            if el is None:
                el = OxmlElement(tag)
                rpr.append(el)
            el.set(qn("w:val"), sz_val)
        if is_sup or is_sub:
            vert = rpr.find(qn("w:vertAlign"))
            if vert is None:
                vert = OxmlElement("w:vertAlign")
                rpr.append(vert)
            vert.set(qn("w:val"), "superscript" if is_sup else "subscript")
        if eff_bold:
            for tag in ("w:b", "w:bCs"):
                if rpr.find(qn(tag)) is None:
                    rpr.append(OxmlElement(tag))
        if eff_italic:
            for tag in ("w:i", "w:iCs"):
                if rpr.find(qn(tag)) is None:
                    rpr.append(OxmlElement(tag))
        return run

    _PY_SYM_MAP = [
        (r"\\circ(?![A-Za-z])", "°"), (r"\\theta(?![A-Za-z])", "θ"), (r"\\alpha(?![A-Za-z])", "α"),
        (r"\\beta(?![A-Za-z])", "β"), (r"\\gamma(?![A-Za-z])", "γ"), (r"\\lambda(?![A-Za-z])", "λ"),
        (r"\\mu(?![A-Za-z])", "μ"), (r"\\pi(?![A-Za-z])", "π"), (r"\\Delta(?![A-Za-z])", "Δ"),
        (r"\\Omega(?![A-Za-z])", "Ω"), (r"\\infty(?![A-Za-z])", "∞"), (r"\\pm(?![A-Za-z])", "±"),
        (r"\\mp(?![A-Za-z])", "∓"), (r"\\le(?![A-Za-z])", "≤"), (r"\\ge(?![A-Za-z])", "≥"),
        (r"\\ne(?![A-Za-z])", "≠"), (r"\\approx(?![A-Za-z])", "≈"), (r"\\cong(?![A-Za-z])", "≅"),
        (r"\\sim(?![A-Za-z])", "∼"), (r"\\times(?![A-Za-z])", "×"), (r"\\cdot(?![A-Za-z])", "·"),
        (r"\\div(?![A-Za-z])", "÷"), (r"\\measuredangle(?![A-Za-z])", "∡"), (r"\\angle(?![A-Za-z])", "∠"),
        (r"\\triangle(?![A-Za-z])", "△"), (r"\\perp(?![A-Za-z])", "⊥"), (r"\\parallel(?![A-Za-z])", "∥"),
        (r"\\implies(?![A-Za-z])", "⇒"), (r"\\iff(?![A-Za-z])", "⇔"), (r"\\Rightarrow(?![A-Za-z])", "⇒"),
        (r"\\leftrightarrow(?![A-Za-z])", "↔"), (r"\\leftarrow(?![A-Za-z])", "←"),
        (r"\\rightarrow(?![A-Za-z])", "→"), (r"\\to(?![A-Za-z])", "→"),
        (r"\\land(?![A-Za-z])", "∧"), (r"\\lor(?![A-Za-z])", "∨"),
        (r"\\notin(?![A-Za-z])", "∉"), (r"\\in(?![A-Za-z])", "∈"),
        (r"\\subseteq(?![A-Za-z])", "⊆"), (r"\\subset(?![A-Za-z])", "⊂"),
        (r"\\cup(?![A-Za-z])", "∪"), (r"\\cap(?![A-Za-z])", "∩"),
        (r"\\setminus(?![A-Za-z])", " \\ "), (r"\\varnothing(?![A-Za-z])", "∅"), (r"\\emptyset(?![A-Za-z])", "∅"),
        (r"\\mid(?![A-Za-z])", "|"), (r"\\lfloor(?![A-Za-z])", "⌊"), (r"\\rfloor(?![A-Za-z])", "⌋"),
        (r"\\(?:ldots|cdots|dots)(?![A-Za-z])", "…"), (r"\\%", "%"),
    ]

    def _py_latex_to_unicode(tex):
        s = str(tex or "").strip()
        s = re.sub(r"\\text\{([^{}]*)\}", r"\1", s)
        s = re.sub(r"\\mathbb\{([A-Za-z])\}", lambda m: {"R": "ℝ", "N": "ℕ", "Z": "ℤ", "Q": "ℚ", "C": "ℂ"}.get(m.group(1), m.group(1)), s)
        s = re.sub(r"\\(?:left|right)\s*", "", s)
        s = re.sub(r"\\[,;:!]", " ", s)
        s = re.sub(r"\\overline\s*\{([^{}]+)\}", lambda m: "".join(c if c == " " else (c + "\u0304") for c in m.group(1).strip()), s)
        s = re.sub(r"\\(?:overrightarrow|vec)\s*\{([^{}]+)\}", lambda m: m.group(1).strip() + "\u20D7", s)
        for _ in range(4):
            s = re.sub(r"\\sqrt\[([^\[\]]+)\]\{([^{}]+)\}", lambda m: f"{m.group(1)}√({m.group(2)})", s)
            s = re.sub(r"\\sqrt\{([^{}]+)\}", lambda m: f"√({m.group(1)})", s)
            s = re.sub(r"\\d?frac\{([^{}]+)\}\{([^{}]+)\}", lambda m: f"({m.group(1).strip()})/({m.group(2).strip()})", s)
        for pat, rep in _PY_SYM_MAP:
            s = re.sub(pat, rep, s)
        s = re.sub(r"\\(sin|cos|tan|sec|csc|cot|log|ln|lim|det)\b", r" \1", s)
        s = re.sub(r"\^\s*°|\^\{\s*°\s*\}", "°", s)
        s = re.sub(r"[{}]", "", s)
        s = re.sub(r"\s+", " ", s).strip()
        return f"\u200E{s}\u200E" if is_sec else format_stage_digits(s, is_sec=False)

    def add_ar_run(p, text, size=13, bold=False, color=None, font_name="Traditional Arabic", is_ltr=False, apply_math_font=False, is_math_span=False):
        if not text:
            return None
        text_str = str(text)
        if "$" in text_str or "\\(" in text_str or "\\[" in text_str:
            def _wrap_py_tex(m):
                conv = _py_latex_to_unicode(m.group(1))
                return f'<span class="sec-math ltr-math" dir="ltr">{conv}</span>' if is_sec else conv
            text_str = re.sub(r"\$\$([\s\S]+?)\$\$", _wrap_py_tex, text_str)
            text_str = re.sub(r"\\\[([\s\S]+?)\\\]", _wrap_py_tex, text_str)
            text_str = re.sub(r"\\\(([\s\S]+?)\\\)", _wrap_py_tex, text_str)
            text_str = re.sub(r"(?<!\\)\$([^$]+?)\$", _wrap_py_tex, text_str)
        if is_sec:
            text_str = re.sub(r"([0-9A-Za-z\)])°(?!\u200E)", "\\1°\u200E", text_str)
        # Convert .ar-mixed and .ar-frac spans into clean text before parsing scripts
        text_str = re.sub(
            r'<span class="ar-mixed"[^>]*>\s*<span class="ar-frac"[^>]*><span class="ar-frac-num">([\s\S]*?)</span><span class="ar-frac-den">([\s\S]*?)</span></span>\s*<span class="ar-mixed-whole">([\s\S]*?)</span>\s*</span>',
            lambda mm: f'{mm.group(1).strip()}/{mm.group(2).strip()}\u200F {mm.group(3).strip()}',
            text_str,
        )
        text_str = re.sub(
            r'<span class="ar-frac"><span class="ar-frac-num">([\s\S]*?)</span><span class="ar-frac-den">([\s\S]*?)</span></span>',
            lambda fm: f'({fm.group(1)})/({fm.group(2)})',
            text_str,
        )
        if not is_sec and "/" in text_str:
            east_txt = format_stage_digits(text_str, is_sec=False)
            def _repl_mixed_docx(m):
                before = east_txt[:m.start()]
                if re.search(r'[٠-٩٫□]\s*/\s*$', before):
                    return m.group(0)
                w, n, d = m.group(1), m.group(2), m.group(3)
                if re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', w) or re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', n) or re.match(r'^(?:١٤|١٩|٢٠)[٠-٩]{2}$', d):
                    return m.group(0)
                return f'{n}/{d}\u200F {w}'
            text_str = re.sub(
                r'([٠-٩]+)(?:\s+[وي]|\s+)\s*([٠-٩]+(?:٫[٠-٩]+)?|□)\s*/\s*([٠-٩]+(?:٫[٠-٩]+)?|□)(?![٠-٩٫/])',
                _repl_mixed_docx,
                east_txt,
            )

        # If secondary LTR math wrapper is present, split and emit math inner spans in LTR Times New Roman
        math_wrap_pat = re.compile(r'<span class="(sec-math|ltr-math)"[^>]*>([\s\S]*?)</span>')
        if math_wrap_pat.search(text_str):
            last_end = 0
            last_run = None
            for wm in math_wrap_pat.finditer(text_str):
                if wm.start() > last_end:
                    seg = text_str[last_end:wm.start()]
                    if seg:
                        last_run = add_ar_run(p, seg, size=size, bold=bold, color=color, font_name=font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=is_math_span)
                inner_math = wm.group(2)
                if is_sec:
                    last_run = add_ar_run(p, inner_math, size=max(10.5, size - 1), bold=bold, color=color, font_name="Times New Roman", is_ltr=True, apply_math_font=apply_math_font, is_math_span=True)
                else:
                    last_run = add_ar_run(p, inner_math, size=size, bold=bold, color=color, font_name=font_name, is_ltr=False, apply_math_font=apply_math_font, is_math_span=True)
                last_end = wm.end()
            if last_end < len(text_str):
                seg = text_str[last_end:]
                if seg:
                    last_run = add_ar_run(p, seg, size=size, bold=bold, color=color, font_name=font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=is_math_span)
            return last_run

        script_pat = re.compile(
            r'<span class="ar-pow"><span class="ar-base">([\s\S]*?)</span><sup class="ar-exp">([\s\S]*?)</sup></span>'
            r'|<span class="sec-pow"[^>]*>([\s\S]*?)<sup[^>]*>([\s\S]*?)</sup></span>'
            r'|<span class="(ar-sub|sec-sub)"[^>]*>([\s\S]*?)</span>'
            r'|<sup[^>]*>([\s\S]*?)</sup>'
            r'|<sub[^>]*>([\s\S]*?)</sub>'
        )
        if not script_pat.search(text_str):
            cleaned_plain = re.sub(r'<[^>]+>', '', text_str)
            if not cleaned_plain:
                return None
            return _create_single_run(p, cleaned_plain, size, bold, False, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=is_math_span)

        last_end = 0
        last_run = None
        for m in script_pat.finditer(text_str):
            if m.start() > last_end:
                seg = re.sub(r'<[^>]+>', '', text_str[last_end:m.start()])
                if seg:
                    last_run = _create_single_run(p, seg, size, bold, False, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=is_math_span)
            if m.group(1) is not None:
                _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(1)), size, bold, False, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
                last_run = _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(2)), max(6.5, round(size * 0.62)), bold, True, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
            elif m.group(3) is not None:
                _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(3)), size, bold, False, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
                last_run = _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(4)), max(6.5, round(size * 0.62)), bold, True, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
            elif m.group(6) is not None:
                last_run = _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(6)), max(6.5, round(size * 0.62)), bold, False, True, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
            elif m.group(7) is not None:
                last_run = _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(7)), max(6.5, round(size * 0.62)), bold, True, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
            elif m.group(8) is not None:
                last_run = _create_single_run(p, re.sub(r'<[^>]+>', '', m.group(8)), max(6.5, round(size * 0.62)), bold, False, True, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=True)
            last_end = m.end()
        if last_end < len(text_str):
            seg = re.sub(r'<[^>]+>', '', text_str[last_end:])
            if seg:
                last_run = _create_single_run(p, seg, size, bold, False, False, color, font_name, is_ltr=is_ltr, apply_math_font=apply_math_font, is_math_span=is_math_span)
        return last_run

    def add_q_run(p, text, size=12, bold=False, color=None, font_name="Traditional Arabic", is_ltr=False):
        return add_ar_run(p, text, size=size, bold=bold, color=color, font_name=font_name, is_ltr=is_ltr, apply_math_font=True)

    def set_table_rtl(tbl, borders=True, border_color="000000", col_widths_cm=None, outer_sz="6", inner_sz="4"):
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        tbl.autofit = False
        tbl_pr = tbl._tbl.tblPr
        if tbl_pr.find(qn("w:bidiVisual")) is None:
            tbl_pr.append(OxmlElement("w:bidiVisual"))
        if col_widths_cm:
            total_dxa = int(round(sum(col_widths_cm) * 567.0))
            old_w = tbl_pr.find(qn("w:tblW"))
            if old_w is not None:
                tbl_pr.remove(old_w)
            tbl_pr.append(parse_xml(f'<w:tblW {nsdecls("w")} w:w="{total_dxa}" w:type="dxa"/>'))
            old_lay = tbl_pr.find(qn("w:tblLayout"))
            if old_lay is not None:
                tbl_pr.remove(old_lay)
            tbl_pr.append(parse_xml(f'<w:tblLayout {nsdecls("w")} w:type="fixed"/>'))
            tbl_grid = tbl._tbl.find(qn("w:tblGrid"))
            if tbl_grid is not None:
                tbl._tbl.remove(tbl_grid)
            grid_cols = "".join(f'<w:gridCol w:w="{int(round(w * 567.0))}"/>' for w in col_widths_cm)
            tbl._tbl.insert(1, parse_xml(f'<w:tblGrid {nsdecls("w")}>{grid_cols}</w:tblGrid>'))

        if borders:
            b_xml = (
                f'<w:tblBorders {nsdecls("w")}>'
                f'<w:top w:val="single" w:sz="{outer_sz}" w:space="0" w:color="{border_color}"/>'
                f'<w:bottom w:val="single" w:sz="{outer_sz}" w:space="0" w:color="{border_color}"/>'
                f'<w:left w:val="single" w:sz="{outer_sz}" w:space="0" w:color="{border_color}"/>'
                f'<w:right w:val="single" w:sz="{outer_sz}" w:space="0" w:color="{border_color}"/>'
                f'<w:insideH w:val="single" w:sz="{inner_sz}" w:space="0" w:color="{border_color}"/>'
                f'<w:insideV w:val="single" w:sz="{inner_sz}" w:space="0" w:color="{border_color}"/>'
                f"</w:tblBorders>"
            )
        else:
            b_xml = (
                f'<w:tblBorders {nsdecls("w")}>'
                '<w:top w:val="none"/><w:bottom w:val="none"/>'
                '<w:left w:val="none"/><w:right w:val="none"/>'
                '<w:insideH w:val="none"/><w:insideV w:val="none"/>'
                "</w:tblBorders>"
            )
        old_b = tbl_pr.find(qn("w:tblBorders"))
        if old_b is not None:
            tbl_pr.remove(old_b)
        tbl_pr.append(parse_xml(b_xml))

    def set_cell_width_dxa(cell, width_cm):
        cell.width = Cm(width_cm)
        tc_pr = cell._tc.get_or_add_tcPr()
        old_w = tc_pr.find(qn("w:tcW"))
        if old_w is not None:
            tc_pr.remove(old_w)
        tc_pr.append(parse_xml(f'<w:tcW {nsdecls("w")} w:w="{int(round(width_cm * 567.0))}" w:type="dxa"/>'))

    def set_cell_shading(cell, fill_hex):
        tc_pr = cell._tc.get_or_add_tcPr()
        old = tc_pr.find(qn("w:shd"))
        if old is not None:
            tc_pr.remove(old)
        tc_pr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))

    def set_cell_margins(cell, top=55, bottom=55, left=80, right=80):
        tc_pr = cell._tc.get_or_add_tcPr()
        old = tc_pr.find(qn("w:tcMar"))
        if old is not None:
            tc_pr.remove(old)
        tc_pr.append(parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            '</w:tcMar>'
        ))

    def set_cell_borders(cell, top=None, bottom=None, left=None, right=None):
        tc_pr = cell._tc.get_or_add_tcPr()
        old = tc_pr.find(qn("w:tcBorders"))
        if old is not None:
            tc_pr.remove(old)
        parts_b = []
        for side, spec in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
            if spec == "none":
                parts_b.append(f'<w:{side} w:val="none"/>')
            elif isinstance(spec, tuple):
                sz, color = spec
                parts_b.append(f'<w:{side} w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>')
        if parts_b:
            tc_pr.append(parse_xml(f'<w:tcBorders {nsdecls("w")}>{"".join(parts_b)}</w:tcBorders>'))

    def set_vmerge(top_cell, bot_cell):
        tp = top_cell._tc.get_or_add_tcPr()
        bp = bot_cell._tc.get_or_add_tcPr()
        for el_pr in (tp, bp):
            old_v = el_pr.find(qn("w:vMerge"))
            if old_v is not None:
                el_pr.remove(old_v)
        tp.append(parse_xml(f'<w:vMerge {nsdecls("w")} w:val="restart"/>'))
        bp.append(parse_xml(f'<w:vMerge {nsdecls("w")}/>'))

    def add_picture_fit(paragraph_or_container, img_bytes, max_width_cm=8.5, max_height_cm=4.2, is_paragraph=False):
        if not img_bytes:
            return
        try:
            from PIL import Image as PILImage
            with PILImage.open(io.BytesIO(img_bytes)) as im:
                w_px, h_px = im.size
        except Exception:
            w_px, h_px = (400, 220)
        if w_px <= 0 or h_px <= 0:
            w_px, h_px = (400, 220)
        cm_per_px = 2.54 / 96.0
        nat_w = w_px * cm_per_px
        nat_h = h_px * cm_per_px
        scale = min(max_width_cm / max(nat_w, 0.1), max_height_cm / max(nat_h, 0.1), 1.0)
        final_w = max(0.8, nat_w * scale)
        final_h = max(0.4, nat_h * scale)
        if is_paragraph:
            run_img = paragraph_or_container.add_run()
            run_img.add_picture(io.BytesIO(img_bytes), width=Cm(final_w), height=Cm(final_h))
        else:
            p_img = paragraph_or_container.add_paragraph()
            set_p_rtl(p_img, WD_ALIGN_PARAGRAPH.CENTER, space_before=3, space_after=2, keep_together=True)
            run_img = p_img.add_run()
            run_img.add_picture(io.BytesIO(img_bytes), width=Cm(final_w), height=Cm(final_h))

    def add_question_image_docx(container, q_obj, max_width_cm=9.0, max_height_cm=4.4):
        src = (q_obj or {}).get("image") or ""
        img_bytes, _ = resolve_image_bytes(src)
        if not img_bytes:
            return
        add_picture_fit(container, img_bytes, max_width_cm=max_width_cm, max_height_cm=max_height_cm, is_paragraph=False)
        cap = (q_obj or {}).get("imageCaption") or ""
        if cap:
            p_cap = container.add_paragraph()
            set_p_rtl(p_cap, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=2)
            add_ar_run(p_cap, cap, size=10, bold=False, color=MUTED)

    def prevent_row_split(row):
        tr_pr = row._tr.get_or_add_trPr()
        if tr_pr.find(qn("w:cantSplit")) is None:
            tr_pr.append(OxmlElement("w:cantSplit"))

    def set_tbl_header(row):
        tr_pr = row._tr.get_or_add_trPr()
        if tr_pr.find(qn("w:tblHeader")) is None:
            tr_pr.append(OxmlElement("w:tblHeader"))

    total_marks = _compute_total_marks_py(questions, options)
    total_marks_str = format_num_clean(total_marks, is_sec=is_sec)

    BLACK = RGBColor(0x00, 0x00, 0x00)
    NAVY = RGBColor(0x1E, 0x3A, 0x8A)
    DARK = RGBColor(0x0F, 0x17, 0x2A)
    MUTED = RGBColor(0x47, 0x55, 0x69)
    GREEN = RGBColor(0x04, 0x78, 0x57)

    # ---- 1. Top Decorative Ribbon + Official 3-Col or Custom Full Header + Green Line ----
    include_header = bool(header.get("includeHeader", True))
    include_ribbons = bool(header.get("includeRibbons", True))
    include_moe_logo = bool(header.get("includeMoeLogo", True))
    include_student_box = bool(header.get("includeStudentBox", True))
    custom_full_hdr = (header.get("customFullHeaderDataUrl") or "").strip()

    content_w_cm = round((21.0 - 2.0 * h_cm) - 0.1, 2)
    if include_ribbons and os.path.isfile(TOP_RIBBON_PATH):
        with open(TOP_RIBBON_PATH, "rb") as f:
            top_rib_bytes = f.read()
        p_rib_top = doc.add_paragraph()
        set_p_rtl(p_rib_top, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=max(0.5, round(2 * hdr_s, 1)), line_spacing=1.0)
        add_picture_fit(p_rib_top, top_rib_bytes, max_width_cm=content_w_cm, max_height_cm=max(0.45, round(0.95 * hdr_s, 2)), is_paragraph=True)

    full_hdr_bytes, _ = resolve_image_bytes(custom_full_hdr) if (include_header and custom_full_hdr) else (None, None)
    hdr_mar_t = max(10, int(round(30 * hdr_s)))
    hdr_mar_b = max(18, int(round(55 * hdr_s)))
    if not include_header:
        pass
    elif full_hdr_bytes:
        p_ch = doc.add_paragraph()
        set_p_rtl(p_ch, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=max(1, round(3 * hdr_s, 1)), line_spacing=1.0)
        add_picture_fit(p_ch, full_hdr_bytes, max_width_cm=content_w_cm, max_height_cm=max(1.5, round(3.1 * hdr_s, 2)), is_paragraph=True)
    else:
        hdr_widths = [6.6, 7.2, 4.7]
        hdr_tbl = doc.add_table(rows=1, cols=3)
        set_table_rtl(hdr_tbl, borders=False, col_widths_cm=hdr_widths)
        prevent_row_split(hdr_tbl.rows[0])
        for idx, w in enumerate(hdr_widths):
            cell = hdr_tbl.rows[0].cells[idx]
            set_cell_width_dxa(cell, w)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell, top=hdr_mar_t, bottom=hdr_mar_b, left=60, right=60)
            set_cell_borders(cell, top="none", left="none", right="none", bottom=("18", "3F9E35"))

        # Right cell (index 0 in RTL bidiVisual): Ministry / District / School Company / School / Stage
        c_right = hdr_tbl.rows[0].cells[0]
        hdr_right_lines = [
            (header.get("ministry") if header.get("ministry") is not None else "المملكة العربية السعودية", 12, True),
            (header.get("district") if header.get("district") is not None else "الإدارة العامة للتعليم بمحافظة جدة", 11.5, True),
            (header.get("schoolCompany") or "", 11.5, True),
            (header.get("school") if header.get("school") is not None else "منصة الرائد التعليمية", 11.5, True),
            (header.get("stage") or "", 11.5, True),
        ]
        non_empty_lines = [ln for ln in hdr_right_lines if (ln[0] or "").strip()]
        for li, (ltxt, lsz, lbold) in enumerate(non_empty_lines):
            p_ln = c_right.paragraphs[0] if li == 0 else c_right.add_paragraph()
            set_p_rtl(p_ln, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=max(0, round(1 * hdr_s, 1)), line_spacing=1.06)
            add_ar_run(p_ln, ltxt, size=max(7.5, round(lsz * hdr_s * 2) / 2.0), bold=lbold, color=BLACK)

        # Center cell (index 1): MOE logo + Exam Title + Metadata
        c_mid = hdr_tbl.rows[0].cells[1]
        p_m = c_mid.paragraphs[0]
        set_p_rtl(p_m, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=max(0.5, round(2 * hdr_s, 1)), line_spacing=1.04)
        if include_moe_logo and os.path.isfile(MOE_LOGO_PATH):
            with open(MOE_LOGO_PATH, "rb") as f:
                add_picture_fit(p_m, f.read(), max_width_cm=max(2.4, round(4.2 * hdr_s, 2)), max_height_cm=max(0.75, round(1.45 * hdr_s, 2)), is_paragraph=True)
            p_m_title = c_mid.add_paragraph()
        else:
            p_m_title = p_m
        set_p_rtl(p_m_title, WD_ALIGN_PARAGRAPH.CENTER, space_before=0.5, space_after=0.5, line_spacing=1.06)
        add_ar_run(p_m_title, header.get("examTitle") if header.get("examTitle") is not None else "اختبار مادة الرياضيات", size=max(8.5, round(13.5 * hdr_s * 2) / 2.0), bold=True, color=BLACK)
        p_m_sub1 = c_mid.add_paragraph()
        set_p_rtl(p_m_sub1, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0.5, line_spacing=1.05)
        subj_v = header.get("subject") if header.get("subject") is not None else "الرياضيات"
        term_v = header.get("term") if header.get("term") is not None else "الأول"
        add_ar_run(p_m_sub1, f"المادة: {subj_v}  |  الصف: {header.get('grade', '')}  |  الفصل: {term_v}", size=max(7.5, round(11 * hdr_s * 2) / 2.0), bold=True, color=DARK)
        p_m_sub2 = c_mid.add_paragraph()
        set_p_rtl(p_m_sub2, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, line_spacing=1.05)
        default_year = "1448 هـ" if is_sec else "١٤٤٨ هـ"
        default_duration = "45 دقيقة" if is_sec else "٤٥ دقيقة"
        yr_v = header.get("year") if header.get("year") is not None else default_year
        dur_v = header.get("duration") if header.get("duration") is not None else default_duration
        date_v = (header.get("examDate") or "").strip()
        date_seg = f"  |  التاريخ: {date_v}" if date_v else ""
        add_ar_run(p_m_sub2, f"العام الدراسي: {yr_v}  |  الزمن: {dur_v}{date_seg}", size=max(7.5, round(11 * hdr_s * 2) / 2.0), bold=False, color=MUTED)

        # Left cell (index 2 in RTL bidiVisual): Custom or Default School Logo
        c_left = hdr_tbl.rows[0].cells[2]
        p_l = c_left.paragraphs[0]
        set_p_rtl(p_l, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, line_spacing=1.0)
        if include_logo:
            custom_logo = (header.get("customLogoDataUrl") or "").strip()
            logo_bytes = None
            if custom_logo:
                logo_bytes, _ = resolve_image_bytes(custom_logo)
            if not logo_bytes and os.path.isfile(LOGO_PATH):
                with open(LOGO_PATH, "rb") as f:
                    logo_bytes = f.read()
            if logo_bytes:
                add_picture_fit(p_l, logo_bytes, max_width_cm=max(2.2, round(4.1 * hdr_s, 2)), max_height_cm=max(1.0, round(2.2 * hdr_s, 2)), is_paragraph=True)

    # ---- 2. Student Info + Total Score Box (2 rows x 3 cols, exact .doc layout) ----
    stu_mar = min(45, max(14, pad_tw))
    if include_student_box:
        add_tiny_spacer(doc, max(1.0, round(2.5 * hdr_s, 1)))

        stu_widths = [2.8, 12.2, 3.5]
        stu_tbl = doc.add_table(rows=2, cols=3)
        set_table_rtl(stu_tbl, borders=True, border_color="000000", col_widths_cm=stu_widths, outer_sz="6", inner_sz="4")
        for r_idx in range(2):
            prevent_row_split(stu_tbl.rows[r_idx])
            for c_idx, w in enumerate(stu_widths):
                cell = stu_tbl.rows[r_idx].cells[c_idx]
                set_cell_width_dxa(cell, w)
                cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                set_cell_margins(cell, top=stu_mar, bottom=stu_mar, left=70, right=70)

        set_cell_shading(stu_tbl.rows[0].cells[0], "F2F2F2")
        p_s00 = stu_tbl.rows[0].cells[0].paragraphs[0]
        set_p_rtl(p_s00, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_s00, "اسم الطالب", size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        p_s01 = stu_tbl.rows[0].cells[1].paragraphs[0]
        set_p_rtl(p_s01, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
        add_ar_run(p_s01, "." * 82, size=max(7.5, round(11 * hdr_s * 2) / 2.0), bold=False, color=MUTED)

        set_cell_shading(stu_tbl.rows[0].cells[2], "F2F2F2")
        p_s02 = stu_tbl.rows[0].cells[2].paragraphs[0]
        set_p_rtl(p_s02, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_s02, "الدرجة الكلية", size=max(8.0, round(11.5 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        set_cell_shading(stu_tbl.rows[1].cells[0], "F2F2F2")
        p_s10 = stu_tbl.rows[1].cells[0].paragraphs[0]
        set_p_rtl(p_s10, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_s10, "الصف", size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        p_s11 = stu_tbl.rows[1].cells[1].paragraphs[0]
        set_p_rtl(p_s11, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
        add_ar_run(p_s11, f"{header.get('grade', '')}   /   (          )", size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        p_s12 = stu_tbl.rows[1].cells[2].paragraphs[0]
        set_p_rtl(p_s12, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_s12, f"          /  {total_marks_str}", size=max(8.5, round(13 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

    instructions = (header.get("instructions") or "").strip()
    if instructions:
        p_ins = doc.add_paragraph()
        set_p_rtl(p_ins, WD_ALIGN_PARAGRAPH.RIGHT, space_before=3, space_after=2)
        add_ar_run(p_ins, "تعليمات: ", size=11.5, bold=True, color=NAVY)
        add_ar_run(p_ins, instructions, size=11.5, bold=False, color=MUTED)

    # ---- 3. Question Sections (matching exact .doc tables for ANY count of questions) ----
    global_q_num = 0
    flat_cursor = 0

    for sec_obj in sections:
        sec_items = sec_obj["items"]
        sec_start_flat = flat_cursor
        if sec_items and sec_start_flat in docx_break_indices:
            doc.add_page_break()
        sec_marks = _compute_total_marks_py(sec_items, options)
        sec_marks_str = format_num_clean(sec_marks, is_sec=is_sec)
        sec_q_num = 0

        # Section title + 2-row right-to-left Score Box on left
        sec_hdr_widths = [15.0, 3.5]
        sec_hdr_tbl = doc.add_table(rows=2, cols=2)
        set_table_rtl(sec_hdr_tbl, borders=False, col_widths_cm=sec_hdr_widths)
        sec_mar = min(35, max(12, pad_tw))
        for r_i in range(2):
            prevent_row_split(sec_hdr_tbl.rows[r_i])
            for c_i, w in enumerate(sec_hdr_widths):
                c = sec_hdr_tbl.rows[r_i].cells[c_i]
                set_cell_width_dxa(c, w)
                c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                set_cell_margins(c, top=sec_mar, bottom=sec_mar, left=55, right=55)

        set_vmerge(sec_hdr_tbl.rows[0].cells[0], sec_hdr_tbl.rows[1].cells[0])
        set_cell_borders(sec_hdr_tbl.rows[0].cells[0], top="none", bottom="none", left="none", right="none")
        set_cell_borders(sec_hdr_tbl.rows[1].cells[0], top="none", bottom="none", left="none", right="none")
        set_p_rtl(sec_hdr_tbl.rows[1].cells[0].paragraphs[0], WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
        p_st = sec_hdr_tbl.rows[0].cells[0].paragraphs[0]
        set_p_rtl(p_st, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0, keep_next=True)
        add_ar_run(p_st, sec_obj["title"], size=max(8.5, round(13.5 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        c_sb_top = sec_hdr_tbl.rows[0].cells[1]
        set_cell_shading(c_sb_top, "F2F2F2")
        set_cell_borders(c_sb_top, top=("6", "000000"), bottom=("4", "000000"), left=("6", "000000"), right=("6", "000000"))
        p_sbt = c_sb_top.paragraphs[0]
        set_p_rtl(p_sbt, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_sbt, "الدرجة", size=max(8.0, round(11 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        c_sb_bot = sec_hdr_tbl.rows[1].cells[1]
        set_cell_borders(c_sb_bot, top=("4", "000000"), bottom=("6", "000000"), left=("6", "000000"), right=("6", "000000"))
        p_sbb = c_sb_bot.paragraphs[0]
        set_p_rtl(p_sbb, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
        add_ar_run(p_sbb, f"          /  {sec_marks_str}", size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

        add_tiny_spacer(doc, max(1.0, round(2.2 * hdr_s, 1)))

        for run_grp in _split_type_runs(sec_items):
            rtype = run_grp["type"]
            full_ritems = run_grp["items"]
            for ritems, chunk_breaks in _split_run_by_breaks(full_ritems, flat_cursor, sec_start_flat, docx_break_indices):
                if chunk_breaks:
                    doc.add_page_break()
                if rtype == "mcq":
                    # 9-column .doc MCQ Table: Num(1.0) + 4x[Letter(0.85) + Text(3.525)] = 18.5 cm
                    mcq_widths = [1.0, 0.85, 3.525, 0.85, 3.525, 0.85, 3.525, 0.85, 3.525]
                    mcq_tbl = doc.add_table(rows=2 * len(ritems), cols=9)
                    set_table_rtl(mcq_tbl, borders=True, border_color="000000", col_widths_cm=mcq_widths, outer_sz="6", inner_sz="4")

                    for idx_in_run, q in enumerate(ritems):
                        global_q_num += 1
                        sec_q_num += 1
                        r0 = mcq_tbl.rows[2 * idx_in_run]
                        r1 = mcq_tbl.rows[2 * idx_in_run + 1]
                        prevent_row_split(r0)
                        prevent_row_split(r1)

                        for ci, w in enumerate(mcq_widths):
                            set_cell_width_dxa(r0.cells[ci], w)
                            set_cell_width_dxa(r1.cells[ci], w)

                        # Merge col 0 vertically across prompt + options
                        set_vmerge(r0.cells[0], r1.cells[0])
                        r0.cells[0].vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                        set_cell_margins(r0.cells[0], top=pad_tw, bottom=pad_tw, left=40, right=40)
                        set_cell_margins(r1.cells[0], top=pad_tw, bottom=pad_tw, left=40, right=40)
                        set_p_rtl(r1.cells[0].paragraphs[0], WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
                        p_num = r0.cells[0].paragraphs[0]
                        set_p_rtl(p_num, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, keep_next=True)
                        add_q_run(p_num, format_stage_digits(str(sec_q_num), is_sec), size=12.5, bold=True, color=BLACK)

                        # Merge cols 1..8 horizontally on prompt row and shade #F2F2F2
                        prompt_cell = r0.cells[1].merge(r0.cells[8])
                        set_cell_width_dxa(prompt_cell, sum(mcq_widths[1:]))
                        set_cell_shading(prompt_cell, "F2F2F2")
                        prompt_cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
                        set_cell_margins(prompt_cell, top=pad_tw, bottom=pad_tw, left=80, right=80)
                        p_q = prompt_cell.paragraphs[0]
                        set_p_rtl(p_q, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0, keep_together=True, keep_next=True)
                        q_text = q.get("q") or q.get("statement") or ""
                        add_q_run(p_q, q_text, size=12.5, bold=True, color=BLACK)
                        add_question_image_docx(prompt_cell, q, max_width_cm=max(3.0, 10.2 * fig_s), max_height_cm=max(1.1, 4.4 * fig_s))

                        # Populate options row: 4 pairs of letter + option text
                        opts = (q.get("options") or [])[:4]
                        while len(opts) < 4:
                            opts.append("")
                        for o_i, opt_val in enumerate(opts):
                            c_let = r1.cells[1 + 2 * o_i]
                            c_val = r1.cells[2 + 2 * o_i]
                            c_let.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                            c_val.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                            set_cell_margins(c_let, top=pad_tw, bottom=pad_tw, left=25, right=25)
                            set_cell_margins(c_val, top=pad_tw, bottom=pad_tw, left=45, right=45)
                            p_l = c_let.paragraphs[0]
                            set_p_rtl(p_l, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
                            add_q_run(p_l, choices[o_i], size=12, bold=True, color=BLACK)
                            p_v = c_val.paragraphs[0]
                            set_p_rtl(p_v, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
                            add_q_run(p_v, opt_val, size=12, bold=False, color=DARK)

                elif rtype == "tf":
                    # 3-column .doc T/F Table: [1.4, 14.5, 2.6] = 18.5 cm
                    tf_widths = [1.4, 14.5, 2.6]
                    tf_tbl = doc.add_table(rows=len(ritems) + 1, cols=3)
                    set_table_rtl(tf_tbl, borders=True, border_color="000000", col_widths_cm=tf_widths, outer_sz="6", inner_sz="4")

                    hdr_row = tf_tbl.rows[0]
                    prevent_row_split(hdr_row)
                    set_tbl_header(hdr_row)
                    for ci, w in enumerate(tf_widths):
                        set_cell_width_dxa(hdr_row.cells[ci], w)
                    merged_tf_hdr = hdr_row.cells[0].merge(hdr_row.cells[2])
                    set_cell_width_dxa(merged_tf_hdr, sum(tf_widths))
                    set_cell_shading(merged_tf_hdr, "F2F2F2")
                    set_cell_margins(merged_tf_hdr, top=pad_tw, bottom=pad_tw, left=70, right=70)
                    p_tfh = merged_tf_hdr.paragraphs[0]
                    set_p_rtl(p_tfh, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, keep_next=True)
                    add_q_run(p_tfh, "ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:", size=12.5, bold=True, color=BLACK)

                    for r_i, q in enumerate(ritems, start=1):
                        global_q_num += 1
                        sec_q_num += 1
                        row = tf_tbl.rows[r_i]
                        prevent_row_split(row)
                        for ci, w in enumerate(tf_widths):
                            c = row.cells[ci]
                            set_cell_width_dxa(c, w)
                            c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                            set_cell_margins(c, top=pad_tw, bottom=pad_tw, left=70, right=70)
                        p0 = row.cells[0].paragraphs[0]
                        set_p_rtl(p0, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
                        add_q_run(p0, format_stage_digits(str(sec_q_num), is_sec), size=12.5, bold=True, color=BLACK)

                        p1 = row.cells[1].paragraphs[0]
                        set_p_rtl(p1, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
                        add_q_run(p1, q.get("statement") or q.get("q") or "", size=12.5, bold=False, color=BLACK)
                        add_question_image_docx(row.cells[1], q, max_width_cm=max(2.6, 6.8 * fig_s), max_height_cm=max(0.95, 3.2 * fig_s))

                        p2 = row.cells[2].paragraphs[0]
                        set_p_rtl(p2, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
                        add_q_run(p2, "(          )", size=12.5, bold=True, color=BLACK)

                elif rtype == "matching":
                    m_letters = MATCH_LETTERS_EN if is_sec else MATCH_LETTERS_AR
                    col_a_hdr = "( A )" if is_sec else "( أ )"
                    col_b_hdr = "( B )" if is_sec else "( ب )"
                    for q in ritems:
                        global_q_num += 1
                        sec_q_num += 1
                        cw = _resolve_matching_col_widths(q, options)
                        total_cm = 18.5
                        m_widths = [
                            round(total_cm * cw["numA"] / 100.0, 2),
                            round(total_cm * cw["colA"] / 100.0, 2),
                            round(total_cm * cw["ans"] / 100.0, 2),
                            round(total_cm * cw["letB"] / 100.0, 2),
                            0.0,
                        ]
                        m_widths[4] = round(max(1.5, total_cm - sum(m_widths[:4])), 2)

                        r_items = q.get("rightItems") or []
                        l_items = q.get("leftItems") or []
                        row_count = max(len(r_items), len(l_items))
                        raw_prompt = (q.get("q") or q.get("statement") or "").strip()
                        has_fig_m = bool(q.get("image") or q.get("fig"))
                        show_sub_prompt = (not group_by_type) or len(ritems) > 1 or has_fig_m or (not _is_default_matching_prompt(raw_prompt))
                        extra_hdr = 1 if show_sub_prompt else 0
                        m_tbl = doc.add_table(rows=row_count + 1 + extra_hdr, cols=5)
                        set_table_rtl(m_tbl, borders=True, border_color="000000", col_widths_cm=m_widths, outer_sz="6", inner_sz="4")

                        if show_sub_prompt:
                            r_prompt = m_tbl.rows[0]
                            prevent_row_split(r_prompt)
                            for ci, w in enumerate(m_widths):
                                set_cell_width_dxa(r_prompt.cells[ci], w)
                            merged_mp = r_prompt.cells[0].merge(r_prompt.cells[4])
                            set_cell_width_dxa(merged_mp, sum(m_widths))
                            set_cell_shading(merged_mp, "F2F2F2")
                            set_cell_margins(merged_mp, top=55, bottom=55, left=80, right=80)
                            p_mp = merged_mp.paragraphs[0]
                            set_p_rtl(p_mp, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0, keep_next=True)
                            prompt_txt = raw_prompt or "صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:"
                            add_q_run(p_mp, f"{format_stage_digits(str(sec_q_num), is_sec)} - {prompt_txt}", size=12, bold=True, color=BLACK)
                            add_question_image_docx(merged_mp, q, max_width_cm=max(3.8, 10.0 * fig_s), max_height_cm=max(1.6, 4.2 * fig_s))

                        r_hdr = m_tbl.rows[extra_hdr]
                        prevent_row_split(r_hdr)
                        for ci, w in enumerate(m_widths):
                            set_cell_width_dxa(r_hdr.cells[ci], w)
                        c_a = r_hdr.cells[0].merge(r_hdr.cells[1])
                        c_ans = r_hdr.cells[2]
                        c_b = r_hdr.cells[3].merge(r_hdr.cells[4])
                        for c_hdr, hdr_w, hdr_lbl in ((c_a, m_widths[0] + m_widths[1], col_a_hdr), (c_ans, m_widths[2], "الإجابة"), (c_b, m_widths[3] + m_widths[4], col_b_hdr)):
                            set_cell_width_dxa(c_hdr, hdr_w)
                            set_cell_shading(c_hdr, "F2F2F2")
                            c_hdr.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                            set_cell_margins(c_hdr, top=pad_tw, bottom=pad_tw, left=45, right=45)
                            p_mh = c_hdr.paragraphs[0]
                            set_p_rtl(p_mh, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, keep_next=True)
                            add_q_run(p_mh, hdr_lbl, size=12, bold=True, color=BLACK, is_ltr=(is_sec and hdr_lbl in (col_a_hdr, col_b_hdr)))

                        for r_i in range(row_count):
                            row = m_tbl.rows[r_i + 1 + extra_hdr]
                            prevent_row_split(row)
                            has_r = r_i < len(r_items)
                            has_l = r_i < len(l_items)
                            b_let = m_letters[r_i] if (has_l and r_i < len(m_letters)) else ""
                            vals = [
                                format_stage_digits(str(r_i + 1), is_sec) if has_r else "",
                                r_items[r_i] if has_r else "",
                                "",
                                b_let,
                                l_items[r_i] if has_l else "",
                            ]
                            for ci, w in enumerate(m_widths):
                                c = row.cells[ci]
                                set_cell_width_dxa(c, w)
                                c.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                                set_cell_margins(c, top=pad_tw, bottom=pad_tw, left=45 if ci in (0, 2, 3) else 60, right=45 if ci in (0, 2, 3) else 60)
                                p_c = c.paragraphs[0]
                                align = WD_ALIGN_PARAGRAPH.CENTER if ci in (0, 2, 3) else WD_ALIGN_PARAGRAPH.RIGHT
                                set_p_rtl(p_c, align, space_before=0, space_after=0)
                                add_q_run(p_c, vals[ci], size=12, bold=(ci in (0, 2, 3)), color=BLACK, is_ltr=(is_sec and ci == 3))

                else:
                    # 2-column .doc Essay Table: [1.4, 17.1] = 18.5 cm
                    es_widths = [1.4, 17.1]
                    es_tbl = doc.add_table(rows=2 * len(ritems), cols=2)
                    set_table_rtl(es_tbl, borders=True, border_color="000000", col_widths_cm=es_widths, outer_sz="6", inner_sz="4")

                    for idx_in_run, q in enumerate(ritems):
                        global_q_num += 1
                        sec_q_num += 1
                        r0 = es_tbl.rows[2 * idx_in_run]
                        r1 = es_tbl.rows[2 * idx_in_run + 1]
                        prevent_row_split(r0)
                        prevent_row_split(r1)
                        for ci, w in enumerate(es_widths):
                            set_cell_width_dxa(r0.cells[ci], w)
                            set_cell_width_dxa(r1.cells[ci], w)

                        set_vmerge(r0.cells[0], r1.cells[0])
                        r0.cells[0].vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                        set_cell_margins(r0.cells[0], top=pad_tw, bottom=pad_tw, left=50, right=50)
                        set_cell_margins(r1.cells[0], top=pad_tw, bottom=pad_tw, left=50, right=50)
                        set_p_rtl(r1.cells[0].paragraphs[0], WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
                        p_en = r0.cells[0].paragraphs[0]
                        set_p_rtl(p_en, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0, keep_next=True)
                        add_q_run(p_en, format_stage_digits(str(sec_q_num), is_sec), size=12.5, bold=True, color=BLACK)

                        c_ep = r0.cells[1]
                        set_cell_shading(c_ep, "F2F2F2")
                        c_ep.vertical_alignment = WD_ALIGN_VERTICAL.TOP
                        set_cell_margins(c_ep, top=pad_tw, bottom=pad_tw, left=80, right=80)
                        p_ep = c_ep.paragraphs[0]
                        set_p_rtl(p_ep, WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0, keep_together=True, keep_next=True)
                        add_q_run(p_ep, q.get("q") or q.get("statement") or "", size=12.5, bold=True, color=BLACK)
                        add_question_image_docx(c_ep, q, max_width_cm=max(3.0, 10.2 * fig_s), max_height_cm=max(1.1, 4.4 * fig_s))

                        c_ea = r1.cells[1]
                        c_ea.vertical_alignment = WD_ALIGN_VERTICAL.TOP
                        set_cell_margins(c_ea, top=pad_tw, bottom=pad_tw, left=70, right=70)
                        lines_count = max(2, min(10, int(round(to_number(q.get("lines", 3), 3)))))
                        sol_bef = float(font_cfg.get("solBeforeTw", 20)) / 20.0
                        sol_aft = float(font_cfg.get("solAfterTw", 25)) / 20.0
                        dot_sz = max(7.0, round(10.0 * f_scale * 2.0) / 2.0)
                        for l_i in range(lines_count):
                            p_line = c_ea.paragraphs[0] if l_i == 0 else c_ea.add_paragraph()
                            set_p_rtl(p_line, WD_ALIGN_PARAGRAPH.RIGHT, space_before=sol_bef, space_after=sol_aft, line_spacing=1.12)
                            prefix = "الحل /  " if l_i == 0 else ""
                            add_ar_run(p_line, prefix + ("." * 102), size=dot_sz, bold=(l_i == 0), color=MUTED)

                flat_cursor += len(ritems)
                if flat_cursor not in docx_break_indices:
                    add_tiny_spacer(doc, max(1.0, round(float(font_cfg.get("gapTw", 120)) / 20.0, 1)))

    # ---- 4. Closing Blessing + Teacher & Principal Signatures + Bottom Ribbon ----
    p_end = doc.add_paragraph()
    set_p_rtl(p_end, WD_ALIGN_PARAGRAPH.CENTER, space_before=max(1.5, round(5 * hdr_s, 1)), space_after=max(1.0, round(3 * hdr_s, 1)), keep_next=True)
    add_ar_run(p_end, "انتهت الأسئلة                   مع خالص الدعوات بالتوفيق والنجاح", size=max(8.5, round(13 * hdr_s * 2) / 2.0), bold=True, color=BLACK)

    include_teacher = bool(header.get("includeTeacher", True))
    include_principal = bool(header.get("includePrincipal", True))
    teacher_name = header.get("teacher") if header.get("teacher") is not None else "أ. محمد عبدالله جمعة"
    principal_name = header.get("principal") or ""
    sig_pairs = []
    if include_teacher:
        sig_pairs.append(("معلم المادة", teacher_name))
    if include_principal:
        sig_pairs.append(("مدير المدرسة", principal_name))

    sig_mar = min(38, max(12, pad_tw))
    if sig_pairs:
        sig_widths = [9.25, 9.25] if len(sig_pairs) == 2 else [18.5]
        sig_tbl = doc.add_table(rows=1, cols=len(sig_pairs))
        set_table_rtl(sig_tbl, borders=False, col_widths_cm=sig_widths)
        prevent_row_split(sig_tbl.rows[0])
        for s_i, (role_lbl, person_name) in enumerate(sig_pairs):
            c_sig = sig_tbl.rows[0].cells[s_i]
            set_cell_width_dxa(c_sig, sig_widths[s_i])
            set_cell_margins(c_sig, top=sig_mar, bottom=sig_mar, left=55, right=55)
            p_sig1 = c_sig.paragraphs[0]
            set_p_rtl(p_sig1, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0.5)
            add_ar_run(p_sig1, role_lbl, size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=BLACK)
            p_sig2 = c_sig.add_paragraph()
            set_p_rtl(p_sig2, WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=0)
            add_ar_run(p_sig2, person_name, size=max(8.0, round(12 * hdr_s * 2) / 2.0), bold=True, color=DARK)

    if include_ribbons and os.path.isfile(BOTTOM_RIBBON_PATH):
        with open(BOTTOM_RIBBON_PATH, "rb") as f:
            bot_rib_bytes = f.read()
        p_rib_bot = doc.add_paragraph()
        set_p_rtl(p_rib_bot, WD_ALIGN_PARAGRAPH.CENTER, space_before=max(1.0, round(3 * hdr_s, 1)), space_after=0, line_spacing=1.0)
        add_picture_fit(p_rib_bot, bot_rib_bytes, max_width_cm=content_w_cm, max_height_cm=max(0.40, round(0.85 * hdr_s, 2)), is_paragraph=True)

    # ---- 5. Optional Answer Key Page ----
    if include_answer_key and questions:
        doc.add_page_break()
        p_ak_title = doc.add_paragraph()
        set_p_rtl(p_ak_title, WD_ALIGN_PARAGRAPH.CENTER, space_before=2, space_after=6)
        add_ar_run(p_ak_title, f"نموذج الإجابة وتوزيع الدرجات — {header.get('examTitle', 'اختبار الرياضيات')}", size=14.5, bold=True, color=NAVY)

        ak_widths = [1.4, 3.2, 11.7, 2.2]
        ak_tbl = doc.add_table(rows=len(questions) + 1, cols=4)
        set_table_rtl(ak_tbl, borders=True, border_color="047857", col_widths_cm=ak_widths, outer_sz="6", inner_sz="4")
        ak_headers = ["السؤال", "النوع", "الإجابة النموذجية والشرح", "الدرجة"]
        prevent_row_split(ak_tbl.rows[0])
        for c_i, h_txt in enumerate(ak_headers):
            c = ak_tbl.rows[0].cells[c_i]
            set_cell_width_dxa(c, ak_widths[c_i])
            set_cell_shading(c, "D1FAE5")
            set_cell_margins(c, top=55, bottom=55, left=60, right=60)
            p_h = c.paragraphs[0]
            set_p_rtl(p_h, WD_ALIGN_PARAGRAPH.CENTER if c_i in (0, 3) else WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
            add_ar_run(p_h, h_txt, size=12, bold=True, color=GREEN)

        ordered_entries = []
        for sec_obj in sections:
            for q_idx_in_sec, q_item in enumerate(sec_obj["items"], start=1):
                ordered_entries.append((q_idx_in_sec, q_item))

        for row_idx, (num_in_sec, q) in enumerate(ordered_entries, start=1):
            row = ak_tbl.rows[row_idx]
            prevent_row_split(row)
            q_type = q.get("type") or ("mcq" if q.get("options") else ("tf" if isinstance(q.get("is_true"), bool) else "essay"))
            if q_type == "mcq":
                type_lbl = "اختيار من متعدد"
                corr = int(q.get("correct", 0))
                opts = q.get("options") or []
                letter = choices[corr] if 0 <= corr < len(choices) else choices[0]
                ans_txt = f"{letter}) {opts[corr] if 0 <= corr < len(opts) else ''}"
                if q.get("explanation"):
                    ans_txt += f" — {q['explanation']}"
            elif q_type == "tf":
                type_lbl = "صواب وخطأ"
                ans_txt = "صواب (✓)" if q.get("is_true") else "خطأ (✗)"
                if q.get("explanation"):
                    ans_txt += f" — {q['explanation']}"
            elif _is_matching_q(q):
                type_lbl = "مزاوجة"
                ans_txt = _format_matching_answer_summary(q, is_sec=is_sec)
            else:
                type_lbl = "مسألة مقالية"
                ans_txt = q.get("ans") or ""

            vals = [format_stage_digits(str(num_in_sec), is_sec), type_lbl, ans_txt, format_num_clean(q.get("marks", 1), is_sec=is_sec)]
            for c_i, v_txt in enumerate(vals):
                c = row.cells[c_i]
                set_cell_width_dxa(c, ak_widths[c_i])
                set_cell_margins(c, top=48, bottom=48, left=60, right=60)
                p_c = c.paragraphs[0]
                set_p_rtl(p_c, WD_ALIGN_PARAGRAPH.CENTER if c_i in (0, 3) else WD_ALIGN_PARAGRAPH.RIGHT, space_before=0, space_after=0)
                add_ar_run(p_c, v_txt, size=11.5, bold=(c_i in (0, 3)), color=GREEN if c_i == 2 else DARK)

        p_ak_tot = doc.add_paragraph()
        set_p_rtl(p_ak_tot, WD_ALIGN_PARAGRAPH.LEFT, space_before=6, space_after=2)
        add_ar_run(p_ak_tot, f"المجموع الكلي للدرجات: {total_marks_str} درجة", size=13, bold=True, color=NAVY)

    def normalize_ooxml_tree(root_el):
        order_specs = {
            qn("w:tblPr"): [
                qn("w:tblStyle"), qn("w:tblpPr"), qn("w:tblOverlap"), qn("w:bidiVisual"),
                qn("w:tblStyleRowBandSize"), qn("w:tblStyleColBandSize"), qn("w:tblW"), qn("w:jc"),
                qn("w:tblCellSpacing"), qn("w:tblInd"), qn("w:tblBorders"), qn("w:shd"),
                qn("w:tblLayout"), qn("w:tblCellMar"), qn("w:tblLook"),
            ],
            qn("w:tcPr"): [
                qn("w:tcW"), qn("w:gridSpan"), qn("w:hMerge"), qn("w:vMerge"),
                qn("w:tcBorders"), qn("w:shd"), qn("w:noWrap"), qn("w:tcMar"),
                qn("w:textDirection"), qn("w:tcFitText"), qn("w:vAlign"), qn("w:hideMark"),
            ],
            qn("w:sectPr"): [
                qn("w:headerReference"), qn("w:footerReference"), qn("w:footnotePr"),
                qn("w:endnotePr"), qn("w:type"), qn("w:pgSz"), qn("w:pgMar"),
                qn("w:paperSrc"), qn("w:pgBorders"), qn("w:lnNumType"), qn("w:pgNumType"),
                qn("w:cols"), qn("w:formProt"), qn("w:vAlign"), qn("w:noEndnote"),
                qn("w:titlePg"), qn("w:textDirection"), qn("w:bidi"), qn("w:rtlGutter"),
                qn("w:docGrid"),
            ],
            qn("w:rPr"): [
                qn("w:rStyle"), qn("w:rFonts"), qn("w:b"), qn("w:bCs"),
                qn("w:i"), qn("w:iCs"), qn("w:color"), qn("w:sz"),
                qn("w:szCs"), qn("w:rtl"),
            ],
        }
        rank_maps = {parent_tag: {t: idx for idx, t in enumerate(tags)} for parent_tag, tags in order_specs.items()}
        for el in root_el.iter():
            rmap = rank_maps.get(el.tag)
            if rmap is not None and len(el) > 1:
                children = list(el)
                indexed = sorted(enumerate(children), key=lambda pair: (rmap.get(pair[1].tag, 999), pair[0]))
                for idx_c, (_, child) in enumerate(indexed):
                    if el[idx_c] is not child:
                        el.insert(idx_c, child)

    normalize_ooxml_tree(doc.element.body)

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


# ============================================================================
# Print-Exact A4 RTL HTML & PDF Builder via Microsoft Edge Headless
# ============================================================================
def build_exam_html(payload):
    header = payload.get("header") or {}
    questions = payload.get("questions") or []
    options = payload.get("options") or {}

    include_header = bool(header.get("includeHeader", True))
    include_logo = bool(header.get("includeLogo", True))
    include_answer_key = bool(options.get("includeAnswerKey", True))
    group_by_type = bool(options.get("groupByType", True))
    base_font_cfg = _resolve_exam_font_cfg(options)
    sections = _group_questions(questions, group_by_type=group_by_type, options=options)
    html_break_indices, font_cfg = _compute_page_breaks_py(sections, header, base_font_cfg)
    is_sec = is_secondary_payload(payload)
    choices = SECONDARY_CHOICE_LETTERS if is_sec else WORD_CHOICE_LETTERS

    total_marks = _compute_total_marks_py(questions, options)
    total_marks_str = format_num_clean(total_marks, is_sec=is_sec)

    custom_logo = (header.get("customLogoDataUrl") or "").strip()
    school_logo_uri = ""
    if include_logo:
        school_logo_uri = get_image_data_uri(custom_logo) if custom_logo else ""
        if not school_logo_uri:
            def_b64 = get_logo_base64()
            if def_b64:
                school_logo_uri = f"data:image/png;base64,{def_b64}"
    school_logo_html = f'<img src="{school_logo_uri}" alt="شعار المدرسة" class="school-logo">' if school_logo_uri else ""

    top_rib_b64 = get_static_asset_base64(TOP_RIBBON_PATH)
    moe_logo_b64 = get_static_asset_base64(MOE_LOGO_PATH)
    bot_rib_b64 = get_static_asset_base64(BOTTOM_RIBBON_PATH)

    top_rib_html = f'<img src="data:image/png;base64,{top_rib_b64}" alt="" class="top-ribbon">' if top_rib_b64 else ""
    moe_logo_html = f'<img src="data:image/png;base64,{moe_logo_b64}" alt="وزارة التعليم" class="moe-logo">' if moe_logo_b64 else ""
    bot_rib_html = f'<img src="data:image/png;base64,{bot_rib_b64}" alt="جيل ينتج المعرفة" class="bottom-ribbon">' if bot_rib_b64 else ""

    global_q = 0
    sections_html = []

    def render_pdf_fig_html(q_obj, extra_cls=""):
        src = (q_obj or {}).get("image") or ""
        uri = get_image_data_uri(src)
        if not uri:
            return ""
        cap = _esc_html((q_obj or {}).get("imageCaption") or "", is_sec=is_sec)
        cap_html = f'<div class="q-fig-cap">{cap}</div>' if cap else ""
        cls_attr = f"q-fig {extra_cls}".strip()
        return (
            f'<div class="{cls_attr}">'
            f'<img src="{uri}" alt="{cap or "شكل السؤال"}" />'
            f'{cap_html}'
            f'</div>'
        )

    html_cursor = 0
    for sec_obj in sections:
        items = sec_obj["items"]
        sec_start_html = html_cursor
        sec_brk_html = '<div class="page-break"></div>' if (items and sec_start_html in html_break_indices) else ""
        sec_marks = _compute_total_marks_py(items, options)
        sec_q = 0
        sec_head = (
            f'<div class="sec-hdr-bar">'
            f'<div class="sec-title-cell">{_esc_html(sec_obj["title"], is_sec=is_sec)}</div>'
            f'<table class="score-box-tbl" dir="rtl">'
            f'<tr><td class="score-box-top">الدرجة</td></tr>'
            f'<tr><td class="score-box-val"><span class="score-blank"></span> / {_esc_html(format_num_clean(sec_marks, is_sec=is_sec), is_sec=is_sec)}</td></tr>'
            f'</table>'
            f'</div>'
        )

        run_tables = []
        for run_grp in _split_type_runs(items):
            rtype = run_grp["type"]
            full_ritems = run_grp["items"]
            for ritems, chunk_breaks in _split_run_by_breaks(full_ritems, html_cursor, sec_start_html, html_break_indices):
                brk_prefix = '<div class="page-break"></div>' if chunk_breaks else ""
                if rtype == "mcq":
                    tbodies = []
                    for q in ritems:
                        global_q += 1
                        sec_q += 1
                        q_text = _esc_html(q.get("q") or q.get("statement") or "", is_sec=is_sec)
                        fig_html = render_pdf_fig_html(q)
                        opts = (q.get("options") or [])[:4]
                        while len(opts) < 4:
                            opts.append("")
                        opt_tds = "".join(
                            f'<td class="mcq-let">{choices[i]}</td>'
                            f'<td class="mcq-opt">{_esc_html(opt, is_sec=is_sec)}</td>'
                            for i, opt in enumerate(opts)
                        )
                        tbodies.append(
                            f'<tbody class="q-pair">'
                            f'<tr>'
                            f'<td rowspan="2" class="q-num-cell">{_esc_html(str(sec_q), is_sec=is_sec)}</td>'
                            f'<td colspan="8" class="q-prompt-cell">{q_text}{fig_html}</td>'
                            f'</tr>'
                            f'<tr>{opt_tds}</tr>'
                            f'</tbody>'
                        )
                    run_tables.append(f'{brk_prefix}<table class="doc-mcq-tbl" dir="rtl">{"".join(tbodies)}</table>')
                elif rtype == "tf":
                    rows_html = []
                    for q in ritems:
                        global_q += 1
                        sec_q += 1
                        fig_html = render_pdf_fig_html(q, "q-fig-tf")
                        stmt = _esc_html(q.get("statement") or q.get("q") or "", is_sec=is_sec)
                        rows_html.append(
                            f'<tr>'
                            f'<td class="tf-num">{_esc_html(str(sec_q), is_sec=is_sec)}</td>'
                            f'<td class="tf-stmt">{stmt}{fig_html}</td>'
                            f'<td class="tf-ans">( &nbsp;&nbsp;&nbsp;&nbsp; )</td>'
                            f'</tr>'
                        )
                    run_tables.append(
                        f'{brk_prefix}<table class="doc-tf-tbl" dir="rtl">'
                        f'<thead><tr><th colspan="3">ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:</th></tr></thead>'
                        f'<tbody>{"".join(rows_html)}</tbody>'
                        f'</table>'
                    )
                elif rtype == "matching":
                    m_letters = MATCH_LETTERS_EN if is_sec else MATCH_LETTERS_AR
                    col_a_hdr = "( A )" if is_sec else "( أ )"
                    col_b_hdr = "( B )" if is_sec else "( ب )"
                    for q in ritems:
                        global_q += 1
                        sec_q += 1
                        cw = _resolve_matching_col_widths(q, options)
                        r_items = q.get("rightItems") or []
                        l_items = q.get("leftItems") or []
                        row_count = max(len(r_items), len(l_items))
                        fig_html = render_pdf_fig_html(q, "q-fig-tf")
                        raw_prompt = (q.get("q") or q.get("statement") or "").strip()
                        show_sub_prompt = (not group_by_type) or len(ritems) > 1 or bool(fig_html) or (not _is_default_matching_prompt(raw_prompt))
                        prompt_html = _esc_html(raw_prompt or "صل من العمود (أ) ما يناسبه من العمود (ب) فيما يلي:", is_sec=is_sec)
                        rows_html = []
                        for r_i in range(row_count):
                            has_r = r_i < len(r_items)
                            has_l = r_i < len(l_items)
                            r_num = _esc_html(str(r_i + 1), is_sec=is_sec) if has_r else ""
                            r_txt = _esc_html(r_items[r_i], is_sec=is_sec) if has_r else ""
                            b_let = m_letters[r_i] if (has_l and r_i < len(m_letters)) else ""
                            l_txt = _esc_html(l_items[r_i], is_sec=is_sec) if has_l else ""
                            rows_html.append(
                                f'<tr>'
                                f'<td class="m-num" style="width:{cw["numA"]}%;">{r_num}</td>'
                                f'<td class="m-right" style="width:{cw["colA"]}%;">{r_txt}</td>'
                                f'<td class="m-mid" style="width:{cw["ans"]}%;">&nbsp;</td>'
                                f'<td class="m-let" style="width:{cw["letB"]}%;">{b_let}</td>'
                                f'<td class="m-left" style="width:{cw["colB"]}%;">{l_txt}</td>'
                                f'</tr>'
                            )
                        sub_prompt_row = f'<tr><th colspan="5" class="m-prompt">{_esc_html(str(sec_q), is_sec=is_sec)} - {prompt_html}{fig_html}</th></tr>' if show_sub_prompt else ""
                        run_tables.append(
                            f'{brk_prefix}<table class="doc-match-tbl" dir="rtl">'
                            f'<thead>'
                            f'{sub_prompt_row}'
                            f'<tr><th colspan="2" style="width:{cw["numA"] + cw["colA"]}%;">{col_a_hdr}</th><th style="width:{cw["ans"]}%;">الإجابة</th><th colspan="2" style="width:{cw["letB"] + cw["colB"]}%;">{col_b_hdr}</th></tr>'
                            f'</thead>'
                            f'<tbody>{"".join(rows_html)}</tbody>'
                            f'</table>'
                        )
                else:
                    tbodies = []
                    for q in ritems:
                        global_q += 1
                        sec_q += 1
                        q_text = _esc_html(q.get("q") or q.get("statement") or "", is_sec=is_sec)
                        fig_html = render_pdf_fig_html(q)
                        lc = max(2, min(10, int(round(to_number(q.get("lines", 3), 3)))))
                        lines_html = "".join(
                            f'<div class="es-dot">{"<strong>الحل / </strong>" if li == 0 else ""}</div>'
                            for li in range(lc)
                        )
                        tbodies.append(
                            f'<tbody class="q-pair">'
                            f'<tr>'
                            f'<td rowspan="2" class="es-num">{_esc_html(str(sec_q), is_sec=is_sec)}</td>'
                            f'<td class="es-prompt">{q_text}{fig_html}</td>'
                            f'</tr>'
                            f'<tr>'
                            f'<td class="es-sol">{lines_html}</td>'
                            f'</tr>'
                            f'</tbody>'
                        )
                    run_tables.append(f'{brk_prefix}<table class="doc-es-tbl" dir="rtl">{"".join(tbodies)}</table>')
                html_cursor += len(ritems)

        sections_html.append(f'{sec_brk_html}<section class="exam-sec">{sec_head}{"".join(run_tables)}</section>')

    answer_key_html = ""
    if include_answer_key and questions:
        ordered_entries = []
        for s in sections:
            for q_idx_in_sec, q_item in enumerate(s["items"], start=1):
                ordered_entries.append((q_idx_in_sec, q_item))
        ak_rows = []
        for idx_q, q in ordered_entries:
            qt = q.get("type") or ("mcq" if q.get("options") else ("tf" if isinstance(q.get("is_true"), bool) else "essay"))
            if qt == "mcq":
                t_lbl = "اختيار من متعدد"
                corr = int(q.get("correct", 0))
                opts = q.get("options") or []
                letter = choices[corr] if 0 <= corr < len(choices) else choices[0]
                ans_txt = f"{letter}) {opts[corr] if 0 <= corr < len(opts) else ''}"
                if q.get("explanation"):
                    ans_txt += f" — {q['explanation']}"
            elif qt == "tf":
                t_lbl = "صواب وخطأ"
                ans_txt = "صواب (✓)" if q.get("is_true") else "خطأ (✗)"
                if q.get("explanation"):
                    ans_txt += f" — {q['explanation']}"
            elif _is_matching_q(q):
                t_lbl = "مزاوجة"
                ans_txt = _format_matching_answer_summary(q, is_sec=is_sec)
            else:
                t_lbl = "مسألة مقالية"
                ans_txt = q.get("ans") or ""
            ak_rows.append(
                f'<tr>'
                f'<td class="c-num">{_esc_html(str(idx_q), is_sec=is_sec)}</td>'
                f'<td>{_esc_html(t_lbl, is_sec=is_sec)}</td>'
                f'<td class="ak-ans">{_esc_html(ans_txt, is_sec=is_sec)}</td>'
                f'<td class="c-num">{_esc_html(format_num_clean(q.get("marks", 1), is_sec=is_sec), is_sec=is_sec)}</td>'
                f'</tr>'
            )
        answer_key_html = (
            f'<div class="page-break"></div>'
            f'<div class="ak-header">نموذج الإجابة وتوزيع الدرجات — {_esc_html(header.get("examTitle", "اختبار الرياضيات"), is_sec=is_sec)}</div>'
            f'<table class="ak-tbl" dir="rtl">'
            f'<thead><tr><th class="c-num">س</th><th>النوع</th><th>الإجابة النموذجية والشرح</th><th class="c-num">الدرجة</th></tr></thead>'
            f'<tbody>{"".join(ak_rows)}</tbody>'
            f'</table>'
            f'<div class="ak-total">المجموع الكلي للدرجات: {_esc_html(total_marks_str, is_sec=is_sec)} درجة</div>'
        )

    instructions = (header.get("instructions") or "").strip()
    inst_html = f'<div class="inst-box"><strong>تعليمات:</strong> {_esc_html(instructions, is_sec=is_sec)}</div>' if instructions else ""

    right_lines_html = "".join(
        f'<div>{_esc_html(val, is_sec=is_sec)}</div>'
        for val in [
            header.get("ministry") or "المملكة العربية السعودية",
            header.get("district") or "الإدارة العامة للتعليم بمحافظة جدة",
            header.get("schoolCompany") or "",
            header.get("school") or "منصة الرائد التعليمية",
            header.get("stage") or "",
        ]
        if (val or "").strip()
    )

    include_teacher = bool(header.get("includeTeacher", True))
    include_principal = bool(header.get("includePrincipal", True))
    raw_teacher = header.get("teacher") if header.get("teacher") is not None else "أ. محمد عبدالله جمعة"
    teacher_name = _esc_html(raw_teacher, is_sec=is_sec)
    principal_name = _esc_html(header.get("principal") or "", is_sec=is_sec)
    sig_cells_html = []
    if include_teacher:
        sig_cells_html.append(f"<td><div>معلم المادة</div><div>{teacher_name}</div></td>")
    if include_principal:
        sig_cells_html.append(f"<td><div>مدير المدرسة</div><div>{principal_name}</div></td>")
    sig_table_html = (
        f'<table class="sig-tbl" dir="rtl"><tr>{"".join(sig_cells_html)}</tr></table>'
        if sig_cells_html else ""
    )

    dynamic_font_css = ""
    if font_cfg["mathFont"] != "auto" or font_cfg["mathFontSize"] != 12.0 or font_cfg["mathFontStyle"] != "normal" or font_cfg.get("strictScaled"):
        fam_css = f"'{font_cfg['mathFont']}', 'KaTeX_Main', 'Cambria Math', 'Cairo', 'Traditional Arabic', serif" if font_cfg["mathFont"] != "auto" else ""
        wt_css = "700" if font_cfg["isBold"] else "400"
        st_css = "italic" if font_cfg["isItalic"] else "normal"
        decls = []
        if fam_css:
            decls.append(f"font-family: {fam_css} !important;")
        if font_cfg["mathFontSize"] != 12.0 or font_cfg.get("strictScaled"):
            decls.append(f"font-size: {font_cfg['mathFontSize']:g}pt !important;")
        if font_cfg["mathFontStyle"] != "normal":
            decls.append(f"font-weight: {wt_css} !important;")
            decls.append(f"font-style: {st_css} !important;")
        decl_str = " ".join(decls)
        rules = [
            f".katex, .sec-math, .ltr-math, .ar-pow, .sec-pow, .ar-frac, .ar-mixed, .ar-mixed-whole, .sec-matrix-container {{ {decl_str} }}"
        ]
        if font_cfg["mathFontScope"] == "all":
            rules.append(
                f".doc-mcq-tbl td, .doc-tf-tbl td, .doc-tf-tbl th, .doc-match-tbl td, .doc-match-tbl th, .doc-es-tbl td {{ {decl_str} padding-top: {font_cfg.get('padPx', 4)}px !important; padding-bottom: {font_cfg.get('padPx', 4)}px !important; line-height: {font_cfg.get('lineHeight', 1.48)} !important; }}"
            )
        elif font_cfg.get("strictScaled"):
            bpx = float(font_cfg.get("bodyFontPx", 11.5))
            rules.append(
                f".doc-mcq-tbl td, .doc-tf-tbl td, .doc-tf-tbl th, .doc-match-tbl td, .doc-match-tbl th, .doc-es-tbl td {{ font-size: {bpx:g}px !important; padding-top: {font_cfg.get('padPx', 4)}px !important; padding-bottom: {font_cfg.get('padPx', 4)}px !important; line-height: {font_cfg.get('lineHeight', 1.48)} !important; }}"
            )
        if font_cfg.get("strictScaled"):
            fs = float(font_cfg.get("figScale", 1.0))
            hs = float(font_cfg.get("hdrScale", 1.0))
            rules.append(f".q-fig img {{ max-width: {int(round(280 * fs))}px !important; max-height: {int(round(145 * fs))}px !important; }}")
            rules.append(f".q-fig.q-fig-tf img {{ max-width: {int(round(205 * fs))}px !important; max-height: {int(round(100 * fs))}px !important; }}")
            rules.append(f".es-dot {{ height: {int(font_cfg.get('essayDotH', 22))}px !important; }}")
            rules.append(f".top-ribbon {{ max-height: {max(16, int(round(34 * hs)))}px !important; }}")
            rules.append(f".bottom-ribbon {{ max-height: {max(14, int(round(28 * hs)))}px !important; }}")
            rules.append(f".school-logo {{ max-height: {max(36, int(round(74 * hs)))}px !important; }}")
            rules.append(f".moe-logo {{ max-height: {max(24, int(round(46 * hs)))}px !important; }}")
            rules.append(f".sec-title-cell {{ font-size: {max(9.5, round(13.5 * hs, 1)):g}px !important; }}")
        dynamic_font_css = "\n  " + "\n  ".join(rules)
    default_year_html = "1448 هـ" if is_sec else "١٤٤٨ هـ"
    default_duration_html = "45 دقيقة" if is_sec else "٤٥ دقيقة"

    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>{_esc_html(header.get("examTitle", "اختبار الرياضيات"), is_sec=is_sec)}</title>
<style>
  @page {{ size: A4 portrait; margin: {float(font_cfg.get('marginMm', 8.0)):g}mm; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: 'Cairo', 'Tajawal', 'Segoe UI', 'Arial', sans-serif;
    direction: rtl;
    text-align: right;
    color: #000000;
    background: #ffffff;
    font-size: 12.5px;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .page-frame-fixed {{
    position: fixed;
    top: 0; right: 0; bottom: 0; left: 0;
    border: 2px solid #000000;
    box-shadow: inset 0 0 0 2px #ffffff, inset 0 0 0 3.2px #000000;
    pointer-events: none;
    z-index: 9999;
  }}
  .print-body-wrap {{ padding: {max(2.0, float(font_cfg.get('padMm', 4.0))):g}mm {float(font_cfg.get('padMm', 4.0)):g}mm; }}

  .top-ribbon {{ width: 100%; max-height: 36px; display: block; object-fit: cover; margin-bottom: 3px; }}
  .hdr-tbl {{ width: 100%; border-collapse: collapse; border-bottom: 3px solid #3F9E35; margin-bottom: 6px; }}
  .hdr-tbl td {{ border: none; padding: 3px 6px 6px 6px; vertical-align: middle; }}
  .hdr-right {{ width: 35%; text-align: center; font-weight: 700; font-size: 11.5px; line-height: 1.42; }}
  .hdr-mid {{ width: 41%; text-align: center; }}
  .hdr-left {{ width: 24%; text-align: center; }}
  .moe-logo {{ max-height: 48px; width: auto; display: block; margin: 0 auto 3px auto; }}
  .school-logo {{ max-width: 118px; max-height: 76px; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; }}
  .hdr-title {{ font-size: 14px; font-weight: 800; color: #000000; }}
  .hdr-sub {{ font-size: 11px; color: #1e293b; font-weight: 600; margin-top: 2px; }}

  .stu-tbl {{ width: 100%; border-collapse: collapse; margin-bottom: 6px; }}
  .stu-tbl td {{ border: 1px solid #000000; padding: 4px 8px; font-size: 12px; }}
  .stu-lbl {{ width: 14%; background: #F2F2F2; font-weight: 800; text-align: center; }}
  .stu-fill {{ width: 67%; text-align: right; font-weight: 700; }}
  .score-box-top {{ width: 19%; background: #F2F2F2; font-weight: 800; text-align: center; font-size: 11.5px; padding: 3px 6px; border: 1px solid #000000; }}
  .score-box-val {{ width: 19%; font-weight: 800; text-align: center; font-size: 13px; padding: 3px 6px; border: 1px solid #000000; }}
  .score-blank {{ display: inline-block; min-width: 28px; }}

  .inst-box {{ background: #fefce8; border: 1px solid #fde047; border-right: 3px solid #eab308; padding: 4px 8px; margin-bottom: 6px; font-size: 11px; }}
  .exam-sec {{ margin-bottom: 8px; }}
  .sec-hdr-bar {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin: 7px 0 4px 0;
    break-inside: avoid;
    page-break-inside: avoid;
    break-after: avoid;
    page-break-after: avoid;
  }}
  .sec-title-cell {{ flex: 1; text-align: right; font-weight: 800; font-size: 13.5px; color: #000000; padding-left: 8px; }}
  .score-box-tbl {{ width: 19%; min-width: 110px; border-collapse: collapse; flex-shrink: 0; break-inside: avoid; page-break-inside: avoid; }}

  .doc-mcq-tbl, .doc-tf-tbl, .doc-es-tbl, .doc-match-tbl {{
    width: 100%;
    border-collapse: collapse;
    margin-bottom: {font_cfg['gapPx']}px;
    border: 1.2px solid #000000;
  }}
  tbody.q-pair {{ break-inside: avoid; page-break-inside: avoid; }}
  .doc-mcq-tbl td, .doc-tf-tbl td, .doc-tf-tbl th, .doc-es-tbl td, .doc-match-tbl td, .doc-match-tbl th {{
    border: 1px solid #000000;
    padding: 4px 6px;
    font-size: 12px;
    vertical-align: middle;
  }}
  .doc-match-tbl {{ break-inside: avoid; page-break-inside: avoid; }}
  .doc-match-tbl th {{ background: #F2F2F2; font-weight: 800; text-align: center; }}
  .doc-match-tbl th.m-prompt {{ text-align: right; }}
  .m-num {{ width: 5%; text-align: center; font-weight: 800; }}
  .m-right {{ width: 40%; text-align: right; font-weight: 600; }}
  .m-mid {{ width: 10%; text-align: center; font-weight: 700; white-space: nowrap; }}
  .m-let {{ width: 5%; text-align: center; font-weight: 800; }}
  .m-left {{ width: 40%; text-align: right; font-weight: 600; }}
  .q-num-cell, .es-num {{ width: 5.5%; text-align: center; font-weight: 800; background: #ffffff; }}
  .q-prompt-cell, .es-prompt {{ width: 94.5%; background: #F2F2F2; font-weight: 700; text-align: right; vertical-align: top; }}
  .mcq-let {{ width: 4.5%; text-align: center; font-weight: 800; background: #ffffff; }}
  .mcq-opt {{ width: 19.1%; text-align: right; background: #ffffff; }}

  .doc-tf-tbl th {{ background: #F2F2F2; font-weight: 800; text-align: center; }}
  .doc-tf-tbl tr {{ break-inside: avoid; page-break-inside: avoid; }}
  .tf-num {{ width: 8%; text-align: center; font-weight: 800; }}
  .tf-stmt {{ width: 78%; text-align: right; font-weight: 600; }}
  .tf-ans {{ width: 14%; text-align: center; font-weight: 700; white-space: nowrap; }}

  .es-num {{ width: 8%; }}
  .es-prompt {{ width: 92%; }}
  .es-sol {{ width: 92%; background: #ffffff; vertical-align: top; padding: 5px 8px; }}
  .es-dot {{ border-bottom: 1px dotted #64748b; height: 22px; margin-top: 2px; font-size: 11.5px; color: #334155; }}

  .q-fig {{ text-align: center; margin: 5px auto 3px auto; padding: 3px 6px; border: 1px solid #cbd5e1; border-radius: 4px; background: #ffffff; display: block; width: fit-content; max-width: 94%; }}
  .q-fig img {{ max-width: 280px; max-height: 145px; width: auto; height: auto; display: block; margin: 0 auto; object-fit: contain; }}
  .q-fig.q-fig-tf img {{ max-width: 205px; max-height: 100px; }}
  .q-fig-cap {{ font-size: 10px; color: #475569; margin-top: 2px; }}

  .closing-wrap {{ break-inside: avoid; page-break-inside: avoid; margin-top: 10px; }}
  .closing-blessing {{ text-align: center; font-weight: 800; font-size: 13px; color: #000000; margin-bottom: 6px; }}
  .sig-tbl {{ width: 100%; border-collapse: collapse; border: none; margin-bottom: 6px; }}
  .sig-tbl td {{ width: 50%; border: none; text-align: center; font-weight: 700; font-size: 12px; padding: 2px 6px; }}
  .bottom-ribbon {{ width: 100%; max-height: 28px; display: block; object-fit: contain; }}

  .page-break {{ page-break-before: always; break-before: page; }}
  .ak-header {{ text-align: center; font-size: 15px; font-weight: 800; color: #047857; border: 2px solid #047857; background: #ecfdf5; padding: 7px; margin-bottom: 8px; }}
  .ak-tbl {{ width: 100%; border-collapse: collapse; }}
  .ak-tbl th, .ak-tbl td {{ border: 1px solid #6ee7b7; padding: 4px 7px; font-size: 11.5px; }}
  .ak-tbl th {{ background: #d1fae5; color: #065f46; font-weight: 800; }}
  .ak-tbl tr {{ break-inside: avoid; }}
  .c-num {{ width: 38px; text-align: center; font-weight: 800; color: #1e3a8a; }}
  .ak-ans {{ color: #065f46; font-weight: 600; }}
  .ak-total {{ margin-top: 8px; text-align: left; font-weight: 800; font-size: 13px; color: #1e3a8a; }}

  /* صياغة الأسس والقوى الرياضية (الأس دائماً في أعلى يسار الأساس بالأرقام المشرقية) */
  .ar-pow {{
    display: inline-flex !important;
    flex-direction: row !important;
    direction: rtl !important;
    align-items: flex-start !important;
    unicode-bidi: isolate !important;
    vertical-align: baseline !important;
    margin: 0 2px !important;
    line-height: 1 !important;
    position: relative !important;
  }}
  .ar-base {{
    display: inline-block !important;
    font-family: inherit !important;
    font-size: 1em !important;
    line-height: 1.15 !important;
  }}
  .ar-exp {{
    display: inline-block !important;
    font-size: 0.62em !important;
    font-weight: bold !important;
    line-height: 1 !important;
    font-family: inherit !important;
    transform: translateY(-0.48em) !important;
    position: relative !important;
    top: -0.1em !important;
    margin-right: 2px !important;
    margin-left: 1px !important;
  }}
  .ar-sub {{ font-size: 0.7em; vertical-align: sub; line-height: 0; font-family: inherit; }}
  .ar-frac {{ display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; font-size: 0.88em; line-height: 1.05; direction: rtl; unicode-bidi: isolate; }}
  .ar-frac-num {{ border-bottom: 1.5px solid currentColor; padding: 0 4px 1px; text-align: center; display: block; }}
  .ar-frac-den {{ padding: 1px 4px 0; text-align: center; display: block; }}
  .ar-mixed {{ display: inline-flex; flex-direction: row; direction: rtl; align-items: center; vertical-align: middle; white-space: nowrap; unicode-bidi: isolate; gap: 3px; margin: 0 3px; }}
  .ar-mixed-whole {{ display: inline-block; font-weight: 700; font-size: 1.08em; line-height: 1; }}
  .sec-math, .ltr-math {{ direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cambria Math', 'Times New Roman', serif; }}
  .sec-pow {{ direction: ltr; unicode-bidi: isolate; display: inline-flex; align-items: baseline; font-family: 'Cambria Math', 'Times New Roman', serif; }}
  .sec-pow sup {{ font-size: 0.72em; line-height: 1; vertical-align: super; margin-left: 1px; }}
  .sec-sub {{ font-family: 'Cambria Math', 'Times New Roman', serif; font-size: 0.72em; vertical-align: sub; line-height: 0; }}{dynamic_font_css}
</style>
</head>
<body>
  <div class="page-frame-fixed"></div>
  <div class="print-body-wrap">
          {top_rib_html}
          {"" if not include_header else f'''<table class="hdr-tbl" dir="rtl">
            <tr>
              <td class="hdr-right">{right_lines_html}</td>
              <td class="hdr-mid">
                {moe_logo_html}
                <div class="hdr-title">{_esc_html(header.get("examTitle", "اختبار مادة الرياضيات"), is_sec=is_sec)}</div>
                <div class="hdr-sub">المادة: {_esc_html(header.get("subject", "الرياضيات"), is_sec=is_sec)} &nbsp;|&nbsp; الصف: {_esc_html(header.get("grade", ""), is_sec=is_sec)} &nbsp;|&nbsp; الفصل: {_esc_html(header.get("term", "الأول"), is_sec=is_sec)}</div>
                <div class="hdr-sub">العام الدراسي: {_esc_html(header.get("year") or default_year_html, is_sec=is_sec)} &nbsp;|&nbsp; الزمن: {_esc_html(header.get("duration") or default_duration_html, is_sec=is_sec)}</div>
              </td>
              <td class="hdr-left">{school_logo_html}</td>
            </tr>
          </table>'''}

          <table class="stu-tbl" dir="rtl">
            <tr>
              <td class="stu-lbl">اسم الطالب</td>
              <td class="stu-fill">................................................................................</td>
              <td class="score-box-top">الدرجة الكلية</td>
            </tr>
            <tr>
              <td class="stu-lbl">الصف</td>
              <td class="stu-fill">{_esc_html(header.get("grade", ""), is_sec=is_sec)} &nbsp;/&nbsp; ( &nbsp;&nbsp;&nbsp;&nbsp; )</td>
              <td class="score-box-val"><span class="score-blank"></span> / {_esc_html(total_marks_str, is_sec=is_sec)}</td>
            </tr>
          </table>

          {inst_html}
          {"".join(sections_html)}

          <div class="closing-wrap">
            <div class="closing-blessing">انتهت الأسئلة &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; مع خالص الدعوات بالتوفيق والنجاح</div>
            {sig_table_html}
            {bot_rib_html}
          </div>

          {answer_key_html}
  </div>
</body>
</html>"""


def build_pdf_bytes(payload):
    edge_exe = find_edge_exe()
    if not edge_exe:
        raise RuntimeError("Microsoft Edge executable not found for headless PDF generation.")

    def _render_once(cur_payload, tag="0"):
        html_content = build_exam_html(cur_payload)
        html_path = os.path.join(tmp_dir, f"exam_{tag}.html")
        pdf_path = os.path.join(tmp_dir, f"exam_{tag}.pdf")
        user_data_dir = os.path.join(tmp_dir, f"edge_profile_{tag}")
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html_content)
        file_url = Path(html_path).resolve().as_uri()
        cmd = [
            edge_exe,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-extensions",
            "--disable-background-networking",
            "--disable-sync",
            f"--user-data-dir={user_data_dir}",
            "--no-pdf-header-footer",
            f"--print-to-pdf={pdf_path}",
            file_url,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if not os.path.isfile(pdf_path) or os.path.getsize(pdf_path) == 0:
            raise RuntimeError(f"Edge failed to produce PDF (rc={res.returncode}): {res.stderr}")
        with open(pdf_path, "rb") as f:
            return f.read()

    tmp_dir = tempfile.mkdtemp(prefix="raed_exam_pdf_")
    try:
        opts = dict((payload or {}).get("options") or {})
        base_cfg = _resolve_exam_font_cfg(opts)
        target_p = int(base_cfg.get("targetPages") or 0)
        pdf_bytes = _render_once(payload, "0")
        if target_p >= 2:
            include_ak = bool(opts.get("includeAnswerKey", True))
            questions = (payload or {}).get("questions") or []
            ak_est = 0 if not include_ak else max(1, (len(questions) + 27) // 28)
            _, eff0 = _compute_page_breaks_py(_group_questions(questions, bool(opts.get("groupByType", True)), opts), (payload or {}).get("header") or {}, base_cfg)
            cur_scale = float(eff0.get("scale", 1.0))
            for retry in range(1, 3):
                actual_pages = len(re.findall(rb"/Type\s*/Page\b", pdf_bytes))
                actual_exam = max(1, actual_pages - ak_est)
                if actual_exam <= target_p:
                    break
                cur_scale = max(0.32, round(cur_scale * (target_p / actual_exam) * 0.88, 3))
                retry_payload = dict(payload)
                retry_opts = dict(opts)
                retry_opts["_scaleOverride"] = cur_scale
                retry_payload["options"] = retry_opts
                pdf_bytes = _render_once(retry_payload, str(retry))
        return pdf_bytes
    finally:
        # Clean up temporary files safely
        for root, dirs, files in os.walk(tmp_dir, topdown=False):
            for name in files:
                try:
                    os.remove(os.path.join(root, name))
                except OSError:
                    pass
            for name in dirs:
                try:
                    os.rmdir(os.path.join(root, name))
                except OSError:
                    pass
        try:
            os.rmdir(tmp_dir)
        except OSError:
            pass


# ============================================================================
# HTTP Server Handler
# ============================================================================
class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            edge_ok = find_edge_exe() is not None
            body = json.dumps({"ok": True, "docx": True, "pdf": edge_ok}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path not in ("/api/export/docx", "/api/export/pdf"):
            self.send_error(404, "Endpoint not found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            payload = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            err = json.dumps({"error": f"Invalid JSON payload: {exc}"}).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(err)
            return

        try:
            grade_str = (payload.get("header") or {}).get("grade", "")
            prefix = (
                "exam_secondary"
                if is_secondary_payload(payload)
                else ("exam_grade1m" if "متوسط" in str(grade_str) else "exam_grade6")
            )
            if parsed.path == "/api/export/docx":
                data = build_docx_bytes(payload)
                ctype = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                fname = f"{prefix}.docx"
            else:
                data = build_pdf_bytes(payload)
                ctype = "application/pdf"
                fname = f"{prefix}.pdf"

            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Disposition", f'attachment; filename="{fname}"')
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except Exception as exc:
            err = json.dumps({"error": str(exc)}).encode("utf-8")
            self.send_response(500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(err)))
            self.end_headers()
            self.wfile.write(err)


def start_server(port=PORT, open_browser=True):
    os.chdir(DIRECTORY)
    with ThreadingHTTPServer(("", port), Handler) as httpd:
        url = f"http://localhost:{port}/index.html"
        print("=" * 70)
        print("🚀 منصة الرائد التعليمية الذكية للرياضيات | أ. محمد عبدالله جمعة")
        print("   منصة الرائد التعليمية")
        print("=" * 70)
        print(f"📡 السيرفر يعمل الآن على الرابط: {url}")
        print("   ميزة تصدير الاختبارات (Word .docx و PDF) مفعلة عبر API المحلي.")
        print("   (اضغط Ctrl+C في أي وقت لإيقاف السيرفر)")
        print("=" * 70)
        if open_browser:
            import webbrowser
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nتم إيقاف السيرفر بنجاح.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Raed Math Platform HTTP Server & Exporter")
    parser.add_argument("--port", type=int, default=PORT)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    start_server(port=args.port, open_browser=not args.no_browser)
