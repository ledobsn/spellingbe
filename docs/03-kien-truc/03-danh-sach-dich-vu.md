# 03. Danh mục dịch vụ (Service Catalog)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect

Mỗi dịch vụ có: trách nhiệm duy nhất, dữ liệu sở hữu riêng, hợp đồng giao tiếp rõ ràng, đội chịu trách nhiệm.

## 1. Miền Trading (đường nóng)

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Giao tiếp vào | Sự kiện phát ra | Mức tới hạn |
|---|---|---|---|---|---|
| `order-service` | Vòng đời lệnh, máy trạng thái, idempotency | `orders`, `order_events`, `executions` | REST, gRPC | `Order*` | **Tier 0** |
| `pretrade-risk-service` | Kiểm tra rủi ro trước giao dịch, phong tỏa | `risk_check_log` | gRPC (đồng bộ) | `RiskCheckPerformed` | **Tier 0** |
| `exchange-gateway-hose` | Adapter giao thức HOSE | `gateway_session`, `exchange_msg_log` | gRPC nội bộ | `ExchangeAck`, `ExchangeFill` | **Tier 0** |
| `exchange-gateway-hnx` | Adapter HNX + UPCoM | như trên | | | **Tier 0** |
| `exchange-gateway-derivatives` | Adapter thị trường phái sinh HNX | như trên | | | **Tier 0** |
| `conditional-order-service` | Lệnh điều kiện: dừng lỗ, chốt lãi, theo thời gian | `conditional_orders` | REST | `ConditionalOrderTriggered` | Tier 1 |

## 2. Miền Market Data

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Mức tới hạn |
|---|---|---|---|
| `marketdata-ingestor` | Nhận luồng dữ liệu từ Sở/vendor, chuẩn hóa | buffer tạm | **Tier 0** |
| `marketdata-service` | Phân phối giá, sổ lệnh, chỉ số; snapshot & lịch sử | time-series DB | **Tier 0** |
| `streaming-gateway` | WebSocket tới client, quản lý subscription | trạng thái phiên (Redis) | **Tier 0** |

## 3. Miền Asset & Ledger

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Mức tới hạn |
|---|---|---|---|
| `cash-ledger-service` | Sổ cái tiền, phong tỏa, nộp/rút | `cash_ledger_entries`, `cash_holds` | **Tier 0** |
| `securities-ledger-service` | Sổ cái chứng khoán, trạng thái số dư | `securities_positions`, `securities_movements` | **Tier 0** |
| `portfolio-service` | Danh mục, giá vốn, lãi lỗ (mô hình đọc) | read model | Tier 1 |
| `corporate-action-service` | Sự kiện quyền, tính và phân bổ quyền | `corporate_actions`, `entitlements` | Tier 1 |
| `collateral-service` | Quản lý tài sản bảo đảm, chứng khoán ký quỹ | `collateral` | Tier 1 |

## 4. Miền Risk & Margin

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Mức tới hạn |
|---|---|---|---|
| `margin-service` | Tính RTT, sức mua ký quỹ, dư nợ, lãi vay | `margin_accounts`, `margin_calls`, `loans` | **Tier 0** |
| `derivatives-margin-service` | IM, VM, MtM, tỷ lệ sử dụng tài sản ký quỹ | `derivatives_margin` | **Tier 0** |
| `derivatives-position-service` | Vị thế phái sinh, bù trừ ròng | `derivatives_positions` | **Tier 0** |
| `risk-monitor-service` | Giám sát realtime, cảnh báo, kill switch | `risk_alerts`, `limits` | Tier 1 |
| `limit-service` | Quản lý hạn mức nhiều cấp | `limits`, `limit_usages` | **Tier 0** |

## 5. Miền Post-trade

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Mức tới hạn |
|---|---|---|---|
| `clearing-service` | Nhận kết quả giao dịch/bù trừ, tính nghĩa vụ | `clearing_results`, `obligations` | Tier 1 |
| `settlement-service` | Thực hiện thanh toán T+2, xử lý thiếu hụt | `settlements` | Tier 1 |
| `reconciliation-service` | Đối soát với VSDC, ngân hàng, Sở | `recon_runs`, `recon_diffs` | Tier 1 |
| `fee-service` | Tính phí, thuế, lãi | `fee_schedules`, `fee_transactions` | Tier 1 |

