import { useEffect, useRef, useState } from 'react'
import { parseColor, swatchBackground } from '../colors.js'
import { pinterestUrl } from '../formulas.js'
import { dbErrorMessage, getCategory, setWorn, updateItem } from '../items.js'
import { dayKey, wearSummary, wornOn } from '../wear.js'
import { Garment } from './Garment.jsx'
import { CheckIcon, CloseIcon, EditIcon, ExternalIcon, HangerIcon, SparkIcon, TrashIcon } from './Icons.jsx'
import ItemFields from './ItemFields.jsx'
import Sheet from './Sheet.jsx'

// "5 tháng 12, 2026"
function formatDate(date) {
  return `${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`
}

// Khung chi tiết một món đồ: xem thông tin, bấm "Sửa" để đổi tên, loại, màu, hoặc xóa.
// item = null thì khung đóng.
function ItemSheet({ uid, item, number, onClose, onDelete, onStyle, onToast }) {
  const [draft, setDraft] = useState(null) // null = đang xem; có giá trị = đang sửa
  const nameRef = useRef(null)
  const editing = draft !== null

  // Máy tính: bấm "Sửa" là gõ được tên ngay. Điện thoại: không tự bật bàn phím.
  useEffect(() => {
    if (editing && window.matchMedia('(pointer: fine)').matches) nameRef.current?.focus()
  }, [editing])

  function startEdit() {
    setDraft({ name: item.name, category: item.category, color: item.color ?? '', photo: item.photo ?? '', photoBusy: false })
  }

  function handleSave(event) {
    event.preventDefault() // không cho trình duyệt tải lại trang
    if (draft.photoBusy) return
    const next = {
      name: draft.name.trim().normalize('NFC'),
      category: draft.category,
      color: draft.color.trim().normalize('NFC'),
      photo: draft.photo || null, // null = không có ảnh
    }
    if (!next.name) return

    // Chỉ gửi những mục thật sự thay đổi (ảnh khá nặng, không đổi thì không gửi lại)
    const before = { ...item, color: item.color ?? '', photo: item.photo || null }
    const changes = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== before[key]))
    setDraft(null)
    if (Object.keys(changes).length === 0) return

    // Không cần chờ: thẻ món đồ đổi ngay, Firebase lưu ngầm phía sau.
    // Nếu bị từ chối (chưa cập nhật Rules...), món đồ tự trở lại như cũ và hiện thông báo lỗi.
    onToast('Đã lưu thay đổi')
    updateItem(uid, item.id, changes).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  // Đánh dấu / bỏ đánh dấu "hôm nay mặc món này"
  function toggleWorn() {
    const today = dayKey()
    const worn = !wornOn(item, today)
    onToast(worn ? `Đã ghi lại: hôm nay mặc “${item.name}”` : 'Đã bỏ đánh dấu')
    setWorn(uid, [item], today, worn).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  return (
    <Sheet open={Boolean(item)} onClose={onClose} labelledBy="item-title" className="item-sheet">
      {item && !editing && (
        <ItemDetail
          item={item}
          number={number}
          onClose={onClose}
          onEdit={startEdit}
          onDelete={onDelete}
          onStyle={onStyle}
          onToggleWorn={toggleWorn}
        />
      )}

      {item && editing && (
        <form className="sheet-inner" onSubmit={handleSave} noValidate>
          <div className="sheet-head">
            <h2 id="item-title">Sửa món đồ</h2>
            <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>

          <div className="sheet-body">
            <ItemFields idPrefix="edit" nameRef={nameRef} value={draft} onChange={setDraft} />
          </div>

          <div className="sheet-foot">
            <div className="sheet-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setDraft(null)}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={!draft.name.trim() || draft.photoBusy}>
                Lưu thay đổi
              </button>
            </div>
          </div>
        </form>
      )}
    </Sheet>
  )
}

// Phần xem: ảnh lớn trên nền họa tiết vải, tên, màu, loại, ngày thêm vào tủ
function ItemDetail({ item, number, onClose, onEdit, onDelete, onStyle, onToggleWorn }) {
  const category = getCategory(item.category)
  const color = parseColor(item.color)
  const today = dayKey()
  const wornToday = wornOn(item, today)
  // Món vừa thêm, máy chủ chưa kịp ghi giờ thì createdAt còn trống
  const added = item.createdAt?.toDate?.()

  return (
    <div className="sheet-inner">
      <div className={`detail-art pat pat-${category.pattern}`}>
        {number && <span className="detail-no">No. {String(number).padStart(2, '0')}</span>}
        {item.photo ? (
          <img className="detail-photo" src={item.photo} alt={`Ảnh ${item.name}`} />
        ) : (
          <Garment className="detail-garment" category={item.category} color={color} />
        )}
        <button type="button" className="icon-btn detail-close" aria-label="Đóng" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="sheet-body detail-body">
        <div>
          <p className="kicker">{category.label}</p>
          <h2 id="item-title" className="detail-name">
            {item.name}
          </h2>
        </div>

        <dl className="detail-facts">
          <div>
            <dt>Màu</dt>
            <dd>
              {item.color ? (
                <>
                  <span
                    className={color ? 'swatch' : 'swatch swatch-empty'}
                    style={{ background: swatchBackground(color) }}
                  />
                  {item.color}
                </>
              ) : (
                <span className="detail-muted">Chưa ghi màu</span>
              )}
            </dd>
          </div>
          <div>
            <dt>Loại</dt>
            <dd>{category.label}</dd>
          </div>
          <div>
            <dt>Thêm vào tủ</dt>
            <dd>{added ? formatDate(added) : 'Vừa xong'}</dd>
          </div>
          <div>
            <dt>Đã mặc</dt>
            <dd>{wearSummary(item, today)}</dd>
          </div>
        </dl>

        {/* Bấm lần nữa thì bỏ đánh dấu */}
        <button type="button" className="wear-toggle" aria-pressed={wornToday} onClick={onToggleWorn}>
          {wornToday ? <CheckIcon size={18} /> : <HangerIcon size={18} />}
          {wornToday ? 'Đã mặc hôm nay' : 'Hôm nay mặc món này'}
        </button>
        <div className="detail-links">
          <button type="button" className="style-with" onClick={() => onStyle(item)}>
            <SparkIcon size={18} />
            Phối đồ với món này
          </button>
          {/* Mở Pinterest tìm sẵn cách người khác phối đúng món này */}
          <a
            className="style-with"
            href={pinterestUrl(`cách phối ${item.name}`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalIcon size={18} />
            Tìm ý tưởng phối
          </a>
        </div>
      </div>

      <div className="sheet-foot">
        <div className="sheet-actions">
          <button type="button" className="btn btn-secondary detail-delete" onClick={() => onDelete(item)}>
            <TrashIcon size={18} />
            Xóa
          </button>
          <button type="button" className="btn btn-primary" onClick={onEdit}>
            <EditIcon size={18} />
            Sửa
          </button>
        </div>
      </div>
    </div>
  )
}

export default ItemSheet
