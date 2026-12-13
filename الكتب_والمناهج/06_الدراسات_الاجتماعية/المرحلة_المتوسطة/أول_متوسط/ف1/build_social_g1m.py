# -*- coding: utf-8 -*-
import json, os, sys

DIR = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\الكتب_والمناهج\06_الدراسات_الاجتماعية\المرحلة_المتوسطة\أول_متوسط\ف1"
sys.path.insert(0, DIR)
from soc_data import UNITS, UNIT_TESTS

OUT_JS = r"c:\Users\TOSHIBA\.gemini\antigravity\scratch\تحضر\assets\js\social_grade1m_book_data.js"
W2E = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
SKIP_KEYS = {"id","uid","gradeId","stageId","subjectId","term_id","chapter_id","chapterId","lessonId","lessonType","type","sourceFile"}

def eastern(v):
    if isinstance(v, str): return v.translate(W2E)
    if isinstance(v, list): return [eastern(x) for x in v]
    if isinstance(v, dict): return {k: (v[k] if k in SKIP_KEYS else eastern(v[k])) for k in v}
    return v

chapters = []
lessons = {}
flat_bank = []
total_ws = 0
base_lessons = 0
tests_count = 0

for u in UNITS:
    ukey = u["key"]
    term_id = u["term"]
    term_label = "الفصل الدراسي الأول" if term_id == "term1" else "الفصل الدراسي الثاني"
    ch_id = f"soc-g1m-{term_id}-{ukey}"
    ch_lessons_meta = []

    for tup in u["lessons"]:
        lnum, ltitle, lpages, lidea, vocab, objs, concept, methods, golden, example, ws, mcqs, tfs, essays = tup
        lid = f"{ch_id}-l{lnum.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789'))}"
        base_lessons += 1
        ch_lessons_meta.append({"id": lid, "number": lnum, "title": ltitle, "pages": lpages, "status": "completed"})
        ws_objs = [{"q": q, "ans": a} for q, a in ws]
        total_ws += len(ws_objs)

        mcq_objs = []
        for idx, (q, opts, corr, diff, exp) in enumerate(mcqs, 1):
            mcq_objs.append({"q": q, "options": opts, "correct": corr, "difficulty": diff, "explanation": exp, "marks": 1, "source": "مقرر الدراسات الاجتماعية — أول متوسط"})
            flat_bank.append({"id": f"{lid}-mcq-{idx}", "uid": f"{lid}-mcq-{idx}", "type": "mcq", "typeLabel": "اختيار من متعدد",
                "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
                "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
                "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": q, "options": opts, "correct": corr, "explanation": exp, "difficulty": diff, "marks": 1, "source": "كتاب الدراسات الاجتماعية — أول متوسط"})

        tf_objs = []
        for idx, (stmt, is_t, diff, exp) in enumerate(tfs, 1):
            tf_objs.append({"statement": stmt, "q": stmt, "is_true": is_t, "difficulty": diff, "explanation": exp, "marks": 1, "source": "مقرر الدراسات الاجتماعية — أول متوسط"})
            flat_bank.append({"id": f"{lid}-tf-{idx}", "uid": f"{lid}-tf-{idx}", "type": "tf", "typeLabel": "صواب وخطأ",
                "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
                "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
                "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": stmt, "statement": stmt, "is_true": is_t, "explanation": exp, "difficulty": diff, "marks": 1, "source": "كتاب الدراسات الاجتماعية — أول متوسط"})

        essay_objs = []
        for idx, (q, ans, marks) in enumerate(essays, 1):
            essay_objs.append({"q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3, "source": "مقرر الدراسات الاجتماعية — أول متوسط"})
            flat_bank.append({"id": f"{lid}-essay-{idx}", "uid": f"{lid}-essay-{idx}", "type": "essay", "typeLabel": "سؤال مقالي",
                "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
                "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
                "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": lid, "lessonNumber": lnum, "lessonTitle": ltitle,
                "q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3, "source": "كتاب الدراسات الاجتماعية — أول متوسط"})

        lessons[lid] = {
            "id": lid, "subjectId": "social", "subject": "الدراسات الاجتماعية", "gradeId": "soc_g1m", "stageId": "intermediate",
            "number": lnum, "title": ltitle, "english_title": "", "grade": "الصف الأول المتوسط", "stage": "المرحلة المتوسطة",
            "term": term_label, "term_id": term_id, "chapter": f"{u['num']}: {u['title']}", "chapter_id": ch_id,
            "pages": lpages, "status": "completed", "badge": "مكتمل بالكامل", "lesson_idea": lidea,
            "vocabulary": vocab, "objectives": objs,
            "plan_5es": {
                "engage": f"طرح سؤال تمهيدي مثير للتفكير حول «{ltitle}» وربطه بواقع الطالب ومجتمعه.",
                "explore": f"قراءة نصوص الدرس وخرائطه ومخططاته التوضيحية ({lpages}) وتنفيذ الأنشطة التعاونية.",
                "explain": f"{concept} — {' '.join(methods[:2])}",
                "elaborate": f"تطبيق مفاهيم الدرس على المواقف الوطنية والحياتية: {example}",
                "evaluate": f"حل أسئلة تقويم الدرس ({ltitle}) ومراجعة المفاهيم الأساسية."
            },
            "prep": {
                "station1": {"title": "تهيئة الدرس والتقويم القبلي", "content": f"{lidea} | ربط موضوع الدرس بالواقع الوطني والتاريخي. | المكتسبات السابقة في الدراسات الاجتماعية.",
                    "diagnostic_check": f"ماذا تعرف مسبقاً عن {ltitle}؟", "real_world_intro": lidea, "prior_knowledge": "المعارف الجغرافية والتاريخية والوطنية السابقة."},
                "station2": {"title": "المفردات والمفاهيم الأساسية", "content": f"{concept} | {golden}",
                    "vocabulary": [{"ar": v, "en": "", "def": f"من المفاهيم الرئيسة في درس «{ltitle}»."} for v in vocab[:5]],
                    "key_concepts": " ".join(methods), "concept_map": golden},
                "station3": {"title": "استراتيجيات التدريس ومعالجة الأخطاء", "content": f"التعلم التعاوني، قراءة الخرائط والخطوط الزمنية، والحوار الموجه. | {golden}",
                    "teaching_strategies": "التعلم التعاوني، تحليل الخرائط والجداول، والحوار الموجه.",
                    "teacher_role": concept, "student_activities": example, "misconceptions": golden}
            },
            "summary": {"concept": concept, "methods": methods, "golden_rule": golden, "solved_example": example},
            "figures": [], "worksheet": {"title": f"ورقة العمل: {ltitle}", "questions": ws_objs},
            "quiz": {"mcq": mcq_objs, "tf": tf_objs, "essay": essay_objs}
        }

    # Unit Assessment
    t_title, t_mcqs, t_tfs, t_essays = UNIT_TESTS[ukey]
    tid = f"{ch_id}-test"
    tnum = f"تقويم {u['num'].replace('الوحدة ','')}"
    tests_count += 1
    ch_lessons_meta.append({"id": tid, "number": tnum, "title": t_title, "pages": u["test_pages"], "status": "completed", "lessonType": "chapter-test", "isAssessment": True})

    t_mcq_objs, t_tf_objs, t_essay_objs = [], [], []
    for idx, (q, opts, corr, diff, exp) in enumerate(t_mcqs, 1):
        t_mcq_objs.append({"q": q, "options": opts, "correct": corr, "difficulty": diff, "explanation": exp, "marks": 1, "source": t_title})
        flat_bank.append({"id": f"{tid}-mcq-{idx}", "uid": f"{tid}-mcq-{idx}", "type": "mcq", "typeLabel": "اختيار من متعدد",
            "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
            "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
            "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": tid, "lessonNumber": tnum, "lessonTitle": t_title,
            "q": q, "options": opts, "correct": corr, "explanation": exp, "difficulty": diff, "marks": 1, "source": t_title, "isAssessment": True})
    for idx, (stmt, is_t, diff, exp) in enumerate(t_tfs, 1):
        t_tf_objs.append({"statement": stmt, "q": stmt, "is_true": is_t, "difficulty": diff, "explanation": exp, "marks": 1, "source": t_title})
        flat_bank.append({"id": f"{tid}-tf-{idx}", "uid": f"{tid}-tf-{idx}", "type": "tf", "typeLabel": "صواب وخطأ",
            "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
            "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
            "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": tid, "lessonNumber": tnum, "lessonTitle": t_title,
            "q": stmt, "statement": stmt, "is_true": is_t, "explanation": exp, "difficulty": diff, "marks": 1, "source": t_title, "isAssessment": True})
    for idx, (q, ans, marks) in enumerate(t_essays, 1):
        t_essay_objs.append({"q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3, "source": t_title})
        flat_bank.append({"id": f"{tid}-essay-{idx}", "uid": f"{tid}-essay-{idx}", "type": "essay", "typeLabel": "سؤال مقالي",
            "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط — الدراسات الاجتماعية",
            "gradeId": "soc_g1m", "stage": "المرحلة المتوسطة", "term_id": term_id, "chapterId": ch_id,
            "chapterNumber": u["num"], "chapterTitle": u["title"], "lessonId": tid, "lessonNumber": tnum, "lessonTitle": t_title,
            "q": q, "ans": ans, "explanation": ans, "difficulty": "متوسط", "marks": marks, "lines": 3, "source": t_title, "isAssessment": True})

    lessons[tid] = {
        "id": tid, "subjectId": "social", "subject": "الدراسات الاجتماعية", "gradeId": "soc_g1m", "stageId": "intermediate",
        "number": tnum, "title": t_title, "english_title": "", "grade": "الصف الأول المتوسط", "stage": "المرحلة المتوسطة",
        "term": term_label, "term_id": term_id, "chapter": f"{u['num']}: {u['title']}", "chapter_id": ch_id,
        "pages": u["test_pages"], "status": "completed", "badge": "تقويم وحدة مكتمل", "isAssessment": True, "lessonType": "chapter-test",
        "lesson_idea": f"تقويم شامل لقياس مدى استيعاب دروس {u['num']} ({u['title']}).",
        "vocabulary": [u["title"], "تقويم الوحدة", "الربط التاريخي والجغرافي"],
        "objectives": [f"يراجع المتعلم أبرز مفاهيم {u['num']} ({u['title']}) ويطبقها في أسئلة متنوعة."],
        "plan_5es": {"engage": f"مراجعة سريعة لأفكار {u['num']}.", "explore": "قراءة أسئلة تقويم الوحدة.", "explain": "توضيح الإجابات والتعليلات.", "elaborate": "ربط المفاهيم بواقع الطالب.", "evaluate": "حل تقويم الوحدة كاملاً."},
        "prep": {
            "station1": {"title": "تهيئة تقويم الوحدة", "content": f"مراجعة مركزة لدروس {u['num']}: {u['title']}.", "diagnostic_check": f"ما أهم أفكار {u['num']}؟", "real_world_intro": u["title"], "prior_knowledge": "دروس الوحدة."},
            "station2": {"title": "خلاصة مفاهيم الوحدة", "content": f"يشمل {t_title} مهارات الفهم والتعليل والمقارنة.", "vocabulary": [], "key_concepts": f"مراجعة شاملة لدروس {u['num']}.", "concept_map": u["title"]},
            "station3": {"title": "التقويم والتغذية الراجعة", "content": "تصحيح إجابات الطلبة وتثبيت المفاهيم.", "teaching_strategies": "تقويم ختامي للوحدة.", "teacher_role": "مناقشة الحلول.", "student_activities": "حل التقويم.", "misconceptions": "التركيز على قراءة المطلوب بدقة."}
        },
        "summary": {"concept": f"مراجعة شاملة لجميع دروس {u['num']}: {u['title']}.", "methods": ["مراجعة التعريفات والمصطلحات.", "الربط بين السبب والنتيجة."], "golden_rule": "اقرأ السؤال بتركيز وحدد السبب والنتيجة والمفهوم الأساسي.", "solved_example": f"{t_essays[0][0]}\nالإجابة: {t_essays[0][1]}"},
        "figures": [], "worksheet": {"title": f"مراجعة: {t_title}", "questions": [{"q": t_essays[0][0], "ans": t_essays[0][1]}]},
        "quiz": {"mcq": t_mcq_objs, "tf": t_tf_objs, "essay": t_essay_objs}
    }

    chapters.append({
        "id": ch_id, "number": u["num"], "title": u["title"], "term_id": term_id, "term": term_label,
        "pages": u["pages"], "lessons_count": len(ch_lessons_meta), "status": "completed",
        "badge": f"مكتملة بالكامل ({len(ch_lessons_meta)} دروس وتقويم)", "lessons": ch_lessons_meta
    })

total_lessons = base_lessons + tests_count
total_qs = len(flat_bank)
book_data = eastern({
    "bookMeta": {
        "id": "soc_g1m", "title": "الدراسات الاجتماعية — الصف الأول المتوسط (الفصلان الأول والثاني)",
        "subject": "الدراسات الاجتماعية", "subjectId": "social", "grade": "الصف الأول المتوسط", "gradeId": "soc_g1m",
        "stage": "المرحلة المتوسطة", "stageId": "intermediate", "term": "الفصلان الأول والثاني", "term_id": "both",
        "edition": "طبعة ١٤٤٨ هـ / ٢٠٢٦ م", "pages": "٢٥٨ صفحة", "sourceFile": "مقرر الدراسات الاجتماعية _ كتاب الطالب.pdf",
        "chaptersCount": len(chapters), "total_chapters": len(chapters), "lessonsCount": total_lessons, "total_lessons": total_lessons,
        "baseLessonsCount": base_lessons, "base_lessons": base_lessons, "assessmentsCount": tests_count, "assessments_count": tests_count,
        "totalQuestions": total_qs, "total_quiz_questions": total_qs, "total_worksheet_questions": total_ws,
        "badge": f"مكتمل 100٪ (8 وحدات • {base_lessons} درساً + {tests_count} تقاويم)"
    },
    "term1Chapters": [c for c in chapters if c["term_id"] == "term1"],
    "term2Chapters": [c for c in chapters if c["term_id"] == "term2"],
    "chapters": chapters, "lessons": lessons, "flatQuestionBank": flat_bank
})

header = f"""/**
 * قاعدة بيانات مقرر الدراسات الاجتماعية للصف الأول المتوسط (الفصلان الأول والثاني — ٢٥٨ صفحة)
 * ٨ وحدات • {eastern(str(total_lessons))} عنصراً ({eastern(str(base_lessons))} درساً + {eastern(str(tests_count))} تقاويم وحدات) • {eastern(str(total_qs))} سؤالاً مصنفاً
 * أرقام عربية مشرقية ١٠٠٪
 */

window.SOCIAL_GRADE1M_BOOK_DATA = """

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write(header + json.dumps(book_data, ensure_ascii=False, indent=2) + ";\n")
print(f"Generated {OUT_JS}: Chapters={len(chapters)}, Lessons={total_lessons}, QuizQs={total_qs}, WsQs={total_ws}")
