# Bật tài khoản nickname và bảng xếp hạng dùng chung

Bản HISTO-UNO đã có hai chế độ:

- **Chưa cấu hình Supabase:** nickname, mật khẩu, tiến độ và bảng xếp hạng lưu trên trình duyệt đang dùng. Dữ liệu không tự đồng bộ sang máy hoặc trình duyệt khác.
- **Đã cấu hình Supabase:** người chơi dùng chung một hệ thống tài khoản, lượt truy cập, điểm đọc hồ sơ, điểm thử thách và bảng xếp hạng trên nhiều thiết bị.

Muốn triển khai cho nhiều người chơi, cần làm các bước sau một lần:

## 1. Tạo dự án Supabase

1. Tạo một project mới tại https://supabase.com/.
2. Mở **SQL Editor**.
3. Mở file `supabase/schema.sql` trong gói này, sao chép toàn bộ nội dung và chạy trong SQL Editor.
4. Vào **Authentication → Providers → Email** và tắt **Confirm email**. Website không hỏi email người dùng; email kỹ thuật được sinh tự động ở phía mã nguồn để Supabase quản lý tài khoản.
5. Không cần bật Google OAuth.

## 2. Kết nối website

Trong Supabase, mở **Project Settings → API** và lấy **Project URL** cùng **anon/public key**.

Tạo file `.env.local` ở cùng cấp với `package.json`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Thay hai giá trị mẫu bằng thông tin của chính project. **Không đưa `service_role` key vào website, không commit `.env.local` lên GitHub.**

Sau đó cài và chạy lại website:

```bash
npm install
npm run build
npm run dev
```

Khi triển khai website lên hosting, thêm hai biến môi trường tương tự trong phần Environment Variables của hosting rồi build/deploy lại.

## 3. Cách ghi nhận hoạt động

- Một lượt truy cập được ghi nhận khi tài khoản đăng nhập/mở website trong một tab-session mới. Tải lại trang trong cùng phiên không tự cộng thêm lượt.
- Đọc hồ sơ: cộng **3 điểm** khi người chơi ở lại tối thiểu 10 giây và cuộn xuống phần nội dung; mỗi hồ sơ chỉ tính một lần cho mỗi tài khoản.
- Trả lời đúng một thử thách: cộng **10 điểm**; mỗi thử thách chỉ tính một lần cho mỗi tài khoản.
- Hoàn thành tất cả thử thách có trong một hồ sơ: thưởng thêm **5 điểm**, chỉ một lần cho hồ sơ đó.
- Lượt truy cập chỉ là số liệu thống kê, **không** được dùng để cộng điểm hoặc ưu tiên thứ hạng. Bảng xếp hạng sắp theo điểm, sau đó số thử thách hoàn thành và số hồ sơ đọc.

## Lưu ý bảo mật và vận hành

- Hệ thống dùng nickname và mật khẩu; người chơi cần tự ghi nhớ mật khẩu. Vì không thu email/số điện thoại nên hiện không có luồng tự khôi phục mật khẩu.
- Chế độ local chỉ phù hợp xem thử trên một trình duyệt. Muốn xếp hạng chung cho cả trường/nhóm chơi, bắt buộc cấu hình Supabase như trên.
- Mã nguồn phía trình duyệt không thể chứng minh người chơi đã thực sự đọc từng dòng; điều kiện thời gian + cuộn trang chỉ là tín hiệu tương tác. Điểm thử thách hiện ghi nhận khi giao diện kiểm tra đáp án xác nhận đúng.
- Bản đồ ký ức hiện là lược đồ định vị theo cụm địa danh có trong hồ sơ, không phải bản đồ hành chính hoặc bản đồ tọa độ khảo sát.


## Bộ đếm đăng ký tài khoản mới (2026.12.22.10)

Để tab Lượt truy cập đếm chung trên toàn website:
1. Mở Supabase Dashboard → SQL Editor.
2. Chạy nội dung `supabase/registration-counter-migration.sql`.
3. Đảm bảo hosting đã cấu hình `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`, sau đó build/deploy lại.

Bộ đếm này chỉ tăng khi tài khoản nickname mới được tạo thành công; đăng nhập tài khoản cũ không làm tăng số. Con số 2.179 là mốc lượt quét QR thực nghiệm được giữ nguyên từ Phụ lục 7; số đăng ký mới được cộng riêng ở bộ đếm hiển thị.
