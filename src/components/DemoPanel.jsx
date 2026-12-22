// Not in Figma: floating "Demo" panel to switch seeded states and theme (prototype only).
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { states } from '../seed/index.js';
import { save } from '../utils/storage.js';
import useStore from '../utils/useStore.js';

export default function DemoPanel() {
  const [open, setOpen] = useState(false);
  const [data, update] = useStore();
  const nav = useNavigate();
  return (
    <aside className="demo-panel" aria-label="Demo controls">
      <button
        type="button"
        className="demo-panel__toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Demo
      </button>
      {open && (
        <div className="demo-panel__body">
          {Object.entries(states).map(([id, s]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                save(s.build());
                nav(id === 'fresh' ? '/workspaces' : '/');
              }}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => update((d) => (d.theme = data.theme === 'dark' ? 'light' : 'dark'))}
          >
            Switch to {data.theme === 'dark' ? 'light' : 'dark'} theme
          </button>
          <p className="demo-panel__tip">
            AI is faked. Try: <b>Replace instances of Kat to Kate</b>,{' '}
            <b>I&rsquo;m stuck, write the next paragraph</b>, or ask about <b>restaurants</b>. Type{' '}
            <b>fail</b> to see the error state.
          </p>
        </div>
      )}
    </aside>
  );
}
