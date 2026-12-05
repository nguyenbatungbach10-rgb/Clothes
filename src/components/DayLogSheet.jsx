import { useState } from 'react'
import { dbErrorMessage, logDay } from '../items.js'
import { formatDay } from '../outfit.js'
import { dayKey, formatDayKey, parseDayKey, wornOn } from '../wear.js'
import { CloseIcon } from './Icons.jsx'
import ItemPicker from './ItemPicker.jsx'
import Sheet from './Sheet.jsx'

// Khung sửa nhật ký một ngày: chọn những món đã mặc ngày đó (quên ghi thì ghi bù, ghi nhầm thì bỏ)
function DayLogSheet({ uid, items, day, open, onClose, onToast }) {
  const list = items ?? []
  const [picked, setPicked] = useState(() => (day ? list.filter((item) => wornOn(item, day)).map((item) => item.id) : []))

  // Món bị xóa (kể cả từ máy khác) thì tự bỏ ra
  const ids = picked.filter((id) => list.some((item) => item.id === id))
  const before = day ? list.filter((item) => wornOn(item, day)).map((item) => item.id) : []
  const changed = ids.length !== before.length || ids.some((id) => !before.includes(id))

  function toggle(item) {
    setPicked(ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])
  }

  function save() {
    onToast(`Đã lưu nhật ký ${day === dayKey() ? 'hôm nay' : `ngày ${formatDayKey(day)}`}`)
    onClose()
    logDay(uid, list, day, ids).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  return (
    <Sheet open={open} onClose={onClose} labelledBy="daylog-title" className="builder-sheet">
      {day && (
        <div className="sheet-inner">
          <div className="sheet-head">
            <div>
              <p className="kicker">Nhật ký</p>
              <h2 id="daylog-title">{day === dayKey() ? 'Hôm nay' : formatDay(parseDayKey(day))}</h2>
            </div>
            <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>

          <div className="sheet-body builder-body daylog-body">
            <p className="builder-summary" aria-live="polite">
              {ids.length > 0
                ? `Đã chọn ${ids.length} món. Bấm vào món để chọn hoặc bỏ.`
                : 'Chọn những món bạn đã mặc ngày này.'}
            </p>
            <ItemPicker items={list} selectedIds={ids} onToggle={toggle} />
          </div>

          <div className="sheet-foot">
            <div className="sheet-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Hủy
              </button>
              <button type="button" className="btn btn-primary" disabled={!changed} onClick={save}>
                Lưu nhật ký
              </button>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}

export default DayLogSheet
