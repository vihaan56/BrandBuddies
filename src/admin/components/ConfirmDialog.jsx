import { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  requireReauth = false,
  busy = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pwId = useId();
  const [reauthPassword, setReauthPassword] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setReauthPassword('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel?.();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !busy) onCancel?.();
      }}
      className="m-auto w-[min(92vw,460px)] border border-[#080808] bg-[#FFFFFF] p-0 text-[#080808] shadow-2xl"
    >
      <div className="border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {destructive && <AlertTriangle aria-hidden="true" className="h-4 w-4 text-[#B91C1C]" />}
          <h1 id={titleId} className="font-editorial text-xl tracking-tight text-[#080808]">
            {title}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => !busy && onCancel?.()}
          aria-label="Close confirmation dialog"
          className="inline-flex h-9 w-9 items-center justify-center border border-[#E5E5E5] text-[#595959] hover:border-[#080808] hover:text-[#080808]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm?.(requireReauth ? reauthPassword : undefined);
        }}
        className="px-6 py-5 space-y-4"
      >
        <p className="text-sm leading-relaxed text-[#595959]">{message}</p>

        {requireReauth && (
          <div>
            <label htmlFor={pwId} className="block text-xs font-medium uppercase tracking-[0.14em] text-[#080808]">
              Confirm your current password <span aria-hidden="true">*</span>
            </label>
            <input
              id={pwId}
              type="password"
              required
              autoComplete="current-password"
              value={reauthPassword}
              onChange={(e) => setReauthPassword(e.target.value)}
              className="bb-field-control mt-2 w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm text-[#080808]"
              placeholder="Enter your password to authorize"
            />
          </div>
        )}

        {error && (
          <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            autoFocus={destructive}
            disabled={busy}
            onClick={() => onCancel?.()}
            className="min-h-[42px] border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#080808] hover:border-[#080808] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`min-h-[42px] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] disabled:opacity-50 ${
              destructive
                ? 'border border-[#B91C1C] bg-[#B91C1C] hover:bg-[#991B1B]'
                : 'border border-[#080808] bg-[#080808] hover:bg-[#262626]'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
