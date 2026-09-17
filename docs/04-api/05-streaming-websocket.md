# 05. API — Streaming realtime (WebSocket)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Tech Lead — Trading

## 1. Kết nối

```
wss://stream.<domain>/v1/stream
```

Xác thực bằng access token gửi trong bản tin đầu tiên (không đặt token trên query string để tránh lọt vào log).

```json
{ "op": "auth", "token": "eyJhbGciOi...", "req_id": "r-1" }
```

```json
{ "op": "auth", "req_id": "r-1", "success": true, "session_id": "ws-01JBQ9..." }
```

Không xác thực trong 10 giây ⇒ server đóng kết nối.

## 2. Khung bản tin

**Client → Server**

```json
{ "op": "subscribe|unsubscribe|ping|auth", "req_id": "...", "channel": "...", "params": {} }
```

**Server → Client**

```json
{
  "channel": "orders",
  "event": "order.filled",
  "seq": 1042,
  "ts": "2026-09-17T09:16:40.512+07:00",
  "data": {}
}
```

| Trường | Mô tả |
|---|---|
| `seq` | Số thứ tự tăng dần **theo kênh và theo phiên**; client dùng để phát hiện mất bản tin |
| `ts` | Thời điểm sự kiện xảy ra (không phải thời điểm gửi) |

## 3. Danh sách kênh

| Kênh | Nội dung | Phạm vi | Tần suất |
|---|---|---|---|
| `quotes` | Giá khớp, 3 bước giá mua/bán, khối lượng, room ngoại | Theo mã đăng ký | Cao |
| `orderbook` | Sổ lệnh đầy đủ | Theo mã | Rất cao |
| `index` | Chỉ số VN-Index, VN30, HNX-Index | Theo chỉ số | Trung bình |
| `market_status` | Trạng thái phiên giao dịch | Toàn thị trường | Thấp |
| `orders` | Thay đổi trạng thái lệnh | Theo tài khoản | Theo sự kiện |
| `executions` | Khớp lệnh | Theo tài khoản | Theo sự kiện |
| `portfolio` | Cập nhật danh mục, lãi/lỗ | Theo tài khoản | ~1 giây |
| `cash` | Thay đổi số dư tiền | Theo tài khoản | Theo sự kiện |
| `derivatives_positions` | Vị thế phái sinh, MtM | Theo tiểu khoản | ~1 giây |
| `derivatives_margin` | Tỷ lệ sử dụng ký quỹ | Theo tiểu khoản | ~1 giây |
| `alerts` | Cảnh báo margin, gọi ký quỹ, thông báo hệ thống | Theo tài khoản | Theo sự kiện |

## 4. Đăng ký kênh

```json
{
  "op": "subscribe",
  "req_id": "r-2",
  "channel": "quotes",
  "params": { "symbols": ["VNM", "FPT", "VN30F2610"] }
}
```

```json
{
  "op": "subscribe",
  "req_id": "r-3",
  "channel": "orders",
  "params": { "account_no": "068C123456" }
}
```

Kênh riêng tư (`orders`, `executions`, `portfolio`, `cash`, `derivatives_*`, `alerts`) yêu cầu người dùng
là chủ tài khoản hoặc có ủy quyền hợp lệ; nếu không, trả lỗi `403 NO_PERMISSION`.

## 5. Ví dụ bản tin

### `quotes`

```json
{
  "channel": "quotes",
  "event": "quote.update",
  "seq": 88213,
  "ts": "2026-09-17T09:16:40.480+07:00",
  "data": {
    "symbol": "VNM",
    "exchange": "HOSE",
    "reference_price": "61000.00",
    "ceiling_price": "65270.00",
    "floor_price": "56730.00",
    "last_price": "64950.00",
    "last_quantity": 300,
    "total_quantity": 1842300,
    "total_value": "119540000000.00",
    "change": "3950.00",
    "change_percent": "6.48",
    "bids": [
      { "price": "64900.00", "quantity": 12000 },
      { "price": "64800.00", "quantity": 8500 },
      { "price": "64700.00", "quantity": 15200 }
    ],
    "asks": [
      { "price": "65000.00", "quantity": 9800 },
      { "price": "65100.00", "quantity": 11300 },
      { "price": "65200.00", "quantity": 7400 }
    ],
    "foreign": {
      "buy_quantity": 152000,
      "sell_quantity": 98000,
      "room_remaining": 12450000
    },
    "data_freshness": "LIVE"
  }
}
```

