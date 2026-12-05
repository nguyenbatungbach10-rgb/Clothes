// Ảnh món đồ: thu nhỏ ảnh chụp ngay trên máy rồi lưu thẳng vào Firestore dưới dạng chữ (data URL).
// Không dùng Firebase Storage nên vẫn miễn phí, không cần gắn thẻ.

// Cạnh dài nhất của ảnh sau khi thu nhỏ (đủ nét cho thẻ món đồ trên điện thoại)
const MAX_SIDE = 560

// Độ dài tối đa của ảnh khi lưu (khoảng 135 KB). Phải khớp với firestore.rules.
export const MAX_PHOTO_LENGTH = 180000

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('unreadable'))
    img.src = url
  })
}

// Đọc file ảnh người dùng chọn, trả về ảnh JPEG đã thu nhỏ: "data:image/jpeg;base64,..."
// maxSide: cạnh dài nhất sau khi thu nhỏ (ảnh mẫu chụp màn hình cần to hơn ảnh món đồ một chút)
export async function photoFromFile(file, maxSide = MAX_SIDE) {
  if (!file.type.startsWith('image/')) throw new Error('not-image')

  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url) // trình duyệt tự xoay ảnh đúng chiều theo thông tin trong ảnh
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff' // ảnh PNG nền trong suốt thì thành nền trắng
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    // Giảm dần chất lượng cho đến khi ảnh đủ nhỏ
    for (const quality of [0.8, 0.7, 0.6, 0.5, 0.4]) {
      const data = canvas.toDataURL('image/jpeg', quality)
      if (data.length <= MAX_PHOTO_LENGTH) return data
    }
    throw new Error('too-big')
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Câu báo lỗi dễ hiểu khi không dùng được ảnh
export function photoErrorMessage(error) {
  if (error?.message === 'not-image') return 'File này không phải ảnh. Hãy chọn ảnh JPG hoặc PNG.'
  if (error?.message === 'too-big') return 'Ảnh quá chi tiết, không thu nhỏ được. Thử chụp lại hoặc chọn ảnh khác.'
  return 'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG (ảnh HEIC trên máy tính có thể không mở được).'
}
