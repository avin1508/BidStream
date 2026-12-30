import { useId } from 'react'

// The label, hint and error around one control. `children` is a function that gets the
// props the control needs, so Input, Select and Textarea look and behave the same.
export function Field({ label, error, hint, className = '', children }) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': message ? messageId : undefined,
        className: `mt-1 w-full rounded-lg border bg-bg px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 ${error ? 'border-danger' : 'border-border'}`,
      })}
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
