// Figma "options" 776:66652, "section options menu" 167:52849, "notes options menu" 1:2398.
// Props: items [{label, icon, danger, onSelect, kbd}], onClose, label, style. Arrow keys, Esc, focus return.
import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

export default function Menu({ items, onClose, label, style, className = '' }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.querySelector('[role=menuitem]')?.focus();
    const down = (e) => {
      if (!ref.current?.contains(e.target)) close.current();
    };
    const t = setTimeout(() => document.addEventListener('pointerdown', down), 0);
    return () => {
      clearTimeout(t);
      document.removeEventListener('pointerdown', down);
      if (prev && document.contains(prev)) prev.focus?.();
    };
  }, []);
  // A fixed menu would drift away from its button, so it closes when anything scrolls.
  const fixed = className.includes('menu--fixed');
  useEffect(() => {
    if (!fixed) return;
    const off = () => close.current();
    window.addEventListener('scroll', off, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', off, { capture: true });
  }, [fixed]);
  const key = (e) => {
    const all = [...ref.current.querySelectorAll('[role=menuitem]')];
    const i = all.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') (all[i + 1] || all[0]).focus();
    else if (e.key === 'ArrowUp') (all[i - 1] || all[all.length - 1]).focus();
    else if (e.key === 'Escape' || e.key === 'Tab') onClose();
    else return;
    e.preventDefault();
  };
  return (
    <div
      ref={ref}
      className={`menu ${className}`}
      role="menu"
      aria-label={label}
      style={style}
      onKeyDown={key}
      tabIndex={-1}
    >
      {items.map((it) => (
        <button
          key={it.label}
          role="menuitem"
          type="button"
          className={it.danger ? 'menu__item menu__item--danger' : 'menu__item'}
          onClick={() => {
            onClose();
            it.onSelect();
          }}
        >
          <span>
            {it.icon && <Icon name={it.icon} size={14} />}
            {it.label}
          </span>
          {it.kbd && <kbd>{it.kbd}</kbd>}
        </button>
      ))}
    </div>
  );
}
