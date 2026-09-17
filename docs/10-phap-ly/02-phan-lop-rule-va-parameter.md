# 02. Phân lớp Rule & mô hình Parameter theo hiệu lực

> **Trạng thái:** In Review · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect · Đồng duyệt: Bộ phận Tuân thủ

Tài liệu này trả lời câu hỏi: **làm thế nào để biến văn bản pháp luật thành machine-readable business rule**
mà vẫn giữ được khả năng truy vết pháp lý và khả năng tái hiện lịch sử.

## 1. Bốn lớp quy định

```mermaid
flowchart TB
    L1[Layer 1 — STATE LAW<br/>Luật · Nghị định · Thông tư]
    L2[Layer 2 — EXCHANGE REGULATION<br/>VNX · HOSE · HNX]
    L3[Layer 3 — CLEARING REGULATION<br/>VSDC]
    L4[Layer 4 — OPERATIONAL PARAMETER<br/>thông báo/quyết định vận hành]
    L1 --> L2 --> L3 --> L4
    L4 --> ENG[Rule Engine của hệ thống]
```

| Lớp | Nội dung | Tần suất thay đổi | Ai theo dõi | Ví dụ |
|---|---|---|---|---|
| **Layer 1 — State Law** | Luật, Nghị định, Thông tư | Năm | Tuân thủ – Pháp chế | TT 120/2020 → TT 68/2024 → TT 08/2026 |
| **Layer 2 — Exchange Regulation** | Cách Sở tổ chức và vận hành hệ thống giao dịch | Quý – năm | BA Trading | Quy chế giao dịch HNX/VNX |
| **Layer 3 — Clearing Regulation** | Quy chế bù trừ, thanh toán, thành viên bù trừ, quỹ bù trừ | Quý – năm | BA Post-trade | QĐ 26, 27, 28, 39 của VSDC |
| **Layer 4 — Operational Parameter** | Thông số vận hành có thể đổi bằng thông báo | **Ngày – tuần** | Vận hành + QTRR | `initial_margin_rate`, `price_limit`, `position_limit`, `contract_list`, `trading_calendar`, `tick_size`, `contract_multiplier` |

> **Điểm then chốt:** Layer 4 thay đổi bằng **thông báo/quyết định vận hành**, không nhất thiết chờ một
> Thông tư mới. Hệ thống phải hấp thụ được thay đổi này **không cần deploy**.

## 2. Năm nhóm business rule

| Nhóm | Rule cần trích xuất từ văn bản | Dịch vụ tiêu thụ |
|---|---|---|
| **Instrument Rule** | Mã hợp đồng, tháng đáo hạn, multiplier, tick size, quy mô hợp đồng, tài sản cơ sở, phương thức thực hiện | `reference-data-service` |
| **Order Rule** | LO, MTL, MAK, MOK, ATO, ATC, PLO; điều kiện sửa/hủy; khối lượng tối đa/tối thiểu; lô giao dịch | `order-service`, `pretrade-risk-service` |
| **Trading Session Rule** | Khung giờ từng phiên, loại lệnh hợp lệ theo phiên, auction, lịch nghỉ, ngày giao dịch cuối cùng | `reference-data-service`, `order-service` |
| **Risk Rule** | Tỷ lệ ký quỹ, giới hạn vị thế, ngưỡng cảnh báo, điều kiện đóng vị thế bắt buộc, biên độ giá | `pretrade-risk-service`, `derivatives-margin-service`, `margin-service` |
| **Clearing / Settlement Rule** | Daily settlement, final settlement, chu kỳ T+1 / T+2 / E+3, DVP, chuyển giao vật chất, xử lý mất khả năng thanh toán | `clearing-service`, `settlement-service` |

## 3. Chuỗi truy vết bắt buộc

```text
Document  →  Rule  →  Parameter  →  Effective Date  →  Source
```

Mọi giá trị hệ thống dùng để ra quyết định nghiệp vụ đều phải đi hết chuỗi này. Không có mắt xích nào
được phép thiếu.

## 4. Mô hình dữ liệu tham số

