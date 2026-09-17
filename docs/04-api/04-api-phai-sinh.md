# 04. API — Chứng khoán phái sinh

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Tech Lead — Derivatives

## 1. Danh sách hợp đồng đang niêm yết

```http
GET /v1/derivatives/contracts?underlying=VN30&status=ACTIVE
```

```json
{
  "data": [
    {
      "contract_code": "VN30F2610",
      "underlying": "VN30",
      "contract_type": "INDEX_FUTURES",
      "multiplier": 100000,
      "tick_size": "0.1",
      "currency": "VND",
      "first_trading_date": "2026-05-21",
      "last_trading_date": "2026-10-15",
      "final_settlement_date": "2026-10-16",
      "settlement_method": "CASH",
      "price_limit_percent": "7.0",
      "reference_price": "1320.0",
      "ceiling_price": "1412.4",
      "floor_price": "1227.6",
      "initial_margin_rate": "0.17",
      "margin_rate_effective_from": "2026-09-18",
      "margin_rate_source": "Thông báo VSDC số ... ngày 18/09/2026"
    }
  ]
}
```

> Các trường `initial_margin_rate`, `price_limit_percent`, `multiplier`, `tick_size` là **tham số vận hành
> có ngày hiệu lực** — xem [`../10-phap-ly/02-phan-lop-rule-va-parameter.md`](../10-phap-ly/02-phan-lop-rule-va-parameter.md).
> Client **không được cache vĩnh viễn**; phải làm mới theo `margin_rate_effective_from`.

## 2. Đặt lệnh phái sinh

```http
POST /v1/derivatives/orders
```

**Headers:** `Idempotency-Key`, `X-Device-Id`, `X-Transaction-Auth`

```json
{
  "sub_account_no": "068C123456.8",
  "contract_code": "VN30F2610",
  "side": "BUY",
  "order_type": "LO",
  "price": "1320.0",
  "quantity": 5,
  "time_in_force": "DAY",
  "client_order_id": "DER-20260917-000045"
}
```

**Response `202`**

```json
{
  "data": {
    "order_id": "01JBQ9C7...",
    "status": "RECEIVED",
    "contract_code": "VN30F2610",
    "side": "BUY",
    "quantity": 5,
    "price": "1320.0",
    "contract_value": "660000000.00",
    "initial_margin_required": "112200000.00",
    "position_after_fill": {
      "net_quantity": 5,
      "direction": "LONG"
    },
    "created_at": "2026-09-17T09:30:10.220+07:00"
  }
}
```

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 422 | `INSUFFICIENT_MARGIN` | Tài sản ký quỹ không đủ cho IM yêu cầu |
| 422 | `POSITION_LIMIT_EXCEEDED` | Vượt giới hạn vị thế |
| 422 | `CONTRACT_EXPIRING` | Mã đáo hạn, chỉ cho phép đóng vị thế |
| 422 | `MARGIN_USAGE_TOO_HIGH` | Tỷ lệ sử dụng ký quỹ ≥ ngưỡng, chặn mở vị thế mới |
| 422 | `PRICE_OUT_OF_BAND` | Giá ngoài biên độ |
| 422 | `INVALID_TICK_SIZE` | Giá không đúng bước giá 0,1 điểm |
| 423 | `DERIVATIVES_ACCOUNT_SUSPENDED` | Tiểu khoản phái sinh bị đình chỉ |

**Ghi chú nghiệp vụ:** lệnh **đóng** vị thế được kiểm tra nhẹ hơn lệnh **mở** — hệ thống tự nhận diện
dựa trên vị thế ròng hiện tại và chiều lệnh.

## 3. Vị thế hiện tại

```http
GET /v1/derivatives/positions?sub_account_no=068C123456.8
```

```json
{
  "data": {
    "sub_account_no": "068C123456.8",
    "positions": [
      {
        "contract_code": "VN30F2610",
        "direction": "LONG",
        "net_quantity": 5,
        "average_entry_price": "1320.0",
        "market_price": "1315.0",
        "contract_value": "657500000.00",
        "unrealized_pnl": "-2500000.00",
        "realized_pnl_today": "0.00",
        "initial_margin_required": "111775000.00",
        "last_trading_date": "2026-10-15",
        "days_to_expiry": 28
      }
    ],
    "summary": {
      "total_unrealized_pnl": "-2500000.00",
      "total_realized_pnl_today": "0.00",
      "total_initial_margin": "111775000.00"
    },
    "as_of": "2026-09-17T09:45:00+07:00"
  }
}
```

## 4. Tài sản ký quỹ & tỷ lệ sử dụng

```http
GET /v1/derivatives/margin?sub_account_no=068C123456.8
```

```json
{
  "data": {
    "sub_account_no": "068C123456.8",
    "collateral": {
      "cash": "130000000.00",
      "securities_value_after_haircut": "0.00",
      "total_eligible": "130000000.00",
      "cash_ratio": "1.0000",
      "minimum_cash_ratio_required": "0.8000"
    },
    "requirements": {
      "initial_margin": "111775000.00",
      "variation_margin": "-2500000.00",
      "delivery_margin": "0.00",
      "fees_payable": "125000.00",
      "total_required": "114400000.00"
    },
    "usage_ratio": "0.8800",
    "status": "MARGIN_CALL",
    "thresholds": {
      "warning": "0.7000",
      "margin_call": "0.8000",
      "danger": "0.9000",
      "force_close": "1.0000"
    },
    "additional_deposit_to_safe": "13000000.00",
    "withdrawable_amount": "0.00",
    "as_of": "2026-09-17T09:45:00+07:00"
  }
}
```

