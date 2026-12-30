import { Button } from './Button.jsx'

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-danger p-4">
      <p>{message}</p>
      <Button variant="secondary" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
