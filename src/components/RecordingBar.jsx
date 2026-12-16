// Figma "recording bar" 1:2530. Props: onStop, onCancel, live (string shown to screen readers).
import Icon from './Icon.jsx';

const bars = Array.from(
  { length: 56 },
  (_, i) => 20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 80),
);

export default function RecordingBar({ onStop, onCancel, live }) {
  return (
    <div className="rec" role="group" aria-label="Write with Voice">
      <button type="button" className="icon-btn" onClick={onStop} aria-label="Stop and insert">
        <Icon name="stop" size={16} />
      </button>
      <div className="rec__wave" aria-hidden="true">
        {bars.map((h, i) => (
          <i key={i} style={{ height: `${h}%`, animationDelay: `${(i % 9) * 0.08}s` }} />
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        {live}
      </span>
      <button type="button" className="icon-btn" onClick={onCancel} aria-label="Cancel recording">
        <Icon name="clear" size={14} />
      </button>
    </div>
  );
}
