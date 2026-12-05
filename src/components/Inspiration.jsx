import { useMemo, useState } from 'react'
import { FORMULAS, matchFormula, pinterestUrl } from '../formulas.js'
import { wishKey } from '../wishlist.js'
import { SectionHead } from './Decor.jsx'
import FlatLay from './FlatLay.jsx'
import { CheckIcon, ExternalIcon, PlusIcon, SparkIcon } from './Icons.jsx'

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ready', label: 'Đủ đồ' },
  { id: 'missing', label: 'Còn thiếu' },
]

// Mục "Cảm hứng": các công thức phối đồ để bắt chước, tự khớp với tủ đồ của bạn.
// children: phần hiện ở cuối mục (bảng ảnh mẫu của bạn).
// wishlist: danh sách cần mua (null = đang tải), onWish(món, lý do): thêm món còn thiếu vào danh sách đó.
function Inspiration({ items, wishlist, onTry, onWish, children }) {
  const [filter, setFilter] = useState('all')
  const wished = useMemo(() => (wishlist ? new Set(wishlist.map(wishKey)) : null), [wishlist])

  // Công thức đủ đồ lên trước, rồi tới công thức thiếu ít món
  const results = useMemo(
    () =>
      items
        ? FORMULAS.map((formula) => matchFormula(formula, items)).sort(
            (a, b) => a.missing.length - b.missing.length,
          )
        : [],
    [items],
  )

  if (!items || items.length === 0) return null

  const ready = results.filter((r) => r.complete).length
  const shown = results.filter((r) =>
    filter === 'ready' ? r.complete : filter === 'missing' ? !r.complete : true,
  )

  return (
    <section className="section" aria-labelledby="inspiration-title">
      <SectionHead
        title={<span id="inspiration-title">Cảm hứng</span>}
        aside={`Đủ đồ cho ${ready} / ${results.length} công thức phối`}
      >
        <div className="chips" role="group" aria-label="Lọc công thức">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className="chip"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </SectionHead>

      {shown.length === 0 ? (
        <p className="lookbook-empty">
          {filter === 'ready'
            ? 'Chưa có công thức nào đủ đồ. Xem mục "Còn thiếu" để biết nên thêm món gì.'
            : 'Tủ của bạn đã đủ đồ cho mọi công thức!'}
        </p>
      ) : (
        <ul className="formulas">
          {shown.map((result) => (
            <FormulaCard key={result.formula.id} result={result} wished={wished} onTry={onTry} onWish={onWish} />
          ))}
        </ul>
      )}
      {children}
    </section>
  )
}

function FormulaCard({ result, wished, onTry, onWish }) {
  const { formula, pieces, missing, complete } = result
  // Món còn thiếu mà chưa có trong danh sách cần mua
  const toWish = wished ? missing.map((slot) => slot.want).filter((want) => !wished.has(wishKey(want))) : []
  // Món còn thiếu vẽ nét đứt đúng chỗ của nó
  const ghosts = missing.map((slot) => ({ role: slot.want.category, ghost: true }))
  const ids = pieces.map((p) => p.item.id)

  return (
    <li className="formula-card">
      <div className="formula-stage linen">
        <span className={complete ? 'formula-badge is-ready' : 'formula-badge'}>
          {complete ? (
            <>
              <CheckIcon size={14} />
              Đủ đồ
            </>
          ) : (
            `Thiếu ${missing.length} món`
          )}
        </span>
        <FlatLay className="formula-svg" pieces={[...ghosts, ...pieces]} />
      </div>

      <div className="formula-body">
        <p className="kicker">{formula.style}</p>
        <h3 className="formula-name">{formula.name}</h3>
        <p className="formula-desc">{formula.description}</p>
        <p className="formula-tip">Mẹo: {formula.tip}</p>
        {complete ? (
          <p className="formula-have">Từ tủ của bạn: {pieces.map((p) => p.item.name).join(' · ')}</p>
        ) : (
          <div className="formula-missing">
            <p>Còn thiếu: {missing.map((slot) => slot.want.name).join(', ')}</p>
            {wished && (
              <button
                type="button"
                className="formula-wish"
                disabled={toWish.length === 0}
                onClick={() => onWish(toWish, `Cho kiểu ${formula.name}`)}
              >
                {toWish.length > 0 ? <PlusIcon size={16} /> : <CheckIcon size={16} />}
                {toWish.length > 0 ? 'Thêm vào cần mua' : 'Đã có trong danh sách cần mua'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="formula-actions">
        {pieces.length > 0 && (
          <button
            type="button"
            className={complete ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            onClick={() => onTry(ids)}
          >
            <SparkIcon size={18} />
            {complete ? 'Thử bộ này' : 'Thử với đồ đang có'}
          </button>
        )}
        <a className="formula-more" href={pinterestUrl(formula.search)} target="_blank" rel="noopener noreferrer">
          Xem thêm ảnh mẫu
          <ExternalIcon size={16} />
        </a>
      </div>
    </li>
  )
}

export default Inspiration
