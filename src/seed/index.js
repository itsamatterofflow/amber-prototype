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

export const states = {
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
