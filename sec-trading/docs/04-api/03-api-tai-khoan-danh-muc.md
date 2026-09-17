# 03. API — Tài khoản, tiền & danh mục

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Tech Lead — Assets

## 1. Thông tin tài khoản

```http
GET /v1/accounts/{account_no}
```

```json
{
  "data": {
    "account_no": "068C123456",
    "customer_name": "NGUYEN VAN A",
    "status": "ACTIVE",
    "open_date": "2024-03-15",
    "broker": { "id": "BR0142", "name": "Tran Thi B" },
    "sub_accounts": [
      { "sub_account_no": "068C123456.1", "type": "NORMAL", "status": "ACTIVE" },
      { "sub_account_no": "068C123456.6", "type": "MARGIN", "status": "ACTIVE" },
      { "sub_account_no": "068C123456.8", "type": "DERIVATIVES", "status": "ACTIVE" }
    ],
    "investor_type": "INDIVIDUAL",
    "is_foreign": false
  }
}
```

## 2. Số dư tiền

```http
GET /v1/accounts/{sub_account_no}/cash-balance
```

```json
{
  "data": {
    "sub_account_no": "068C123456.1",
    "currency": "VND",
    "ledger_balance": "150000000.00",
    "available_balance": "84967500.00",
    "hold_order": "65032500.00",
    "hold_other": "0.00",
    "pending_sell": [
      { "amount": "19485000.00", "settlement_date": "2026-09-19" }
    ],
    "advanceable_amount": "19455772.00",
    "as_of": "2026-09-17T09:20:00+07:00"
  }
}
```

## 3. Danh mục chứng khoán

```http
GET /v1/portfolio?sub_account_no=068C123456.1
```

```json
{
  "data": {
    "sub_account_no": "068C123456.1",
    "summary": {
      "market_value": "612000000.00",
      "total_cost": "580000000.00",
      "unrealized_pnl": "32000000.00",
      "unrealized_pnl_percent": "5.52",
      "realized_pnl_today": "1250000.00"
    },
    "positions": [
      {
        "symbol": "VNM",
        "exchange": "HOSE",
        "total_quantity": 1000,
        "available_quantity": 800,
        "hold_sell_quantity": 0,
        "pending_receive": [
          { "quantity": 200, "settlement_date": "2026-09-19" }
        ],
        "blocked_quantity": 0,
        "pledged_quantity": 0,
        "average_cost": "58000.00",
        "market_price": "61200.00",
        "market_value": "61200000.00",
        "unrealized_pnl": "3200000.00",
        "unrealized_pnl_percent": "5.52",
        "weight_percent": "10.00"
      }
    ],
    "as_of": "2026-09-17T09:20:00+07:00"
  }
}
```

## 4. Nộp tiền — hướng dẫn chuyển khoản

```http
GET /v1/cash/deposit-instruction?account_no=068C123456
```

```json
{
  "data": {
    "bank_name": "Ngân hàng TMCP X",
    "account_number": "1234567890",
    "account_name": "CONG TY CHUNG KHOAN Y",
    "transfer_content": "068C123456 NOP TIEN",
    "qr_code": "data:image/png;base64,...",
    "note": "Nội dung chuyển khoản phải giữ nguyên để hệ thống ghi nhận tự động."
  }
}
```

## 5. Rút tiền

```http
POST /v1/cash/withdrawals
```

**Headers:** `Idempotency-Key`, `X-Transaction-Auth`

```json
{
  "sub_account_no": "068C123456.1",
  "amount": "20000000.00",
  "bank_account_id": "BA-0007",
  "note": "Rut tien ca nhan"
}
```

**Response `202`**

```json
{
  "data": {
    "withdrawal_id": "01JBQ9A2...",
    "status": "PENDING_APPROVAL",
    "amount": "20000000.00",
    "fee": "11000.00",
    "estimated_completion": "2026-09-17T14:00:00+07:00"
  }
}
```

