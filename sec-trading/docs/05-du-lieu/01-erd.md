# 01. Mô hình quan hệ thực thể (ERD)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Data Architect

Sơ đồ dưới đây là **mô hình logic theo miền**. Trong triển khai, mỗi bounded context sở hữu cơ sở dữ liệu
riêng — quan hệ liên miền là **tham chiếu logic**, không phải khóa ngoại vật lý.

## 1. Miền Customer

```mermaid
erDiagram
    CUSTOMER ||--o{ TRADING_ACCOUNT : "sở hữu"
    TRADING_ACCOUNT ||--|{ SUB_ACCOUNT : "gồm"
    CUSTOMER ||--o{ CUSTOMER_DOCUMENT : "có"
    CUSTOMER ||--o{ KYC_CASE : "trải qua"
    CUSTOMER ||--o{ BANK_ACCOUNT : "đăng ký"
    TRADING_ACCOUNT ||--o{ AUTHORIZATION : "ủy quyền"

    CUSTOMER {
        string customer_id PK
        string full_name
        date   date_of_birth
        string id_type
        string id_number
        string nationality
        string investor_type
        string risk_level
        bool   pep_flag
        bool   is_foreign
        string foreign_trading_code
        string status
        timestamp created_at
    }
    TRADING_ACCOUNT {
        string account_no PK
        string customer_id FK
        date   open_date
        string status
        string broker_id
    }
    SUB_ACCOUNT {
        string sub_account_no PK
        string account_no FK
        string type
        string status
        date   open_date
    }
    AUTHORIZATION {
        string auth_id PK
        string account_no FK
        string authorized_person_id
        string scope
        date   valid_from
        date   valid_to
        string status
    }
    BANK_ACCOUNT {
        string bank_account_id PK
        string customer_id FK
        string bank_code
        string account_number_enc
        string account_name
        bool   verified
        timestamp verified_at
    }
```

## 2. Miền Trading

```mermaid
erDiagram
    ORDER ||--o{ ORDER_EVENT : "sinh ra"
    ORDER ||--o{ EXECUTION : "khớp thành"
    SECURITY ||--o{ ORDER : "được đặt cho"

    ORDER {
        string order_id PK
        string client_order_id
        string exchange_order_id
        string account_no
        string sub_account_no
        string symbol FK
        string exchange
        string side
        string order_type
        decimal price
        bigint quantity
        bigint filled_quantity
        decimal average_fill_price
        string time_in_force
        string status
        string placed_by
        string on_behalf_of
        string channel
        string ip_address
        date   trade_date
        timestamp created_at
        timestamp updated_at
        int    version
    }
    ORDER_EVENT {
        string event_id PK
        string order_id FK
        bigint sequence_no
        string event_type
        jsonb  payload
        timestamp occurred_at
    }
    EXECUTION {
        string execution_id PK
        string order_id FK
        string exchange_execution_id
        bigint quantity
        decimal price
        decimal gross_amount
        decimal fee
        decimal tax
        date   trade_date
        date   settlement_date
        timestamp executed_at
    }
    SECURITY {
        string symbol PK
        string exchange
        string security_type
        string isin
        string company_name
        bigint listed_quantity
        decimal par_value
        bool   marginable
        string status
    }
```

## 3. Miền Asset & Ledger

