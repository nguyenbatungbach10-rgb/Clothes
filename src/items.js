import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase.js'
import { wearChange, wornOn } from './wear.js'

// Các loại đồ. "id" được lưu vào Firestore, "label" để hiện lên màn hình,
// "pattern" là họa tiết vải làm nền cho thẻ món đồ (xem src/patterns.css).
// Hình vẽ của từng loại nằm trong components/Garment.jsx.
// Muốn đổi chữ thì sửa "label". Đừng đổi "id" vì dữ liệu đã lưu đang dùng nó
// (và nhớ sửa danh sách tương ứng trong firestore.rules nếu thêm loại mới).
export const CATEGORIES = [
  { id: 'top', label: 'Áo', pattern: 'pinstripe' },
  { id: 'bottom', label: 'Quần', pattern: 'twill' },
  { id: 'dress', label: 'Váy, đầm', pattern: 'dots' },
  { id: 'outer', label: 'Áo khoác', pattern: 'houndstooth' },
  { id: 'shoes', label: 'Giày dép', pattern: 'herringbone' },
  { id: 'accessory', label: 'Phụ kiện', pattern: 'quilt' },
  { id: 'other', label: 'Khác', pattern: 'knit' },
]

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES.at(-1)
}

// Quần áo của mỗi người nằm ở: users/{mã người dùng}/items
function itemsOf(uid) {
  return collection(db, 'users', uid, 'items')
}

// Danh sách quần áo (mới thêm lên đầu), tự cập nhật mỗi khi thêm / sửa / xóa
export function useItems(uid) {
  const [items, setItems] = useState(null) // null = đang tải
  const [error, setError] = useState(null)

  useEffect(() => {
    const newestFirst = query(itemsOf(uid), orderBy('createdAt', 'desc'))
    // onSnapshot trả về hàm "ngừng theo dõi", React gọi nó khi rời màn hình
    return onSnapshot(
      newestFirst,
      (snapshot) => {
        setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setError(null)
      },
      (err) => {
        console.error(err)
        setError(err)
      },
    )
  }, [uid])

  return { items, error }
}

// photo (không bắt buộc): ảnh đã thu nhỏ, xem src/photo.js
export function addItem(uid, { name, category, color, photo }) {
  return addDoc(itemsOf(uid), {
    name,
    category,
    color,
    ...(photo ? { photo } : {}), // không có ảnh thì không lưu mục "photo"
    createdAt: serverTimestamp(), // giờ của máy chủ, không phụ thuộc giờ điện thoại
  })
}

// Sửa một món. changes chỉ cần có những mục muốn đổi (tên, loại, màu, ảnh).
// photo: null nghĩa là bỏ ảnh. Ngày thêm vào tủ (createdAt) giữ nguyên.
export function updateItem(uid, itemId, changes) {
  const data = { ...changes }
  if ('photo' in data && !data.photo) data.photo = deleteField()
  return updateDoc(doc(itemsOf(uid), itemId), data)
}

// Đánh dấu (worn = true) hoặc bỏ đánh dấu (worn = false) đã mặc một hoặc nhiều món trong ngày "day".
// Ghi tất cả cùng lúc: hoặc lưu hết, hoặc không lưu món nào.
export function setWorn(uid, items, day, worn) {
  const batch = writeBatch(db)
  for (const item of items) batch.update(doc(itemsOf(uid), item.id), wearChange(item, day, worn))
  return batch.commit()
}

// Sửa nhật ký một ngày: wornIds là mã các món đã mặc ngày đó.
// Món có trong wornIds thì đánh dấu, món không có thì bỏ đánh dấu; món không đổi thì không ghi lại.
export function logDay(uid, items, day, wornIds) {
  const changed = items.filter((item) => wornOn(item, day) !== wornIds.includes(item.id))
  if (changed.length === 0) return Promise.resolve()
  const batch = writeBatch(db)
  for (const item of changed) {
    batch.update(doc(itemsOf(uid), item.id), wearChange(item, day, wornIds.includes(item.id)))
  }
  return batch.commit()
}

export function deleteItem(uid, itemId) {
  return deleteDoc(doc(itemsOf(uid), itemId))
}

// Đổi mã lỗi của Firestore thành câu tiếng Việt dễ hiểu
export function dbErrorMessage(error) {
  switch (error?.code) {
    case 'permission-denied':
      return 'Không có quyền đọc/ghi dữ liệu. Kiểm tra tab Rules của Firestore: đã dán đúng quy tắc và bấm Publish chưa?'
    case 'not-found':
      return 'Chưa có cơ sở dữ liệu. Vào Firebase Console → Firestore → Create database.'
    case 'unavailable':
      return 'Không kết nối được máy chủ. Kiểm tra Internet rồi thử lại.'
    default:
      return `Có lỗi với dữ liệu (${error?.code || 'lỗi không rõ'}). Thử lại sau nhé.`
  }
}
