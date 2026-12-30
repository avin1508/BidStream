import { buttonClasses } from './buttonClasses.js'

export function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  loadingText = 'Loading…',
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      className={buttonClasses(variant, className)}
    >
      {loading ? loadingText : children}
    </button>
  )
}
