# 10. Quản trị rủi ro

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Risk · Đồng duyệt: Khối Quản trị rủi ro

## 1. Phân loại rủi ro

```mermaid
mindmap
  root((Rủi ro))
    Rủi ro thị trường
      Biến động giá
      Rủi ro cơ sở (basis) phái sinh
      Rủi ro thanh khoản mã CK
    Rủi ro tín dụng
      Dư nợ margin
      Ứng trước tiền bán
      Thiếu hụt thanh toán khách hàng
    Rủi ro thanh toán
      Thiếu tiền T+2
      Thiếu chứng khoán T+2
      Thiếu ký quỹ phái sinh
    Rủi ro vận hành
      Lỗi hệ thống
      Sai sót thao tác
      Gian lận nội bộ
    Rủi ro tuân thủ
      Vi phạm quy chế
      Báo cáo sai/chậm
      Rửa tiền
    Rủi ro công nghệ
      Mất kết nối sàn
      Sự cố hạ tầng
      Tấn công mạng
```

## 2. Ba tuyến phòng vệ

| Tuyến | Đơn vị | Trách nhiệm trong hệ thống |
|---|---|---|
| Tuyến 1 | Kinh doanh, Môi giới, Vận hành | Tuân thủ hạn mức, xử lý cảnh báo hằng ngày |
| Tuyến 2 | Quản trị rủi ro, Tuân thủ | Thiết lập hạn mức, giám sát realtime, phê duyệt ngoại lệ |
| Tuyến 3 | Kiểm toán nội bộ | Rà soát độc lập, kiểm tra audit log, đánh giá hiệu quả kiểm soát |

## 3. Kiểm soát rủi ro theo thời điểm

| Thời điểm | Kiểm soát | Thành phần |
|---|---|---|
| **Trước giao dịch** | Sức mua, sức bán, biên độ, bước giá, lô, room ngoại, hạn mức, giới hạn vị thế, margin ratio | `pretrade-risk-service` |
| **Trong giao dịch** | MtM realtime, tỷ lệ ký quỹ, cảnh báo ngưỡng, giám sát hành vi bất thường | `risk-monitor-service` |
| **Sau giao dịch** | Đối soát, tính lại rủi ro cuối ngày, stress test, báo cáo | `risk-eod-service` |

## 4. Hệ thống hạn mức

| Cấp | Loại hạn mức | Ví dụ |
|---|---|---|
| Khách hàng | Giá trị lệnh tối đa / lệnh | 5 tỷ đồng |
| Khách hàng | Giá trị giao dịch tối đa / ngày | 20 tỷ đồng |
| Khách hàng | Khối lượng tối đa theo mã | 5% khối lượng lưu hành |
| Khách hàng | Dư nợ margin tối đa | Theo xếp hạng tín dụng |
| Khách hàng | Vị thế phái sinh tối đa | Theo quy định + chính sách nội bộ (chặt hơn) |
| Môi giới | Giá trị lệnh đặt hộ / ngày | Theo phân cấp |
| Mã chứng khoán | Tổng dư nợ margin theo mã | % tổng dư nợ |
| Toàn công ty | Tổng dư nợ margin | Theo quy định trên vốn chủ sở hữu |
| Toàn công ty | Giá trị lệnh/giây (throttle) | Bảo vệ kết nối sàn |

**Nguyên tắc vượt hạn mức:** hệ thống chặn mặc định. Ngoại lệ phải được phê duyệt trước, có thời hạn,
có lý do, ghi audit log, và tự động hết hiệu lực.

## 5. Giám sát rủi ro thời gian thực

Dashboard tối thiểu cho cán bộ QTRR:

| Khu vực | Nội dung |
|---|---|
| Tổng quan | Tổng dư nợ margin, tỷ lệ sử dụng hạn mức, số tài khoản gần call margin |
| Cảnh báo | Danh sách tài khoản theo mức độ: cảnh báo sớm / call margin / xử lý |
| Phái sinh | Tổng vị thế ròng theo mã, tổng ký quỹ, tài khoản có tỷ lệ sử dụng > 80% |
| Tập trung | Top mã chiếm tỷ trọng tài sản đảm bảo lớn nhất |
| Hệ thống | Trạng thái kết nối sàn, tốc độ xử lý lệnh, hàng đợi tồn đọng |

**Công cụ can thiệp:** chặn giao dịch theo tài khoản / theo mã / theo nhóm; giảm hạn mức tức thì;
dừng nhận lệnh mới toàn hệ thống (kill switch) — thao tác cần xác thực hai lớp và ghi log không thể xóa.

## 6. Kiểm thử sức chịu đựng (Stress test)

