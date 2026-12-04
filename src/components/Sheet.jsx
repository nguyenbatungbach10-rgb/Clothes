import { useEffect, useRef } from 'react'

// Khung nổi (dùng thẻ <dialog> có sẵn của trình duyệt): điện thoại trượt lên từ dưới,
// máy tính hiện giữa màn hình. Nhấn Esc hoặc bấm ra vùng tối bên ngoài để đóng.
function Sheet({ open, onClose, labelledBy, className = '', children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => {
        // Bấm trúng chính thẻ dialog nghĩa là bấm vào vùng tối bên ngoài
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {children}
    </dialog>
  )
}

export default Sheet
