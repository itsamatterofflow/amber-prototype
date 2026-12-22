// The writing workspace: web version of the desktop "cleft writer" window (Figma 1:1843).
// Left: sections (thumbnail 1:2209). Center: manuscript with the paragraph menu, Ask bar and voice.
// Right: Notes, Sources and Amber tabs (notes tab 1:2223, sources tab 526:69489), stats (393:88954).
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { motion } from 'motion/react';
import Icon from '../components/Icon.jsx';
import Button from '../components/Button.jsx';
import TabItem from '../components/TabItem.jsx';
import Menu from '../components/Menu.jsx';
import Alert from '../components/Alert.jsx';
import AskBar from '../components/AskBar.jsx';
import RecordingBar from '../components/RecordingBar.jsx';
import Thumbnail, { NewSection } from '../components/Thumbnail.jsx';
import NotesPanel from './NotesPanel.jsx';
import SourcesPanel from './SourcesPanel.jsx';
import SetupCard from './SetupCard.jsx';
import useStore from '../utils/useStore.js';
import { uid } from '../utils/storage.js';
import { countWords } from '../utils/words.js';
import { DICTATION } from '../utils/ai.js';
import './Workspace.css';

const wide = () => window.matchMedia('(min-width: 1100px)').matches;
const midUp = () => window.matchMedia('(min-width: 760px)').matches;

export default function Workspace() {
  const [data, update] = useStore();
  const ws = data.workspaces.find((w) => w.id === data.currentId);
  if (!ws) return <Navigate to="/workspaces" replace />;
  return <WorkspaceView key={ws.id} ws={ws} update={update} />;
}

