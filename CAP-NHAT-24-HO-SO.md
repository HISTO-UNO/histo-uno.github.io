# HISTO-UNO – Bản cập nhật 24 hồ sơ

## Nội dung chính
- Giữ nguyên 44 hồ sơ trong website.
- Chuẩn hóa mã chính thức cho cả 44 hồ sơ theo `MÃ SỐ(3).pdf`.
- Hoàn thiện trạng thái nội dung cho 24 hồ sơ: 11 hồ sơ đỏ + 4 tím + 4 xanh lá + 5 xanh dương.
- 20 hồ sơ còn lại vẫn giữ trong danh mục, chưa tự viết thêm nội dung mới.
- Giữ nguyên nội dung câu hỏi/đáp án có trong dữ liệu nguồn; các link thử thách được sinh theo mã hồ sơ chính thức và cấp độ câu hỏi hiện có.
- Không tự tạo câu hỏi/đáp án còn thiếu.
- Bổ sung/đồng bộ ảnh theo mã hồ sơ chính thức; thêm nguồn ảnh tư liệu cho Phạm Kiệt, Hơmon và Thành cổ Châu Sa.
- Profile: badge phân loại tự nhận diện theo NV/SK/DT/VH; bỏ placeholder “Theo tư liệu PDF”; ảnh bo góc bên trái, tiêu đề serif được giữ, dòng thời gian/thông tin phụ dùng sans-serif nổi bật.
- Navigation: nhỏ gọn, bán trong suốt, blur, hover underline và hiệu ứng vào trang nhẹ; bỏ mục Vinh danh khỏi thanh điều hướng.
- Kho nhân vật/Kho di sản: banner có ảnh lịch sử phủ fade; thẻ phân loại có ảnh phía trên và viền màu phân nhóm.
- Giữ bộ đếm lượt truy cập, đăng nhập nickname, tài khoản, trò chơi UNO, QR, thử thách, bản đồ ký ức và các chức năng hiện có.

## 24 hồ sơ hoàn thiện
### Đỏ (11)
NV-01, NV-02, SK-01, NV-03, NV-04, NV-05, SK-02, NV-06, NV-07, NV-08, NV-09.

### Tím (4)
NV-10, DT-01, NV-13, VH-02.

### Xanh lá (4)
NV-15, SK-07, SK-09, NV-19.

### Xanh dương (5)
DT-02, VH-03, VH-05, VH-09, DT-05.

## Ghi chú kiểm thử
- 44 mã hồ sơ duy nhất, không còn mã `WAIT-*` trong mã nguồn/dữ liệu.
- 24 hồ sơ hoàn thiện có đủ 3 mục và ít nhất 1 thử thách có câu hỏi/đáp án.
- Các nút sao chép link thử thách dùng đường dẫn `/ho-so/{MA_HO_SO}?thu-thach={CAP_DO}`.
- Chưa xác nhận production build trong môi trường đóng gói vì việc cài dependency bị timeout; đã kiểm tra cú pháp JSX/JS, CSS và JSON.
