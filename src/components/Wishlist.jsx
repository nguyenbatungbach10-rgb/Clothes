import { useState } from 'react'
import { parseColor, swatchBackground } from '../colors.js'
import { CATEGORIES, dbErrorMessage, getCategory } from '../items.js'
import { addWishes, buyWish, removeWish, wishKey } from '../wishlist.js'
import { SectionHead } from './Decor.jsx'
import { Garment } from './Garment.jsx'
import { CheckIcon, CloseIcon, ExternalIcon, PlusIcon } from './Icons.jsx'

// Tìm mua trên Google Mua sắm (chỉ mở trang tìm kiếm, web không gửi gì đi)
function shopUrl(wish) {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(`${wish.name} ${wish.color ?? ''}`.trim())}`
}

// "5.12.2026"
function today() {
  const d = new Date()
  return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`
}

const EMPTY_DRAFT = { name: '', category: 'top', color: '' }

// Mục "Cần mua": danh sách món muốn mua thêm, như một tờ hóa đơn.
// Mua rồi thì bấm "Đã mua", món được chuyển thẳng vào tủ đồ.
function Wishlist({ uid, items, wishlist, error, onToast }) {
  const [draft, setDraft] = useState(null) // null = đang đóng khung "Tự thêm món"
  const [formError, setFormError] = useState('')

  if (!items || items.length === 0) return null

  function report(err) {
    console.error(err)
    onToast(dbErrorMessage(err), 'error')
  }

  function buy(wish) {
    onToast(`Đã chuyển “${wish.name}” vào tủ đồ`)
    buyWish(uid, wish).catch(report)
  }

  function remove(wish) {
    onToast(`Đã bỏ “${wish.name}” khỏi danh sách`)
    removeWish(uid, wish.id).catch(report)
  }

  function toggleForm() {
    setFormError('')
    setDraft(draft ? null : EMPTY_DRAFT)
  }

  function handleAdd(event) {
    event.preventDefault() // không cho trình duyệt tải lại trang
    const want = {
      name: draft.name.trim().normalize('NFC'),
      category: draft.category,
      color: draft.color.trim().normalize('NFC'),
    }
    if (!want.name) {
      setFormError('Nhập tên món muốn mua nhé.')
      return
    }
    if ((wishlist ?? []).some((wish) => wishKey(wish) === wishKey(want))) {
      setFormError('Món này đã có trong danh sách rồi.')
      return
    }
    setDraft(EMPTY_DRAFT) // để trống, thêm tiếp món khác được ngay
    setFormError('')
    onToast(`Đã thêm “${want.name}” vào danh sách cần mua`)
    addWishes(uid, [want]).catch(report)
  }

  const set = (key) => (event) => setDraft({ ...draft, [key]: event.target.value })
  const list = wishlist ?? []

  let content
  if (error) {
    content = <p className="lookbook-empty">Chưa tải được danh sách cần mua. {dbErrorMessage(error)}</p>
  } else if (wishlist === null) {
    content = null // đang tải
  } else if (list.length === 0) {
    content = (
      <p className="lookbook-empty">
        <CheckIcon size={18} />
        Chưa cần mua gì. Công thức phối nào còn thiếu món, bấm “Thêm vào cần mua” ở thẻ công thức đó, hoặc bấm “Tự
        thêm món”.
      </p>
    )
  } else {
    content = (
      <div className="receipt">
        <div className="receipt-head">
          <span>Danh sách mua sắm</span>
          <span>{today()}</span>
        </div>
        <ul className="wish-list">
          {list.map((wish) => {
            const color = parseColor(wish.color)
            return (
              <li key={wish.id} className="wish-row">
                <Garment className="wish-art" category={wish.category} color={color} />
                <div className="wish-text">
                  <p className="wish-name">{wish.name}</p>
                  <p className="wish-meta">
                    {getCategory(wish.category).label}
                    {wish.color && (
                      <>
                        {' · '}
                        <span
                          className={color ? 'swatch' : 'swatch swatch-empty'}
                          style={{ background: swatchBackground(color) }}
                        />{' '}
                        {wish.color}
                      </>
                    )}
                  </p>
                  {wish.reason && <p className="wish-reason">{wish.reason}</p>}
                  <a className="wish-shop" href={shopUrl(wish)} target="_blank" rel="noopener noreferrer">
                    Tìm mua
                    <ExternalIcon size={14} />
                  </a>
                </div>
                <div className="wish-actions">
                  <button type="button" className="btn btn-secondary btn-sm wish-buy" onClick={() => buy(wish)}>
                    <CheckIcon size={16} />
                    Đã mua
                  </button>
                  <button
                    type="button"
                    className="icon-btn wish-remove"
                    aria-label={`Bỏ “${wish.name}” khỏi danh sách`}
                    title="Bỏ khỏi danh sách"
                    onClick={() => remove(wish)}
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="receipt-foot">
          <span>Tổng cộng</span>
          <span>{list.length} món</span>
        </div>
      </div>
    )
  }

  return (
    <section className="section" aria-labelledby="wish-title">
      <SectionHead
        title={<span id="wish-title">Cần mua</span>}
        aside={list.length > 0 ? 'Mua rồi thì bấm “Đã mua”, món tự vào tủ đồ.' : null}
      >
        <button
          type="button"
          className="btn btn-secondary btn-sm wish-toggle"
          aria-expanded={Boolean(draft)}
          onClick={toggleForm}
        >
          {draft ? <CloseIcon size={18} /> : <PlusIcon size={18} />}
          {draft ? 'Đóng' : 'Tự thêm món'}
        </button>
      </SectionHead>

      {draft && (
        <form className="wish-form" onSubmit={handleAdd} noValidate>
          <div className="field wish-field-name">
            <label htmlFor="wish-name">Món muốn mua</label>
            <input
              id="wish-name"
              value={draft.name}
              onChange={set('name')}
              placeholder="Ví dụ: Áo blazer be"
              maxLength={80}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="wish-category">Loại</label>
            <select id="wish-category" value={draft.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="wish-color">
              Màu <span className="optional">(không bắt buộc)</span>
            </label>
            <input
              id="wish-color"
              value={draft.color}
              onChange={set('color')}
              placeholder="Ví dụ: Be"
              maxLength={30}
              autoComplete="off"
            />
          </div>
          <button type="submit" className="btn btn-primary wish-add">
            <PlusIcon size={18} />
            Thêm vào danh sách
          </button>
          {formError && (
            <p className="error wish-error" role="alert">
              {formError}
            </p>
          )}
        </form>
      )}

      {content}
    </section>
  )
}

export default Wishlist
