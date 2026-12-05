import { parseColor } from './colors.js'
import { daysAgo, lastWornDay, wornDaysOf } from './wear.js'

// Tính số liệu tổng quan của tủ đồ: đếm theo loại, gom theo màu, và một nhận xét ngắn.

const MIXED = parseColor('Nhiều màu')

// Viết hoa chữ đầu: "xanh navy" -> "Xanh navy"
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function summarize(items) {
  const byCategory = {}
  const groups = new Map()
  let noColor = 0
  let neutral = 0
  let colored = 0

  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] ?? 0) + 1

    const color = parseColor(item.color)
    if (!color) {
      if (!item.color?.trim()) noColor++
      continue
    }
    colored++
    if (color.neutral) neutral++

    const group = groups.get(color.key) ?? { key: color.key, color, count: 0, names: {} }
    group.count++
    // Lấy cách gọi người dùng hay gõ nhất làm tên nhóm màu
    const name = capitalize(item.color.trim().toLowerCase())
    group.names[name] = (group.names[name] ?? 0) + 1
    groups.set(color.key, group)
  }

  const colors = [...groups.values()]
    .map((g) => {
      // Nhóm "nhiều màu" gồm nhiều kiểu khác nhau (sọc, hoa nhí...) thì gọi chung là "Nhiều màu"
      const mixed = g.color.multi && Object.keys(g.names).length > 1
      return {
        key: g.key,
        color: mixed ? MIXED : g.color,
        count: g.count,
        label: mixed ? MIXED.label : Object.entries(g.names).sort((a, b) => b[1] - a[1])[0][0],
      }
    })
    .sort((a, b) => b.count - a.count)

  return { total: items.length, byCategory, colors, noColor, neutral, colored, idle: idleItems(items) }
}

// Những món chưa mặc trong 30 ngày qua. Chỉ tính khi bạn đã ghi "Mặc hôm nay" được ít nhất 2 tuần,
// để không nhắc nhầm lúc mới bắt đầu dùng tính năng này.
function idleItems(items) {
  const firstDay = items
    .flatMap(wornDaysOf)
    .reduce((a, b) => (a && a < b ? a : b), null)
  if (!firstDay || firstDay > daysAgo(14)) return []
  const since = daysAgo(30)
  return items.filter((item) => (lastWornDay(item) ?? '') < since)
}

// Một câu nhận xét giúp phối đồ. Trả về null nếu chưa đủ đồ để nói gì có ích.
export function insightOf(summary) {
  const { total, byCategory, colors, neutral, colored, idle } = summary
  if (total < 3) return null

  const tops = (byCategory.top ?? 0) + (byCategory.outer ?? 0)
  const bottoms = (byCategory.bottom ?? 0) + (byCategory.dress ?? 0)
  const shoes = byCategory.shoes ?? 0

  if (tops >= 2 && bottoms === 0) {
    return `Bạn có ${tops} áo nhưng chưa có quần hay váy nào để phối cùng.`
  }
  if (tops >= 4 && tops >= bottoms * 3) {
    return `Bạn có ${tops} áo nhưng chỉ ${bottoms} quần, váy. Thêm một chiếc quần màu trung tính sẽ phối được với nhiều áo hơn.`
  }
  if (shoes === 0 && total >= 6) {
    return 'Tủ đồ chưa có đôi giày nào. Thêm giày để sau này phối trọn bộ.'
  }
  if (idle.length === 1) {
    return `“${idle[0].name}” chưa được mặc trong 30 ngày qua. Thử phối vào tuần này nhé.`
  }
  if (idle.length > 1) {
    return `${idle.length} món chưa được mặc trong 30 ngày qua, như “${idle[0].name}”. Thử phối vào tuần này nhé.`
  }
  if (colored >= 4) {
    const share = neutral / colored
    if (share >= 0.6) {
      return `${neutral} trong ${colored} món có màu trung tính nên rất dễ phối với nhau. Thêm một món màu nổi để tạo điểm nhấn.`
    }
    if (share <= 0.3) {
      return 'Tủ đồ nhiều màu sắc. Vài món đen, trắng hoặc be sẽ giúp phối đồ dễ hơn.'
    }
  }
  if (colors.length > 0 && colors[0].count >= 3) {
    return `Màu bạn có nhiều nhất là ${colors[0].label.toLowerCase()}, với ${colors[0].count} món.`
  }
  return null
}
