# 04. Quy trình phát hành

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** SRE Lead / Delivery Manager

## 1. Môi trường

| Môi trường | Mục đích | Dữ liệu | Kết nối sàn |
|---|---|---|---|
| `DEV` | Phát triển | Dữ liệu giả | Mock gateway |
| `SIT` | Kiểm thử tích hợp nội bộ | Dữ liệu giả có cấu trúc thật | Mock gateway |
| `UAT` | Nghiệm thu nghiệp vụ | Dữ liệu ẩn danh từ production | **Môi trường test của Sở/VSDC** |
| `PERF` | Kiểm thử hiệu năng | Dữ liệu sinh với quy mô thật | Mock gateway hiệu năng cao |
| `PROD` | Vận hành thật | Dữ liệu thật | Sàn thật |

**Nguyên tắc:** cấu hình hạ tầng giữa các môi trường quản lý bằng IaC, khác nhau chỉ ở quy mô và tham số
kết nối, **không khác nhau về kiến trúc**.

## 2. Luồng phát hành

```mermaid
flowchart LR
    A[Merge vào nhánh chính] --> B[CI: build, unit test, SAST, SCA]
    B --> C[Đóng gói image, ký số, sinh SBOM]
    C --> D[Tự động triển khai SIT]
    D --> E[Kiểm thử tích hợp & hồi quy tự động]
    E --> F[Triển khai UAT có phê duyệt]
    F --> G[UAT nghiệp vụ + kiểm thử với môi trường Sở]
    G --> H[Phê duyệt phát hành CAB]
    H --> I[Triển khai PROD trong cửa sổ cho phép]
    I --> J[Kiểm tra sau triển khai]
    J --> K[Giám sát tăng cường 24 giờ]
```

## 3. Cửa sổ triển khai

| Loại thay đổi | Cửa sổ cho phép | Phê duyệt |
|---|---|---|
| Sửa lỗi khẩn cấp (hotfix) P1 | Bất kỳ lúc nào | Trưởng bộ phận CNTT + IC |
| Dịch vụ không chạm đường nóng | Sau 15:30 ngày làm việc | Tech Lead |
| Dịch vụ đường nóng (Tier 0) | **Cuối tuần hoặc ngày nghỉ** | CAB |
| Thay đổi lược đồ CSDL | Cuối tuần | CAB + DBA |
| Thay đổi cấu hình tham số nghiệp vụ | Bất kỳ lúc nào (không cần deploy) | Maker–checker theo quy trình tham số |
| Nâng cấp hạ tầng | Cuối tuần, có kế hoạch trước 2 tuần | CAB |

**Cấm triển khai:** trong giờ giao dịch với bất kỳ dịch vụ Tier 0 nào; trong tuần có sự kiện thị trường
lớn (ngày đáo hạn phái sinh, cơ cấu lại rổ chỉ số) trừ hotfix.

## 4. Chiến lược triển khai

| Chiến lược | Áp dụng | Ghi chú |
|---|---|---|
| Rolling update | Dịch vụ không trạng thái | Mặc định |
| Blue-green | Dịch vụ Tier 0 | Chuyển lưu lượng khi đã xác minh |
| Canary | Tính năng có rủi ro trải nghiệm | 5% → 25% → 100%, theo dõi metric giữa các bước |
| Feature flag | Mọi tính năng nghiệp vụ mới | Tắt được ngay không cần deploy |
| Expand–contract | Thay đổi lược đồ CSDL | Thêm cột → ghi cả hai → chuyển đọc → xóa cột cũ |

## 5. Danh sách kiểm tra trước phát hành

- [ ] Toàn bộ kiểm thử tự động xanh (unit, integration, contract, regression).
- [ ] Kiểm thử hiệu năng đạt ngưỡng với thay đổi chạm đường nóng.
- [ ] Quét bảo mật không còn lỗ hổng High/Critical.
- [ ] Đã cập nhật tài liệu trong repository này.
- [ ] Đã bổ sung metric và cảnh báo cho tính năng mới.
- [ ] **Kế hoạch rollback đã viết và đã diễn tập.**
- [ ] Thay đổi CSDL tương thích ngược (dịch vụ phiên bản cũ vẫn chạy được).
- [ ] Đã thông báo các bên liên quan (vận hành, CSKH, nghiệp vụ).
- [ ] Nếu ảnh hưởng khách hàng: đã chuẩn bị nội dung thông báo.
- [ ] Nếu cần: đã thông báo/xin phép cơ quan quản lý theo quy định.

## 6. Kiểm tra sau triển khai

| Thời điểm | Kiểm tra |
|---|---|
| Ngay sau deploy | Health check, readiness, phiên bản đúng |
| +5 phút | Tỷ lệ lỗi, độ trễ so với trước deploy |
| +15 phút | Luồng nghiệp vụ chính (smoke test có kịch bản) |
| +1 giờ | Metric nghiệp vụ: số lệnh, tỷ lệ từ chối, đối soát |
| Phiên giao dịch đầu tiên sau deploy | Giám sát tăng cường, có người trực chuyên trách |
| +24 giờ | Xác nhận ổn định, gỡ giám sát tăng cường |

## 7. Rollback

**Kích hoạt rollback khi:** tỷ lệ lỗi tăng > 2 lần mức nền, độ trễ p99 vượt SLO, xuất hiện sai lệch dữ liệu,
hoặc bất kỳ dấu hiệu ảnh hưởng tài sản khách hàng nào.

| Loại thay đổi | Cách rollback | Thời gian mục tiêu |
|---|---|---|
| Mã nguồn dịch vụ | Triển khai lại image phiên bản trước | ≤ 10 phút |
| Tính năng sau feature flag | **Tắt cờ** | ≤ 1 phút |
| Cấu hình tham số | Khôi phục bản ghi tham số trước | ≤ 5 phút |
| Lược đồ CSDL | Theo kịch bản expand–contract; **không rollback bằng cách xóa cột** | Theo kế hoạch riêng |

> **Nguyên tắc:** mọi thay đổi CSDL phải tương thích ngược để rollback mã nguồn luôn khả thi.
> Không bao giờ triển khai thay đổi mã nguồn và thay đổi lược đồ phá vỡ trong cùng một lần.

## 8. Quản lý thay đổi (Change Advisory Board)

| Nội dung | Quy định |
|---|---|
| Thành phần CAB | Trưởng CNTT, SRE Lead, SA, đại diện nghiệp vụ, đại diện QTRR |
| Tần suất họp | Hằng tuần; họp khẩn khi cần |
| Hồ sơ thay đổi | Mô tả, tác động, kế hoạch kiểm thử, kế hoạch rollback, cửa sổ triển khai |
| Phân loại | Standard (đã chuẩn hóa, duyệt trước) · Normal (cần CAB) · Emergency (duyệt sau) |
| Emergency change | Được thực hiện trước, nhưng phải trình CAB trong 2 ngày làm việc |

## 9. Chỉ số quy trình phát hành

| Chỉ số | Mục tiêu |
|---|---|
| Tần suất phát hành | ≥ 2 lần/tháng lên production |
| Thời gian từ commit đến production | ≤ 5 ngày làm việc |
| Tỷ lệ thay đổi gây sự cố | < 5% |
| Thời gian khôi phục sau thay đổi lỗi | ≤ 15 phút |
| Tỷ lệ thay đổi có kế hoạch rollback đã diễn tập | 100% |
