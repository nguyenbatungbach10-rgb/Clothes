import { useSyncExternalStore } from 'react'
import { dayKey } from './wear.js'

// Ngày hôm nay ("2026-12-05"), tự đổi khi sang ngày mới.
// Điện thoại hay để web chạy ngầm qua đêm: mở lại sáng hôm sau thì "hôm nay" phải là ngày mới,
// nếu không bấm "Mặc bộ này hôm nay" sẽ ghi nhầm sang hôm qua.
function subscribe(callback) {
  let timer
  // Hẹn giờ ngay sau nửa đêm
  const schedule = () => {
    const now = new Date()
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1)
    timer = setTimeout(() => {
      callback()
      schedule()
    }, midnight - now)
  }
  schedule()
  // Hẹn giờ có thể bị trễ khi web chạy ngầm, nên mỗi lần mở lại web cũng kiểm tra lại
  document.addEventListener('visibilitychange', callback)
  window.addEventListener('focus', callback)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', callback)
    window.removeEventListener('focus', callback)
  }
}

export function useToday() {
  return useSyncExternalStore(subscribe, dayKey)
}
