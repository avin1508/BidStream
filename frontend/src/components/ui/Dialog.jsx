import { useEffect, useId, useRef } from 'react'

// The browser's own <dialog>: it traps focus, closes on Escape and gives focus back when it closes.
export function Dialog({ open, onClose, title, children }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-md rounded-xl border border-border bg-surface p-6 text-text backdrop:bg-black/60"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-bold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          className="text-muted hover:text-text"
          onClick={onClose}
        >
          ✕
        </button>
      </div>
      {/* Removed while closed, so a form inside starts fresh every time. */}
      {open && <div className="mt-4">{children}</div>}
    </dialog>
  )
}
