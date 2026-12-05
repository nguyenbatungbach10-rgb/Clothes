import { useEffect, useRef, useState } from 'react'
import { PRESET_COLORS, parseColor, swatchBackground } from '../colors.js'
import { CATEGORIES, addItem, dbErrorMessage, getCategory } from '../items.js'
import { CategoryIcon, Garment } from './Garment.jsx'
import { CheckIcon, CloseIcon } from './Icons.jsx'
import Sheet from './Sheet.jsx'

// Khung "Thêm món đồ". Hình xem trước đổi theo loại và màu bạn chọn.
// Thêm xong khung vẫn mở để nhập tiếp món khác (giữ nguyên loại vừa chọn).
function AddItemSheet({ uid, open, onClose }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('top')
  const [color, setColor] = useState('')
  const [error, setError] = useState('')
  const [added, setAdded] = useState('') // tên món vừa thêm
  const nameRef = useRef(null)
  const parsed = parseColor(color)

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
    const cleanName = name.trim().normalize('NFC')
    if (!cleanName) return

    setError('')
    // Không cần chờ: món đồ hiện ngay trong danh sách, Firebase lưu ngầm phía sau
    addItem(uid, {
      name: cleanName,
      category,
      color: color.trim().normalize('NFC'),
    }).catch((err) => {
      console.error(err)
      setAdded('')
      setError(dbErrorMessage(err))
    })

    setAdded(cleanName)
    setName('')
    setColor('')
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
          {/* Xem trước: món đồ sẽ hiện trong tủ như thế này */}
          <div className="preview" aria-hidden="true">
            <div className={`preview-art pat pat-${getCategory(category).pattern}`}>
              <Garment className="preview-garment" category={category} color={parsed} />
            </div>
            <div className="preview-text">
              <p className={name.trim() ? 'preview-name' : 'preview-name is-placeholder'}>
                {name.trim() || 'Món đồ mới'}
              </p>
              <p className="preview-meta">
                {getCategory(category).label}
                {color.trim() && ` · ${color.trim()}`}
              </p>
            </div>
          </div>

          <div className="field">
            <label htmlFor="item-name">Tên món đồ</label>
            <input
              id="item-name"
              ref={nameRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Áo sơ mi trắng"
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
            />
          </div>

          <fieldset className="field">
            <legend>Loại</legend>
            <div className="cat-grid">
              {CATEGORIES.map((c) => (
                <label key={c.id} className={category === c.id ? 'cat-option is-checked' : 'cat-option'}>
                  <input
                    type="radio"
                    name="category"
                    value={c.id}
                    checked={category === c.id}
                    onChange={() => setCategory(c.id)}
                  />
                  <CategoryIcon category={c.id} size={26} />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="item-color">
              Màu <span className="optional">(không bắt buộc)</span>
            </label>
            <div className="color-input">
              <span
                className={parsed ? 'swatch swatch-lg' : 'swatch swatch-lg swatch-empty'}
                style={{ background: swatchBackground(parsed) }}
              />
              <input
                id="item-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Gõ màu hoặc chọn bên dưới"
                maxLength={30}
                autoComplete="off"
                enterKeyHint="done"
              />
            </div>
            <div className="presets" role="group" aria-label="Chọn nhanh màu">
              {PRESET_COLORS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="preset"
                  aria-label={p.label}
                  aria-pressed={parsed?.key === p.color.key}
                  title={p.label}
                  style={{ '--swatch': swatchBackground(p.color) }}
                  onClick={() => setColor(p.label)}
                />
              ))}
            </div>
          </div>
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
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
              Thêm vào tủ
            </button>
          </div>
        </div>
      </form>
    </Sheet>
  )
}

export default AddItemSheet
