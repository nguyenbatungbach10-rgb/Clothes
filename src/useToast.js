import { useCallback, useEffect, useRef, useState } from 'react'

// Thông báo ngắn hiện ở cuối màn hình rồi tự ẩn (ví dụ: "Đã xóa …")
export function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const show = useCallback((message, tone = 'info') => {
    clearTimeout(timer.current)
    setToast({ message, tone, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), tone === 'error' ? 7000 : 3000)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return [toast, show]
}
