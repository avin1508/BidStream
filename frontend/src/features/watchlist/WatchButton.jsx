import { Button } from '../../components/ui/Button.jsx'

// Pass `title` when a page has more than one, so screen readers can tell them apart.
export function WatchButton({ isWatching, onToggle, title }) {
  return (
    <Button variant="secondary" className="w-full" onClick={onToggle}>
      {isWatching ? '♥ Watching' : '♡ Watch'}
      {title && <span className="sr-only">: {title}</span>}
    </Button>
  )
}