| Trạng thái | Ý nghĩa |
|---|---|
| `PENDING_APPROVAL` | Chờ duyệt (theo hạn mức) |
| `PROCESSING` | Đã gửi lệnh chuyển tiền tới ngân hàng |
| `COMPLETED` | Ngân hàng xác nhận thành công |
| `FAILED` | Thất bại, tiền đã được hoàn về số dư |
| `PENDING_VERIFICATION` | Không xác định được kết quả, đang tra soát thủ công |

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 422 | `INSUFFICIENT_AVAILABLE_BALANCE` | Không đủ số dư khả dụng |
| 422 | `MARGIN_WITHDRAWAL_LIMIT` | Rút làm vi phạm tỷ lệ ký quỹ |
| 422 | `BANK_ACCOUNT_NOT_VERIFIED` | Tài khoản nhận chưa xác minh |
| 422 | `WITHDRAWAL_COOLING_PERIOD` | Vừa đổi thông tin ngân hàng, còn trong thời gian chờ |
| 422 | `DAILY_WITHDRAWAL_LIMIT_EXCEEDED` | Vượt hạn mức rút trong ngày |

## 6. Chuyển tiền giữa các tiểu khoản

```http
POST /v1/cash/internal-transfers
```

```json
{
  "from_sub_account_no": "068C123456.1",
  "to_sub_account_no": "068C123456.8",
  "amount": "100000000.00",
  "purpose": "DERIVATIVES_MARGIN_DEPOSIT"
}
```

> Chuyển sang tiểu khoản phái sinh là **nộp ký quỹ** — phải chờ VSDC xác nhận trước khi tài sản ký quỹ
> khả dụng tăng. Xem [`04-api-phai-sinh.md`](04-api-phai-sinh.md).

## 7. Ứng trước tiền bán

```http
GET /v1/cash/advance-eligibility?sub_account_no=068C123456.1
```

```json
{
  "data": {
    "eligible_amount": "19455772.00",
    "items": [
      {
        "execution_id": "01JBQ8XA2M...",
        "symbol": "VNM",
        "sell_amount": "19485000.00",
        "eligible_amount": "19455772.00",
        "settlement_date": "2026-09-19",
        "estimated_fee": "8531.00"
      }
    ],
    "interest_rate_annual": "0.108"
  }
}
```

```http
POST /v1/cash/advances
```

```json
{
  "sub_account_no": "068C123456.1",
  "amount": "19000000.00"
}
```

## 8. Sao kê

```http
GET /v1/statements/cash?sub_account_no=068C123456.1&from=2026-09-01&to=2026-09-17
GET /v1/statements/securities?sub_account_no=068C123456.1&from=2026-09-01&to=2026-09-17
```

```json
{
  "data": [
    {
      "booking_date": "2026-09-17",
      "value_date": "2026-09-19",
      "description": "Mua 300 VNM giá 64.950",
      "reference_type": "EXECUTION",
      "reference_id": "01JBQ8XA2M...",
      "debit": "19514227.00",
      "credit": "0.00",
      "balance_after": "130485773.00"
    }
  ]
}
```

## 9. Sự kiện quyền của khách hàng

```http
GET /v1/corporate-actions?account_no=068C123456&status=UPCOMING
```

```json
{
  "data": [
    {
      "ca_id": "CA-2026-XYZ-001",
      "symbol": "XYZ",
      "type": "CASH_DIVIDEND",
      "ex_date": "2026-09-25",
      "record_date": "2026-09-26",
      "payment_date": "2026-10-15",
      "ratio": "1500.00",
      "unit": "VND_PER_SHARE",
      "estimated_quantity": 1000,
      "estimated_gross_amount": "1500000.00",
      "estimated_tax": "75000.00",
      "estimated_net_amount": "1425000.00",
      "status": "ANNOUNCED",
      "action_required": false
    },
    {
      "ca_id": "CA-2026-XYZ-002",
      "symbol": "XYZ",
      "type": "RIGHTS",
      "ex_date": "2026-09-25",
      "record_date": "2026-09-26",
      "ratio": "0.20",
      "subscription_price": "10000.00",
      "registration_deadline": "2026-10-20T15:00:00+07:00",
      "entitled_quantity": 200,
      "required_amount": "2000000.00",
      "status": "REGISTRATION_OPEN",
      "action_required": true
    }
  ]
}
```

### Đăng ký thực hiện quyền mua

```http
POST /v1/corporate-actions/{ca_id}/subscriptions
```

```json
{
  "sub_account_no": "068C123456.1",
  "quantity": 200
}
```

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 422 | `CA_REGISTRATION_CLOSED` | Quá hạn đăng ký |
| 422 | `CA_QUANTITY_EXCEEDS_ENTITLEMENT` | Vượt số quyền được phân bổ |
| 422 | `INSUFFICIENT_AVAILABLE_BALANCE` | Không đủ tiền nộp mua |
