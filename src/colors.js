// Đổi chữ màu người dùng gõ ("Xanh navy", "trang", "đen trắng"…) thành màu thật để vẽ.
// Không cần sửa dữ liệu đã lưu: Firestore vẫn chỉ giữ chữ, màu được tính lại khi hiển thị.

// Bảng màu. "names" là các cách gọi (có dấu); bản không dấu được tạo tự động,
// nên gõ "xanh duong" hay "xanh dương" đều nhận ra. Cụm dài được ưu tiên hơn cụm ngắn
// ("xanh navy" thắng "xanh"). "neutral" = màu trung tính, dễ phối.
const PALETTE = [
  { id: 'black', label: 'Đen', hex: '#1d1d1f', neutral: true, names: ['đen', 'black', 'mực'] },
  { id: 'white', label: 'Trắng', hex: '#f6f5f1', neutral: true, names: ['trắng', 'white'] },
  { id: 'cream', label: 'Kem', hex: '#ece3cf', neutral: true, names: ['kem', 'cream', 'ivory', 'ngà', 'trắng ngà', 'trắng kem', 'trắng sữa', 'sữa'] },
  { id: 'grey', label: 'Xám', hex: '#8d8d8f', neutral: true, names: ['xám', 'ghi', 'grey', 'gray', 'tro', 'xám tro', 'xám ghi'] },
  { id: 'silver', label: 'Bạc', hex: '#c3c5c8', neutral: true, names: ['bạc', 'silver'] },
  { id: 'beige', label: 'Be', hex: '#d6c09c', neutral: true, names: ['be', 'beige', 'nude', 'màu da'] },
  { id: 'khaki', label: 'Kaki', hex: '#b5a275', neutral: true, names: ['kaki', 'khaki', 'cát', 'sand'] },
  { id: 'brown', label: 'Nâu', hex: '#77503a', neutral: true, names: ['nâu', 'brown', 'socola', 'chocolate', 'cà phê', 'coffee', 'bò sữa'] },
  { id: 'camel', label: 'Nâu bò', hex: '#a9733f', neutral: true, names: ['nâu bò', 'camel', 'nâu tây', 'cognac', 'nâu đất'] },
  { id: 'navy', label: 'Xanh navy', hex: '#1f2b4a', neutral: true, names: ['navy', 'xanh navy', 'xanh than', 'xanh đen', 'tím than', 'xanh tím than'] },
  { id: 'denim', label: 'Xanh jean', hex: '#46628c', neutral: true, names: ['jean', 'jeans', 'denim', 'bò', 'xanh jean', 'xanh bò', 'xanh denim'] },
  { id: 'lightblue', label: 'Xanh nhạt', hex: '#a8c4e3', names: ['xanh nhạt', 'xanh da trời', 'xanh trời', 'xanh baby', 'baby blue', 'sky', 'xanh pastel'] },
  { id: 'blue', label: 'Xanh dương', hex: '#2f5cad', names: ['xanh', 'blue', 'xanh dương', 'xanh nước biển', 'xanh biển', 'xanh coban', 'cobalt'] },
  { id: 'teal', label: 'Xanh ngọc', hex: '#2b827d', names: ['xanh ngọc', 'teal', 'xanh cổ vịt', 'cổ vịt', 'xanh mint', 'mint'] },
  { id: 'green', label: 'Xanh lá', hex: '#3e7a4b', names: ['xanh lá', 'xanh lá cây', 'xanh lục', 'lục', 'green'] },
  { id: 'olive', label: 'Xanh rêu', hex: '#646638', neutral: true, names: ['xanh rêu', 'rêu', 'olive', 'army', 'xanh lính', 'xanh quân đội'] },
  { id: 'red', label: 'Đỏ', hex: '#c4312b', names: ['đỏ', 'red', 'đỏ tươi'] },
  { id: 'burgundy', label: 'Đỏ đô', hex: '#6c2030', names: ['đô', 'đỏ đô', 'đỏ mận', 'mận', 'đỏ rượu', 'đỏ rượu vang', 'đỏ đun', 'burgundy', 'maroon', 'wine'] },
  { id: 'pink', label: 'Hồng', hex: '#e59ab0', names: ['hồng', 'pink', 'hồng phấn', 'hồng pastel'] },
  { id: 'orange', label: 'Cam', hex: '#dd7437', names: ['cam', 'orange', 'cam đất', 'gạch', 'đỏ gạch'] },
  { id: 'yellow', label: 'Vàng', hex: '#e6c34a', names: ['vàng', 'yellow', 'bơ', 'vàng bơ', 'vàng chanh'] },
  { id: 'mustard', label: 'Vàng mù tạt', hex: '#c4962c', names: ['mù tạt', 'vàng mù tạt', 'mustard', 'vàng đất', 'gold', 'vàng gold', 'nhũ vàng'] },
  { id: 'purple', label: 'Tím', hex: '#6a4b99', names: ['tím', 'purple', 'violet', 'lavender', 'oải hương', 'tím pastel'] },
]

// Chữ cho biết món đồ có nhiều màu (họa tiết, kẻ sọc…)
const MULTI_WORDS = [
  'nhiều màu', 'đa màu', 'họa tiết', 'hoạ tiết', 'hoa', 'hoa nhí', 'sọc', 'kẻ', 'kẻ sọc',
  'caro', 'ca rô', 'kẻ caro', 'loang', 'rằn ri', 'camo', 'multi', 'pattern', 'in hình',
]
// Màu mặc định cho món "nhiều màu" không nói rõ màu nào
const MULTI_DEFAULT = ['#c65a4a', '#e2b84f', '#4a6fa5', '#ece7dc']

