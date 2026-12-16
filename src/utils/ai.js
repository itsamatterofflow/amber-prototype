// Demo AI. No network: canned answers and a few real text commands, with fake latency.
import { delay } from './storage.js';

const NEXT = [
  'By the time we crossed into Tennessee, the sky had gone the color of weak tea. Sarah was asleep, one arm hanging off the seat. Kat turned the radio down and said, without looking at me, \u201cDo you think we\u2019ll still do this when we\u2019re forty?\u201d',
  'I didn\u2019t answer right away. The road hummed under us and a truck passed on the left, its lights sweeping the cab. \u201cI think we\u2019ll do it because we\u2019re forty,\u201d I said finally, and she laughed, which was what I wanted.',
];
const ANSWERS = [
  [
    /restaurant|food|eat/i,
    'Here are a few well-known places a road trip might stop in Tennessee:',
    [
      'Loveless Cafe, Nashville',
      'Prince\u2019s Hot Chicken, Nashville',
      'Dreamland BBQ, Tuscaloosa',
      'Waffle House, every exit',
    ],
  ],
  [
    /name|character/i,
    'Some names that fit a Southern road-trip novel:',
    ['Delia Ray', 'Wade Ellison', 'Mercy Boone', 'Tucker Hale'],
  ],
  [
    /synonym|word for|another word/i,
    'A few other words you could use:',
    ['meandering', 'winding', 'roundabout', 'circuitous'],
  ],
  [
    /how long|drive|miles/i,
    'Driving from Atlanta to Decatur, Alabama takes about 3 hours (roughly 190 miles) on I-75 and I-59.',
    [],
  ],
];

export async function ask(question) {
  await delay(900);
  if (/fail|error/i.test(question)) throw new Error('offline');
  const hit = ANSWERS.find(([re]) => re.test(question));
  if (hit) return { lead: hit[1], items: hit[2] };
  return {
    lead: 'Here\u2019s what I\u2019d look at for that:',
    items: [
      'Check what your characters already know',
      'Keep the detail that moves the scene forward',
      'Leave the rest for your notes',
    ],
  };
}

// Returns { kind: 'replace' | 'generate' | 'rewrite', ... }
export async function command(text, paras, target) {
  await delay(800);
  const m = text.match(
    /replace (?:all |instances of )?["\u201c]?(.+?)["\u201d]? (?:to|with) ["\u201c]?(.+?)["\u201d]?$/i,
  );
  if (m) {
    const [, from, to] = m;
    const re = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    let count = 0;
    const next = paras.map((p) => p.replace(re, () => (count++, to)));
    return { kind: 'replace', paras: next, count, from, to };
  }
  if (/next|stuck|continue|write/i.test(text))
    return { kind: 'generate', text: NEXT[Math.floor(Math.random() * NEXT.length)] };
  if (/short|tighten|trim/i.test(text) && target != null) {
    const s = paras[target].split(/(?<=[.!?])\s+/);
    return {
      kind: 'rewrite',
      index: target,
      text: s.slice(0, Math.max(1, Math.ceil(s.length / 2))).join(' '),
    };
  }
  return { kind: 'generate', text: NEXT[0] };
}

export const DICTATION =
  'Somewhere past the state line, Kat fell asleep with her cheek against the window, and for the first time all day the car was quiet.';
