import {useEffect, useRef} from 'react';

// Hộp xác nhận tự làm để cả nút bấm cũng là tiếng Việt (window.confirm hiện "OK/Cancel" theo trình duyệt).
export default function ConfirmDialog({open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <p>{message}</p>
      <div className="dialog__actions">
        <button type="button" className="button button--ghost" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" className="button button--primary" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
