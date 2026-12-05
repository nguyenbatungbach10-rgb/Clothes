import { swatchBackground } from '../colors.js'
import { SectionHead } from './Decor.jsx'

// Bảng màu của tủ đồ, trình bày như cuốn mẫu vải: mỗi màu là một mẩu vải cắt răng cưa
function SwatchBook({ summary }) {
  if (!summary || summary.colors.length === 0) return null

  const aside =
    summary.noColor > 0
      ? `${summary.colors.length} màu, ${summary.noColor} món chưa ghi màu`
      : `${summary.colors.length} màu, xếp từ nhiều đến ít`

  return (
    <section className="section" aria-labelledby="swatch-title">
      <SectionHead title={<span id="swatch-title">Bảng màu</span>} aside={aside} />
      <ul className="swatchbook">
        {summary.colors.map((g) => (
          <li key={g.key} className="fabric">
            <span className="fabric-color pinked" style={{ background: swatchBackground(g.color) }} />
            <span className="fabric-name">{g.label}</span>
            <span className="fabric-count">{g.count} món</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SwatchBook
