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
`name` (tên), `category` (loại), `color` (màu), `createdAt` (lúc thêm, giờ máy chủ)
và các mục không bắt buộc: `photo` (ảnh), `wornCount` (số lần đã mặc),
`wornDays` (tối đa 30 ngày mặc gần nhất, dạng `"2026-12-05"`).

Các bộ phối đã lưu (lookbook) nằm ở `users/{mã người dùng}/looks/{mã bộ}`, mỗi bộ gồm
`itemIds` (mã 1 đến 6 món) và `createdAt` (lúc lưu).

Ảnh mẫu trong bảng cảm hứng nằm ở `users/{mã người dùng}/inspirations/{mã ảnh}`, gồm
`photo` (ảnh, cạnh dài tối đa 800 px), `createdAt` (lúc lưu) và các mục không bắt buộc:
`note` (ghi chú, tối đa 200 chữ), `itemIds` (các món bạn chọn để phối theo ảnh, tối đa 6 món).

Danh sách cần mua nằm ở `users/{mã người dùng}/wishlist/{mã}`, mỗi món gồm `name`, `category`, `color`
(giống một món đồ), `createdAt` và `reason` (không bắt buộc, ví dụ "Cho kiểu Smart casual").
Chỉ thêm hoặc xóa, không sửa. Bấm "Đã mua" thì món được thêm vào tủ và xóa khỏi danh sách cùng lúc.

Ảnh không dùng Firebase Storage (cần gắn thẻ). Web tự thu nhỏ ảnh ngay trên điện thoại
(cạnh dài tối đa 560 px, khoảng 20–130 KB) rồi lưu thẳng vào món đồ trong Firestore, nên vẫn miễn phí.
Gói miễn phí của Firestore có 1 GB, đủ cho hàng nghìn ảnh.
Quy tắc bảo mật chỉ cho chủ tủ đồ xem, thêm, sửa, xóa đồ của mình và chặn dữ liệu sai
(khi sửa chỉ được đổi tên, loại, màu; ngày thêm vào tủ giữ nguyên).

## Đưa web lên mạng (Vercel, miễn phí)

**1. Gộp code vào nhánh `main`.** Vercel lấy code ở nhánh `main` để đưa lên mạng.
Trên GitHub, mở repo → bấm **Compare & pull request** ở nhánh mới nhất (hoặc tab **Pull requests → New pull request**,
chọn base: `main` ← compare: nhánh có code mới) → **Create pull request** → **Merge pull request** → **Confirm merge**.

