import { PRESET_COLORS, parseColor, swatchBackground } from '../colors.js'
import { CATEGORIES, getCategory } from '../items.js'
import { CategoryIcon, Garment } from './Garment.jsx'

// Các ô nhập của một món đồ (tên, loại, màu) kèm hình xem trước.
// Dùng chung cho khung "Thêm món đồ" và "Sửa món đồ".
// idPrefix: tiền tố cho id của các ô, để hai khung không trùng nhau.
function ItemFields({ idPrefix, nameRef, value, onChange }) {
  const { name, category, color } = value
  const parsed = parseColor(color)
  const set = (key) => (next) => onChange({ ...value, [key]: next })

  return (
    <>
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