### 4.1 Nguyên tắc: KHÔNG làm thế này

```text
VN30F1 = margin 13%          ❌ hardcode trong source code
OrderType = enum cố định      ❌ không có vòng đời hiệu lực
```

### 4.2 Nguyên tắc: LÀM thế này

**Bảng tham số ký quỹ theo công cụ**

```sql
instrument_margin_rule
----------------------
instrument              -- mã hợp đồng, ví dụ VN30F2610
initial_margin_rate     -- tỷ lệ ký quỹ ban đầu
effective_from          -- ngày bắt đầu hiệu lực
effective_to            -- NULL = còn hiệu lực
source_document         -- ví dụ: Thông báo VSDC số ... ngày 18/09/2026
source_article          -- điều/khoản/mục
created_by, approved_by, created_at
```

**Bảng loại lệnh theo thị trường**

```sql
order_type_rule
---------------
order_type              -- LO | MP | MTL | MOK | MAK | ATO | ATC | PLO
market                  -- HOSE | HNX | UPCOM | HNX_DERIVATIVES
security_type           -- STOCK | ETF | CW | BOND | INDEX_FUTURES | GB_FUTURES
effective_from
effective_to
allowed_session         -- danh sách phiên được phép
allowed_condition       -- điều kiện bổ sung (JSON)
source_document, source_article
```

**Các bảng tham số cùng khuôn mẫu**

| Bảng | Tham số chính |
|---|---|
| `instrument_specification` | multiplier, tick_size, contract_size, underlying, settlement_method, last_trading_day_rule |
| `price_limit_rule` | market, security_type, limit_percent, first_day_limit_percent |
| `position_limit_rule` | investor_type, underlying, max_net_position |
| `trading_session_rule` | market, session_code, start_time, end_time, order_types |
| `trading_calendar` | date, market, is_trading_day, session_template |
| `settlement_cycle_rule` | market, instrument_type, cycle (T+1 / T+2 / E+3), settlement_method |
| `fee_tax_rule` | fee_type, rate, min_amount, max_amount |

**Mọi bảng đều bắt buộc có:** `effective_from`, `effective_to`, `source_document`, `source_article`,
`approved_by`, `approved_at`.

### 4.3 Quy tắc truy vấn theo thời điểm

```sql
-- Lấy tham số có hiệu lực tại một ngày giao dịch cụ thể
SELECT * FROM instrument_margin_rule
WHERE instrument = :instrument
  AND effective_from <= :business_date
  AND (effective_to IS NULL OR effective_to > :business_date);
```

**Hệ quả kiến trúc:** mọi hàm nghiệp vụ nhận `business_date` làm tham số đầu vào, **không** đọc
"ngày hôm nay" từ đồng hồ hệ thống. Đây là điều kiện cần để **replay historical trading**.

## 5. Khả năng tái hiện lịch sử (Replay)

Yêu cầu: tái hiện chính xác việc hệ thống đã chấp nhận/từ chối một lệnh tại một ngày trong quá khứ.

```mermaid
flowchart LR
    A[Sự kiện lệnh<br/>đã lưu bất biến] --> C[Rule Engine]
    B[Tham số có hiệu lực<br/>tại business_date] --> C
    C --> D[Kết quả tái hiện]
    D --> E{So với kết quả<br/>đã ghi nhận}
    E -->|khớp| F[Đạt]
    E -->|lệch| G[Điều tra: thiếu version tham số<br/>hoặc rule engine đã đổi hành vi]
```

**Điều kiện bắt buộc:**
1. Tham số được version hóa theo `effective_from`/`effective_to`, **không bao giờ UPDATE tại chỗ** —
   thay đổi = đóng bản ghi cũ (`effective_to`) + thêm bản ghi mới.
2. Sự kiện lệnh lưu kèm `rule_version_snapshot_id` — định danh bộ tham số đã áp dụng.
3. Rule engine phiên bản hóa; thay đổi hành vi phải kèm ADR.

## 6. Quy trình cập nhật tham số vận hành

