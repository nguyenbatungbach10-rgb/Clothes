import { useState } from 'react'
import { PRESET_COLORS, parseColor, swatchBackground } from '../colors.js'
import { CATEGORIES, getCategory } from '../items.js'
import { photoErrorMessage, photoFromFile } from '../photo.js'
import { CategoryIcon, Garment } from './Garment.jsx'
import { CameraIcon } from './Icons.jsx'

// Các ô nhập của một món đồ (ảnh, tên, loại, màu) kèm hình xem trước.
// Dùng chung cho khung "Thêm món đồ" và "Sửa món đồ".
// idPrefix: tiền tố cho id của các ô, để hai khung không trùng nhau.
// value: { name, category, color, photo, photoBusy }; photoBusy = đang thu nhỏ ảnh.
function ItemFields({ idPrefix, nameRef, value, onChange }) {
  const { name, category, color, photo, photoBusy } = value
  const [photoError, setPhotoError] = useState('')
  const parsed = parseColor(color)
  // Dùng dạng hàm để không làm mất chữ đang gõ trong lúc ảnh còn đang xử lý
  const set = (key) => (next) => onChange((v) => ({ ...v, [key]: next }))

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // chọn lại đúng ảnh đó vẫn được
    if (!file) return
    setPhotoError('')
    onChange((v) => ({ ...v, photoBusy: true }))
    try {
      const data = await photoFromFile(file)
      onChange((v) => ({ ...v, photo: data, photoBusy: false }))
    } catch (err) {
      console.error(err)
      setPhotoError(photoErrorMessage(err))
      onChange((v) => ({ ...v, photoBusy: false }))
    }
  }

  return (
    <>
      {/* Xem trước: món đồ sẽ hiện trong tủ như thế này. Có ảnh thì hiện ảnh, không thì hình vẽ. */}
      <div className="preview">
        <div className={`preview-art pat pat-${getCategory(category).pattern}`} aria-hidden="true">
          {photo ? (
            <img className="preview-photo" src={photo} alt="" />
          ) : (
            <Garment className="preview-garment" category={category} color={parsed} />
          )}
        </div>
        <div className="preview-text">
          <p className={name.trim() ? 'preview-name' : 'preview-name is-placeholder'} aria-hidden="true">
            {name.trim() || 'Món đồ mới'}
          </p>
          <p className="preview-meta" aria-hidden="true">
            {getCategory(category).label}
            {color.trim() && ` · ${color.trim()}`}
          </p>
          <div className="photo-actions">
            {/* Trên điện thoại, nút này cho chọn chụp ảnh mới hoặc lấy ảnh có sẵn */}
            <label className="btn btn-secondary btn-sm photo-pick">
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={handleFile}
                disabled={photoBusy}
              />
              <CameraIcon size={18} />
              {photoBusy ? 'Đang xử lý ảnh…' : photo ? 'Đổi ảnh' : 'Thêm ảnh'}
            </label>
            {photo && !photoBusy && (
              <button type="button" className="photo-remove" onClick={() => set('photo')('')}>
                Bỏ ảnh
              </button>
            )}
          </div>
        </div>
      </div>
      {photoError && (
        <p className="error photo-error" role="alert">
          {photoError}
        </p>
      )}

      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Tên món đồ</label>
        <input
          id={`${idPrefix}-name`}
          ref={nameRef}
          value={name}
          onChange={(e) => set('name')(e.target.value)}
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
                name={`${idPrefix}-category`}
                value={c.id}
                checked={category === c.id}
                onChange={() => set('category')(c.id)}
              />
              <CategoryIcon category={c.id} size={26} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor={`${idPrefix}-color`}>
          Màu <span className="optional">(không bắt buộc)</span>
        </label>
        <div className="color-input">
          <span
            className={parsed ? 'swatch swatch-lg' : 'swatch swatch-lg swatch-empty'}
            style={{ background: swatchBackground(parsed) }}
          />
          <input
            id={`${idPrefix}-color`}
            value={color}
            onChange={(e) => set('color')(e.target.value)}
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
              onClick={() => set('color')(p.label)}
            />
          ))}
        </div>
      </div>
    </>
  )
}

export default ItemFields
