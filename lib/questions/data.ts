import type { Category, Question, QuestionType } from "@/types";

// ═══════════════════════════════════════════════════════════════
// Three parts, 25 questions total. This file is the single source of
// truth: the questionnaire, the admin dashboard, the exports and the
// SQL seed are all generated from it.
// ═══════════════════════════════════════════════════════════════

export const categories: Category[] = [
  {
    id: 1,
    slug: "little-things",
    title: "شوية حاجات صغيرة عليك",
    shortTitle: "حاجات صغيرة",
    emoji: "🌷",
    intro: "خلينا نبدأ بالأشياء الصغيرة والخفيفة... سؤال واحد في كل مرة، وبراحتك تماماً.",
    intermission:
      "شفتِ؟ التفاصيل الصغيرة هي اللي تخلّي الواحد فضولي. باقي شوية أسئلة أعمق شوية... تحبي نكمل؟ 🤍",
  },
  {
    id: 2,
    slug: "little-deeper",
    title: "خلينا نتعمّق شوية",
    shortTitle: "شوية أعمق",
    emoji: "🤍",
    intro: "هنا نترك الأسئلة السريعة، ونخلي المساحة لكِ. اكتبي براحتك بكلماتك أنتِ، وكل سؤال اختياري.",
    intermission:
      "شكراً لأنك شاركتني هالأشياء... أشياء ما يسألها أحد عادة. 👀",
    skippable: true,
  },
  {
    id: 3,
    slug: "about-us",
    title: "شوية أسئلة علينا",
    shortTitle: "علينا",
    emoji: "👀",
    intro: "باقي خمس أسئلة علينا أنا وأنتِ... وبعدها نوصل للنهاية.",
    intermission:
      "وأخيراً... وصلنا للنهاية. عندي لكِ رسالة صغيرة في ظرف. ♡",
  },
];

interface RawQuestion {
  number: number;
  text: string;
  type: QuestionType;
  options?: string[];
  allowCustom?: boolean;
  placeholder?: string;
  helper?: string;
}

