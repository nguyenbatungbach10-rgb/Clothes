import { useEffect, useState } from 'react'
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase.js'

// Bảng cảm hứng: những ảnh mẫu bạn lưu lại (chụp màn hình từ Pinterest, Instagram, TikTok…)
// để phối theo. Mỗi ảnh nằm ở users/{mã người dùng}/inspirations/{mã ảnh}, gồm:
//   photo:     ảnh JPEG đã thu nhỏ, lưu dạng chữ như ảnh món đồ (không dùng Firebase Storage)
//   note:      ghi chú (không bắt buộc)
//   itemIds:   các món trong tủ bạn đã chọn để phối theo ảnh này (không bắt buộc)
//   createdAt: lúc lưu (giờ máy chủ)

// Cạnh dài nhất của ảnh mẫu sau khi thu nhỏ: to hơn ảnh món đồ để còn nhìn rõ cả bộ
export const INSPIRATION_SIDE = 800

// Ghi chú dài tối đa 200 chữ (phải khớp với firestore.rules)
export const MAX_NOTE = 200

function inspirationsOf(uid) {
  return collection(db, 'users', uid, 'inspirations')
}

// Danh sách ảnh mẫu (mới lưu lên đầu), tự cập nhật
export function useInspirations(uid) {
  const [inspirations, setInspirations] = useState(null) // null = đang tải
  const [error, setError] = useState(null)

  useEffect(() => {
    return onSnapshot(
      query(inspirationsOf(uid), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setInspirations(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setError(null)
      },
      (err) => {
        console.error(err)
        setError(err)
      },
    )
  }, [uid])

  return { inspirations, error }
}

// Lưu một ảnh mẫu mới. Trả về ngay mã của ảnh (để mở khung xem luôn, không cần chờ mạng)
// và done: lời hứa xong khi máy chủ đã lưu (hoặc bị từ chối).
export function addInspiration(uid, photo) {
  const ref = doc(inspirationsOf(uid))
  const done = setDoc(ref, { photo, createdAt: serverTimestamp() })
  return { id: ref.id, done }
}

// Ghi chú để trống thì xóa hẳn mục ghi chú
export function setInspirationNote(uid, id, note) {
  return updateDoc(doc(inspirationsOf(uid), id), { note: note || deleteField() })
}

// Các món đã chọn để phối theo ảnh (danh sách trống thì xóa hẳn)
export function setInspirationItems(uid, id, itemIds) {
  return updateDoc(doc(inspirationsOf(uid), id), { itemIds: itemIds.length ? itemIds : deleteField() })
}

export function deleteInspiration(uid, id) {
  return deleteDoc(doc(inspirationsOf(uid), id))
}
