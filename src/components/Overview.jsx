import { swatchBackground } from '../colors.js'
import { SparkIcon } from './Icons.jsx'

const MAX_SWATCHES = 6

// Phần đầu màn hình chính: tiêu đề, số món, nhận xét và bảng màu của tủ đồ
function Overview({ summary, insight, failed = false }) {
  const loading = summary === null

  return (
    <section className="overview" aria-labelledby="overview-title">
      <div className="overview-head">
        <h1 id="overview-title" className="page-title">
          Tủ đồ của tôi
        </h1>
        <p className="overview-sub">
          {loading ? (
            failed ? 'Chưa tải được tủ đồ' : 'Đang mở tủ đồ…'
          ) : (
            <>
              <strong className="count">{summary.total}</strong> món đồ
              {summary.colors.length > 0 && <>, {summary.colors.length} màu</>}
            </>
          )}
        </p>
        {insight && (
          <p className="insight">
            <SparkIcon size={18} />
            <span>{insight}</span>
          </p>
        )}
      </div>

      {!loading && summary.colors.length > 0 && <Palette summary={summary} />}
    </section>
  )
}

// Dải màu: mỗi đoạn là một màu có trong tủ, dài theo số món
function Palette({ summary }) {
  const shown = summary.colors.slice(0, MAX_SWATCHES)
  const rest = summary.colors.slice(MAX_SWATCHES).reduce((n, g) => n + g.count, 0)
  const parts = rest > 0 ? [...shown, { key: 'rest', label: 'Màu khác', count: rest }] : shown
  const description = parts.map((p) => `${p.label}: ${p.count} món`).join(', ')

  return (
    <div className="palette">
      <h2 className="palette-title">Bảng màu</h2>
      <div className="palette-bar" role="img" aria-label={`Bảng màu tủ đồ. ${description}`}>
        {parts.map((p) => (
          <span
            key={p.key}
            className={p.color ? 'palette-seg' : 'palette-seg palette-seg-rest'}
            style={{ flexGrow: p.count, background: p.color ? swatchBackground(p.color) : undefined }}
            title={`${p.label}: ${p.count} món`}
          />
        ))}
      </div>
      <ul className="palette-legend">
        {parts.map((p) => (
          <li key={p.key}>
            <span
              className={p.color ? 'swatch' : 'swatch swatch-rest'}
              style={{ background: p.color ? swatchBackground(p.color) : undefined }}
            />
            {p.label}
            <span className="legend-count">{p.count}</span>
          </li>
        ))}
      </ul>
      {summary.noColor > 0 && <p className="palette-note">{summary.noColor} món chưa ghi màu</p>}
    </div>
  )
}

export default Overview