## 5. Nộp / rút ký quỹ

```http
POST /v1/derivatives/margin/deposits
```

```json
{
  "sub_account_no": "068C123456.8",
  "amount": "50000000.00",
  "source_sub_account_no": "068C123456.1"
}
```

```http
POST /v1/derivatives/margin/withdrawals
```

```json
{
  "sub_account_no": "068C123456.8",
  "amount": "20000000.00",
  "target_sub_account_no": "068C123456.1"
}
```

| Trạng thái | Ý nghĩa |
|---|---|
| `PENDING_VSDC` | Đã gửi yêu cầu, chờ VSDC xác nhận |
| `COMPLETED` | VSDC xác nhận, tài sản ký quỹ đã cập nhật |
| `REJECTED` | VSDC từ chối, kèm lý do |

## 6. Ký quỹ bằng chứng khoán

```http
GET /v1/derivatives/collateral/eligible-securities
```

```json
{
  "data": [
    {
      "symbol": "ABC",
      "haircut_rate": "0.30",
      "max_quantity_per_account": 100000,
      "effective_from": "2026-09-01",
      "source_document": "Thông báo VSDC số ..."
    }
  ]
}
```

```http
POST /v1/derivatives/collateral
```

```json
{
  "sub_account_no": "068C123456.8",
  "symbol": "ABC",
  "quantity": 10000,
  "action": "DEPOSIT"
}
```

| HTTP | `code` | Nguyên nhân |
|---|---|---|
| 422 | `SECURITY_NOT_ELIGIBLE_COLLATERAL` | Mã không trong danh mục được chấp nhận |
| 422 | `CASH_MARGIN_RATIO_VIOLATION` | Vi phạm tỷ lệ ký quỹ bằng tiền tối thiểu |
| 422 | `INSUFFICIENT_SECURITIES` | Không đủ chứng khoán khả dụng |

## 7. Thông báo gọi ký quỹ

```http
GET /v1/derivatives/margin-calls?sub_account_no=068C123456.8&status=OPEN
```

```json
{
  "data": [
    {
      "margin_call_id": "MC-20260917-0042",
      "sub_account_no": "068C123456.8",
      "issued_at": "2026-09-17T09:45:02+07:00",
      "usage_ratio_at_issue": "0.8800",
      "required_amount": "13000000.00",
      "deadline": "2026-09-18T09:00:00+07:00",
      "status": "OPEN",
      "channels_notified": ["PUSH", "SMS", "EMAIL"]
    }
  ]
}
```

## 8. Lịch sử lãi/lỗ và quyết toán cuối ngày

```http
GET /v1/derivatives/settlements?sub_account_no=068C123456.8&from=2026-09-01&to=2026-09-17
```

```json
{
  "data": [
    {
      "business_date": "2026-09-17",
      "contract_code": "VN30F2610",
      "daily_settlement_price": "1305.0",
      "open_position": 5,
      "variation_margin": "-7500000.00",
      "trading_fee": "100000.00",
      "position_management_fee": "15000.00",
      "collateral_management_fee": "10000.00",
      "net_settlement_amount": "-7625000.00",
      "cash_settlement_date": "2026-09-18",
      "status": "SETTLED"
    }
  ]
}
```

## 9. Lịch đáo hạn

```http
GET /v1/derivatives/expiry-calendar?underlying=VN30&year=2026
```

```json
{
  "data": [
    {
      "contract_code": "VN30F2610",
      "last_trading_date": "2026-10-15",
      "final_settlement_date": "2026-10-16",
      "settlement_method": "CASH",
      "final_settlement_price": null
    }
  ]
}
```

## 10. Hợp đồng tương lai trái phiếu Chính phủ

> ⚠️ **Luồng xử lý tách biệt hoàn toàn** với HĐTL chỉ số: thanh toán bằng **chuyển giao vật chất (DVP),
> chu kỳ E+3**, có rổ trái phiếu giao nhận và hệ số chuyển đổi.

```http
GET /v1/derivatives/contracts/{contract_code}/deliverable-basket
```

```json
{
  "data": {
    "contract_code": "GB10F2612",
    "settlement_method": "PHYSICAL_DELIVERY",
    "settlement_cycle": "E+3",
    "deliverable_bonds": [
      {
        "bond_code": "TD2035xxxx",
        "conversion_factor": "0.987654",
        "outstanding_value": "15000000000000.00",
        "is_ctd": true
      }
    ]
  }
}
```

```http
POST /v1/derivatives/delivery-notices
```

```json
{
  "sub_account_no": "068C123456.8",
  "contract_code": "GB10F2612",
  "quantity": 10,
  "bond_code": "TD2035xxxx"
}
```

Chi tiết nghiệp vụ: [`../01-nghiep-vu/07-giao-dich-phai-sinh.md`](../01-nghiep-vu/07-giao-dich-phai-sinh.md).
