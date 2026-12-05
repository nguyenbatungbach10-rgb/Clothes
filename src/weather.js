import { useEffect, useState } from 'react'

// Thời tiết hôm nay cho thẻ "Gợi ý hôm nay".
// Dùng Open-Meteo (open-meteo.com): miễn phí, không cần đăng ký hay khóa API.
// Nơi xem thời tiết chỉ lưu trên máy này (localStorage), không lưu vào Firestore.

export const CITIES = [
  { name: 'Hà Nội', lat: 21.03, lon: 105.85 },
  { name: 'TP. Hồ Chí Minh', lat: 10.78, lon: 106.7 },
  { name: 'Đà Nẵng', lat: 16.05, lon: 108.21 },
  { name: 'Hải Phòng', lat: 20.86, lon: 106.68 },
  { name: 'Cần Thơ', lat: 10.03, lon: 105.78 },
  { name: 'Huế', lat: 16.46, lon: 107.59 },
  { name: 'Hạ Long', lat: 20.95, lon: 107.08 },
  { name: 'Vinh', lat: 18.68, lon: 105.68 },
  { name: 'Nha Trang', lat: 12.24, lon: 109.19 },
  { name: 'Đà Lạt', lat: 11.94, lon: 108.44 },
  { name: 'Buôn Ma Thuột', lat: 12.67, lon: 108.04 },
  { name: 'Vũng Tàu', lat: 10.35, lon: 107.08 },
]

const PLACE_KEY = 'tudo.place'
const WEATHER_KEY = 'tudo.weather'
const FRESH_FOR = 60 * 60 * 1000 // thời tiết lấy trong vòng 1 giờ thì dùng lại, không tải lại

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function writeJson(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Trình duyệt chặn lưu (chế độ ẩn danh...): vẫn chạy được, chỉ là lần sau phải chọn lại
  }
}

// Nơi đã chọn: { name, lat, lon } hoặc null
function savedPlace() {
  const p = readJson(PLACE_KEY)
  return p && typeof p.name === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lon) ? p : null
}

// Lấy vị trí hiện tại của điện thoại (trình duyệt sẽ hỏi quyền).
// Chỉ giữ 2 số lẻ (sai số khoảng 1 km), đủ để xem thời tiết.
export function locateMe() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('unsupported'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          name: 'Vị trí của bạn',
          lat: Math.round(coords.latitude * 100) / 100,
          lon: Math.round(coords.longitude * 100) / 100,
        }),
      (err) => reject(new Error(err.code === 1 ? 'denied' : 'unavailable')),
      { timeout: 15000, maximumAge: 60 * 60 * 1000 },
    )
  })
}

export function locateErrorMessage(error) {
  if (error?.message === 'denied')
    return 'Trình duyệt đang chặn quyền vị trí. Bạn có thể chọn thành phố bên dưới.'
  return 'Không lấy được vị trí lúc này. Bạn có thể chọn thành phố bên dưới.'
}

// Mã thời tiết của Open-Meteo (chuẩn WMO) -> chữ tiếng Việt và loại biểu tượng
export function describeWeather(code) {
  if (code === 0) return { label: 'Trời quang', icon: 'sun' }
  if (code === 1 || code === 2) return { label: 'Ít mây', icon: 'cloud-sun' }
  if (code === 3) return { label: 'Nhiều mây', icon: 'cloud' }
  if (code === 45 || code === 48) return { label: 'Sương mù', icon: 'fog' }
  if (code >= 51 && code <= 57) return { label: 'Mưa phùn', icon: 'rain' }
  if (code >= 61 && code <= 67) return { label: code === 61 ? 'Mưa nhẹ' : 'Mưa', icon: 'rain' }
  if (code >= 80 && code <= 82) return { label: 'Mưa rào', icon: 'rain' }
  if (code >= 95) return { label: 'Dông', icon: 'storm' }
  if (code >= 71 && code <= 86) return { label: 'Tuyết', icon: 'snow' }
  return { label: 'Không rõ', icon: 'cloud' }
}

// Hôm nay có mưa không: mã thời tiết là mưa, hoặc khả năng mưa từ 50% trở lên
export function isRainy(weather) {
  const { icon } = describeWeather(weather.code)
  return icon === 'rain' || icon === 'storm' || weather.rain >= 50
}

