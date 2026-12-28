// Figma "ask amber" 193:42745 + "result item" 193:49853 + "generation" 1:2345.
// One bar for questions (search icon) and commands on text (sparkle icon).
// Props: mode ('question'|'command'), attached (label of selected text or paragraph), paras, target,
//        onApply(result) for commands, onInsert(text), onClose.
// Optional: hint (footer text), onAsk(question) and onCommand(text, paras, target) to answer from
//        somewhere other than the demo AI. The landing page hero uses these.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Icon from './Icon.jsx';
import Button from './Button.jsx';
import { ask, command } from '../utils/ai.js';

export default function AskBar({
  mode = 'question',
  attached,
  paras,
  target,
  onApply,
  onInsert,
  onClose,
  hint,
  onAsk = ask,
  onCommand = command,
}) {
  const [value, setValue] = useState('');
  const [state, setState] = useState('idle'); // idle | loading | answer | error
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState('');
  const input = useRef(null);
  useEffect(() => input.current?.focus(), [mode]);

  const send = async (e) => {
    e?.preventDefault();
    if (!value.trim() || state === 'loading') return;
    setState('loading');
    try {
      const r = mode === 'question' ? await onAsk(value) : await onCommand(value, paras, target);
      if (r.kind === 'replace') onApply(r);
      setResult(r);
      setState('answer');
    } catch {
      setState('error');
    }
  };
  const copy = (t) => {
    (navigator.clipboard?.writeText(t) || Promise.reject())
      .then(() => setCopied(t))
      .catch(() => setCopied('blocked'));
  };

  const ph = mode === 'command' ? 'Tell Amber what to change' : 'Ask Amber a question';
  return (
    <motion.div
      className="ask"
      role="dialog"
      aria-label={mode === 'command' ? 'Edit and Author' : 'Ask a Question'}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <form className="ask__row" onSubmit={send}>
        <Icon name={mode === 'command' ? 'sparkle' : 'search'} size={14} />
        <label className="sr-only" htmlFor="ask-input">
          {ph}
        </label>
        <input
          id="ask-input"
          ref={input}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (state === 'error') setState('idle');
          }}
          placeholder={`${ph}${mode === 'question' ? ' \u2318K' : ''}`}
          autoComplete="off"
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          <Icon name="clear" size={14} />
        </button>
      </form>
      {attached && state !== 'answer' && (
        <p className="ask__attached">
          <Icon name="para" size={12} /> Working on: <q>{attached}</q>
        </p>
      )}
      <div aria-live="polite">
        {state === 'loading' && (
          <div className="ask__loading" role="status" aria-label="Amber is thinking">
            <i />
            <i />
            <i />
          </div>
        )}
        {state === 'error' && (
          <p className="ask__error" role="alert">
            Amber couldn&rsquo;t reach the AI. Check your connection and try again.
          </p>
        )}
        {state === 'answer' && result && (
          <div className="ask__answer">
            {mode === 'question' && (
              <>
                <p className="ask__lead">{result.lead}</p>
                {result.items.map((it) => (
                  <div className="ask__item" key={it}>
                    <span>{it}</span>
                    <Button icon="copy" onClick={() => copy(it)}>
                      {copied === it ? 'Copied' : 'Copy Text'}
                    </Button>
                  </div>
                ))}
                {copied === 'blocked' && (
                  <p className="ask__note">Copy is blocked here. Select the text to copy it.</p>
                )}
              </>
            )}
            {result.kind === 'replace' && (
              <p className="ask__lead">
                {result.count
                  ? `Replaced ${result.count} ${result.count === 1 ? 'instance' : 'instances'} of \u201c${result.from}\u201d with \u201c${result.to}\u201d in this section.`
                  : `I couldn\u2019t find \u201c${result.from}\u201d in this section.`}
              </p>
            )}
            {(result.kind === 'generate' || result.kind === 'rewrite') && (
              <>
                <p className="ask__lead">
                  {result.kind === 'generate'
                    ? 'Sure, let\u2019s see what should happen next in the story...'
                    : 'Here\u2019s a tighter version:'}
                </p>
                <p className="ask__gen">{result.text}</p>
              </>
            )}
          </div>
        )}
      </div>
      {state === 'answer' && result && (
        <div className="ask__foot">
          <span>
            <Button
              icon="back"
              onClick={() => {
                setState('idle');
                setResult(null);
                input.current?.focus();
              }}
            >
              Back
            </Button>
          </span>
          {result.kind === 'replace' && result.count > 0 && (
            <Button
              onClick={() => {
                onApply({ kind: 'undo' });
                onClose();
              }}
            >
              Undo
            </Button>
          )}
          {result.kind === 'generate' && (
            <Button
              variant="primary"
              onClick={() => {
                onInsert(result.text);
                onClose();
              }}
            >
              Insert
            </Button>
          )}
          {result.kind === 'rewrite' && (
            <Button
              variant="primary"
              onClick={() => {
                onApply(result);
                onClose();
              }}
            >
              Replace paragraph
            </Button>
          )}
          {(mode === 'question' || result.kind === 'replace') && (
            <Button onClick={onClose}>Done</Button>
          )}
        </div>
      )}
      {state !== 'answer' && (
        <div className="ask__foot ask__foot--hint">
          <span>
            {hint ||
              (mode === 'command'
                ? 'Try \u201cReplace instances of Kat to Kate\u201d'
                : 'Try asking about restaurants or character names')}
          </span>
          <Button
            icon="return"
            onClick={send}
            disabled={!value.trim()}
            loading={state === 'loading'}
          >
            Send
          </Button>
        </div>
      )}
    </motion.div>
  );
}
