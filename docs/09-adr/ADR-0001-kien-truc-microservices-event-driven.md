# ADR-0001: Chọn kiến trúc microservices hướng sự kiện, tách rõ đường nóng và đường nguội

> **Trạng thái:** Accepted
> **Ngày:** 2026-09-17 · **Người đề xuất:** Solution Architect · **Người duyệt:** Trưởng khối CNTT, CTO

## Bối cảnh

Hệ thống hiện hữu là khối nguyên (monolith): nâng cấp bất kỳ phần nào cũng phải dừng toàn hệ thống,
cửa sổ triển khai chỉ có cuối tuần, và một lỗi ở module báo cáo có thể làm chậm luồng đặt lệnh.
Yêu cầu mới: chịu tải đỉnh gấp 5 lần trung bình, phát hành ≥ 2 lần/tháng, và ba miền nghiệp vụ
(cơ sở, margin, phái sinh) có nhịp phát triển rất khác nhau.

Ràng buộc: đội có kinh nghiệm Java/Spring, quy mô 3 squad, hệ thống phải tuân thủ yêu cầu truy vết và
báo cáo của cơ quan quản lý.

## Vấn đề cần giải quyết

Cấu trúc hệ thống nào cho phép ba miền nghiệp vụ phát triển và phát hành độc lập, chịu tải đỉnh,
mà không làm mất tính toàn vẹn tài sản khách hàng và khả năng truy vết?

## Các phương án đã cân nhắc

### Phương án A — Giữ monolith, tối ưu theo chiều dọc
- **Ưu:** đơn giản nhất về vận hành; giao dịch ACID trong một CSDL; không có độ trễ mạng nội bộ.
- **Nhược:** không thể phát hành độc lập; một lỗi làm sập tất cả; mở rộng chỉ theo chiều dọc, chạm trần phần cứng.
- **Kết luận:** không đáp ứng mục tiêu phát hành và khả năng mở rộng.

### Phương án B — Microservices thuần đồng bộ (REST giữa mọi dịch vụ)
- **Ưu:** dễ hiểu, dễ gỡ lỗi.
- **Nhược:** chuỗi gọi đồng bộ dài làm độ trễ cộng dồn; lỗi lan truyền; khó chịu tải đỉnh.
- **Kết luận:** vi phạm NFR-PERF-001.

### Phương án C — Microservices hướng sự kiện, tách đường nóng/đường nguội *(chọn)*
- **Ưu:** đường lệnh tối giản và nhanh; các miền khác tiêu thụ sự kiện bất đồng bộ; cách ly lỗi tốt; mở rộng theo chiều ngang.
- **Nhược:** phức tạp vận hành cao hơn; nhất quán cuối ở một số khu vực; cần đầu tư mạnh vào quan sát.

### Phương án D — Kiến trúc serverless hoàn toàn
- **Nhược:** độ trễ khởi động lạnh không chấp nhận được cho đường lệnh; khó kiểm soát tài nguyên giờ cao điểm.
- **Kết luận:** loại.

## Quyết định

Chọn **phương án C**: microservices phân tách theo bounded context, giao tiếp bất đồng bộ qua event
backbone là mặc định, đồng bộ (gRPC) chỉ ở những chỗ bắt buộc phải nhất quán mạnh ngay lập tức —
cụ thể là **kiểm tra rủi ro trước giao dịch và phong tỏa tài sản**.

Nguyên tắc bắt buộc kèm theo:
1. **Không dịch vụ đường nguội nào được gọi đồng bộ từ đường nóng.**
2. Mỗi dịch vụ sở hữu dữ liệu riêng; cấm truy cập CSDL của dịch vụ khác.
3. Chỉ tách dịch vụ mới khi thỏa ít nhất hai tiêu chí trong
   [`../03-kien-truc/03-danh-sach-dich-vu.md`](../03-kien-truc/03-danh-sach-dich-vu.md) §10.

## Hệ quả

**Tích cực**
- Ba squad phát hành độc lập theo nhịp riêng.
- Sự cố ở báo cáo/AML không ảnh hưởng đặt lệnh.
- Mở rộng theo chiều ngang cho phần chịu tải cao nhất.

**Tiêu cực / nợ kỹ thuật chấp nhận**
- Vận hành phức tạp hơn: cần đầu tư quan sát, truy vết phân tán ngay từ đầu.
- Nhất quán cuối ở danh mục và báo cáo (chấp nhận trễ ≤ 2 giây).
- Cần saga và bù trừ cho giao dịch phân tán.
- Chi phí hạ tầng cao hơn monolith.

**Cần làm tiếp**
- [ ] Chuẩn hóa thư viện nền: idempotency, outbox, tracing, error handling.
- [ ] Xây mock gateway sàn đầy đủ trước khi phát triển OMS.
- [ ] Thiết lập nền tảng quan sát trước khi triển khai dịch vụ thứ ba.

## Ảnh hưởng

| Khía cạnh | Ảnh hưởng |
|---|---|
| Dịch vụ | Toàn bộ |
| Dữ liệu | Mỗi context một CSDL; không khóa ngoại liên miền |
| API | Hợp đồng nội bộ phải phiên bản hóa |
| Vận hành | Cần đội nền tảng chuyên trách |
| Tuân thủ | Truy vết phải xuyên suốt các dịch vụ (trace_id bắt buộc) |

## Điều kiện xem xét lại

- Nếu sau 12 tháng số dịch vụ vượt 40 mà không có service mesh, cân nhắc gộp bớt.
- Nếu chi phí vận hành vượt 150% dự toán mà lợi ích phát hành không đạt, xem lại mức độ phân tách.
