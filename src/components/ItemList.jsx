import { useState } from 'react'
import { dbErrorMessage, deleteItem, getCategory, useItems } from '../items.js'

// Danh sách quần áo trong tủ
function ItemList({ uid }) {
  const { items, error } = useItems(uid)
  const [deleteError, setDeleteError] = useState('')

  function handleDelete(item) {
    if (!window.confirm(`Xóa "${item.name}" khỏi tủ đồ?`)) return
    setDeleteError('')
    deleteItem(uid, item.id).catch((err) => {
      console.error(err)
      setDeleteError(dbErrorMessage(err))
    })
  }

  if (error) {
    return (
      <p className="card card-warning" role="alert">
        ⚠️ {dbErrorMessage(error)}
      </p>
    )
  }

  if (items === null) return <p className="list-status">Đang tải tủ đồ…</p>

  return (
    <section>
      <h2 className="section-title">Trong tủ có {items.length} món</h2>

      {deleteError && (
        <p className="error" role="alert">
          {deleteError}
        </p>
      )}

      {items.length === 0 ? (
        <p className="list-status">
          Tủ đồ đang trống. Thêm món đầu tiên ở trên nhé!
        </p>
      ) : (
        <ul className="item-list">
          {items.map((item) => {
            const category = getCategory(item.category)
            return (
              <li key={item.id} className="item">
                <span className="item-thumb" aria-hidden="true">
                  {category.emoji}
                </span>
                <div className="item-info">
                  <p className="item-name">{item.name}</p>
                  <p className="item-meta">
                    {category.label}
                    {item.color && ` · ${item.color}`}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Xóa ${item.name}`}
                  title="Xóa"
                  onClick={() => handleDelete(item)}
                >
                  <TrashIcon />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// Biểu tượng thùng rác
function TrashIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  )
}

export default ItemList
