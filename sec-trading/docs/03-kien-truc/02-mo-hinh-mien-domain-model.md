# 02. Mô hình miền (Domain Model)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / BA Lead

## 1. Bản đồ bounded context

```mermaid
flowchart TB
    subgraph Customer[Customer Context]
        C1[Customer]
        C2[TradingAccount]
        C3[SubAccount]
        C4[Authorization]
    end
    subgraph Trading[Trading Context]
        T1[Order]
        T2[Execution]
        T3[OrderBookSnapshot]
    end
    subgraph Asset[Asset & Ledger Context]
        A1[CashAccount]
        A2[SecuritiesPosition]
        A3[LedgerEntry]
        A4[Hold]
    end
    subgraph Risk[Risk Context]
        R1[RiskProfile]
        R2[Limit]
        R3[MarginAccount]
        R4[MarginCall]
    end
    subgraph Derivatives[Derivatives Context]
        D1[DerivativesPosition]
        D2[MarginRequirement]
        D3[Contract]
        D4[SettlementPrice]
    end
    subgraph PostTrade[Post-trade Context]
        P1[ClearingResult]
        P2[SettlementObligation]
        P3[Reconciliation]
    end
    subgraph Reference[Reference Data Context]
        F1[Security]
        F2[Exchange]
        F3[TradingSession]
        F4[PriceRule]
    end
    subgraph CorpAction[Corporate Action Context]
        CA1[CorporateActionEvent]
        CA2[Entitlement]
    end

    Customer -->|account_no| Trading
    Reference -->|symbol, rules| Trading
    Trading -->|execution| Asset
    Trading -->|execution| Derivatives
    Asset -->|balance| Risk
    Derivatives -->|position| Risk
    Trading -->|trade| PostTrade
    Asset -->|holdings| CorpAction
    CorpAction -->|entitlement| Asset
```

**Quan hệ giữa context** (theo ngôn ngữ DDD):

| Thượng nguồn | Hạ nguồn | Kiểu quan hệ |
|---|---|---|
| Reference Data | Tất cả | Published Language (schema sự kiện & API chuẩn) |
| Customer | Trading, Asset, Risk | Customer–Supplier |
| Trading | Asset, Post-trade, Derivatives | Published Language (sự kiện `Execution`) |
| Sàn GDCK (ngoài) | Trading | Anti-Corruption Layer |
| VSDC (ngoài) | Post-trade, Derivatives | Anti-Corruption Layer |

## 2. Aggregate chính

### 2.1 Order (Trading Context)

```
Order (Aggregate Root)
├── order_id            : định danh nội bộ (ULID)
├── client_order_id     : định danh do client cấp (duy nhất theo tài khoản/ngày)
├── exchange_order_id   : số hiệu lệnh do Sở cấp
├── account_no, sub_account_no
├── symbol, exchange, board
├── side                : BUY | SELL
├── order_type          : LO | MP | MTL | MOK | MAK | ATO | ATC | PLO
├── price, quantity
├── filled_quantity, remaining_quantity, average_fill_price
├── status              : xem máy trạng thái
├── time_in_force       : DAY | IOC | FOK
├── placed_by, on_behalf_of, channel, ip_address
├── created_at, updated_at, version
└── executions[]        : danh sách Execution (entity con)
```

**Bất biến (invariants):**
- `filled_quantity + remaining_quantity ≤ quantity` tại mọi thời điểm.
- `filled_quantity` chỉ tăng, không bao giờ giảm.
- Không được chuyển trạng thái ngược (trừ `AMENDED → ACK`).
- Chỉ Order aggregate được phép thay đổi trạng thái lệnh — không dịch vụ nào khác ghi trực tiếp.

### 2.2 CashAccount (Asset Context)

```
CashAccount (Aggregate Root)
├── sub_account_no
├── currency (VND)
├── ledger_balance      : tính từ các LedgerEntry
├── holds[]             : Hold (order_hold, withdrawal_hold, other)
├── pending_settlements[]: nghĩa vụ T+1/T+2
└── available_balance   : dẫn xuất = ledger_balance − Σ holds
```

**Bất biến:** `available_balance ≥ 0`; mỗi `Hold` có `reference_id` và `expires_at` (nếu áp dụng).

### 2.3 SecuritiesPosition (Asset Context)

```
SecuritiesPosition (Aggregate Root)
├── sub_account_no, symbol
├── total_quantity
├── available_quantity
├── hold_sell_quantity
├── pending_receive[]   : {quantity, settlement_date}
├── blocked_quantity    : {lý do: RESTRICTED | PLEDGED | CA_PENDING | LEGAL}
├── average_cost
└── last_updated_at
```

### 2.4 DerivativesPosition (Derivatives Context)

```
DerivativesPosition (Aggregate Root)
├── sub_account_no, contract_code
├── net_quantity        : dương = LONG, âm = SHORT, 0 = FLAT
├── average_entry_price
├── realized_pnl_today
├── unrealized_pnl      : tính theo giá thị trường
├── initial_margin_required
├── variation_margin
└── last_mtm_at
```

**Bất biến:** vị thế là **ròng** — không tồn tại đồng thời long và short trên cùng `contract_code`
trong cùng tiểu khoản.

