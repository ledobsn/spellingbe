# 02. API — Lệnh giao dịch cơ sở

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Tech Lead — Trading

Quy ước chung: [`01-quy-uoc-api.md`](01-quy-uoc-api.md) · Mã lỗi: [`06-ma-loi.md`](06-ma-loi.md)

---

## 1. Đặt lệnh

```http
POST /v1/orders
```

**Headers:** `Authorization`, `Idempotency-Key`, `X-Device-Id`, `X-Transaction-Auth`

**Request**

```json
{
  "account_no": "068C123456",
  "sub_account_no": "068C123456.1",
  "symbol": "VNM",
  "exchange": "HOSE",
  "side": "BUY",
  "order_type": "LO",
  "price": "65000.00",
  "quantity": 1000,
  "time_in_force": "DAY",
  "client_order_id": "MOB-20260917-000123",
  "note": "Mua theo kế hoạch"
}
```

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `account_no` | string | ✔ | Số lưu ký |
| `sub_account_no` | string | ✔ | Tiểu khoản (thường/ký quỹ) |
| `symbol` | string | ✔ | Mã chứng khoán |
| `exchange` | enum | ✔ | `HOSE` \| `HNX` \| `UPCOM` |
| `side` | enum | ✔ | `BUY` \| `SELL` |
| `order_type` | enum | ✔ | `LO` \| `MP` \| `MTL` \| `MOK` \| `MAK` \| `ATO` \| `ATC` \| `PLO` |
| `price` | string | ✔ với `LO` | Bỏ trống với lệnh thị trường |
| `quantity` | integer | ✔ | Theo lô của sàn |
| `time_in_force` | enum | | `DAY` (mặc định) \| `IOC` \| `FOK` |
| `client_order_id` | string | ✔ | Duy nhất theo tài khoản trong ngày |
| `on_behalf_of` | string | | Dùng khi môi giới đặt hộ |

**Response `202 Accepted`**

```json
{
  "data": {
    "order_id": "01JBQ8X5ZK7M2N9P4R6T8W0Y3C",
    "client_order_id": "MOB-20260917-000123",
    "status": "RECEIVED",
    "account_no": "068C123456",
    "symbol": "VNM",
    "side": "BUY",
    "order_type": "LO",
    "price": "65000.00",
    "quantity": 1000,
    "filled_quantity": 0,
    "remaining_quantity": 1000,
    "held_amount": "65032500.00",
    "created_at": "2026-09-17T09:15:02.153+07:00"
  },
  "meta": { "server_time": "2026-09-17T09:15:02.160+07:00" }
}
```

> `202` nghĩa là **đã nhận**, chưa phải đã khớp. Trạng thái tiếp theo đến qua WebSocket
> (xem [`05-streaming-websocket.md`](05-streaming-websocket.md)) hoặc truy vấn lại.

**Lỗi thường gặp**

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 422 | `PRICE_OUT_OF_BAND` | Giá ngoài trần/sàn |
| 422 | `INVALID_TICK_SIZE` | Giá sai bước giá |
| 422 | `INVALID_QUANTITY` | Sai lô hoặc vượt khối lượng tối đa |
| 422 | `INSUFFICIENT_BUYING_POWER` | Không đủ sức mua |
| 422 | `INSUFFICIENT_SECURITIES` | Không đủ chứng khoán khả dụng |
| 422 | `INVALID_SESSION_ORDER_TYPE` | Loại lệnh không hợp lệ trong phiên |
| 422 | `SYMBOL_NOT_TRADABLE` | Mã bị tạm ngừng/hủy niêm yết |
| 422 | `FOREIGN_ROOM_EXCEEDED` | Vượt room nước ngoài |
| 422 | `SYMBOL_NOT_MARGINABLE` | Mua ký quỹ mã ngoài danh mục |
| 423 | `ACC_NOT_TRADABLE` | Tài khoản bị phong tỏa |
| 403 | `NO_PERMISSION` | Không có ủy quyền |
| 503 | `EXCHANGE_UNAVAILABLE` | Mất kết nối gateway sàn |

---

## 2. Truy vấn một lệnh

```http
GET /v1/orders/{order_id}
```

**Response `200`**

```json
{
  "data": {
    "order_id": "01JBQ8X5ZK7M2N9P4R6T8W0Y3C",
    "client_order_id": "MOB-20260917-000123",
    "exchange_order_id": "HOSE-2026091700123456",
    "status": "PARTIALLY_FILLED",
    "symbol": "VNM",
    "side": "BUY",
    "order_type": "LO",
    "price": "65000.00",
    "quantity": 1000,
    "filled_quantity": 300,
    "remaining_quantity": 700,
    "average_fill_price": "64950.00",
    "held_amount": "45522750.00",
    "fee_estimated": "97425.00",
    "executions": [
      {
        "execution_id": "01JBQ8XA2M...",
        "quantity": 300,
        "price": "64950.00",
        "executed_at": "2026-09-17T09:16:40.512+07:00"
      }
    ],
    "placed_by": "CUSTOMER",
    "channel": "MOBILE",
    "created_at": "2026-09-17T09:15:02.153+07:00",
    "updated_at": "2026-09-17T09:16:40.600+07:00"
  }
}
```

