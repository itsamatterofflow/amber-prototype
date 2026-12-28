// Landing page for Amber. The visitor types the last line of their novel in the working app at
// the top, and that line follows them down the page.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, useInView } from 'motion/react';
import HeroApp from './landing/HeroApp.jsx';
import useNovel from './landing/useNovel.js';
import { Dock, Lights, MenuBar } from './landing/MacDesktop.jsx';
import { AskScene, MailScene, VoiceScene } from './landing/Scenes.jsx';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import './Workspace.css';
import './Landing.css';

const base = import.meta.env.BASE_URL;
const art = `${base}landing/`;
const APP_STORE = 'https://apps.apple.com/'; // TODO: swap for Amber's own App Store link

const NAV = [
  ['How it works', '#tonight'],
  ['Writers', '#writers'],
  ['Pricing', '#pricing'],
  ['Questions', '#questions'],
];

const WRITERS = [
  {
    stopped: 'The detective checked the sink again.',
    next: 'It was still dry, and that was the first thing anyone had told her that was true.',
    name: 'Dana Whitlock',
    about: 'mystery (example). Stuck seven weeks. Finished 82,400 words in 26.',
  },
  {
    stopped: 'He folded the map.',
    next: 'Then he folded it again, smaller, until there was nowhere left to go.',
    name: 'Theo Marsh',
    about: 'fantasy (example). Stuck since spring. Now revising.',
  },
  {
    stopped: '\u201cYou\u2019re early,\u201d she said.',
    next: 'I was nine years late.',
    name: 'Priya Nair',
    about: 'romance (example). Dictated on her walk to work.',
  },
];

const QUESTIONS = [
  {
    id: 'pricing',
    q: 'How much does it cost?',
    a: '$8 a month billed yearly, or $12 monthly. The free plan holds one book and 20 questions a month. (Example prices.)',
  },
  {
    q: 'Will AI write my novel for me?',
    a: 'Not here. Amber asks and suggests. Nothing goes on the page until you press Insert.',
  },
  {
    q: 'Is Amber better than Scrivener?',
    a: 'For formatting and compiling a book, no. Scrivener does more. For the night you can\u2019t find the next sentence, we think so.',
  },
  {
    q: 'How is it different from Sudowrite?',
    a: 'Sudowrite puts AI at the center. Amber keeps it out of sight until you ask.',
  },
  {
    id: 'privacy',
    q: 'Where does my writing go when I ask?',
    a: 'With connected AI, straight to Google\u2019s Gemini. Cleft AI doesn\u2019t pass it through or store it. Switch to Local AI and it works offline.',
  },
  {
    q: 'Can I bring my old draft?',
    a: 'Yes. Import from Word, Google Docs or Scrivener and it comes back as chapters.',
  },
  {
    q: 'How long does it take to write a novel?',
    a: 'At 2,000 words a week, an 80,000-word draft takes 40 weeks. At 1,000, it takes 80.',
  },
  {
    q: 'What helps with writer\u2019s block for free?',
    a: 'Ask the scene a question. Who is lying? What would make this worse by dinner? What does the reader know that nobody in the scene does?',
  },
  {
    q: 'What if I stop paying?',
    a: 'You can still open and export everything you wrote. It\u2019s your book.',
  },
];

