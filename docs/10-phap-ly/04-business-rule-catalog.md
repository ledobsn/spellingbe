# 04. Business Rule Catalog — khung bóc tách cho developer

> **Trạng thái:** Draft (khung, chờ điền) · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA theo miền · Đồng duyệt: Tuân thủ · Solution Architect

Đây là **đầu ra cuối cùng** của quy trình chuyển hóa pháp lý → hệ thống: bảng rule ở mức developer đọc và
hiện thực được ngay, đưa thẳng vào BRD/FRD và cấu hình rule engine.

## 1. Cấu trúc một bản ghi rule

```text
Rule ID → Market → Security → Order type → Session → Validation
        → Calculation → Settlement → Effective date → Source Article
```

| Trường | Mô tả | Bắt buộc |
|---|---|---|
| `rule_id` | `RULE-<THỊ TRƯỜNG>-<NHÓM>-<số>`, ví dụ `RULE-EQ-ORD-014` | ✔ |
| `market` | HOSE / HNX / UPCOM / HNX_DERIVATIVES | ✔ |
| `security_type` | STOCK / ETF / CW / BOND / INDEX_FUTURES / GB_FUTURES | ✔ |
| `order_type` | LO / MP / MTL / MOK / MAK / ATO / ATC / PLO / — | |
| `session` | Phiên áp dụng; `*` = mọi phiên | |
| `validation` | Điều kiện chặn (biểu thức kiểm tra được) | |
| `calculation` | Công thức tính (nếu là rule tính toán) | |
| `settlement` | Ảnh hưởng tới chu kỳ/phương thức thanh toán | |
| `effective_from` / `effective_to` | Vòng đời hiệu lực | ✔ |
| `source_document` | Số hiệu văn bản | ✔ |
| `source_article` | Điều / khoản / mục cụ thể | ✔ |
| `owner_service` | Dịch vụ hiện thực | ✔ |
| `test_case_ids` | Ca kiểm thử chứng minh | ✔ |

## 2. Bảng rule — Thị trường cơ sở (khung mẫu)

| Rule ID | Market | Security | Order type | Session | Validation | Calculation | Settlement | Effective from | Source Article | Owner service |
|---|---|---|---|---|---|---|---|---|---|---|
| RULE-EQ-ORD-001 | HOSE | STOCK | LO | Mọi phiên khớp lệnh | `floor_price ≤ price ≤ ceiling_price` | — | — | *(điền)* | *(điền: TT 120/2020 Đ.x)* | `pretrade-risk-service` |
| RULE-EQ-ORD-002 | HOSE | STOCK | LO | Mọi phiên khớp lệnh | `price % tick_size == 0` | `tick_size = f(price)` | — | *(điền)* | *(điền)* | `pretrade-risk-service` |
| RULE-EQ-ORD-003 | HOSE | STOCK | ATO | Định kỳ mở cửa | Chỉ chấp nhận trong phiên ATO | Phong tỏa theo `ceiling_price` | — | *(điền)* | *(điền)* | `order-service` |
| RULE-EQ-ORD-004 | HOSE | STOCK | * | ATO, ATC | Không cho phép sửa/hủy | — | — | *(điền)* | *(điền)* | `order-service` |
| RULE-EQ-ORD-005 | HNX | STOCK | PLO | Sau ATC | Khớp tại giá đóng cửa | — | — | *(điền)* | *(điền)* | `order-service` |
| RULE-EQ-PRC-001 | HOSE | STOCK | — | — | — | `ceiling = ref × (1 + limit%)` làm tròn theo tick | — | *(điền)* | *(điền)* | `reference-data-service` |
| RULE-EQ-QTY-001 | HOSE | STOCK | LO | Khớp lệnh | `qty % lot_size == 0` và `qty ≤ max_order_qty` | — | — | *(điền)* | *(điền)* | `pretrade-risk-service` |
| RULE-EQ-SET-001 | HOSE | STOCK | — | — | — | — | Chu kỳ **T+2**, DVP | *(điền)* | *(điền: 45/VBHN-BTC, QĐ 39 VSDC)* | `settlement-service` |
| RULE-EQ-FOR-001 | HOSE | STOCK | — | — | `foreign_buy_qty ≤ foreign_room_remaining` | — | — | *(điền)* | *(điền)* | `pretrade-risk-service` |
| RULE-EQ-NPF-001 | HOSE | STOCK | — | — | Hạn mức NPF theo khách hàng tổ chức nước ngoài | — | Xử lý thiếu tiền tại T+2 | *(điền: TT 68/2024)* | *(điền)* | `pretrade-risk-service`, `settlement-service` |

## 3. Bảng rule — Thị trường phái sinh (khung mẫu)

