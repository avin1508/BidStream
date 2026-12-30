const VARIANT_CLASSES = {
  primary: 'bg-accent text-bg hover:bg-accent/90',
  secondary: 'border border-border text-text hover:bg-surface',
  danger: 'bg-danger text-bg hover:bg-danger/90',
}

export function buttonClasses(variant, className) {
  return `rounded-lg px-4 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`
}
