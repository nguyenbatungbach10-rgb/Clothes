import { parseColor, swatchBackground } from '../colors.js'
import { getCategory } from '../items.js'
import { dayKey, wornOn } from '../wear.js'
import { Garment } from './Garment.jsx'

// Lưới các món đồ, như trang sản phẩm của cửa hàng thời trang.
// numbers: số thứ tự của từng món (món thêm đầu tiên là No. 01)
// onOpen: bấm vào một món thì mở khung chi tiết của món đó
function ItemGrid({ items, numbers, onOpen }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <ItemTile key={item.id} item={item} number={numbers.get(item.id)} onOpen={onOpen} />
      ))}
    </ul>
  )
}

function ItemTile({ item, number, onOpen }) {
  const category = getCategory(item.category)
  const color = parseColor(item.color)

  return (
    <li className="tile">
      {/* Có ảnh chụp thì hiện ảnh, không thì hình vẽ trên nền họa tiết vải theo loại */}
      <div className={`tile-art pat pat-${category.pattern}${item.photo ? ' has-photo' : ''}`}>
        {item.photo ? (
          <img className="tile-photo" src={item.photo} alt="" loading="lazy" decoding="async" />
        ) : (
          <Garment className="tile-garment" category={item.category} color={color} />
        )}
        {number && <span className="tile-no">No. {String(number).padStart(2, '0')}</span>}
        {wornOn(item, dayKey()) && <span className="tile-worn">Mặc hôm nay</span>}
      </div>
      {/* Nút trong suốt phủ cả thẻ: bấm vào đâu trên thẻ cũng mở chi tiết */}
      <button
        type="button"
        className="tile-hit"
        aria-label={`Xem chi tiết: ${item.name}`}
        onClick={() => onOpen(item)}
      />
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