// Khả năng thêm áo khoác vào bộ gợi ý, theo nhiệt độ cao nhất và thấp nhất trong ngày
export function jacketChance(weather) {
  if (weather.max <= 20) return 0.95 // lạnh
  if (weather.max <= 24) return 0.75 // se lạnh
  if (weather.min <= 18) return 0.5 // sáng sớm, tối lạnh
  if (weather.max >= 31) return 0.05 // nóng: hầu như không cần
  return 0.2
}

// Một câu nhắc theo thời tiết (hoặc null nếu trời dễ chịu)
export function weatherTip(weather) {
  const range = `${weather.min}–${weather.max}°`
  if (isRainy(weather)) {
    const chance = weather.rain > 0 ? ` (khả năng ${weather.rain}%)` : ''
    return `Hôm nay có thể mưa${chance}, nhớ mang theo ô hoặc áo mưa.`
  }
  if (weather.max <= 20) return `Trời lạnh ${range}, mặc thêm áo khoác cho ấm.`
  if (weather.max <= 24) return `Trời se lạnh ${range}, nên có một lớp áo khoác mỏng.`
  if (weather.max >= 33) return `Trời nóng tới ${weather.max}°, ưu tiên đồ mỏng, sáng màu, thoáng mát.`
  return null
}

// Tải thời tiết hôm nay của một nơi
async function fetchWeather(place) {
  const params = new URLSearchParams({
    latitude: place.lat,
    longitude: place.lon,
    current: 'temperature_2m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '1',
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
  if (!res.ok) throw new Error(`weather ${res.status}`)
  const data = await res.json()
  const round = (n) => Math.round(Number(n))
  const weather = {
    temp: round(data.current?.temperature_2m),
    code: Number(data.current?.weather_code ?? data.daily?.weather_code?.[0]),
    max: round(data.daily?.temperature_2m_max?.[0]),
    min: round(data.daily?.temperature_2m_min?.[0]),
    rain: round(data.daily?.precipitation_probability_max?.[0] ?? 0) || 0,
  }
  if (![weather.temp, weather.code, weather.max, weather.min].every(Number.isFinite)) throw new Error('bad data')
  return weather
}

// Thời tiết lưu theo nơi và theo ngày: sang ngày mới thì tải lại dự báo của ngày mới
const placeKey = (place, day) => `${place.lat},${place.lon}@${day}`

/**
 * Thời tiết hôm nay ở nơi đã chọn. today: ngày hôm nay ("2026-12-05"), xem useToday.js
 * Trả về { place, weather, status, choosePlace }
 *   status: 'off' (chưa chọn nơi) | 'loading' | 'ok' | 'error'
 *   choosePlace(place | null): đổi nơi, hoặc null để tắt thời tiết
 */
export function useWeather(today) {
  const [place, setPlace] = useState(savedPlace)
  const [result, setResult] = useState(() => {
    const cached = readJson(WEATHER_KEY)
    const p = savedPlace()
    const fresh = cached && p && cached.key === placeKey(p, today) && Date.now() - cached.at < FRESH_FOR
    return fresh ? { key: cached.key, weather: cached.weather, failed: false } : null
  })

  const key = place ? placeKey(place, today) : null
  const current = result?.key === key ? result : null

  useEffect(() => {
    if (!place || current) return
    let cancelled = false
    fetchWeather(place).then(
      (weather) => {
        if (cancelled) return
        writeJson(WEATHER_KEY, { key, at: Date.now(), weather })
        setResult({ key, weather, failed: false })
      },
      (err) => {
        console.error(err)
        if (!cancelled) setResult({ key, weather: null, failed: true })
      },
    )
    return () => {
      cancelled = true
    }
  }, [place, key, current])

  function choosePlace(next) {
    writeJson(PLACE_KEY, next)
    setPlace(next)
    // Chọn lại đúng nơi đang lỗi thì tải lại
    if (next && result?.failed && result.key === placeKey(next, today)) setResult(null)
  }

  let status = 'off'
  if (place) status = !current ? 'loading' : current.failed ? 'error' : 'ok'

  return { place, weather: current?.weather ?? null, status, choosePlace }
}
