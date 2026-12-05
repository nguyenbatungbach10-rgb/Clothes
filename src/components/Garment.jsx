import { useId } from 'react'
import { luminance, mix } from '../colors.js'

// Hình vẽ từng loại đồ, trên khung 100 × 100.
// "body" là dáng món đồ (tô màu), "details" là đường may, cổ áo, túi… (nét mảnh).
const SHAPES = {
  top: {
    body: 'M36 13C40 19 60 19 64 13L80 20L93 38L81 46L72 39V88H28V39L19 46L7 38L20 20Z',
    details: ['M36 13C39 23 61 23 64 13', 'M28 82H72'],
  },
  bottom: {
    body: 'M27 12H73L79 90H56L50 38L44 90H21Z',
    details: ['M27.6 20H72.4', 'M50 20V33', 'M31 20C33 26 36 28 40 28', 'M69 20C67 26 64 28 60 28'],
  },
  dress: {
    body: 'M39 8H43L45 23Q50 28 55 23L57 8H61L64 30C61 35 61 38 64 41L82 91H18L36 41C39 38 39 35 36 30Z',
    details: ['M36.5 40.5Q50 44 63.5 40.5', 'M43 58L38 88', 'M57 58L62 88'],
  },
  outer: {
    body: 'M38 10L50 25L62 10L75 15L87 33L91 82L79 84L74 47V93H26V47L21 84L9 82L13 33L25 15Z',
    details: ['M50 25V93', 'M38 10L43 37L50 25', 'M62 10L57 37L50 25', 'M31 70H41', 'M59 70H69'],
  },
  shoes: {
    body: 'M7 64C7 54 11 48 18 46L33 42C37 36 43 32 50 34L58 41C68 45 80 49 88 53C93 56 94 61 93 66V71H7Z',
    details: ['M7 63H93', 'M41 40L47 46', 'M47 37L53 43'],
  },
  accessory: {
    handle: 'M36 40V32C36 22 42 17 50 17C58 17 64 22 64 32V40',
    body: 'M20 40H80L86 86H14Z',
    details: ['M46 50H54V57H46Z'],
  },
  other: {
    body: 'M18 34L50 20L82 34V72L50 86L18 72Z',
    details: ['M18 34L50 48L82 34', 'M50 48V86'],
  },
}

// Màu của món chưa ghi màu (hoặc màu lạ chưa nhận ra)
const NEUTRAL = '#d8d4cd'

function shapeOf(category) {
  return SHAPES[category] ?? SHAPES.other
}

// Phần thân hình vẽ. Dùng chung cho thẻ món đồ, khung xem trước và hình minh họa.
// color: kết quả của parseColor() (hoặc null)
// shadow: thêm bóng đổ phẳng (khi bày đồ trên mặt phẳng, kiểu flat-lay)
// ghost: chỉ vẽ viền nét đứt (món còn thiếu trong công thức phối)
export function GarmentShape({ category, color, patternId, shadow = false, ghost = false }) {
  const shape = shapeOf(category)
  if (ghost) {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round">
        {shape.handle && <path d={shape.handle} vectorEffect="non-scaling-stroke" />}
        <path d={shape.body} vectorEffect="non-scaling-stroke" />
      </g>
    )
  }
  const base = color?.hex ?? NEUTRAL
  // Viền tối hơn màu áo; áo màu rất tối thì viền sáng hơn, để nhìn rõ trên nền tối
  const outline = luminance(base) < 0.06 ? mix(base, '#ffffff', 0.32) : mix(base, '#000000', 0.3)
  const striped = color?.multi && patternId
  const fill = striped ? `url(#${patternId})` : base
  const stripe = 12 / (color?.hexes.length || 1)

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {striped && (
        <defs>
          <pattern
            id={patternId}
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            {color.hexes.map((hex, i) => (
              <rect key={i} x={i * stripe} width={stripe} height="12" fill={hex} />
            ))}
          </pattern>
        </defs>
      )}
      {shadow && (
        <g transform="translate(3 4)" opacity="0.14">
          {shape.handle && <path d={shape.handle} fill="none" stroke="#2b1d12" strokeWidth="6" />}
          <path d={shape.body} fill="#2b1d12" />
        </g>
      )}
      {shape.handle && (
        <>
          <path d={shape.handle} fill="none" stroke={outline} strokeWidth="8" />
          <path d={shape.handle} fill="none" stroke={base} strokeWidth="5" />
        </>
      )}
      <path
        d={shape.body}
        fill={fill}
        stroke={outline}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      {shape.details.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={outline}
          strokeOpacity="0.6"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  )
}

// Món đồ tô màu, ví dụ trong thẻ món đồ
export function Garment({ category, color, className }) {
  const patternId = 'stripes' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <GarmentShape category={category} color={color} patternId={patternId} />
    </svg>
  )
}

// Biểu tượng nét mảnh của từng loại (nút lọc, chọn loại)
export function CategoryIcon({ category, size = 20 }) {
  const shape = shapeOf(category)
  return (
    <svg
      width={size}
      height={size}
      viewBox="4 4 92 92"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shape.handle && <path d={shape.handle} vectorEffect="non-scaling-stroke" />}
      <path d={shape.body} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
