# 02. Stakeholder & Persona

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Product Owner

## 1. Ma trận stakeholder

| Nhóm | Vai trò với dự án | Mức quan tâm | Mức ảnh hưởng | Chiến lược |
|---|---|---|---|---|
| Ban Tổng giám đốc CTCK | Cấp ngân sách, phê duyệt lộ trình | Cao | Rất cao | Báo cáo tiến độ hằng tháng, demo mốc |
| Khối Môi giới | Người dùng chính nội bộ | Rất cao | Cao | Tham gia UAT, workshop mỗi sprint |
| Khối Dịch vụ chứng khoán (back office) | Vận hành bù trừ, lưu ký, CA | Rất cao | Cao | Đồng sở hữu đặc tả nghiệp vụ sau giao dịch |
| Khối Quản trị rủi ro | Định nghĩa hạn mức, margin | Cao | Rất cao | Ký duyệt quy tắc rủi ro trước phát triển |
| Bộ phận Tuân thủ – Pháp chế | Đảm bảo tuân thủ quy định | Cao | Rất cao | Quyền phủ quyết về tuân thủ |
| Khối CNTT & An ninh thông tin | Vận hành, bảo mật | Rất cao | Cao | Đồng thiết kế hạ tầng, pen-test |
| Nhà đầu tư cá nhân | Người dùng cuối | Rất cao | Trung bình | Nghiên cứu người dùng, beta |
| Nhà đầu tư tổ chức / nước ngoài | Người dùng cuối, yêu cầu đặc thù | Cao | Trung bình | Phỏng vấn sâu, hỗ trợ NPF & lưu ký |
| HOSE / HNX / VSDC | Cơ quan vận hành thị trường | Trung bình | Rất cao | Tuân thủ quy chế, lịch kiểm thử chứng nhận |
| UBCKNN | Cơ quan quản lý | Trung bình | Rất cao | Báo cáo theo quy định |
| Ngân hàng đối tác | Thanh toán, nộp/rút | Trung bình | Cao | Hợp đồng SLA tích hợp |

## 2. Persona người dùng

### P1 — Nhà đầu tư cá nhân giao dịch thường xuyên ("Anh Minh")

- **Bối cảnh:** 34 tuổi, giao dịch 5–20 lệnh/ngày trên điện thoại, chủ yếu cổ phiếu HOSE, có dùng margin.
- **Mục tiêu:** Đặt lệnh nhanh, thấy sức mua chính xác, biết ngay lệnh khớp hay chưa.
- **Điểm đau:** Bảng giá đứng lúc thị trường sôi động; sức mua hiển thị lệch với thực tế; không rõ vì sao lệnh bị từ chối.
- **Nhu cầu hệ thống:** Độ trễ thấp, thông báo đẩy tức thì, thông báo lỗi nói rõ nguyên nhân và cách xử lý.
- **Chỉ số thành công:** Thời gian từ chạm "Đặt lệnh" đến có xác nhận < 1 giây.

### P2 — Nhà đầu tư phái sinh ("Chị Hà")

- **Bối cảnh:** Giao dịch VN30F trong ngày, 30–100 hợp đồng, đóng vị thế trước ATC.
- **Mục tiêu:** Theo dõi lãi/lỗ theo thời gian thực, biết chính xác tỷ lệ sử dụng tài sản ký quỹ.
- **Điểm đau:** Ký quỹ tính chậm; bị gọi ký quỹ mà không hiểu vì sao; không biết còn mở thêm được bao nhiêu hợp đồng.
- **Nhu cầu hệ thống:** MtM realtime, cảnh báo ngưỡng nhiều cấp, hiển thị công thức tính ký quỹ minh bạch.

### P3 — Nhà đầu tư tổ chức / nước ngoài ("Quỹ ABC")

- **Bối cảnh:** Giao dịch khối lượng lớn, có ngân hàng lưu ký, dùng cơ chế NPF.
- **Mục tiêu:** Đặt lệnh lớn không lộ thông tin, đối soát chính xác, báo cáo theo chuẩn của quỹ.
- **Nhu cầu hệ thống:** Kênh FIX/Open API, kiểm soát room ngoại, hỗ trợ NPF, báo cáo tùy biến.

### P4 — Nhân viên môi giới ("Bạn Tuấn")

- **Bối cảnh:** Quản lý 200–400 tài khoản, đặt lệnh hộ khách theo ủy quyền.
- **Mục tiêu:** Nhìn tổng quan rủi ro cả danh mục khách hàng, xử lý nhanh khi khách gần bị call margin.
- **Nhu cầu hệ thống:** Terminal đa tài khoản, cảnh báo margin theo danh sách, nhật ký đầy đủ mọi thao tác hộ khách.
- **Ràng buộc:** Mọi hành động thay mặt khách hàng phải có ủy quyền hợp lệ và ghi audit log.

### P5 — Cán bộ quản trị rủi ro ("Anh Sơn")

- **Bối cảnh:** Theo dõi rủi ro toàn công ty trong phiên.
- **Mục tiêu:** Phát hiện sớm tài khoản vi phạm, điều chỉnh hạn mức tức thì, chặn giao dịch khi cần.
- **Nhu cầu hệ thống:** Dashboard realtime, công cụ chặn/mở tài khoản và mã chứng khoán, mô phỏng kịch bản sốc giá.

### P6 — Cán bộ nghiệp vụ back office ("Chị Lan")

- **Bối cảnh:** Xử lý bù trừ, thanh toán, CA, đối soát VSDC mỗi ngày.
- **Mục tiêu:** Batch chạy đúng giờ, sai lệch được chỉ rõ đến từng giao dịch, ít thao tác tay.
- **Nhu cầu hệ thống:** Bảng điều khiển batch, báo cáo sai lệch có thể tra ngược (drill-down), công cụ điều chỉnh có phê duyệt hai lớp.

### P7 — Kỹ sư vận hành / SRE ("Anh Khoa")

- **Bối cảnh:** Trực hệ thống giờ giao dịch.
- **Mục tiêu:** Biết trước khi khách hàng phàn nàn; khôi phục nhanh.
- **Nhu cầu hệ thống:** Quan sát toàn trình (metrics, log, trace), cảnh báo có ngưỡng rõ ràng, runbook gắn với từng cảnh báo.

## 3. Ánh xạ persona → năng lực ưu tiên

| Persona | Năng lực quan trọng nhất | Tài liệu yêu cầu |
|---|---|---|
| P1 | Đặt lệnh, sức mua, thông báo | [`../02-yeu-cau/02-user-stories-giao-dich.md`](../02-yeu-cau/02-user-stories-giao-dich.md) |
| P2 | Vị thế, IM/VM, cảnh báo ký quỹ | [`../02-yeu-cau/03-user-stories-phai-sinh.md`](../02-yeu-cau/03-user-stories-phai-sinh.md) |
| P3 | Open API, room ngoại, NPF | [`../04-api/01-quy-uoc-api.md`](../04-api/01-quy-uoc-api.md) |
| P4 | Terminal đa tài khoản, cảnh báo margin | [`06-giao-dich-ky-quy-margin.md`](06-giao-dich-ky-quy-margin.md) |
| P5 | Giám sát rủi ro realtime | [`10-quan-tri-rui-ro.md`](10-quan-tri-rui-ro.md) |
| P6 | Bù trừ, đối soát, CA | [`08-bu-tru-thanh-toan.md`](08-bu-tru-thanh-toan.md) |
| P7 | Giám sát, runbook | [`../06-van-hanh/02-runbook-su-co.md`](../06-van-hanh/02-runbook-su-co.md) |
