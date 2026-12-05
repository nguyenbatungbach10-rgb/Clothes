import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore'
import { auth, db, googleProvider } from './firebase.js'

// Cho biết ai đang đăng nhập:
// undefined = đang kiểm tra, null = chưa đăng nhập, còn lại = thông tin người dùng
export function useCurrentUser() {
  const [user, setUser] = useState(undefined)

  // Firebase tự gọi setUser mỗi khi đăng nhập / đăng xuất
  useEffect(() => onAuthStateChanged(auth, setUser), [])

  return user
}

// Mở cửa sổ chọn tài khoản Google
export function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider)
}

// Còn thay đổi chưa gửi lên máy chủ không (ví dụ thêm món lúc mất mạng)? Chờ tối đa vài giây.
async function hasUnsavedChanges() {
  const timeout = new Promise((resolve) => setTimeout(() => resolve(true), 2500))
  const saved = waitForPendingWrites(db).then(
    () => false,
    () => false,
  )
  return Promise.race([saved, timeout])
}

// Đăng xuất, xóa luôn bản sao tủ đồ đang giữ trên máy (người khác dùng máy này sẽ không xem được),
// rồi tải lại trang
export async function logout() {
  // Mất mạng mà còn thay đổi chưa gửi lên: xóa bản sao trên máy là mất luôn, nên hỏi lại trước
  if (
    (await hasUnsavedChanges()) &&
    !window.confirm(
      'Còn thay đổi chưa kịp lưu lên mạng (có thể do đang mất mạng). Đăng xuất bây giờ sẽ mất những thay đổi đó.\n\nVẫn đăng xuất?',
    )
  ) {
    return
  }
  await signOut(auth)
  try {
    await terminate(db)
    await clearIndexedDbPersistence(db)
  } catch (err) {
    // Đang mở web ở tab khác thì chưa xóa được; lần đăng xuất sau sẽ xóa
    console.error(err)
  }
  window.location.reload()
}

// Đổi mã lỗi của Firebase thành câu tiếng Việt dễ hiểu.
// Trả về null nếu không cần báo gì (ví dụ: người dùng tự đóng cửa sổ).
export function authErrorMessage(error) {
  const code = error?.code ?? ''

  if (code.startsWith('auth/api-key-not-valid') || code === 'auth/invalid-api-key') {
    return 'API key không đúng. Kiểm tra dòng VITE_FIREBASE_API_KEY trong file .env.local.'
  }

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return null
    case 'auth/popup-blocked':
      return 'Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên (popup) rồi thử lại.'
    case 'auth/operation-not-allowed':
      return 'Chưa bật đăng nhập Google. Vào Firebase Console → Authentication → Sign-in method → Google → Enable.'
    case 'auth/unauthorized-domain':
      return `Trang "${window.location.hostname}" chưa được phép đăng nhập. Thêm nó trong Firebase Console → Authentication → Settings → Authorized domains.`
    case 'auth/internal-error':
      return 'Không mở được cửa sổ đăng nhập Google. Kiểm tra Internet, tắt trình chặn quảng cáo (nếu có) rồi thử lại.'
    case 'auth/network-request-failed':
      return 'Không kết nối được mạng. Kiểm tra Internet rồi thử lại.'
    default:
      return `Đăng nhập không thành công (${code || 'lỗi không rõ'}). Thử lại sau nhé.`
  }
}
