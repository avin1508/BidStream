import { useLocation, useNavigate, useSearchParams } from 'react-router'

export function SearchBox({ className = '' }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pathname } = useLocation()
  // The admin pages use ?q= too, for their own search.
  const query = pathname === '/auctions' ? (searchParams.get('q') ?? '') : ''

  const handleSubmit = (event) => {
    event.preventDefault()
    const q = new FormData(event.currentTarget).get('q').trim()
    navigate(q ? `/auctions?${new URLSearchParams({ q })}` : '/auctions')
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={className}>
      {/* The key resets the box when the URL changes, for example on Back. */}
      <input
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        aria-label="Search auctions"
        placeholder="Search auctions"
        className="w-full rounded-lg border border-border bg-bg px-3 py-2 focus-visible:outline-2 focus-visible:outline-accent"
      />
    </form>
  )
}