---

## 3. Danh sách lệnh

```http
GET /v1/orders?account_no=068C123456&status=ACK,PARTIALLY_FILLED&from=2026-09-17&to=2026-09-17&limit=50
```

| Tham số | Mô tả |
|---|---|
| `account_no` | Bắt buộc |
| `sub_account_no` | Lọc theo tiểu khoản |
| `status` | Danh sách trạng thái, phân tách bằng dấu phẩy |
| `symbol` | Lọc theo mã |
| `side` | `BUY` \| `SELL` |
| `from`, `to` | Khoảng ngày giao dịch (mặc định: hôm nay) |
| `limit`, `cursor` | Phân trang |

---

## 4. Sửa lệnh

```http
PATCH /v1/orders/{order_id}
```

**Request**

```json
{
  "price": "64000.00",
  "quantity": 800
}
```

Chỉ gửi trường cần sửa. Response `202` với trạng thái `AMEND_PENDING`; kết quả cuối đến qua sự kiện.

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 409 | `ORDER_ALREADY_FILLED` | Lệnh đã khớp toàn bộ |
| 409 | `ORDER_NOT_AMENDABLE` | Trạng thái không cho phép sửa |
| 422 | `AMEND_NOT_ALLOWED_IN_SESSION` | Phiên hiện tại không cho sửa (ATO/ATC) |
| 422 | `AMEND_QTY_BELOW_FILLED` | Khối lượng mới nhỏ hơn khối lượng đã khớp |

> **Lưu ý nghiệp vụ:** sửa giá làm **mất ưu tiên thời gian**. Ứng dụng phải cảnh báo người dùng.

---

## 5. Hủy lệnh

```http
DELETE /v1/orders/{order_id}
```

Response `202` với `status: "CANCEL_PENDING"`.

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 409 | `ORDER_ALREADY_FILLED` | Đã khớp toàn bộ |
| 409 | `ORDER_ALREADY_CANCELLED` | Đã hủy trước đó |
| 422 | `CANCEL_NOT_ALLOWED_IN_SESSION` | Phiên không cho hủy |

### Hủy hàng loạt

```http
POST /v1/orders/batch-cancel
```

```json
{
  "account_no": "068C123456",
  "order_ids": ["01JBQ8X5...", "01JBQ8X6..."],
  "filter": { "symbol": "VNM", "side": "BUY" }
}
```

Gửi `order_ids` **hoặc** `filter`, không đồng thời. Response trả kết quả từng lệnh:

```json
{
  "data": {
    "requested": 12,
    "accepted": 10,
    "rejected": 2,
    "results": [
      { "order_id": "01JBQ8X5...", "accepted": true },
      { "order_id": "01JBQ8X6...", "accepted": false, "code": "ORDER_ALREADY_FILLED" }
    ]
  }
}
```

---

## 6. Lịch sử khớp lệnh

```http
GET /v1/executions?account_no=068C123456&from=2026-09-01&to=2026-09-17
```

```json
{
  "data": [
    {
      "execution_id": "01JBQ8XA2M...",
      "order_id": "01JBQ8X5ZK...",
      "symbol": "VNM",
      "side": "BUY",
      "quantity": 300,
      "price": "64950.00",
      "gross_amount": "19485000.00",
      "fee": "29227.00",
      "tax": "0.00",
      "net_amount": "19514227.00",
      "trade_date": "2026-09-17",
      "settlement_date": "2026-09-19",
      "executed_at": "2026-09-17T09:16:40.512+07:00"
    }
  ]
}
```

---

## 7. Kiểm tra trước khi đặt lệnh (dry-run)

```http
POST /v1/orders/validate
```

Nhận cùng payload như đặt lệnh, **không tạo lệnh**. Dùng để hiển thị trước cho người dùng:
số tiền cần phong tỏa, phí dự tính, và cảnh báo nếu có.

```json
{
  "data": {
    "valid": true,
    "estimated_hold_amount": "65032500.00",
    "estimated_fee": "97500.00",
    "buying_power_after": "34967500.00",
    "warnings": [
      { "code": "PRICE_NEAR_CEILING", "message": "Giá đặt gần mức trần." }
    ]
  }
}
```

---

## 8. Sức mua & sức bán

```http
GET /v1/accounts/{sub_account_no}/buying-power?symbol=VNM&price=65000.00
```

```json
{
  "data": {
    "sub_account_no": "068C123456.1",
    "cash_available": "35000000.00",
    "margin_available": "50000000.00",
    "advance_available": "12000000.00",
    "total_buying_power": "97000000.00",
    "max_quantity": 1400,
    "symbol": "VNM",
    "price": "65000.00",
    "margin_ltv_ratio": "0.50"
  }
}
```

```http
GET /v1/accounts/{sub_account_no}/sellable?symbol=VNM
```

```json
{
  "data": {
    "symbol": "VNM",
    "total_quantity": 1000,
    "available_quantity": 800,
    "hold_sell_quantity": 0,
    "pending_receive": [
      { "quantity": 200, "settlement_date": "2026-09-19" }
    ],
    "blocked_quantity": 0
  }
}
```
