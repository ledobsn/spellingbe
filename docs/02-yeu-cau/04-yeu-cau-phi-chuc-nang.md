# 04. Yêu cầu phi chức năng (NFR)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect

Mọi NFR phải **đo được** và có phương pháp kiểm chứng. NFR không đo được thì không phải yêu cầu.

## 1. Hiệu năng (Performance)

| Mã | Yêu cầu | Chỉ tiêu | Cách đo |
|---|---|---|---|
| NFR-PERF-001 | Độ trễ đặt lệnh: nhận request → gửi tới gateway sàn | p50 ≤ 40 ms · p99 ≤ 150 ms | Trace phân tán, đo tại biên |
| NFR-PERF-002 | Độ trễ pre-trade risk check | p99 ≤ 30 ms | Metric nội bộ dịch vụ |
| NFR-PERF-003 | Độ trễ khớp lệnh → cập nhật danh mục hiển thị | p95 ≤ 1 s | Đo end-to-end |
| NFR-PERF-004 | Độ trễ dữ liệu thị trường từ nguồn → client | p95 ≤ 500 ms | So sánh timestamp nguồn |
| NFR-PERF-005 | Thông lượng đặt lệnh bền vững | ≥ 3.000 lệnh/giây | Load test |
| NFR-PERF-006 | Thông lượng đỉnh trong 60 giây | ≥ 10.000 lệnh/giây | Spike test |
| NFR-PERF-007 | Số phiên WebSocket đồng thời | ≥ 200.000 | Soak test |
| NFR-PERF-008 | Truy vấn danh mục | p95 ≤ 300 ms | APM |
| NFR-PERF-009 | Tính lại rủi ro margin toàn hệ thống khi giá thay đổi | ≤ 5 s cho 100.000 tài khoản | Benchmark |
| NFR-PERF-010 | Batch cuối ngày hoàn tất | ≤ 60 phút | Job scheduler |

## 2. Khả năng mở rộng (Scalability)

| Mã | Yêu cầu |
|---|---|
| NFR-SCL-001 | Mọi dịch vụ ngoài core khớp trạng thái phải scale ngang không giới hạn về mặt thiết kế |
| NFR-SCL-002 | Hệ thống hỗ trợ tối thiểu 1.000.000 tài khoản khách hàng, 300.000 tài khoản hoạt động/ngày |
| NFR-SCL-003 | Tăng công suất gấp đôi bằng cách thêm node, không thay đổi mã nguồn |
| NFR-SCL-004 | Dữ liệu lịch sử giao dịch 10 năm không làm giảm hiệu năng truy vấn giao dịch trong ngày (phân tách nóng/lạnh) |

## 3. Tính sẵn sàng & phục hồi (Availability & Resilience)

| Mã | Yêu cầu | Chỉ tiêu |
|---|---|---|
| NFR-AVL-001 | Uptime trong giờ giao dịch | ≥ 99,95% |
| NFR-AVL-002 | Uptime ngoài giờ giao dịch | ≥ 99,5% |
| NFR-AVL-003 | RPO (mất dữ liệu tối đa) | 0 với dữ liệu giao dịch & sổ cái |
| NFR-AVL-004 | RTO (thời gian khôi phục) | ≤ 15 phút cho dịch vụ giao dịch |
| NFR-AVL-005 | Chịu lỗi một node / một vùng khả dụng | Không gián đoạn dịch vụ |
| NFR-AVL-006 | Suy giảm có kiểm soát | Mất market data ⇒ vẫn cho hủy lệnh; mất gateway ⇒ từ chối lệnh mới rõ ràng |
| NFR-AVL-007 | Diễn tập chuyển đổi DR | Tối thiểu 2 lần/năm, có biên bản |
| NFR-AVL-008 | Không mất lệnh khi dịch vụ khởi động lại | Ghi bền vững trước khi phản hồi client |

## 4. Bảo mật (Security)

| Mã | Yêu cầu |
|---|---|
| NFR-SEC-001 | Xác thực đa yếu tố bắt buộc cho đăng nhập và giao dịch tiền |
| NFR-SEC-002 | Mật khẩu lưu dạng băm mạnh (Argon2id/bcrypt), không lưu bản rõ |
| NFR-SEC-003 | Mọi lệnh giao dịch và rút tiền phải có xác thực bổ sung (OTP/sinh trắc/chữ ký số) |
| NFR-SEC-004 | Mã hóa dữ liệu khi truyền (TLS 1.3) và khi lưu (AES-256) |
| NFR-SEC-005 | Quản lý khóa bằng HSM hoặc dịch vụ quản lý khóa chuyên dụng |
| NFR-SEC-006 | Phân quyền theo vai trò (RBAC) với nguyên tắc quyền tối thiểu |
| NFR-SEC-007 | Tách biệt chức năng: người đặt lệnh ≠ người duyệt hạn mức ≠ người điều chỉnh sổ cái |
| NFR-SEC-008 | Kiểm thử xâm nhập độc lập trước mỗi lần go-live lớn và tối thiểu 1 lần/năm |
| NFR-SEC-009 | Quét lỗ hổng phụ thuộc trong CI; chặn build khi có lỗ hổng mức Critical |
| NFR-SEC-010 | Chống tấn công tự động: giới hạn tốc độ, phát hiện bất thường, CAPTCHA khi cần |
| NFR-SEC-011 | Không ghi dữ liệu nhạy cảm (mật khẩu, OTP, số CCCD đầy đủ) vào log |
| NFR-SEC-012 | Session hết hạn sau thời gian không hoạt động; đăng xuất khỏi mọi thiết bị khi đổi mật khẩu |

