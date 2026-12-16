# -*- coding: utf-8 -*-
import json, os, sys

DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\الكتب_والمناهج\02_العلوم\المرحلة_الثانوية\أول_ثانوي\ف1\كيمياء"
sys.path.insert(0, DIR)
from chem1_data import CHAPTERS_SPEC

OUT_JS = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\assets\js\chemistry_grade1s_book_data.js"

chapters = []
lessons = {}
flat_bank = []
total_ws = 0
base_lessons = 0
tests_count = 0

for ch in CHAPTERS_SPEC:
    ch_id = f"chem-g1s-t1-{ch['key']}"
    ch_lessons_meta = []
    for item in ch["lessons"]:
        is_assess = len(item) > 14 and bool(item[14])
        lnum, ltitle, lpages, lidea, vocab, objs, concept, methods, golden, example, ws, mcqs, tfs, essays = item[:14]
        lid = f"{ch_id}-{'test' if is_assess else 'l' + lnum.replace('-', '_')}"
        if is_assess:
            tests_count += 1
            ch_lessons_meta.append({"id": lid, "number": lnum, "title": ltitle, "pages": lpages, "status": "completed", "lessonType": "chapter-test", "isAssessment": True})
        else:
            base_lessons += 1
            ch_lessons_meta.append({"id": lid, "number": lnum, "title": ltitle, "pages": lpages, "status": "completed"})

        ws_objs = [{"q": q, "ans": a, "isSecondary": True} for q, a in ws]
        total_ws += len(ws_objs)

        mcq_objs = []
        for idx, (q, opts, corr, diff, exp) in enumerate(mcqs, 1):
            mcq_objs.append({"q": q, "options": opts, "correct": corr, "difficulty": diff, "explanation": exp, "marks": 1, "isSecondary": True, "source": "مقرر الكيمياء 1 — نظام المسارات"})
            flat_bank.append({"id": f"{lid}-mcq-{idx}", "uid": f"{lid}-mcq-{idx}", "type": "mcq", "typeLabel": "اختيار من متعدد",
                "subject": "الكيمياء 1", "subjectId": "chemistry", "grade": "الصف الأول الثانوي — الكيمياء 1",
                "gradeId": "chem_g1s", "stage": "المرحلة الثانوية", "isSecondary": True, "term_id": "term1",
                "chapterId": ch_id, "chapterNumber": ch["num"], "chapterTitle": ch["title"],
                "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": q, "options": opts, "correct": corr, "explanation": exp, "difficulty": diff, "marks": 1,
                "source": "كتاب الكيمياء 1 — نظام المسارات", "isAssessment": is_assess})

        tf_objs = []
        for idx, (stmt, is_t, diff, exp) in enumerate(tfs, 1):
            tf_objs.append({"statement": stmt, "q": stmt, "is_true": is_t, "difficulty": diff, "explanation": exp, "marks": 1, "isSecondary": True, "source": "مقرر الكيمياء 1 — نظام المسارات"})
            flat_bank.append({"id": f"{lid}-tf-{idx}", "uid": f"{lid}-tf-{idx}", "type": "tf", "typeLabel": "صواب وخطأ",
                "subject": "الكيمياء 1", "subjectId": "chemistry", "grade": "الصف الأول الثانوي — الكيمياء 1",
                "gradeId": "chem_g1s", "stage": "المرحلة الثانوية", "isSecondary": True, "term_id": "term1",
                "chapterId": ch_id, "chapterNumber": ch["num"], "chapterTitle": ch["title"],
                "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": stmt, "statement": stmt, "is_true": is_t, "explanation": exp, "difficulty": diff, "marks": 1,
                "source": "كتاب الكيمياء 1 — نظام المسارات", "isAssessment": is_assess})

        essay_objs = []
        for idx, (q, ans, marks) in enumerate(essays, 1):
            essay_objs.append({"q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3, "isSecondary": True, "source": "مقرر الكيمياء 1 — نظام المسارات"})
            flat_bank.append({"id": f"{lid}-essay-{idx}", "uid": f"{lid}-essay-{idx}", "type": "essay", "typeLabel": "مسألة / سؤال مقالي",
                "subject": "الكيمياء 1", "subjectId": "chemistry", "grade": "الصف الأول الثانوي — الكيمياء 1",
                "gradeId": "chem_g1s", "stage": "المرحلة الثانوية", "isSecondary": True, "term_id": "term1",
                "chapterId": ch_id, "chapterNumber": ch["num"], "chapterTitle": ch["title"],
                "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3,
                "source": "كتاب الكيمياء 1 — نظام المسارات", "isAssessment": is_assess})

        lessons[lid] = {
            "id": lid, "subjectId": "chemistry", "subject": "الكيمياء 1", "gradeId": "chem_g1s", "stageId": "secondary", "isSecondary": True,
            "number": lnum, "title": ltitle, "english_title": "", "grade": "الصف الأول الثانوي (السنة الأولى المشتركة)", "stage": "المرحلة الثانوية",
            "term": "الفصل الدراسي الأول", "term_id": "term1", "chapter": f"{ch['num']}: {ch['title']}", "chapter_id": ch_id,
            "pages": lpages, "status": "completed", "badge": "تقويم فصل مكتمل" if is_assess else "مكتمل بالكامل",
            "isAssessment": is_assess, "lessonType": "chapter-test" if is_assess else "",
            "lesson_idea": lidea, "vocabulary": vocab, "objectives": objs,
            "plan_5es": {
                "engage": f"طرح التجربة الاستهلالية أو السؤال المحفز حول «{ltitle}» وربطه بالحياة اليومية والسلامة المخبرية.",
                "explore": f"تنفيذ النشاط الاستقصائي ومراجعة الرسوم والجداول والمعادلات في الكتاب ({lpages}) ودليل التجارب العملية.",
                "explain": f"{concept} — {' '.join(methods[:2])}",
                "elaborate": f"تطبيق مفاهيم وقوانين الدرس في حل المسائل التدريبية: {example}",
                "evaluate": f"تقويم فهم الطلبة عبر حل أسئلة التقويم والمسائل التطبيقية لدرس «{ltitle}»."
            },
            "prep": {
                "station1": {"title": "تهيئة الدرس والتقويم القبلي", "content": f"{lidea} | الربط مع الحياة والبيئة والتجارب العملية في المختبر. | المفاهيم العلمية السابقة.",
                    "diagnostic_check": f"ما معرفتك الأولية حول {ltitle}؟", "real_world_intro": lidea, "prior_knowledge": "مبادئ المادة والقياس في العلوم المتوسطة."},
                "station2": {"title": "المفردات والقوانين الكيميائية الأساسية", "content": f"{concept} | {golden}",
                    "vocabulary": [{"ar": v, "en": "", "def": f"مصطلح أساسي في درس «{ltitle}»."} for v in vocab[:5]],
                    "key_concepts": " ".join(methods), "concept_map": golden},
                "station3": {"title": "استراتيجيات التدريس ومعالجة الأخطاء", "content": f"الاستقصاء العلمي، حل المشكلات الكيميائية خطوة بخطوة، وتجارب دليل المختبر. | {golden}",
                    "teaching_strategies": "الاستقصاء المخبري الموجه، نمذجة الحسابات الكيميائية، والتعلم التعاوني.",
                    "teacher_role": concept, "student_activities": example, "misconceptions": golden}
            },
            "summary": {"concept": concept, "methods": methods, "golden_rule": golden, "solved_example": example},
            "figures": [], "worksheet": {"title": f"ورقة العمل: {ltitle}", "questions": ws_objs},
            "quiz": {"mcq": mcq_objs, "tf": tf_objs, "essay": essay_objs}
        }

    chapters.append({
        "id": ch_id, "number": ch["num"], "title": ch["title"], "term_id": "term1", "term": "الفصل الدراسي الأول",
        "pages": ch["pages"], "lessons_count": len(ch_lessons_meta), "status": "completed",
        "badge": f"مكتمل بالكامل ({len(ch_lessons_meta)} دروس وتقويم)", "lessons": ch_lessons_meta
    })

total_lessons = base_lessons + tests_count
total_qs = len(flat_bank)
book_data = {
    "bookMeta": {
        "id": "chem_g1s",
        "title": "الكيمياء 1 — السنة الأولى المشتركة (نظام المسارات — كامل الفصول الخمسة في ف1)",
        "subject": "الكيمياء 1", "subjectId": "chemistry", "grade": "الصف الأول الثانوي", "gradeId": "chem_g1s",
        "stage": "المرحلة الثانوية", "stageId": "secondary", "isSecondary": True,
        "term": "الفصل الدراسي الأول (شامل المقرر كاملاً)", "term_id": "term1",
        "edition": "طبعة 1448 هـ / 2026 م (كتاب الطالب + دليل التجارب العملية)",
        "pages": "198 صفحة + 46 صفحة دليل التجارب",
        "sourceFile": "مقرر الكيمياء 1  _كتاب الطالب.pdf",
        "chaptersCount": len(chapters), "total_chapters": len(chapters),
        "lessonsCount": total_lessons, "total_lessons": total_lessons,
        "baseLessonsCount": base_lessons, "base_lessons": base_lessons,
        "assessmentsCount": tests_count, "assessments_count": tests_count,
        "totalQuestions": total_qs, "total_quiz_questions": total_qs, "total_worksheet_questions": total_ws,
        "badge": f"مكتمل 100% (5 فصول • {base_lessons} درساً + {tests_count} تقاويم ومقنن)"
    },
    "chapters": chapters,
    "lessons": lessons,
    "flatQuestionBank": flat_bank
}

header = f"""/**
 * قاعدة بيانات مقرر الكيمياء 1 للصف الأول الثانوي (نظام المسارات — كامل الفصول في الفصل الأول)
 * 5 فصول دراسية • {total_lessons} عنصراً ({base_lessons} درساً + {tests_count} تقاويم فصول واختبارات مقننة) • {total_qs} سؤالاً مصنفاً
 * أرقام إنجليزية معتمدة للمرحلة الثانوية 100%
 */

window.CHEMISTRY_GRADE1S_BOOK_DATA = """

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write(header + json.dumps(book_data, ensure_ascii=False, indent=2) + ";\n")

print(f"Generated {OUT_JS}: Chapters={len(chapters)}, Lessons={total_lessons}, QuizQs={total_qs}, WsQs={total_ws}")