```mermaid
erDiagram
    SUB_ACCOUNT_REF ||--o{ CASH_LEDGER_ENTRY : "ghi nhận"
    SUB_ACCOUNT_REF ||--o{ CASH_HOLD : "phong tỏa"
    SUB_ACCOUNT_REF ||--o{ SECURITIES_POSITION : "nắm giữ"
    SECURITIES_POSITION ||--o{ SECURITIES_MOVEMENT : "biến động"
    SECURITIES_POSITION ||--o{ PENDING_RECEIVE : "chờ về"

    CASH_LEDGER_ENTRY {
        string entry_id PK
        string transaction_id
        string sub_account_no
        string account_code
        decimal debit_amount
        decimal credit_amount
        string currency
        string reference_type
        string reference_id
        string idempotency_key UK
        date   booking_date
        date   value_date
        timestamp created_at
        string created_by
    }
    CASH_HOLD {
        string hold_id PK
        string sub_account_no
        decimal amount
        string hold_type
        string reference_id
        string status
        timestamp created_at
        timestamp released_at
    }
    SECURITIES_POSITION {
        string position_id PK
        string sub_account_no
        string symbol
        bigint total_quantity
        bigint available_quantity
        bigint hold_sell_quantity
        bigint blocked_quantity
        bigint pledged_quantity
        decimal average_cost
        timestamp updated_at
    }
    PENDING_RECEIVE {
        string pending_id PK
        string position_id FK
        bigint quantity
        date   settlement_date
        string reference_id
    }
    SECURITIES_MOVEMENT {
        string movement_id PK
        string position_id FK
        string movement_type
        bigint quantity
        string reference_type
        string reference_id
        string idempotency_key UK
        date   booking_date
        timestamp created_at
    }
```

## 4. Miền Margin & Derivatives

```mermaid
erDiagram
    MARGIN_ACCOUNT ||--o{ MARGIN_LOAN : "có khoản vay"
    MARGIN_ACCOUNT ||--o{ MARGIN_CALL : "phát sinh"
    MARGINABLE_SECURITY }o--|| SECURITY_REF : "áp dụng cho"
    DERIVATIVES_POSITION ||--o{ POSITION_MOVEMENT : "biến động"
    DERIVATIVES_MARGIN ||--o{ MARGIN_CALL_DER : "phát sinh"
    CONTRACT ||--o{ DERIVATIVES_POSITION : "của hợp đồng"

    MARGIN_ACCOUNT {
        string sub_account_no PK
        decimal collateral_value
        decimal cash_balance
        decimal outstanding_debt
        decimal accrued_interest
        decimal margin_ratio
        decimal credit_limit
        timestamp calculated_at
    }
    MARGIN_LOAN {
        string loan_id PK
        string sub_account_no FK
        decimal principal
        decimal interest_rate
        date   disbursed_date
        date   due_date
        string status
    }
    MARGIN_CALL {
        string margin_call_id PK
        string sub_account_no FK
        decimal ratio_at_issue
        decimal required_amount
        timestamp issued_at
        timestamp deadline
        string status
    }
    MARGINABLE_SECURITY {
        string symbol PK
        decimal ltv_ratio
        decimal max_exposure_value
        date   effective_from
        date   effective_to
        string status
        string source_document
    }
    CONTRACT {
        string contract_code PK
        string underlying
        string contract_type
        bigint multiplier
        decimal tick_size
        date   first_trading_date
        date   last_trading_date
        date   final_settlement_date
        string settlement_method
        string status
    }
    DERIVATIVES_POSITION {
        string position_id PK
        string sub_account_no
        string contract_code FK
        bigint net_quantity
        decimal average_entry_price
        decimal realized_pnl_today
        decimal unrealized_pnl
        decimal initial_margin_required
        timestamp last_mtm_at
    }
    DERIVATIVES_MARGIN {
        string sub_account_no PK
        decimal cash_collateral
        decimal securities_collateral
        decimal total_eligible
        decimal initial_margin
        decimal variation_margin
        decimal usage_ratio
        timestamp calculated_at
    }
```

## 5. Miền Post-trade & Corporate Action

