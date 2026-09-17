# 03. Giám sát & SLA

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** SRE Lead

## 1. Bốn trụ cột quan sát

| Trụ cột | Công cụ | Dùng để |
|---|---|---|
| Metrics | Prometheus + Grafana | Phát hiện xu hướng, kích hoạt cảnh báo |
| Logs | Loki / ELK (JSON có cấu trúc) | Điều tra chi tiết |
| Traces | OpenTelemetry + Tempo/Jaeger | Tìm nút thắt trong luồng phân tán |
| Sự kiện nghiệp vụ | Kafka + dashboard nghiệp vụ | Hiểu tác động lên khách hàng |

## 2. SLO (Service Level Objectives)

| SLI | SLO | Cửa sổ đo | Ngân sách lỗi |
|---|---|---|---|
| Khả dụng API đặt lệnh (giờ giao dịch) | 99,95% | 30 ngày | ~2,5 phút/tháng giờ GD |
| Độ trễ đặt lệnh p99 | ≤ 150 ms | 5 phút trượt | — |
| Tỷ lệ lệnh bị từ chối do lỗi kỹ thuật | ≤ 0,01% | Ngày | — |
| Độ trễ cập nhật danh mục p95 | ≤ 1 giây | 5 phút trượt | — |
| Độ trễ dữ liệu thị trường p95 | ≤ 500 ms | 1 phút trượt | — |
| Khả dụng WebSocket | 99,9% | 30 ngày | ~43 phút/tháng |
| Hoàn tất batch EOD | ≤ 60 phút | Mỗi ngày | 2 lần/tháng |
| Đối soát khớp 100% | 100% | Mỗi ngày | 0 |
| Thời gian phát cảnh báo ký quỹ | ≤ 5 giây | 5 phút trượt | — |

**Chính sách ngân sách lỗi:** dùng hết ngân sách lỗi trong tháng ⇒ **đóng băng phát hành tính năng mới**,
chuyển toàn bộ nỗ lực sang cải thiện độ tin cậy cho đến khi ngân sách hồi phục.

## 3. Metrics bắt buộc theo dịch vụ

### Metrics vàng (mọi dịch vụ)

| Metric | Nhãn |
|---|---|
| `http_requests_total` | service, endpoint, method, status |
| `http_request_duration_seconds` (histogram) | service, endpoint |
| `errors_total` | service, error_code |
| `saturation` (CPU, bộ nhớ, kết nối CSDL) | service, instance |

### Metrics nghiệp vụ

| Metric | Ý nghĩa | Cảnh báo khi |
|---|---|---|
| `orders_received_total` | Số lệnh nhận vào | Giảm đột ngột > 50% so với cùng giờ 7 ngày trước |
| `orders_rejected_total{reason}` | Lệnh bị từ chối theo lý do | Tỷ lệ từ chối kỹ thuật > 0,01% |
| `order_to_exchange_latency_seconds` | Độ trễ tới sàn | p99 > 150 ms trong 5 phút |
| `exchange_gateway_connected` | Trạng thái kết nối sàn (0/1) | = 0 |
| `exchange_message_sequence_gap_total` | Mất bản tin từ Sở | > 0 |
| `market_data_lag_seconds` | Độ trễ dữ liệu thị trường | > 2 giây |
| `margin_calls_issued_total` | Số lệnh gọi ký quỹ | Tăng bất thường (dấu hiệu sốc thị trường) |
| `derivatives_margin_usage_ratio` (histogram) | Phân bố tỷ lệ sử dụng ký quỹ | Số tài khoản > 90% tăng đột biến |
| `ledger_imbalance_total` | Bút toán không cân bằng | **> 0 — luôn là P1** |
| `reconciliation_diff_count` | Số sai lệch đối soát | **> 0 — luôn là P1** |
| `batch_job_duration_seconds` | Thời lượng job | > 150% trung bình 30 ngày |
| `pending_settlement_count` | Nghĩa vụ chưa thanh toán | Tồn đọng quá hạn |

## 4. Dashboard bắt buộc

| Dashboard | Người xem | Nội dung chính |
|---|---|---|
| **Sức khỏe giao dịch** | SRE, lãnh đạo CNTT | Lệnh/phút, độ trễ, tỷ lệ lỗi, trạng thái gateway |
| **Trải nghiệm khách hàng** | PO, CSKH | Thời gian phản hồi theo kênh, tỷ lệ lỗi theo mã, số phiên WebSocket |
| **Rủi ro thời gian thực** | Quản trị rủi ro | Tài khoản gần call margin, tỷ lệ sử dụng ký quỹ, tổng dư nợ |
| **Vận hành batch** | Vận hành nghiệp vụ | Trạng thái job, tiến độ, hạn chót |
| **Đối soát** | Back office | Kết quả đối soát từng loại, danh sách sai lệch |
| **Hạ tầng** | SRE | CPU, bộ nhớ, đĩa, mạng, độ trễ sao chép CSDL |
| **Bảo mật** | An ninh thông tin | Đăng nhập thất bại, truy cập bất thường, cảnh báo SIEM |

