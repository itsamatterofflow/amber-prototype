// The three product scenes under the hero. Each one plays once when it scrolls into view, and
// shows its finished state straight away for anyone who asks for less motion.
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import Icon from '../../components/Icon.jsx';
import { DICTATED } from './questions.js';
import { Lights, MenuBar } from './MacDesktop.jsx';

const base = import.meta.env.BASE_URL;
const QUESTION = 'How old is Brian again?';

// Counts from 0 to `length` while `on`. The full text always keeps its space, so nothing jumps.
function useTicker(length, ms, on) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on || n >= length) return;
    const t = setTimeout(() => setN((x) => x + 1), ms);
    return () => clearTimeout(t);
  }, [on, n, length, ms]);
  return [n, setN];
}

function Desktop({ app, label, children }) {
  return (
    <div className="lp-desk lp-desk--side" role="img" aria-label={label}>
      <MenuBar app={app} items={['File', 'Edit', 'View']} />
      <motion.div
        className="lp-win"
        initial={{ y: 28 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function AskScene({ line }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [n] = useTicker(QUESTION.length, 45, seen && !still);
  const typed = still ? QUESTION.length : n;
  const done = typed >= QUESTION.length;
  return (
    <div ref={ref}>
      <Desktop
        app="Amber"
        label={`Amber on a Mac. Under your line, a writer asks \u201c${QUESTION}\u201d and Amber answers from a pinned note: 23 when the story starts.`}
      >
        <div className="lp-win__top">
          <Lights />
          Chapter 12
        </div>
        <div className="lp-ask">
          <div className="lp-ask__page">
            <p className="lp-serif lp-ask__line">{line}</p>
            <div className="lp-ask__box">
              <p>
                <Icon name="search" size={15} />
                <span>
                  {QUESTION.slice(0, typed)}
                  <span className="lp-unseen">{QUESTION.slice(typed)}</span>
                </span>
              </p>
              <p className={`lp-serif lp-ask__answer ${done ? 'is-in' : ''}`}>
                23 when the story starts. It&rsquo;s in your Characters note.
              </p>
            </div>
          </div>
          <div className="lp-ask__notes">
            <b>Pinned Notes</b>
            <div>
              <b>Characters</b>
              <p>
                Brian Parker: engaged to Alana,{' '}
                <span className={`lp-mark ${done ? 'is-in' : ''}`}>23 when the story starts</span>.
                Relies on humor a lot.
              </p>
            </div>
            <div>
              <b>Chapter 12 beats</b>
              <p>Somebody lies. Somebody else notices. End before they talk.</p>
            </div>
          </div>
        </div>
      </Desktop>
    </div>
  );
}

const BARS = Array.from(
  { length: 62 },
  (_, i) => 6 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 26),
);

export function VoiceScene({ line }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const words = DICTATED.split(' ');
  const [paused, setPaused] = useState(false);
  const [n, setN] = useTicker(words.length, 210, seen && !still && !paused);
  const shown = still && n === 0 ? words.length : n;
  const done = shown >= words.length;
  const talking = seen && !done && !paused && !still;
  const main = done ? 'Play the recording again' : paused ? 'Resume recording' : 'Pause recording';
  return (
    <div
      className="lp-phone"
      ref={ref}
      role="group"
      aria-label="Write with Voice on iPhone, a demo"
    >
      <div className="lp-phone__status" aria-hidden="true">
        9:41
        <i />
      </div>
      <p className="lp-phone__title">Chapter 12</p>
      <div className="lp-phone__page lp-serif">
        <p>{line}</p>
        <p>
          <span className="sr-only">{DICTATED}</span>
          <span aria-hidden="true">
            {words.slice(0, shown).join(' ')}{' '}
            <span className="lp-unseen">{words.slice(shown).join(' ')}</span>
          </span>
        </p>
      </div>
      <div className="lp-phone__sheet">
        <i className="lp-phone__grab" aria-hidden="true" />
        <div className={`lp-wave ${talking ? 'is-on' : ''}`} aria-hidden="true">
          {BARS.map((h, i) => (
            <i key={i} style={{ height: h, animationDelay: `${(i % 9) * 0.08}s` }} />
          ))}
        </div>
        <button
          type="button"
          className="lp-rec"
          aria-label={main}
          title={main}
          onClick={() => {
            if (done) {
              setPaused(false);
              setN(still ? words.length : 0);
            } else setPaused(!paused);
          }}
        >
          <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {done || paused ? (
              <path d="M5 3.2v9.6L12.6 8Z" />
            ) : (
              <path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}

export function MailScene({ line, question }) {
  return (
    <Desktop
      app="Mail"
      label={`An email from Amber, Sunday at 9:00 AM. It shows your last line, then asks: ${question} Write one sentence back. That counts.`}
    >
      <div className="lp-win__top">
        <Lights />
        You left off here
      </div>
      <div className="lp-mail">
        <div className="lp-mail__from">
          <img src={`${base}app-icon.png`} alt="" width="38" height="38" />
          <p>
            <b>Amber</b>
            <br />
            Sunday, 9:00 AM
          </p>
        </div>
        <p className="lp-serif lp-mail__line">{line}</p>
        <p>{question}</p>
        <p className="lp-quiet">Write one sentence back. That counts.</p>
      </div>
    </Desktop>
  );
}