const rawQuestions: RawQuestion[] = [
  // ── Part 1 — Little Things About You 🌷 ─────────────────────
  {
    number: 1,
    text: "كيف تحبين تقضين يومك المثالي؟",
    type: "single",
    options: [
      "🏡 في البيت، راحة وهدوء.",
      "🌆 نخرج ونكتشف أماكن جديدة.",
      "☕ قهوة وحديث طويل.",
      "🎧 وحدي مع موسيقاي وأفكاري.",
    ],
  },
  {
    number: 2,
    text: "أي وقت من اليوم تحبين أكثر؟",
    type: "single",
    options: ["🌅 الصباح.", "🌇 وقت الغروب.", "🌙 الليل.", "✨ كل وقت عنده سحره."],
  },
  {
    number: 3,
    text: "لو عندك فرصة تسافري الآن؟",
    type: "single",
    options: ["🇯🇵 اليابان.", "🇮🇹 إيطاليا.", "🇨🇭 سويسرا.", "🌍 مكان غير متوقع."],
  },
  {
    number: 4,
    text: "أي نوع من الأفلام تحبين؟",
    type: "multiple",
    options: [
      "🎬 Romance.",
      "🧠 Psychological / Mystery.",
      "😂 Comedy.",
      "🥹 Drama.",
      "🏰 Fantasy.",
    ],
    helper: "تقدرين تختارين أكثر من نوع.",
  },
  {
    number: 5,
    text: "ما الذي يلفت انتباهك في الشخص؟",
    type: "multiple",
    options: [
      "🧠 طريقة تفكيره.",
      "😂 حس الفكاهة.",
      "🤍 طيبته.",
      "✨ شخصيته وثقته بنفسه.",
    ],
    helper: "تقدرين تختارين أكثر من إجابة.",
  },
  {
    number: 6,
    text: "كيف تصفين نفسك غالباً؟",
    type: "single",
    options: [
      "🦋 هادئة وكتومة.",
      "🌸 اجتماعية وعفوية.",
      "🌊 بين الاثنين.",
      "🎭 يعتمد على الأشخاص والمكان.",
    ],
  },
  {
    number: 7,
    text: "ما الذي يسعدك أكثر؟",
    type: "multiple",
    options: [
      "💌 رسالة لطيفة.",
      "🎁 هدية غير متوقعة.",
      "🫂 الاهتمام بالتفاصيل.",
      "🌷 قضاء وقت جميل مع شخص تحبينه.",
    ],
    helper: "تقدرين تختارين أكثر من إجابة.",
  },
  {
    number: 8,
    text: "أي نوع من الموسيقى تفضلين؟",
    type: "single",
    options: [
      "🎧 Pop.",
      "🥀 Sad songs.",
      "🎸 Indie / Alternative.",
      "🎼 Classical.",
      "🎶 أسمع كل شيء حسب مزاجي.",
    ],
  },
  {
    number: 9,
    text: "لو اخترتِ عطلة مثالية؟",
    type: "single",
    options: [
      "🏖️ البحر.",
      "🏔️ الجبال والطبيعة.",
      "🏙️ مدينة جديدة.",
      "🏡 مكان هادئ بعيد عن الجميع.",
    ],
  },
  {
    number: 10,
    text: "هل تؤمنين أن الانطباع الأول عن الشخص غالباً يكون صحيحاً؟",
    type: "single",
    options: [
      "👀 نعم، غالباً.",
      "🤔 أحياناً.",
      "❌ لا، نحتاج وقتاً لنعرف الشخص.",
    ],
  },

  // ── Part 2 — Let's Get a Little Deeper 🤍 ───────────────────
  {
    number: 11,
    text: "ما أكثر شيء تتمنين أن يفهمه الناس عنك دون أن تضطري لشرحه؟",
    type: "long_text",
    placeholder: "اكتبي براحتك... بهدوء.",
  },
  {
    number: 12,
    text: "ما الشيء الصغير الذي يستطيع تحسين يومك مهما كان سيئاً؟",
    type: "long_text",
    placeholder: "أحياناً يكون شيئاً بسيطاً جداً...",
  },
  {
    number: 13,
    text: "ما أجمل ذكرى تتمنين لو تستطيعين عيشها مرة أخرى؟",
    type: "long_text",
    placeholder: "ارجعي لها للحظة...",
  },
  {
    number: 14,
    text: "ما أكثر شيء تخافين أن تخسريه في حياتك؟",
    type: "long_text",
    placeholder: "براحتك في الكتابة... لا أحد يحكم عليك هنا.",
  },
  {
    number: 15,
    text: "ما الصفة التي تحبينها في نفسك؟",
    type: "long_text",
    placeholder: "أشياء تحبينها فيكِ... اذكريها بكل فخر.",
  },
  {
    number: 16,
    text: "هل تجدين صعوبة في التعبير عن مشاعرك أم أنك واضحة دائماً؟",
    type: "long_text",
    placeholder: "لا يوجد جواب صحيح أو خاطئ هنا.",
  },
  {
    number: 17,
    text: "ما الشيء الذي يجعلك تشعرين بالأمان مع شخص؟",
    type: "long_text",
    placeholder: "ما الذي يجعلك ترتاحين فعلاً؟",
  },
  {
    number: 18,
    text: "ما الذي يجعلك تفقدين اهتمامك بشخص حتى لو كنتِ تحبين الحديث معه؟",
    type: "long_text",
    placeholder: "سؤال صادق... جاوبي كما تحبين.",
  },
  {
    number: 19,
    text: "كيف تتخيلين نفسك بعد خمس سنوات؟",
    type: "long_text",
    placeholder: "ارسمي الصورة كما تحبينها.",
  },
  {
    number: 20,
    text: "ما الشيء الذي تتمنين أن تحققيه لكنك لم تخبري عنه الكثير من الناس؟",
    type: "long_text",
    placeholder: "شيء بينك وبينكِ... ويمكن الآن بيننا.",
  },

  // ── Part 3 — A Few Questions About Us 👀 ────────────────────
  {
    number: 21,
    text: "هل تحبين التعرف على أشخاص جدد أم تحتاجين وقتاً حتى ترتاحي؟",
    type: "single",
    options: [
      "🌸 أحب التعرف على أشخاص جدد.",
      "🤍 أحتاج بعض الوقت.",
      "🌙 يعتمد على الشخص.",
    ],
  },
  {
    number: 22,
    text: "ما الذي يجعل الحديث مع شخص ممتعاً بالنسبة لك؟",
    type: "single",
    options: [
      "😂 الضحك والعفوية.",
      "🧠 النقاشات العميقة.",
      "💬 الاهتمام المتبادل.",
      "✨ كل ما سبق.",
    ],
  },
  {
    number: 23,
    text: "هل تفضلين أن يكون التعارف تدريجياً أم تحبين الوضوح من البداية؟",
    type: "single",
    options: [
      "🌷 تدريجياً وبراحة.",
      "💬 الوضوح من البداية.",
      "🤍 مزيج بين الاثنين.",
    ],
  },
  {
    number: 24,
    text: "ما رأيك في أن يبدأ شخص بالتقرب منك لأنه يريد التعرف عليك أكثر؟",
    type: "optional_custom",
    options: [
      "😊 شيء جميل.",
      "👀 يعتمد على الشخص وطريقته.",
      "🤔 أحتاج وقتاً لأقرر.",
      "✍️ أريد أن أشرح رأيي بنفسي.",
    ],
    allowCustom: true,
    helper: "تقدرين تختارين، أو تكتبين رأيك بكلماتك.",
  },
  {
    number: 25,
    text: "سؤال أخير: هل هناك شيء تريدين قوله لي أو سؤال تريدين طرحه عليّ؟",
    type: "long_text",
    placeholder: "المساحة كلها لكِ... ♡",
    helper: "اكتبي براحتك، أو اتركيه فارغاً إن لم يكن هناك شيء.",
  },
];

