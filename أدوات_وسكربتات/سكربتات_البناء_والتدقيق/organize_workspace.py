# -*- coding: utf-8 -*-
"""
Organizes the workspace into a clean, future-ready folder hierarchy for textbooks,
markdown extractions, build scripts, and standalone documents while keeping all
tracked web app assets and linked vault/suite files intact.
"""
import os
import shutil

ROOT = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر"
BOOKS_ROOT = os.path.join(ROOT, "الكتب_والمناهج")

# 1. Create standardized subject -> stage -> grade -> term directories for all subjects
SUBJECT_DIRS = [
    "01_الرياضيات",
    "02_العلوم",
    "03_لغتي",
    "04_اللغة_الإنجليزية",
    "05_الدراسات_الإسلامية",
    "06_الدراسات_الاجتماعية",
    "07_المهارات_الرقمية",
    "08_القدرات_والتحصيلي_ونافس",
]

STANDARD_GRADES = [
    os.path.join("المرحلة_الابتدائية", "أول_ابتدائي"),
    os.path.join("المرحلة_الابتدائية", "ثاني_ابتدائي"),
    os.path.join("المرحلة_الابتدائية", "ثالث_ابتدائي"),
    os.path.join("المرحلة_الابتدائية", "رابع_ابتدائي"),
    os.path.join("المرحلة_الابتدائية", "خامس_ابتدائي"),
    os.path.join("المرحلة_الابتدائية", "سادس_ابتدائي"),
    os.path.join("المرحلة_المتوسطة", "أول_متوسط"),
    os.path.join("المرحلة_المتوسطة", "ثاني_متوسط"),
    os.path.join("المرحلة_المتوسطة", "ثالث_متوسط"),
    os.path.join("المرحلة_الثانوية", "أول_ثانوي"),
    os.path.join("المرحلة_الثانوية", "ثاني_ثانوي"),
    os.path.join("المرحلة_الثانوية", "ثالث_ثانوي"),
]

for subj in SUBJECT_DIRS:
    subj_path = os.path.join(BOOKS_ROOT, subj)
    os.makedirs(subj_path, exist_ok=True)
    if subj != "08_القدرات_والتحصيلي_ونافس":
        for g in STANDARD_GRADES:
            for term in ("ف1", "ف2"):
                os.makedirs(os.path.join(subj_path, g, term), exist_ok=True)
    else:
        for track in ("نافس_ابتدائي_ومتوسط", "القدرات_العامة_كمي_ولفظي", "التحصيلي_العلمي"):
            os.makedirs(os.path.join(subj_path, track), exist_ok=True)

# Additional archive folders for root clutter (untracked utilities & old scripts)
SCRIPTS_ARCHIVE = os.path.join(ROOT, "أدوات_وسكربتات", "سكربتات_البناء_والتدقيق")
ADMIN_TOOLS_DIR = os.path.join(ROOT, "أدوات_وسكربتات", "أدوات_النظام")
RECORDS_DIR = os.path.join(ROOT, "سجلات_وملفات_إدارية")
os.makedirs(SCRIPTS_ARCHIVE, exist_ok=True)
os.makedirs(ADMIN_TOOLS_DIR, exist_ok=True)
os.makedirs(RECORDS_DIR, exist_ok=True)

def safe_move(src, dst_dir, new_name=None):
    if not os.path.exists(src):
        return False
    os.makedirs(dst_dir, exist_ok=True)
    target_name = new_name if new_name else os.path.basename(src)
    dst = os.path.join(dst_dir, target_name)
    if os.path.abspath(src) == os.path.abspath(dst):
        return False
    if os.path.exists(dst):
        if os.path.isdir(src) and os.path.isdir(dst):
            for item in os.listdir(src):
                safe_move(os.path.join(src, item), dst)
            try:
                os.rmdir(src)
            except OSError:
                pass
            return True
        else:
            os.remove(dst)
    shutil.move(src, dst)
    return True

moved_log = []

