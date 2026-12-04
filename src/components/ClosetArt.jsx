import { parseColor } from '../colors.js'
import { GarmentShape } from './Garment.jsx'

// Hình minh họa: thanh treo đồ, móc áo và vài món đồ, như một góc tủ trong cửa hàng.
// variant="full": có đồ (màn hình đăng nhập); variant="empty": chỉ có móc trống.

const RAIL_Y = 40
const FLOOR_Y = 300
const SCALE = 1.25

const HANGING = [
  { category: 'outer', color: 'Xanh navy', x: 92 },
  { category: 'top', color: 'Trắng', x: 180 },
  { category: 'dress', color: 'Đen', x: 262 },
  { category: 'bottom', color: 'Be', x: 346 },
  { category: 'top', color: 'Xanh nhạt', x: 430 },
]

// Móc áo (toạ độ theo khung 100 × 100 của món đồ). Đầu móc cong ở y ≈ -3.
function Hanger({ clip = false }) {
  return (
    <g className="art-hanger" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M50 12V3C50 -3 58 -3 58 3" strokeWidth="2.2" />
      {clip ? <path d="M30 10H70" strokeWidth="3" /> : <path d="M50 12L24 21H76Z" strokeWidth="2.2" />}
    </g>
  )
}

function hangAt(x, scale = SCALE) {
  // Đặt món đồ sao cho đầu móc (y = -3) chạm thanh treo
  return `translate(${x - 50 * scale} ${RAIL_Y + 3 * scale}) scale(${scale})`
}

function ClosetArt({ variant = 'full', className = '' }) {
  const empty = variant === 'empty'

  return (
    <svg
      className={`closet-art ${className}`}
      viewBox={empty ? '0 0 520 190' : '0 0 520 330'}
      role="img"
      aria-label={empty ? 'Thanh treo đồ còn trống' : 'Thanh treo đồ với vài món quần áo'}
    >
      {/* Thanh treo */}
      <path className="art-rail" d={`M24 ${RAIL_Y}H496`} strokeWidth="4" strokeLinecap="round" />
      <circle className="art-rail-end" cx="24" cy={RAIL_Y} r="6" />
      <circle className="art-rail-end" cx="496" cy={RAIL_Y} r="6" />

      {empty
        ? [130, 220, 310, 400].map((x) => (
            <g key={x} transform={hangAt(x)}>
              <Hanger />
            </g>
          ))
        : HANGING.map((g, i) => (
            <g key={i} transform={hangAt(g.x)}>
              <Hanger clip={g.category === 'bottom'} />
              <GarmentShape category={g.category} color={parseColor(g.color)} />
            </g>
          ))}

      {!empty && (
        <>
          {/* Sàn, bóng đổ, túi và giày */}
          <path className="art-floor" d={`M24 ${FLOOR_Y}H496`} strokeWidth="1.5" />
          <ellipse className="art-shadow" cx="120" cy={FLOOR_Y} rx="52" ry="5" />
          <ellipse className="art-shadow" cx="392" cy={FLOOR_Y} rx="66" ry="5" />
          <g transform={`translate(66 ${FLOOR_Y - 86 * 1.08}) scale(1.08)`}>
            <GarmentShape category="accessory" color={parseColor('Nâu bò')} />
          </g>
          <g transform={`translate(346 ${FLOOR_Y - 71 * 1.05 - 4}) scale(1.05)`} opacity="0.85">
            <GarmentShape category="shoes" color={parseColor('Xám nhạt')} />
          </g>
          <g transform={`translate(330 ${FLOOR_Y - 71 * 1.05}) scale(1.05)`}>
            <GarmentShape category="shoes" color={parseColor('Trắng')} />
          </g>
        </>
      )}
    </svg>
  )
}

export default ClosetArt
