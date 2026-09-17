# ADR-0002: Dùng Event Sourcing cho vòng đời lệnh và sổ cái

> **Trạng thái:** Accepted
> **Ngày:** 2026-09-17 · **Người đề xuất:** Solution Architect · **Người duyệt:** CTO, Trưởng bộ phận Tuân thủ

## Bối cảnh

Hai yêu cầu không thể thỏa hiệp trong hệ thống chứng khoán:

1. **Truy vết tuyệt đối:** phải trả lời được "tại 09:16:40 ngày 17/09/2026, lệnh này ở trạng thái nào,
   vì sao, do ai" — phục vụ khiếu nại khách hàng và thanh tra của cơ quan quản lý.
2. **Tái tạo trạng thái:** phải tính lại được số dư tài khoản tại bất kỳ thời điểm nào trong quá khứ.

Mô hình CRUD cập nhật tại chỗ làm mất lịch sử: khi bản ghi bị UPDATE, trạng thái cũ biến mất.

## Vấn đề cần giải quyết

Làm thế nào để lưu trữ trạng thái lệnh và số dư sao cho vừa truy vấn nhanh trong phiên, vừa truy vết được
mọi thay đổi và tái tạo được trạng thái quá khứ?

## Các phương án đã cân nhắc

### Phương án A — CRUD + bảng lịch sử (audit table) bằng trigger
- **Ưu:** quen thuộc, đơn giản; truy vấn hiện tại nhanh.
- **Nhược:** lịch sử là phụ phẩm, dễ lệch với trạng thái chính; trigger khó kiểm thử; tái tạo trạng thái quá khứ phức tạp và không đáng tin.

### Phương án B — Event Sourcing toàn hệ thống
- **Ưu:** nhất quán triệt để.
- **Nhược:** áp dụng cho miền không cần (hồ sơ khách hàng, cấu hình) làm tăng độ phức tạp vô ích.

### Phương án C — Event Sourcing có chọn lọc *(chọn)*
Áp dụng cho `order-service`, `cash-ledger-service`, `securities-ledger-service`,
`derivatives-position-service`. Các miền còn lại dùng CRUD + audit log.

## Quyết định

Chọn **phương án C**.

**Với các miền áp dụng Event Sourcing:**
- Sự kiện là nguồn sự thật duy nhất, **bất biến, append-only**.
- Trạng thái hiện tại là **mô hình đọc (read model)** được dựng từ sự kiện (CQRS).
- Sai sót sửa bằng **sự kiện bù trừ**, không bao giờ sửa/xóa sự kiện cũ.
- Mỗi sự kiện có `event_id`, `sequence_no` (tăng dần trong phạm vi aggregate), `occurred_at`,
  `correlation_id`, `causation_id`, `event_version`.
- Snapshot định kỳ để tránh phải phát lại toàn bộ lịch sử khi khôi phục.

**Với sổ cái, bổ sung nguyên tắc kế toán kép:** mỗi giao dịch gồm các bút toán Nợ – Có cân bằng,
gom theo `transaction_id`; số dư là kết quả tính, không phải giá trị được ghi đè.

## Hệ quả

**Tích cực**
- Truy vết đầy đủ, đáp ứng yêu cầu kiểm toán và thanh tra.
- Tái tạo trạng thái tại bất kỳ thời điểm nào.
- Gỡ lỗi sản xuất dễ hơn nhiều: phát lại chuỗi sự kiện là thấy vấn đề.
- Dễ thêm mô hình đọc mới mà không đụng vào luồng ghi.

**Tiêu cực / nợ kỹ thuật chấp nhận**
- Đội phải học mô hình mới; cần tài liệu và ví dụ mẫu.
- Dung lượng lưu trữ lớn hơn; cần chiến lược phân vùng và lưu trữ lạnh.
- Mô hình đọc nhất quán cuối (độ trễ mục tiêu ≤ 1 giây).
- Thay đổi schema sự kiện phải tương thích ngược, vì sự kiện cũ tồn tại vĩnh viễn.

**Cần làm tiếp**
- [ ] Chuẩn hóa thư viện event store và cơ chế snapshot.
- [ ] Quy ước phiên bản hóa schema sự kiện (upcasting).
- [ ] Công cụ nội bộ: phát lại sự kiện, xem lịch sử một lệnh/tài khoản.

## Ảnh hưởng

| Khía cạnh | Ảnh hưởng |
|---|---|
| Dịch vụ | 4 dịch vụ lõi |
| Dữ liệu | Bảng event store + bảng read model; phân vùng theo thời gian |
| Vận hành | Cần giám sát độ trễ dựng read model |
| Tuân thủ | **Đáp ứng trực tiếp** yêu cầu lưu trữ và truy vết ≥ 10 năm |

## Điều kiện xem xét lại

- Nếu độ trễ dựng read model không đạt ≤ 1 giây ở tải đỉnh sau khi đã tối ưu.
- Nếu chi phí lưu trữ vượt xa dự toán mà lưu trữ lạnh không giải quyết được.
