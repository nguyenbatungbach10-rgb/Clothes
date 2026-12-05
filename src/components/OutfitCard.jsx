import { useMemo, useState } from 'react'
import { swatchBackground } from '../colors.js'
import { dbErrorMessage, getCategory, setWorn } from '../items.js'
import { deleteLook, lookKey, saveLook } from '../looks.js'
import { formatDay, suggestOutfit } from '../outfit.js'
import { dayKey, wornOn } from '../wear.js'
import ClosetArt from './ClosetArt.jsx'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, HangerIcon, HeartIcon, ShuffleIcon } from './Icons.jsx'

// Khung "Gợi ý hôm nay": một bộ đồ phối từ chính tủ của bạn, bấm để đổi bộ khác
function OutfitCard({ uid, items, looks, onToast }) {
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

  // Bộ đang xem đã có trong lookbook chưa
  const ids = outfit?.pieces.map((p) => p.item.id) ?? []
  const savedLook = outfit
    ? looks?.find((look) => Array.isArray(look.itemIds) && lookKey(look.itemIds) === lookKey(ids))
    : null

  // Bấm ♡: lưu bộ này vào lookbook; bấm lần nữa thì bỏ ra
  function toggleSave() {
    const action = savedLook ? deleteLook(uid, savedLook.id) : saveLook(uid, ids)
    onToast(savedLook ? 'Đã bỏ bộ này khỏi lookbook' : 'Đã lưu bộ này vào lookbook')
    action.catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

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
            <FlatLay key={outfit.key} className="look-svg" pieces={outfit.pieces} />
            {/* Nút trái tim ở góc ảnh, như nút "yêu thích" trên các trang thời trang */}
            <button
              type="button"
              className="look-save"
              aria-pressed={Boolean(savedLook)}
              aria-label="Lưu vào lookbook"
              title={savedLook ? 'Đã lưu vào lookbook (bấm để bỏ)' : 'Lưu vào lookbook'}
              onClick={toggleSave}
              disabled={looks === null}
            >
              <HeartIcon size={20} />
            </button>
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
