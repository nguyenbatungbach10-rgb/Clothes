import { useEffect, useState } from 'react'
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from './firebase.js'
import { plain } from './colors.js'

// Danh sách cần mua: những món bạn muốn mua thêm (thường là món còn thiếu trong các công thức phối).
// Mỗi món nằm ở users/{mã người dùng}/wishlist/{mã}, gồm:
//   name, category, color: giống một món đồ trong tủ
//   reason:    để làm gì, ví dụ "Cho kiểu Smart casual" (không bắt buộc)
//   createdAt: lúc thêm (giờ máy chủ)
// Mua rồi thì bấm "Đã mua": món được chuyển thẳng vào tủ đồ.

function wishlistOf(uid) {
  return collection(db, 'users', uid, 'wishlist')
}

// Danh sách cần mua (mới thêm lên đầu), tự cập nhật
export function useWishlist(uid) {
  const [wishlist, setWishlist] = useState(null) // null = đang tải
  const [error, setError] = useState(null)

  useEffect(() => {
    return onSnapshot(
      query(wishlistOf(uid), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setWishlist(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setError(null)
      },
      (err) => {
        console.error(err)
        setError(err)
      },
    )
  }, [uid])

  return { wishlist, error }
}

// Mã nhận diện một món cần mua, để biết món đó đã có trong danh sách chưa:
// cùng loại và cùng tên (không phân biệt hoa thường, có dấu hay không)
export function wishKey({ name, category }) {
  return `${category}|${plain(name).replace(/\s+/g, ' ').trim()}`
}

// Thêm nhiều món cùng lúc. wants: [{ name, category, color }]
export function addWishes(uid, wants, reason = '') {
  const batch = writeBatch(db)
  for (const want of wants) {
    batch.set(doc(wishlistOf(uid)), {
      name: want.name,
      category: want.category,
      color: want.color ?? '',
      ...(reason ? { reason } : {}),
      createdAt: serverTimestamp(),
    })
  }
  return batch.commit()
}

export function removeWish(uid, wishId) {
  return deleteDoc(doc(wishlistOf(uid), wishId))
}

// "Đã mua": thêm món vào tủ đồ và bỏ khỏi danh sách cần mua, cả hai cùng lúc
export function buyWish(uid, wish) {
  const batch = writeBatch(db)
  batch.set(doc(collection(db, 'users', uid, 'items')), {
    name: wish.name,
    category: wish.category,
    color: wish.color ?? '',
    createdAt: serverTimestamp(),
  })
  batch.delete(doc(wishlistOf(uid), wish.id))
  return batch.commit()
}
