// Demo states for the Demo panel and QA scripts. Story text is sample copy written for the prototype.
import { uid } from '../utils/storage.js';

const ch1 = [
  'Five more hours to go. Why did I agree to drive to Alabama instead of fly? I look over at Kat in the passenger seat, one hand on her belly, and I remember. She didn\u2019t want to fly, and if she didn\u2019t fly, she\u2019d have to drive, and none of us would let her drive alone.',
  'Sarah had claimed the whole back row. She lay across both seats with her shoes off and a bag of pretzels balanced on her chest, living the good life. \u201cAre we there yet?\u201d she asked, grinning, clearly pleased with herself.',
  'This was the fourth wedding in less than a year. When you hit twenty-five, you hit wedding season. Everyone is getting married, and let me tell you, it gets expensive.',
  'The wedding wasn\u2019t until Saturday, but we\u2019d left a day early to allow for some flex time. Kat\u2019s baby had a habit of kicking her bladder, so we stopped at every other exit on I-75.',
];
const ch2 = [
  'The motel sign was missing two letters, so it promised a VAC NCY that nobody believed. Brian pulled in anyway. It was past midnight and the next town was forty minutes away.',
  'The woman at the desk didn\u2019t look up from her crossword. \u201cTwo rooms or one?\u201d she asked. Kat and Sarah answered at the same time, and they did not give the same answer.',
];
const ch3 = [
  'Morning came in through a gap in the curtains, thin and gold. I could hear Sarah in the shower, singing something off-key, and Kat on the phone with her mother, saying she was fine for the third time.',
];

const workspace = (over = {}) => ({
  id: uid(),
  title: 'Another World',
  subtitle: 'Fiction Novel',
  context: 'I am writing a literary road-trip novel about three old friends driving to a wedding.',
  sections: [
    { id: uid(), title: 'Chapter 1', paras: ch1, notes: [] },
    { id: uid(), title: 'Chapter 2', paras: ch2, notes: [] },
    { id: uid(), title: 'Chapter 3', paras: ch3, notes: [] },
  ],
  pinned: [],
  updated: Date.now(),
  ...over,
});

const recents = () => [
  {
    id: uid(),
    title: 'Get Started with Cleft',
    subtitle: 'Cleft Help Docs',
    sections: [
      {
        id: uid(),
        title: 'Welcome',
        paras: ['Welcome to Amber. This is a sample workspace.'],
        notes: [],
      },
    ],
    pinned: [],
    updated: Date.now() - 864e5,
  },
  {
    id: uid(),
    title: 'Oct 7 Notes',
    subtitle: 'Internal Meetings',
    sections: [{ id: uid(), title: 'Notes', paras: ['Meeting notes go here.'], notes: [] }],
    pinned: [],
    updated: Date.now() - 3 * 864e5,
  },
];

