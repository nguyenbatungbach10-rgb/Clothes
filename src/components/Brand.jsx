import { HangerIcon } from './Icons.jsx'

// Logo: móc treo đồ trong ô vuông bo góc, kèm tên app
function Brand({ size = 'md' }) {
  return (
    <span className={`brand brand-${size}`}>
      <span className="brand-mark" aria-hidden="true">
        <HangerIcon size={size === 'lg' ? 26 : 18} strokeWidth="2" />
      </span>
      <span className="brand-name">Tủ đồ</span>
    </span>
  )
}

export default Brand
