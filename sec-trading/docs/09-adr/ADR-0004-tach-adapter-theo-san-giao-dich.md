# ADR-0004: Tách adapter riêng cho từng sàn giao dịch (Anti-Corruption Layer)

> **Trạng thái:** Accepted
> **Ngày:** 2026-09-17 · **Người đề xuất:** Tech Lead — Trading · **Người duyệt:** Solution Architect

## Bối cảnh

Hệ thống phải kết nối tới ba điểm giao dịch với giao thức và quy tắc khác nhau: HOSE, HNX (cơ sở + UPCoM),
và HNX phái sinh. Các Sở thay đổi hệ thống công nghệ theo chu kỳ dài nhưng khi thay đổi thì thay đổi lớn
(ví dụ chuyển sang hệ thống KRX làm đổi giao thức và một số nghiệp vụ). Ngoài ra mỗi sàn có bộ loại lệnh,
phiên giao dịch, quy tắc sửa/hủy riêng.

Kinh nghiệm từ hệ thống cũ: logic giao thức của Sở thấm vào tận tầng nghiệp vụ, nên mỗi lần Sở đổi là
phải sửa hàng chục chỗ rải rác.

## Vấn đề cần giải quyết

Làm sao để thay đổi giao thức của một Sở không lan vào miền nghiệp vụ và không ảnh hưởng các sàn còn lại?

## Các phương án đã cân nhắc

### Phương án A — Một gateway chung, phân nhánh theo sàn bằng `if/switch`
- **Ưu:** ít dịch vụ, ít hạ tầng.
- **Nhược:** một thay đổi của HOSE phải triển khai lại dịch vụ dùng chung cho cả HNX; lỗi ở nhánh này làm sập nhánh kia; kiểm thử phải chạy toàn bộ.

### Phương án B — Thư viện chung nhúng vào `order-service`
- **Nhược:** `order-service` trở thành nơi chứa chi tiết giao thức; mất tính độc lập triển khai; buộc phải khởi động lại dịch vụ lõi khi đổi giao thức.

### Phương án C — Adapter riêng cho từng sàn *(chọn)*
`exchange-gateway-hose`, `exchange-gateway-hnx`, `exchange-gateway-derivatives`, mỗi cái là một dịch vụ độc lập.

## Quyết định

Chọn **phương án C**.

### Hợp đồng nội bộ ổn định

`order-service` chỉ biết một hợp đồng duy nhất, **không phụ thuộc sàn**:

```
SubmitOrder(internal_order) → Ack | Reject(reason_code)
AmendOrder(internal_order_id, changes) → Ack | Reject
CancelOrder(internal_order_id) → Ack | Reject
QueryOrderStatus(internal_order_id) → OrderStatus
[luồng sự kiện ngược] ExchangeAck | ExchangeFill | ExchangeReject | SessionStateChanged
```

Adapter chịu trách nhiệm dịch hai chiều giữa hợp đồng này và giao thức thật của Sở, bao gồm ánh xạ
mã lý do từ chối về tập mã lỗi nội bộ thống nhất.

### Trách nhiệm bắt buộc của mỗi adapter

| # | Trách nhiệm |
|---|---|
| 1 | Quản lý phiên kết nối, xác thực, heartbeat |
| 2 | Quản lý số thứ tự tin nhắn bền vững; khôi phục đúng sau khởi động lại |
| 3 | Xử lý gap fill / resend theo chuẩn giao thức |
| 4 | Điều tiết tốc độ dưới hạn mức của Sở, hàng đợi ưu tiên cho lệnh hủy |
| 5 | Ghi log toàn bộ tin nhắn vào/ra phục vụ tuân thủ và điều tra |
| 6 | Đối chiếu trạng thái lệnh với Sở sau khi kết nối lại |
| 7 | Phát sự kiện thay đổi trạng thái phiên giao dịch |
| 8 | Cung cấp chế độ mô phỏng (mock) đầy đủ cho DEV/SIT/PERF |

### Quy tắc ranh giới

- **Miền nghiệp vụ không bao giờ thấy** cấu trúc tin nhắn, mã lỗi, hay khái niệm riêng của Sở.
- Adapter **không chứa logic nghiệp vụ**: không kiểm tra sức mua, không tính phí, không quyết định từ chối
  vì lý do nghiệp vụ. Nó chỉ dịch và vận chuyển.
- Mọi thay đổi hợp đồng nội bộ đều cần ADR.

## Hệ quả

**Tích cực**
- Sở thay đổi giao thức ⇒ chỉ sửa và triển khai lại một adapter.
- Sự cố kết nối một sàn không ảnh hưởng sàn khác.
- Thêm sàn/thị trường mới = thêm adapter, không đụng miền nghiệp vụ.
- Mock gateway dùng chung hợp đồng nội bộ nên kiểm thử rất gọn.

**Tiêu cực / nợ kỹ thuật chấp nhận**
- Thêm ba dịch vụ để vận hành và giám sát.
- Có mã lặp giữa các adapter (quản lý phiên, số thứ tự) — giảm bằng thư viện chung, nhưng **không** gộp
  thành một dịch vụ.
- Thêm một chặng mạng trong đường lệnh (đã tính vào ngân sách độ trễ ≤ 150 ms).

**Cần làm tiếp**
- [ ] Định nghĩa hợp đồng nội bộ dạng protobuf, phiên bản hóa.
- [ ] Thư viện chung cho quản lý phiên và số thứ tự tin nhắn.
- [ ] Mock gateway đạt đủ khả năng liệt kê trong [`../07-kiem-thu/01-chien-luoc-kiem-thu.md`](../07-kiem-thu/01-chien-luoc-kiem-thu.md) §6.

## Điều kiện xem xét lại

- Nếu chi phí duy trì ba adapter vượt lợi ích và các Sở hội tụ về một giao thức chung.
