# 05. Ma trận truy vết yêu cầu (Requirements Traceability Matrix)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA Lead / QA Lead

## 1. Mục đích

Đảm bảo mọi yêu cầu nghiệp vụ đều được: (1) đặc tả thành user story, (2) hiện thực bởi một thành phần
kỹ thuật cụ thể, (3) kiểm chứng bằng ít nhất một ca kiểm thử. Ma trận này là công cụ kiểm soát phạm vi
và là bằng chứng phục vụ kiểm toán/thanh tra.

## 2. Quy ước mã

| Tiền tố | Ý nghĩa |
|---|---|
| `EP-*` | Epic |
| `REQ-*` | User story / yêu cầu chức năng |
| `NFR-*` | Yêu cầu phi chức năng |
| `BR-*` | Quy tắc nghiệp vụ |
| `TC-*` | Ca kiểm thử |
| `ADR-*` | Quyết định kiến trúc |

## 3. Ma trận (trích lược — giai đoạn 1 & 3)

| Yêu cầu nghiệp vụ | Epic | User story | Quy tắc NV | Dịch vụ hiện thực | API | Ca kiểm thử | NFR liên quan |
|---|---|---|---|---|---|---|---|
| Mở tài khoản trực tuyến | EP-01 | REQ-KYC-001 | BR-KYC-01..10 | `kyc-service`, `customer-service` | `POST /v1/onboarding/*` | TC-KYC-001..015 | NFR-SEC-001, NFR-CMP-001 |
| Nộp/rút tiền | EP-03 | REQ-CASH-001..003 | BR-CASH-01..05 | `cash-ledger-service` | `POST /v1/cash/*` | TC-CASH-001..020 | NFR-AUD-003, NFR-SEC-003 |
| Đặt lệnh LO | EP-06 | REQ-ORD-001 | BR-ORD-01,02,08 | `order-service`, `pretrade-risk-service` | `POST /v1/orders` | TC-ORD-001..025 | NFR-PERF-001,002 |
| Đặt lệnh ATO/ATC | EP-06 | REQ-ORD-002 | BR-ORD-03 | `order-service` | `POST /v1/orders` | TC-ORD-026..035 | NFR-PERF-001 |
| Sửa lệnh | EP-06 | REQ-ORD-003 | BR-ORD-01 | `order-service` | `PATCH /v1/orders/{id}` | TC-ORD-036..050 | NFR-AUD-001 |
| Hủy lệnh | EP-06 | REQ-ORD-004 | BR-ORD-01 | `order-service` | `DELETE /v1/orders/{id}` | TC-ORD-051..060 | NFR-PERF-001 |
| Trạng thái lệnh realtime | EP-06 | REQ-ORD-005 | — | `order-service`, `streaming-gateway` | `WS /v1/stream` | TC-ORD-061..070 | NFR-PERF-003, NFR-AVL-008 |
| Đặt lệnh hộ khách | EP-06 | REQ-ORD-006 | BR-ORD-05 | `order-service`, `authz-service` | `POST /v1/orders` | TC-ORD-071..078 | NFR-SEC-006, NFR-AUD-001 |
| Sức mua chính xác | EP-07 | REQ-RSK-001 | BR-CASH-01 | `pretrade-risk-service` | `GET /v1/accounts/{id}/buying-power` | TC-RSK-001..015 | NFR-PERF-002 |
| Bảng giá realtime | EP-05 | REQ-MD-001 | BR-RSK-06 | `marketdata-service` | `WS /v1/stream/quotes` | TC-MD-001..020 | NFR-PERF-004, NFR-SCL-001 |
| Danh mục & lãi lỗ | EP-09 | REQ-PTF-001 | — | `portfolio-service` | `GET /v1/portfolio` | TC-PTF-001..020 | NFR-PERF-008 |
| Bù trừ T+2 | EP-10 | REQ-CLR-001..005 | BR-CLR-01..07 | `clearing-service`, `settlement-service` | (batch) | TC-CLR-001..040 | NFR-AUD-003, NFR-PERF-010 |
| Sự kiện quyền | EP-12 | REQ-CA-001..006 | BR-CA-01..10 | `corporate-action-service` | `GET /v1/corporate-actions` | TC-CA-001..035 | NFR-AUD-004 |
| Margin & call margin | EP-16,17 | REQ-MGN-001..008 | BR-MGN-01..10 | `margin-service` | `GET /v1/margin/*` | TC-MGN-001..045 | NFR-PERF-009 |
| Mở tài khoản phái sinh | EP-23 | REQ-DER-001 | BR-DER-01,02 | `customer-service`, `derivatives-account-service` | `POST /v1/derivatives/accounts` | TC-DER-001..010 | NFR-SEC-001 |
| Nộp/rút ký quỹ | EP-23 | REQ-DER-002 | BR-DER-02,03 | `derivatives-margin-service` | `POST /v1/derivatives/margin/*` | TC-DER-011..022 | NFR-AUD-003 |
| Mở/đóng vị thế | EP-23 | REQ-DER-003,004 | BR-DER-04,05 | `derivatives-position-service` | `POST /v1/derivatives/orders` | TC-DER-023..055 | NFR-PERF-001 |
| MtM & ký quỹ realtime | EP-24 | REQ-DER-005 | BR-DER-06 | `derivatives-margin-service` | `WS /v1/stream/derivatives` | TC-DER-056..070 | NFR-PERF-009 |
| Cảnh báo & gọi ký quỹ | EP-24,25 | REQ-DER-006 | BR-DER-07,08 | `derivatives-risk-service` | `GET /v1/derivatives/margin-calls` | TC-DER-071..085 | NFR-OBS-005 |
| Đáo hạn | EP-26 | REQ-DER-007 | BR-DER-10 | `derivatives-settlement-service` | (batch) | TC-DER-086..095 | NFR-AUD-004 |
| Đối soát VSDC phái sinh | EP-27 | REQ-DER-008 | BR-DER-09 | `reconciliation-service` | (batch) | TC-DER-096..110 | NFR-AUD-003 |
| Ký quỹ bằng chứng khoán | EP-24 | REQ-DER-009 | BR-DER-03 | `collateral-service` | `POST /v1/derivatives/collateral` | TC-DER-111..120 | — |
| Báo cáo cơ quan quản lý | EP-15 | REQ-CMP-001..008 | BR-CMP-01..07 | `reporting-service` | (batch) | TC-CMP-001..030 | NFR-CMP-002 |
| AML & sàng lọc | EP-29 | REQ-AML-001..005 | BR-CMP-04 | `aml-service` | `POST /v1/aml/screen` | TC-AML-001..025 | NFR-CMP-003 |
| Giám sát rủi ro & kill switch | EP-28 | REQ-RSK-010..015 | BR-RSK-01..07 | `risk-monitor-service` | `POST /v1/risk/kill-switch` | TC-RSK-030..050 | NFR-OBS-004 |

## 4. Kiểm soát độ phủ

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Tỷ lệ user story có ≥ 1 ca kiểm thử | 100% | Công cụ quản lý test |
| Tỷ lệ quy tắc nghiệp vụ có ca kiểm thử riêng | 100% | Rà soát ma trận |
| Tỷ lệ NFR có phương pháp kiểm chứng | 100% | Rà soát ma trận |
| Tỷ lệ yêu cầu bắt buộc pháp lý được Tuân thủ ký duyệt | 100% | Hồ sơ phê duyệt |
| Yêu cầu "mồ côi" (không thuộc Epic nào) | 0 | Rà soát backlog |

## 5. Quy trình cập nhật

1. Mỗi khi thêm/sửa user story, BA cập nhật dòng tương ứng trong ma trận trong cùng Pull Request.
2. QA bổ sung mã ca kiểm thử khi thiết kế test, trước khi sprint kết thúc.
3. Cuối mỗi sprint, QA Lead rà soát độ phủ và báo cáo khoảng trống cho PO.
4. Trước mỗi baseline, ma trận được xuất ra và lưu làm bằng chứng nghiệm thu.