**2. Tạo dự án trên Vercel.**
1. Vào [vercel.com](https://vercel.com) → **Sign Up** → chọn gói **Hobby** (miễn phí, không cần thẻ) → đăng nhập bằng GitHub.
2. **Add New… → Project** → chọn repo `Clothes` → **Import**.
3. Framework Preset để **Vite** (Vercel tự nhận ra). Không cần đổi Build Command hay Output Directory.
4. Mở mục **Environment Variables**, thêm đủ 6 biến giống file `.env.local`
   (mẹo: copy cả nội dung file `.env.local` rồi dán vào ô **Key** đầu tiên, Vercel tự tách thành 6 dòng).
5. Bấm **Deploy**, chờ khoảng 1 phút. Xong sẽ có địa chỉ dạng `clothes-xxxx.vercel.app`.

**3. Cho phép đăng nhập trên địa chỉ mới.** Firebase Console → **Authentication → Settings → Authorized domains →
Add domain** → dán địa chỉ Vercel (chỉ phần `clothes-xxxx.vercel.app`, không có `https://`) → **Add**.

Từ giờ, mỗi lần có code mới được gộp vào `main`, Vercel tự đưa bản mới lên, không cần làm lại các bước trên.
Nếu đổi giá trị trong `.env.local`, nhớ sửa cả trong Vercel (**Settings → Environment Variables**) rồi **Redeploy**.

## Cài lên màn hình điện thoại

Mở địa chỉ Vercel trên điện thoại, rồi:
- **iPhone (Safari):** bấm nút **Chia sẻ** → **Thêm vào MH chính** (Add to Home Screen).
- **Android (Chrome):** bấm **⋮** → **Thêm vào màn hình chính** hoặc **Cài đặt ứng dụng**.

Web hiện như một app riêng: có biểu tượng móc treo đồ, mở lên không có thanh địa chỉ.
Sau lần mở đầu tiên có mạng, web mở được cả khi mất mạng (xem mục Tính năng bên dưới).
Nếu đăng nhập trong app vừa cài bị lỗi, cứ dùng web ngay trong Safari hoặc Chrome, mọi tính năng như nhau.

## Tính năng

- Đăng nhập bằng Google, mỗi người một tủ đồ riêng.
- Thêm món đồ: tên, loại, màu (gõ chữ, có xem trước hình vẽ), ảnh chụp (không bắt buộc).
- Bấm vào một món để xem chi tiết (ảnh, màu, loại, ngày thêm vào tủ), **sửa** (kể cả đổi hoặc bỏ ảnh) hoặc **xóa**.
- Lọc theo loại, tìm theo tên hoặc màu (không cần gõ dấu).
- Bảng màu của tủ đồ, câu nhận xét giúp phối đồ.
- Gợi ý một bộ phối đồ mỗi ngày từ chính tủ của bạn, tránh những món vừa mặc hôm qua, hôm kia.
- **Thời tiết**: bấm "Thêm thời tiết" ở thẻ gợi ý, chọn thành phố hoặc dùng vị trí hiện tại.
  Gợi ý sẽ thêm áo khoác khi trời lạnh, bỏ bớt khi trời nóng và nhắc mang ô khi có mưa.
  Dữ liệu thời tiết lấy từ [Open-Meteo](https://open-meteo.com) (miễn phí, không cần đăng ký).
  Nơi đã chọn chỉ lưu trên máy đang dùng, không lưu vào Firestore.
- **Mặc hôm nay**: bấm "Mặc bộ này hôm nay" ở thẻ gợi ý, hoặc "Hôm nay mặc món này" trong khung chi tiết.
  Web nhớ số lần mặc và ngày mặc gần nhất. Sau khoảng 2 tuần ghi lại, phần ghi chú sẽ nhắc những món
  chưa mặc trong 30 ngày qua.
- **Lookbook**: bấm nút trái tim ở góc ảnh "Gợi ý hôm nay" để lưu bộ đang xem. Các bộ đã lưu nằm trong
  mục Lookbook, mặc lại chỉ với một lần bấm.
- **Nhật ký**: lịch 4 tuần, mỗi ngày là những chấm màu của các món đã mặc. Bấm vào một ngày để xem lại;
  quên ghi thì bấm "Ghi đồ đã mặc" để ghi bù, ghi nhầm thì "Sửa ngày này". Bên cạnh là 3 món mặc nhiều nhất.
- **Mở nhanh, dùng được khi mất mạng**: web giữ một bản sao tủ đồ ngay trên máy, mở lên là thấy ngay.
  Mất mạng vẫn xem, thêm, sửa, ghi "Mặc hôm nay" được (có dải báo màu vàng ở trên cùng);
  có mạng lại thì tự gửi lên. Khi đăng xuất, bản sao trên máy được xóa.
- **Tự phối đồ**: bấm "Tự phối" ở mục Lookbook (hoặc "Phối đồ với món này" trong khung chi tiết một món),
  chọn mỗi loại một món, xem cả bộ bày ra rồi lưu vào lookbook hoặc ghi là mặc hôm nay.
- **Cảm hứng**: 13 công thức phối đồ quen thuộc (tối giản, công sở, street style, denim, Hàn Quốc, vintage…).
  Mỗi công thức tự tìm món hợp trong tủ của bạn; món còn thiếu vẽ bằng nét đứt. Bấm "Thử bộ này" để mở
  Tự phối với các món đó, hoặc "Xem thêm ảnh mẫu" để xem ảnh người thật mặc kiểu này trên Pinterest.
  Trong khung chi tiết một món có thêm "Tìm ý tưởng phối" (tìm ảnh phối với đúng món đó).
- **Bảng cảm hứng** (cuối mục Cảm hứng): thấy bộ nào đẹp trên Pinterest, Instagram, TikTok thì chụp màn hình,
  bấm "Lưu ảnh mẫu" để lưu vào tủ. Bấm vào ảnh để ghi chú, rồi "Phối theo ảnh này": ảnh mẫu nằm ngay cạnh
  để bạn chọn những món giống nhất. Bộ đã phối được lưu cùng ảnh, mặc hoặc lưu vào lookbook chỉ một lần bấm.
- **Cần mua**: công thức nào còn thiếu món, bấm "Thêm vào cần mua" ở thẻ đó (hoặc "Tự thêm món").
  Danh sách hiện như một tờ hóa đơn, có link "Tìm mua". Mua rồi thì bấm "Đã mua": món tự chuyển vào tủ đồ.

## Các lệnh

| Lệnh              | Tác dụng                                                     |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Chạy web để phát triển, sửa code là trang tự cập nhật        |
| `npm run build`   | Đóng gói web vào thư mục `dist/` (Vercel cũng chạy lệnh này) |
| `npm run preview` | Xem thử bản đã đóng gói                                      |
| `npm run lint`    | Kiểm tra lỗi trong code                                      |

## Giao diện

Phong cách tạp chí thời trang: nền kem, chữ nâu đậm, màu nhấn đỏ rượu vang và vàng bơ.
Màu sắc chính vẫn đến từ quần áo của bạn: mỗi món được vẽ đúng loại (áo, quần, váy…) và tô đúng màu bạn gõ.

- **Màn hình đăng nhập** như bìa một số tạp chí: tên app cỡ lớn, nền vải houndstooth (zíc zắc răng chó), mã vạch trang trí.
- **Dải chữ chạy** trên cùng: mùa hiện tại và vài con số của tủ đồ.
- **Phần đầu trang** nền vải tối: số món, số màu, số loại và một ghi chú phối đồ.
- **Gợi ý hôm nay**: mỗi ngày tự ghép một bộ từ chính tủ của bạn (áo + quần hoặc váy, thêm áo khoác khi trời lạnh,
  giày, phụ kiện), bày kiểu "flat-lay" trên nền vải lanh. Bấm "Đổi bộ khác" để xem bộ khác.
- **Thước dây** may đo ngăn giữa các phần.
- **Bảng màu** như cuốn mẫu vải, mép cắt răng cưa.
- **Bộ sưu tập**: mỗi loại đồ có một họa tiết vải riêng (sọc nhỏ, vải chéo, chấm bi, houndstooth, xương cá, chần bông, len đan),
  thẻ món đồ được đánh số "No. 01, No. 02…" theo thứ tự thêm vào.
- **Chân trang** có nhãn mác quần áo với ký hiệu giặt ủi.
- Gõ màu bằng chữ, có dấu hay không dấu đều được: "Trắng", "xanh navy", "xanh dam", "đen trắng", "hoa nhí"…
  Danh sách tên màu nằm trong `src/colors.js`, muốn thêm màu thì thêm vào đó.
- Tự đổi sang nền tối khi điện thoại hoặc máy tính đang bật chế độ tối.
- Font Be Vietnam Pro (chữ thường) và Playfair Display (tiêu đề) được đóng gói cùng web, không tải từ Google Fonts.

## Cấu trúc thư mục

```
index.html       trang HTML gốc (tiêu đề tab, icon, màu thanh trình duyệt)
.env.example     mẫu cấu hình Firebase (bản thật để trong .env.local)
public/          file tĩnh, dùng nguyên như vậy: biểu tượng (favicon, icon-*.png),
                 manifest.webmanifest (tên và biểu tượng khi cài lên điện thoại),
                 sw.js (service worker: giữ lại trang để mở được khi mất mạng)
vercel.json      cấu hình Vercel (cho trình duyệt giữ lại file đã tải, lần sau mở nhanh hơn)
firestore.rules  quy tắc bảo mật Firestore (dán vào Firebase Console)
src/main.jsx     điểm khởi động của React
src/firebase.js  kết nối Firebase (kèm bản sao dữ liệu trên máy để dùng khi mất mạng)
src/auth.js      đăng nhập, đăng xuất, biết ai đang đăng nhập
src/items.js     thêm, sửa, xóa, lấy danh sách quần áo; danh sách loại đồ
src/colors.js    đọc chữ màu ("xanh navy") thành màu thật để vẽ
src/insights.js  đếm theo loại, gom theo màu, câu nhận xét tủ đồ
src/outfit.js    gợi ý bộ phối đồ mỗi ngày, mùa và ngày tháng tiếng Việt
src/photo.js     thu nhỏ ảnh chụp trước khi lưu
src/wear.js      ghi lại ngày mặc từng món (Mặc hôm nay)
src/looks.js     lưu, xóa, lấy danh sách bộ phối trong lookbook
src/inspirations.js lưu, sửa ghi chú, xóa ảnh mẫu trong bảng cảm hứng
src/wishlist.js  danh sách cần mua: thêm, bỏ, "Đã mua" (chuyển vào tủ đồ)
src/formulas.js  các công thức phối đồ (mục Cảm hứng) và cách tìm món hợp trong tủ
src/weather.js   thời tiết hôm nay (Open-Meteo), danh sách thành phố, lời nhắc mang ô, mặc ấm
src/useToast.js  thông báo ngắn ở cuối màn hình
src/useOnline.js biết đang có mạng hay mất mạng
src/useToday.js  ngày hôm nay, tự đổi khi sang ngày mới (web để mở qua đêm vẫn đúng ngày)
src/App.jsx      chọn màn hình: cảnh báo cấu hình / đăng nhập / màn hình chính
src/components/
  LoginScreen      màn hình đăng nhập (có hình minh họa thanh treo đồ)
  HomeScreen       màn hình chính, ghép các phần bên dưới
  TopBar           thanh trên cùng, menu tài khoản, dải báo mất mạng
  Hero             phần đầu trang: tiêu đề, số liệu, ghi chú phối đồ
  OutfitCard       thẻ "Gợi ý hôm nay": thời tiết, đổi bộ, lưu vào lookbook, mặc bộ này
  PlaceSheet       khung chọn nơi xem thời tiết
  FlatLay          bày một bộ đồ trên mặt phẳng (dùng cho gợi ý và lookbook)
  Lookbook         mục các bộ phối đã lưu
  OutfitBuilder    khung "Tự phối đồ": chọn từng món, lưu vào lookbook hoặc mặc hôm nay;
                   có ảnh mẫu thì hiện ảnh bên cạnh để phối theo
  ItemPicker       danh sách món chia theo loại để chọn (dùng cho Tự phối và Nhật ký)
  Inspiration      mục "Cảm hứng": thẻ công thức phối, món còn thiếu, thử bộ này
  Moodboard        bảng ảnh mẫu của bạn (cuối mục Cảm hứng), nút "Lưu ảnh mẫu"
  InspirationSheet khung xem một ảnh mẫu: ghi chú, phối theo ảnh này, bộ đã phối
  Wishlist         mục "Cần mua": danh sách kiểu hóa đơn, tự thêm món, đã mua
  Diary            mục "Nhật ký": lịch 4 tuần, xem lại từng ngày, món mặc nhiều nhất
  DayLogSheet      khung ghi bù hoặc sửa những món đã mặc trong một ngày
  SwatchBook       bảng màu kiểu cuốn mẫu vải
  FilterBar        bộ sưu tập theo loại (nút lọc), ô tìm kiếm
  ItemGrid         lưới thẻ món đồ (bấm vào thẻ để xem chi tiết)
  ItemSheet        khung chi tiết một món: xem, sửa, xóa, phối đồ với món này
  AddItemSheet     khung "Thêm món đồ"
  ItemFields       các ô ảnh, tên, loại, màu và hình xem trước (dùng chung khi thêm và sửa)
  ConfirmDialog    hỏi lại trước khi xóa
  Sheet, Toast     khung nổi và thông báo dùng chung
  Garment          hình vẽ từng loại đồ và biểu tượng
  ClosetArt        hình minh họa thanh treo đồ
  Brand, Icons     logo và các biểu tượng nhỏ
  Decor            dải chữ chạy, thước dây, tiêu đề mục, chân trang
  ConfigWarning    hướng dẫn khi thiếu cấu hình Firebase
src/index.css    màu sắc (sáng và tối), font, nút bấm, ô nhập dùng chung
src/patterns.css các họa tiết vải (houndstooth, xương cá, chấm bi…)
src/App.css      bố cục các màn hình
```
