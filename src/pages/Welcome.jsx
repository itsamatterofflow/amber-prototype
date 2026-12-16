// Figma "how to navigate to a section" 1:1953: welcome window with recent workspaces.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import Icon from '../components/Icon.jsx';
import useStore from '../utils/useStore.js';
import { newWorkspace } from '../seed/index.js';
import './Welcome.css';

const base = import.meta.env.BASE_URL;

export default function Welcome() {
  const [data, update] = useStore();
  const nav = useNavigate();
  const h1 = useRef(null);
  const [note, setNote] = useState('');
  useEffect(() => {
    document.title = 'Amber';
    h1.current?.focus();
  }, []);
  const open = (id) => {
    update((d) => (d.currentId = id));
    nav('/write');
  };
  const create = () => {
    const w = newWorkspace();
    update((d) => {
      d.workspaces.unshift(w);
      d.currentId = w.id;
    });
    nav('/write');
  };
  return (
    <main id="main" className="welcome">
      <div className="welcome__win">
        <section className="welcome__left" aria-labelledby="welcome-title">
          <img src={`${base}app-icon.png`} alt="" width="96" height="96" />
          <h1 id="welcome-title" ref={h1} tabIndex={-1}>
            Amber
          </h1>
          <p className="welcome__ver">Version 1.0 (web prototype)</p>
          <div className="welcome__actions">
            <button type="button" onClick={create}>
              <Icon name="plus" /> Create a New Workspace
            </button>
            <button
              type="button"
              onClick={() =>
                data.workspaces[0]
                  ? open(data.workspaces[0].id)
                  : setNote('You have no workspaces yet. Create one to start writing.')
              }
            >
              <Icon name="folder" /> Open Existing Workspace
            </button>
            <button
              type="button"
              onClick={() =>
                setNote('Importing files is not designed yet. It will take .docx, .md and .txt.')
              }
            >
              <Icon name="import" /> Import Files Into New Workspace
            </button>
          </div>
          <p className="welcome__note" role="status">
            {note}
          </p>
        </section>
        <section className="welcome__right" aria-labelledby="recent-title">
          <h2 id="recent-title" className="sr-only">
            Recent workspaces
          </h2>
          {data.workspaces.length ? (
            <ul>
              {data.workspaces.map((w) => (
                <li key={w.id}>
                  <button type="button" onClick={() => open(w.id)}>
                    <span className="welcome__doc" aria-hidden="true">
                      <Icon name="doc" size={20} />
                    </span>
                    <span>
                      <b>{w.title}</b>
                      <small>{w.subtitle || 'Untitled project'}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="welcome__empty">Your recent workspaces will show up here.</p>
          )}
        </section>
      </div>
    </main>
  );
}
