// Figma "sources tab" 526:69489 with the "create" form 583:58648 and empty state 583:58670.
import { useState } from 'react';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { uid } from '../utils/storage.js';

export default function SourcesPanel({ ws, update }) {
  const sources = ws.sources || [];
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', location: '', use: '' });
  const [touched, setTouched] = useState({});
  const errs = {
    title: !form.title.trim() && 'Give this source a name.',
    use: !form.use.trim() && 'Tell Amber when to use this source.',
  };
  const save = (e) => {
    e.preventDefault();
    setTouched({ title: true, use: true });
    if (errs.title || errs.use) return;
    update((d) => {
      const w = d.workspaces.find((x) => x.id === d.currentId);
      (w.sources ||= []).unshift({ id: uid(), ...form });
    });
    setForm({ title: '', location: '', use: '' });
    setTouched({});
    setAdding(false);
  };
  const field = (id, label, multiline, hint) => (
    <div className={`field ${touched[id] && errs[id] ? 'field--error' : ''}`}>
      <label htmlFor={`src-${id}`}>{label}</label>
      {multiline ? (
        <textarea
          id={`src-${id}`}
          value={form[id]}
          aria-invalid={!!(touched[id] && errs[id])}
          aria-describedby={`src-${id}-h`}
          onChange={(e) => setForm({ ...form, [id]: e.target.value })}
          onBlur={() => setTouched({ ...touched, [id]: true })}
        />
      ) : (
        <input
          id={`src-${id}`}
          value={form[id]}
          aria-invalid={!!(touched[id] && errs[id])}
          aria-describedby={`src-${id}-h`}
          onChange={(e) => setForm({ ...form, [id]: e.target.value })}
          onBlur={() => setTouched({ ...touched, [id]: true })}
        />
      )}
      <span className="field__hint" id={`src-${id}-h`}>
        {(touched[id] && errs[id]) || hint}
      </span>
    </div>
  );
  return (
    <div className="sources">
      <div className="notes__head">
        <h2 className="notes__toggle">Sources</h2>
        {!adding && (
          <Button icon="plus" onClick={() => setAdding(true)}>
            Add Source
          </Button>
        )}
      </div>
      {adding ? (
        <form className="sources__form" onSubmit={save} noValidate>
          {field('title', 'Title', false, '')}
          {field(
            'location',
            'Location',
            false,
            'A link or a file name. Uploading files is not designed yet.',
          )}
          {field(
            'use',
            'What should we use this for?',
            true,
            'Ask Amber and Spotlight Search will see this.',
          )}
          <div className="sources__acts">
            <Button onClick={() => setAdding(false)}>Cancel</Button>
            <Button variant="primary" type="submit">
              Save Source
            </Button>
          </div>
        </form>
      ) : sources.length ? (
        <ul className="notes__list">
          {sources.map((s) => (
            <li key={s.id} className="note">
              <div className="note__head">
                <span className="note__title">
                  <Icon name="doc" size={14} /> {s.title}
                </span>
              </div>
              <p>{s.use}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notes__empty">You have no sources</p>
      )}
    </div>
  );
}