function WorkspaceView({ ws, update }) {
  const [sectionId, setSectionId] = useState(() => ws?.sections[0]?.id);
  const section = ws?.sections.find((s) => s.id === sectionId) || ws?.sections[0];
  const si = ws ? ws.sections.indexOf(section) : -1;

  const [leftOpen, setLeftOpen] = useState(midUp);
  const [rightOpen, setRightOpen] = useState(wide);
  const [tab, setTab] = useState('notes');
  const [stats, setStats] = useState(false);
  const [rev, setRev] = useState(0); // remount paragraphs after outside changes
  const [ask, setAsk] = useState(null); // {mode, target, attached}
  const [voice, setVoice] = useState(null); // {target, text}
  const [menu, setMenu] = useState(null); // {kind, x, y, ...}
  const [renaming, setRenaming] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [titleEdit, setTitleEdit] = useState(false);
  const [sel, setSel] = useState(null); // floating "Edit with Amber" chip
  const [live, setLive] = useState('');
  const undoRef = useRef(null);
  const editor = useRef(null);
  const heading = useRef(null);
  const handlers = useRef({});
  const onParaInput = useCallback((i, t) => handlers.current.editPara(i, t), []);
  const onParaKey = useCallback((e, i) => handlers.current.paraKey(e, i), []);

  useEffect(() => {
    if (ws) document.title = `${section?.title} \u00b7 ${ws.title} \u00b7 Amber`;
  }, [ws, section]);
  useEffect(() => {
    heading.current?.focus();
  }, [sectionId]);

  const setParas = (paras, remount = true) => {
    update((d) => {
      const w = d.workspaces.find((x) => x.id === d.currentId);
      const s = w.sections.find((x) => x.id === section.id);
      s.paras = paras;
      w.updated = Date.now();
    });
    if (remount) setRev((r) => r + 1);
  };

  // Cmd/Ctrl K opens Ask
  useEffect(() => {
    const k = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAsk({ mode: 'question' });
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // Text selection inside the manuscript shows the Edit with Amber chip
  useEffect(() => {
    const check = () => {
      const s = window.getSelection();
      if (!s || s.isCollapsed || !s.toString().trim() || !editor.current?.contains(s.anchorNode))
        return setSel(null);
      const r = s.getRangeAt(0).getBoundingClientRect();
      const host = editor.current.getBoundingClientRect();
      const p = s.anchorNode.parentElement?.closest('[data-i]');
      setSel({
        text: s.toString().trim(),
        x: r.left - host.left + r.width / 2,
        y: r.top - host.top + editor.current.scrollTop,
        i: p ? +p.dataset.i : null,
      });
    };
    document.addEventListener('selectionchange', check);
    return () => document.removeEventListener('selectionchange', check);
  }, []);

  // Fake dictation: words appear one by one
  useEffect(() => {
    if (!voice) return;
    const words = DICTATION.split(' ');
    let n = voice.text ? voice.text.split(' ').length : 0;
    const t = setInterval(() => {
      if (n >= words.length) return clearInterval(t);
      n += 1;
      setVoice((v) => v && { ...v, text: words.slice(0, n).join(' ') });
    }, 180);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice?.target]);

  const words = useMemo(
    () => ({
      ws: ws ? ws.sections.reduce((n, s) => n + countWords(s.paras), 0) : 0,
      sec: section ? countWords(section.paras) : 0,
    }),
    [ws, section],
  );

  const openSection = (id) => {
    setSectionId(id);
    setSel(null);
    setAsk(null);
    setVoice(null);
    if (!midUp()) setLeftOpen(false);
  };
  const addSection = () => {
    const id = uid();
    update((d) => {
      const w = d.workspaces.find((x) => x.id === d.currentId);
      w.sections.push({ id, title: `Chapter ${w.sections.length + 1}`, paras: [''], notes: [] });
    });
    setSectionId(id);
    setSel(null);
    setRenaming(id);
  };
  const renameSection = (id, title) => {
    update((d) => {
      d.workspaces.find((x) => x.id === d.currentId).sections.find((s) => s.id === id).title =
        title;
    });
    setRenaming(null);
  };
  const deleteSection = (id) => {
    const idx = ws.sections.findIndex((s) => s.id === id);
    update((d) => {
      const w = d.workspaces.find((x) => x.id === d.currentId);
      w.sections = w.sections.filter((s) => s.id !== id);
      if (!w.sections.length)
        w.sections.push({ id: uid(), title: 'New Section', paras: [''], notes: [] });
    });
    const left = ws.sections.filter((s) => s.id !== id);
    setSectionId(left[Math.max(0, idx - 1)]?.id);
    setConfirm(null);
    setLive(`Deleted ${ws.sections[idx].title}`);
  };

  const editPara = (i, text) => {
    const next = [...section.paras];
    next[i] = text;
    setParas(next, false);
  };
  const focusPara = (i, atEnd) =>
    setTimeout(() => {
      const el = editor.current?.querySelector(`[data-i="${i}"]`);
      if (!el) return;
      el.focus();
      if (atEnd) {
        const r = document.createRange();
        r.selectNodeContents(el);
        r.collapse(false);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
      }
    }, 0);
  const paraKey = (e, i) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const next = [...section.paras];
      next.splice(i + 1, 0, '');
      setParas(next);
      focusPara(i + 1);
    } else if (e.key === 'Backspace' && !e.currentTarget.textContent && section.paras.length > 1) {
      e.preventDefault();
      setParas(section.paras.filter((_, j) => j !== i));
      focusPara(Math.max(0, i - 1), true);
    }
  };

  useEffect(() => {
    handlers.current = { editPara, paraKey };
  });

  const applyCommand = (r) => {
    if (r.kind === 'replace' && r.count) {
      undoRef.current = section.paras;
      setParas(r.paras);
    } else if (r.kind === 'undo' && undoRef.current) {
      setParas(undoRef.current);
      undoRef.current = null;
    } else if (r.kind === 'rewrite') {
      const next = [...section.paras];
      next[r.index] = r.text;
      setParas(next);
    }
  };
  const insertAfter = (i, text) => {
    const next = [...section.paras];
    const at = i == null ? next.length : i + 1;
    if (at === next.length && next[next.length - 1] === '') next[next.length - 1] = text;
    else next.splice(at, 0, text);
    setParas(next);
    setLive('Inserted into the manuscript');
  };

  const paraMenu = (i, btn) => {
    const r = btn.getBoundingClientRect();
    const host = editor.current.getBoundingClientRect();
    setMenu({
      kind: 'para',
      i,
      x: r.left - host.left,
      y: r.bottom - host.top + editor.current.scrollTop + 4,
    });
  };
  const sectionMenu = (s, btn) => {
    const r = btn.getBoundingClientRect();
    setMenu({ kind: 'section', s, x: r.left - 100, y: r.bottom + 4, fixed: true });
  };

  const brief = (t) => (t.length > 60 ? t.slice(0, 60).trim() + '\u2026' : t);

  return (
    <div className={`ws ${leftOpen ? 'ws--left' : ''} ${rightOpen ? 'ws--right' : ''}`}>
      {/* Sidebar */}
      <aside className="ws__side" aria-label="Sections" hidden={!leftOpen}>
        <div className="ws__side-top">
          <Link to="/workspaces" className="ws__home">
            <Icon name="back" size={14} /> Workspaces
          </Link>
          <TabItem
            icon="sidebar"
            label="Hide sections"
            hideLabel
            onClick={() => setLeftOpen(false)}
          />
        </div>
        <ul className="ws__sections">
          {ws.sections.map((s) => (
            <Thumbnail
              key={s.id}
              section={s}
              selected={s.id === section.id}
              renaming={renaming === s.id}
              onOpen={() => openSection(s.id)}
              onMenu={(a, btn) => (a === 'rename' ? setRenaming(s.id) : sectionMenu(s, btn))}
              onRenameDone={(t) => renameSection(s.id, t)}
            />
          ))}
          <NewSection onClick={addSection} />
        </ul>
      </aside>

      {/* Main */}
      <div className="ws__main">
        <header className="ws__bar">
          {!leftOpen && (
            <TabItem
              icon="sidebar"
              label="Show sections"
              hideLabel
              onClick={() => setLeftOpen(true)}
            />
          )}
          <div className="ws__title">
            <h1 ref={heading} tabIndex={-1}>
              <button
                type="button"
                className="ws__title-btn"
                aria-expanded={titleEdit}
                onClick={() => setTitleEdit(!titleEdit)}
              >
                {section.title}
                <Icon name="chev" size={12} />
              </button>
            </h1>
            {titleEdit && (
              <TitlePopover
                section={section}
                ws={ws}
                onClose={() => setTitleEdit(false)}
                onSave={(st, wt) => {
                  update((d) => {
                    const w = d.workspaces.find((x) => x.id === d.currentId);
                    w.title = wt;
                    w.sections.find((x) => x.id === section.id).title = st;
                  });
                  setTitleEdit(false);
                }}
              />
            )}
          </div>
          <div className="ws__fmt" role="toolbar" aria-label="Formatting">
            <label className="sr-only" htmlFor="blockType">
              Text style
            </label>
            <select
              id="blockType"
              className="ws__select"
              defaultValue="Paragraph"
              onChange={(e) =>
                document.execCommand(
                  'formatBlock',
                  false,
                  e.target.value === 'Heading' ? 'h2' : 'p',
                )
              }
            >
              <option>Paragraph</option>
              <option>Heading</option>
            </select>
            {[
              ['bold', 'B'],
              ['italic', 'I'],
              ['underline', 'U'],
            ].map(([c, l]) => (
              <button
                key={c}
                type="button"
                className={`ws__fmt-btn ws__fmt-btn--${c}`}
                aria-label={c}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => document.execCommand(c)}
              >
                {l}
              </button>
            ))}
          </div>
          <span className="ws__spacer" />
          <TabItem
            icon="sparkle"
            label="Ask Amber (Ctrl or Cmd K)"
            hideLabel
            onClick={() => setAsk({ mode: 'question' })}
          />
          <TabItem
            icon="share"
            label="Share (not designed yet)"
            hideLabel
            onClick={() => setLive('Sharing is not designed yet')}
          />
          {!rightOpen && (
            <TabItem icon="notes" label="Show notes" hideLabel onClick={() => setRightOpen(true)} />
          )}
        </header>

        <main id="main" className="ws__editor" ref={editor}>
          <div className="ws__float">
            {voice && (
              <motion.div key="rec" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                <RecordingBar
                  live={live}
                  onStop={() => {
                    if (voice.text) insertAfter(voice.target, voice.text);
                    setVoice(null);
                  }}
                  onCancel={() => {
                    setVoice(null);
                    setLive('Recording canceled');
                  }}
                />
              </motion.div>
            )}
            {ask && !voice && (
              <AskBar
                key={ask.mode + (ask.target ?? '')}
                mode={ask.mode}
                attached={ask.attached}
                paras={section.paras}
                target={ask.target}
                onApply={applyCommand}
                onInsert={(t) => insertAfter(ask.target ?? section.paras.length - 1, t)}
                onClose={() => setAsk(null)}
              />
            )}
          </div>

          {ws.needsSetup ? (
            <SetupCard
              onDone={(subtitle, context) => {
                update((d) => {
                  const w = d.workspaces.find((x) => x.id === d.currentId);
                  w.needsSetup = false;
                  if (subtitle) w.subtitle = subtitle;
                  if (context) w.context = context;
                });
                focusPara(0);
              }}
            />
          ) : (
            <article className="ws__doc" aria-label={`${section.title} text`}>
              {section.paras.map((p, i) => (
                <div
                  key={`${section.id}-${rev}-${i}`}
                  className={`ws__para ${ask?.target === i || voice?.target === i ? 'ws__para--active' : ''}`}
                >
                  <button
                    type="button"
                    className="ws__handle"
                    aria-label={`Amber options for paragraph ${i + 1}`}
                    aria-haspopup="menu"
                    onClick={(e) => paraMenu(i, e.currentTarget)}
                  >
                    <Icon name="para" size={13} />
                  </button>
                  <Para i={i} text={p} onInput={onParaInput} onKeyDown={onParaKey} />
                  {voice?.target === i && voice.text && (
                    <p className="ws__interim" aria-hidden="true">
                      {voice.text}
                    </p>
                  )}
                </div>
              ))}
            </article>
          )}

          {sel?.text && !ask && (
            <button
              type="button"
              className="ws__selchip"
              style={{ left: sel.x, top: sel.y - 40 }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setAsk({ mode: 'command', target: sel.i, attached: brief(sel.text) });
                setSel(null);
              }}
            >
              <Icon name="sparkle" size={12} /> Edit with Amber
            </button>
          )}

          {menu?.kind === 'para' && (
            <Menu
              label="Amber options"
              style={{ left: menu.x, top: menu.y }}
              onClose={() => setMenu(null)}
              items={[
                {
                  label: 'Ask a Question',
                  icon: 'search',
                  onSelect: () => setAsk({ mode: 'question', target: menu.i }),
                },
                {
                  label: 'Edit and Author',
                  icon: 'lines',
                  onSelect: () =>
                    setAsk({
                      mode: 'command',
                      target: menu.i,
                      attached: brief(section.paras[menu.i] || 'Empty paragraph'),
                    }),
                },
                {
                  label: 'Write with Voice',
                  icon: 'mic',
                  onSelect: () => {
                    setAsk(null);
                    setVoice({ target: menu.i, text: '' });
                    setLive('Listening');
                  },
                },
              ]}
            />
          )}
        </main>
      </div>

      {menu?.kind === 'section' && (
        <Menu
          label={`${menu.s.title} options`}
          className="menu--fixed"
          style={{ left: Math.max(8, menu.x), top: menu.y }}
          onClose={() => setMenu(null)}
          items={[
            { label: 'Rename', icon: 'pencil', onSelect: () => setRenaming(menu.s.id) },
            {
              label: 'Delete',
              icon: 'trash',
              danger: true,
              onSelect: () => setConfirm({ type: 'section', id: menu.s.id, title: menu.s.title }),
            },
          ]}
        />
      )}

      {/* Right panel */}
      <aside className="ws__panel" aria-label="Notes and sources" hidden={!rightOpen}>
        <div className="ws__panel-top">
          <TabItem
            icon="sidebar"
            label="Hide panel"
            hideLabel
            onClick={() => setRightOpen(false)}
          />
          <div role="group" aria-label="Panel" className="ws__tabs">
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
            <TabItem
              icon="sparkle"
              label="Amber"
              pressed={tab === 'amber'}
              onClick={() => setTab('amber')}
            />
          </div>
        </div>
        <div className="ws__panel-body">
          {tab === 'notes' && (
            <NotesPanel
              ws={ws}
              section={section}
              sectionIndex={si}
              update={update}
              onConfirm={setConfirm}
            />
          )}
          {tab === 'sources' && <SourcesPanel ws={ws} update={update} />}
          {tab === 'amber' && (
            <div className="ws__assist">
              <Icon name="sparkle" size={56} />
              <p>
                Amber Assist (Connected) is powered by Gemini. Toggle to the (Local) offline AI at
                any time in the chat box.
              </p>
              <p className="ws__assist-small">
                Your document content is sent directly to Gemini and is not sent through or stored
                by any services by Cleft AI LTD.
              </p>
              <div className="placeholder-box">
                The Amber chat panel is not designed yet. Use the paragraph menu or Ctrl K for now.
              </div>
            </div>
          )}
        </div>
        <div className="ws__panel-foot">
          {stats && (
            <div className="ws__stats" role="group" aria-label="Word count">
              <div>
                <span>Entire Workspace</span>
                <b>{words.ws.toLocaleString()} words</b>
              </div>
              <div>
                <span>This Section</span>
                <b>{words.sec.toLocaleString()} words</b>
              </div>
            </div>
          )}
          <button
            type="button"
            className="ws__statsbtn"
            aria-expanded={stats}
            onClick={() => setStats(!stats)}
          >
            {stats ? 'Hide Stats' : 'View Stats'}
          </button>
        </div>
      </aside>

      {(leftOpen && !midUp()) || (rightOpen && !wide()) ? (
        <button
          type="button"
          className="ws__scrim"
          aria-label="Close panel"
          onClick={() => {
            if (!midUp()) setLeftOpen(false);
            if (!wide()) setRightOpen(false);
          }}
        />
      ) : null}

      <Alert
        open={!!confirm}
        title={confirm ? `Do you want to delete ${confirm.title}?` : ''}
        body="You can't undo this."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm.type === 'section') deleteSection(confirm.id);
          else {
            confirm.run();
            setConfirm(null);
          }
        }}
      />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

