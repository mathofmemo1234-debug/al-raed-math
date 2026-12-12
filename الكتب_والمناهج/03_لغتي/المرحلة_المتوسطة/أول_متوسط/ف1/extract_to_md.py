# -*- coding: utf-8 -*-
import os
import re
import pymupdf

PDF_PATH = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\عربي\arabic7t1.pdf"
OUT_DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\عربي\md_arabic7t1"

os.makedirs(OUT_DIR, exist_ok=True)

# Mapping common WinSoft / Legacy Arabic PDF glyph artifacts to clean Unicode Arabic
REPLACEMENTS = [
    ("األأ", "الأ"),
    ("اإلإ", "الإ"),
    ("اآلآ", "الآ"),
    ("ألأ", "لأ"),
    ("إلإ", "لإ"),
    ("آلآ", "لآ"),
    ("األ", "الأ"),
    ("اإل", "الإ"),
    ("اآل", "الآ"),
    ("|ص", "ص"),
    ("8ص", "ص"),
    ("Uص", "ص"),
    ("‚ص", "ص"),
    ("zس", "س"),
    ("6س", "س"),
    ("{ش", "ش"),
    ("7ش", "ش"),
    ("}ض", "ض"),
    ("9ض", "ض"),
    ("bأ", "أ"),
    ("Gأ", "أ"),
    ("أ", "أ"),
    ("إ", "إ"),
    ("آ", "آ"),
    ("ؤ", "ؤ"),
    ("ئ", "ئ"),
    ("*أ", "أ"),
    ("*إ", "إ"),
    ("*آ", "آ"),
    ("ا اال", "الا"),
    ("اال", "لا"),
    ("اَلَ", "لا"),
    ("ااَلَ", "لا"),
]

def clean_arabic_text(txt: str) -> str:
    for old, new in REPLACEMENTS:
        txt = txt.replace(old, new)
    # Remove excessive blank lines
    txt = re.sub(r"[ \t]+", " ", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()

doc = pymupdf.open(PDF_PATH)
total_pages = len(doc)

# Units based on TOC:
# Intro & TOC: 1 - 10
# Unit 1 (القيم الإسلامية): 11 - 82
# Unit 2 (الأعلام): 83 - 158
# Unit 3 (الوطن): 159 - 234

SECTIONS = [
    ("00_intro_and_toc.md", "مقدمة الكتاب وفهرس الوحدات", 1, 10),
    ("01_unit1_islamic_values.md", "الوحدة الأولى: القيم الإسلامية", 11, 82),
    ("02_unit2_notables.md", "الوحدة الثانية: الأعلام", 83, 158),
    ("03_unit3_homeland.md", "الوحدة الثالثة: الوطن", 159, total_pages),
]

summary_lines = [
    "# كتاب لغتي الخالدة — الصف الأول المتوسط (الفصل الدراسي الأول)",
    f"- إجمالي الصفحات: {total_pages}",
    "",
    "## الملفات المقسمة لتوفير الاستهلاك:",
]

for fname, title, p_start, p_end in SECTIONS:
    out_path = os.path.join(OUT_DIR, fname)
    chunks = [f"# {title} (ص {p_start} – {p_end})\n"]
    for p in range(p_start, p_end + 1):
        raw = doc[p - 1].get_text("text")
        cleaned = clean_arabic_text(raw)
        chunks.append(f"\n---\n## صفحة {p}\n\n{cleaned}\n")
    full_md = "\n".join(chunks)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(full_md)
    size_kb = os.path.getsize(out_path) / 1024.0
    summary_lines.append(f"- `{fname}`: {title} (ص {p_start}–{p_end}) — {size_kb:.1f} KB")

index_path = os.path.join(OUT_DIR, "INDEX.md")
with open(index_path, "w", encoding="utf-8") as f:
    f.write("\n".join(summary_lines) + "\n")

print("\n".join(summary_lines))
