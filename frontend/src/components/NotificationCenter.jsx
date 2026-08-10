import { useNotification } from '../contexts/NotificationContext'

export default function NotificationCenter() {
  const { notifications } = useNotification()

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex flex-col gap-3">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`pointer-events-auto max-w-sm rounded-3xl border px-4 py-3 shadow-lg ${
            notification.type === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : notification.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-slate-300 bg-white text-slate-900'
          }`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  )
}
