import { useMemo, useState } from 'react'
import { parseColor, swatchBackground } from '../colors.js'
import { getCategory } from '../items.js'
import { formatDay } from '../outfit.js'
import { useToday } from '../useToday.js'
import { calendarDays, parseDayKey, wornDaysOf } from '../wear.js'
import { SectionHead } from './Decor.jsx'
import { EditIcon, HangerIcon } from './Icons.jsx'

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

// Nhật ký mặc đồ: lịch 4 tuần, mỗi ngày là những chấm màu của các món đã mặc.
// Bấm vào một ngày để xem lại, hoặc ghi bù những món quên ghi.
function Diary({ items, onEditDay }) {
  const today = useToday() // sang ngày mới (web mở qua đêm) thì lịch tự đổi theo
  const [picked, setPicked] = useState(null) // null = đang xem hôm nay
  const selected = picked ?? today
  const days = useMemo(() => calendarDays(parseDayKey(today)), [today])

  // Ngày -> các món đã mặc ngày đó
  const byDay = useMemo(() => {
    const map = new Map()
    for (const item of items ?? []) {
      for (const day of wornDaysOf(item)) {
        if (!map.has(day)) map.set(day, [])
        map.get(day).push(item)
      }
    }
    return map
  }, [items])

  if (!items || items.length === 0) return null

  const past = days.filter((day) => day <= today)
  const logged = past.filter((day) => byDay.has(day)).length
  const worn = byDay.get(selected) ?? []

  // Mặc nhiều nhất (theo tổng số lần đã ghi)
  const top = items
    .filter((item) => Number.isInteger(item.wornCount) && item.wornCount > 0)
    .sort((a, b) => b.wornCount - a.wornCount)
    .slice(0, 3)

  return (
    <section className="section" aria-labelledby="diary-title">
      <SectionHead
        title={<span id="diary-title">Nhật ký</span>}
        aside={`Đã ghi ${logged} / ${past.length} ngày trong 4 tuần qua`}
      />

      <div className="diary">
        <div className="diary-cal" role="group" aria-label="Lịch 4 tuần gần đây">
          {WEEKDAYS.map((label) => (
            <span key={label} className="diary-wd" aria-hidden="true">
              {label}
            </span>
          ))}
          {days.map((day) => {
            const date = parseDayKey(day)
            const list = byDay.get(day) ?? []
            const future = day > today
            return (
              <button
                key={day}
                type="button"
                className={future ? 'diary-day is-future' : 'diary-day'}
                aria-pressed={day === selected}
                aria-current={day === today ? 'date' : undefined}
                aria-label={`${formatDay(date)}: ${list.length ? `${list.length} món` : 'chưa ghi'}`}
                disabled={future}
                onClick={() => setPicked(day === today ? null : day)}
              >
                <span className="diary-num">
                  {date.getDate() === 1 ? `1/${date.getMonth() + 1}` : date.getDate()}
                </span>
                <span className="diary-dots" aria-hidden="true">
                  {list.slice(0, 3).map((item) => (
                    <span
                      key={item.id}
                      className="diary-dot"
                      style={{ background: swatchBackground(parseColor(item.color)) }}
                    />
                  ))}
                  {list.length > 3 && <span className="diary-more">+{list.length - 3}</span>}
                </span>
              </button>
            )
          })}
        </div>

        <div className="diary-side">
          <div className="diary-detail">
            <p className="kicker">{selected === today ? 'Hôm nay' : 'Ngày đã chọn'}</p>
            <h3 className="diary-date">{formatDay(parseDayKey(selected))}</h3>
            {worn.length > 0 ? (
              <ul className="diary-list">
                {worn.map((item) => {
                  const color = parseColor(item.color)
                  return (
                    <li key={item.id}>
                      <span
                        className={color ? 'swatch' : 'swatch swatch-empty'}
                        style={{ background: swatchBackground(color) }}
                      />
                      <span className="diary-item-name">{item.name}</span>
                      <span className="diary-item-cat">{getCategory(item.category).label}</span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="diary-none">Chưa ghi món nào.</p>
            )}
            <button type="button" className="btn btn-secondary btn-sm diary-edit" onClick={() => onEditDay(selected)}>
              {worn.length > 0 ? <EditIcon size={18} /> : <HangerIcon size={18} />}
              {worn.length > 0 ? 'Sửa ngày này' : 'Ghi đồ đã mặc'}
            </button>
          </div>

          {top.length > 0 && (
            <div className="diary-stats">
              <p className="kicker">Mặc nhiều nhất</p>
              <ol className="diary-top">
                {top.map((item) => (
                  <li key={item.id}>
                    <span className="diary-item-name">{item.name}</span>
                    <span className="diary-count">{item.wornCount} lần</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Diary