## 5. Tính toàn vẹn dữ liệu & kiểm toán

| Mã | Yêu cầu |
|---|---|
| NFR-AUD-001 | Mọi thay đổi trạng thái lệnh, sổ cái, hạn mức, cấu hình đều ghi audit log bất biến |
| NFR-AUD-002 | Audit log lưu tối thiểu 10 năm, truy vấn được trong ≤ 5 giây với dữ liệu 1 năm gần nhất |
| NFR-AUD-003 | Mọi bút toán idempotent; chạy lại không tạo trùng |
| NFR-AUD-004 | Có thể tái tạo trạng thái tài khoản tại bất kỳ thời điểm nào trong quá khứ |
| NFR-AUD-005 | Đồng hồ hệ thống đồng bộ NTP, sai lệch < 50 ms giữa các node |
| NFR-AUD-006 | Mọi sự kiện có `event_id` duy nhất và thứ tự xác định trong phạm vi tài khoản |

## 6. Khả năng quan sát (Observability)

| Mã | Yêu cầu |
|---|---|
| NFR-OBS-001 | Mọi request có `trace_id` xuyên suốt các dịch vụ |
| NFR-OBS-002 | Metrics vàng cho mọi dịch vụ: tỷ lệ request, tỷ lệ lỗi, độ trễ, mức bão hòa |
| NFR-OBS-003 | Log có cấu trúc (JSON), tập trung, tìm kiếm được |
| NFR-OBS-004 | Dashboard nghiệp vụ: số lệnh/phút, tỷ lệ từ chối theo mã lỗi, độ trễ gateway |
| NFR-OBS-005 | Mọi cảnh báo gắn với một mục runbook cụ thể |
| NFR-OBS-006 | Lưu trữ metrics ≥ 13 tháng để so sánh theo mùa |

## 7. Khả năng bảo trì & vận hành

| Mã | Yêu cầu |
|---|---|
| NFR-MNT-001 | Triển khai không gián đoạn (rolling/blue-green) cho dịch vụ ngoài core |
| NFR-MNT-002 | Rollback về phiên bản trước trong ≤ 10 phút |
| NFR-MNT-003 | Cấu hình tham số nghiệp vụ thay đổi không cần deploy, có ngày hiệu lực và audit |
| NFR-MNT-004 | Feature flag cho mọi tính năng nghiệp vụ mới |
| NFR-MNT-005 | Môi trường Dev/SIT/UAT/Prod đồng nhất về cấu hình hạ tầng (IaC) |
| NFR-MNT-006 | Tài liệu vận hành cập nhật cùng lúc với thay đổi mã nguồn |

## 8. Trải nghiệm người dùng

| Mã | Yêu cầu |
|---|---|
| NFR-UX-001 | Thời gian tải màn hình chính trên 4G ≤ 2 giây |
| NFR-UX-002 | Thao tác đặt lệnh hoàn tất trong ≤ 3 chạm từ bảng giá |
| NFR-UX-003 | Mọi thông báo lỗi nêu rõ: chuyện gì xảy ra, vì sao, làm gì tiếp theo |
| NFR-UX-004 | Hỗ trợ tiếng Việt và tiếng Anh |
| NFR-UX-005 | Đáp ứng chuẩn tiếp cận WCAG 2.1 mức AA cho kênh web |
| NFR-UX-006 | Hoạt động ổn định trên mạng chập chờn: tự đồng bộ lại trạng thái sau khi mất kết nối |

## 9. Tuân thủ & pháp lý

| Mã | Yêu cầu |
|---|---|
| NFR-CMP-001 | Dữ liệu khách hàng lưu trữ trong lãnh thổ Việt Nam |
| NFR-CMP-002 | Hệ thống đáp ứng yêu cầu báo cáo của UBCKNN, Sở GDCK, VSDC |
| NFR-CMP-003 | Lưu trữ hồ sơ giao dịch theo thời hạn quy định, có khả năng xuất phục vụ thanh tra |
| NFR-CMP-004 | Ghi nhận và lưu bằng chứng đồng ý của khách hàng với điều khoản dịch vụ |
| NFR-CMP-005 | Hỗ trợ đóng băng/giải tỏa tài khoản theo yêu cầu cơ quan có thẩm quyền |

## 10. Cách kiểm chứng

| Nhóm NFR | Phương pháp | Thời điểm |
|---|---|---|
| Hiệu năng, mở rộng | Load/spike/soak test tự động | Mỗi release lớn + hằng tuần trên môi trường hiệu năng |
| Sẵn sàng, phục hồi | Chaos test, diễn tập DR | Hằng quý |
| Bảo mật | SAST/DAST/SCA trong CI, pen-test độc lập | Liên tục + hằng năm |
| Kiểm toán | Kiểm tra mẫu audit log, tái tạo trạng thái | Hằng tháng |
| Quan sát | Kiểm tra dashboard & cảnh báo qua bài tập game day | Hằng quý |
| Tuân thủ | Rà soát của bộ phận Tuân thủ | Mỗi baseline |