## 5. Nguyên tắc cảnh báo

| Nguyên tắc | Lý do |
|---|---|
| Cảnh báo phải **hành động được** | Cảnh báo không làm gì được sẽ bị bỏ qua, làm mờ cảnh báo thật |
| Mỗi cảnh báo gắn **một runbook** | Người trực biết phải làm gì ngay |
| Cảnh báo dựa trên **triệu chứng**, không phải nguyên nhân | "Khách không đặt được lệnh" quan trọng hơn "CPU 90%" |
| Phân tầng: **gọi điện** cho P1, **chat** cho P2, **email** cho P3/P4 | Tránh mệt mỏi vì cảnh báo |
| Rà soát cảnh báo hằng tháng | Xóa cảnh báo nhiễu, bổ sung cảnh báo còn thiếu |

## 6. Ma trận cảnh báo

| Cảnh báo | Điều kiện | Mức | Kênh | Runbook |
|---|---|---|---|---|
| `GatewayDisconnected` | `exchange_gateway_connected == 0` trong 30 giây | P1 | Gọi điện | RB-01 |
| `OrderLatencyHigh` | p99 > 150 ms trong 5 phút | P2 | Chat + gọi nếu kéo dài | RB-04 |
| `OrderRejectSpike` | Tỷ lệ từ chối kỹ thuật > 0,01% trong 5 phút | P1 | Gọi điện | RB-04 |
| `LedgerImbalance` | `ledger_imbalance_total > 0` | P1 | Gọi điện | RB-05 |
| `ReconciliationMismatch` | `reconciliation_diff_count > 0` | P1 | Gọi điện | RB-02 |
| `MarketDataStale` | `market_data_lag_seconds > 2` trong 1 phút | P2 | Chat | RB-03 |
| `MarketDataDown` | Không nhận bản tin trong 30 giây | P1 | Gọi điện | RB-03 |
| `BatchJobFailed` | Job bắt buộc thất bại | P1 | Gọi điện | RB-07 |
| `BatchJobSlow` | Thời lượng > 150% trung bình | P3 | Chat | RB-07 |
| `MarginCallSurge` | Số gọi ký quỹ > 3× trung bình giờ | P2 | Chat + thông báo QTRR | RB-06 |
| `DerivativesMarginBreach` | Tài khoản có tỷ lệ ≥ 100% chưa xử lý | P1 | Gọi điện QTRR | RB-06 |
| `DBReplicationLag` | Độ trễ sao chép > 1 giây | P2 | Chat | — |
| `DiskSpaceLow` | Còn < 20% | P2 | Chat | — |
| `SuspiciousLoginSpike` | Đăng nhập thất bại tăng bất thường | P2 | Chat + an ninh | RB-08 |
| `CertificateExpiring` | Chứng chỉ hết hạn trong 30 ngày | P3 | Email | — |

## 7. Trực và bàn giao

| Nội dung | Quy định |
|---|---|
| Ca trực | 24/7 trong tuần giao dịch; tăng cường giờ mở/đóng phiên |
| Bàn giao ca | Có biên bản: sự cố đang mở, thay đổi đã triển khai, điểm cần theo dõi |
| Trực cấp 2 | Kỹ sư chuyên sâu theo miền, phản hồi ≤ 15 phút |
| Trực nghiệp vụ | Cán bộ nghiệp vụ trực trong giờ giao dịch và giờ chạy EOD |
| Quyền hạn | Người trực có quyền rollback và bật feature flag mà không cần chờ phê duyệt |

## 8. Báo cáo định kỳ

| Báo cáo | Tần suất | Người nhận | Nội dung |
|---|---|---|---|
| Tổng kết vận hành ngày | Ngày | Vận hành, CNTT | Sự cố, batch, đối soát, chỉ số chính |
| Báo cáo SLO | Tháng | Lãnh đạo, PO | Đạt/không đạt SLO, ngân sách lỗi còn lại |
| Phân tích xu hướng | Quý | Lãnh đạo | Tăng trưởng tải, dự báo công suất |
| Tổng hợp sự cố | Quý | Ban Kiểm soát | Sự cố P1/P2, nguyên nhân, cải tiến đã làm |
