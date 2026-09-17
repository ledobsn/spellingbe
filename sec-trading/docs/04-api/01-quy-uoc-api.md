# 01. Quy ước API

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / API Design Owner

## 1. Nguyên tắc

1. **API-first:** định nghĩa OpenAPI trước, hiện thực sau; đặc tả là hợp đồng.
2. **Tài nguyên, không phải hành động:** `POST /orders`, không phải `POST /placeOrder`.
3. **Tương thích ngược:** thêm trường tùy chọn được; xóa/đổi ngữ nghĩa là breaking change.
4. **Idempotent theo mặc định** cho mọi thao tác ghi có rủi ro trùng lặp.
5. **Lỗi phải hành động được:** nói rõ chuyện gì, vì sao, làm gì tiếp theo.

## 2. Định dạng chung

| Mục | Quy ước |
|---|---|
| Giao thức | HTTPS (TLS 1.3) bắt buộc |
| Đường dẫn gốc | `https://api.<domain>/v1` |
| Định dạng | `application/json; charset=utf-8` |
| Kiểu đặt tên trường | `snake_case` |
| Thời gian | ISO-8601 có offset: `2026-09-17T09:15:00+07:00` |
| Ngày giao dịch | `YYYY-MM-DD` |
| Tiền & giá | **Chuỗi số thập phân**, ví dụ `"65000.00"` — tránh sai số số thực |
| Khối lượng | Số nguyên |
| Tiền tệ | `VND` (ISO-4217) |
| Enum | CHỮ HOA có gạch dưới: `PARTIALLY_FILLED` |
| Định danh | ULID/UUID dạng chuỗi |
| Phân trang | `?limit=50&cursor=<opaque>` (cursor-based) |
| Sắp xếp | `?sort=-created_at` (dấu `-` = giảm dần) |
| Lọc | `?status=FILLED&symbol=VNM&from=2026-09-01&to=2026-09-17` |

## 3. Header chuẩn

### Request

| Header | Bắt buộc | Mô tả |
|---|---|---|
| `Authorization: Bearer <token>` | ✔ | Access token |
| `Idempotency-Key` | ✔ với POST ghi | UUID do client sinh, duy nhất trong 24 giờ |
| `X-Request-Id` | Khuyến nghị | Định danh request của client, dùng để truy vết |
| `X-Device-Id` | ✔ với giao dịch | Định danh thiết bị đã đăng ký |
| `X-Transaction-Auth` | ✔ với lệnh & rút tiền | PIN/OTP/chữ ký đã mã hóa |
| `Accept-Language` | Tùy chọn | `vi` (mặc định) hoặc `en` |

### Response

| Header | Mô tả |
|---|---|
| `X-Request-Id` | Trả lại giá trị client gửi, hoặc sinh mới |
| `X-Trace-Id` | Định danh trace phía server (dùng khi báo lỗi cho bộ phận hỗ trợ) |
| `X-RateLimit-Limit` / `X-RateLimit-Remaining` / `X-RateLimit-Reset` | Thông tin giới hạn tốc độ |
| `X-Server-Time` | Thời điểm máy chủ, giúp client đồng bộ |

## 4. Cấu trúc phản hồi

### Thành công — đối tượng đơn

```json
{
  "data": {
    "order_id": "01JBQ8X5ZK7M2N9P4R6T8W0Y3C",
    "status": "ACK"
  },
  "meta": {
    "server_time": "2026-09-17T09:15:02.153+07:00"
  }
}
```

### Thành công — danh sách

```json
{
  "data": [ { "order_id": "..." } ],
  "meta": {
    "server_time": "2026-09-17T09:15:02.153+07:00",
    "count": 50
  },
  "links": {
    "next": "/v1/orders?limit=50&cursor=eyJpZCI6..."
  }
}
```

### Lỗi

```json
{
  "error": {
    "code": "INSUFFICIENT_BUYING_POWER",
    "message": "Sức mua không đủ để thực hiện lệnh này.",
    "detail": "Giá trị lệnh 65.032.500 đ vượt sức mua khả dụng 35.000.000 đ.",
    "action": "Nạp thêm tiền hoặc giảm khối lượng đặt lệnh.",
    "field": "quantity",
    "context": {
      "required_amount": "65032500.00",
      "available_amount": "35000000.00"
    },
    "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
    "timestamp": "2026-09-17T09:15:02.153+07:00"
  }
}
```

**Bắt buộc:** `code`, `message` (tiếng Việt, cho người dùng cuối), `trace_id`.
`detail` và `action` bắt buộc với lỗi nghiệp vụ mà người dùng có thể tự xử lý.

## 5. Mã trạng thái HTTP

