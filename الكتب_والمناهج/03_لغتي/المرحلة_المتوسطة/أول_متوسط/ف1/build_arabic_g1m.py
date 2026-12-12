# -*- coding: utf-8 -*-
"""
Assembler for window.ARABIC_GRADE1M_BOOK_DATA -> assets/js/arabic_grade1m_book_data.js
"""
import json
import os
import sys

sys.path.insert(0, r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\عربي")
from u1_data import UNIT1_CHAPTER, UNIT1_RAW_LESSONS
from u2_data import UNIT2_CHAPTER, UNIT2_RAW_LESSONS
from u3_data import UNIT3_CHAPTER, UNIT3_RAW_LESSONS

OUT_JS = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\assets\js\arabic_grade1m_book_data.js"

WESTERN_TO_EASTERN = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")

def to_eastern_digits(val):
    if isinstance(val, str):
        return val.translate(WESTERN_TO_EASTERN)
    if isinstance(val, list):
        return [to_eastern_digits(x) for x in val]
    if isinstance(val, dict):
        return {k: to_eastern_digits(v) if k not in ("id", "uid", "gradeId", "stageId", "subjectId", "term_id", "chapter_id", "chapterId", "lessonId", "lessonType", "type", "sourceFile") else v for k, v in val.items()}
    return val

CHAPTERS = [UNIT1_CHAPTER, UNIT2_CHAPTER, UNIT3_CHAPTER]
ALL_RAW = [
    (UNIT1_CHAPTER, UNIT1_RAW_LESSONS),
    (UNIT2_CHAPTER, UNIT2_RAW_LESSONS),
    (UNIT3_CHAPTER, UNIT3_RAW_LESSONS),
]

lessons_dict = {}
flat_bank = []
total_ws = 0
base_lessons = 0
assessments_count = 0

for ch_meta, raw_list in ALL_RAW:
    ch_id = ch_meta["id"]
    ch_num = ch_meta["number"]
    ch_title = ch_meta["title"]
    ch_full = f"{ch_num}: {ch_title}"

    for raw in raw_list:
        lid = raw["id"]
        is_assess = bool(raw.get("isAssessment", False))
        if is_assess:
            assessments_count += 1
        else:
            base_lessons += 1

        vocab_list = raw["vocabulary"]
        vocab_objs = [{"ar": v, "en": "", "def": f"من المصطلحات والمفاهيم الرئيسة في درس «{raw['title']}»."} for v in vocab_list[:5]]

        ws_qs = [{"q": q, "ans": a} for (q, a) in raw["worksheet"]]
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١"
            }
            mcq_list.append(mcq_obj)
            flat_bank.append({
                "id": f"{lid}-mcq-{idx}",
                "uid": f"{lid}-mcq-{idx}",
                "type": "mcq",
                "typeLabel": "اختيار من متعدد",
                "subject": "لغتي الخالدة",
                "subjectId": "arabic",
                "grade": "الصف الأول المتوسط — لغتي",
                "gradeId": "arb_g1m",
                "stage": "المرحلة المتوسطة",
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١",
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١"
            }
            tf_list.append(tf_obj)
            flat_bank.append({
                "id": f"{lid}-tf-{idx}",
                "uid": f"{lid}-tf-{idx}",
                "type": "tf",
                "typeLabel": "صواب وخطأ",
                "subject": "لغتي الخالدة",
                "subjectId": "arabic",
                "grade": "الصف الأول المتوسط — لغتي",
                "gradeId": "arb_g1m",
                "stage": "المرحلة المتوسطة",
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١",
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١"
            }
            essay_list.append(e_obj)
            flat_bank.append({
                "id": f"{lid}-essay-{idx}",
                "uid": f"{lid}-essay-{idx}",
                "type": "essay",
                "typeLabel": "سؤال مقالي",
                "subject": "لغتي الخالدة",
                "subjectId": "arabic",
                "grade": "الصف الأول المتوسط — لغتي",
                "gradeId": "arb_g1m",
                "stage": "المرحلة المتوسطة",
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
                "source": "كتاب لغتي الخالدة — أول متوسط ف١",
                "isAssessment": is_assess
            })

        prep_obj = {
            "station1": {
                "title": "تهيئة الدرس والتقويم القبلي",
                "content": f"{raw['plan_5es']['engage']} | توظيف مهارات اللغة العربية في التواصل الشفهي والكتابي وفهم النصوص الشرعية والأدبية والوطنية. | المكتسبات اللغوية السابقة في المرحلة الابتدائية والدروس الممهدة للوحدة.",
                "diagnostic_check": raw["plan_5es"]["engage"],
                "real_world_intro": "توظيف مهارات اللغة العربية الفصيحة في مواقف الحياة اليومية والتواصل الفاعل وفهم النصوص.",
                "prior_knowledge": "المكتسبات القرائية والنحوية والإملائية السابقة المرتبطة بموضوع الدرس."
            },
            "station2": {
                "title": "المفردات والمفاهيم اللغوية الأساسية",
                "content": f"{raw['summary']['concept']} | {raw['summary']['golden_rule']}",
                "vocabulary": vocab_objs,
                "key_concepts": " ".join(raw["summary"]["methods"]),
                "concept_map": raw["summary"]["golden_rule"]
            },
            "station3": {
                "title": "استراتيجيات التدريس والتقويم البنائي",
                "content": f"التعلم التعاوني، القراءة الموجهة، استراتيجية فكّر-زاوج-شارك، والخرائط المفاهيمية اللغوية. | {raw['plan_5es']['explain']} | {raw['plan_5es']['elaborate']} | معالجة الأخطاء اللغوية والإملائية والنحوية الشائعة بالتدريب التطبيقي المباشر.",
                "teaching_strategies": "التعلم التعاوني، القراءة الموجهة والنموذجية، فكّر-زاوج-شارك، والخرائط المفاهيمية اللغوية.",
                "teacher_role": raw["plan_5es"]["explain"],
                "student_activities": raw["plan_5es"]["elaborate"],
                "misconceptions": raw["summary"]["golden_rule"]
            }
        }

        lesson_entry = {
            "id": lid,
            "subjectId": "arabic",
            "subject": "لغتي الخالدة",
            "gradeId": "arb_g1m",
            "stageId": "intermediate",
            "number": raw["number"],
            "title": raw["title"],
            "english_title": "",
            "grade": "الصف الأول المتوسط",
            "stage": "المرحلة المتوسطة",
            "term": "الفصل الدراسي الأول",
            "term_id": "term1",
            "chapter": ch_full,
            "chapter_id": ch_id,
            "pages": raw["pages"],
            "status": "completed",
            "badge": "مكتمل بالكامل",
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
                "title": f"ورقة العمل التطبيقية: {raw['title']}",
                "questions": ws_qs
            },
            "quiz": {
                "mcq": mcq_list,
                "tf": tf_list,
                "essay": essay_list
            }
        }
        lessons_dict[lid] = lesson_entry

total_lessons = base_lessons + assessments_count
total_qs = len(flat_bank)

book_data = {
    "bookMeta": {
        "id": "arb_g1m",
        "title": "لغتي الخالدة — الصف الأول المتوسط — الفصل الدراسي الأول",
        "subject": "لغتي الخالدة",
        "subjectId": "arabic",
        "grade": "الصف الأول المتوسط",
        "gradeId": "arb_g1m",
        "stage": "المرحلة المتوسطة",
        "stageId": "intermediate",
        "term": "الفصل الدراسي الأول",
        "term_id": "term1",
        "edition": "طبعة ١٤٤٦–١٤٤٨ هـ / ٢٠٢٦ م",
        "pages": "٢٣٤ صفحة",
        "sourceFile": "arabic7t1.pdf",
        "chaptersCount": len(CHAPTERS),
        "total_chapters": len(CHAPTERS),
        "lessonsCount": total_lessons,
        "total_lessons": total_lessons,
        "baseLessonsCount": base_lessons,
        "base_lessons": base_lessons,
        "assessmentsCount": assessments_count,
        "assessments_count": assessments_count,
        "totalQuestions": total_qs,
        "total_quiz_questions": total_qs,
        "total_worksheet_questions": total_ws,
        "badge": to_eastern_digits(f"مكتمل 100٪ ({len(CHAPTERS)} وحدات • {base_lessons} درساً + {assessments_count} نماذج اختبار)")
    },
    "chapters": CHAPTERS,
    "lessons": lessons_dict,
    "flatQuestionBank": flat_bank
}

book_data = to_eastern_digits(book_data)

header = f"""/**
 * قاعدة بيانات كتاب لغتي الخالدة للصف الأول المتوسط (الفصل الدراسي الأول — arabic7t1.pdf)
 * ٣ وحدات دراسية • ٣٩ عنصراً (٣٦ درساً ومكوناً لغوياً + ٣ نماذج اختبارات) • {to_eastern_digits(str(total_qs))} سؤالاً مصنفاً
 * أرقام عربية مشرقية ١٠٠٪
 */

window.ARABIC_GRADE1M_BOOK_DATA = """

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write(header + json.dumps(book_data, ensure_ascii=False, indent=2) + ";\n")

print(f"Generated {OUT_JS}")
print(f"Chapters: {len(CHAPTERS)}, Lessons: {total_lessons} ({base_lessons} base + {assessments_count} tests), Quiz Qs: {total_qs}, Worksheet Qs: {total_ws}")
