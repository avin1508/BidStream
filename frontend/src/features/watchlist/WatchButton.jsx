import { Button } from '../../components/ui/Button.jsx'

export function WatchButton({ isWatching, onToggle }) {
  return (
    <Button variant="secondary" className="w-full" onClick={onToggle}>
      {isWatching ? '♥ Watching' : '♡ Watch'}
    </Button>
  )
}