> `data_freshness`: `LIVE` | `DELAYED` | `STALE`. Khi mất nguồn dữ liệu, server chuyển sang `STALE` và
> client **bắt buộc hiển thị cảnh báo** — không được hiển thị như dữ liệu trực tiếp.

### `orders`

```json
{
  "channel": "orders",
  "event": "order.partially_filled",
  "seq": 1042,
  "ts": "2026-09-17T09:16:40.512+07:00",
  "data": {
    "order_id": "01JBQ8X5ZK7M2N9P4R6T8W0Y3C",
    "client_order_id": "MOB-20260917-000123",
    "status": "PARTIALLY_FILLED",
    "symbol": "VNM",
    "side": "BUY",
    "quantity": 1000,
    "filled_quantity": 300,
    "remaining_quantity": 700,
    "last_fill_price": "64950.00",
    "last_fill_quantity": 300,
    "average_fill_price": "64950.00"
  }
}
```

### `derivatives_margin`

```json
{
  "channel": "derivatives_margin",
  "event": "margin.updated",
  "seq": 553,
  "ts": "2026-09-17T09:45:00.100+07:00",
  "data": {
    "sub_account_no": "068C123456.8",
    "total_eligible_collateral": "130000000.00",
    "total_required": "114400000.00",
    "usage_ratio": "0.8800",
    "status": "MARGIN_CALL",
    "additional_deposit_to_safe": "13000000.00"
  }
}
```

### `alerts`

```json
{
  "channel": "alerts",
  "event": "alert.margin_call",
  "seq": 7,
  "ts": "2026-09-17T09:45:02.000+07:00",
  "data": {
    "alert_code": "ALT-DER-80",
    "severity": "HIGH",
    "title": "Yêu cầu bổ sung ký quỹ",
    "message": "Tỷ lệ sử dụng tài sản ký quỹ đã đạt 88%. Vui lòng bổ sung 13.000.000 đ trước 09:00 ngày 18/09/2026.",
    "action_url": "/derivatives/margin",
    "deadline": "2026-09-18T09:00:00+07:00"
  }
}
```

## 6. Heartbeat & phát hiện mất bản tin

- Server gửi `{"op":"heartbeat","ts":"..."}` mỗi **15 giây**.
- Client gửi `{"op":"ping","req_id":"..."}`; server trả `pong`.
- Client không nhận heartbeat trong **45 giây** ⇒ chủ động đóng và kết nối lại.
- Client phát hiện `seq` nhảy cóc ⇒ gửi `resync`:

```json
{ "op": "resync", "req_id": "r-9", "channel": "orders", "last_seq": 1041 }
```

Server trả snapshot đầy đủ của kênh, kèm `seq` mới nhất.

## 7. Kết nối lại

```mermaid
flowchart LR
    A[Mất kết nối] --> B[Chờ backoff<br/>1s, 2s, 4s, 8s, tối đa 30s + jitter]
    B --> C[Kết nối lại]
    C --> D[Xác thực]
    D --> E[Đăng ký lại các kênh]
    E --> F[Gọi REST snapshot<br/>lệnh + danh mục + ký quỹ]
    F --> G[Hòa lại luồng realtime]
```

**Quy tắc bắt buộc với client:** sau khi kết nối lại, **luôn** lấy snapshot qua REST trước khi tin vào
luồng realtime. Không được suy diễn trạng thái từ các bản tin nhận được rời rạc.

## 8. Giới hạn

| Giới hạn | Giá trị |
|---|---|
| Số kết nối đồng thời / tài khoản | 5 |
| Số mã đăng ký `quotes` / kết nối | 200 |
| Số mã đăng ký `orderbook` / kết nối | 20 |
| Kích thước bản tin tối đa | 256 KB |
| Số lệnh `subscribe` / phút | 60 |

Vượt giới hạn ⇒ server trả lỗi và có thể đóng kết nối.

## 9. Mã lỗi WebSocket

| `code` | Ý nghĩa |
|---|---|
| `AUTH_REQUIRED` | Chưa xác thực |
| `AUTH_FAILED` | Token không hợp lệ/hết hạn |
| `NO_PERMISSION` | Không có quyền với kênh riêng tư |
| `INVALID_CHANNEL` | Kênh không tồn tại |
| `SUBSCRIPTION_LIMIT_EXCEEDED` | Vượt giới hạn đăng ký |
| `RATE_LIMITED` | Gửi quá nhiều lệnh |
| `INTERNAL_ERROR` | Lỗi phía server |
