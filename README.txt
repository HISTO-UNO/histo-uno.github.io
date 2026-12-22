HISTO-UNO - HƯỚNG DẪN CHẠY

1. Giải nén ZIP.
2. Mở PowerShell/Terminal tại thư mục có package.json.
3. Chạy: npm install
4. Chạy: npm run dev

Bản cập nhật có popup đăng nhập/đăng ký nickname + mật khẩu, không sử dụng Google OAuth và không yêu cầu người chơi nhập email. Nếu chưa kết nối Supabase, tài khoản, điểm và lượt truy cập chỉ lưu ở trình duyệt hiện tại.

Muốn đồng bộ tài khoản và bảng xếp hạng giữa nhiều người chơi/thiết bị, làm theo SUPABASE-SETUP.md và chạy supabase/schema.sql trong Supabase SQL Editor.

Trước khi in QR phát hành chính thức, cần triển khai website lên URL công khai HTTPS. Khu vực giải mật mã chỉ được cộng điểm khi có đáp án/mã chính thức được tích hợp; bản hiện tại không tự tạo dữ liệu đáp án.
