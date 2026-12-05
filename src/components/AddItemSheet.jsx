import { useEffect, useRef, useState } from 'react'
import { addItem, dbErrorMessage } from '../items.js'
import { CheckIcon, CloseIcon } from './Icons.jsx'
import ItemFields from './ItemFields.jsx'
import Sheet from './Sheet.jsx'

// Khung "Thêm món đồ". Hình xem trước đổi theo loại và màu bạn chọn.
// Thêm xong khung vẫn mở để nhập tiếp món khác (giữ nguyên loại vừa chọn).
function AddItemSheet({ uid, open, onClose }) {
  const [draft, setDraft] = useState({ name: '', category: 'top', color: '', photo: '', photoBusy: false })
  const [error, setError] = useState('')
  const [added, setAdded] = useState('') // tên món vừa thêm
  const nameRef = useRef(null)

  // Máy tính: mở khung là gõ được tên ngay. Điện thoại: không tự bật bàn phím.
  useEffect(() => {
    if (open && window.matchMedia('(pointer: fine)').matches) nameRef.current?.focus()
  }, [open])

  function handleClose() {
    setAdded('')
    setError('')
    onClose()
  }

  function handleSubmit(event) {
    event.preventDefault() // không cho trình duyệt tải lại trang
    const cleanName = draft.name.trim().normalize('NFC')
    if (!cleanName || draft.photoBusy) return

    setError('')
    // Không cần chờ: món đồ hiện ngay trong danh sách, Firebase lưu ngầm phía sau
    addItem(uid, {
      name: cleanName,
      category: draft.category,
      color: draft.color.trim().normalize('NFC'),
      photo: draft.photo,
    }).catch((err) => {
      console.error(err)
      setAdded('')
      setError(dbErrorMessage(err))
    })

    setAdded(cleanName)
    setDraft({ ...draft, name: '', color: '', photo: '' }) // giữ nguyên loại vừa chọn
    if (window.matchMedia('(pointer: fine)').matches) nameRef.current?.focus()
  }

  return (
    <Sheet open={open} onClose={handleClose} labelledBy="add-title" className="add-sheet">
      <form className="sheet-inner" onSubmit={handleSubmit} noValidate>
        <div className="sheet-head">
          <h2 id="add-title">Thêm món đồ</h2>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={handleClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="sheet-body">
          <ItemFields idPrefix="item" nameRef={nameRef} value={draft} onChange={setDraft} />
        </div>

        <div className="sheet-foot">
          <div className="sheet-message" role="status">
            {added && !error && (
              <p className="added">
                <CheckIcon size={18} />
                <span>
                  Đã thêm “{added}”. Nhập tiếp món khác hoặc bấm Xong.
                </span>
              </p>
            )}
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="sheet-actions">
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Xong
            </button>
            <button type="submit" className="btn btn-primary" disabled={!draft.name.trim() || draft.photoBusy}>
              Thêm vào tủ
            </button>
          </div>
        </div>
      </form>
    </Sheet>
  )
}

export default AddItemSheet
