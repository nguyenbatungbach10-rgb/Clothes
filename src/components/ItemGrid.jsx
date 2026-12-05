import { parseColor, swatchBackground } from '../colors.js'
import { getCategory } from '../items.js'
import { Garment } from './Garment.jsx'
import { TrashIcon } from './Icons.jsx'

// Lưới các món đồ, như trang sản phẩm của cửa hàng thời trang.
// numbers: số thứ tự của từng món (món thêm đầu tiên là No. 01)
function ItemGrid({ items, numbers, onDelete }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <ItemTile key={item.id} item={item} number={numbers.get(item.id)} onDelete={onDelete} />
      ))}
    </ul>
  )
}

function ItemTile({ item, number, onDelete }) {
  const category = getCategory(item.category)
  const color = parseColor(item.color)

  return (
    <li className="tile">
      {/* Ô hình nền họa tiết vải theo loại (sau này có thể thay bằng ảnh chụp) */}
      <div className={`tile-art pat pat-${category.pattern}`}>
        {number && <span className="tile-no">No. {String(number).padStart(2, '0')}</span>}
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
        <p className="tile-cat">{category.label}</p>
        <p className="tile-name">{item.name}</p>
        {item.color && (
          <p className="tile-color">
            <span
              className={color ? 'swatch' : 'swatch swatch-empty'}
              style={{ background: swatchBackground(color) }}
            />
            {item.color}
          </p>
        )}
      </div>
    </li>
  )
}

// Khung nhấp nháy trong lúc tải danh sách
export function GridSkeleton() {
  return (
    <ul className="grid" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="tile tile-skeleton">
          <div className="tile-art" />
          <div className="tile-body">
            <p className="skeleton-line skeleton-short" />
            <p className="skeleton-line" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ItemGrid
