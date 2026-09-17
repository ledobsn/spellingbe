# 02. Từ điển dữ liệu (Data Dictionary)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Data Steward

Quy ước: `PK` khóa chính · `FK` khóa ngoại (logic) · `UK` duy nhất · `NN` bắt buộc · `PII` dữ liệu cá nhân

## 1. `customer` — Khách hàng

| Trường | Kiểu | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|
| `customer_id` | VARCHAR(26) | PK | Định danh nội bộ (ULID) | Hệ thống |
| `full_name` | VARCHAR(200) | NN, PII | Họ tên đầy đủ theo giấy tờ | eKYC |
| `date_of_birth` | DATE | NN, PII | Ngày sinh | eKYC |
| `id_type` | VARCHAR(20) | NN | `CCCD` \| `PASSPORT` \| `BUSINESS_LICENSE` | Người dùng |
| `id_number` | VARCHAR(50) | NN, UK, PII, **mã hóa** | Số giấy tờ | eKYC |
| `id_issue_date` / `id_issue_place` | DATE / VARCHAR | | Ngày & nơi cấp | eKYC |
| `nationality` | CHAR(2) | NN | Mã quốc gia ISO-3166 | Người dùng |
| `investor_type` | VARCHAR(20) | NN | `INDIVIDUAL` \| `INSTITUTION` \| `PROFESSIONAL` | Nghiệp vụ |
| `is_foreign` | BOOLEAN | NN | Nhà đầu tư nước ngoài | Dẫn xuất |
| `foreign_trading_code` | VARCHAR(20) | | Mã số giao dịch do VSDC cấp cho NĐTNN | VSDC |
| `risk_level` | VARCHAR(10) | NN | `LOW` \| `MEDIUM` \| `HIGH` (phân loại AML) | AML |
| `pep_flag` | BOOLEAN | NN | Người có ảnh hưởng chính trị | AML |
| `status` | VARCHAR(20) | NN | Xem máy trạng thái hồ sơ | Hệ thống |
| `created_at` / `updated_at` | TIMESTAMPTZ | NN | | Hệ thống |

## 2. `trading_account` / `sub_account` — Tài khoản

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `account_no` | VARCHAR(20) | PK | **Số lưu ký** do VSDC cấp, ví dụ `068C123456` |
| `customer_id` | VARCHAR(26) | FK, NN | Chủ tài khoản |
| `open_date` | DATE | NN | Ngày mở |
| `status` | VARCHAR(20) | NN | `ACTIVE` \| `SUSPENDED` \| `CLOSED` |
| `broker_id` | VARCHAR(20) | | Môi giới chăm sóc |
| `sub_account_no` | VARCHAR(25) | PK | `<account_no>.<hậu tố>` |
| `type` | VARCHAR(20) | NN | `NORMAL` \| `MARGIN` \| `DERIVATIVES` |

## 3. `order` — Lệnh giao dịch

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `order_id` | VARCHAR(26) | PK | Định danh nội bộ |
| `client_order_id` | VARCHAR(50) | NN, UK theo (account_no, trade_date) | Định danh do client cấp |
| `exchange_order_id` | VARCHAR(50) | | Số hiệu lệnh của Sở |
| `account_no` / `sub_account_no` | VARCHAR | NN | Tài khoản đặt lệnh |
| `symbol` | VARCHAR(20) | NN | Mã chứng khoán hoặc mã hợp đồng |
| `exchange` | VARCHAR(10) | NN | `HOSE` \| `HNX` \| `UPCOM` \| `HNX_DER` |
| `side` | VARCHAR(4) | NN | `BUY` \| `SELL` |
| `order_type` | VARCHAR(10) | NN | `LO`, `MP`, `MTL`, `MOK`, `MAK`, `ATO`, `ATC`, `PLO` |
| `price` | DECIMAL(20,4) | | NULL với lệnh thị trường |
| `quantity` | BIGINT | NN, > 0 | Khối lượng đặt |
| `filled_quantity` | BIGINT | NN, ≥ 0 | Khối lượng đã khớp; chỉ tăng |
| `average_fill_price` | DECIMAL(20,4) | | Giá khớp bình quân |
| `time_in_force` | VARCHAR(10) | NN | `DAY` \| `IOC` \| `FOK` |
| `status` | VARCHAR(25) | NN | Xem máy trạng thái lệnh |
| `placed_by` | VARCHAR(50) | NN | `CUSTOMER` hoặc mã nhân viên |
| `on_behalf_of` | VARCHAR(20) | | Tài khoản được đặt hộ |
| `channel` | VARCHAR(20) | NN | `WEB` \| `MOBILE` \| `TERMINAL` \| `API` \| `SYSTEM` |
| `ip_address` | VARCHAR(45) | | IPv4/IPv6, phục vụ kiểm toán |
| `trade_date` | DATE | NN | Ngày giao dịch (khóa phân vùng) |
| `version` | INT | NN | Khóa lạc quan (optimistic locking) |

