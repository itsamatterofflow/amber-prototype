// Figma "tab item" 398:120440. Props: icon, label, pressed, hideLabel, onClick.
import Icon from './Icon.jsx';

export default function TabItem({ icon, label, pressed, hideLabel, ...rest }) {
  return (
    <button
      type="button"
      className="tab-item"
      aria-pressed={pressed === undefined ? undefined : pressed}
      aria-label={hideLabel ? label : undefined}
      title={hideLabel ? label : undefined}
      {...rest}
    >
      <Icon name={icon} size={18} />
      {!hideLabel && <span>{label}</span>}
    </button>
  );
}
