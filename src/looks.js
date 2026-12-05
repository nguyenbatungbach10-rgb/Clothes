import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase.js'
import { parseColor } from './colors.js'

// Lookbook: những bộ phối bạn đã lưu. Mỗi bộ nằm ở users/{mã người dùng}/looks/{mã bộ}, gồm:
//   itemIds:   mã các món trong bộ (1 đến 6 món)
//   createdAt: lúc lưu (giờ máy chủ)

// Mỗi bộ tối đa 6 món (phải khớp với firestore.rules)
export const MAX_LOOK_ITEMS = 6

// Thứ tự bày đồ: áo khoác nằm dưới cùng, rồi áo/váy, quần, giày, phụ kiện
const LAYER_ORDER = ['outer', 'top', 'dress', 'bottom', 'shoes', 'accessory', 'other']

export function sortForLook(items) {
  const rank = (item) => {
    const i = LAYER_ORDER.indexOf(item.category)
    return i === -1 ? LAYER_ORDER.length : i
  }
  return [...items].sort((a, b) => rank(a) - rank(b))
}

function looksOf(uid) {
  return collection(db, 'users', uid, 'looks')
}

// Danh sách bộ đã lưu (mới lưu lên đầu), tự cập nhật
export function useLooks(uid) {
  const [looks, setLooks] = useState(null) // null = đang tải
  const [error, setError] = useState(null)

  useEffect(() => {
    return onSnapshot(
      query(looksOf(uid), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setLooks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setError(null)
      },
      (err) => {
        console.error(err)
        setError(err)
      },
    )
  }, [uid])

  return { looks, error }
}

export function saveLook(uid, itemIds) {
  return addDoc(looksOf(uid), { itemIds, createdAt: serverTimestamp() })
}

export function deleteLook(uid, lookId) {
  return deleteDoc(doc(looksOf(uid), lookId))
}

// Mã nhận diện một bộ, không phụ thuộc thứ tự các món: dùng để biết bộ này đã lưu chưa
export function lookKey(itemIds) {
  return [...itemIds].sort().join('|')
}

// Ghép bộ đã lưu với tủ đồ hiện tại: [{ role, item, color }] để vẽ.
// Món đã bị xóa khỏi tủ thì bỏ qua.
export function piecesOf(look, items) {
  const byId = new Map(items.map((item) => [item.id, item]))
  return (Array.isArray(look.itemIds) ? look.itemIds : [])
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((item) => ({ role: item.category, item, color: parseColor(item.color) }))
}
