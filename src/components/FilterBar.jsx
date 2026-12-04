import { CATEGORIES } from '../items.js'
import { CategoryIcon } from './Garment.jsx'
import { CloseIcon, SearchIcon } from './Icons.jsx'

// Nút lọc theo loại (kèm số món) và ô tìm kiếm
function FilterBar({ counts, total, filter, onFilter, search, onSearch }) {
  const present = CATEGORIES.filter((c) => counts[c.id] > 0)

  return (
    <div className="filters">
      <div className="chips" role="group" aria-label="Lọc theo loại">
        <button
          type="button"
          className="chip"
          aria-pressed={filter === 'all'}
          onClick={() => onFilter('all')}
        >
          Tất cả
          <span className="chip-count">{total}</span>
        </button>
        {present.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={filter === c.id}
            onClick={() => onFilter(c.id)}
          >
            <CategoryIcon category={c.id} size={18} />
            {c.label}
            <span className="chip-count">{counts[c.id]}</span>
          </button>
        ))}
      </div>

      <div className="search">
        <SearchIcon size={18} />
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc màu"
          aria-label="Tìm món đồ theo tên hoặc màu"
          autoComplete="off"
          enterKeyHint="search"
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            aria-label="Xóa nội dung tìm kiếm"
            onClick={() => onSearch('')}
          >
            <CloseIcon size={16} />
          </button>
        )}
      </div>
    </div>
  )
}

export default FilterBar
