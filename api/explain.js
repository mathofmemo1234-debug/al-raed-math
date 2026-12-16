/**
 * Vercel Serverless Function: /api/explain
 * Generates a detailed, curriculum-aligned Arabic explanation & step-by-step solution
 * from text topics OR uploaded/camera question images using Gemini Vision.
 * Reads GEMINI_API_KEY strictly from server environment variables.
 */

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_IMAGE_B64_CHARS = 3500000;

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'يُسمح بطلبات POST فقط.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ ok: false, code: 'INVALID_JSON', message: 'صيغة البيانات المرسلة غير صالحة.' });
    }
  }
  body = body && typeof body === 'object' ? body : {};

  const topic = String(body.topic || '').trim();
  let rawImageB64 = String(body.imageBase64 || '').trim();
  let imageMime = String(body.imageMimeType || 'image/jpeg').trim().toLowerCase();

  if (rawImageB64.startsWith('data:')) {
    const dataMatch = rawImageB64.match(/^data:([^;]+);base64,([\s\S]+)$/i);
    if (dataMatch) {
      imageMime = String(dataMatch[1] || imageMime).trim().toLowerCase();
      rawImageB64 = String(dataMatch[2] || '').trim();
    }
  }
  if (imageMime === 'image/jpg') imageMime = 'image/jpeg';

  const hasImage = Boolean(rawImageB64);
  if (!topic && !hasImage) {
    return res.status(400).json({ ok: false, code: 'MISSING_INPUT', message: 'يرجى كتابة الجزئية أو التقاط/رفع صورة للسؤال.' });
  }
  if (topic.length > 500) {
    return res.status(400).json({ ok: false, code: 'TOPIC_TOO_LONG', message: 'نص السؤال أو الملاحظة طويل جداً (الحد الأقصى 500 حرف).' });
  }
  if (hasImage) {
    if (!ALLOWED_IMAGE_MIMES.has(imageMime)) {
      return res.status(400).json({ ok: false, code: 'UNSUPPORTED_IMAGE_TYPE', message: 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP.' });
    }
    const cleanCheck = rawImageB64.replace(/\s+/g, '');
    if (cleanCheck.length > MAX_IMAGE_B64_CHARS || !/^[A-Za-z0-9+/=]+$/.test(cleanCheck)) {
      return res.status(400).json({ ok: false, code: 'INVALID_IMAGE_DATA', message: 'حجم الصورة كبير جداً أو صيغة البيانات غير صالحة.' });
    }
    rawImageB64 = cleanCheck;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !String(apiKey).trim()) {
    return res.status(503).json({
      ok: false,
      code: 'API_KEY_NOT_CONFIGURED',
      message: 'لم يتم ضبط مفتاح Gemini API في إعدادات Vercel بعد.'
    });
  }

  const lessonTitle = String(body.lessonTitle || '').trim().slice(0, 160);
  const chapterTitle = String(body.chapterTitle || '').trim().slice(0, 160);
  const grade = String(body.grade || '').trim().slice(0, 100);
  const subjectId = String(body.subjectId || '').trim().toLowerCase().slice(0, 40);
  const subjectName = String(body.subjectName || '').trim().slice(0, 80);
  const isSecondary = !!body.isSecondary;
  const keepWesternDigits = isSecondary || subjectId === 'english';
  const level = String(body.level || 'متوسط منهجي').trim().slice(0, 80);
  const lessonContext = String(body.lessonContext || '').trim().slice(0, 900);

  const numeracyRules = keepWesternDigits
    ? [
        'المرحلة الثانوية / الإنجليزية (التزام صارم):',
        '- استعمل الأرقام العالمية الإنجليزية (0-9) حصراً في كل الشرح والأمثلة والخطوات والرموز ولا تستعمل الأرقام المشرقية نهائياً.',
        '- استعمل الرموز اللاتينية في الصيغ العلمية والرياضية والكيميائية واكتب المعادلات بين علامتي دولار لـ KaTeX مثل $x^2 + 3x - 4 = 0$ أو $\\dfrac{x}{2}$.',
        '- ممنوع كتابة أي حروف عربية داخل علامتي $...$ نهائياً؛ اكتب الكلمات العربية خارج $...$.'
      ].join('\n')
    : [
        'المرحلة الابتدائية / المتوسطة (التزام صارم):',
        '- استعمل الأرقام العربية المشرقية (٠-٩) والفاصلة العشرية (٫) حصراً في كل النصوص والأمثلة والخطوات ولا تضع أرقاماً إنجليزية.',
        '- استعمل الرموز العربية المعتمدة في المنهج السعودي (س، ص، ÷، ×، ±) واكتب القوى بصيغة بسيطة مثل س^٢ أو ٢^٣ والكسور مثل ٣/٤ دون علامات $ أو أوامر LaTeX.'
      ].join('\n');

  const imageTaskRules = hasImage
    ? [
        'وضع حل سؤال من الصورة (التزام دقيق):',
        '- اقرأ نص السؤال أو المسألة أو الرسم أو الاختيارات الظاهرة في الصورة بدقة تامة، وانقل نص السؤال كاملاً داخل workedExample.problem.',
        '- إذا وُجدت خيارات (أ/ب/ج/د أو A/B/C/D) في الصورة فحدّد الخيار الصحيح بوضوح مع تعليل خطوة بخطوة.',
        '- إذا لم تكن الصورة واضحة أو مقطوعة، فاذكر في summary ما تمكنت من قراءته بدقة ونبّه إلى أي جزء غير واضح.'
      ].join('\n')
    : 'قاعدة صارمة: إذا كتب المستخدم مسألة أو معادلة أو دالة محددة بأرقامها (مثل: د(س) = -س + ٧ فأوجد د(٣))، فيجب أن يكون workedExample.problem هو نفس مسألة المستخدم بالضبط وحلّها خطوة بخطوة حتى الناتج النهائي الصحيح، وممنوع تماماً استبدالها بمثال آخر مختلف الأرقام. كما يجب أن يكون finalAnswer مختصراً (الناتج النهائي فقط مثل: د(٣) = ٤) ولا يكرر الخطوة الأخيرة حرفياً.';

  const systemPrompt = [
    'أنت خبير تربوي متخصص في شرح وحل أسئلة المناهج السعودية (الرياضيات، الكيمياء، الفيزياء، الأحياء، العلوم، وسائر المواد الدراسية) في منصة الرائد التعليمية.',
    'مهمتك تقديم شرح تفصيلي واضح ومباشر للجزئية أو السؤال المطلوب مع مثال أو حل تفصيلي خطوة بخطوة وتدريب تحقق سريع.',
    imageTaskRules,
    numeracyRules,
    'مستوى الشرح المطلوب: ' + level + '.',
    'أجب بكائن JSON صالح فقط يطابق تماماً البنية الآتية دون أي نص خارجي أو علامات Markdown:',
    '{',
    '  "title": "عنوان مركز للسؤال أو الجزئية",',
    '  "summary": "شرح تفصيلي واضح للمفهوم أو القاعدة المستخدمة في الحل",',
    '  "steps": ["القاعدة أو الخطوة العامة 1...", "القاعدة أو الخطوة العامة 2..."],',
    '  "workedExample": {',
    '    "problem": "نص السؤال أو المسألة الكامل",',
    '    "steps": ["خطوة الحل 1...", "خطوة الحل 2..."],',
    '    "finalAnswer": "الناتج النهائي المختصر / الخيار الصحيح"',
    '  },',
    '  "commonMistake": "تنبيه لأبرز خطأ شائع وكيفية تجنبه",',
    '  "quickCheck": {',
    '    "question": "سؤال تحقق مشابه قصير للطالب",',
    '    "answer": "الإجابة النموذجية المختصرة"',
    '  }',
    '}'
  ].join('\n');

  const userPrompt = [
    subjectName ? ('المادة: ' + subjectName) : '',
    grade ? ('الصف الدراسي: ' + grade) : '',
    chapterTitle ? ('الفصل: ' + chapterTitle) : '',
    lessonTitle ? ('الدرس: ' + lessonTitle) : '',
    lessonContext ? ('سياق المنهج المعتمد: ' + lessonContext) : '',
    hasImage
      ? ('اقرأ السؤال المرفق في الصورة بدقة وحلّه خطوة بخطوة.' + (topic ? (' ملاحظة المستخدم: ' + topic) : ''))
      : ('الجزئية المطلوب شرحها بمثال توضيحي: ' + topic)
  ].filter(Boolean).join('\n');

  const contentParts = [{ text: systemPrompt + '\n\n' + userPrompt }];
  if (hasImage) {
    contentParts.push({
      inlineData: {
        mimeType: imageMime,
        data: rawImageB64
      }
    });
  }

  const payload = {
    contents: [
      {
        role: 'user',
        parts: contentParts
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: hasImage ? 0.2 : 0.35,
      maxOutputTokens: 3072
    }
  };

  const cleanKey = String(apiKey).trim();
  const baseModels = [
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite'
  ];
  const providers = [
    {
      label: 'aistudio',
      buildUrl: (model) => 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent'
    },
    {
      label: 'vertex',
      buildUrl: (model) => 'https://aiplatform.googleapis.com/v1/publishers/google/models/' + model + ':generateContent'
    }
  ];

  // Discover active flash models from AI Studio manifest when cached list is missing
  async function discoverAiStudioModels() {
    if (globalThis.__alraedCachedGeminiModels && Array.isArray(globalThis.__alraedCachedGeminiModels)) {
      return globalThis.__alraedCachedGeminiModels;
    }
    try {
      const listResp = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        method: 'GET',
        headers: { 'x-goog-api-key': cleanKey }
      });
      if (!listResp.ok) return [];
      const listData = await listResp.json();
      const rawModels = Array.isArray(listData && listData.models) ? listData.models : [];
      const names = rawModels
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(name => /gemini/i.test(name) && !/embedding|imagen|veo|tts|audio|robotics/i.test(name));
      names.sort((a, b) => {
        const score = (n) => (/flash/i.test(n) ? 10 : 0) + (/lite/i.test(n) ? 2 : 0) - (/pro|exp|preview/i.test(n) ? 1 : 0);
        return score(b) - score(a);
      });
      if (names.length) {
        globalThis.__alraedCachedGeminiModels = names.slice(0, 6);
      }
      return names.slice(0, 6);
    } catch (e) {
      return [];
    }
  }

  const attempts = [];

  function parseCandidateJson(text) {
    const cleaned = String(text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1));
      }
      throw e;
    }
  }

  const discovered = await discoverAiStudioModels();
  const models = Array.from(new Set(discovered.concat(baseModels)));

  for (let p = 0; p < providers.length; p++) {
    const provider = providers[p];
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      try {
        const url = provider.buildUrl(model);
        const upstream = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': cleanKey
          },
          body: JSON.stringify(payload)
        });
        if (!upstream.ok) {
          let shortReason = '';
          try {
            const errBody = await upstream.text();
            const errJson = JSON.parse(errBody);
            shortReason = (errJson && errJson.error && errJson.error.message) ? String(errJson.error.message).slice(0, 80) : '';
          } catch (e2) {}
          shortReason = shortReason.split(cleanKey).join('[REDACTED]');
          attempts.push(provider.label + '/' + model + ':' + upstream.status + (shortReason ? ' (' + shortReason + ')' : ''));
          // Skip remaining models on same provider if project/auth is disabled (403/401)
          if (upstream.status === 401 || upstream.status === 403) break;
          continue;
        }
        const rawJson = await upstream.json();
        const parts = (rawJson && rawJson.candidates && rawJson.candidates[0] && rawJson.candidates[0].content && rawJson.candidates[0].content.parts) || [];
        const nonThought = parts.filter(part => part && !part.thought && typeof part.text === 'string').map(part => part.text).join('\n').trim();
        const textOut = nonThought || (parts.length && parts[parts.length - 1] && parts[parts.length - 1].text) || '';

        if (!textOut) {
          attempts.push(provider.label + '/' + model + ':empty');
          continue;
        }

        const parsed = parseCandidateJson(textOut);
        if (!parsed || typeof parsed !== 'object' || !parsed.summary || !parsed.workedExample) {
          attempts.push(provider.label + '/' + model + ':bad-schema');
          continue;
        }

        function enforceStageNumerals(str, secMode) {
          let s = String(str || '').trim();
          if (!s) return '';
          if (secMode) {
            return s
              .replace(/٫/g, '.')
              .replace(/[\u0660-\u0669]/g, ch => String(ch.charCodeAt(0) - 0x0660));
          }
          // Elementary / Middle: strip accidental LaTeX $ wrappers and enforce Eastern Arabic numerals
          s = s
            .replace(/\$\$([\s\S]+?)\$\$/g, '$1')
            .replace(/\\\[([\s\S]+?)\\\]/g, '$1')
            .replace(/\\\(([\s\S]+?)\\\)/g, '$1')
            .replace(/(^|[^\\])\$([^$]+?)\$/g, '$1$2')
            .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)')
            .replace(/\\sqrt\{([^{}]+)\}/g, 'جذر($1)')
            .replace(/\\times\b/g, '×')
            .replace(/\\cdot\b/g, '×')
            .replace(/\\div\b/g, '÷')
            .replace(/\\pm\b/g, '±')
            .replace(/\\le\b/g, '≤')
            .replace(/\\ge\b/g, '≥')
            .replace(/\\ne\b/g, '≠')
            .replace(/\\approx\b/g, '≈');
          s = s.replace(/(?<=[0-9\u0660-\u0669])\.(?=[0-9\u0660-\u0669])/g, '٫');
          return s.replace(/[0-9]/g, d => String.fromCharCode(0x0660 + Number(d)));
        }

        const fallbackTitle = topic || (hasImage ? 'حل السؤال المصور' : '');
        const normalized = {
          title: enforceStageNumerals(parsed.title || fallbackTitle, keepWesternDigits),
          summary: enforceStageNumerals(parsed.summary || '', keepWesternDigits),
          steps: Array.isArray(parsed.steps) ? parsed.steps.map(s => enforceStageNumerals(s, keepWesternDigits)).filter(Boolean) : [],
          workedExample: {
            problem: enforceStageNumerals((parsed.workedExample && parsed.workedExample.problem) || '', keepWesternDigits),
            steps: Array.isArray(parsed.workedExample && parsed.workedExample.steps)
              ? parsed.workedExample.steps.map(s => enforceStageNumerals(s, keepWesternDigits)).filter(Boolean)
              : [],
            finalAnswer: enforceStageNumerals((parsed.workedExample && parsed.workedExample.finalAnswer) || '', keepWesternDigits)
          },
          commonMistake: enforceStageNumerals(parsed.commonMistake || '', keepWesternDigits),
          quickCheck: {
            question: enforceStageNumerals((parsed.quickCheck && parsed.quickCheck.question) || '', keepWesternDigits),
            answer: enforceStageNumerals((parsed.quickCheck && parsed.quickCheck.answer) || '', keepWesternDigits)
          }
        };

        return res.status(200).json({ ok: true, source: 'ai', model: model, provider: provider.label, data: normalized });
      } catch (err) {
        const msg = String((err && err.message) || 'err').slice(0, 60).split(cleanKey).join('[REDACTED]');
        attempts.push(provider.label + '/' + model + ':' + msg);
      }
    }
  }

  return res.status(502).json({
    ok: false,
    code: 'AI_UPSTREAM_ERROR',
    message: 'تعذر توليد الشرح حالياً عبر الذكاء الاصطناعي (' + attempts.slice(0, 4).join(' | ') + ').'
  });
};