| Mã | Dùng khi |
|---|---|
| `200 OK` | Truy vấn thành công; thao tác đồng bộ hoàn tất |
| `201 Created` | Tạo tài nguyên đồng bộ |
| `202 Accepted` | **Đặt lệnh** — đã nhận, kết quả cuối đến bất đồng bộ |
| `204 No Content` | Xóa/hủy thành công không có nội dung trả về |
| `400 Bad Request` | Sai cú pháp, thiếu trường bắt buộc |
| `401 Unauthorized` | Token thiếu/hết hạn |
| `403 Forbidden` | Không đủ quyền, không có ủy quyền |
| `404 Not Found` | Tài nguyên không tồn tại hoặc không thuộc về người gọi |
| `409 Conflict` | Xung đột trạng thái (ví dụ hủy lệnh đã khớp) |
| `422 Unprocessable Entity` | **Vi phạm quy tắc nghiệp vụ** (giá ngoài biên độ, không đủ sức mua) |
| `423 Locked` | Tài khoản bị phong tỏa/đình chỉ |
| `429 Too Many Requests` | Vượt giới hạn tốc độ |
| `500 Internal Server Error` | Lỗi không lường trước |
| `503 Service Unavailable` | Phụ thuộc quan trọng không khả dụng (ví dụ mất gateway sàn) |

**Nguyên tắc:** lỗi nghiệp vụ dùng `422` với mã lỗi cụ thể, **không** trả `400` chung chung.

## 6. Idempotency

```mermaid
flowchart LR
    A[Client gửi POST<br/>Idempotency-Key: K] --> B{Đã thấy K?}
    B -->|Chưa| C[Xử lý, lưu kết quả theo K]
    C --> D[Trả kết quả]
    B -->|Rồi, cùng payload| E[Trả lại kết quả đã lưu<br/>không xử lý lại]
    B -->|Rồi, khác payload| F[409 IDEMPOTENCY_KEY_REUSED]
```

| Quy tắc | Chi tiết |
|---|---|
| Phạm vi khóa | Theo tài khoản + endpoint |
| Thời gian lưu | 24 giờ |
| So sánh payload | Băm nội dung request; khác nhau ⇒ `409` |
| Bắt buộc | Mọi `POST` tạo lệnh, chuyển tiền, rút tiền, nộp ký quỹ |

## 7. Giới hạn tốc độ (Rate limiting)

| Nhóm endpoint | Giới hạn mặc định | Ghi chú |
|---|---|---|
| Đọc danh mục, sổ lệnh | 60 req/phút/tài khoản | |
| Đặt/sửa/hủy lệnh | 20 req/giây/tài khoản | Bảo vệ hạn mức Sở |
| Dữ liệu thị trường (REST) | 120 req/phút | Khuyến khích dùng WebSocket |
| Đăng nhập / OTP | 5 req/phút/định danh | Chống dò mật khẩu |
| Open API tổ chức | Theo hợp đồng | Cấu hình riêng |

Vượt giới hạn ⇒ `429` kèm `Retry-After`.

## 8. Phiên bản hóa

| Loại thay đổi | Cách xử lý |
|---|---|
| Thêm trường tùy chọn vào response | Không tăng phiên bản |
| Thêm endpoint mới | Không tăng phiên bản |
| Thêm giá trị enum mới | Không tăng phiên bản — **client phải chịu được giá trị lạ** |
| Đổi kiểu dữ liệu, đổi ngữ nghĩa, xóa trường | **Phiên bản mới** (`/v2`) |
| Ngừng hỗ trợ phiên bản cũ | Thông báo trước ≥ 6 tháng với đối tác ngoài |

## 9. Bảo mật API

- Mọi endpoint yêu cầu xác thực, trừ danh sách trắng rõ ràng (health check, dữ liệu công khai).
- Endpoint ghi yêu cầu `X-Transaction-Auth` cho lệnh và giao dịch tiền.
- Kiểm tra quyền sở hữu tài nguyên ở **mọi** endpoint: người gọi có được xem/thao tác tài khoản này không.
- Không bao giờ trả về thông tin của tài khoản khác dù chỉ là thông báo lỗi (`404`, không phải `403`,
  khi tài nguyên không thuộc người gọi).
- Ghi log truy cập đầy đủ: ai, gọi gì, khi nào, từ đâu, kết quả.

## 10. Danh sách kiểm tra khi thêm endpoint mới

- [ ] Đã cập nhật đặc tả OpenAPI.
- [ ] Đã định nghĩa mã lỗi trong [`06-ma-loi.md`](06-ma-loi.md).
- [ ] Đã xác định có cần `Idempotency-Key` không.
- [ ] Đã xác định giới hạn tốc độ.
- [ ] Đã kiểm tra quyền sở hữu tài nguyên.
- [ ] Đã thêm metric và trace.
- [ ] Đã có contract test.
- [ ] Đã cập nhật tài liệu cho đối tác nếu là API công khai.
