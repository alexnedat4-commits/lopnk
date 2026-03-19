import { useUIStore } from '@/store/uiStore'

const ICONS = {
  success: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  ),
  error: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  ),
  info: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
    </svg>
  ),
  warning: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
}

const COLORS = {
  success: 'bg-okx-success/10 border-okx-success/30 text-okx-success',
  error: 'bg-okx-error/10 border-okx-error/30 text-okx-error',
  info: 'bg-okx-accent/10 border-okx-accent/30 text-okx-accent',
  warning: 'bg-okx-warning/10 border-okx-warning/30 text-okx-warning',
}

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore()

  return (
    <div className="absolute top-4 left-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-sm font-medium pointer-events-auto animate-slide-down backdrop-blur-md ${COLORS[toast.type]}`}
          onClick={() => removeToast(toast.id)}
        >
          {ICONS[toast.type]}
          <span className="flex-1 text-white">{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
