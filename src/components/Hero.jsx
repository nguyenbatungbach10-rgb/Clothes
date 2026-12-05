import { formatMonth, seasonOf } from '../outfit.js'
import OutfitCard from './OutfitCard.jsx'

// Phần đầu màn hình chính, như trang bìa tạp chí: tiêu đề lớn, số liệu,
// ghi chú phối đồ, và bên cạnh là bộ đồ gợi ý hôm nay
function Hero({ uid, items, looks, summary, insight, failed, onToast }) {
  const season = seasonOf()
  const loading = summary === null
  const kinds = summary ? Object.keys(summary.byCategory).length : null

  let note = insight
  if (failed) note = 'Chưa tải được tủ đồ. Kiểm tra lại kết nối rồi tải lại trang.'
  else if (!loading && !note) {
    if (summary.total === 0) note = 'Tủ đồ đang chờ món đầu tiên. Thêm vài món để nhận gợi ý phối đồ mỗi ngày.'
    else if (summary.total < 3) note = 'Thêm vài món nữa để xem tủ đồ của bạn thiên về màu nào.'
    else note = 'Bấm “Đổi bộ khác” để xem thêm những cách phối từ chính tủ đồ của bạn.'
  }

  return (
    <section className="hero pat pat-houndstooth">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="kicker kicker-hero">
            {formatMonth()}
            <span className="kicker-sep" aria-hidden="true" />
            {season.label}
          </p>
          <h1 className="hero-title">
            Tủ đồ <em>của tôi</em>
          </h1>

          <dl className="stats">
            <Stat value={summary?.total} label="món đồ" />
            <Stat value={summary?.colors.length} label="màu sắc" />
            <Stat value={kinds} label="loại đồ" />
          </dl>

          {note && (
            <figure className="note">
              <blockquote>{note}</blockquote>
              <figcaption>Ghi chú phối đồ</figcaption>
            </figure>
          )}
        </div>

        <OutfitCard uid={uid} items={items} looks={looks} onToast={onToast} />
      </div>
    </section>
  )
}

function Stat({ value, label }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value ?? '–'}</dd>
    </div>
  )
}

export default Hero
