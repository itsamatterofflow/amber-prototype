// Canned questions for the landing page. The first rule that matches the visitor's line wins.
export const RULES = [
  [/["\u201c\u201d]/, 'What is the person talking trying not to say?'],
  [/\?/, 'Who already knows the answer, and why aren\u2019t they telling?'],
  [
    /\b(dead|died|dies|death|blood|killed|body|gun|knife)\b/i,
    'Who finds out next, and who hoped they wouldn\u2019t?',
  ],
  [/\b(love|loved|kiss|kissed|married|wedding)\b/i, 'What will this cost them by morning?'],
  [/\b(door|house|room|window|home|stairs)\b/i, 'Who else knew what was behind that door?'],
  [
    /\b(phone|letter|note|text|call|called|message)\b/i,
    'What would have happened if it never arrived?',
  ],
  [/\b(left|gone|ran|leaving|drove|walked|goodbye)\b/i, 'What did they forget to take with them?'],
  [/\b(I|me|my)\b/, 'What is your narrator leaving out?'],
];

export const MORE = [
  'What did they want ten seconds before this?',
  'Who is lying, and is it a kind lie?',
  'What would make this worse by dinner?',
  'What does the reader know that nobody in the scene does?',
];

// Next lines that could follow almost anything, for "write the next line" in the hero.
export const NEXT_LINES = [
  'Nobody moved. Then somebody laughed, and that was worse.',
  'It took a full minute for anyone to say the obvious thing.',
  'Later, this would be the part they left out when they told it.',
];

export const DICTATED =
  'Okay, so then the phone rings, and it\u2019s the one person who shouldn\u2019t have this number.';
