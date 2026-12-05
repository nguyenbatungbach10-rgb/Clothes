import { dbErrorMessage, setWorn } from '../items.js'
import { deleteLook, piecesOf } from '../looks.js'
import { dayKey, formatDayKey, wornOn } from '../wear.js'
import { SectionHead } from './Decor.jsx'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, HangerIcon, HeartIcon, SparkIcon, TrashIcon } from './Icons.jsx'

// Lookbook: các bộ phối bạn đã lưu (từ thẻ "Gợi ý hôm nay" hoặc tự phối), để mặc lại sau
function Lookbook({ uid, items, looks, error, onBuild, onToast }) {
  if (!items || items.length === 0) return null

  let content
  if (error) {
    content = <p className="lookbook-empty">Chưa tải được lookbook. {dbErrorMessage(error)}</p>
  } else if (looks === null) {
    return null // đang tải
  } else {
    // Bỏ qua những bộ mà các món đều đã bị xóa khỏi tủ
    const shown = looks
      .map((look, i) => ({ look, number: looks.length - i, pieces: piecesOf(look, items) }))
      .filter((entry) => entry.pieces.length > 0)

    content =
      shown.length === 0 ? (
        <p className="lookbook-empty">
          <HeartIcon size={18} />
          Thấy bộ gợi ý nào ưng ý, bấm nút trái tim ở thẻ “Gợi ý hôm nay” để lưu vào đây. Hoặc bấm “Tự phối” để
          tự chọn từng món.
        </p>
      ) : (
        <ul className="lookbook">
          {shown.map((entry) => (
            <LookCard key={entry.look.id} uid={uid} {...entry} onToast={onToast} />
          ))}
        </ul>
      )
  }

  const count = looks?.length ? `${looks.length} bộ đã lưu` : null
  return (
    <section className="section" aria-labelledby="lookbook-title">
      <SectionHead title={<span id="lookbook-title">Lookbook</span>} aside={count}>
        <button type="button" className="btn btn-secondary btn-sm lookbook-build" onClick={onBuild}>
          <SparkIcon size={18} />
          Tự phối
        </button>
      </SectionHead>
      {content}
    </section>
  )
}

function LookCard({ uid, look, number, pieces, onToast }) {
  const today = dayKey()
  const wornAll = pieces.every((p) => wornOn(p.item, today))
  const saved = look.createdAt?.toDate?.()

  function toggleWear() {
    const worn = !wornAll
    onToast(worn ? 'Đã ghi lại: hôm nay mặc bộ này' : 'Đã bỏ đánh dấu bộ này')
    setWorn(
      uid,
      pieces.map((p) => p.item),
      today,
      worn,
    ).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  function remove() {
    onToast('Đã bỏ bộ này khỏi lookbook')
    deleteLook(uid, look.id).catch((err) => {
      console.error(err)
      onToast(dbErrorMessage(err), 'error')
    })
  }

  return (
    <li className="lookbook-card">
      <div className="lookbook-stage linen">
        <span className="look-no">Look {String(number).padStart(2, '0')}</span>
        <FlatLay className="lookbook-svg" pieces={pieces} />
      </div>
      <p className="lookbook-names">{pieces.map((p) => p.item.name).join(' · ')}</p>
      <p className="lookbook-meta">{saved ? `Lưu ngày ${formatDayKey(dayKey(saved))}` : 'Vừa lưu'}</p>
      <div className="lookbook-actions">
        <button type="button" className="wear-toggle" aria-pressed={wornAll} onClick={toggleWear}>
          {wornAll ? <CheckIcon size={18} /> : <HangerIcon size={18} />}
          {wornAll ? 'Đã mặc hôm nay' : 'Mặc bộ này hôm nay'}
        </button>
        <button
          type="button"
          className="icon-btn lookbook-remove"
          aria-label="Bỏ khỏi lookbook"
          title="Bỏ khỏi lookbook"
          onClick={remove}
        >
          <TrashIcon size={18} />
        </button>
      </div>
    </li>
  )
}

export default Lookbook