## 6. Miền Customer & Compliance

| Dịch vụ | Trách nhiệm | Dữ liệu sở hữu | Mức tới hạn |
|---|---|---|---|
| `customer-service` | Hồ sơ, tài khoản, tiểu khoản, ủy quyền | `customers`, `accounts` | Tier 1 |
| `kyc-service` | Quy trình định danh, tích hợp eKYC | `kyc_cases`, `documents` | Tier 2 |
| `aml-service` | Sàng lọc, giám sát, báo cáo STR | `aml_screenings`, `aml_alerts` | Tier 2 |
| `reporting-service` | Sinh báo cáo cơ quan quản lý và nội bộ | data mart | Tier 2 |
| `audit-service` | Nhật ký kiểm toán bất biến | `audit_log` (append-only) | Tier 1 |
| `notification-service` | Gửi push/SMS/email, quản lý mẫu thông báo | `notifications`, `templates` | Tier 1 |

## 7. Nền tảng & hỗ trợ

| Dịch vụ | Trách nhiệm | Mức tới hạn |
|---|---|---|
| `api-gateway` | Định tuyến, xác thực, rate limit, ghi log truy cập | **Tier 0** |
| `auth-service` | Xác thực, phát hành token, MFA | **Tier 0** |
| `authz-service` | Phân quyền, ủy quyền giao dịch hộ | **Tier 0** |
| `reference-data-service` | Mã chứng khoán, lịch phiên, biên độ, bước giá, tham số | **Tier 0** |
| `config-service` | Tham số nghiệp vụ có ngày hiệu lực | Tier 1 |
| `scheduler-service` | Điều phối batch EOD/SOD, phụ thuộc giữa job | Tier 1 |
| `file-exchange-service` | Trao đổi file với VSDC, Sở, ngân hàng (SFTP) | Tier 1 |

## 8. Phân mức tới hạn & mục tiêu

| Mức | Định nghĩa | Uptime | RTO | Chiến lược |
|---|---|---|---|---|
| **Tier 0** | Mất là dừng giao dịch | ≥ 99,95% giờ GD | ≤ 5 phút | Active-active, tài nguyên riêng, triển khai thận trọng |
| **Tier 1** | Ảnh hưởng nghiệp vụ, không dừng giao dịch ngay | ≥ 99,9% | ≤ 15 phút | Active-active hoặc active-standby |
| **Tier 2** | Có thể trì hoãn vài giờ | ≥ 99,5% | ≤ 4 giờ | Standby, khôi phục từ backup |

## 9. Ma trận sở hữu đội

| Squad | Dịch vụ phụ trách |
|---|---|
| Trading | `order-service`, `pretrade-risk-service`, `exchange-gateway-*`, `conditional-order-service`, `marketdata-*`, `streaming-gateway` |
| Assets | `cash-ledger-service`, `securities-ledger-service`, `portfolio-service`, `corporate-action-service`, `customer-service`, `kyc-service` |
| Risk & Derivatives | `margin-service`, `derivatives-*`, `risk-monitor-service`, `limit-service`, `collateral-service`, `clearing-service`, `settlement-service`, `reconciliation-service`, `fee-service` |
| Platform | `api-gateway`, `auth-service`, `authz-service`, `reference-data-service`, `config-service`, `scheduler-service`, `file-exchange-service`, `audit-service`, hạ tầng |
| Compliance (chia sẻ) | `aml-service`, `reporting-service` |

## 10. Nguyên tắc tạo dịch vụ mới

Chỉ tách dịch vụ mới khi thỏa **ít nhất hai** điều kiện:

1. Có ranh giới nghiệp vụ rõ ràng (bounded context riêng).
2. Có yêu cầu mở rộng hoặc mức tới hạn khác biệt đáng kể.
3. Có đội sở hữu riêng.
4. Có vòng đời phát hành độc lập.

Ngược lại, giữ trong dịch vụ hiện có dưới dạng module. **Số lượng dịch vụ không phải là chỉ số thành công.**
