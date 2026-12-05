import { useMemo, useState } from 'react'
import { parseColor } from '../colors.js'
import { CATEGORIES, dbErrorMessage, setWorn } from '../items.js'
import { MAX_LOOK_ITEMS, lookKey, saveLook, sortForLook } from '../looks.js'
import { dayKey } from '../wear.js'
import FlatLay from './FlatLay.jsx'
import { Garment } from './Garment.jsx'
import { CheckIcon, CloseIcon, HangerIcon, HeartIcon } from './Icons.jsx'
import Sheet from './Sheet.jsx'

// Khung "Tự phối đồ": chọn mỗi loại một món, xem cả bộ bày ra phía trên,
// rồi lưu vào lookbook hoặc ghi là mặc hôm nay.
// initialIds: các món chọn sẵn (ví dụ bấm "Phối đồ với món này" trong khung chi tiết).
function OutfitBuilder({ uid, items, looks, open, initialIds = [], onClose, onToast }) {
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

  function wearToday() {
    onToast('Đã ghi lại: hôm nay mặc bộ này')
    onClose()
    setWorn(uid, chosen, dayKey(), true).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  const groups = CATEGORIES.map((category) => ({
    category,
    list: (items ?? []).filter((item) => item.category === category.id),
  })).filter((group) => group.list.length > 0)

  return (
    <Sheet open={open} onClose={onClose} labelledBy="builder-title" className="builder-sheet">
      <div className="sheet-inner">
        <div className="sheet-head">
          <h2 id="builder-title">Tự phối đồ</h2>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="sheet-body builder-body">
          {/* Bộ đồ đang phối, luôn nằm trên cùng khi cuộn xuống chọn món */}
          <div className="builder-stage linen">
            {pieces.length > 0 ? (
              <FlatLay className="builder-svg" pieces={pieces} />
            ) : (
              <p className="builder-hint">Chọn món bên dưới, bộ đồ sẽ hiện ra ở đây.</p>
            )}
          </div>
          <p className="builder-summary" aria-live="polite">
            {chosen.length > 0 ? `${chosen.length} món: ${chosen.map((item) => item.name).join(' · ')}` : 'Mỗi loại chọn một món, bấm lần nữa để bỏ.'}
          </p>

          {groups.map(({ category, list }) => {
            const selected = chosen.find((item) => item.category === category.id)
            return (
              <fieldset key={category.id} className="builder-group">
                <legend>
                  {category.label}
                  {selected && <span className="builder-picked"> · {selected.name}</span>}
                </legend>
                <div className="builder-row">
                  {list.map((item) => {
                    const on = ids.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="builder-item"
                        aria-pressed={on}
                        onClick={() => toggle(item)}
                      >
                        <span className={`builder-art pat pat-${category.pattern}`}>
                          {item.photo ? (
                            <img src={item.photo} alt="" loading="lazy" />
                          ) : (
                            <Garment className="builder-garment" category={item.category} color={parseColor(item.color)} />
                          )}
                          {on && (
                            <span className="builder-check">
                              <CheckIcon size={14} />
                            </span>
                          )}
                        </span>
                        <span className="builder-name">{item.name}</span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )
          })}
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
            <button
              type="button"
              className="btn btn-primary"
              disabled={ids.length === 0 || Boolean(savedLook) || looks === null}
              onClick={save}
            >
              <HeartIcon size={18} />
              {savedLook ? 'Đã có trong lookbook' : 'Lưu vào lookbook'}
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  )
}

export default OutfitBuilder