const DARKER = ['đậm', 'sẫm', 'tối', 'dark', 'deep']
const LIGHTER = ['nhạt', 'sáng', 'pastel', 'light', 'phấn']

// "Xanh Đậm" -> ["xanh", "đậm"]
function tokens(text) {
  return text.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

// Bỏ dấu tiếng Việt: "đậm" -> "dam"
export function plain(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
}

function prepare(phrases) {
  return phrases.map((p) => ({ exact: tokens(p), loose: tokens(plain(p)) }))
}

const ENTRIES = [
  ...PALETTE.map((c) => ({ color: c, phrases: prepare(c.names) })),
  { color: { id: 'multi' }, phrases: prepare(MULTI_WORDS) },
]
const DARKER_PLAIN = DARKER.map(plain)
const LIGHTER_PLAIN = LIGHTER.map(plain)

function startsWith(list, at, words) {
  return words.every((w, k) => list[at + k] === w)
}

// Tìm lần lượt từng màu trong câu, mỗi lần lấy cụm dài nhất khớp tại vị trí đó.
// Cụm có dấu khớp đúng được ưu tiên hơn cụm khớp sau khi bỏ dấu ("bơ" khác "bò").
function findColors(exact, loose) {
  const found = []
  const used = new Set()
  let i = 0
  while (i < exact.length) {
    let best = null
    for (const entry of ENTRIES) {
      for (const phrase of entry.phrases) {
        const len = phrase.exact.length
        const score = startsWith(exact, i, phrase.exact)
          ? len + 0.5
          : startsWith(loose, i, phrase.loose)
            ? len
            : 0
        if (score > (best?.score ?? 0)) best = { score, len, color: entry.color }
      }
    }
    if (best) {
      found.push(best.color)
      for (let k = i; k < i + best.len; k++) used.add(k)
      i += best.len
    } else {
      i++
    }
  }
  return { found, used }
}

// Trộn 2 màu hex theo tỉ lệ amount (0 → giữ nguyên a, 1 → thành b)
export function mix(a, b, amount) {
  const pa = parseInt(a.slice(1), 16)
  const pb = parseInt(b.slice(1), 16)
  const ch = (p, shift) => (p >> shift) & 255
  const out = [16, 8, 0].map((s) =>
    Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * amount),
  )
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('')
}

// Độ sáng cảm nhận (0 = đen, 1 = trắng)
export function luminance(hex) {
  const p = parseInt(hex.slice(1), 16)
  const lin = (v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin((p >> 16) & 255) + 0.7152 * lin((p >> 8) & 255) + 0.0722 * lin(p & 255)
}

/**
 * Đọc chữ màu. Trả về null nếu không nhận ra, còn lại:
 * { key, hex, hexes, multi, neutral, label }
 *   key    mã để gom các món cùng màu (ví dụ "blue:dark")
 *   hex    màu chính; hexes: các màu của món nhiều màu (sọc)
 */
export function parseColor(text) {
  if (!text || !text.trim()) return null
  const exact = tokens(text)
  const loose = exact.map(plain)
  const { found, used } = findColors(exact, loose)

  const isMulti = found.some((c) => c.id === 'multi')
  const colors = found.filter((c) => c.id !== 'multi')
  const unique = colors.filter((c, i) => colors.findIndex((d) => d.id === c.id) === i)

  // "đen trắng", "sọc xanh trắng", "hoa nhí"
  if (isMulti || unique.length > 1) {
    const hexes = unique.length > 1 ? unique.map((c) => c.hex) : unique.length === 1 ? [unique[0].hex, '#f6f5f1'] : MULTI_DEFAULT
    return {
      key: 'multi',
      hex: hexes[0],
      hexes,
      multi: true,
      neutral: unique.length > 1 && unique.every((c) => c.neutral),
      label: 'Nhiều màu',
    }
  }
  if (unique.length === 0) return null

  const base = unique[0]
  const rest = loose.filter((_, k) => !used.has(k))
  let hex = base.hex
  let key = base.id
  if (rest.some((w) => DARKER_PLAIN.includes(w))) {
    hex = mix(base.hex, '#000000', 0.38)
    key += ':dark'
  } else if (rest.some((w) => LIGHTER_PLAIN.includes(w))) {
    hex = mix(base.hex, '#ffffff', 0.5)
    key += ':light'
  }
  return { key, hex, hexes: [hex], multi: false, neutral: Boolean(base.neutral), label: base.label }
}

// Màu chọn nhanh trong khung "Thêm món đồ"
export const PRESET_COLORS = [
  'Đen', 'Trắng', 'Xám', 'Be', 'Nâu', 'Xanh navy', 'Xanh jean', 'Xanh dương',
  'Xanh lá', 'Xanh rêu', 'Đỏ', 'Hồng', 'Vàng', 'Tím', 'Nhiều màu',
].map((label) => ({ label, color: parseColor(label) }))

// Nền CSS cho chấm màu và dải màu (món nhiều màu thì kẻ sọc chéo, giống hình vẽ)
export function swatchBackground(color) {
  if (!color) return 'transparent'
  if (!color.multi) return color.hex
  const stops = color.hexes.map((h, i) => `${h} ${i * 4}px ${(i + 1) * 4}px`)
  return `repeating-linear-gradient(135deg, ${stops.join(', ')})`
}
