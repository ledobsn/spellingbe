# 11. Báo cáo & Tuân thủ

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Compliance · Đồng duyệt: Bộ phận Tuân thủ – Pháp chế

## 1. Nghĩa vụ báo cáo

| Nhóm | Người nhận | Tần suất | Nội dung chính |
|---|---|---|---|
| Báo cáo giao dịch | HOSE / HNX | Ngày | Kết quả giao dịch, lệnh sửa/hủy, giao dịch thỏa thuận |
| Báo cáo lưu ký | VSDC | Ngày | Số dư chứng khoán, biến động lưu ký |
| Báo cáo bù trừ – thanh toán | VSDC | Ngày | Nghĩa vụ, ký quỹ, vị thế phái sinh |
| Báo cáo an toàn tài chính | UBCKNN | Tháng / Quý | Tỷ lệ vốn khả dụng, rủi ro |
| Báo cáo margin | UBCKNN | Tháng | Dư nợ, danh mục cho vay, khách hàng vượt ngưỡng |
| Báo cáo giao dịch của người nội bộ | UBCKNN / Sở | Theo sự kiện | Giao dịch cổ đông lớn, người nội bộ, người liên quan |
| Báo cáo sở hữu nước ngoài | VSDC / Sở | Ngày | Tỷ lệ sở hữu, room còn lại |
| Báo cáo giao dịch đáng ngờ (STR) | Cục Phòng chống rửa tiền (NHNN) | Theo sự kiện | Giao dịch nghi ngờ rửa tiền |
| Báo cáo giao dịch giá trị lớn | Cục PCRT | Theo ngưỡng | Giao dịch tiền mặt/chuyển khoản vượt ngưỡng |
| Báo cáo sự cố hệ thống | UBCKNN / Sở | Theo sự kiện | Sự cố ảnh hưởng giao dịch |
| Báo cáo cho khách hàng | Nhà đầu tư | Ngày / Tháng | Sao kê, xác nhận giao dịch, thông báo ký quỹ |

> Danh mục cụ thể (biểu mẫu, hạn nộp, định dạng file) do Bộ phận Tuân thủ duy trì trong phụ lục riêng
> và được `reporting-service` cấu hình hóa, không hardcode.

## 2. Kiến trúc báo cáo

```mermaid
flowchart LR
    OPS[(Cơ sở dữ liệu vận hành)] -->|CDC| DL[(Data Lake / Kho dữ liệu)]
    DL --> DM[Data Mart nghiệp vụ]
    DM --> RG[report-generator]
    RG --> VAL[Bộ kiểm tra tính đúng đắn]
    VAL --> OUT1[File gửi cơ quan quản lý]
    VAL --> OUT2[Báo cáo nội bộ / Dashboard]
    VAL --> OUT3[Sao kê khách hàng]
    VAL -.lệch.-> ALERT[Cảnh báo & xử lý]
```

**Nguyên tắc:** báo cáo gửi cơ quan quản lý **không** truy vấn trực tiếp cơ sở dữ liệu vận hành, để tránh
ảnh hưởng hiệu năng giờ giao dịch và để đảm bảo tính nhất quán theo thời điểm chốt số liệu.

## 3. Kiểm tra tính đúng đắn trước khi gửi

| Loại kiểm tra | Ví dụ |
|---|---|
| Toàn vẹn | Tổng số giao dịch trong báo cáo = tổng trong sổ lệnh |
| Cân đối | Tổng ghi nợ = tổng ghi có; tổng nghĩa vụ = số VSDC xác nhận |
| Định dạng | Đúng cấu trúc file, độ dài trường, mã hóa ký tự |
| Nghiệp vụ | Không có giá trị âm ở trường không cho phép; ngày hợp lệ |
| So sánh kỳ trước | Biến động bất thường > x% ⇒ cảnh báo, yêu cầu xác nhận |

Báo cáo không vượt kiểm tra **không được gửi tự động**; chuyển cho cán bộ tuân thủ xử lý.

## 4. Phòng chống rửa tiền (AML)

```mermaid
flowchart TB
    A[Mở tài khoản] --> B[Sàng lọc danh sách<br/>cấm vận, PEP, khủng bố]
    B --> C[Phân loại mức rủi ro khách hàng]
    C --> D[Giám sát giao dịch liên tục]
    D --> E{Phát hiện dấu hiệu?}
    E -->|Không| D
    E -->|Có| F[Cảnh báo cho cán bộ AML]
    F --> G{Thẩm định}
    G -->|Không đáng ngờ| H[Đóng cảnh báo, lưu hồ sơ]
    G -->|Đáng ngờ| I[Lập báo cáo STR gửi cơ quan]
    I --> J[Áp dụng biện pháp: hạn chế/đóng băng theo quy định]
```

