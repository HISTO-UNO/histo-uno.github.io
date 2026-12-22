# HISTO-UNO — hồ sơ di sản số và trò chơi học tập

Website React 18 + Vite, giữ nguyên dữ liệu hồ sơ, nội dung câu hỏi, hình ảnh và các luồng QR/UNO có sẵn trong dự án. Bản cập nhật bổ sung không gian trình bày tư liệu theo phong cách lưu trữ, bản đồ ký ức tương tác, trang vinh danh và tài khoản người chơi bằng nickname + mật khẩu (không dùng Google OAuth, không yêu cầu người chơi nhập email).

## Chạy trên máy

Yêu cầu Node.js 18 trở lên.

```bash
npm install
npm run dev
```

Build và xem bản production:

```bash
npm run build
npm run preview
```

## Tài khoản và xếp hạng

Website mở hộp thoại đăng nhập/đăng ký khi chưa có tài khoản đang hoạt động. Người chơi tạo tài khoản với nickname và mật khẩu. Lượt truy cập được ghi nhận riêng; điểm xếp hạng chỉ đến từ hoạt động đọc hồ sơ và hoàn thành thử thách.

**Chú ý:** khi chưa cấu hình Supabase, dữ liệu chỉ nằm trên trình duyệt hiện tại. Để các tài khoản khác nhau nhìn thấy cùng một bảng xếp hạng và dùng tài khoản trên nhiều thiết bị, cần cấu hình Supabase theo file [`SUPABASE-SETUP.md`](./SUPABASE-SETUP.md) và chạy SQL tại [`supabase/schema.sql`](./supabase/schema.sql).

## Cấu trúc

- `src/App.jsx`, `src/App.css`: giao diện, điều hướng và các trang tương tác.
- `src/accountStore.js`: đăng ký/đăng nhập nickname, theo dõi lượt truy cập, điểm và bảng xếp hạng.
- `src/*Dossier*.json`: dữ liệu hồ sơ và nội dung nguồn hiện có.
- `public/images/`: tư liệu hình ảnh.
- `supabase/schema.sql`: bảng dữ liệu, chính sách truy cập và RPC cho tài khoản dùng chung.

## Lưu ý

- Bản đồ ký ức là lược đồ tương tác theo cụm địa danh nhận diện từ các hồ sơ, không thay thế bản đồ hành chính hoặc tọa độ khảo sát.
- Khu vực giải mật mã vẫn là phần khung hiện có; chưa tự sinh đáp án hoặc mã giải chưa được cung cấp.
- Khi phát hành, cần deploy website qua HTTPS và đặt hai biến môi trường Supabase trên hosting nếu muốn dùng bảng xếp hạng toàn hệ thống.
