# 10. Pháp lý & Legal Baseline

> **Chịu trách nhiệm:** Bộ phận Tuân thủ – Pháp chế (chủ trì) · BA Lead · Solution Architect

Khu vực này trả lời câu hỏi: **"Đến hôm nay hệ thống phải implement theo bộ văn bản nào, và làm sao biến
văn bản đó thành business rule chạy được?"**

| Tài liệu | Nội dung |
|---|---|
| [`01-legal-baseline.md`](01-legal-baseline.md) | Bảng master 15 văn bản nền tảng, chuỗi baseline cơ sở & phái sinh, bảng ưu tiên đọc P0/P1/P2 |
| [`02-phan-lop-rule-va-parameter.md`](02-phan-lop-rule-va-parameter.md) | 4 lớp quy định, 5 nhóm business rule, mô hình tham số theo `effective_date`, khả năng replay |
| [`03-cau-truc-luu-tru-van-ban.md`](03-cau-truc-luu-tru-van-ban.md) | Cấu trúc thư mục [`/legal`](../../legal/), metadata, quy trình bổ sung văn bản |
| [`04-business-rule-catalog.md`](04-business-rule-catalog.md) | Khung bảng rule chi tiết cho developer, tách cơ sở và phái sinh |
| [`05-nhat-ky-ra-soat.md`](05-nhat-ky-ra-soat.md) | Nhật ký rà soát hiệu lực, việc còn treo |

## Ba nguyên tắc không thỏa hiệp

1. **PDF không phải nguồn của business logic.** Nguồn là bảng rule/parameter đã phiên bản hóa, mỗi bản
   ghi trỏ ngược về `source_document` + `source_article`.
2. **Không hardcode tham số thị trường.** Tỷ lệ ký quỹ, danh mục hợp đồng, giới hạn vị thế, biên độ,
   bước giá, lịch phiên đều có `effective_from` / `effective_to`.
3. **Lưu cả bản hợp nhất lẫn bản gốc/sửa đổi.** Bản hợp nhất để đọc, bản gốc để audit — văn bản hợp nhất
   không thay thế văn bản gốc về mặt pháp lý.

## Khác biệt kiến trúc quan trọng nhất

| Sản phẩm | Phương thức thực hiện | Chu kỳ |
|---|---|---|
| HĐTL chỉ số (VN30, VN100) | Thanh toán bằng tiền | T+1 |
| HĐTL trái phiếu Chính phủ | **Chuyển giao vật chất, DVP** | **E+3** |

Hai nhánh settlement engine **tách biệt hoàn toàn**, không dùng chung luồng xử lý.
