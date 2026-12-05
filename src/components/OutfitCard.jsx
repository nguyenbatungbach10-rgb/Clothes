import { useMemo, useState } from 'react'
import { swatchBackground } from '../colors.js'
import { dbErrorMessage, getCategory, setWorn } from '../items.js'
import { deleteLook, lookKey, saveLook } from '../looks.js'
import { formatDay, suggestOutfit } from '../outfit.js'
import { useToday } from '../useToday.js'
import { parseDayKey, wornOn } from '../wear.js'
import { describeWeather, isRainy, useWeather, weatherTip } from '../weather.js'
import ClosetArt from './ClosetArt.jsx'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, HangerIcon, HeartIcon, PinIcon, ShuffleIcon, ThermometerIcon, UmbrellaIcon, WeatherIcon } from './Icons.jsx'
import PlaceSheet from './PlaceSheet.jsx'

// Khung "Gợi ý hôm nay": một bộ đồ phối từ chính tủ của bạn, bấm để đổi bộ khác
function OutfitCard({ uid, items, looks, onToast }) {
  const todayKey = useToday() // sang ngày mới thì tự đổi sang bộ gợi ý của ngày mới
  const today = useMemo(() => parseDayKey(todayKey), [todayKey])
  // Số lần bấm "Đổi bộ khác", tính riêng cho từng ngày
  const [shuffled, setShuffled] = useState({ day: todayKey, attempt: 0 })
  const attempt = shuffled.day === todayKey ? shuffled.attempt : 0
  const { place, weather, status: weatherStatus, choosePlace } = useWeather(todayKey)
  const [placeOpen, setPlaceOpen] = useState(false)
  const outfit = useMemo(
    () => (items ? suggestOutfit(items, { date: today, attempt, weather }) : null),
    [items, today, attempt, weather],
  )
  const tip = weather ? weatherTip(weather) : null

  // Đổi sang bộ khác (bỏ qua nếu ra lại đúng bộ đang xem)
  function shuffle() {
    for (let next = attempt + 1; next <= attempt + 12; next++) {
      const candidate = suggestOutfit(items, { date: today, attempt: next, weather })
      if (candidate && candidate.key !== outfit?.key) {
        setShuffled({ day: todayKey, attempt: next })
        return
      }
    }
    // Tủ còn ít đồ, chỉ ghép được đúng bộ này
    onToast('Chưa ghép được bộ nào khác. Thêm vài món nữa để có nhiều cách phối hơn.')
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

      {outfit && (
        <WeatherChip
          status={weatherStatus}
          place={place}
          weather={weather}
          onOpen={() => setPlaceOpen(true)}
          onRetry={() => choosePlace(place)}
        />
      )}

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
          {tip && (
            <p className="look-tip">
              {isRainy(weather) ? <UmbrellaIcon size={18} /> : <ThermometerIcon size={18} />}
              {tip}
            </p>
          )}
          <button type="button" className="wear-toggle look-wear" aria-pressed={wornAll} onClick={toggleWear}>
            {wornAll ? <CheckIcon size={18} /> : <HangerIcon size={18} />}
            {wornAll ? 'Đã mặc bộ này hôm nay' : 'Mặc bộ này hôm nay'}
          </button>
        </>
      )}

      <PlaceSheet open={placeOpen} place={place} onChoose={choosePlace} onClose={() => setPlaceOpen(false)} />
    </article>
  )
}

// Dòng thời tiết dưới ngày: chưa chọn nơi thì mời chọn, có rồi thì hiện nhiệt độ (bấm để đổi nơi)
function WeatherChip({ status, place, weather, onOpen, onRetry }) {
  if (status === 'off') {
    return (
      <button type="button" className="weather-chip is-off" onClick={onOpen}>
        <WeatherIcon kind="cloud-sun" size={18} />
        Thêm thời tiết để gợi ý hợp hơn
      </button>
    )
  }
  if (status === 'loading') {
    return (
      <p className="weather-chip is-loading" role="status">
        <WeatherIcon kind="cloud" size={18} />
        Đang xem thời tiết {place.name}…
      </p>
    )
  }
  if (status === 'error') {
    return (
      <button type="button" className="weather-chip is-off" onClick={onRetry}>
        <WeatherIcon kind="cloud" size={18} />
        Chưa tải được thời tiết. Bấm để thử lại
      </button>
    )
  }
  const { label, icon } = describeWeather(weather.code)
  return (
    <button
      type="button"
      className="weather-chip"
      onClick={onOpen}
      aria-label={`Thời tiết ${place.name}: ${weather.temp} độ, ${label}, từ ${weather.min} đến ${weather.max} độ. Bấm để đổi nơi`}
    >
      <WeatherIcon kind={icon} size={20} />
      <b>{weather.temp}°</b>
      <span className="weather-label">
        {label} · {weather.min}–{weather.max}°
      </span>
      <span className="weather-place">
        <PinIcon size={14} />
        {place.name}
      </span>
    </button>
  )
}

export default OutfitCard
