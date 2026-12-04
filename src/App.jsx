import './App.css'
import { useCurrentUser } from './auth.js'
import ConfigWarning from './components/ConfigWarning.jsx'
import HomeScreen from './components/HomeScreen.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import { isFirebaseReady } from './firebase.js'

function App() {
  // Thiếu cấu hình Firebase thì chỉ hiện hướng dẫn sửa
  if (!isFirebaseReady) return <ConfigWarning />

  return <AuthGate />
}

// Chọn màn hình theo trạng thái đăng nhập
function AuthGate() {
  const user = useCurrentUser()

  if (user === undefined) return <p className="loading">Đang tải…</p>
  if (user === null) return <LoginScreen />
  return <HomeScreen user={user} />
}

export default App