**Ràng buộc nghiệp vụ:** `filled_quantity ≤ quantity`; `filled_quantity` không giảm.

## 4. `execution` — Khớp lệnh

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `execution_id` | VARCHAR(26) | PK | |
| `order_id` | VARCHAR(26) | FK, NN | |
| `exchange_execution_id` | VARCHAR(50) | UK | Số hiệu khớp của Sở — chống trùng |
| `quantity` | BIGINT | NN, > 0 | |
| `price` | DECIMAL(20,4) | NN, > 0 | |
| `gross_amount` | DECIMAL(20,4) | NN | `quantity × price` (× multiplier nếu phái sinh) |
| `fee` / `tax` | DECIMAL(20,4) | NN | Phí và thuế |
| `trade_date` | DATE | NN | |
| `settlement_date` | DATE | NN | T+2 với cơ sở |
| `executed_at` | TIMESTAMPTZ | NN | Thời điểm khớp theo Sở |

## 5. `cash_ledger_entry` — Bút toán tiền

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `entry_id` | VARCHAR(26) | PK | |
| `transaction_id` | VARCHAR(26) | NN | Gom nhóm bút toán cùng giao dịch (Nợ – Có cân bằng) |
| `sub_account_no` | VARCHAR(25) | NN | |
| `account_code` | VARCHAR(20) | NN | Mã tài khoản kế toán nội bộ |
| `debit_amount` / `credit_amount` | DECIMAL(20,4) | NN, ≥ 0 | Một trong hai > 0, không đồng thời |
| `currency` | CHAR(3) | NN | `VND` |
| `reference_type` | VARCHAR(30) | NN | `ORDER` \| `EXECUTION` \| `FEE` \| `TAX` \| `CA` \| `SETTLEMENT` \| `DEPOSIT` \| `WITHDRAWAL` \| `MARGIN` \| `ADJUSTMENT` |
| `reference_id` | VARCHAR(50) | NN | Trỏ về nghiệp vụ gốc |
| `idempotency_key` | VARCHAR(100) | NN, UK | Chống ghi trùng |
| `booking_date` | DATE | NN | Ngày hạch toán |
| `value_date` | DATE | NN | Ngày giá trị (có thể là T+2) |
| `created_by` | VARCHAR(50) | NN | Dịch vụ hoặc người tạo |

**Bất biến:** append-only. Sửa sai bằng bút toán đối ứng, không UPDATE/DELETE.

## 6. `securities_position` — Số dư chứng khoán

| Trường | Kiểu | Mô tả |
|---|---|---|
| `sub_account_no` | VARCHAR(25) | PK cùng `symbol` |
| `symbol` | VARCHAR(20) | PK cùng `sub_account_no` |
| `total_quantity` | BIGINT | Tổng sở hữu trên sổ |
| `available_quantity` | BIGINT | Có thể bán ngay |
| `hold_sell_quantity` | BIGINT | Đang treo lệnh bán |
| `blocked_quantity` | BIGINT | Phong tỏa (hạn chế chuyển nhượng, pháp lý, chờ CA) |
| `pledged_quantity` | BIGINT | Thế chấp cho khoản vay margin |
| `average_cost` | DECIMAL(20,4) | Giá vốn bình quân gia quyền |

**Ràng buộc:** `total_quantity = available_quantity + hold_sell_quantity + blocked_quantity + pledged_quantity`
(chưa tính `pending_receive` — lưu ở bảng riêng).

## 7. `derivatives_position` — Vị thế phái sinh

| Trường | Kiểu | Mô tả |
|---|---|---|
| `sub_account_no` | VARCHAR(25) | PK cùng `contract_code` |
| `contract_code` | VARCHAR(20) | PK cùng `sub_account_no` |
| `net_quantity` | BIGINT | **Dương = LONG, âm = SHORT, 0 = FLAT** |
| `average_entry_price` | DECIMAL(20,4) | Giá vào vị thế bình quân |
| `realized_pnl_today` | DECIMAL(20,4) | Lãi/lỗ đã thực hiện trong ngày |
| `unrealized_pnl` | DECIMAL(20,4) | Lãi/lỗ theo giá thị trường |
| `initial_margin_required` | DECIMAL(20,4) | IM yêu cầu hiện tại |
| `last_mtm_at` | TIMESTAMPTZ | Lần đánh giá lại gần nhất |

## 8. `contract` — Hợp đồng phái sinh

