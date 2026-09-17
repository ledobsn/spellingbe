# ADR-0003: Chọn Apache Kafka làm xương sống sự kiện

> **Trạng thái:** Accepted
> **Ngày:** 2026-09-17 · **Người đề xuất:** Solution Architect · **Người duyệt:** Trưởng khối CNTT

## Bối cảnh

[ADR-0001](ADR-0001-kien-truc-microservices-event-driven.md) chọn kiến trúc hướng sự kiện và
[ADR-0002](ADR-0002-event-sourcing-cho-order-va-ledger.md) chọn event sourcing. Cả hai đòi hỏi một nền
tảng truyền sự kiện: bền, có thứ tự, phát lại được, chịu được hàng chục nghìn sự kiện mỗi giây ở đỉnh.

## Vấn đề cần giải quyết

Nền tảng nào đáp ứng: (a) không mất sự kiện, (b) bảo toàn thứ tự trong phạm vi tài khoản,
(c) phát lại được lịch sử, (d) nhiều consumer độc lập, (e) có nhân lực vận hành tại Việt Nam?

## Các phương án đã cân nhắc

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| **RabbitMQ** | Quen thuộc, định tuyến linh hoạt | Không giữ log dài hạn, không phát lại tốt, thứ tự yếu | Loại |
| **Apache Pulsar** | Tách tính toán/lưu trữ, đa tenant tốt | Cộng đồng và nhân lực tại VN ít hơn | Dự phòng |
| **Redpanda** | Tương thích Kafka, vận hành đơn giản hơn | Hệ sinh thái công cụ nhỏ hơn | Dự phòng |
| **Apache Kafka** | Bền, thứ tự theo partition, phát lại, hệ sinh thái lớn, nhân lực dồi dào | Vận hành phức tạp, cần tinh chỉnh | **Chọn** |
| **CSDL làm hàng đợi** | Đơn giản | Không mở rộng được, gây tải cho OLTP | Loại |

## Quyết định

Chọn **Apache Kafka**.

### Cấu hình bắt buộc cho topic quan trọng

| Tham số | Giá trị | Lý do |
|---|---|---|
| `replication.factor` | 3 | Chịu mất 1 broker |
| `min.insync.replicas` | 2 | Không mất dữ liệu khi mất 1 replica |
| `acks` (producer) | `all` | Xác nhận khi đã ghi đủ replica |
| `enable.idempotence` | `true` | Chống ghi trùng khi thử lại |
| `retention` (topic sự kiện miền) | ≥ 30 ngày, lưu trữ dài hạn sang object storage | Phát lại & điều tra |

### Quy ước phân vùng (partitioning)

| Topic | Khóa phân vùng | Lý do |
|---|---|---|
| `trading.orders` | `account_no` | Bảo toàn thứ tự sự kiện theo tài khoản |
| `trading.executions` | `account_no` | Như trên |
| `asset.cash-ledger` | `sub_account_no` | Thứ tự bút toán theo tiểu khoản |
| `asset.securities-ledger` | `sub_account_no` | Như trên |
| `derivatives.positions` | `sub_account_no` | Như trên |
| `marketdata.quotes` | `symbol` | Thứ tự giá theo mã |

> **Thứ tự chỉ được bảo đảm trong một partition.** Vì vậy khóa phân vùng phải là đơn vị mà nghiệp vụ
> cần thứ tự — với hầu hết trường hợp là tài khoản/tiểu khoản.

### Quy ước đặt tên topic

```
<domain>.<entity>[.<version>]

trading.orders
trading.executions.v2
asset.cash-ledger
derivatives.positions
marketdata.quotes
```

### Quy ước bắt buộc với consumer

1. **Idempotent receiver:** xử lý cùng sự kiện nhiều lần cho cùng kết quả (lưu `event_id` đã xử lý).
2. **Chịu được sự kiện không theo thứ tự giữa các partition:** không giả định thứ tự toàn cục.
3. **Dead letter topic:** sự kiện xử lý thất bại quá N lần chuyển sang DLT, có cảnh báo và công cụ xử lý lại.
4. **Bỏ qua trường lạ:** schema tiến hóa được; consumer không được vỡ khi gặp trường mới.

### Outbox pattern bắt buộc

Mọi dịch vụ ghi CSDL rồi phát sự kiện phải dùng **transactional outbox**: ghi bản ghi nghiệp vụ và bản ghi
outbox trong cùng một giao dịch CSDL, một tiến trình riêng đọc outbox và đẩy lên Kafka.
Cấm ghi CSDL rồi gọi `producer.send()` trực tiếp — sẽ mất sự kiện khi tiến trình chết giữa hai bước.

## Hệ quả

**Tích cực**
- Nhiều consumer độc lập không ảnh hưởng nhau.
- Phát lại sự kiện phục vụ điều tra, dựng lại read model, xây dịch vụ mới từ lịch sử.
- Đệm tự nhiên khi consumer chậm, chống mất dữ liệu ở đỉnh tải.

**Tiêu cực / nợ kỹ thuật chấp nhận**
- Cần đội có năng lực vận hành Kafka (tinh chỉnh, nâng cấp, xử lý sự cố).
- Phải quản lý schema registry và tiến hóa schema.
- Chi phí lưu trữ cho retention dài.

**Cần làm tiếp**
- [ ] Dựng schema registry và quy trình duyệt thay đổi schema.
- [ ] Chuẩn hóa thư viện producer/consumer nội bộ (outbox, idempotency, DLT, tracing).
- [ ] Thiết lập MirrorMaker sang site dự phòng (xem [`../03-kien-truc/07-ha-dr.md`](../03-kien-truc/07-ha-dr.md)).
- [ ] Đào tạo vận hành Kafka cho đội nền tảng.

## Điều kiện xem xét lại

- Nếu chi phí vận hành Kafka vượt xa lợi ích ở quy mô thực tế sau 12 tháng.
- Nếu Redpanda chứng minh được tính tương thích và giảm đáng kể gánh nặng vận hành.
