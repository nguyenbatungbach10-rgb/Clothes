import { useMemo, useState } from 'react'
import { parseColor } from '../colors.js'
import { dbErrorMessage, setWorn } from '../items.js'
import { MAX_LOOK_ITEMS, lookKey, saveLook, sortForLook } from '../looks.js'
import { dayKey } from '../wear.js'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, CloseIcon, HangerIcon, HeartIcon } from './Icons.jsx'
import ItemPicker from './ItemPicker.jsx'
import Sheet from './Sheet.jsx'

// Khung "Tự phối đồ": chọn mỗi loại một món, xem cả bộ bày ra phía trên,
// rồi lưu vào lookbook hoặc ghi là mặc hôm nay.
// initialIds: các món chọn sẵn (ví dụ bấm "Phối đồ với món này" trong khung chi tiết).
// reference: ảnh mẫu để phối theo (từ bảng cảm hứng), hiện ngay cạnh bộ đồ để so.
//   Khi có ảnh mẫu, nút chính là "Lưu bộ theo ảnh": onSaveReference(các mã món).
function OutfitBuilder({ uid, items, looks, open, initialIds = [], reference, onSaveReference, onClose, onToast }) {
  const [picked, setPicked] = useState(initialIds)
  const [notice, setNotice] = useState('')

  const byId = useMemo(() => new Map((items ?? []).map((item) => [item.id, item])), [items])
  // Món bị xóa (kể cả từ máy khác) thì tự bỏ ra
  const chosen = sortForLook(picked.map((id) => byId.get(id)).filter(Boolean))
  const ids = chosen.map((item) => item.id)
  const pieces = chosen.map((item) => ({ role: item.category, item, color: parseColor(item.color) }))
  const savedLook = ids.length
    ? looks?.find((look) => Array.isArray(look.itemIds) && lookKey(look.itemIds) === lookKey(ids))
    : null

  function toggle(item) {
    setNotice('')
    if (ids.includes(item.id)) {
      setPicked(ids.filter((id) => id !== item.id))
      return
    }
    // Mỗi loại một món: chọn món khác cùng loại thì thay cho món cũ
    const rest = chosen.filter((other) => other.category !== item.category).map((other) => other.id)
    if (rest.length >= MAX_LOOK_ITEMS) {
      setNotice(`Mỗi bộ tối đa ${MAX_LOOK_ITEMS} món. Bỏ bớt một món rồi chọn tiếp nhé.`)
      return
    }
    setPicked([...rest, item.id])
  }

  function save() {
    onToast('Đã lưu bộ này vào lookbook')
    onClose()
    saveLook(uid, ids).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  function saveReference() {
    onToast('Đã lưu bộ phối theo ảnh mẫu')
    onClose()
    onSaveReference(ids)
  }

  function wearToday() {
    onToast('Đã ghi lại: hôm nay mặc bộ này')
    onClose()
    setWorn(uid, chosen, dayKey(), true).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  return (
    <Sheet open={open} onClose={onClose} labelledBy="builder-title" className="builder-sheet">
      <div className="sheet-inner">
        <div className="sheet-head">
          <h2 id="builder-title">{reference ? 'Phối theo ảnh mẫu' : 'Tự phối đồ'}</h2>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="sheet-body builder-body">
          {/* Bộ đồ đang phối, luôn nằm trên cùng khi cuộn xuống chọn món */}
          <div className={reference ? 'builder-stage linen has-ref' : 'builder-stage linen'}>
            {reference && (
              <figure className="builder-ref">
                <img src={reference} alt="Ảnh mẫu" />
                <figcaption>Ảnh mẫu</figcaption>
              </figure>
            )}
            {pieces.length > 0 ? (
              <FlatLay className="builder-svg" pieces={pieces} />
            ) : (
              <p className="builder-hint">
                {reference ? 'Chọn món giống ảnh mẫu ở bên dưới.' : 'Chọn món bên dưới, bộ đồ sẽ hiện ra ở đây.'}
              </p>
            )}
          </div>
          <p className="builder-summary" aria-live="polite">
            {chosen.length > 0 ? `${chosen.length} món: ${chosen.map((item) => item.name).join(' · ')}` : 'Mỗi loại chọn một món, bấm lần nữa để bỏ.'}
          </p>

          <ItemPicker items={items ?? []} selectedIds={ids} onToggle={toggle} />
        </div>

        <div className="sheet-foot">
          {notice && (
            <p className="error" role="alert">
              {notice}
            </p>
          )}
          <div className="sheet-actions">
            <button type="button" className="btn btn-secondary" disabled={ids.length === 0} onClick={wearToday}>
              <HangerIcon size={18} />
              Mặc hôm nay
            </button>
            {reference ? (
              <button type="button" className="btn btn-primary" disabled={ids.length === 0} onClick={saveReference}>
                <CheckIcon size={18} />
                Lưu bộ theo ảnh
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={ids.length === 0 || Boolean(savedLook) || looks === null}
                onClick={save}
              >
                <HeartIcon size={18} />
                {savedLook ? 'Đã có trong lookbook' : 'Lưu vào lookbook'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Sheet>
  )
}

export default OutfitBuilder