export default function Landing() {
  const novel = useNovel();
  const { line, question } = novel;

  useEffect(() => {
    document.title = 'Amber: the novel writing app that helps with your next line';
    document.documentElement.dataset.theme = 'light'; // this page has no dark version
    document.documentElement.classList.add('lp-root');
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
    return () => document.documentElement.classList.remove('lp-root');
  }, []);

  return (
    <div className="lp">
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="lp-hero">
          <div className="lp-intro">
            <img src={`${base}app-icon.png`} alt="" width="92" height="92" />
            <h1>
              Type the last line of your novel.{' '}
              <span>This writing app helps with the next one.</span>
            </h1>
            <div className="lp-actions">
              <AppStore />
              <Link className="lp-btn" to="/">
                Try the live demo
              </Link>
            </div>
            <p>14 days free, no card required.</p>
          </div>
          <motion.div
            className="lp-desk"
            initial={{ y: 32 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <MenuBar app="Amber" items={['File', 'Edit', 'View', 'Go', 'Window', 'Help']} />
            <HeroApp novel={novel} />
            <Dock />
          </motion.div>
        </div>

        <section className="lp-writers" id="writers" aria-labelledby="writers-h">
          <div>
            <h2 id="writers-h">Three lines that sat there, and what came next</h2>
            <p>
              The first part is where they stopped. The marked part is theirs too: Amber asked, they
              wrote.
            </p>
          </div>
          <div className="lp-writers__list">
            {WRITERS.map((w) => (
              <Writer key={w.name} {...w} />
            ))}
          </div>
        </section>

        <section className="lp-scene" id="tonight" aria-labelledby="tonight-h">
          <div className="lp-scene__copy">
            <h2 id="tonight-h">Tonight, your line stays put while you get unstuck</h2>
            <p>
              Ask from inside the paragraph. No copying the scene into a chat tab, no explaining who
              everyone is. The notes about your people sit next to the page.
            </p>
          </div>
          <AskScene line={line} />
        </section>

        <section className="lp-scene lp-scene--voice" id="tomorrow" aria-labelledby="tomorrow-h">
          <div className="lp-scene__copy">
            <h2 id="tomorrow-h">Tomorrow, you add to it out loud</h2>
            <p>
              Open Amber on your iPhone in the pickup line, press Write with Voice and keep going
              from where you stopped.
            </p>
          </div>
          <VoiceScene line={line} />
        </section>

        <section className="lp-scene" id="sunday" aria-labelledby="sunday-h">
          <div className="lp-scene__copy">
            <h2 id="sunday-h">On Sunday, it comes looking for you</h2>
            <p>
              One email a week with your last line and one question. It&rsquo;s free, and you
              don&rsquo;t need the app.
            </p>
            <SundayForm />
          </div>
          <MailScene line={line} question={question} />
        </section>

        <section className="lp-questions" id="questions" aria-labelledby="questions-h">
          <h2 id="questions-h">What novelists ask before they try it</h2>
          <div>
            {QUESTIONS.map(({ id, q, a }) => (
              <div key={q} id={id}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
            <div>
              <h3>Who makes this?</h3>
              <div className="lp-video">Video: Sam gets unstuck, 90 seconds</div>
              <p>
                A small team at Cleft AI. Sam, the founder (example), reads every email:{' '}
                <a href="mailto:sam@amber.example">sam@amber.example</a>.
              </p>
            </div>
          </div>
        </section>

        <Closing line={line} />
      </main>
      <Footer />
    </div>
  );
}

function AppStore() {
  return (
    <a className="lp-store" href={APP_STORE}>
      <img src={`${art}app-store.webp`} alt="Download on the App Store" width="156" height="52" />
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      btn.current?.focus();
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);
  return (
    <header className="lp-header">
      <Link to="/landing-page" className="lp-logo">
        Amber
      </Link>
      <button
        type="button"
        ref={btn}
        className="lp-btn lp-menu-btn"
        aria-expanded={open}
        aria-controls="lp-nav"
        onClick={() => setOpen(!open)}
      >
        Menu
      </button>
      <nav id="lp-nav" aria-label="Main" className={open ? 'is-open' : ''}>
        {NAV.map(([label, to]) => (
          <a key={to} href={to} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <Link to="/workspaces">Log in</Link>
      </nav>
    </header>
  );
}

function Writer({ stopped, next, name, about }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.9 });
  return (
    <figure ref={ref}>
      <blockquote className="lp-serif">
        {stopped} <mark className={`lp-mark ${seen ? 'is-in' : ''}`}>{next}</mark>
      </blockquote>
      <figcaption>
        <b>{name}</b>, {about}
      </figcaption>
    </figure>
  );
}

function SundayForm() {
  const [sent, setSent] = useState('');
  return (
    <form
      className="lp-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent('Thanks. This is a demo form, so nothing was sent.');
      }}
    >
      <label htmlFor="lp-mail">Where should we send it?</label>
      <div>
        <input
          id="lp-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
        <button type="submit" className="lp-btn">
          Send me Sunday&rsquo;s
        </button>
      </div>
      <p role="status">{sent}</p>
    </form>
  );
}

function Closing({ line }) {
  const [label, setLabel] = useState('Copy my line to share');
  const copy = () =>
    (
      navigator.clipboard?.writeText(`The last line I wrote: ${line} What\u2019s yours?`) ||
      Promise.reject()
    )
      .then(() => setLabel('Copied'))
      .catch(() => setLabel('Copy is blocked here'));
  return (
    <section className="lp-closing" aria-labelledby="closing-h">
      <div className="lp-win">
        <div className="lp-win__top lp-win__top--center">
          <Lights />
          <span>Your novel</span>
        </div>
        <div className="lp-closing__body">
          <h2 id="closing-h" className="lp-serif">
            {line} <span>Now the next one.</span>
          </h2>
          <div className="lp-actions">
            <AppStore />
            <button type="button" className="lp-btn" onClick={copy}>
              <span aria-live="polite">{label}</span>
            </button>
            <p>14 days free, no card required.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const col = (title, links) => (
    <div>
      <h2>{title}</h2>
      <ul>
        {links.map(([label, to]) => (
          <li key={label}>
            {to.startsWith('/') ? <Link to={to}>{label}</Link> : <a href={to}>{label}</a>}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="lp-footer">
      <div className="lp-footer__top">
        <div className="lp-footer__about">
          <p>
            <img src={`${base}app-icon.png`} alt="" width="44" height="44" />
            <b>Amber</b>
          </p>
          <p>
            A novel writing app for Mac and iPhone that helps with your next line. Made by Cleft AI.
          </p>
        </div>
        <nav aria-label="Footer">
          {col('The app', [
            ['Ask in the page', '#tonight'],
            ['Write by voice', '#tomorrow'],
            ['Sunday email', '#sunday'],
            ['Live demo', '/'],
          ])}
          {col('Good to know', [
            ['Pricing', '#pricing'],
            ['Writers', '#writers'],
            ['Questions', '#questions'],
          ])}
          {col('Contact', [
            ['sam@amber.example', 'mailto:sam@amber.example'],
            ['Privacy', '#privacy'],
          ])}
        </nav>
      </div>
      <p className="lp-footer__legal">
        &copy; 2026 Cleft AI. Apple, the Apple logo, iPhone and Mac are trademarks of Apple Inc.,
        registered in the U.S. and other countries and regions. App Store is a service mark of Apple
        Inc.
      </p>
    </footer>
  );
}
