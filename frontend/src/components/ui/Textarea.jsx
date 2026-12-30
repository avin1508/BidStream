import { Field } from './Field.jsx'

export function Textarea({ label, error, hint, className, rows = 4, ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(controlProps) => <textarea {...props} {...controlProps} rows={rows} />}
    </Field>
  )
}
