import { useMemo, useState } from 'react'
import { plain } from '../colors.js'
import { insightOf, summarize } from '../insights.js'
import { dbErrorMessage, deleteItem, getCategory, useItems } from '../items.js'
import { useToast } from '../useToast.js'
import AddItemSheet from './AddItemSheet.jsx'
import ClosetArt from './ClosetArt.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import FilterBar from './FilterBar.jsx'
import { AlertIcon, PlusIcon } from './Icons.jsx'
import ItemGrid, { GridSkeleton } from './ItemGrid.jsx'
import Overview from './Overview.jsx'
import Toast from './Toast.jsx'
import TopBar from './TopBar.jsx'

// "Áo sơ-mi Trắng" -> ["ao", "so", "mi", "trang"]
function words(text) {
  return plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

// Màn hình chính sau khi đăng nhập
function HomeScreen({ user }) {
  const uid = user.uid
  const { items, error } = useItems(uid)
  const [filter, setFilter] = useState('all') // loại đang lọc
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false) // đang mở khung "Thêm món đồ"
  const [toDelete, setToDelete] = useState(null) // món đang hỏi xóa
  const [toast, showToast] = useToast()

  const summary = useMemo(() => (items ? summarize(items) : null), [items])
  const insight = summary ? insightOf(summary) : null

  // Loại đang lọc không còn món nào (ví dụ vừa xóa hết) thì quay về "Tất cả"
  const activeFilter = summary?.byCategory[filter] ? filter : 'all'

  const visible = useMemo(() => {
    if (!items) return []
    const query = words(search)
    return items.filter((item) => {
      if (activeFilter !== 'all' && item.category !== activeFilter) return false
      // Tìm không cần dấu, theo đầu từ: "ao trang" ra "Áo sơ mi trắng"
      // (nhưng không ra "Giày thể thao trắng")
      const text = words(`${item.name} ${item.color} ${getCategory(item.category).label}`)
      return query.every((q) => text.some((w) => w.startsWith(q)))
    })
  }, [items, activeFilter, search])

  function confirmDelete() {
    const item = toDelete
    setToDelete(null)
    showToast(`Đã xóa “${item.name}”`)
    deleteItem(uid, item.id).catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  function resetFilters() {
    setFilter('all')
    setSearch('')
  }

  const openAdd = () => setAdding(true)

  let content
  if (error) {
    content = (
      <div className="notice notice-warning" role="alert">
        <AlertIcon />
        <p>{dbErrorMessage(error)}</p>
      </div>
    )
  } else if (items === null) {
    content = <GridSkeleton />
  } else if (items.length === 0) {
    content = <EmptyCloset onAdd={openAdd} />
  } else {
    content = (
      <section className="wardrobe" aria-label="Các món đồ trong tủ">
        <FilterBar
          counts={summary.byCategory}
          total={summary.total}
          filter={activeFilter}
          onFilter={setFilter}
          search={search}
          onSearch={setSearch}
        />
        {visible.length > 0 ? (
          <ItemGrid items={visible} onDelete={setToDelete} />
        ) : (
          <div className="no-results">
            <p>
              Không có món nào khớp “{search.trim()}”
              {activeFilter !== 'all' && ` trong mục ${getCategory(activeFilter).label}`}.
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
              Xem tất cả
            </button>
          </div>
        )}
      </section>
    )
  }

  return (
    <div className="home">
      <TopBar user={user} onAdd={openAdd} />

      <main className="page">
        <Overview summary={summary} insight={insight} failed={Boolean(error)} />
        {content}
      </main>

      {items?.length > 0 && (
        <button type="button" className="fab" onClick={openAdd}>
          <PlusIcon />
          Thêm món
        </button>
      )}

      <AddItemSheet uid={uid} open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog item={toDelete} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
      <Toast toast={toast} />
    </div>
  )
}

// Tủ đồ chưa có gì: thanh treo trống và nút thêm món đầu tiên
function EmptyCloset({ onAdd }) {
  return (
    <section className="empty">
      <ClosetArt variant="empty" className="empty-art" />
      <h2>Tủ đồ còn trống</h2>
      <p>Thêm món đầu tiên, chỉ cần tên, loại và màu. Ví dụ: Áo sơ mi trắng.</p>
      <button type="button" className="btn btn-primary" onClick={onAdd}>
        <PlusIcon size={18} />
        Thêm món đầu tiên
      </button>
    </section>
  )
}

export default HomeScreen
