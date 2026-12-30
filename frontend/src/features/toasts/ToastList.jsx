import { useSelector } from 'react-redux'
import { Toast } from './Toast.jsx'

export function ToastList() {
  const toasts = useSelector((state) => state.toasts)

  return (
    <div role="status" className="fixed right-4 bottom-4 z-50 flex w-72 flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} id={toast.id} message={toast.message} />
      ))}
    </div>
  )
}
