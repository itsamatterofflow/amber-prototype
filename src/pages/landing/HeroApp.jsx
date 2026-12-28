// The working Amber window in the hero. It reuses the prototype's own parts (Ask bar, menus,
// thumbnails, notes, sources, recording bar) on top of an in-memory novel from useNovel().
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Alert from '../../components/Alert.jsx';
import AskBar from '../../components/AskBar.jsx';
import Button from '../../components/Button.jsx';
import Icon from '../../components/Icon.jsx';
import Menu from '../../components/Menu.jsx';
import RecordingBar from '../../components/RecordingBar.jsx';
import TabItem from '../../components/TabItem.jsx';
import Thumbnail, { NewSection } from '../../components/Thumbnail.jsx';
import NotesPanel from '../NotesPanel.jsx';
import SourcesPanel from '../SourcesPanel.jsx';
import { ask as askDemo, command as commandDemo } from '../../utils/ai.js';
import { delay, uid } from '../../utils/storage.js';
import { countWords } from '../../utils/words.js';
import { DICTATED, NEXT_LINES } from './questions.js';
import { Lights } from './MacDesktop.jsx';

const wide = () => window.matchMedia('(min-width: 1080px)').matches;
const midUp = () => window.matchMedia('(min-width: 760px)').matches;
const ALIGNS = ['left', 'center', 'right', 'justify'];

