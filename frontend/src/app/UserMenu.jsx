import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

const LINKS = [
  { to: '/me/bids', label: 'My bids' },
  { to: '/me/watchlist', label: 'Watchlist' },
  { to: '/wallet', label: 'Wallet' },
  { to: '/sell', label: 'My auctions' },
  { to: '/sell/new', label: 'Sell an item' },
]
const ADMIN_LINK = { to: '/admin', label: 'Admin' }

const ITEM_CLASSES = 'block w-full px-4 py-2 text-left hover:bg-bg'

export function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event) => {
      if (!menuRef.current.contains(event.target)) setOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const links = user.role === 'admin' ? [...LINKS, ADMIN_LINK] : LINKS

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-accent font-bold text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="size-full object-cover" />
        ) : (
          user.name[0].toUpperCase()
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-border bg-surface py-2 shadow-lg">
          <div className="border-b border-border px-4 pb-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={ITEM_CLASSES}>
              {label}
            </Link>
          ))}
          <button type="button" onClick={onLogout} className={`${ITEM_CLASSES} text-danger`}>
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