# 2. Move Math textbooks from root into الكتب_والمناهج/01_الرياضيات/...
math_moves = [
    ("6 ب.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_الابتدائية", "سادس_ابتدائي", "ف1")),
    ("1m.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_المتوسطة", "أول_متوسط", "ف1")),
    ("2م.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_المتوسطة", "ثاني_متوسط", "ف1")),
    ("3m.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_المتوسطة", "ثالث_متوسط", "ف1")),
    ("1s.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_الثانوية", "أول_ثانوي", "ف1")),
    ("2S.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_الثانوية", "ثاني_ثانوي", "ف1")),
    ("3S.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_الثانوية", "ثالث_ثانوي", "ف1")),
    ("صيغ معادلة المستقيم.pdf", os.path.join(BOOKS_ROOT, "01_الرياضيات", "المرحلة_الثانوية", "أول_ثانوي", "ف1")),
    ("نافس.pdf", os.path.join(BOOKS_ROOT, "08_القدرات_والتحصيلي_ونافس", "نافس_ابتدائي_ومتوسط")),
]
for fname, target in math_moves:
    if safe_move(os.path.join(ROOT, fname), target):
        moved_log.append(f"Moved {fname} -> {os.path.relpath(target, ROOT)}")

# 3. Move Science (علوم/ف1/*) -> الكتب_والمناهج/02_العلوم/المرحلة_المتوسطة/أول_متوسط/ف1
sci_old = os.path.join(ROOT, "علوم", "ف1")
sci_target = os.path.join(BOOKS_ROOT, "02_العلوم", "المرحلة_المتوسطة", "أول_متوسط", "ف1")
if os.path.exists(sci_old):
    for item in os.listdir(sci_old):
        safe_move(os.path.join(sci_old, item), sci_target)
        moved_log.append(f"Moved علوم/ف1/{item} -> {os.path.relpath(sci_target, ROOT)}")
    try:
        os.rmdir(sci_old)
        os.rmdir(os.path.join(ROOT, "علوم"))
    except OSError:
        pass

# 4. Move Arabic (عربي/*) -> الكتب_والمناهج/03_لغتي/المرحلة_المتوسطة/أول_متوسط/ف1
arb_old = os.path.join(ROOT, "عربي")
arb_target = os.path.join(BOOKS_ROOT, "03_لغتي", "المرحلة_المتوسطة", "أول_متوسط", "ف1")
if os.path.exists(arb_old):
    for item in os.listdir(arb_old):
        if item == "__pycache__":
            shutil.rmtree(os.path.join(arb_old, item), ignore_errors=True)
            continue
        safe_move(os.path.join(arb_old, item), arb_target)
        moved_log.append(f"Moved عربي/{item} -> {os.path.relpath(arb_target, ROOT)}")
    try:
        os.rmdir(arb_old)
    except OSError:
        pass

# Also move kifayat_1_interactive.html into Secondary Arabic 1s
if safe_move(os.path.join(ROOT, "kifayat_1_interactive.html"), os.path.join(BOOKS_ROOT, "03_لغتي", "المرحلة_الثانوية", "أول_ثانوي", "ف1")):
    moved_log.append("Moved kifayat_1_interactive.html -> الكتب_والمناهج/03_لغتي/المرحلة_الثانوية/أول_ثانوي/ف1")

# 5. Move English (اللغة الإنجليزية، الصف الأول المتوسط/*) -> الكتب_والمناهج/04_اللغة_الإنجليزية/المرحلة_المتوسطة/أول_متوسط/ف1_وف2_SuperGoal1
eng_old = os.path.join(ROOT, "اللغة الإنجليزية، الصف الأول المتوسط")
eng_target = os.path.join(BOOKS_ROOT, "04_اللغة_الإنجليزية", "المرحلة_المتوسطة", "أول_متوسط", "ف1")
if os.path.exists(eng_old):
    for item in os.listdir(eng_old):
        if item == "__pycache__":
            shutil.rmtree(os.path.join(eng_old, item), ignore_errors=True)
            continue
        safe_move(os.path.join(eng_old, item), eng_target)
        moved_log.append(f"Moved English 1M/{item} -> {os.path.relpath(eng_target, ROOT)}")
    try:
        os.rmdir(eng_old)
    except OSError:
        pass

# 6. Move قدرات folder contents into الكتب_والمناهج/08_القدرات_والتحصيلي_ونافس/القدرات_العامة_كمي_ولفظي
qud_old = os.path.join(ROOT, "قدرات")
qud_target = os.path.join(BOOKS_ROOT, "08_القدرات_والتحصيلي_ونافس", "القدرات_العامة_كمي_ولفظي")
if os.path.exists(qud_old):
    for item in os.listdir(qud_old):
        safe_move(os.path.join(qud_old, item), qud_target)
        moved_log.append(f"Moved قدرات/{item} -> {os.path.relpath(qud_target, ROOT)}")
    try:
        os.rmdir(qud_old)
    except OSError:
        pass