export default function HeroApp({ novel }) {
  const { ws, update, line, question, askAnother } = novel;
  const [sectionId, setSectionId] = useState('c12');
  const [active, setActive] = useState(0); // paragraph the toolbar acts on
  const [left, setLeft] = useState(midUp);
  const [right, setRight] = useState(wide);
  const [tab, setTab] = useState('notes');
  const [stats, setStats] = useState(true);
  const [prompt, setPrompt] = useState(true); // the "Ask me something" card
  const [ask, setAsk] = useState(null); // {mode, target, attached}
  const [voice, setVoice] = useState(null); // {target, text}
  const [menu, setMenu] = useState(null);
  const [renaming, setRenaming] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [live, setLive] = useState('');
  const root = useRef(null);
  const undo = useRef(null);
  const nextLine = useRef(0);

  const section = ws.sections.find((s) => s.id === sectionId) || ws.sections.at(-1);
  const index = ws.sections.indexOf(section);
  const isLine = section.id === 'c12';
  const at = Math.min(active, section.paras.length - 1);
  const fmt = section.fmts[at] || {};

  const edit = (fn) => update((d) => fn(d.workspaces[0].sections.find((s) => s.id === section.id)));
  const focusPara = (i) =>
    setTimeout(() => {
      const el = root.current?.querySelector(`[data-p="${i}"]`);
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    }, 0);
  const insert = (i, text) => {
    edit((s) => {
      if (s.paras[i] === '') s.paras[i] = text;
      else {
        s.paras.splice(i + 1, 0, text);
        s.fmts.splice(i + 1, 0, {});
      }
    });
    if (text) setLive('Added to your page');
  };
  const setFmt = (patch) => edit((s) => (s.fmts[at] = { ...s.fmts[at], ...patch }));

  const open = (id) => {
    setSectionId(id);
    setActive(0);
    setAsk(null);
    setVoice(null);
    if (!midUp()) setLeft(false);
  };
  const addSection = () => {
    const id = uid();
    update((d) => {
      const s = d.workspaces[0].sections;
      s.push({ id, title: `Chapter ${11 + s.length}`, paras: [''], fmts: [{}], notes: [] });
    });
    open(id);
    focusPara(0);
  };

  // Dictation: the words land one by one, then it waits for Stop.
  const target = voice?.target;
  useEffect(() => {
    if (target === undefined) return;
    const words = DICTATED.split(' ');
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setVoice((v) => v && { ...v, text: words.slice(0, n).join(' ') });
      if (n >= words.length) clearInterval(t);
    }, 190);
    return () => clearInterval(t);
  }, [target]);

  // Answers come from the visitor's own notes first, then the demo's canned list.
  const answer = async (q) => {
    const keys = q.toLowerCase().match(/[a-z\u2019']{4,}/g) || [];
    const hit = [...ws.pinned, ...section.notes].find((n) =>
      keys.some((k) => `${n.title} ${n.body}`.toLowerCase().includes(k)),
    );
    if (!hit) return askDemo(q);
    await delay(700);
    return { lead: `From your note \u201c${hit.title}\u201d:`, items: [hit.body || hit.title] };
  };
  const runCommand = async (text, paras, i) => {
    const r = await commandDemo(text, paras, i);
    if (r.kind === 'generate') r.text = NEXT_LINES[nextLine.current++ % NEXT_LINES.length];
    return r;
  };
  const apply = (r) => {
    if (r.kind === 'replace' && r.count) {
      undo.current = section.paras;
      edit((s) => (s.paras = r.paras));
    } else if (r.kind === 'undo' && undo.current) {
      const before = undo.current;
      edit((s) => (s.paras = before));
    } else if (r.kind === 'rewrite') edit((s) => (s.paras[r.index] = r.text));
  };

  const copyLine = () =>
    (navigator.clipboard?.writeText(line) || Promise.reject())
      .then(() => setLive('Copied your last line'))
      .catch(() => setLive('Copy is blocked here'));

  const place = (btn) => {
    const r = btn.getBoundingClientRect();
    const host = root.current.getBoundingClientRect();
    return {
      left: Math.max(8, Math.min(r.left - host.left, host.width - 180)),
      top: Math.min(r.bottom - host.top + 4, host.height - 130),
    };
  };
  const openAsk = (mode, i = at) =>
    setAsk({
      mode,
      target: i,
      attached: mode === 'command' ? section.paras[i] || 'Empty paragraph' : null,
    });

  const toolbarBtn = (key, label, children) => (
    <button
      type="button"
      className={`app__fmt app__fmt--${key}`}
      aria-pressed={!!fmt[key]}
      aria-label={label}
      title={label}
      onClick={() => setFmt({ [key]: !fmt[key] })}
    >
      {children}
    </button>
  );

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Ctrl/Cmd K inside the window
    <section
      className="app"
      ref={root}
      aria-label="Try Amber: a working demo of the app"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          openAsk('question');
        }
      }}
    >
      {left && (
        <aside className="app__side" aria-label="Chapters" id="app-side">
          <div className="app__side-top">
            <Lights />
            <TabItem
              icon="sidebar"
              label="Hide chapters"
              hideLabel
              onClick={() => setLeft(false)}
            />
          </div>
          <ul>
            {ws.sections.map((s) => (
              <Thumbnail
                key={s.id}
                section={s}
                selected={s.id === section.id}
                renaming={renaming === s.id}
                onOpen={() => open(s.id)}
                onMenu={(a, btn) =>
                  a === 'rename'
                    ? setRenaming(s.id)
                    : setMenu({ kind: 'section', s, style: place(btn) })
                }
                onRenameDone={(t) => {
                  update((d) => (d.workspaces[0].sections.find((x) => x.id === s.id).title = t));
                  setRenaming(null);
                }}
              />
            ))}
            <NewSection onClick={addSection} />
          </ul>
        </aside>
      )}

      <div className="app__main">
        <div className="app__bar">
          <div className="app__bar-row">
            {!left && (
              <>
                <Lights />
                <TabItem
                  icon="sidebar"
                  label="Show chapters"
                  hideLabel
                  onClick={() => setLeft(true)}
                />
              </>
            )}
            <b className="app__title">{section.title}</b>
            {!right && (
              <TabItem icon="notes" label="Show notes" hideLabel onClick={() => setRight(true)} />
            )}
          </div>
          <div className="app__tools" role="group" aria-label="Formatting">
            <label className="sr-only" htmlFor="hero-style">
              Text style
            </label>
            <select
              id="hero-style"
              value={fmt.h ? 'Heading' : 'Paragraph'}
              onChange={(e) => setFmt({ h: e.target.value === 'Heading' })}
            >
              <option>Paragraph</option>
              <option>Heading</option>
            </select>
            {toolbarBtn('b', 'Bold', 'B')}
            {toolbarBtn('i', 'Italic', 'I')}
            {toolbarBtn('u', 'Underline', 'U')}
            <span className="app__rule" />
            {ALIGNS.map((a) => (
              <button
                key={a}
                type="button"
                className="app__fmt app__fmt--align"
                aria-label={a === 'justify' ? 'Justify' : `Align ${a}`}
                title={a === 'justify' ? 'Justify' : `Align ${a}`}
                aria-pressed={(fmt.align || 'left') === a}
                onClick={() => setFmt({ align: a })}
              >
                <AlignIcon align={a} />
              </button>
            ))}
            <span className="app__rule" />
            <button
              type="button"
              className="app__fmt"
              aria-label="Copy my last line"
              title="Copy my last line"
              onClick={copyLine}
            >
              <Icon name="copy" size={16} />
            </button>
          </div>
        </div>

        <div className="app__page">
          {section.paras.map((p, i) => {
            const f = section.fmts[i] || {};
            return (
              <div
                key={`${section.id}-${i}`}
                className={`app__para ${isLine ? 'app__para--line' : ''} ${f.h ? 'app__para--h' : ''}`}
              >
                <button
                  type="button"
                  className="app__handle"
                  aria-label={`Amber options for paragraph ${i + 1}`}
                  aria-haspopup="menu"
                  onClick={(e) => {
                    setActive(i);
                    setMenu({ kind: 'para', i, style: place(e.currentTarget) });
                  }}
                >
                  <Icon name="para" size={14} />
                </button>
                <label className="sr-only" htmlFor={`hero-p${i}`}>
                  {isLine && i === 0 ? 'The last line you wrote' : `Paragraph ${i + 1}`}
                </label>
                <div
                  className="app__grow"
                  data-value={p || ' '}
                  style={{
                    fontWeight: f.b ? 700 : undefined,
                    fontStyle: f.i ? 'italic' : undefined,
                    textDecoration: f.u ? 'underline' : undefined,
                    textAlign: f.align,
                  }}
                >
                  <textarea
                    id={`hero-p${i}`}
                    data-p={i}
                    rows={1}
                    maxLength={600}
                    value={p}
                    placeholder={
                      isLine
                        ? i
                          ? 'Write one sentence back'
                          : 'The last line you wrote'
                        : 'Start writing'
                    }
                    onFocus={(e) => {
                      setActive(i);
                      if (isLine && i === 0 && !novel.touched.current) e.target.select();
                    }}
                    onChange={(e) => {
                      novel.touched.current = true;
                      const v = e.target.value.replace(/\n/g, ' ');
                      edit((s) => (s.paras[i] = v));
                    }}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return;
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const pos = e.target.selectionStart;
                        edit((s) => {
                          s.paras.splice(i, 1, p.slice(0, pos).trimEnd(), p.slice(pos).trimStart());
                          s.fmts.splice(i + 1, 0, {});
                        });
                        focusPara(i + 1);
                      } else if (e.key === 'Backspace' && !p && section.paras.length > 1) {
                        e.preventDefault();
                        edit((s) => {
                          s.paras.splice(i, 1);
                          s.fmts.splice(i, 1);
                        });
                        focusPara(Math.max(0, i - 1));
                      }
                    }}
                  />
                </div>
                {target === i && voice.text && <p className="app__interim">{voice.text}</p>}
              </div>
            );
          })}

          {isLine && section.paras.length === 1 && !voice && (
            <p className="app__hint">
              Click the line and type yours. No draft yet? Borrow this one.
            </p>
          )}

          <div className="app__amber">
            {voice ? (
              <RecordingBar
                live={live}
                onStop={() => {
                  if (voice.text) insert(voice.target, voice.text);
                  setVoice(null);
                }}
                onCancel={() => {
                  setVoice(null);
                  setLive('Recording canceled');
                }}
              />
            ) : ask ? (
              <AskBar
                key={ask.mode + ask.target}
                mode={ask.mode}
                attached={ask.attached}
                paras={section.paras}
                target={ask.target}
                hint={
                  ask.mode === 'command'
                    ? 'Try \u201cWrite the next line\u201d or \u201cReplace door with window\u201d'
                    : 'Try \u201cWhat does this chapter owe?\u201d or ask for character names'
                }
                onAsk={answer}
                onCommand={runCommand}
                onApply={apply}
                onInsert={(t) => insert(ask.target, t)}
                onClose={() => {
                  setAsk(null);
                  focusPara(at);
                }}
              />
            ) : prompt ? (
              <div className="app__prompt" role="group" aria-label="Amber asks">
                <div className="app__prompt-top">
                  <Icon name="search" size={15} />
                  <span>I&rsquo;m stuck. Ask me something.</span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Close"
                    onClick={() => setPrompt(false)}
                  >
                    <Icon name="clear" size={16} />
                  </button>
                </div>
                <div className="app__question" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={question}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                    >
                      {question}
                    </motion.p>
                  </AnimatePresence>
                </div>
                <div className="app__prompt-foot">
                  <span>
                    This demo picks from a short list. The app reads your chapter and notes.
                  </span>
                  <Button size="lg" onClick={askAnother}>
                    Ask me something else
                  </Button>
                  <Button
                    size="lg"
                    variant="primary"
                    onClick={() => {
                      const last = section.paras.length - 1;
                      if (section.paras[last]) insert(last, '');
                      focusPara(section.paras[last] ? last + 1 : last);
                    }}
                  >
                    Write my answer
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="lg" icon="search" onClick={() => setPrompt(true)}>
                I&rsquo;m stuck
              </Button>
            )}
          </div>
        </div>
      </div>

      {right && (
        <aside className="app__panel" aria-label="Notes and sources">
          <div className="app__panel-top">
            <TabItem icon="sidebar" label="Hide notes" hideLabel onClick={() => setRight(false)} />
            <div role="group" aria-label="Panel">
              <TabItem
                icon="notes"
                label="Notes"
                pressed={tab === 'notes'}
                onClick={() => setTab('notes')}
              />
              <TabItem
                icon="sources"
                label="Sources"
                pressed={tab === 'sources'}
                onClick={() => setTab('sources')}
              />
            </div>
          </div>
          <div className="app__panel-body">
            {tab === 'notes' ? (
              <NotesPanel
                key={section.id}
                ws={ws}
                section={section}
                sectionIndex={index}
                update={update}
                onConfirm={setConfirm}
              />
            ) : (
              <SourcesPanel ws={ws} update={update} />
            )}
          </div>
          <div className="app__panel-foot">
            {stats && (
              <dl>
                <div>
                  <dt>Your novel</dt>
                  <dd>{words(ws.sections.flatMap((s) => s.paras))}</dd>
                </div>
                <div>
                  <dt>This chapter</dt>
                  <dd>{words(section.paras)}</dd>
                </div>
              </dl>
            )}
            <button type="button" aria-expanded={stats} onClick={() => setStats(!stats)}>
              {stats ? 'Hide Stats' : 'View Stats'}
            </button>
          </div>
        </aside>
      )}

      {menu?.kind === 'para' && (
        <Menu
          label="Amber options"
          style={menu.style}
          onClose={() => setMenu(null)}
          items={[
            {
              label: 'Ask a Question',
              icon: 'search',
              onSelect: () => openAsk('question', menu.i),
            },
            { label: 'Edit and Author', icon: 'lines', onSelect: () => openAsk('command', menu.i) },
            {
              label: 'Write with Voice',
              icon: 'mic',
              onSelect: () => {
                setAsk(null);
                setVoice({ target: menu.i, text: '' });
                setLive('Listening. This demo uses a sample sentence, not your microphone.');
              },
            },
          ]}
        />
      )}
      {menu?.kind === 'section' && (
        <Menu
          label={`${menu.s.title} options`}
          style={menu.style}
          onClose={() => setMenu(null)}
          items={[
            { label: 'Rename', icon: 'pencil', onSelect: () => setRenaming(menu.s.id) },
            ...(ws.sections.length > 1
              ? [
                  {
                    label: 'Delete',
                    icon: 'trash',
                    danger: true,
                    onSelect: () =>
                      setConfirm({
                        title: menu.s.title,
                        run: () => {
                          update((d) => {
                            const w = d.workspaces[0];
                            w.sections = w.sections.filter((s) => s.id !== menu.s.id);
                          });
                          setLive(`Deleted ${menu.s.title}`);
                        },
                      }),
                  },
                ]
              : []),
          ]}
        />
      )}
      <Alert
        open={!!confirm}
        title={confirm ? `Do you want to delete ${confirm.title}?` : ''}
        body="You can't undo this."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          confirm.run();
          setConfirm(null);
        }}
      />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </section>
  );
}

const words = (paras) => {
  const n = countWords(paras);
  return `${n.toLocaleString()} ${n === 1 ? 'word' : 'words'}`;
};

function AlignIcon({ align }) {
  const rows = { left: [2, 10], center: [4, 12], right: [6, 14], justify: [2, 14] }[align];
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 16 16"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d={`M2 3h12M${rows[0]} 6.3H${rows[1]}M2 9.6h12M${rows[0]} 13H${rows[1]}`} />
    </svg>
  );
}
