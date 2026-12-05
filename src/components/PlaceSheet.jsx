import { useState } from 'react'
import { CITIES, locateErrorMessage, locateMe } from '../weather.js'
import { CloseIcon, LockIcon, PinIcon } from './Icons.jsx'
import Sheet from './Sheet.jsx'

// Khung chọn nơi xem thời tiết: dùng vị trí hiện tại hoặc chọn một thành phố
function PlaceSheet({ open, place, onChoose, onClose }) {
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')

  function close() {
    setError('')
    onClose()
  }

  function choose(next) {
    onChoose(next)
    close()
  }

  async function useMyLocation() {
    setError('')
    setLocating(true)
    try {
      choose(await locateMe())
    } catch (err) {
      console.error(err)
      setError(locateErrorMessage(err))
    } finally {
      setLocating(false)
    }
  }

  return (
    <Sheet open={open} onClose={close} labelledBy="place-title" className="place-sheet">
      <div className="sheet-inner">
        <div className="sheet-head">
          <h2 id="place-title">Thời tiết ở đâu?</h2>
          <button type="button" className="icon-btn" aria-label="Đóng" onClick={close}>
            <CloseIcon />
          </button>
        </div>

        <div className="sheet-body place-body">
          <p className="place-intro">
            Gợi ý hôm nay sẽ thêm áo khoác khi trời lạnh, bỏ bớt khi trời nóng và nhắc mang ô khi có mưa.
          </p>

          <div>
            <button
              type="button"
              className="btn btn-secondary place-locate"
              onClick={useMyLocation}
              disabled={locating}
            >
              <PinIcon size={18} />
              {locating ? 'Đang tìm vị trí…' : 'Dùng vị trí hiện tại'}
            </button>
            {error && (
              <p className="error place-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <fieldset className="field">
            <legend>Hoặc chọn thành phố</legend>
            <div className="place-list">
              {CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  className="place-option"
                  aria-pressed={place?.name === city.name}
                  onClick={() => choose(city)}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </fieldset>

          <p className="place-privacy">
            <LockIcon size={16} />
            Nơi bạn chọn chỉ lưu trên máy này, không lưu vào tủ đồ. Dịch vụ thời tiết miễn phí Open-Meteo chỉ
            nhận vị trí gần đúng (sai số khoảng 1 km).
          </p>
        </div>

        {place && (
          <div className="sheet-foot">
            <button type="button" className="btn btn-secondary" onClick={() => choose(null)}>
              Tắt thời tiết
            </button>
          </div>
        )}
      </div>
    </Sheet>
  )
}

export default PlaceSheet
