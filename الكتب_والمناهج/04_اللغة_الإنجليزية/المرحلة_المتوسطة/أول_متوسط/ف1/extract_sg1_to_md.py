# -*- coding: utf-8 -*-
import os
import re
import pymupdf

PDF_PATH = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\اللغة الإنجليزية، الصف الأول المتوسط\SUPER GOAL1.pdf"
OUT_DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\اللغة الإنجليزية، الصف الأول المتوسط\md_supergoal1"

os.makedirs(OUT_DIR, exist_ok=True)

doc = pymupdf.open(PDF_PATH)
total_pages = len(doc)

# Note: Book page N in Student Book corresponds to PDF page N + 6 (since book p.2 is PDF p.8)
SECTIONS = [
    ("00_scope_and_sequence.md", "Title, Contents & Scope and Sequence", 1, 7),
    ("01_part1_units_1_to_4.md", "Part 1 (Term 1A): Units 1–4 + Expansion 1–4 (Book pp. 2–39)", 8, 45),
    ("02_part1_units_5_to_8.md", "Part 1 (Term 1B): Units 5–8 + Expansion 5–8 (Book pp. 40–77)", 46, 83),
    ("03_part2_units_9_to_12.md", "Part 2 (Term 2A): Units 9–12 + Expansion 9–12 (Book pp. 78–117)", 84, 123),
    ("04_part2_units_13_to_16.md", "Part 2 (Term 2B): Units 13–16 + Expansion 13–16 (Book pp. 118–155)", 124, 161),
    ("05_reference_vocab_reflections.md", "Vocabulary, Self Reflections, Irregular Verbs & Audio List (Book pp. 156–184)", 162, 189),
    ("06_workbook_units_1_to_16.md", "SuperGoal 1 Workbook (Units 1–16 & Expansions)", 190, total_pages),
]

summary_lines = [
    "# SuperGoal 1 — الصف الأول المتوسط (Student Book + Workbook — 2025/2026 Two-Semester Edition)",
    f"- Total PDF Pages: {total_pages}",
    "",
    "## Markdown Sections (Token-Saving Extraction):",
]

for fname, title, p_start, p_end in SECTIONS:
    out_path = os.path.join(OUT_DIR, fname)
    chunks = [f"# {title} (PDF pp. {p_start}–{p_end})\n"]
    for p in range(p_start, p_end + 1):
        raw = doc[p - 1].get_text("text")
        cleaned = re.sub(r"[ \t]+", " ", raw)
        cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
        chunks.append(f"\n---\n## PDF Page {p}\n\n{cleaned}\n")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(chunks))
    size_kb = os.path.getsize(out_path) / 1024.0
    summary_lines.append(f"- `{fname}`: {title} — {size_kb:.1f} KB")

with open(os.path.join(OUT_DIR, "INDEX.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(summary_lines) + "\n")

print("\n".join(summary_lines))
