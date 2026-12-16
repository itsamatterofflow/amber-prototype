// Figma "notes tab" 1:2223 (list, edit) + "note item" 1:2418 + "notes options menu" 1:2398.
// Props: ws, section, sectionIndex, update, onConfirm({title, run}).
import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Menu from '../components/Menu.jsx';
import { uid } from '../utils/storage.js';

export default function NotesPanel({ ws, section, sectionIndex, update, onConfirm }) {
  const [open, setOpen] = useState({ pinned: true, section: true });
  const [editing, setEditing] = useState(null); // {id, where}
  const [menu, setMenu] = useState(null);

  const mutate = (fn) =>
    update((d) => {
      const w = d.workspaces.find((x) => x.id === d.currentId);
      fn(w, w.sections[sectionIndex]);
    });
  const list = (w, s, where) => (where === 'pinned' ? w.pinned : s.notes);
  const add = (where) => {
    const id = uid();
    mutate((w, s) => list(w, s, where).unshift({ id, title: 'Untitled Note', body: '' }));
    setEditing({ id, where });
  };
  const find = (where, id) =>
    (where === 'pinned' ? ws.pinned : section.notes).find((n) => n.id === id);
  const togglePin = (where, id) =>
    mutate((w, s) => {
      const from = list(w, s, where);
      const n = from.find((x) => x.id === id);
      from.splice(from.indexOf(n), 1);
      list(w, s, where === 'pinned' ? 'section' : 'pinned').unshift(n);
    });
  const remove = (where, id) =>
    mutate((w, s) =>
      list(w, s, where).splice(
        list(w, s, where).findIndex((x) => x.id === id),
        1,
      ),
    );

  if (editing) {
    const n = find(editing.where, editing.id);
    if (n)
      return (
        <NoteEditor
          note={n}
          where={editing.where}
          onBack={() => setEditing(null)}
          onChange={(f, v) =>
            mutate((w, s) => (list(w, s, editing.where).find((x) => x.id === n.id)[f] = v))
          }
          onPin={() => {
            togglePin(editing.where, n.id);
            setEditing({ ...editing, where: editing.where === 'pinned' ? 'section' : 'pinned' });
          }}
          onDelete={() =>
            onConfirm({
              title: n.title,
              run: () => {
                remove(editing.where, n.id);
                setEditing(null);
              },
            })
          }
        />
      );
  }

  const group = (where, label, notes, empty) => (
    <section className="notes__group">
      <div className="notes__head">
        <button
          type="button"
          className="notes__toggle"
          aria-expanded={open[where]}
          onClick={() => setOpen({ ...open, [where]: !open[where] })}
        >
          <Icon name={open[where] ? 'chev' : 'chevRight'} size={14} />
          {label}
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Add ${label.toLowerCase().replace(/s$/, '')}`}
          onClick={() => add(where)}
        >
          <Icon name="plus" size={14} />
        </button>
      </div>
      {open[where] &&
        (notes.length ? (
          <ul className="notes__list">
            {notes.map((n) => (
              <li key={n.id} className="note">
                <div className="note__head">
                  <button
                    type="button"
                    className="note__title"
                    onClick={() => setEditing({ id: n.id, where })}
                  >
                    {n.title}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Options for ${n.title}`}
                    aria-haspopup="menu"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setMenu({ where, n, x: r.right - 150, y: r.bottom + 4 });
                    }}
                  >
                    <Icon name="more" size={14} />
                  </button>
                </div>
                <p>
                  {n.body
                    ? n.body.length > 140
                      ? n.body.slice(0, 140).trim() + '\u2026'
                      : n.body
                    : 'Empty note'}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="notes__empty">{empty}</p>
        ))}
    </section>
  );

  return (
    <div className="notes">
      {group('pinned', 'Pinned Notes', ws.pinned, 'You have no pinned notes')}
      {group('section', 'Section Notes', section.notes, 'You have no section notes')}
      {menu && (
        <Menu
          label={`${menu.n.title} options`}
          className="menu--fixed"
          style={{ left: menu.x, top: menu.y }}
          onClose={() => setMenu(null)}
          items={[
            {
              label: menu.where === 'pinned' ? 'Unpin' : 'Pin',
              icon: 'pin',
              onSelect: () => togglePin(menu.where, menu.n.id),
            },
            {
              label: 'Edit',
              icon: 'pencil',
              onSelect: () => setEditing({ id: menu.n.id, where: menu.where }),
            },
            {
              label: 'Delete',
              icon: 'trash',
              danger: true,
              onSelect: () =>
                onConfirm({ title: menu.n.title, run: () => remove(menu.where, menu.n.id) }),
            },
          ]}
        />
      )}
    </div>
  );
}

function NoteEditor({ note, where, onBack, onChange, onPin, onDelete }) {
  const title = useRef(null);
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    if (note.title === 'Untitled Note') title.current?.select();
    else title.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="noted">
      <div className="noted__head">
        <button type="button" className="icon-btn" aria-label="Back to notes" onClick={onBack}>
          <Icon name="back" size={14} />
        </button>
        <label className="sr-only" htmlFor="note-title">
          Note title
        </label>
        <input
          id="note-title"
          ref={title}
          className="noted__title"
          value={note.title}
          onChange={(e) => onChange('title', e.target.value)}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label="Note options"
          aria-haspopup="menu"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenu({ x: r.right - 150, y: r.bottom + 4 });
          }}
        >
          <Icon name="more" size={14} />
        </button>
      </div>
      <label className="sr-only" htmlFor="note-body">
        Note text
      </label>
      <textarea
        id="note-body"
        className="noted__body"
        value={note.body}
        placeholder="Write anything you want to keep in view: characters, research, beats."
        onChange={(e) => onChange('body', e.target.value)}
      />
      <p className="noted__saved">
        {where === 'pinned' ? 'Pinned to every section' : 'Saved with this section'}
      </p>
      {menu && (
        <Menu
          label="Note options"
          className="menu--fixed"
          style={{ left: menu.x, top: menu.y }}
          onClose={() => setMenu(null)}
          items={[
            { label: where === 'pinned' ? 'Unpin' : 'Pin', icon: 'pin', onSelect: onPin },
            { label: 'Delete', icon: 'trash', danger: true, onSelect: onDelete },
          ]}
        />
      )}
    </div>
  );
}
