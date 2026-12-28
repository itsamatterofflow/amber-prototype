// The hero's own copy of a novel. It lives in memory only, so the landing page never touches
// the workspace someone may already have in the demo.
import { useCallback, useRef, useState } from 'react';
import { MORE, RULES } from './questions.js';

export const SAMPLE = 'She opened the door, and it was already snowing inside.';

const start = () => ({
  currentId: 'hero',
  workspaces: [
    {
      id: 'hero',
      title: 'Your novel',
      sections: [
        {
          id: 'c11',
          title: 'Chapter 11',
          paras: [
            'The house had been empty since March. The neighbors still brought in the mail, out of habit or pity, and stacked it on a porch chair nobody sat in anymore.',
            'She counted the steps on the way up. There had always been nine. Tonight there were ten.',
            'From the road, the windows looked lit. From the path, they didn\u2019t.',
          ],
          fmts: [{}, {}, {}],
          notes: [],
        },
        { id: 'c12', title: 'Chapter 12', paras: [SAMPLE], fmts: [{}], notes: [] },
      ],
      pinned: [
        {
          id: 'n1',
          title: 'What this chapter owes',
          body: 'Somebody lies. Somebody else notices. End before they talk about it.',
        },
      ],
      sources: [],
    },
  ],
});

const questionsFor = (line) => {
  const hits = RULES.filter(([re]) => re.test(line)).map(([, q]) =>
    q.includes('door') && !/\bdoor\b/i.test(line)
      ? 'What happened in that place before they got there?'
      : q,
  );
  return [...hits, ...MORE];
};

export default function useNovel() {
  const [data, setData] = useState(start);
  const [asked, setAsked] = useState({ line: SAMPLE, i: 0 });
  const touched = useRef(false); // has the visitor changed the sample line yet?
  const update = useCallback((fn) => {
    setData((d) => {
      const next = structuredClone(d);
      fn(next);
      return next;
    });
  }, []);

  const ws = data.workspaces[0];
  const writing = ws.sections.find((s) => s.id === 'c12');
  const line = writing?.paras.findLast((p) => p.trim())?.trim() || SAMPLE;
  const list = questionsFor(line);
  const i = asked.line === line ? asked.i : 0;
  return {
    ws,
    update,
    touched,
    line,
    question: list[i % list.length],
    askAnother: () => setAsked({ line, i: i + 1 }),
  };
}
