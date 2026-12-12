# -*- coding: utf-8 -*-
"""
Assembler for window.ENGLISH_GRADE1M_BOOK_DATA -> assets/js/english_grade1m_book_data.js
Covers BOTH Term 1 (Part 1: Units 1–8 + Expansions) and Term 2 (Part 2: Units 9–16 + Expansions)
Uses Western digits & A/B/C/D options via isSecondary: true flag on items for authentic English formatting.
"""
import json
import sys

sys.path.insert(0, r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\اللغة الإنجليزية، الصف الأول المتوسط")
from sg1_term1_data import TERM1_CHAPTERS, TERM1_RAW_LESSONS
from sg1_term2_data import TERM2_CHAPTERS, TERM2_RAW_LESSONS

OUT_JS = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\assets\js\english_grade1m_book_data.js"

ALL_CHAPTERS = []
for ch in TERM1_CHAPTERS:
    c = dict(ch)
    c["term_id"] = "term1"
    c["term"] = "الفصل الدراسي الأول (Part 1)"
    ALL_CHAPTERS.append(c)
for ch in TERM2_CHAPTERS:
    c = dict(ch)
    c["term_id"] = "term2"
    c["term"] = "الفصل الدراسي الثاني (Part 2)"
    ALL_CHAPTERS.append(c)

CHAPTER_MAP = {c["id"]: c for c in ALL_CHAPTERS}

lessons_dict = {}
flat_bank = []
total_ws = 0
base_lessons = 0
assessments_count = 0

for term_id, term_label, raw_list in [
    ("term1", "الفصل الدراسي الأول", TERM1_RAW_LESSONS),
    ("term2", "الفصل الدراسي الثاني", TERM2_RAW_LESSONS),
]:
    for raw in raw_list:
        lid = raw["id"]
        ch_id = raw["chapter_id"]
        ch_meta = CHAPTER_MAP[ch_id]
        ch_num = ch_meta["number"]
        ch_title = ch_meta["title"]
        ch_full = f"{ch_num}: {ch_title}"
        is_assess = bool(raw.get("isAssessment", False))
        if is_assess:
            assessments_count += 1
        else:
            base_lessons += 1

        vocab_list = raw["vocabulary"]
        vocab_objs = [{"ar": v, "en": v, "def": f"Key vocabulary / structure from {raw['title']}."} for v in vocab_list[:5]]

        ws_qs = [{"q": q, "ans": a, "isSecondary": True} for (q, a) in raw["worksheet"]]
        total_ws += len(ws_qs)

        mcq_list = []
        for idx, (q, opts, corr, diff, exp) in enumerate(raw["mcq"], 1):
            mcq_obj = {
                "q": q,
                "options": opts,
                "correct": corr,
                "difficulty": diff,
                "explanation": exp,
                "marks": 1,
                "isSecondary": True,
                "source": "SuperGoal 1 — Student Book & Workbook"
            }
            mcq_list.append(mcq_obj)
            flat_bank.append({
                "id": f"{lid}-mcq-{idx}",
                "uid": f"{lid}-mcq-{idx}",
                "type": "mcq",
                "typeLabel": "Multiple Choice (اختيار من متعدد)",
                "subject": "اللغة الإنجليزية (SuperGoal 1)",
                "subjectId": "english",
                "grade": "الصف الأول المتوسط — الإنجليزية",
                "gradeId": "eng_g1m",
                "stage": "المرحلة المتوسطة",
                "term_id": term_id,
                "isSecondary": True,
                "chapterId": ch_id,
                "chapterNumber": ch_num,
                "chapterTitle": ch_title,
                "lessonId": lid,
                "lessonNumber": raw["number"],
                "lessonTitle": raw["title"],
                "q": q,
                "options": opts,
                "correct": corr,
                "explanation": exp,
                "difficulty": diff,
                "marks": 1,
                "source": "SuperGoal 1 — First Intermediate",
                "isAssessment": is_assess
            })

        tf_list = []
        for idx, (stmt, is_t, diff, exp) in enumerate(raw["tf"], 1):
            tf_obj = {
                "statement": stmt,
                "q": stmt,
                "is_true": is_t,
                "difficulty": diff,
                "explanation": exp,
                "marks": 1,
                "isSecondary": True,
                "source": "SuperGoal 1 — Student Book & Workbook"
            }
            tf_list.append(tf_obj)
            flat_bank.append({
                "id": f"{lid}-tf-{idx}",
                "uid": f"{lid}-tf-{idx}",
                "type": "tf",
                "typeLabel": "True / False (صواب وخطأ)",
                "subject": "اللغة الإنجليزية (SuperGoal 1)",
                "subjectId": "english",
                "grade": "الصف الأول المتوسط — الإنجليزية",
                "gradeId": "eng_g1m",
                "stage": "المرحلة المتوسطة",
                "term_id": term_id,
                "isSecondary": True,
                "chapterId": ch_id,
                "chapterNumber": ch_num,
                "chapterTitle": ch_title,
                "lessonId": lid,
                "lessonNumber": raw["number"],
                "lessonTitle": raw["title"],
                "q": stmt,
                "statement": stmt,
                "is_true": is_t,
                "explanation": exp,
                "difficulty": diff,
                "marks": 1,
                "source": "SuperGoal 1 — First Intermediate",
                "isAssessment": is_assess
            })

        essay_list = []
        for idx, item in enumerate(raw["essay"], 1):
            q, ans, marks = item[0], item[1], item[2]
            e_obj = {
                "q": q,
                "ans": ans,
                "explanation": ans,
                "difficulty": "متوسط",
                "marks": marks,
                "lines": 3,
                "isSecondary": True,
                "source": "SuperGoal 1 — Writing & Grammar"
            }
            essay_list.append(e_obj)
            flat_bank.append({
                "id": f"{lid}-essay-{idx}",
                "uid": f"{lid}-essay-{idx}",
                "type": "essay",
                "typeLabel": "Writing / Open Question (سؤال كتابي)",
                "subject": "اللغة الإنجليزية (SuperGoal 1)",
                "subjectId": "english",
                "grade": "الصف الأول المتوسط — الإنجليزية",
                "gradeId": "eng_g1m",
                "stage": "المرحلة المتوسطة",
                "term_id": term_id,
                "isSecondary": True,
                "chapterId": ch_id,
                "chapterNumber": ch_num,
                "chapterTitle": ch_title,
                "lessonId": lid,
                "lessonNumber": raw["number"],
                "lessonTitle": raw["title"],
                "q": q,
                "ans": ans,
                "explanation": ans,
                "difficulty": "متوسط",
                "marks": marks,
                "lines": 3,
                "source": "SuperGoal 1 — First Intermediate",
                "isAssessment": is_assess
            })

        prep_obj = {
            "station1": {
                "title": "Warm-Up & Diagnostic Check (التهيئة والتقويم القبلي)",
                "content": f"{raw['plan_5es']['engage']} | Communicative real-life English practice in speaking, listening, reading, and writing. | Prior vocabulary and structures from earlier SuperGoal units.",
                "diagnostic_check": raw["plan_5es"]["engage"],
                "real_world_intro": "Authentic communicative English for daily conversations, school, travel, and cultural exchange.",
                "prior_knowledge": "Previously learned SuperGoal vocabulary, basic sentence order, and pronunciation patterns."
            },
            "station2": {
                "title": "Key Vocabulary & Grammar Rules (المفردات والقواعد الأساسية)",
                "content": f"{raw['summary']['concept']} | {raw['summary']['golden_rule']}",
                "vocabulary": vocab_objs,
                "key_concepts": " ".join(raw["summary"]["methods"]),
                "concept_map": raw["summary"]["golden_rule"]
            },
            "station3": {
                "title": "Teaching Strategies & Common Errors (استراتيجيات التدريس ومعالجة الأخطاء)",
                "content": f"Communicative Language Teaching (CLT), Pair Role-Play, Think-Pair-Share & Inductive Grammar Discovery. | {raw['plan_5es']['explain']} | {raw['plan_5es']['elaborate']} | {raw['summary']['golden_rule']}",
                "teaching_strategies": "Communicative Language Teaching (CLT), Pair Role-Play, Audio-Lingual Modeling, and Think-Pair-Share.",
                "teacher_role": raw["plan_5es"]["explain"],
                "student_activities": raw["plan_5es"]["elaborate"],
                "misconceptions": raw["summary"]["golden_rule"]
            }
        }

        lessons_dict[lid] = {
            "id": lid,
            "subjectId": "english",
            "subject": "اللغة الإنجليزية",
            "gradeId": "eng_g1m",
            "stageId": "intermediate",
            "isSecondary": True,
            "number": raw["number"],
            "title": raw["title"],
            "english_title": raw["title"],
            "grade": "الصف الأول المتوسط",
            "stage": "المرحلة المتوسطة",
            "term": term_label,
            "term_id": term_id,
            "chapter": ch_full,
            "chapter_id": ch_id,
            "pages": raw["pages"],
            "status": "completed",
            "badge": "Complete",
            "isAssessment": is_assess,
            "lessonType": raw.get("lessonType", ""),
            "lesson_idea": raw["lesson_idea"],
            "vocabulary": vocab_list,
            "objectives": raw["objectives"],
            "plan_5es": raw["plan_5es"],
            "prep": prep_obj,
            "summary": raw["summary"],
            "figures": [],
            "worksheet": {
                "title": f"Worksheet: {raw['title']}",
                "questions": ws_qs
            },
            "quiz": {
                "mcq": mcq_list,
                "tf": tf_list,
                "essay": essay_list
            }
        }

total_lessons = base_lessons + assessments_count
total_qs = len(flat_bank)

book_data = {
    "bookMeta": {
        "id": "eng_g1m",
        "title": "SuperGoal 1 — اللغة الإنجليزية للصف الأول المتوسط (الفصلان الأول والثاني)",
        "subject": "اللغة الإنجليزية",
        "subjectId": "english",
        "grade": "الصف الأول المتوسط",
        "gradeId": "eng_g1m",
        "stage": "المرحلة المتوسطة",
        "stageId": "intermediate",
        "isSecondary": True,
        "term": "الفصلان الأول والثاني (Part 1 & Part 2)",
        "term_id": "both",
        "edition": "طبعة 2025 / 2026 م (McGraw-Hill — 16 Units + Workbook)",
        "pages": "272 Pages (Student Book + Workbook)",
        "sourceFile": "SUPER GOAL1.pdf",
        "chaptersCount": len(ALL_CHAPTERS),
        "total_chapters": len(ALL_CHAPTERS),
        "lessonsCount": total_lessons,
        "total_lessons": total_lessons,
        "baseLessonsCount": base_lessons,
        "base_lessons": base_lessons,
        "assessmentsCount": assessments_count,
        "assessments_count": assessments_count,
        "totalQuestions": total_qs,
        "total_quiz_questions": total_qs,
        "total_worksheet_questions": total_ws,
        "badge": f"مكتمل 100% (ف1 + ف2 • 16 وحدة • {total_lessons} درساً ومراجعة)"
    },
    "term1Chapters": [c for c in ALL_CHAPTERS if c["term_id"] == "term1"],
    "term2Chapters": [c for c in ALL_CHAPTERS if c["term_id"] == "term2"],
    "chapters": ALL_CHAPTERS,
    "lessons": lessons_dict,
    "flatQuestionBank": flat_bank
}

header = f"""/**
 * قاعدة بيانات كتاب اللغة الإنجليزية SuperGoal 1 للصف الأول المتوسط (الفصلان الدراسيان الأول والثاني)
 * 16 Units (Part 1: Units 1–8 + Part 2: Units 9–16) + 4 Expansion Reviews • {total_lessons} Lessons • {total_qs} Classified Questions
 */

window.ENGLISH_GRADE1M_BOOK_DATA = """

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write(header + json.dumps(book_data, ensure_ascii=False, indent=2) + ";\n")

print(f"Generated {OUT_JS}")
print(f"Chapters: {len(ALL_CHAPTERS)}, Lessons: {total_lessons} ({base_lessons} base + {assessments_count} expansions), Quiz Qs: {total_qs}, Worksheet Qs: {total_ws}")
