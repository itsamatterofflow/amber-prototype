// Figma "button" 115:30619. Props: variant (default|selected|primary|danger), size (sm|lg), icon, loading, ...button props.
import Icon from './Icon.jsx';

export default function Button({
  variant = 'default',
  size = 'sm',
  icon,
  loading,
  children,
  className = '',
  ...rest
}) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} btn--${size} ${className}`}
      aria-busy={loading || undefined}
      disabled={rest.disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="btn__spin" aria-hidden="true" />
      ) : (
        icon && <Icon name={icon} size={12} />
      )}
      {children}
    </button>
  );
}
