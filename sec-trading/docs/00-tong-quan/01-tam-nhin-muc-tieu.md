# 01. Tầm nhìn, mục tiêu & bài toán kinh doanh

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Product Owner

## 1. Tuyên bố tầm nhìn

> Xây dựng nền tảng giao dịch chứng khoán **cơ sở và phái sinh** thế hệ mới cho công ty chứng khoán
> Việt Nam: giao dịch ổn định ở thời điểm cao điểm thị trường, quản trị rủi ro theo thời gian thực,
> mở rộng theo chiều ngang, và cho phép ra sản phẩm mới trong vài tuần thay vì vài quý.

## 2. Bài toán kinh doanh

| # | Vấn đề hiện tại | Hệ quả | Kết quả kỳ vọng |
|---|---|---|---|
| P1 | Core giao dịch nguyên khối (monolith), nâng cấp phải dừng toàn hệ thống | Cửa sổ triển khai hẹp, release chậm | Triển khai từng dịch vụ, zero-downtime cho thành phần ngoài core |
| P2 | Nghẽn khi thị trường sôi động (đặt lệnh chậm, treo bảng giá) | Mất khách hàng, rủi ro danh tiếng, khiếu nại | Chịu tải đỉnh ≥ 5x trung bình, độ trễ p99 < 150 ms |
| P3 | Quản trị rủi ro margin & phái sinh chạy theo lô, cuối ngày | Phát hiện vi phạm muộn, lỗ vượt ngưỡng | Tính rủi ro near-real-time, cảnh báo trong ≤ 5 giây |
| P4 | Đối soát tiền – chứng khoán thủ công, phụ thuộc Excel | Sai sót, tốn nhân sự, khó audit | Sổ cái kép tự động, đối soát tự động với VSDC/ngân hàng |
| P5 | Kênh web/app/ứng dụng đối tác dùng API khác nhau | Trùng lặp logic, lệch hành vi | Một lớp API duy nhất (API-first), đa kênh dùng chung |
| P6 | Báo cáo UBCKNN/VSDC lắp ghép thủ công | Rủi ro tuân thủ, trễ hạn | Báo cáo tự động sinh, có kiểm tra tính đúng đắn |

## 3. Mục tiêu sản phẩm (OKR năm đầu)

**O1 — Nền tảng giao dịch tin cậy**
- KR1.1: Uptime giờ giao dịch ≥ 99,95% (≤ ~7 phút gián đoạn/tháng giờ giao dịch).
- KR1.2: Độ trễ p99 từ khi nhận lệnh tới khi đẩy ra gateway sàn ≤ 150 ms.
- KR1.3: Thông lượng ≥ 3.000 lệnh/giây bền vững, đỉnh 10.000 lệnh/giây trong 60 giây.

**O2 — Quản trị rủi ro chủ động**
- KR2.1: 100% lệnh đi qua pre-trade risk check.
- KR2.2: Cảnh báo call margin phát sinh trong ≤ 5 giây sau khi tỷ lệ chạm ngưỡng.
- KR2.3: Không có khoản lỗ vượt hạn mức do phát hiện muộn.

**O3 — Tốc độ ra sản phẩm**
- KR3.1: Thêm một loại lệnh điều kiện mới ≤ 2 sprint.
- KR3.2: Release lên production ≥ 2 lần/tháng, tỷ lệ rollback < 5%.

**O4 — Hiệu quả vận hành**
- KR4.1: Rút ngắn batch cuối ngày từ 4 giờ xuống ≤ 60 phút.
- KR4.2: 95% giao dịch đối soát tự động khớp, không can thiệp tay.

## 4. Nguyên tắc sản phẩm & kiến trúc

1. **An toàn tài sản khách hàng là ưu tiên số một.** Khi nghi ngờ, hệ thống *từ chối* thay vì đoán.
2. **Không mất lệnh, không khớp trùng.** Mọi đường đi của lệnh phải idempotent và có thể truy vết.
3. **Rủi ro chặn trước, không sửa sau.** Pre-trade check là bắt buộc, không bypass.
4. **Cấu hình thay vì hardcode.** Tham số thị trường (biên độ, bước giá, tỷ lệ ký quỹ, giới hạn vị thế) do vận hành cấu hình.
5. **API-first.** Mọi tính năng phơi qua API trước; web/app là consumer.
6. **Ghi nhận trước, hiển thị sau.** Bút toán sổ cái là nguồn sự thật, UI chỉ là khung nhìn.
7. **Sẵn sàng cho audit.** Mọi hành động người dùng và mọi thay đổi trạng thái lệnh đều có audit trail bất biến.

## 5. Chỉ số thành công (KPI vận hành)

| KPI | Mục tiêu | Cách đo |
|---|---|---|
| Tỷ lệ lệnh bị từ chối do lỗi hệ thống | < 0,01% | OMS metrics |
| Thời gian khôi phục sau sự cố (MTTR) | < 15 phút | Incident log |
| Thời gian hoàn tất batch EOD | ≤ 60 phút | Job scheduler |
| Sai lệch đối soát VSDC | 0 khoản | Reconciliation report |
| CSAT của môi giới nội bộ | ≥ 4,2/5 | Khảo sát quý |

## 6. Ràng buộc & giả định

**Ràng buộc**
- Phải tuân thủ toàn bộ quy chế của HOSE, HNX, VSDC và UBCKNN hiện hành.
- Kết nối sàn phải qua gateway chuẩn của Sở; công ty không tự ý thay đổi giao thức.
- Dữ liệu khách hàng lưu trữ trong lãnh thổ Việt Nam.
- Ngân sách và nhân sự giai đoạn 1 cho phép tối đa 3 squad phát triển song song.

**Giả định**
- Đã có/được cấp tư cách thành viên giao dịch tại HOSE, HNX và thành viên bù trừ tại VSDC.
- Hệ thống lõi kế toán khách hàng (back office) có thể tích hợp qua API hoặc CDC.
- Dữ liệu thị trường mua từ Sở và/hoặc nhà cung cấp được cấp phép.

## 7. Ngoài phạm vi giai đoạn 1

- Tự doanh thuật toán tần suất cao (HFT), co-location.
- Thị trường quốc tế, chứng khoán nước ngoài.
- Sản phẩm quyền chọn (options) — dự phòng trong thiết kế, chưa triển khai.
- Ngân hàng đầu tư / bảo lãnh phát hành / tư vấn (IB).

Chi tiết phạm vi: xem [`03-pham-vi-he-thong.md`](03-pham-vi-he-thong.md).
