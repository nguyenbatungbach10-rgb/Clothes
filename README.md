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

## Các lệnh

| Lệnh              | Tác dụng                                                     |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Chạy web để phát triển, sửa code là trang tự cập nhật        |
| `npm run build`   | Đóng gói web vào thư mục `dist/` (Vercel cũng chạy lệnh này) |
| `npm run preview` | Xem thử bản đã đóng gói                                      |
| `npm run lint`    | Kiểm tra lỗi trong code                                      |

## Cấu trúc thư mục

```
index.html      trang HTML gốc (tiêu đề tab, icon)
public/         file tĩnh, dùng nguyên như vậy (favicon.svg)
src/main.jsx    điểm khởi động của React
src/App.jsx     giao diện chính
src/App.css     style riêng của App
src/index.css   màu sắc, font dùng chung
```
