// Biểu tượng nét mảnh dùng trong giao diện (khung 24 × 24, màu theo chữ xung quanh)
function Icon({ size = 20, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function PlusIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function SearchIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </Icon>
  )
}

export function CloseIcon(props) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  )
}

export function TrashIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V4.5h6V7" />
      <path d="M18 7l-.8 12.2a1.5 1.5 0 0 1-1.5 1.3H8.3a1.5 1.5 0 0 1-1.5-1.3L6 7" />
      <path d="M10 11v5.5M14 11v5.5" />
    </Icon>
  )
}

export function EditIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </Icon>
  )
}

export function CameraIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </Icon>
  )
}

export function HeartIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 19.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 6.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
    </Icon>
  )
}

export function LogOutIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M9.5 16.5L5 12l4.5-4.5" />
      <path d="M5 12h10" />
    </Icon>
  )
}

export function CheckIcon(props) {
  return (
    <Icon {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  )
}

export function SparkIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" />
      <path d="M18.5 16v4M16.5 18h4" />
    </Icon>
  )
}

export function LockIcon(props) {
  return (
    <Icon {...props}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </Icon>
  )
}

export function AlertIcon(props) {
  return (
    <Icon {...props}>
      <path d="M10.3 4.3L2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4.5M12 17.2v.1" />
    </Icon>
  )
}

export function ShuffleIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7h3.5c2 0 3.2 1 4.3 2.7l1.4 2.2c1.1 1.8 2.3 2.8 4.3 2.8H20" />
      <path d="M4 17h3.5c1.4 0 2.4-.5 3.2-1.4M13.3 8.4c.8-.9 1.8-1.4 3.2-1.4H20" />
      <path d="M17.5 4.5L20 7l-2.5 2.5M17.5 12.2l2.5 2.5-2.5 2.5" />
    </Icon>
  )
}

// Ký hiệu giặt ủi trên nhãn quần áo (trang trí chân trang)
export function CareIcons() {
  return (
    <div className="care-icons" aria-hidden="true">
      <Icon size={22} strokeWidth="1.4">
        <path d="M3 8l2 11h14l2-11" />
        <path d="M3 8c1.5 1.4 3 1.4 4.5 0s3-1.4 4.5 0 3 1.4 4.5 0 3-1.4 4.5 0" />
        <path d="M10 14.5h4" />
      </Icon>
      <Icon size={22} strokeWidth="1.4">
        <path d="M12 4l9 16H3z" />
        <path d="M5 6l14 14M19 6L5 20" />
      </Icon>
      <Icon size={22} strokeWidth="1.4">
        <path d="M3 18h17l-1.2-5a5 5 0 0 0-4.9-4H7.5L6.6 11" />
        <circle cx="12.5" cy="14.5" r=".6" fill="currentColor" />
      </Icon>
      <Icon size={22} strokeWidth="1.4">
        <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
        <circle cx="12" cy="12" r="5.5" />
      </Icon>
      <Icon size={22} strokeWidth="1.4">
        <circle cx="12" cy="12" r="8" />
        <path d="M9.5 15V9h3a1.8 1.8 0 0 1 0 3.6h-3" />
      </Icon>
    </div>
  )
}

// Móc treo đồ: biểu tượng của app
export function HangerIcon(props) {
  return (
    <Icon {...props}>
      <path d="M10 5.5a2 2 0 1 1 2 2v1.6" />
      <path d="M12 9.1l-7.6 5.6c-.9.7-.4 2 .7 2h13.8c1.1 0 1.6-1.3.7-2z" />
    </Icon>
  )
}

// Biểu tượng thời tiết. kind: sun | cloud-sun | cloud | fog | rain | storm | snow
const CLOUD = 'M7.5 18.5h9.8a3.7 3.7 0 0 0 .4-7.4 5.5 5.5 0 0 0-10.6 1.2 3.1 3.1 0 0 0 .4 6.2z'

export function WeatherIcon({ kind, ...props }) {
  if (kind === 'sun') {
    return (
      <Icon {...props}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M5.5 18.5L7 17M17 7l1.5-1.5" />
      </Icon>
    )
  }
  if (kind === 'cloud-sun') {
    return (
      <Icon {...props}>
        <path d="M8.2 4.2v1.4M3.6 8.6H5M4.9 5.3l1 1M11.5 5.3l-1 1" />
        <path d="M5.6 11.6a3 3 0 0 1 5.5-2.4" />
        <path d="M9 19.5h8.6a3.2 3.2 0 0 0 .3-6.4 4.8 4.8 0 0 0-9.2 1 2.7 2.7 0 0 0 .3 5.4z" />
      </Icon>
    )
  }
  const lines = {
    fog: <path d="M5 21h10M9 23h10" transform="translate(0 -2)" />,
    rain: <path d="M8.5 20.5l-1 2M12.5 20.5l-1 2M16.5 20.5l-1 2" transform="translate(0 -1.5)" />,
    storm: <path d="M12.8 17.5l-2 3h3l-2 3" transform="translate(0 -2)" />,
    snow: <path d="M8.5 21.2h.01M12 22.2h.01M15.5 21.2h.01" strokeWidth="2.6" transform="translate(0 -1.5)" />,
  }[kind]
  return (
    <Icon {...props}>
      <path d={CLOUD} transform={lines ? 'translate(0 -2.5)' : undefined} />
      {lines}
    </Icon>
  )
}

// Đám mây bị gạch: mất mạng
export function CloudOffIcon(props) {
  return (
    <Icon {...props}>
      <path d="M7.5 18.5h9.8a3.7 3.7 0 0 0 1.6-7 5.5 5.5 0 0 0-9.4-3.4M6.6 9.8a5.4 5.4 0 0 0-.3 2.5 3.1 3.1 0 0 0 1.2 6.2" />
      <path d="M3.5 3.5l17 17" />
    </Icon>
  )
}

// Mũi tên ra ngoài: mở trang web khác
export function ExternalIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </Icon>
  )
}

// Khung ảnh có dấu cộng: lưu ảnh mẫu
export function ImagePlusIcon(props) {
  return (
    <Icon {...props}>
      <path d="M20 11v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7" />
      <path d="m4 17 4.5-4.5a1.5 1.5 0 0 1 2.1 0L16 18" />
      <path d="m14 15 1.5-1.5a1.5 1.5 0 0 1 2.1 0L20 16" />
      <path d="M18 2v6M15 5h6" />
    </Icon>
  )
}

// Ghim vị trí trên bản đồ
export function PinIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </Icon>
  )
}

// Chiếc ô (nhắc mang ô khi trời mưa)
export function UmbrellaIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 0 1 18 0z" />
      <path d="M12 12v6.5a2 2 0 0 1-4 0" />
      <path d="M12 3v-.5" />
    </Icon>
  )
}

// Nhiệt kế (nhắc mặc ấm hoặc mặc mát)
export function ThermometerIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z" />
      <path d="M12 9v7.5" />
    </Icon>
  )
}

// Logo chữ G nhiều màu của Google (giữ đúng màu gốc)
export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}
