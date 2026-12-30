import { Link } from 'react-router'
import { Price } from '../components/ui/Price.jsx'
import { NotificationBell } from '../features/notifications/index.js'
import { SearchBox } from './SearchBox.jsx'
import { UserMenu } from './UserMenu.jsx'

const LINK_CLASSES = 'text-muted hover:text-text'

// `user` is null for a guest.
export function Header({ user, availablePaise, unreadCount, onLogout }) {
  return (
    <header className="z-20 border-b border-border bg-surface md:sticky md:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-accent">
          BidStream
        </Link>
        {/* On phones the search box moves to its own row. */}
        <SearchBox className="order-last w-full md:order-none md:w-auto md:flex-1" />
        <nav aria-label="Main" className="ml-auto flex items-center gap-5">
          <Link to="/auctions" className={LINK_CLASSES}>
            Browse
          </Link>
          {user ? (
            <>
              <Link to="/sell/new" className={`hidden sm:block ${LINK_CLASSES}`}>
                Sell
              </Link>
              <Link
                to="/wallet"
                aria-label="Wallet balance"
                aria-describedby="header-balance"
                className={`hidden sm:block ${LINK_CLASSES}`}
              >
                <span id="header-balance">
                  <Price paise={availablePaise} />
                </span>
              </Link>
              <NotificationBell unreadCount={unreadCount} />
              <UserMenu user={user} onLogout={onLogout} />
            </>
          ) : (
            <>
              <Link to="/login" className={LINK_CLASSES}>
                Log in
              </Link>
              <Link to="/signup" className="font-semibold text-accent hover:underline">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
