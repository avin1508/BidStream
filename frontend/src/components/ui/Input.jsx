import { Field } from './Field.jsx'

export function Input({ label, error, hint, className, ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(controlProps) => <input {...props} {...controlProps} />}
    </Field>
  )
}
