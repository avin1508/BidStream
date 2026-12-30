import { Link } from 'react-router'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { useNow } from '../../hooks/useNow.js'
import { formatTimeAgo } from '../../utils/time.js'
import { describeNotification } from './describeNotification.js'

// `onRead(id)` runs when someone opens an unread notification.
// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function NotificationList({ notifications = [], onRead, ...listProps }) {
  const now = useNow()

  return (
    <PagedList
      {...listProps}
      isEmpty={notifications.length === 0}
      skeleton={<Skeleton className="h-48" />}
      empty={
        <EmptyState title="No notifications yet">
          <p>We tell you here when someone outbids you or you win.</p>
        </EmptyState>
      }
    >
      <ul className="space-y-2">
        {notifications.map((notification) => {
          const { id, readAt, createdAt } = notification
          const { text, to } = describeNotification(notification)
          const isUnread = readAt === null
          return (
            <li key={id}>
              <Link
                to={to}
                onClick={isUnread ? () => onRead(id) : undefined}
                className={`flex items-start gap-3 rounded-xl border p-4 hover:border-accent ${isUnread ? 'border-border bg-surface' : 'border-transparent text-muted'}`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-2 size-2 shrink-0 rounded-full ${isUnread ? 'bg-accent' : ''}`}
                />
                <span className="flex-1">
                  {isUnread && <span className="sr-only">Unread: </span>}
                  {text}
                </span>
                <span className="text-sm whitespace-nowrap text-muted">
                  {formatTimeAgo(now - new Date(createdAt).getTime())}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </PagedList>
  )
}
