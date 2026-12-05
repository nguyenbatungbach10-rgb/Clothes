import { luminance, parseColor, plain } from './colors.js'
import { sortForLook } from './looks.js'
import { lastWornDay } from './wear.js'

// Công thức phối đồ: những kiểu phối quen thuộc để bắt chước.
// Mỗi công thức gồm vài "chỗ" (slots); web tìm trong tủ món hợp nhất cho từng chỗ.
//
// Một chỗ (slot):
//   cats:     loại đồ được dùng (xem CATEGORIES trong items.js)
//   words:    (không bắt buộc) tên món phải có một trong các cụm này, viết không dấu, ví dụ 'so mi'
//   tone:     (không bắt buộc) màu: 'light' sáng, 'dark' tối, 'neutral' trung tính, 'bold' màu nổi,
//             'earth' tông đất (nâu, be, kaki, rêu, đỏ đô…)
//   optional: true = có thì thêm, không có cũng được
//   want:     món gợi ý mua nếu tủ chưa có (tên, loại, màu)
// Muốn thêm công thức, chép một công thức có sẵn rồi sửa.

const TOPS = ['thun', 't shirt', 'tshirt', 'tee', 'polo']
const KNITS = ['len', 'co lo', 'turtleneck', 'sweater', 'det kim', 'cardigan']
const SHIRTS = ['so mi', 'somi', 'shirt', 'blouse']
const JEANS = ['jean', 'jeans', 'denim', 'bo']
const TROUSERS = ['quan tay', 'quan au', 'tay', 'kaki', 'khaki', 'chinos', 'trousers', 'slacks']
const SNEAKERS = ['sneaker', 'sneakers', 'the thao', 'canvas', 'vai']
const LEATHER = ['da', 'loafer', 'loafers', 'oxford', 'derby', 'giay tay', 'moca', 'mocassin', 'boot', 'boots']
const FLATS = ['cao got', 'bet', 'bup be', 'mary jane', 'slingback', 'sandal', 'xang dan']

