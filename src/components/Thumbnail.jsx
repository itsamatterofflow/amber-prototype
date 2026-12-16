// Figma "thumbnail" 1:2209: static, selected, rename, hover, new section.
// Props: section, selected, renaming, onOpen, onMenu, onRename, onRenameDone.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

export default function Thumbnail({ section, selected, renaming, onOpen, onMenu, onRenameDone }) {
  const lines = Math.min(24, Math.max(3, Math.round(section.paras.join(' ').length / 40)));
  return (
    <li className={`thumb ${selected ? 'thumb--selected' : ''}`}>
      <button
        type="button"
        className="thumb__page"
        onClick={onOpen}
        aria-current={selected ? 'page' : undefined}
        aria-label={`Open ${section.title}`}
        onKeyDown={(e) => {
          if (e.key === 'F2') onMenu('rename');
        }}
      >
        {Array.from({ length: lines }, (_, i) => (
          <i key={i} style={{ width: `${[100, 92, 96, 88, 100, 70][i % 6]}%` }} />
        ))}
      </button>
      {renaming ? (
        <RenameField section={section} onDone={onRenameDone} />
      ) : (
        <div className="thumb__label">
          <span>{section.title}</span>
          <button
            type="button"
            className="thumb__more"
            aria-label={`Options for ${section.title}`}
            aria-haspopup="menu"
            onClick={(e) => onMenu('open', e.currentTarget)}
          >
            <Icon name="more" size={14} />
          </button>
        </div>
      )}
    </li>
  );
}

export function NewSection({ onClick }) {
  return (
    <li className="thumb">
      <button type="button" className="thumb__page thumb__page--new" onClick={onClick}>
        <Icon name="plus" size={14} />
        New Section
      </button>
    </li>
  );
}

function RenameField({ section, onDone }) {
  const [name, setName] = useState(section.title);
  const input = useRef(null);
  useEffect(() => input.current?.select(), []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onDone(name.trim() || section.title);
      }}
    >
      <label className="sr-only" htmlFor={`rn-${section.id}`}>
        Section name
      </label>
      <input
        ref={input}
        id={`rn-${section.id}`}
        className="thumb__input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => onDone(name.trim() || section.title)}
        onKeyDown={(e) => e.key === 'Escape' && onDone(section.title)}
      />
    </form>
  );
}
