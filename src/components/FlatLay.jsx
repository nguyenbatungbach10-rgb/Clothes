import { useId } from 'react'
import { GarmentShape } from './Garment.jsx'

// Vị trí từng món khi bày trên mặt phẳng (khung 480 × 380), hơi nghiêng như ảnh flat-lay
function placement(role, roles) {
  const hasOuter = roles.includes('outer')
  switch (role) {
    case 'outer':
      return { x: 28, y: 50, s: 1.75, r: -7 }
    case 'top':
      return hasOuter ? { x: 128, y: 28, s: 1.55, r: 5 } : { x: 60, y: 34, s: 1.75, r: -4 }
    case 'bottom':
      return { x: 238, y: 100, s: 2.2, r: -3 }
    case 'dress':
      return hasOuter ? { x: 196, y: 36, s: 2.6, r: 3 } : { x: 118, y: 26, s: 2.75, r: -2 }
    case 'shoes':
      return { x: 34, y: 256, s: 1.35, r: -6 }
    case 'other':
      return { x: 196, y: 262, s: 1.1, r: 6 } // khăn, mũ… (chỉ có khi tự phối)
    default:
      return { x: 356, y: 20, s: 1.05, r: 8 } // phụ kiện
  }
}

// Món có ảnh chụp: bày như một tấm ảnh in viền trắng (khung 100 × 100, nhỏ hơn hình vẽ một chút)
function PhotoPrint({ photo }) {
  return (
    <g transform="translate(10 10) scale(0.8)">
      <rect x="5" y="7" width="96" height="96" fill="#000" opacity="0.14" />
      <rect x="2" y="2" width="96" height="96" fill="#fffdf9" />
      <image href={photo} x="7" y="7" width="86" height="86" preserveAspectRatio="xMidYMid slice" />
    </g>
  )
}

// Bày một bộ đồ trên mặt phẳng. pieces: [{ role, item, color }]
// Món còn thiếu (công thức phối): { role, ghost: true }, vẽ bằng nét đứt.
// Dùng cho thẻ "Gợi ý hôm nay", các bộ trong lookbook và khung "Tự phối đồ".
function FlatLay({ pieces, className }) {
  const prefix = 'lay' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const roles = pieces.map((p) => p.role)
  const names = pieces.filter((p) => p.item).map((p) => p.item.name)

  return (
    <svg
      className={className}
      viewBox="0 0 480 380"
      role="img"
      aria-label={names.length ? `Bộ đồ: ${names.join(', ')}` : 'Bộ đồ còn trống'}
    >
      {pieces.map((p, i) => {
        const { x, y, s, r } = placement(p.role, roles)
        return (
          <g
            key={p.item?.id ?? `ghost-${p.role}`}
            className={p.ghost ? 'flatlay-ghost' : undefined}
            transform={`translate(${x} ${y}) rotate(${r} ${50 * s} ${50 * s}) scale(${s})`}
          >
            {p.ghost ? (
              <GarmentShape category={p.role} ghost />
            ) : p.item.photo ? (
              <PhotoPrint photo={p.item.photo} />
            ) : (
              <GarmentShape category={p.item.category} color={p.color} patternId={`${prefix}-${i}`} shadow />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export default FlatLay
