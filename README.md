# Tủ đồ cá nhân

Web quản lý tủ đồ cá nhân, ưu tiên giao diện điện thoại.
Công nghệ: React + Vite, Firebase (Auth, Firestore), deploy lên Vercel. Hoàn toàn miễn phí.

## Chạy dự án trên máy

Cần cài trước: [Node.js](https://nodejs.org) bản LTS và [Git](https://git-scm.com).

```bash
git clone https://github.com/nguyenbatungbach10-rgb/Clothes.git
cd Clothes
npm install
npm run dev
```

Sau đó mở địa chỉ hiện trong terminal (thường là http://localhost:5173).

## Cấu hình Firebase

1. Tạo file `.env.local` ở thư mục gốc (cùng chỗ với `package.json`).
2. Copy nội dung file `.env.example` vào, điền giá trị lấy từ Firebase Console
   (⚙️ Project settings → General → Your apps → Config).
3. Tắt server (Ctrl+C) rồi chạy lại `npm run dev`.

File `.env.local` chỉ nằm trên máy bạn, không bị đẩy lên GitHub.
Thiếu hoặc sai cấu hình thì trang web sẽ hiện khung cảnh báo màu cam, ghi rõ mục nào bị sai.

## Đăng nhập bằng Google

Bật một lần trong Firebase Console: **Security → Authentication → Sign-in method → Google → Enable → Save**.

Firebase chỉ cho đăng nhập trên các tên miền đã khai báo (mặc định có `localhost`).
Khi đưa web lên mạng (Vercel), thêm tên miền mới ở **Authentication → Settings → Authorized domains**.

## Cơ sở dữ liệu Firestore

1. Firebase Console → **Databases & Storage → Firestore → Create database**:
   chọn **Standard edition**, Location **asia-southeast1 (Singapore)**, **Start in production mode**.
2. Mở tab **Rules**, xóa hết nội dung cũ, dán toàn bộ file [`firestore.rules`](firestore.rules) vào rồi bấm **Publish**.

Mỗi khi file `firestore.rules` thay đổi, nhớ dán lại và bấm **Publish**.

Dữ liệu được lưu ở `users/{mã người dùng}/items/{mã món đồ}`, mỗi món gồm:
`name` (tên), `category` (loại), `color` (màu), `createdAt` (lúc thêm, giờ máy chủ).
Quy tắc bảo mật chỉ cho chủ tủ đồ xem, thêm, xóa đồ của mình và chặn dữ liệu sai.

## Các lệnh

| Lệnh              | Tác dụng                                                     |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Chạy web để phát triển, sửa code là trang tự cập nhật        |
| `npm run build`   | Đóng gói web vào thư mục `dist/` (Vercel cũng chạy lệnh này) |
| `npm run preview` | Xem thử bản đã đóng gói                                      |
| `npm run lint`    | Kiểm tra lỗi trong code                                      |

## Giao diện

- Trắng đen như cửa hàng thời trang, một màu nhấn xanh coban. Màu sắc chính đến từ quần áo của bạn:
  mỗi món được vẽ đúng loại (áo, quần, váy…) và tô đúng màu bạn gõ.
- Gõ màu bằng chữ, có dấu hay không dấu đều được: "Trắng", "xanh navy", "xanh dam", "đen trắng", "hoa nhí"…
  Danh sách tên màu nằm trong `src/colors.js`, muốn thêm màu thì thêm vào đó.
- Tự đổi sang nền tối khi điện thoại hoặc máy tính đang bật chế độ tối.
- Font Be Vietnam Pro được đóng gói cùng web (không tải từ Google Fonts).

## Cấu trúc thư mục

```
index.html       trang HTML gốc (tiêu đề tab, icon, màu thanh trình duyệt)
.env.example     mẫu cấu hình Firebase (bản thật để trong .env.local)
public/          file tĩnh, dùng nguyên như vậy (favicon.svg)
firestore.rules  quy tắc bảo mật Firestore (dán vào Firebase Console)
src/main.jsx     điểm khởi động của React
src/firebase.js  kết nối Firebase
src/auth.js      đăng nhập, đăng xuất, biết ai đang đăng nhập
src/items.js     thêm, xóa, lấy danh sách quần áo; danh sách loại đồ
src/colors.js    đọc chữ màu ("xanh navy") thành màu thật để vẽ
src/insights.js  đếm theo loại, gom theo màu, câu nhận xét tủ đồ
src/useToast.js  thông báo ngắn ở cuối màn hình
src/App.jsx      chọn màn hình: cảnh báo cấu hình / đăng nhập / màn hình chính
src/components/
  LoginScreen      màn hình đăng nhập (có hình minh họa thanh treo đồ)
  HomeScreen       màn hình chính, ghép các phần bên dưới
  TopBar           thanh trên cùng, menu tài khoản
  Overview         tiêu đề, số món, nhận xét, bảng màu
  FilterBar        nút lọc theo loại, ô tìm kiếm
  ItemGrid         lưới thẻ món đồ
  AddItemSheet     khung "Thêm món đồ" (có xem trước)
  ConfirmDialog    hỏi lại trước khi xóa
  Sheet, Toast     khung nổi và thông báo dùng chung
  Garment          hình vẽ từng loại đồ và biểu tượng
  ClosetArt        hình minh họa thanh treo đồ
  Brand, Icons     logo và các biểu tượng nhỏ
  ConfigWarning    hướng dẫn khi thiếu cấu hình Firebase
src/index.css    màu sắc (sáng và tối), font, nút bấm, ô nhập dùng chung
src/App.css      bố cục các màn hình
```
