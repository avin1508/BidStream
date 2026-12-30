import { useOutletContext } from 'react-router'
import { Button } from '../../components/ui/Button.jsx'
import { NotificationList } from './NotificationList.jsx'

export function NotificationsPage() {
  // UI phase only: the API step replaces this with the store, which the bell also reads.
  const { notifications, setNotifications } = useOutletContext()
  const hasUnread = notifications.some(({ readAt }) => readAt === null)

  const markRead = (shouldMark) => {
    const readAt = new Date().toISOString()
    setNotifications(
      notifications.map((notification) =>
        notification.readAt === null && shouldMark(notification)
          ? { ...notification, readAt }
          : notification,
      ),
    )
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <Button variant="secondary" disabled={!hasUnread} onClick={() => markRead(() => true)}>
          Mark all as read
        </Button>
      </div>
      <div className="mt-6">
        <NotificationList
          status="succeeded"
          notifications={notifications}
          onRead={(id) => markRead((notification) => notification.id === id)}
        />
      </div>
    </>
  )
}