| Rule ID | Market | Security | Order type | Session | Validation | Calculation | Settlement | Effective from | Source Article | Owner service |
|---|---|---|---|---|---|---|---|---|---|---|
| RULE-DR-INS-001 | HNX_DERIVATIVES | INDEX_FUTURES | — | — | — | `contract_value = price × multiplier × qty` | — | *(điền)* | *(điền: 43/VBHN-BTC)* | `reference-data-service` |
| RULE-DR-INS-002 | HNX_DERIVATIVES | INDEX_FUTURES | — | — | Tháng đáo hạn: tháng hiện tại, tháng kế, 2 tháng cuối 2 quý gần nhất | — | — | *(điền)* | *(điền)* | `reference-data-service` |
| RULE-DR-ORD-001 | HNX_DERIVATIVES | INDEX_FUTURES | LO/MTL/MOK/MAK/ATO/ATC | Theo phiên | Loại lệnh hợp lệ theo phiên | — | — | *(điền)* | *(điền: Quy chế GD HNX)* | `order-service` |
| RULE-DR-RSK-001 | HNX_DERIVATIVES | INDEX_FUTURES | — | Pre-trade | `IM_required ≤ eligible_collateral` | `IM = contract_value × initial_margin_rate` | — | *(điền)* | *(điền: QĐ 26 VSDC)* | `derivatives-margin-service` |
| RULE-DR-RSK-002 | HNX_DERIVATIVES | INDEX_FUTURES | — | Pre-trade | `abs(net_position_after) ≤ position_limit` | — | — | *(điền)* | *(điền)* | `pretrade-risk-service` |
| RULE-DR-RSK-003 | HNX_DERIVATIVES | INDEX_FUTURES | — | Trong phiên | Ngưỡng cảnh báo / gọi ký quỹ / đóng bắt buộc | `usage = (IM + VM_loss + fee) / collateral` | — | *(điền)* | *(điền: QĐ 26 VSDC)* | `derivatives-risk-service` |
| RULE-DR-SET-001 | HNX_DERIVATIVES | INDEX_FUTURES | — | EOD | — | `VM = (DSP − entry) × multiplier × qty` (long) | **Cash settlement, T+1** | *(điền: QĐ 26 VSDC)* | `derivatives-settlement-service` |
| RULE-DR-SET-002 | HNX_DERIVATIVES | INDEX_FUTURES | — | Ngày GD cuối cùng | — | `Final P/L` theo FSP | **Cash settlement, T+1** | *(điền)* | *(điền)* | `derivatives-settlement-service` |
| RULE-DR-SET-003 | HNX_DERIVATIVES | **GB_FUTURES** | — | Đáo hạn | Chọn trái phiếu trong rổ giao nhận | Hệ số chuyển đổi, xác định CTD | **Physical delivery, DVP, E+3** | *(điền: QĐ 26 VSDC)* | `derivatives-settlement-service` |
| RULE-DR-EXP-001 | HNX_DERIVATIVES | INDEX_FUTURES | — | Ngày GD cuối cùng | Chặn mở vị thế mới sau mốc cấu hình | — | — | *(điền)* | *(điền)* | `pretrade-risk-service` |

> ⚠️ **Hai nhánh settlement engine tách biệt:** `INDEX_FUTURES` (cash, T+1) và `GB_FUTURES`
> (physical delivery, DVP, E+3) **không dùng chung luồng xử lý**. Xem
> [`01-legal-baseline.md`](01-legal-baseline.md) §5.2.

## 4. Quy trình điền catalog

```mermaid
flowchart LR
    A[Đọc văn bản theo P0/P1/P2] --> B[Trích điều khoản có tính quy tắc]
    B --> C[Viết rule ở dạng kiểm tra được]
    C --> D[Gắn source_document + source_article]
    D --> E[Tuân thủ đối chiếu & xác nhận]
    E --> F[SA gán owner_service]
    F --> G[QA viết test case, gắn test_case_ids]
    G --> H[Nạp vào bảng tham số / rule engine]
```

## 5. Tiêu chí hoàn thành catalog

- [ ] Mọi rule có `source_document` **và** `source_article` cụ thể (không ghi chung chung "theo quy định").
- [ ] Mọi rule có `effective_from`.
- [ ] Mọi rule có ít nhất một ca kiểm thử.
- [ ] Mọi rule có `owner_service` xác định.
- [ ] Bộ phận Tuân thủ ký xác nhận từng nhóm rule.
- [ ] Không còn rule nào chỉ tồn tại trong mã nguồn mà không có trong catalog.

## 6. Liên kết

- Nguyên tắc phân lớp & mô hình tham số: [`02-phan-lop-rule-va-parameter.md`](02-phan-lop-rule-va-parameter.md)
- Bộ văn bản nguồn: [`01-legal-baseline.md`](01-legal-baseline.md)
- Quy tắc nghiệp vụ đã mô tả ở mức nghiệp vụ: [`../01-nghiep-vu/`](../01-nghiep-vu/)
- Ma trận truy vết: [`../02-yeu-cau/05-ma-tran-truy-vet.md`](../02-yeu-cau/05-ma-tran-truy-vet.md)