### 2.5 MarginAccount (Risk Context)

```
MarginAccount (Aggregate Root)
├── sub_account_no
├── collateral_value      : Σ(chứng khoán × giá × tỷ lệ cho vay)
├── cash_balance
├── outstanding_debt      : gốc + lãi dồn tích
├── equity                : dẫn xuất
├── margin_ratio          : dẫn xuất
├── credit_limit
└── margin_calls[]        : MarginCall (entity)
```

### 2.6 LedgerEntry (Asset Context) — bất biến

```
LedgerEntry (Value Object, append-only)
├── entry_id, transaction_id
├── sub_account_no, account_code
├── debit_amount | credit_amount  (một trong hai > 0)
├── currency
├── reference_type, reference_id   (order, execution, fee, ca, settlement…)
├── idempotency_key
├── booking_date, value_date
└── created_at, created_by
```

## 3. Sự kiện miền (Domain Events)

| Context | Sự kiện | Người tiêu thụ chính |
|---|---|---|
| Trading | `OrderReceived`, `OrderValidated`, `OrderRejected`, `OrderSent`, `OrderAcked`, `OrderAmended`, `OrderCancelled`, `OrderExpired`, `OrderFilled`, `OrderPartiallyFilled` | Portfolio, Risk, Clearing, Audit, Streaming |
| Asset | `CashHeld`, `CashReleased`, `CashDebited`, `CashCredited`, `SecuritiesHeld`, `SecuritiesReceived`, `SecuritiesDelivered` | Risk, Portfolio, Reporting |
| Derivatives | `PositionOpened`, `PositionIncreased`, `PositionReduced`, `PositionClosed`, `PositionReversed`, `MarkedToMarket`, `MarginCallIssued`, `ForcedCloseExecuted` | Risk, Clearing, Notification |
| Risk | `MarginRatioChanged`, `MarginCallIssued`, `MarginCallResolved`, `ForceSellTriggered`, `LimitBreached` | Notification, Reporting, Trading |
| Post-trade | `ClearingResultReceived`, `SettlementObligationCreated`, `SettlementCompleted`, `SettlementFailed`, `ReconciliationMismatchDetected` | Asset, Reporting, Ops |
| Corporate Action | `CorporateActionAnnounced`, `EntitlementCalculated`, `EntitlementDistributed` | Asset, Portfolio, Notification |
| Customer | `CustomerRegistered`, `KycPassed`, `AccountActivated`, `AccountSuspended` | Trading, Risk, Reporting |

**Quy ước sự kiện:**
- Đặt tên ở **thì quá khứ**, mô tả sự việc đã xảy ra.
- Bất biến, không sửa; sửa sai bằng sự kiện bù trừ.
- Chứa đủ dữ liệu để consumer xử lý mà không phải gọi ngược lại producer.
- Có `event_id`, `event_type`, `event_version`, `occurred_at`, `correlation_id`, `causation_id`.

## 4. Ngôn ngữ chung (Ubiquitous Language) — lưu ý dịch thuật

| Tiếng Việt nghiệp vụ | Thuật ngữ mã nguồn | Không dùng |
|---|---|---|
| Lệnh | `Order` | `Command`, `Request` |
| Khớp lệnh | `Execution` / `Fill` | `Match` (dễ nhầm với khớp của Sở) |
| Vị thế | `Position` | `Holding` (dành cho cơ sở) |
| Số dư khả dụng | `available_balance` | `balance` trần trụi |
| Phong tỏa | `Hold` | `Lock`, `Freeze` |
| Chứng khoán chờ về | `pending_receive` | `unsettled` |
| Tỷ lệ ký quỹ | `margin_ratio` | `leverage` |
| Gọi ký quỹ | `MarginCall` | `Warning` |
| Bán giải chấp | `ForceSell` | `AutoSell` |
| Giá thanh toán cuối ngày | `daily_settlement_price` | `close_price` |
| Sự kiện quyền | `CorporateAction` | `Dividend` (chỉ là một loại) |

> Tên trong mã nguồn, schema sự kiện, API và tài liệu **phải thống nhất**. Thay đổi thuật ngữ là thay đổi
> phá vỡ (breaking change), cần ADR.

## 5. Quy tắc sở hữu dữ liệu

| Dữ liệu | Chủ sở hữu duy nhất | Các dịch vụ khác truy cập bằng |
|---|---|---|
| Trạng thái lệnh | `order-service` | Sự kiện / API đọc |
| Số dư tiền | `cash-ledger-service` | Sự kiện / API đọc |
| Số dư chứng khoán | `securities-ledger-service` | Sự kiện / API đọc |
| Vị thế phái sinh | `derivatives-position-service` | Sự kiện / API đọc |
| Hồ sơ khách hàng | `customer-service` | API đọc (có cache) |
| Dữ liệu tham chiếu | `reference-data-service` | Bản sao đọc cục bộ, cập nhật qua sự kiện |

**Cấm tuyệt đối:** hai dịch vụ ghi vào cùng một bảng; truy cập trực tiếp cơ sở dữ liệu của dịch vụ khác.