// Uncontrolled: renders its text once, then the DOM owns it until the key changes.
const Para = memo(
  function Para({ i, text, onInput, onKeyDown }) {
    return (
      <div
        className="ws__text"
        tabIndex={0}
        data-i={i}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={`Paragraph ${i + 1}`}
        data-placeholder={i === 0 ? 'Start writing, or press Ctrl K to ask Amber' : ''}
        onInput={(e) => onInput(i, e.currentTarget.innerText)}
        onKeyDown={(e) => onKeyDown(e, i)}
      >
        {text}
      </div>
    );
  },
  () => true,
);

function TitlePopover({ section, ws, onSave, onClose }) {
  const [st, setSt] = useState(section.title);
  const [wt, setWt] = useState(ws.title);
  const first = useRef(null);
  useEffect(() => first.current?.select(), []);
  return (
    <form
      className="ws__pop"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(st.trim() || section.title, wt.trim() || ws.title);
      }}
    >
      <label htmlFor="pop-sec">Section name</label>
      <input
        id="pop-sec"
        ref={first}
        value={st}
        onChange={(e) => setSt(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      />
      <label htmlFor="pop-ws">Workspace name</label>
      <input
        id="pop-ws"
        value={wt}
        onChange={(e) => setWt(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      />
      <div>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit">
          Save
        </Button>
      </div>
    </form>
  );
}