```mermaid
sequenceDiagram
    participant VSDC as VSDC / Sở
    participant OPS as Vận hành thị trường
    participant CMP as Tuân thủ
    participant RISK as Quản trị rủi ro
    participant SYS as config-service

    VSDC-->>OPS: Thông báo thay đổi tham số (kèm ngày hiệu lực)
    OPS->>OPS: Nhập tham số mới vào phiếu đề nghị (maker)
    OPS->>CMP: Đối chiếu với văn bản nguồn
    CMP-->>OPS: Xác nhận số hiệu, ngày hiệu lực, điều khoản
    OPS->>RISK: Đánh giá tác động (danh mục, tài khoản bị ảnh hưởng)
    RISK-->>OPS: Phê duyệt (checker)
    OPS->>SYS: Kích hoạt bản ghi mới với effective_from
    SYS->>SYS: Tính lại rủi ro cho tài khoản bị ảnh hưởng
    SYS-->>OPS: Báo cáo tác động + danh sách khách hàng cần thông báo
```

**Quy tắc bắt buộc:**

| Mã | Quy tắc |
|---|---|
| BR-PRM-01 | Không nhân sự nào được vừa nhập vừa duyệt tham số (maker–checker bắt buộc) |
| BR-PRM-02 | Tham số không có `source_document` thì không được kích hoạt |
| BR-PRM-03 | Tham số chỉ có hiệu lực từ `effective_from`; không cho phép hiệu lực hồi tố nếu không có phê duyệt cấp lãnh đạo và ghi lý do |
| BR-PRM-04 | Thay đổi tỷ lệ ký quỹ / giới hạn vị thế phải chạy mô phỏng tác động **trước** khi kích hoạt |
| BR-PRM-05 | Giảm tỷ lệ cho vay / tăng tỷ lệ ký quỹ phải thông báo khách hàng bị ảnh hưởng trước khi có hiệu lực |
| BR-PRM-06 | Mọi bản ghi tham số lưu vĩnh viễn, kể cả bản đã hết hiệu lực |

## 7. Ánh xạ tài liệu ↔ dịch vụ

| Văn bản nguồn | Nhóm rule sinh ra | Dịch vụ chịu trách nhiệm |
|---|---|---|
| Quy chế giao dịch HNX/VNX | Order Rule, Trading Session Rule | `reference-data-service`, `order-service` |
| TT 120/2020 + TT 68/2024 + TT 08/2026 | Order Rule, Trading Session Rule | `order-service`, `pretrade-risk-service` |
| 43/VBHN-BTC | Instrument Rule, Order Rule (phái sinh) | `reference-data-service`, `derivatives-*` |
| 16/VBHN-BTC | Risk Rule (ký quỹ, thành viên) | `derivatives-margin-service` |
| 45/VBHN-BTC | Clearing/Settlement Rule | `clearing-service`, `settlement-service` |
| QĐ 26 VSDC | Clearing/Settlement Rule (phái sinh) | `clearing-service`, `derivatives-settlement-service` |
| QĐ 39 VSDC | Clearing/Settlement Rule (cơ sở) | `clearing-service`, `settlement-service` |
| QĐ 28 VSDC | Risk Rule (quỹ bù trừ, default) | `derivatives-margin-service`, QTRR |
| 42/VBHN-BTC | Risk Rule (hạn mức CTCK, tài khoản) | `margin-service`, `limit-service` |
| 13/VBHN-BTC | Surveillance Rule | `risk-monitor-service`, `aml-service` |
| Thông báo VSDC về margin/contract | Operational Parameter | `config-service` |

## 8. Việc tiếp theo

Bước có giá trị nhất kế tiếp là bóc bộ văn bản này thành **bảng Business Rules chi tiết cho developer**:

```text
Rule ID → Market → Security → Order type → Session → Validation
        → Calculation → Settlement → Effective date → Source Article
```

tách riêng **cơ sở** và **phái sinh**, để đưa thẳng vào BRD/FRD và thiết kế rule engine.
Khung bảng đã sẵn sàng tại [`04-business-rule-catalog.md`](04-business-rule-catalog.md).
