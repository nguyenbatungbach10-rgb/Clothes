import { CATEGORIES } from '../items.js'
import { CategoryIcon } from './Garment.jsx'
import { CloseIcon, SearchIcon } from './Icons.jsx'

// Các "bộ sưu tập" theo loại đồ (mỗi loại một họa tiết vải), bấm để lọc
export function Collections({ counts, total, filter, onFilter }) {
  const present = CATEGORIES.filter((c) => counts[c.id] > 0)

  return (
    <div className="collections" role="group" aria-label="Lọc theo loại">
      <button
        type="button"
        className="collection collection-all"
        aria-pressed={filter === 'all'}
        onClick={() => onFilter('all')}
      >
        <span className="collection-label">Tất cả</span>
        <span className="collection-count">{total} món</span>
      </button>
      {present.map((c) => (
        <button
          key={c.id}
          type="button"
          className={`collection pat pat-${c.pattern}`}
          aria-pressed={filter === c.id}
          onClick={() => onFilter(c.id)}
        >
          <CategoryIcon category={c.id} size={26} />
          <span className="collection-label">{c.label}</span>
          <span className="collection-count">{counts[c.id]} món</span>
        </button>
      ))}
    </div>
  )
}

// Ô tìm kiếm theo tên hoặc màu
export function SearchBox({ value, onChange }) {
  return (
    <div className="search">
      <SearchIcon size={18} />
      <input
        id="search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Tìm theo tên hoặc màu"
        aria-label="Tìm món đồ theo tên hoặc màu"
        autoComplete="off"
        enterKeyHint="search"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          aria-label="Xóa nội dung tìm kiếm"
          onClick={() => onChange('')}
        >
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  )
}
