import { HangerIcon } from './Icons.jsx'

// Logo: chữ "TỦ ĐỒ" kiểu tạp chí, có thể kèm ô vuông móc treo đồ
function Brand({ size = 'md', mark = true }) {
  return (
    <span className={`brand brand-${size}`}>
      {mark && (
        <span className="brand-mark" aria-hidden="true">
          <HangerIcon size={size === 'lg' ? 24 : 18} strokeWidth="2" />
        </span>
      )}
      <span className="brand-name">Tủ đồ</span>
    </span>
  )
}

export default Brand
