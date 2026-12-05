import { CareIcons } from './Icons.jsx'

// Các chi tiết trang trí kiểu cửa hàng thời trang

// Dải chữ chạy ngang trên cùng trang
export function Marquee({ texts }) {
  const group = [...texts, ...texts]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div key={k} className="marquee-group">
            {group.map((text, i) => (
              <span key={i} className="marquee-item">
                {text}
                <svg className="marquee-star" width="10" height="10" viewBox="0 0 10 10">
                  <path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// Thước dây may đo, vắt chéo qua trang
export function TapeMeasure({ className = '' }) {
  return (
    <div className={`tape ${className}`} aria-hidden="true">
      <div className="tape-nums">
        {Array.from({ length: 90 }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
    </div>
  )
}

// Tiêu đề mục: chữ có chân bên trái, ghi chú / công cụ bên phải
export function SectionHead({ title, aside, children }) {
  return (
    <div className="section-head">
      <div className="section-title-wrap">
        <h2 className="section-title">{title}</h2>
        {aside && <p className="section-aside">{aside}</p>}
      </div>
      {children}
    </div>
  )
}

// Chân trang: nhãn giặt ủi may trên quần áo và tên app thật lớn
export function Footer({ lines, season }) {
  return (
    <footer className="footer pat pat-houndstooth">
      <div className="footer-inner">
        <div className="care-label">
          <p className="care-brand">Tủ đồ</p>
          {lines.map((line) => (
            <p key={line} className="care-line">
              {line}
            </p>
          ))}
          <CareIcons />
          <p className="care-line care-season">{season}</p>
        </div>
        <p className="footer-tag">
          Lưu lại những gì bạn có.
          <br />
          <em>Phối đồ từ chính tủ của mình.</em>
        </p>
      </div>
      <p className="footer-word" aria-hidden="true">
        Tủ đồ
      </p>
    </footer>
  )
}
