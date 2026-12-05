import { useMemo, useState } from 'react'
import { swatchBackground } from '../colors.js'
import { dbErrorMessage, getCategory, setWorn } from '../items.js'
import { formatDay, suggestOutfit } from '../outfit.js'
import { dayKey, wornOn } from '../wear.js'
import ClosetArt from './ClosetArt.jsx'
import { GarmentShape } from './Garment.jsx'
import { CheckIcon, HangerIcon, ShuffleIcon } from './Icons.jsx'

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

// Khung "Gợi ý hôm nay": một bộ đồ phối từ chính tủ của bạn, bấm để đổi bộ khác
function OutfitCard({ uid, items, onToast }) {
  const [today] = useState(() => new Date())
  const [attempt, setAttempt] = useState(0)
  const outfit = useMemo(
    () => (items ? suggestOutfit(items, { date: today, attempt }) : null),
    [items, today, attempt],
  )

  // Đổi sang bộ khác (bỏ qua nếu ra lại đúng bộ đang xem)
  function shuffle() {
    let next = attempt + 1
    for (let k = 0; k < 8; k++) {
      const candidate = suggestOutfit(items, { date: today, attempt: next })
      if (!candidate || candidate.key !== outfit?.key) break
      next++
    }
    setAttempt(next)
  }

  const roles = outfit?.pieces.map((p) => p.role) ?? []

  // Đã bấm "Mặc bộ này" hôm nay chưa (tất cả các món trong bộ đều đã ghi là mặc hôm nay)
  const todayKey = dayKey(today)
  const wornAll = Boolean(outfit?.pieces.every((p) => wornOn(p.item, todayKey)))

  // Bấm lần nữa thì bỏ đánh dấu
  function toggleWear() {
    const worn = !wornAll
    onToast(worn ? 'Đã ghi lại: hôm nay mặc bộ này' : 'Đã bỏ đánh dấu bộ này')
    setWorn(
      uid,
      outfit.pieces.map((p) => p.item),
      todayKey,
      worn,
    ).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  return (
    <article className="look" aria-labelledby="look-title">
      <header className="look-head">
        <div>
          <h2 id="look-title" className="kicker">
            Gợi ý hôm nay
          </h2>
          <p className="look-date">{formatDay(today)}</p>
        </div>
        {outfit && (
          <button type="button" className="look-shuffle" onClick={shuffle}>
            <ShuffleIcon size={18} />
            Đổi bộ khác
          </button>
        )}
      </header>

      <div className="look-stage linen">
        {items === null ? (
          <div className="look-loading" />
        ) : outfit ? (
          <>
            <span className="look-no">Look {String(attempt + 1).padStart(2, '0')}</span>
            <svg
              key={outfit.key}
              className="look-svg"
              viewBox="0 0 480 380"
              role="img"
              aria-label={`Bộ đồ gợi ý: ${outfit.pieces.map((p) => p.item.name).join(', ')}`}
            >
              {outfit.pieces.map((p, i) => {
                const { x, y, s, r } = placement(p.role, roles)
                return (
                  <g key={p.item.id} transform={`translate(${x} ${y}) rotate(${r} ${50 * s} ${50 * s}) scale(${s})`}>
                    {p.item.photo ? (
                      <PhotoPrint photo={p.item.photo} />
                    ) : (
                      <GarmentShape
                        category={p.item.category}
                        color={p.color}
                        patternId={`look-stripes-${i}`}
                        shadow
                      />
                    )}
                  </g>
                )
              })}
            </svg>
          </>
        ) : (
          <div className="look-empty">
            <ClosetArt variant="empty" />
            <p>Thêm ít nhất 1 áo và 1 quần, hoặc 1 chiếc váy, để nhận gợi ý phối đồ mỗi ngày.</p>
          </div>
        )}
      </div>

      {outfit && (
        <>
          <ul className="look-pieces">
            {outfit.pieces.map((p) => (
              <li key={p.item.id}>
                <span
                  className={p.color ? 'swatch' : 'swatch swatch-empty'}
                  style={{ background: swatchBackground(p.color) }}
                />
                <span className="look-piece-name">{p.item.name}</span>
                <span className="look-piece-cat">{getCategory(p.item.category).label}</span>
              </li>
            ))}
          </ul>
          <p className="look-note">{outfit.note}</p>
          <button type="button" className="wear-toggle look-wear" aria-pressed={wornAll} onClick={toggleWear}>
            {wornAll ? <CheckIcon size={18} /> : <HangerIcon size={18} />}
            {wornAll ? 'Đã mặc bộ này hôm nay' : 'Mặc bộ này hôm nay'}
          </button>
        </>
      )}
    </article>
  )
}

export default OutfitCard
