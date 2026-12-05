import { parseColor } from './colors.js'
import { daysAgo, wornDaysOf } from './wear.js'
import { jacketChance } from './weather.js'

// Lịch thời trang và gợi ý phối đồ. Mọi thứ tính trên máy, không lưu gì thêm vào Firestore.

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

// Mùa theo lịch thời trang: Thu – Đông từ tháng 9 đến tháng 2 năm sau, còn lại là Xuân – Hè
export function seasonOf(date = new Date()) {
  const month = date.getMonth() + 1
  const year = date.getFullYear()
  if (month >= 9) return { label: `Thu – Đông ${year}`, cold: true }
  if (month <= 2) return { label: `Thu – Đông ${year - 1}`, cold: true }
  return { label: `Xuân – Hè ${year}`, cold: false }
}

// "Thứ Bảy, 5 tháng 12"
export function formatDay(date = new Date()) {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} tháng ${date.getMonth() + 1}`
}

// "Tháng 12, 2026"
export function formatMonth(date = new Date()) {
  return `Tháng ${date.getMonth() + 1}, ${date.getFullYear()}`
}

// Số ngẫu nhiên có "hạt giống": cùng ngày, cùng lần bấm thì ra cùng một bộ
function random(seed) {
  let s = Math.abs(seed) % 2147483647 || 1
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function hash(text) {
  let h = 7
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)) % 2147483647
  return h
}

// Điểm hợp màu: tốt nhất là nền trung tính với tối đa một màu nổi
function harmony(colors) {
  const loud = colors.filter((c) => c && !c.neutral)
  let score = 0
  if (loud.length > 1) score -= 2 * (loud.length - 1)
  // Hai món nổi cùng một màu trông như đồng phục
  if (new Set(loud.map((c) => c.key)).size < loud.length) score -= 1
  return score
}

// Món vừa mặc hôm qua hoặc hôm kia thì bớt điểm, để mỗi ngày mặc khác đi.
// (Không tính hôm nay: vừa bấm "Mặc bộ này" thì bộ gợi ý vẫn giữ nguyên.)
// Áo khoác, giày, túi hay mặc lại nhiều ngày liền nên chỉ bớt ít.
function recentPenalty(pieces, date) {
  const recent = [daysAgo(1, date), daysAgo(2, date)]
  let penalty = 0
  for (const p of pieces) {
    if (!wornDaysOf(p.item).some((d) => recent.includes(d))) continue
    penalty += ['top', 'bottom', 'dress'].includes(p.role) ? 1.5 : 0.4
  }
  return penalty
}

function noteOf(pieces) {
  const loud = pieces.filter((p) => p.color && !p.color.neutral)
  if (loud.length === 0) return 'Toàn tông trung tính: thanh lịch và dễ mặc cả ngày.'
  if (loud.length === 1) {
    const name = loud[0].item.color.trim().toLowerCase()
    return `Một điểm nhấn ${name} trên nền trung tính, nổi bật mà vẫn tinh tế.`
  }
  return 'Phối nhiều màu mạnh dạn cho một ngày nhiều năng lượng.'
}

/**
 * Gợi ý một bộ đồ từ tủ. Trả về null nếu chưa đủ đồ (cần áo + quần, hoặc váy).
 * attempt: số lần bấm "Đổi bộ khác" (0 = bộ của hôm nay)
 * weather: thời tiết hôm nay (xem weather.js); không có thì đoán lạnh hay nóng theo mùa
 * Kết quả: { pieces: [{ role, item, color }], note, key }
 */
export function suggestOutfit(items, { date = new Date(), attempt = 0, weather = null } = {}) {
  const of = (category) => items.filter((i) => i.category === category)
  const tops = of('top')
  const bottoms = of('bottom')
  const dresses = of('dress')
  const outers = of('outer')
  const shoes = of('shoes')
  const bags = of('accessory')
  const canSeparates = tops.length > 0 && bottoms.length > 0
  if (!canSeparates && dresses.length === 0) return null

  const day = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  const rand = random(hash(day) + attempt * 7919)
  const pick = (list) => list[Math.floor(rand() * list.length)]
  // Khả năng có áo khoác: theo nhiệt độ thật nếu có, không thì theo mùa
  const outerChance = weather ? jacketChance(weather) : seasonOf(date).cold ? 0.85 : 0.25

  let best = null
  for (let k = 0; k < 30; k++) {
    const pieces = []
    if (outers.length > 0 && rand() < outerChance) {
      pieces.push({ role: 'outer', item: pick(outers) })
    }
    if (dresses.length > 0 && (!canSeparates || rand() < 0.35)) {
      pieces.push({ role: 'dress', item: pick(dresses) })
    } else {
      pieces.push({ role: 'top', item: pick(tops) }, { role: 'bottom', item: pick(bottoms) })
    }
    if (shoes.length > 0) pieces.push({ role: 'shoes', item: pick(shoes) })
    if (bags.length > 0 && rand() < 0.7) pieces.push({ role: 'accessory', item: pick(bags) })

    for (const p of pieces) p.color = parseColor(p.item.color)
    const score = harmony(pieces.map((p) => p.color)) - recentPenalty(pieces, date) + rand() * 0.9
    if (!best || score > best.score) best = { pieces, score }
  }

  return {
    pieces: best.pieces,
    note: noteOf(best.pieces),
    key: best.pieces.map((p) => p.item.id).join('|'),
  }
}
