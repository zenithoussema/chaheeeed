export const flirtingPopups = [
  {
    id: "curious",
    questionNumber: 6,
    message:
      "لحظة... عندي سؤال خارج القائمة: كيف شخص عنده كل هذا الفضول يقدر ينتظر إجاباتك؟ 😂",
  },
  {
    id: "questions-easy",
    questionNumber: 13,
    message: "أعتقد أن اختيار الأسئلة كان أسهل من انتظار إجاباتها.",
  },
  {
    id: "take-your-time",
    questionNumber: 17,
    message: "لا تتسرعي، خذي راحتك... رغم أن الفضول عندي بدأ يزيد.",
  },
  {
    id: "curiosity",
    questionNumber: 23,
    message: "سؤال جانبي: هل أنتِ دائماً بهذا القدر من إثارة الفضول؟ 👀",
  },
] as const;

export const flowerChoices = [
  { id: "tulip", label: "توليب", english: "Tulip", glyph: "🌷" },
  { id: "rose", label: "وردة", english: "Rose", glyph: "🌹" },
  { id: "daisy", label: "أقحوان", english: "Daisy", glyph: "🌼" },
] as const;

export const littleChoices = [
  { id: "message", label: "رسالة لطيفة", icon: "mail" },
  { id: "gift", label: "هدية صغيرة", icon: "gift" },
  { id: "walk", label: "نزهة هادئة", icon: "footprints" },
  { id: "talk", label: "جلسة طويلة من الحديث", icon: "message-circle" },
] as const;

export const envelopeLetter =
  "لا أعرف كم سؤالاً نحتاج حتى نتعرف على شخص بالكامل، لكن أعتقد أن أجمل الأشياء لا تُعرف من سؤال واحد.";

/**
 * The final letter. Written in natural Tunisian Arabizi on purpose —
 * plain, sincere, and honest. Displayed exactly as written.
 */
export const finalLetter = [
  "El ihtemem hedha lkol raw ma yet3atach l ay we7ed wzyyd belch",
  "Ama n7eb nkoun sarih m3ak: ken enti ma tchoufich rou7ek sérieuse fl 7ekyaaaa, wala ma 3andekch nafs el رغبة, just t9ouli.",
  "Ma n7ebech net3alla9 b 7aja mch wad7a, wala nfassar kol réponse w kol tasarrof wa7dou.",
  "W m3eech bech ntay7 men el ego mte3i mara o5ra fel fere8",
  "Juste n7eb el wodhou7",
];

export const finalSignature =
  "— Someone who prefers honesty over guessing. ♡";
