// Figma "how to start from a blank page" 167:48810 and 167:46182. Props: onDone(subtitle, context).
import { useEffect, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';

const T = {
  'Fiction Novel': 'I am writing a science fiction novel about',
  'Research Article': 'I am writing a research article about',
  'Personal Blog': 'I am writing a personal blog about',
  Custom: 'I am writing',
};

export default function SetupCard({ onDone }) {
  const [pick, setPick] = useState(null);
  const [text, setText] = useState('');
  const h = useRef(null);
  const area = useRef(null);
  useEffect(() => {
    (pick ? area.current : h.current)?.focus();
  }, [pick]);
  return (
    <section className="setup" aria-labelledby="setup-title">
      {!pick ? (
        <>
          <h2 id="setup-title" ref={h} tabIndex={-1}>
            Tell Amber what you&rsquo;re working on
          </h2>
          <p>Select a template or just start writing. You can edit this in AI Preferences later.</p>
          <div className="setup__chips" role="group" aria-label="Templates">
            {Object.keys(T).map((k) => (
              <Button
                key={k}
                icon="plus"
                size="lg"
                onClick={() => {
                  setPick(k);
                  setText(T[k] + ' ');
                }}
              >
                {k}
              </Button>
            ))}
          </div>
          <button type="button" className="setup__skip" onClick={() => onDone('', '')}>
            <Icon name="arrow" size={12} /> Skip this, I just want to start writing
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onDone(pick, text.trim());
          }}
        >
          <Button icon="back" onClick={() => setPick(null)}>
            Go Back
          </Button>
          <h2 id="setup-title">{pick}</h2>
          <label htmlFor="starter">Edit the starter prompt below</label>
          <div className="setup__box">
            <textarea
              id="starter"
              ref={area}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-describedby="starter-h"
              rows={3}
            />
            <Button type="submit" disabled={text.trim().split(/\s+/).length < 5}>
              Save Context
            </Button>
          </div>
          <p id="starter-h" className="setup__hint">
            This sets the Custom Context for your document
          </p>
        </form>
      )}
    </section>
  );
}