// Fuller manuscript for the default demo: what a first-time visitor lands in.
const more = {
  ch1: [
    'Brian drove with both hands on the wheel, the way his father had taught him, and hummed along to a song none of us could name. Every few miles he checked the mirror, not for traffic but for Sarah, as if she might roll off the seat.',
    'At the Georgia line we stopped for gas and boiled peanuts. Kat bought a postcard she would never send and wrote on it anyway, leaning on the hood: \u201cWish you were here. Glad you\u2019re not.\u201d',
    'When we pulled back onto the highway, the sun was low and orange and the cornfields went on forever. Nobody said anything for a long time, and it was the good kind of quiet.',
  ],
  ch2: [
    'The room had two beds, a television bolted to the dresser, and a painting of a lighthouse that had clearly never seen the sea. Sarah took one look at it and laughed until she cried.',
    'Kat claimed the bed by the bathroom without discussion. Brian and I flipped a coin for the other one. I lost, and spent the night on the floor with a motel blanket that smelled like lemon cleaner and cigarettes.',
    'Around two in the morning, I heard Kat get up. She stood at the window for a long time, looking out at the empty parking lot, and when she came back to bed she whispered, \u201cI\u2019m scared,\u201d to nobody in particular.',
  ],
  ch3: [
    'Breakfast was a waffle iron in the lobby and a bowl of oranges nobody trusted. Brian made waffles for all of us anyway, shaped like the state of Texas, because the iron was shaped like the state of Texas.',
    'We were back on the road by nine. Sarah took the front seat for the first time and immediately found a radio station that only played sermons. She left it on out of spite.',
    'Somewhere outside Chattanooga, Kat asked us to pull over. She wasn\u2019t sick. She just wanted to stand in a field for a minute and feel the wind. We all got out and stood with her.',
  ],
};
const ch4 = [
  'The rehearsal dinner was at a steakhouse with antlers on every wall. The groom\u2019s uncle gave a toast that lasted eleven minutes and mentioned the bride once.',
  'Alana found us by the bar and hugged Brian too long. Then she hugged me, and then Kat, careful of the belly, and then Sarah, who stiffened like a cat being picked up.',
  '\u201cYou came,\u201d Alana said, and her voice did something strange on the second word. Brian didn\u2019t notice. I did.',
  'Later, in the parking lot, Sarah lit a cigarette she didn\u2019t smoke and said, \u201cSomething\u2019s wrong with her.\u201d Nobody asked who she meant.',
];
const ch5 = [
  'The morning of the wedding, it rained. Not a storm, just a soft gray drizzle that made the whole town look like an old photograph.',
  'Kat couldn\u2019t button her dress. We tried for twenty minutes, all three of us, before Sarah went at it with a safety pin and a level of focus I had never seen from her.',
  'Brian came in wearing his suit, tie undone, and stood in the doorway like he had something to say. Then he tied his tie and left without saying it.',
];
const ch6 = [
  'The ceremony was in a white chapel at the edge of a pecan orchard. The rain stopped just as the music started, and someone in the back row said, \u201cWell, that\u2019s a sign.\u201d',
  'Alana walked down the aisle on her father\u2019s arm. Halfway down, she looked at our row, at Brian, and for one second she stopped walking.',
  'Then she kept going. She said her vows in a clear voice. Everyone cried at the right moments. Kat squeezed my hand so hard I lost feeling in two fingers.',
];
const ch7 = [
  'The reception had a band that only knew songs from 1987. By ten o\u2019clock, nobody cared. Sarah danced with the groom\u2019s grandmother, who led.',
  'I found Brian out on the porch, sitting on the steps with his jacket folded on his knees. \u201cI should have said something,\u201d he said. \u201cA year ago. Two years ago.\u201d',
  'I sat down next to him. Inside, the band started another song about a girl named Gloria. We listened to the whole thing without talking.',
];
const ch8 = [
  'We left Sunday at dawn. Nobody wanted to talk about the night before, so we talked about everything else: the steak, the band, the lighthouse painting.',
  'Two hours north, Kat said, very calmly, \u201cI think my water just broke.\u201d Brian missed the exit. Sarah screamed. I started laughing and couldn\u2019t stop.',
];

