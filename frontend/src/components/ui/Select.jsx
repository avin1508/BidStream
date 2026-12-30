import { Field } from './Field.jsx'

// `options` is a list of { value, label }.
export function Select({ label, error, hint, options, className, ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(controlProps) => (
        <select {...props} {...controlProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
