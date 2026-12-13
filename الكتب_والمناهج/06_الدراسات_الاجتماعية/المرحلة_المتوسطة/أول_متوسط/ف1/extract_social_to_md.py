# -*- coding: utf-8 -*-
import os
import re
import pymupdf

BASE_DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\الكتب_والمناهج\06_الدراسات_الاجتماعية\المرحلة_المتوسطة\أول_متوسط\ف1"
PDF_PATH = os.path.join(BASE_DIR, "مقرر الدراسات الاجتماعية _ كتاب الطالب.pdf")
OUT_DIR = os.path.join(BASE_DIR, "md_social_g1m")

os.makedirs(OUT_DIR, exist_ok=True)

# Normalize Arabic presentation forms (FE70-FEFF, FB50-FDFF) using unicodedata NFKC
import unicodedata

REPLACEMENTS = [
    ("األ", "الأ"),
    ("اإل", "الإ"),
    ("اآل", "الآ"),
    ("أل", "لأ"),
    ("إل", "لإ"),
    ("آل", "لآ"),
    ("ا ا", "ا"),
    ("ال ", "لا "),
]

def clean_text(raw: str) -> str:
    txt = unicodedata.normalize("NFKC", raw)
    # Fix reversed ligatures common in Arabic PDF extraction
    txt = txt.replace("األ", "الأ").replace("اإل", "الإ").replace("اآل", "الآ")
    txt = txt.replace("لإا", "الإ").replace("لأا", "الأ")
    txt = re.sub(r"[ \t]+", " ", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()

doc = pymupdf.open(PDF_PATH)
total_pages = len(doc)

SECTIONS = [
    ("00_intro_and_toc.md", "المقدمة وفهرس الجزأين الأول والثاني", [1, 2, 4, 5, 6, 7, 8, 9, 147, 148, 149]),
    ("01_term1_unit1_universe_earth.md", "الفصل ١ — الوحدة الأولى: الكون والأرض (الدروس ١–٥ + التقويم)", list(range(10, 44))),
    ("02_term1_unit2_civilizations.md", "الفصل ١ — الوحدة الثانية: الحضارات (الدروس ٦–١٠ + التقويم)", list(range(44, 76))),
    ("03_term1_unit3_planning.md", "الفصل ١ — الوحدة الثالثة: التخطيط (الدرسان ١١–١٢ + التقويم)", list(range(76, 90))),
    ("04_term1_unit4_prophetic_era.md", "الفصل ١ — الوحدة الرابعة: العصر النبوي (الدروس ١٣–١٩ + التقويم)", list(range(90, 147))),
    ("05_term2_unit5_rashidun_caliphs.md", "الفصل ٢ — الوحدة الخامسة: عصر الخلفاء الراشدين (الدروس ٢٠–٢٣ + التقويم)", list(range(150, 184))),
    ("06_term2_unit6_personal_identity.md", "الفصل ٢ — الوحدة السادسة: الهوية الشخصية (الدروس ٢٤–٢٦ + التقويم)", list(range(184, 202))),
    ("07_term2_unit7_national_security.md", "الفصل ٢ — الوحدة السابعة: الأمن الوطني (الدروس ٢٧–٣١ + التقويم)", list(range(202, 236))),
    ("08_term2_unit8_dialogue.md", "الفصل ٢ — الوحدة الثامنة: الحوار (الدروس ٣٢–٣٥ + التقويم)", list(range(236, total_pages + 1))),
]

summary_lines = [
    "# مقرر الدراسات الاجتماعية — الصف الأول المتوسط (الجزء الأول ف١ + الجزء الثاني ف٢)",
    f"- إجمالي صفحات الكتاب: {total_pages}",
    "",
    "## ملفات الـ Markdown المقسمة بالوحدات (لتوفير الاستهلاك):",
]

for fname, title, page_list in SECTIONS:
    out_path = os.path.join(OUT_DIR, fname)
    chunks = [f"# {title}\n"]
    for p in page_list:
        if 1 <= p <= total_pages:
            cleaned = clean_text(doc[p - 1].get_text("text"))
            chunks.append(f"\n---\n## صفحة {p}\n\n{cleaned}\n")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(chunks))
    kb = os.path.getsize(out_path) / 1024.0
    summary_lines.append(f"- `{fname}`: {title} — {kb:.1f} KB")

with open(os.path.join(OUT_DIR, "INDEX.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(summary_lines) + "\n")

print("\n".join(summary_lines))
