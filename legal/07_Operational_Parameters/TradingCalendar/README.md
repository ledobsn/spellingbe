# Operational Parameter — TradingCalendar

Thư mục lưu **thông báo vận hành** của VSDC / Sở GDCK liên quan tới nhóm tham số `TradingCalendar`.
Đây là nhóm thay đổi thường xuyên nhất (ngày – tuần), **thay đổi bằng thông báo, không cần Thông tư mới**.

## Quy ước đặt tên

```text
TradingCalendar_<NgayHieuLuc>_<SoThongBao>.pdf
```

## Bắt buộc sau khi nhận thông báo

1. Lưu file vào thư mục này (không ghi đè file cũ).
2. Ghi một dòng vào bảng bên dưới.
3. **Trong cùng ngày**, chuyển hóa thành bản ghi trong bảng tham số tương ứng với
   `effective_from`, `source_document`, `source_article` — theo maker–checker.
4. Chạy mô phỏng tác động nếu tham số ảnh hưởng ký quỹ hoặc giới hạn vị thế (BR-PRM-04).

## Nhật ký thông báo

| Ngày nhận | Số thông báo | Ngày hiệu lực | Nội dung thay đổi | Đã nạp vào hệ thống | Người duyệt |
|---|---|---|---|---|---|
| *(chưa có)* | | | | | |

> Mô hình tham số: [`../../../docs/10-phap-ly/02-phan-lop-rule-va-parameter.md`](../../../docs/10-phap-ly/02-phan-lop-rule-va-parameter.md)