```mermaid
erDiagram
    CLEARING_RESULT ||--o{ SETTLEMENT_OBLIGATION : "sinh ra"
    SETTLEMENT_OBLIGATION ||--o{ SETTLEMENT_TXN : "thực hiện bởi"
    RECON_RUN ||--o{ RECON_DIFF : "phát hiện"
    CORPORATE_ACTION ||--o{ ENTITLEMENT : "phân bổ"

    CLEARING_RESULT {
        string clearing_id PK
        date   trade_date
        string source_file
        string file_hash UK
        int    record_count
        string status
        timestamp received_at
    }
    SETTLEMENT_OBLIGATION {
        string obligation_id PK
        string clearing_id FK
        string sub_account_no
        string symbol
        bigint quantity
        decimal net_amount
        date   settlement_date
        string direction
        string status
    }
    SETTLEMENT_TXN {
        string txn_id PK
        string obligation_id FK
        string txn_type
        decimal amount
        string status
        string external_ref
        timestamp executed_at
    }
    RECON_RUN {
        string run_id PK
        string recon_type
        date   business_date
        string source_a
        string source_b
        int    matched_count
        int    diff_count
        string status
        timestamp started_at
    }
    RECON_DIFF {
        string diff_id PK
        string run_id FK
        string key_value
        jsonb  value_a
        jsonb  value_b
        string severity
        string resolution_status
        string resolved_by
    }
    CORPORATE_ACTION {
        string ca_id PK
        string symbol
        string ca_type
        date   announcement_date
        date   ex_date
        date   record_date
        date   payment_date
        decimal ratio
        decimal subscription_price
        string status
        string approved_by
    }
    ENTITLEMENT {
        string entitlement_id PK
        string ca_id FK
        string sub_account_no
        bigint holding_quantity
        bigint entitled_quantity
        decimal gross_amount
        decimal tax_amount
        decimal net_amount
        string status
        string idempotency_key UK
    }
```

## 6. Miền Reference Data & Compliance

```mermaid
erDiagram
    EXCHANGE ||--o{ TRADING_SESSION_RULE : "quy định"
    EXCHANGE ||--o{ SECURITY_MASTER : "niêm yết"
    SECURITY_MASTER ||--o{ PRICE_LIMIT_RULE : "áp dụng"
    TRADING_CALENDAR }o--|| EXCHANGE : "của"

    EXCHANGE {
        string exchange_code PK
        string name
        string timezone
    }
    SECURITY_MASTER {
        string symbol PK
        string exchange_code FK
        string security_type
        bigint lot_size
        bigint max_order_quantity
        decimal foreign_ownership_limit
        date   listing_date
        string status
    }
    TRADING_SESSION_RULE {
        string rule_id PK
        string exchange_code FK
        string session_code
        time   start_time
        time   end_time
        jsonb  allowed_order_types
        date   effective_from
        date   effective_to
        string source_document
    }
    PRICE_LIMIT_RULE {
        string rule_id PK
        string exchange_code
        string security_type
        decimal limit_percent
        decimal first_day_limit_percent
        date   effective_from
        date   effective_to
        string source_document
    }
    TRADING_CALENDAR {
        date   calendar_date PK
        string exchange_code PK
        bool   is_trading_day
        string session_template
        string note
    }
    AUDIT_LOG {
        string audit_id PK
        string actor_type
        string actor_id
        string action
        string entity_type
        string entity_id
        jsonb  before_value
        jsonb  after_value
        string ip_address
        string trace_id
        timestamp occurred_at
    }
```

## 7. Nguyên tắc thiết kế chung

| Nguyên tắc | Chi tiết |
|---|---|
| Khóa chính | ULID/UUIDv7 dạng chuỗi; không dùng số tăng tự động làm định danh công khai |
| Tiền & giá | `DECIMAL(20,4)` trở lên; **cấm** kiểu số thực dấu phẩy động |
| Khối lượng | `BIGINT` |
| Thời gian | `TIMESTAMPTZ` lưu UTC |
| Ngày nghiệp vụ | `DATE`, tách bạch với thời điểm ghi nhận |
| Idempotency | Mọi bảng ghi nhận biến động tài sản có cột `idempotency_key` với ràng buộc UNIQUE |
| Xóa dữ liệu | Không xóa vật lý bản ghi nghiệp vụ; dùng trạng thái hoặc bảng lịch sử |
| Bảng tham số | Bắt buộc có `effective_from`, `effective_to`, `source_document` |
| Kiểm toán | Mọi thay đổi bảng quan trọng ghi vào `AUDIT_LOG` (append-only) |