| Kịch bản | Mô tả | Tần suất |
|---|---|---|
| Sốc giá cơ sở | Toàn thị trường giảm sàn 1 phiên / 3 phiên liên tiếp | Hằng ngày (tự động) |
| Sốc giá tập trung | Nhóm mã chiếm tỷ trọng lớn giảm 30% | Hằng tuần |
| Sốc phái sinh | VN30 biến động ±7% liên tiếp | Hằng ngày |
| Thanh khoản cạn | Không bán được mã đảm bảo trong 3 phiên | Hằng tháng |
| Khách hàng lớn vỡ nợ | Khách có dư nợ lớn nhất mất khả năng thanh toán | Hằng tháng |
| Mất kết nối sàn | Gateway mất kết nối 30 phút giờ cao điểm | Diễn tập quý |

Kết quả stress test phải được báo cáo Hội đồng rủi ro và làm căn cứ điều chỉnh tỷ lệ cho vay,
danh mục margin, hạn mức.

## 7. Cảnh báo (Alerting)

| Mã cảnh báo | Điều kiện | Mức độ | Người nhận |
|---|---|---|---|
| `ALT-MGN-WARN` | RTT xuống dưới `IM` | Trung bình | Khách hàng, môi giới |
| `ALT-MGN-CALL` | RTT xuống dưới `MM` | Cao | Khách hàng, môi giới, QTRR |
| `ALT-MGN-FORCE` | RTT xuống dưới `FL` | Nghiêm trọng | QTRR, lãnh đạo |
| `ALT-DER-80` | Tỷ lệ sử dụng ký quỹ ≥ 80% | Cao | Khách hàng, QTRR |
| `ALT-DER-100` | Tỷ lệ sử dụng ký quỹ ≥ 100% | Nghiêm trọng | QTRR, lãnh đạo |
| `ALT-POS-LIMIT` | Vị thế đạt 90% giới hạn | Cao | Khách hàng, QTRR |
| `ALT-CONC` | Một mã chiếm > x% tài sản đảm bảo toàn công ty | Cao | QTRR |
| `ALT-WASH` | Nghi vấn tự giao dịch / thao túng | Cao | Tuân thủ |
| `ALT-GW-DOWN` | Mất kết nối gateway sàn | Nghiêm trọng | SRE, lãnh đạo CNTT |
| `ALT-REC-DIFF` | Sai lệch đối soát ≠ 0 | Nghiêm trọng | Back office, QTRR |

Mỗi cảnh báo phải gắn với một mục trong [`../06-van-hanh/02-runbook-su-co.md`](../06-van-hanh/02-runbook-su-co.md).

## 8. Giám sát giao dịch bất thường

| Mẫu hành vi | Dấu hiệu | Xử lý |
|---|---|---|
| Tự giao dịch (wash trade) | Cùng khách/nhóm liên quan mua – bán cùng mã, gần nhau về thời gian và giá | Cảnh báo, chặn, báo cáo |
| Tạo cung cầu giả | Đặt – hủy lệnh khối lượng lớn liên tục không có ý định khớp | Đếm tỷ lệ hủy/đặt, cảnh báo |
| Thao túng giá đóng cửa | Lệnh lớn dồn vào phiên ATC làm lệch giá | Giám sát tỷ trọng lệnh ATC |
| Giao dịch nội gián | Giao dịch bất thường trước công bố thông tin | Đối chiếu lịch công bố thông tin |
| Rửa tiền | Nộp – rút nhanh, giao dịch không có mục đích kinh tế rõ ràng | Chuyển bộ phận AML |

## 9. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-RSK-01 | Không có đường nào cho phép lệnh bỏ qua pre-trade risk check, kể cả lệnh nội bộ |
| BR-RSK-02 | Mọi thay đổi hạn mức phải có người đề xuất, người duyệt, thời hạn hiệu lực và audit log |
| BR-RSK-03 | Kill switch phải dừng nhận lệnh mới trong ≤ 3 giây và không ảnh hưởng lệnh đã gửi ra sàn |
| BR-RSK-04 | Tính toán rủi ro phải tái tạo được: lưu snapshot dữ liệu đầu vào cùng kết quả |
| BR-RSK-05 | Ngưỡng nội bộ luôn chặt hơn hoặc bằng ngưỡng của cơ quan quản lý |
| BR-RSK-06 | Hệ thống phải hoạt động ở chế độ suy giảm an toàn: mất dữ liệu giá ⇒ dùng giá gần nhất và chặn mở vị thế mới, không được bỏ qua kiểm tra |
| BR-RSK-07 | Cán bộ QTRR không được đồng thời có quyền đặt lệnh giao dịch (tách biệt chức năng) |
