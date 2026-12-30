import { formatPaise } from '../../utils/money.js'

export function Price({ paise, className = '' }) {
  return <span className={`tabular-nums ${className}`}>{formatPaise(paise)}</span>
}
