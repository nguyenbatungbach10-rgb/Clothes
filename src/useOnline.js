import { useSyncExternalStore } from 'react'

// Điện thoại đang có mạng hay không (tự cập nhật khi mất mạng / có mạng lại)
function subscribe(callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}
