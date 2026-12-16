// macOS alert, Figma "Alert" instances (168:29940). Native <dialog>, focus starts on Cancel.
// Props: open, title, body, confirmLabel, destructive, onConfirm, onCancel.
import { useEffect, useRef } from 'react';

export default function Alert({
  open,
  title,
  body,
  confirmLabel = 'OK',
  destructive,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);
  const cancel = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      cancel.current?.focus();
    } else if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="alert"
      role="alertdialog"
      aria-labelledby="alert-title"
      aria-describedby="alert-body"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <h2 id="alert-title">{title}</h2>
      <p id="alert-body">{body}</p>
      <div className="alert__actions">
        <button
          type="button"
          className={
            destructive ? 'alert__btn alert__btn--danger' : 'alert__btn alert__btn--default'
          }
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
        <button type="button" ref={cancel} className="alert__btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
