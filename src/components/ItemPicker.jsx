import { parseColor } from '../colors.js'
import { CATEGORIES } from '../items.js'
import { Garment } from './Garment.jsx'
import { CheckIcon } from './Icons.jsx'

// Danh sách món trong tủ chia theo loại, bấm để chọn hoặc bỏ chọn.
// Dùng cho khung "Tự phối đồ" và khung sửa nhật ký một ngày.
// selectedIds: mã các món đang chọn; onToggle(item): bấm vào một món
function ItemPicker({ items, selectedIds, onToggle }) {
  const groups = CATEGORIES.map((category) => ({
    category,
    list: items.filter((item) => item.category === category.id),
  })).filter((group) => group.list.length > 0)

  return groups.map(({ category, list }) => {
    const picked = list.filter((item) => selectedIds.includes(item.id))
    return (
      <fieldset key={category.id} className="builder-group">
        <legend>
          {category.label}
          {picked.length > 0 && <span className="builder-picked"> · {picked.map((item) => item.name).join(', ')}</span>}
        </legend>
        <div className="builder-row">
          {list.map((item) => {
            const on = selectedIds.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                className="builder-item"
                aria-pressed={on}
                onClick={() => onToggle(item)}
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
  })
}

export default ItemPicker