export const FORMULAS = [
  {
    id: 'minimal',
    name: 'Tối giản trung tính',
    style: 'Tối giản',
    description: 'Áo, quần, giày đều màu trung tính: trắng, đen, xám, be. Ít màu nhưng không bao giờ lỗi mốt.',
    tip: 'Tối đa 3 màu trong một bộ, form vừa người, chất vải phẳng.',
    search: 'minimalist neutral outfit',
    slots: [
      { cats: ['top'], tone: 'neutral', want: { name: 'Áo thun trắng', category: 'top', color: 'Trắng' } },
      { cats: ['bottom'], tone: 'neutral', want: { name: 'Quần tây đen', category: 'bottom', color: 'Đen' } },
      { cats: ['shoes'], tone: 'neutral', want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
    ],
  },
  {
    id: 'office',
    name: 'Công sở thanh lịch',
    style: 'Công sở',
    description: 'Sơ mi sáng màu, quần tây tối màu và giày da: chuẩn mực cho ngày đi làm, gặp khách hàng.',
    tip: 'Sơ vin áo vào quần, thắt lưng cùng màu với giày.',
    search: 'business casual office outfit',
    slots: [
      { cats: ['top'], words: SHIRTS, tone: 'light', want: { name: 'Áo sơ mi trắng', category: 'top', color: 'Trắng' } },
      { cats: ['bottom'], words: TROUSERS, tone: 'dark', want: { name: 'Quần tây đen', category: 'bottom', color: 'Đen' } },
      { cats: ['shoes'], words: [...LEATHER, 'cao got'], want: { name: 'Giày da nâu', category: 'shoes', color: 'Nâu' } },
      { cats: ['accessory'], optional: true },
    ],
  },
  {
    id: 'smart-casual',
    name: 'Smart casual',
    style: 'Smart casual',
    description: 'Blazer khoác ngoài áo thun hoặc áo len, đi cùng quần jean hay kaki: lịch sự mà vẫn thoải mái.',
    tip: 'Blazer không nhất thiết đi với quần tây; quần jean tối màu là đủ chỉn chu.',
    search: 'smart casual blazer outfit',
    slots: [
      { cats: ['outer'], words: ['blazer', 'vest', 'suit'], want: { name: 'Áo blazer be', category: 'outer', color: 'Be' } },
      { cats: ['top'], words: [...TOPS, ...KNITS], want: { name: 'Áo thun trắng', category: 'top', color: 'Trắng' } },
      { cats: ['bottom'], words: [...JEANS, ...TROUSERS], want: { name: 'Quần jean xanh đậm', category: 'bottom', color: 'Xanh jean đậm' } },
      { cats: ['shoes'], words: [...SNEAKERS, ...LEATHER], want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
    ],
  },
  {
    id: 'street',
    name: 'Street style năng động',
    style: 'Đường phố',
    description: 'Áo thun hoặc hoodie rộng, quần jean hay cargo, giày sneaker: thoải mái để đi chơi, đi học.',
    tip: 'Chơi với tỉ lệ: áo rộng thì quần gọn, hoặc cả hai cùng rộng và thêm mũ lưỡi trai.',
    search: 'streetwear outfit ideas',
    slots: [
      {
        cats: ['top'],
        words: [...TOPS, 'hoodie', 'ni', 'sweater', 'sweatshirt', 'oversize', 'graphic'],
        want: { name: 'Áo hoodie xám', category: 'top', color: 'Xám' },
      },
      {
        cats: ['bottom'],
        words: [...JEANS, 'cargo', 'jogger', 'kaki', 'khaki', 'tui hop', 'short'],
        want: { name: 'Quần cargo đen', category: 'bottom', color: 'Đen' },
      },
      { cats: ['shoes'], words: SNEAKERS, want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
      { cats: ['outer'], words: ['bomber', 'jacket', 'gio', 'du', 'varsity', ...JEANS], optional: true },
      { cats: ['accessory'], words: ['mu', 'non', 'cap', 'balo', 'ba lo', 'deo cheo'], optional: true },
    ],
  },
  {
    id: 'denim',
    name: 'Denim phối denim',
    style: 'Đường phố',
    description: 'Áo khoác jean đi cùng quần jean, ở giữa là một chiếc áo sáng màu: phong cách cổ điển kiểu Mỹ.',
    tip: 'Chọn hai món jean đậm nhạt khác nhau để bộ đồ không bị "dính" thành một khối.',
    search: 'denim on denim outfit',
    slots: [
      { cats: ['outer'], words: JEANS, want: { name: 'Áo khoác jean', category: 'outer', color: 'Xanh jean' } },
      { cats: ['top'], tone: 'light', want: { name: 'Áo thun trắng', category: 'top', color: 'Trắng' } },
      { cats: ['bottom'], words: JEANS, want: { name: 'Quần jean ống đứng', category: 'bottom', color: 'Xanh jean' } },
      { cats: ['shoes'], want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
    ],
  },
  {
    id: 'korean',
    name: 'Hàn Quốc nhẹ nhàng',
    style: 'Hàn Quốc',
    description: 'Cardigan hoặc áo len khoác ngoài, áo sáng màu, quần ống rộng, tông màu dịu mắt.',
    tip: 'Phối các màu kem, be, xám nhạt, xanh pastel; giày bệt hoặc sneaker trắng.',
    search: 'korean fashion soft outfit',
    slots: [
      {
        cats: ['outer'],
        words: ['cardigan', 'len', 'det kim', 'blazer', 'mang to', 'trench'],
        want: { name: 'Áo cardigan kem', category: 'outer', color: 'Kem' },
      },
      { cats: ['top'], tone: 'light', want: { name: 'Áo sơ mi trắng', category: 'top', color: 'Trắng' } },
      {
        cats: ['bottom'],
        words: ['ong rong', 'ong suong', 'wide', 'slacks', 'culottes', ...JEANS],
        want: { name: 'Quần ống rộng be', category: 'bottom', color: 'Be' },
      },
      { cats: ['shoes'], words: [...SNEAKERS, 'loafer', 'loafers', 'bet', 'bup be', 'mary jane'], want: { name: 'Giày loafer đen', category: 'shoes', color: 'Đen' } },
    ],
  },
  {
    id: 'vintage',
    name: 'Vintage cổ điển',
    style: 'Vintage',
    description: 'Tông màu đất như nâu, be, xanh rêu, đỏ đô; áo len hoặc sơ mi, quần trung tính và giày da.',
    tip: 'Thêm một món mang dáng cũ: túi da, khăn quàng hay thắt lưng bản to.',
    search: 'vintage outfit earth tones',
    slots: [
      { cats: ['top'], tone: 'earth', want: { name: 'Áo len nâu', category: 'top', color: 'Nâu' } },
      { cats: ['bottom'], tone: 'neutral', want: { name: 'Quần ống suông be', category: 'bottom', color: 'Be' } },
      { cats: ['shoes'], words: LEATHER, want: { name: 'Giày loafer nâu', category: 'shoes', color: 'Nâu' } },
      { cats: ['accessory', 'other'], optional: true },
    ],
  },
  {
    id: 'color-pop',
    name: 'Một điểm nhấn màu',
    style: 'Tối giản',
    description: 'Một chiếc áo màu nổi (đỏ, xanh, vàng…), mọi thứ còn lại trung tính. Cách dễ nhất để bộ đồ có điểm nhấn.',
    tip: 'Món màu nổi nên ở gần mặt (áo, khăn) để sắc mặt tươi hơn.',
    search: 'neutral outfit with pop of color',
    slots: [
      { cats: ['top'], tone: 'bold', want: { name: 'Áo len đỏ đô', category: 'top', color: 'Đỏ đô' } },
      { cats: ['bottom'], tone: 'neutral', want: { name: 'Quần tây đen', category: 'bottom', color: 'Đen' } },
      { cats: ['shoes'], tone: 'neutral', want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
    ],
  },
  {
    id: 'winter',
    name: 'Nhiều lớp mùa lạnh',
    style: 'Mùa lạnh',
    description: 'Áo len bên trong, áo dạ hoặc măng tô bên ngoài, quần tối màu và giày cổ cao.',
    tip: 'Lớp trong mỏng, lớp ngoài dài hơn lớp trong; khăn len vừa ấm vừa tạo điểm nhấn.',
    search: 'winter layering outfit coat',
    slots: [
      {
        cats: ['outer'],
        words: ['mang to', 'da', 'phao', 'trench', 'coat', 'long', 'du', 'blazer'],
        want: { name: 'Áo khoác dạ dáng dài', category: 'outer', color: 'Xám' },
      },
      { cats: ['top'], words: [...KNITS, 'hoodie', 'ni', 'giu nhiet'], want: { name: 'Áo len cổ lọ', category: 'top', color: 'Kem' } },
      { cats: ['bottom'], tone: 'dark', want: { name: 'Quần tây đen', category: 'bottom', color: 'Đen' } },
      { cats: ['shoes'], words: [...LEATHER, 'co cao', ...SNEAKERS], want: { name: 'Giày boot đen', category: 'shoes', color: 'Đen' } },
      { cats: ['other', 'accessory'], words: ['khan'], optional: true },
    ],
  },
  {
    id: 'dress',
    name: 'Váy thanh lịch',
    style: 'Nữ tính',
    description: 'Một chiếc váy liền hoặc chân váy, khoác thêm blazer hay cardigan, giày gọn và túi nhỏ.',
    tip: 'Váy họa tiết thì áo khoác trơn; váy trơn thì túi hoặc giày có thể nổi bật hơn.',
    search: 'elegant dress outfit',
    slots: [
      { cats: ['dress'], want: { name: 'Váy midi đen', category: 'dress', color: 'Đen' } },
      { cats: ['outer'], words: ['blazer', 'cardigan', 'vest', 'len'], optional: true },
      { cats: ['shoes'], words: [...FLATS, 'loafer', 'giay da', 'da'], want: { name: 'Giày cao gót be', category: 'shoes', color: 'Be' } },
      { cats: ['accessory'], optional: true },
    ],
  },
  {
    id: 'dress-sneaker',
    name: 'Váy và sneaker',
    style: 'Nữ tính',
    description: 'Váy đi cùng giày thể thao, thêm áo khoác jean: nữ tính mà vẫn năng động cho ngày đi dạo.',
    tip: 'Chọn sneaker trắng hoặc kem để không lấn át chiếc váy.',
    search: 'dress with sneakers outfit',
    slots: [
      { cats: ['dress'], want: { name: 'Váy hoa nhí', category: 'dress', color: 'Hoa nhí' } },
      { cats: ['shoes'], words: SNEAKERS, want: { name: 'Giày sneaker trắng', category: 'shoes', color: 'Trắng' } },
      { cats: ['outer'], words: [...JEANS, 'cardigan', 'bomber'], optional: true },
      { cats: ['accessory'], optional: true },
    ],
  },
  {
    id: 'summer',
    name: 'Mùa hè mát mẻ',
    style: 'Mùa hè',
    description: 'Áo sáng màu, quần short và sandal: gọn nhẹ cho ngày nắng hay chuyến đi biển.',
    tip: 'Ưu tiên vải lanh, cotton và màu sáng cho bớt nóng.',
    search: 'summer outfit shorts',
    slots: [
      { cats: ['top'], tone: 'light', want: { name: 'Áo sơ mi lanh trắng', category: 'top', color: 'Trắng' } },
      {
        cats: ['bottom'],
        words: ['short', 'shorts', 'sooc', 'soc', 'dui', 'lung', 'ngan'],
        want: { name: 'Quần short kaki', category: 'bottom', color: 'Kaki' },
      },
      {
        cats: ['shoes'],
        words: ['sandal', 'sandals', 'xang dan', 'dep', 'slip', 'luoi', ...SNEAKERS],
        want: { name: 'Dép sandal nâu', category: 'shoes', color: 'Nâu' },
      },
      { cats: ['accessory'], words: ['mu', 'non', 'kinh', 'coi'], optional: true },
    ],
  },
  {
    id: 'sporty',
    name: 'Thể thao khỏe khoắn',
    style: 'Thể thao',
    description: 'Áo thun hoặc áo thể thao, quần jogger hay short, giày chạy bộ: cho buổi tập hay ngày cuối tuần.',
    tip: 'Chọn vải thấm hút mồ hôi, phối 2–3 màu cùng tông với giày.',
    search: 'athleisure outfit',
    slots: [
      { cats: ['top'], words: [...TOPS, 'the thao', 'tank', 'ba lo', 'hoodie'], want: { name: 'Áo thun thể thao đen', category: 'top', color: 'Đen' } },
      {
        cats: ['bottom'],
        words: ['jogger', 'the thao', 'short', 'shorts', 'legging', 'ni', 'gym'],
        want: { name: 'Quần jogger xám', category: 'bottom', color: 'Xám' },
      },
      { cats: ['shoes'], words: [...SNEAKERS, 'chay', 'running'], want: { name: 'Giày chạy bộ trắng', category: 'shoes', color: 'Trắng' } },
    ],
  },
]

// "Áo sơ-mi Trắng" -> " ao so mi trang " (có dấu cách hai đầu để so cả cụm từ)
function wordsOf(text) {
  return ` ${plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')} `
}

const EARTH = ['brown', 'camel', 'beige', 'khaki', 'olive', 'cream', 'burgundy', 'mustard', 'orange']

// Màu có hợp không: true / false, hoặc null nếu món chưa ghi màu (không rõ)
function toneFits(tone, color) {
  if (!tone) return true
  if (!color) return null
  const lum = luminance(color.hex)
  switch (tone) {
    case 'light':
      return !color.multi && lum >= 0.4
    case 'dark':
      return !color.multi && lum <= 0.13
    case 'neutral':
      return color.neutral
    case 'bold':
      return !color.neutral
    case 'earth':
      return !color.multi && EARTH.includes(color.key.split(':')[0])
    default:
      return true
  }
}

/**
 * Khớp một công thức với tủ đồ.
 * Trả về { formula, pieces, missing, complete }
 *   pieces:  [{ role, item, color }] các món tìm được, xếp sẵn để bày
 *   missing: các chỗ bắt buộc chưa có món (slot.want là món gợi ý mua)
 */
export function matchFormula(formula, items) {
  const used = new Set()
  const found = []
  const missing = []

  for (const slot of formula.slots) {
    const candidates = items
      .filter((item) => !used.has(item.id) && slot.cats.includes(item.category))
      .filter((item) => !slot.words || slot.words.some((w) => wordsOf(item.name).includes(` ${w} `)))
      .map((item) => ({ item, fit: toneFits(slot.tone, parseColor(item.color)) }))
      .filter((c) => c.fit !== false)
      // Ưu tiên món chắc chắn hợp màu, rồi tới món lâu chưa mặc (để tủ đồ được dùng đều)
      .sort((a, b) => {
        if (a.fit !== b.fit) return a.fit ? -1 : 1
        return (lastWornDay(a.item) ?? '').localeCompare(lastWornDay(b.item) ?? '')
      })

    if (candidates.length > 0) {
      used.add(candidates[0].item.id)
      found.push(candidates[0].item)
    } else if (!slot.optional) {
      missing.push(slot)
    }
  }

  const pieces = sortForLook(found).map((item) => ({ role: item.category, item, color: parseColor(item.color) }))
  return { formula, pieces, missing, complete: missing.length === 0 }
}

// Tìm ý tưởng trên Pinterest (mở ở thẻ mới)
export function pinterestUrl(query) {
  return `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(query)}`
}