**Yêu cầu hệ thống:**
- Sàng lọc lại toàn bộ khách hàng mỗi khi danh sách cảnh báo được cập nhật (tối thiểu hằng ngày).
- Phân loại rủi ro khách hàng: thấp / trung bình / cao, dựa trên nghề nghiệp, quốc tịch, nguồn tiền, hành vi giao dịch.
- Lưu trữ hồ sơ khách hàng và giao dịch tối thiểu theo thời hạn quy định.
- Cán bộ AML có công cụ tra cứu 360° về khách hàng: hồ sơ, giao dịch, nộp/rút tiền, thiết bị, địa chỉ IP.
- **Không thông báo cho khách hàng** khi họ bị lập báo cáo giao dịch đáng ngờ (nguyên tắc "tipping-off").

## 5. Nhật ký kiểm toán (Audit trail)

| Yêu cầu | Chi tiết |
|---|---|
| Phạm vi | Mọi hành động thay đổi dữ liệu hoặc truy cập dữ liệu nhạy cảm |
| Nội dung tối thiểu | `who` (user/service), `what` (hành động, dữ liệu trước–sau), `when` (mốc thời gian chính xác), `where` (IP, thiết bị, kênh), `why` (lý do khi bắt buộc) |
| Tính bất biến | Append-only, không cho phép sửa/xóa; lưu trữ tách biệt quyền truy cập |
| Thời gian lưu | Theo quy định lưu trữ hồ sơ chứng khoán (tối thiểu 10 năm với hồ sơ giao dịch) |
| Khả năng truy vấn | Tra cứu theo tài khoản, theo lệnh, theo khoảng thời gian trong ≤ 5 giây với dữ liệu 1 năm gần nhất |
| Bảo vệ | Ghi đồng thời sang kho lưu trữ chỉ-ghi (WORM) hoặc có chữ ký chuỗi (hash chain) |

## 6. Bảo vệ dữ liệu cá nhân

| Yêu cầu | Thực hiện |
|---|---|
| Thu thập tối thiểu | Chỉ thu thập dữ liệu cần cho nghiệp vụ và nghĩa vụ pháp lý |
| Thông báo & đồng ý | Khách hàng đồng ý rõ ràng khi mở tài khoản; lưu bằng chứng đồng ý |
| Mã hóa | Dữ liệu nhạy cảm mã hóa khi lưu trữ và khi truyền |
| Che dữ liệu | Che số CCCD, số tài khoản trong log, màn hình và báo cáo không cần thiết |
| Quyền của chủ thể | Hỗ trợ tra cứu, đính chính, và xóa dữ liệu khi không còn nghĩa vụ lưu trữ |
| Lưu trữ trong nước | Dữ liệu khách hàng lưu trong lãnh thổ Việt Nam |
| Nhật ký truy cập | Ghi log mọi truy cập dữ liệu cá nhân của nhân viên |

## 7. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-CMP-01 | Báo cáo gửi cơ quan quản lý phải được sinh từ kho dữ liệu đã chốt số, có thể tái tạo lại y hệt |
| BR-CMP-02 | Hạn nộp báo cáo được cấu hình và có cảnh báo trước hạn (T-2, T-1, ngày hạn) |
| BR-CMP-03 | Mỗi lần gửi báo cáo lưu lại: file gốc, thời điểm gửi, người gửi, phản hồi của cơ quan nhận |
| BR-CMP-04 | Khách hàng trùng khớp danh sách cấm vận bị chặn giao dịch ngay, không chờ phê duyệt |
| BR-CMP-05 | Không nhân viên nào có quyền xóa bản ghi audit log, kể cả quản trị hệ thống |
| BR-CMP-06 | Thay đổi tham số ảnh hưởng nghĩa vụ báo cáo phải được bộ phận Tuân thủ duyệt trước khi áp dụng |
| BR-CMP-07 | Dữ liệu cá nhân xuất ra ngoài hệ thống phải được ẩn danh hoặc có phê duyệt cụ thể |

## 8. Ma trận trách nhiệm tuân thủ

| Nghĩa vụ | Chủ trì | Phối hợp | Hệ thống hỗ trợ |
|---|---|---|---|
| Báo cáo định kỳ cơ quan quản lý | Tuân thủ | Tài chính, DVCK | `reporting-service` |
| Sàng lọc & báo cáo AML | AML | Tuân thủ, CSKH | `aml-service` |
| Giám sát giao dịch bất thường | Tuân thủ | QTRR | `risk-monitor-service` |
| Lưu trữ hồ sơ | DVCK | CNTT | `audit-service`, lưu trữ dài hạn |
| Bảo vệ dữ liệu cá nhân | An ninh thông tin | Tuân thủ, CNTT | Toàn hệ thống |
| Ứng phó yêu cầu thanh tra | Tuân thủ | Tất cả | Công cụ tra cứu & xuất dữ liệu |
