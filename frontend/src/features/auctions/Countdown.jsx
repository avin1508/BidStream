import { useNow } from '../../hooks/useNow.js'
import { formatCountdown } from '../../utils/time.js'

const URGENT_MS = 60 * 1000
const CRITICAL_MS = 30 * 1000

// `overText` shows at zero, until the server says what happened to the auction.
export function Countdown({ label, until, overText }) {
  const now = useNow()
  const msLeft = new Date(until).getTime() - now

  let colour = ''
  if (msLeft < URGENT_MS) colour = 'text-danger'
  if (msLeft > 0 && msLeft < CRITICAL_MS) colour = 'text-danger motion-safe:animate-pulse'

  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p role="timer" className={`text-2xl font-bold tabular-nums ${colour}`}>
        {msLeft > 0 ? formatCountdown(msLeft) : overText}
      </p>
    </div>
  )
}
