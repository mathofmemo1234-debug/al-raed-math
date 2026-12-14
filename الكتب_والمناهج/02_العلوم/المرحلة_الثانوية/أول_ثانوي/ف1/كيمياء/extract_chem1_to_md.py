# -*- coding: utf-8 -*-
import os, re, unicodedata, pymupdf

BASE_DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\الكتب_والمناهج\02_العلوم\المرحلة_الثانوية\أول_ثانوي\ف1\كيمياء"
SB_PATH = os.path.join(BASE_DIR, "مقرر الكيمياء 1  _كتاب الطالب.pdf")
LAB_PATH = os.path.join(BASE_DIR, "مقرر الكيمياء 1_ دليل التجارب العلمية.pdf")
OUT_DIR = os.path.join(BASE_DIR, "md_chemistry1")
os.makedirs(OUT_DIR, exist_ok=True)

def clean_text(raw: str) -> str:
    txt = unicodedata.normalize("NFKC", raw)
    for o, n in [("األ","الأ"),("اإل","الإ"),("اآل","الآ"),("لإا","الإ"),("لأا","الأ"),("|ص","ص"),("8ص","ص"),("zس","س"),("7ش","ش"),("6س","س"),("8ص","ص"),("9ص","ص")]:
        txt = txt.replace(o, n)
    txt = re.sub(r"[ \t]+", " ", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()

doc = pymupdf.open(SB_PATH)
total_pages = len(doc)

SECTIONS = [
    ("00_intro_and_toc.md", "مقدمة الكتاب والسلامة وفهرس المحتويات", 1, 11),
    ("01_ch1_intro_chemistry.md", "الفصل ١: مقدمة في علم الكيمياء (ص ١٢–٤١)", 12, 41),
    ("02_ch2_matter_properties.md", "الفصل ٢: المادة — الخواص والتغيرات (ص ٤٢–٧٣)", 42, 73),
    ("03_ch3_atomic_structure.md", "الفصل ٣: تركيب الذرة (ص ٧٤–١٠٩)", 74, 109),
    ("04_ch4_chemical_reactions.md", "الفصل ٤: التفاعلات الكيميائية (ص ١١٠–١٥١)", 110, 151),
    ("05_ch5_the_mole.md", "الفصل ٥: المول ومصادر تعليمية (ص ١٥٢–١٩٨)", 152, total_pages),
]

summary = ["# كيمياء ١ — نظام المسارات — السنة الأولى المشتركة (أول ثانوي)", f"- إجمالي صفحات كتاب الطالب: {total_pages}", ""]
for fn, title, p1, p2 in SECTIONS:
    out_p = os.path.join(OUT_DIR, fn)
    parts = [f"# {title}\n"]
    for p in range(p1, min(p2, total_pages) + 1):
        parts.append(f"\n---\n## صفحة {p}\n\n{clean_text(doc[p-1].get_text('text'))}\n")
    with open(out_p, "w", encoding="utf-8") as f:
        f.write("\n".join(parts))
    summary.append(f"- `{fn}`: {title} — {os.path.getsize(out_p)/1024:.1f} KB")

if os.path.exists(LAB_PATH):
    ldoc = pymupdf.open(LAB_PATH)
    lab_out = os.path.join(OUT_DIR, "06_lab_guide.md")
    lparts = [f"# دليل التجارب العملية — كيمياء ١ ({len(ldoc)} صفحة)\n"]
    for p in range(1, len(ldoc) + 1):
        lparts.append(f"\n---\n## صفحة {p}\n\n{clean_text(ldoc[p-1].get_text('text'))}\n")
    with open(lab_out, "w", encoding="utf-8") as f:
        f.write("\n".join(lparts))
    summary.append(f"- `06_lab_guide.md`: دليل التجارب العملية ({len(ldoc)} صفحة) — {os.path.getsize(lab_out)/1024:.1f} KB")

with open(os.path.join(OUT_DIR, "INDEX.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(summary) + "\n")

print("\n".join(summary))
