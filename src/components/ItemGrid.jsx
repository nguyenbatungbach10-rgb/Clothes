import { parseColor, swatchBackground } from '../colors.js'
import { getCategory } from '../items.js'
import { Garment } from './Garment.jsx'
import { TrashIcon } from './Icons.jsx'

// Lưới các món đồ, mỗi món là một thẻ có hình vẽ đúng loại và đúng màu
function ItemGrid({ items, onDelete }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <ItemTile key={item.id} item={item} onDelete={onDelete} />
      ))}
    </ul>
  )
}

function ItemTile({ item, onDelete }) {
  const category = getCategory(item.category)
  const color = parseColor(item.color)

  return (
    <li className="tile">
      {/* Ô hình (sau này có thể thay bằng ảnh chụp món đồ) */}
      <div className="tile-art">
        <Garment className="tile-garment" category={item.category} color={color} />
      </div>
      <button
        type="button"
        className="tile-delete"
        aria-label={`Xóa ${item.name}`}
        title="Xóa"
        onClick={() => onDelete(item)}
      >
        <TrashIcon size={18} />
      </button>
      <div className="tile-body">
        <p className="tile-name">{item.name}</p>
        <p className="tile-meta">
          <span>{category.label}</span>
          {item.color && (
            <span className="tile-color">
              {color && <span className="swatch" style={{ background: swatchBackground(color) }} />}
              {item.color}
            </span>
          )}
        </p>
      </div>
    </li>
  )
}

// Khung xám nhấp nháy trong lúc tải danh sách
export function GridSkeleton() {
  return (
    <ul className="grid" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="tile tile-skeleton">
          <div className="tile-art" />
          <div className="tile-body">
            <p className="skeleton-line" />
            <p className="skeleton-line skeleton-short" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ItemGrid
