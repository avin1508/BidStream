import { Link } from 'react-router'

export function Header() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-accent">
          BidStream
        </Link>
        <Link to="/auctions" className="text-muted hover:text-text">
          Browse
        </Link>
      </div>
    </header>
  )
}
