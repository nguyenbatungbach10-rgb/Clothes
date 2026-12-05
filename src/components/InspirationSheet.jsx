import { useState } from 'react'
import { MAX_NOTE, setInspirationNote } from '../inspirations.js'
import { dbErrorMessage, setWorn } from '../items.js'
import { lookKey, piecesOf, saveLook } from '../looks.js'
import { dayKey, formatDayKey, wornOn } from '../wear.js'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, CloseIcon, HangerIcon, HeartIcon, SparkIcon, TrashIcon } from './Icons.jsx'
import Sheet from './Sheet.jsx'

// Khung xem một ảnh mẫu: ảnh lớn, ghi chú, bộ đồ của bạn phối theo ảnh này.
// inspiration = null thì khung đóng.
function InspirationSheet({ uid, inspiration, items, looks, onClose, onMatch, onDelete, onToast }) {
  const [note, setNote] = useState(inspiration?.note ?? '')
  const [confirming, setConfirming] = useState(false) // bấm "Xóa" lần đầu thì hỏi lại ngay trên nút

  const pieces = inspiration ? piecesOf(inspiration, items ?? []) : []
  const ids = pieces.map((p) => p.item.id)
  const today = dayKey()
  const wornAll = pieces.length > 0 && pieces.every((p) => wornOn(p.item, today))
  const inLookbook = ids.length > 0 && looks?.some((look) => Array.isArray(look.itemIds) && lookKey(look.itemIds) === lookKey(ids))
  const saved = inspiration?.createdAt?.toDate?.()
  const cleanNote = note.trim().normalize('NFC')
  const noteChanged = cleanNote !== (inspiration?.note ?? '')

  function report(err) {
    console.error(err)
    onToast(dbErrorMessage(err), 'error')
  }

  function saveNote(event) {
    event.preventDefault() // không cho trình duyệt tải lại trang
    if (!noteChanged) return
    setNote(cleanNote)
    onToast(cleanNote ? 'Đã lưu ghi chú' : 'Đã xóa ghi chú')
    setInspirationNote(uid, inspiration.id, cleanNote).catch(report)
  }

  function toggleWear() {
    onToast(wornAll ? 'Đã bỏ đánh dấu bộ này' : 'Đã ghi lại: hôm nay mặc bộ này')
    setWorn(
      uid,
      pieces.map((p) => p.item),
      today,
      !wornAll,
    ).catch(report)
  }

  function addToLookbook() {
    onToast('Đã lưu bộ này vào lookbook')
    saveLook(uid, ids).catch(report)
  }

  return (
    <Sheet open={Boolean(inspiration)} onClose={onClose} labelledBy="inspo-title" className="item-sheet inspo-sheet">
      {inspiration && (
        <div className="sheet-inner">
          <div className="detail-art inspo-art pat pat-pinstripe">
            <img className="detail-photo inspo-photo" src={inspiration.photo} alt={inspiration.note || 'Ảnh mẫu'} />
            <button type="button" className="icon-btn detail-close" aria-label="Đóng" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>

          <div className="sheet-body detail-body">
            <div>
              <p className="kicker">Bảng cảm hứng</p>
              <h2 id="inspo-title" className="inspo-title">
                Ảnh mẫu
              </h2>
              <p className="inspo-date">{saved ? `Lưu ngày ${formatDayKey(dayKey(saved))}` : 'Vừa lưu'}</p>
            </div>

            <form className="field inspo-note" onSubmit={saveNote}>
              <label htmlFor="inspo-note">Ghi chú</label>
              <div className="inspo-note-row">
                <input
                  id="inspo-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: thích cách sơ vin áo, nguồn @…"
                  maxLength={MAX_NOTE}
                  autoComplete="off"
                />
                {noteChanged && (
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Lưu
                  </button>
                )}
              </div>
            </form>

            {pieces.length > 0 ? (
              <div className="inspo-look">
                <p className="kicker">Bộ của bạn theo ảnh này</p>
                <div className="inspo-stage linen">
                  <FlatLay className="inspo-svg" pieces={pieces} />
                </div>
                <p className="lookbook-names">{pieces.map((p) => p.item.name).join(' · ')}</p>
                <div className="inspo-look-actions">
                  <button type="button" className="wear-toggle" aria-pressed={wornAll} onClick={toggleWear}>
                    {wornAll ? <CheckIcon size={18} /> : <HangerIcon size={18} />}
                    {wornAll ? 'Đã mặc hôm nay' : 'Mặc bộ này hôm nay'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={inLookbook || looks === null}
                    onClick={addToLookbook}
                  >
                    <HeartIcon size={18} />
                    {inLookbook ? 'Đã có trong lookbook' : 'Lưu vào lookbook'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="inspo-hint">
                Bấm “Phối theo ảnh này” để chọn những món trong tủ giống ảnh nhất. Ảnh mẫu sẽ nằm ngay bên cạnh để
                bạn so.
              </p>
            )}
          </div>

          <div className="sheet-foot">
            <div className="sheet-actions">
              <button
                type="button"
                className={confirming ? 'btn btn-danger' : 'btn btn-secondary detail-delete'}
                onClick={() => (confirming ? onDelete(inspiration) : setConfirming(true))}
                onBlur={() => setConfirming(false)}
              >
                <TrashIcon size={18} />
                {confirming ? 'Bấm lần nữa để xóa' : 'Xóa'}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => onMatch(inspiration)}>
                <SparkIcon size={18} />
                {pieces.length > 0 ? 'Phối lại' : 'Phối theo ảnh này'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}

export default InspirationSheet
