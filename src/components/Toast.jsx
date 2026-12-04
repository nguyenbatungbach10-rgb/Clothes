import { AlertIcon, CheckIcon } from './Icons.jsx'

// Vùng thông báo luôn có sẵn để trình đọc màn hình đọc được nội dung mới
function Toast({ toast }) {
  return (
    <div className="toast-region" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role={toast.tone === 'error' ? 'alert' : undefined}>
          {toast.tone === 'error' ? <AlertIcon size={18} /> : <CheckIcon size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}

export default Toast
