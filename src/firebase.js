import { initializeApp } from 'firebase/app'
import { GoogleAuthProvider, getAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// Cấu hình Firebase, đọc từ file .env.local (xem mẫu trong .env.example).
// Vite chỉ đưa vào web những biến có tên bắt đầu bằng VITE_.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const keys = Object.keys(firebaseConfig)

// Mục còn trống: chưa tạo .env.local, hoặc gõ sai tên biến
export const missingKeys = keys.filter((key) => !firebaseConfig[key])

// Mục bị dính dấu ngoặc kép, dấu phẩy hoặc dấu cách khi copy
export const invalidKeys = keys.filter((key) =>
  /["',\s]/.test(firebaseConfig[key] ?? ''),
)

export const isFirebaseReady =
  missingKeys.length === 0 && invalidKeys.length === 0

// Chỉ khởi động Firebase khi cấu hình đầy đủ và đúng định dạng
export const app = isFirebaseReady ? initializeApp(firebaseConfig) : null

// Đăng nhập (Firebase Authentication)
export const auth = app ? getAuth(app) : null
if (auth) auth.languageCode = 'vi' // cửa sổ đăng nhập Google hiện tiếng Việt

export const googleProvider = new GoogleAuthProvider()
// Luôn cho chọn tài khoản, tiện khi máy có nhiều tài khoản Google
googleProvider.setCustomParameters({ prompt: 'select_account' })

// Cơ sở dữ liệu (Cloud Firestore).
// Giữ một bản sao tủ đồ ngay trên máy (IndexedDB của trình duyệt): mở web là thấy tủ đồ ngay,
// mất mạng vẫn xem được; thêm, sửa lúc mất mạng thì khi có mạng lại sẽ tự gửi lên.
// Mở nhiều tab cùng lúc vẫn dùng chung một bản sao.
export const db = app
  ? initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
  : null