function categoryIdFor(number: number): number {
  if (number <= 10) return 1;
  if (number <= 20) return 2;
  return 3;
}

export const questions: Question[] = rawQuestions.map((question) => ({
  ...question,
  id: `q${question.number}`,
  categoryId: categoryIdFor(question.number),
  optional: true,
}));

export const TOTAL_QUESTIONS = questions.length;

export const questionsByNumber = new Map(
  questions.map((question) => [question.number, question])
);

export const questionsById = new Map(
  questions.map((question) => [question.id, question])
);

export const questionsByCategory = new Map(
  categories.map((category) => [
    category.id,
    questions.filter((question) => question.categoryId === category.id),
  ])
);

export const categoriesById = new Map(
  categories.map((category) => [category.id, category])
);

// Sanity checks — a broken question set should fail loudly at build time.
if (TOTAL_QUESTIONS !== 25) {
  throw new Error(`Expected 25 questions, found ${TOTAL_QUESTIONS}.`);
}

if (categories.length !== 3) {
  throw new Error(`Expected 3 categories, found ${categories.length}.`);
}

for (const [index, question] of questions.entries()) {
  if (question.number !== index + 1) {
    throw new Error(
      `Question numbering broken at index ${index}: ${question.number}`
    );
  }
  if (!categoriesById.has(question.categoryId)) {
    throw new Error(`Question ${question.id} has an unknown category.`);
  }
  if (
    (question.type === "single" ||
      question.type === "multiple" ||
      question.type === "optional_custom") &&
    (!question.options || question.options.length < 2)
  ) {
    throw new Error(`Question ${question.id} needs at least two options.`);
  }
}