| Trường | Kiểu | Mô tả |
|---|---|---|
| `contract_code` | VARCHAR(20) | PK, ví dụ `VN30F2610` |
| `underlying` | VARCHAR(20) | `VN30`, `GB05`, `GB10` |
| `contract_type` | VARCHAR(20) | `INDEX_FUTURES` \| `GB_FUTURES` |
| `multiplier` | BIGINT | Hệ số nhân (VN30F: 100.000) |
| `tick_size` | DECIMAL(10,4) | Bước giá |
| `first_trading_date` | DATE | |
| `last_trading_date` | DATE | Ngày giao dịch cuối cùng |
| `final_settlement_date` | DATE | |
| `settlement_method` | VARCHAR(20) | `CASH` \| `PHYSICAL_DELIVERY` |
| `settlement_cycle` | VARCHAR(10) | `T+1` \| `E+3` |
| `status` | VARCHAR(20) | `ACTIVE` \| `EXPIRED` \| `SUSPENDED` |

## 9. Bảng tham số có hiệu lực

Áp dụng cho: `instrument_margin_rule`, `order_type_rule`, `price_limit_rule`, `position_limit_rule`,
`trading_session_rule`, `settlement_cycle_rule`, `marginable_security`, `fee_tax_rule`,
`eligible_collateral`.

| Trường bắt buộc | Kiểu | Mô tả |
|---|---|---|
| `effective_from` | DATE | NN — ngày bắt đầu hiệu lực |
| `effective_to` | DATE | NULL = còn hiệu lực |
| `source_document` | VARCHAR(200) | NN — số hiệu văn bản/thông báo |
| `source_article` | VARCHAR(100) | Điều/khoản cụ thể |
| `created_by` / `approved_by` | VARCHAR(50) | NN — maker–checker |
| `approved_at` | TIMESTAMPTZ | NN |

> Chi tiết mô hình: [`../10-phap-ly/02-phan-lop-rule-va-parameter.md`](../10-phap-ly/02-phan-lop-rule-va-parameter.md)

## 10. `audit_log` — Nhật ký kiểm toán

| Trường | Kiểu | Mô tả |
|---|---|---|
| `audit_id` | VARCHAR(26) | PK |
| `actor_type` | VARCHAR(20) | `CUSTOMER` \| `EMPLOYEE` \| `SERVICE` \| `SCHEDULER` |
| `actor_id` | VARCHAR(50) | Ai thực hiện |
| `action` | VARCHAR(50) | `CREATE` \| `UPDATE` \| `DELETE` \| `READ_SENSITIVE` \| `APPROVE` \| `LOGIN` |
| `entity_type` / `entity_id` | VARCHAR | Đối tượng bị tác động |
| `before_value` / `after_value` | JSONB | Giá trị trước/sau (đã che dữ liệu nhạy cảm) |
| `reason` | TEXT | Bắt buộc với thao tác cần lý do |
| `ip_address` / `user_agent` | VARCHAR | Nguồn thao tác |
| `trace_id` | VARCHAR(50) | Liên kết với trace phân tán |
| `occurred_at` | TIMESTAMPTZ | NN |

**Bất biến:** chỉ ghi thêm. Không tài khoản nào — kể cả quản trị hệ thống — có quyền UPDATE/DELETE.

## 11. Bảng mã giá trị (Enum)

### `order.status`

`RECEIVED` · `VALIDATED` · `QUEUED` · `SENT` · `ACK` · `PARTIALLY_FILLED` · `FILLED` ·
`AMEND_PENDING` · `AMENDED` · `CANCEL_PENDING` · `CANCELLED` · `EXPIRED` · `REJECTED` · `REJECTED_EXCHANGE`

### `cash_hold.hold_type`

`ORDER_BUY` · `WITHDRAWAL` · `CA_SUBSCRIPTION` · `FEE` · `LEGAL` · `OTHER`

### `securities_movement.movement_type`

`BUY_SETTLE` · `SELL_SETTLE` · `CA_DISTRIBUTION` · `TRANSFER_IN` · `TRANSFER_OUT` ·
`PLEDGE` · `RELEASE_PLEDGE` · `BLOCK` · `UNBLOCK` · `ADJUSTMENT`

### `margin_call.status`

`OPEN` · `PARTIALLY_RESOLVED` · `RESOLVED` · `ESCALATED_FORCE_SELL` · `EXPIRED`

### `settlement_obligation.status`

`PENDING` · `READY` · `SETTLED` · `FAILED` · `ADJUSTED`

## 12. Quy tắc che dữ liệu nhạy cảm

| Trường | Hiển thị | Log ứng dụng | Môi trường phi sản xuất |
|---|---|---|---|
| `id_number` | `0791****678` | Không ghi | Sinh dữ liệu giả |
| `bank_account_number` | 4 số cuối | Không ghi | Sinh dữ liệu giả |
| `full_name` | Đầy đủ (cho chủ tài khoản) | Không ghi | Ẩn danh |
| Ảnh giấy tờ, sinh trắc | Chỉ vai trò được phép | Không ghi | Xóa hoàn toàn |
| `ip_address` | Chỉ cho kiểm toán | Ghi được | Ẩn danh một phần |