const fullWorkspace = () => {
  const w = workspace({
    updated: Date.now() - 12 * 60e3,
    sections: [
      { id: uid(), title: 'Chapter 1', paras: [...ch1, ...more.ch1] },
      { id: uid(), title: 'Chapter 2', paras: [...ch2, ...more.ch2] },
      { id: uid(), title: 'Chapter 3', paras: [...ch3, ...more.ch3] },
      { id: uid(), title: 'Chapter 4', paras: ch4 },
      { id: uid(), title: 'Chapter 5', paras: ch5 },
      { id: uid(), title: 'Chapter 6', paras: ch6 },
      { id: uid(), title: 'Chapter 7', paras: ch7 },
      { id: uid(), title: 'Chapter 8', paras: ch8 },
    ].map((s) => ({ ...s, notes: [] })),
  });
  const note = (title, body) => ({ id: uid(), title, body });
  w.pinned = [
    note(
      'Characters & Backstory',
      'Brian Parker: 25, drives everywhere. Natural born leader. Relies on humor a lot. Dated Alana for three years in college.\n\nKat Morales: 26, seven months pregnant. The planner. Doesn\u2019t fly since her sister\u2019s accident.\n\nSarah Trimble: single, unsure of herself, but brash when it counts.\n\nAlana Brooks: the bride. Still not over Brian, and knows it.',
    ),
    note(
      'Setting & Route',
      'Ohio to Fairhope, Alabama on I-75 and I-65. Motel in north Georgia (Ch 2). Rehearsal dinner and wedding in Fairhope (Ch 4\u20137).',
    ),
    note(
      'Style guide',
      'First person, past tense, narrator unnamed until Ch 6. Keep chapters under 3,000 words. No flashbacks before Ch 4.',
    ),
  ];
  const s = w.sections;
  s[0].notes = [
    note(
      'Chapter 1 beats',
      'Open on the drive. Set up why they\u2019re driving, not flying. End on the first stop.',
    ),
    note('Kat\u2019s postcard', 'Pay this off in Ch 8: she finally mails it from the hospital.'),
  ];
  s[1].notes = [
    note(
      'Motel',
      'Kat\u2019s \u201cI\u2019m scared\u201d is the first crack. Don\u2019t explain it yet.',
    ),
  ];
  s[3].notes = [
    note('Alana', 'She should feel warm, not villainous. The reader should like her.'),
    note('Toast length', 'Is eleven minutes funny or too much? Ask the writing group.'),
  ];
  s[5].notes = [note('The pause', 'One second only. Everything else in the scene stays normal.')];
  s[7].notes = [
    note(
      'Ending',
      'Draft two endings: hospital, or still on the highway. Decide after Ch 7 revisions.',
    ),
  ];
  w.sources = [
    {
      id: uid(),
      title: 'Fairhope, AL travel guide',
      location: 'https://example.com/fairhope-guide',
      use: 'Use for local details: restaurants, streets, the pier, the weather in late spring.',
    },
    {
      id: uid(),
      title: 'Interview with my sister about pregnancy',
      location: 'kat-interview-notes.docx',
      use: 'Use when writing Kat: what the third trimester actually feels like on a long drive.',
    },
    {
      id: uid(),
      title: 'Southern wedding traditions',
      location: 'https://example.com/southern-weddings',
      use: 'Use for the rehearsal dinner, ceremony and reception scenes.',
    },
  ];
  return w;
};

const moreRecents = () => [
  {
    id: uid(),
    title: 'Short Stories 2026',
    subtitle: 'Story Collection',
    sections: [
      {
        id: uid(),
        title: 'The Lighthouse Painting',
        paras: ['A painting of a lighthouse that had never seen the sea.'],
        notes: [],
      },
      {
        id: uid(),
        title: 'Gloria',
        paras: ['The band only knew one song, and it was about her.'],
        notes: [],
      },
    ],
    pinned: [],
    updated: Date.now() - 6 * 864e5,
  },
];

export const states = {
  demo: {
    label: 'Full demo workspace',
    build: () => {
      const w = fullWorkspace();
      return { workspaces: [w, ...recents(), ...moreRecents()], currentId: w.id, theme: 'light' };
    },
  },
  fresh: {
    label: 'First visit (no workspaces)',
    build: () => ({ workspaces: [], currentId: null, theme: 'light' }),
  },
  novel: {
    label: 'Novel in progress',
    build: () => {
      const w = workspace();
      return { workspaces: [w, ...recents()], currentId: w.id, theme: 'light' };
    },
  },
  notes: {
    label: 'Novel with notes',
    build: () => {
      const w = workspace();
      w.pinned = [
        {
          id: uid(),
          title: 'Characters & Backstory',
          body: 'Brian Parker: engaged to Alana, 23 when the story starts. Natural born leader. Relies on humor a lot.\n\nSarah Trimble: single, unsure of herself, but brash when it counts.',
        },
      ];
      w.sections[0].notes = [
        {
          id: uid(),
          title: 'Chapter 1 beats',
          body: 'Open on the drive. Set up why they\u2019re driving, not flying. End on the first stop.',
        },
      ];
      return { workspaces: [w, ...recents()], currentId: w.id, theme: 'light' };
    },
  },
  dark: {
    label: 'Novel, dark theme',
    build: () => {
      const w = workspace();
      return { workspaces: [w, ...recents()], currentId: w.id, theme: 'dark' };
    },
  },
};

export const newWorkspace = () => ({
  id: uid(),
  title: 'New Workspace',
  subtitle: '',
  context: '',
  needsSetup: true,
  sections: [{ id: uid(), title: 'New Section', paras: [''], notes: [] }],
  pinned: [],
  updated: Date.now(),
});
