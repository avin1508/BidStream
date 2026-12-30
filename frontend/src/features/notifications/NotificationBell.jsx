import { Link } from 'react-router'

export function NotificationBell({ unreadCount }) {
  const label = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'

  return (
    <Link to="/notifications" aria-label={label} className="relative text-muted hover:text-text">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10 21a2 2 0 0 0 4 0" />
      </svg>
      {unreadCount > 0 && (
        <span className="absolute -top-1.5 -right-2 min-w-5 rounded-full bg-danger px-1 text-center text-xs font-bold text-bg">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  )
}
