// Ghi lại ngày mặc từng món. Mỗi món lưu thêm 2 mục trong Firestore:
//   wornDays:  các ngày đã mặc gần đây, dạng "2026-12-05" (giữ tối đa 30 ngày gần nhất)
//   wornCount: tổng số lần đã mặc

export const MAX_WORN_DAYS = 30

// "2026-12-05" theo giờ điện thoại
export function dayKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

// Lùi lại n ngày: daysAgo(1) = hôm qua
export function daysAgo(n, from = new Date()) {
  const date = new Date(from)
  date.setDate(date.getDate() - n)
  return dayKey(date)
}

// "2026-12-05" -> ngày (theo giờ điện thoại)
export function parseDayKey(day) {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Các ngày trên lịch nhật ký: 4 tuần, từ thứ Hai của 3 tuần trước đến Chủ nhật tuần này
export function calendarDays(today = new Date()) {
  const sinceMonday = (today.getDay() + 6) % 7 // thứ Hai = 0, Chủ nhật = 6
  const y = today.getFullYear()
  const m = today.getMonth()
  const start = today.getDate() - sinceMonday - 21
  return Array.from({ length: 28 }, (_, i) => dayKey(new Date(y, m, start + i)))
}

// Danh sách ngày đã mặc của một món (luôn là danh sách, kể cả khi dữ liệu thiếu hoặc sai kiểu)
const DAY = /^\d{4}-\d{2}-\d{2}$/

export function wornDaysOf(item) {
  return Array.isArray(item.wornDays) ? item.wornDays.filter((d) => typeof d === 'string' && DAY.test(d)) : []
}

export function wornOn(item, day) {
  return wornDaysOf(item).includes(day)
}

// Ngày mặc gần nhất ("2026-12-05") hoặc null nếu chưa mặc lần nào
export function lastWornDay(item) {
  const days = wornDaysOf(item)
  return days.length ? days.reduce((a, b) => (a > b ? a : b)) : null
}

// "5 tháng 12"
export function formatDayKey(day) {
  const [, m, d] = day.split('-').map(Number)
  return `${d} tháng ${m}`
}

// Dữ liệu mới của món sau khi đánh dấu (worn = true) hoặc bỏ đánh dấu (worn = false) một ngày
export function wearChange(item, day, worn) {
  const others = wornDaysOf(item).filter((d) => d !== day)
  const count = Number.isInteger(item.wornCount) ? item.wornCount : 0
  if (worn) {
    return {
      wornDays: [...others, day].sort().slice(-MAX_WORN_DAYS),
      wornCount: count + (wornOn(item, day) ? 0 : 1),
    }
  }
  return {
    wornDays: others,
    wornCount: Math.max(0, count - (wornOn(item, day) ? 1 : 0)),
  }
}

// "Đã mặc 3 lần · gần nhất 4 tháng 12" / "Chưa mặc lần nào"
export function wearSummary(item, today = dayKey()) {
  const count = Number.isInteger(item.wornCount) ? item.wornCount : 0
  const last = lastWornDay(item)
  if (!count || !last) return 'Chưa ghi lần nào'
  const when = last === today ? 'hôm nay' : last === daysAgo(1) ? 'hôm qua' : formatDayKey(last)
  return `${count} lần · gần nhất ${when}`
}
