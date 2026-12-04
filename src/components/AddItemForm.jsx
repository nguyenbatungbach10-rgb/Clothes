import { useState } from 'react'
import { CATEGORIES, addItem, dbErrorMessage } from '../items.js'

// Khung để thêm một món đồ mới
function AddItemForm({ uid }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('top')
  const [color, setColor] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault() // không cho trình duyệt tải lại trang
    const cleanName = name.trim().normalize('NFC')
    if (!cleanName) return

    setError('')
    // Không cần chờ: món đồ hiện ngay trong danh sách, Firebase lưu ngầm phía sau
    addItem(uid, {
      name: cleanName,
      category,
      color: color.trim().normalize('NFC'),
    }).catch((err) => {
      console.error(err)
      setError(dbErrorMessage(err))
    })

    // Xóa ô nhập để thêm món tiếp theo (giữ nguyên loại đã chọn)
    setName('')
    setColor('')
  }

  return (
    <form className="card add-form" onSubmit={handleSubmit}>
      <h2>Thêm món đồ</h2>

      <label className="field">
        <span>Tên món đồ</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Áo sơ mi trắng"
          maxLength={80}
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Loại</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Màu (nếu muốn)</span>
          <input
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="Ví dụ: Trắng"
            maxLength={30}
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary">
        + Thêm vào tủ
      </button>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default AddItemForm
