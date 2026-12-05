import { useState } from 'react'
import { INSPIRATION_SIDE } from '../inspirations.js'
import { dbErrorMessage } from '../items.js'
import { photoErrorMessage, photoFromFile } from '../photo.js'
import { ImagePlusIcon, SparkIcon } from './Icons.jsx'

// Lúc đầu hiện 7 ảnh (cùng ô "Lưu ảnh mẫu" là 8 ô), bấm "Xem tất cả" để hiện hết
const SHOW_FIRST = 7

// Bảng cảm hứng: lưu ảnh mẫu (chụp màn hình bộ đồ đẹp ở Pinterest, Instagram…) để phối theo.
// items: tủ đồ (để biết bộ phối theo ảnh còn món nào trong tủ không).
// onAdd(photo): đã thu nhỏ xong ảnh, lưu lại. onOpen(id): mở khung xem một ảnh.
function Moodboard({ items, inspirations, error, onAdd, onOpen }) {
  const [busy, setBusy] = useState(false) // đang thu nhỏ ảnh
  const [photoError, setPhotoError] = useState('')
  const [showAll, setShowAll] = useState(false)

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // chọn lại đúng ảnh đó vẫn được
    if (!file) return
    setPhotoError('')
    setBusy(true)
    try {
      onAdd(await photoFromFile(file, INSPIRATION_SIDE))
    } catch (err) {
      console.error(err)
      setPhotoError(photoErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const list = inspirations ?? []
  const inCloset = new Set((items ?? []).map((item) => item.id))
  // Đã phối theo ảnh, và các món đó vẫn còn trong tủ (chưa bị xóa hết)
  const matched = (inspiration) =>
    Array.isArray(inspiration.itemIds) && inspiration.itemIds.some((id) => inCloset.has(id))
  const shown = showAll ? list : list.slice(0, SHOW_FIRST)

  return (
    <div className="mood">
      <div className="mood-head">
        <h3 id="mood-title" className="mood-title">
          Ảnh mẫu của bạn
        </h3>
        {list.length > 0 && <p className="mood-count">{list.length} ảnh</p>}
      </div>

      {error ? (
        <p className="lookbook-empty">Chưa tải được ảnh mẫu. {dbErrorMessage(error)}</p>
      ) : (
        <>
          {list.length === 0 && (
            <ol className="mood-steps">
              <li>Bấm “Xem thêm ảnh mẫu” ở công thức bạn thích, hoặc mở Instagram, TikTok…</li>
              <li>Thấy bộ nào đẹp thì chụp màn hình.</li>
              <li>Lưu ảnh vào đây rồi bấm “Phối theo ảnh này” để chọn đồ trong tủ giống ảnh.</li>
            </ol>
          )}

          <ul className="mood-grid">
            <li>
              {/* Trên điện thoại, nút này cho chọn ảnh chụp màn hình trong thư viện ảnh */}
              <label className="mood-add">
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={handleFile}
                  disabled={busy}
                />
                <ImagePlusIcon size={28} />
                <span className="mood-add-label">{busy ? 'Đang xử lý ảnh…' : 'Lưu ảnh mẫu'}</span>
                <span className="mood-add-hint">Ảnh chụp màn hình hoặc ảnh có sẵn trong máy</span>
              </label>
            </li>
            {shown.map((inspiration, i) => (
              <li key={inspiration.id}>
                <button type="button" className="mood-tile" onClick={() => onOpen(inspiration.id)}>
                  <img src={inspiration.photo} alt={inspiration.note || `Ảnh mẫu số ${list.length - i}`} />
                  {matched(inspiration) && (
                    <span className="mood-badge">
                      <SparkIcon size={12} />
                      Đã phối
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {photoError && (
            <p className="error" role="alert">
              {photoError}
            </p>
          )}
          {list.length > SHOW_FIRST && (
            <button type="button" className="btn btn-secondary btn-sm mood-more" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Thu gọn' : `Xem tất cả ${list.length} ảnh`}
            </button>
          )}
        </>
      )}
    </div>
  )
}

export default Moodboard