# 7. Move untracked system/admin scripts & spreadsheets out of root for cleanliness (KEEP run_server.py in root!)
admin_files = [
    "optimize_admin_log.txt",
    "optimize_network_and_chrome.ps1",
    "run_as_admin.bat",
    "الصاروخ_تسريع_الجهاز_الخارق.bat",
    "تشغيل_الأداة_كمسؤول_مباشرة.vbs",
]
for af in admin_files:
    if safe_move(os.path.join(ROOT, af), ADMIN_TOOLS_DIR):
        moved_log.append(f"Moved {af} -> أدوات_وسكربتات/أدوات_النظام")

record_files = [
    "أول ثانوي.xls",
    "ثالث متوسط.xls",
    "سجل المتابعة.docx",
    "سجل_متابعة_الرياضيات_ثالث_متوسط.pdf",
    "سجل_متابعة_الرياضيات_ثالث_متوسط_أ_محمد_جمعة.docx",
    "دليل الطالب للاستخدام الأمثل _ منصة إتقان الإنجليزية.html",
    "my logo.jfif",
    "شعار المتقدمة.png",
]
for rf in record_files:
    if safe_move(os.path.join(ROOT, rf), RECORDS_DIR):
        moved_log.append(f"Moved {rf} -> سجلات_وملفات_إدارية")

# 8. Move one-off helper Python scripts in root (EXCEPT run_server.py!) into أدوات_وسكربتات/سكربتات_البناء_والتدقيق
for item in os.listdir(ROOT):
    full_p = os.path.join(ROOT, item)
    if os.path.isfile(full_p) and item.endswith(".py") and item not in ("run_server.py", "organize_workspace.py"):
        if safe_move(full_p, SCRIPTS_ARCHIVE):
            moved_log.append(f"Archived script {item}")

# 9. Write a clear README guide inside الكتب_والمناهج explaining where to place future books
readme_content = """# 📚 دليل مجلد «الكتب والمناهج» — منصة الرائد التعليمية

تم تصميم هذا الهيكل القياسي الموحّد لوضع جميع الكتب الدراسية (PDF) ونسخها المحولة إلى **Markdown (`.md`)** لتوفير الاستهلاك مستقبلاً بكل سهولة وانتظام:

## 🗂️ التقسيم الرئيسي حسب المواد
- `01_الرياضيات/` — كتب الرياضيات (المرحلة الابتدائية • المتوسطة • الثانوية / ف١ وف٢)
- `02_العلوم/` — كتب العلوم والفيزياء والكيمياء والأحياء (الابتدائية • المتوسطة • الثانوية / ف١ وف٢)
- `03_لغتي/` — كتب لغتي الجميلة ولغتي الخالدة والكفايات اللغوية (يضم حالياً `arabic7t1.pdf` + `md_arabic7t1/`)
- `04_اللغة_الإنجليزية/` — كتب `We Can` و `SuperGoal` و `MegaGoal` (يضم حالياً `SUPER GOAL1.pdf` + `md_supergoal1/`)
- `05_الدراسات_الإسلامية/` — كتب القرآن والتجويد والتوحيد والفقه والحديث والتفسير
- `06_الدراسات_الاجتماعية/` — كتب الدراسات الاجتماعية والتاريخ والجغرافيا
- `07_المهارات_الرقمية/` — كتب المهارات الرقمية والتقنية الرقمية
- `08_القدرات_والتحصيلي_ونافس/` — حقائب اختبارات نافس الوطنية والقدرات العامة والتحصيلي

## 💡 طريقة إضافة أي كتاب جديد بأقل استهلاك
1. ضع ملف `PDF` في مجلد المادة والصف والفصل المناسب (مثلاً: `02_العلوم/المرحلة_المتوسطة/ثاني_متوسط/ف1/`).
2. اطلب من المساعد تحويله إلى مجلد `md_<اسم_الكتاب>/` مقسم حسب الوحدات أو الفصول، ثم بناء ملف البيانات `assets/js/<subject>_grade<X>_book_data.js` وربطه بالمنصة.
"""

with open(os.path.join(BOOKS_ROOT, "README_دليل_وضع_الكتب.md"), "w", encoding="utf-8") as f:
    f.write(readme_content)

print(f"Organization complete. Total operations: {len(moved_log)}")
for line in moved_log[:35]:
    print(" -", line)
if len(moved_log) > 35:
    print(f" ... and {len(moved_log) - 35} more scripts archived.")
