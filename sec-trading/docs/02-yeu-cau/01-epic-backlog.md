# 01. Epic Backlog

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Product Owner

## 1. Cấu trúc backlog

```
Theme (chủ đề)  →  Epic  →  Feature  →  User Story  →  Task
```

Mỗi Epic có: mã, mô tả giá trị, tiêu chí hoàn thành, phụ thuộc, ước lượng tương đối (T-shirt size),
giai đoạn dự kiến.

## 2. Danh mục Epic

| Mã | Epic | Theme | Giá trị | Size | Giai đoạn | Phụ thuộc |
|---|---|---|---|---|---|---|
| EP-01 | Mở tài khoản & eKYC | Khách hàng | Mở rộng tệp khách hàng, giảm chi phí mở TK | L | 1 | eKYC vendor, VSDC |
| EP-02 | Quản lý hồ sơ, tiểu khoản, ủy quyền | Khách hàng | Nền tảng cho mọi nghiệp vụ | M | 1 | EP-01 |
| EP-03 | Sổ cái tiền & nộp/rút trực tuyến | Tài sản | Điều kiện cần để giao dịch | L | 1 | Ngân hàng |
| EP-04 | Sổ cái chứng khoán & trạng thái số dư | Tài sản | Chính xác tài sản khách hàng | L | 1 | EP-03 |
| EP-05 | Dữ liệu thị trường & bảng giá realtime | Giao dịch | Trải nghiệm cốt lõi | L | 1 | Hợp đồng dữ liệu |
| EP-06 | Quản lý lệnh cơ sở (OMS) | Giao dịch | Trái tim hệ thống | XL | 1 | EP-03, EP-04 |
| EP-07 | Kiểm soát rủi ro trước giao dịch | Rủi ro | Bắt buộc theo quy định | L | 1 | EP-06 |
| EP-08 | Kết nối gateway HOSE/HNX/UPCoM | Giao dịch | Không có thì không giao dịch được | XL | 1 | Chứng nhận thành viên |
| EP-09 | Danh mục đầu tư & lãi lỗ | Tài sản | Thông tin khách hàng xem nhiều nhất | M | 1 | EP-06 |
| EP-10 | Bù trừ – thanh toán T+2 & đối soát | Sau giao dịch | Tuân thủ, an toàn tài sản | XL | 1 | EP-06, VSDC |
| EP-11 | Phí, thuế & biểu phí | Sau giao dịch | Doanh thu, tuân thủ | M | 1 | EP-10 |
| EP-12 | Sự kiện quyền (Corporate Action) | Tài sản | Chính xác tài sản | L | 1 | EP-04, VSDC |
| EP-13 | Sao kê, xác nhận giao dịch, thông báo | Khách hàng | Minh bạch, giảm khiếu nại | M | 1 | EP-09, EP-10 |
| EP-14 | Quản trị tham số thị trường & lịch phiên | Nền tảng | Linh hoạt theo thay đổi quy chế | M | 1 | — |
| EP-15 | Báo cáo cơ quan quản lý (cơ sở) | Tuân thủ | Điều kiện hoạt động | L | 1 | EP-10 |
| EP-16 | Giao dịch ký quỹ (margin) | Rủi ro/Tín dụng | Doanh thu lớn nhất | XL | 2 | EP-06, EP-09 |
| EP-17 | Call margin & bán giải chấp | Rủi ro | Bảo vệ vốn công ty | L | 2 | EP-16 |
| EP-18 | Ứng trước tiền bán | Tài sản | Doanh thu, trải nghiệm | M | 2 | EP-10 |
| EP-19 | Lệnh điều kiện (dừng lỗ, chốt lãi, GTD) | Giao dịch | Khác biệt cạnh tranh | L | 2 | EP-06 |
| EP-20 | ETF, chứng quyền, trái phiếu | Giao dịch | Mở rộng sản phẩm | L | 2 | EP-06 |
| EP-21 | Giao dịch lô lẻ & thỏa thuận | Giao dịch | Hoàn thiện nghiệp vụ | M | 2 | EP-06 |
| EP-22 | Cơ chế NPF cho NĐT nước ngoài | Giao dịch | Thu hút khối ngoại | L | 2 | EP-07, EP-10 |
| EP-23 | Tài khoản & vị thế phái sinh | Phái sinh | Mở thị trường mới | XL | 3 | EP-02, VSDC |
| EP-24 | Ký quỹ phái sinh IM/VM & MtM realtime | Phái sinh | Kiểm soát rủi ro bắt buộc | XL | 3 | EP-23 |
| EP-25 | Giới hạn vị thế & xử lý vi phạm | Phái sinh | Tuân thủ | L | 3 | EP-24 |
| EP-26 | Đáo hạn & thanh toán phái sinh | Phái sinh | Hoàn tất vòng đời sản phẩm | L | 3 | EP-24 |
| EP-27 | Đối soát phái sinh với VSDC | Phái sinh | Bắt buộc hằng ngày | L | 3 | EP-23 |
| EP-28 | Giám sát rủi ro realtime & kill switch | Rủi ro | An toàn hệ thống | L | 2–3 | EP-07 |
| EP-29 | AML & giám sát giao dịch bất thường | Tuân thủ | Bắt buộc | L | 2 | EP-01 |
| EP-30 | Open API cho khách hàng tổ chức | Nền tảng | Khách hàng tổ chức | M | 3 | EP-06 |
| EP-31 | Nền tảng quan sát & vận hành (SRE) | Nền tảng | Ổn định | L | 1–3 | — |
| EP-32 | HA/DR & diễn tập chuyển đổi | Nền tảng | Liên tục kinh doanh | L | 1–3 | EP-31 |

## 3. Bản đồ phụ thuộc chính

```mermaid
flowchart LR
    EP01[EP-01 eKYC] --> EP02[EP-02 Hồ sơ/tiểu khoản]
    EP02 --> EP03[EP-03 Sổ cái tiền]
    EP02 --> EP04[EP-04 Sổ cái CK]
    EP03 --> EP06[EP-06 OMS]
    EP04 --> EP06
    EP05[EP-05 Market data] --> EP06
    EP06 --> EP07[EP-07 Pre-trade risk]
    EP06 --> EP08[EP-08 Gateway sàn]
    EP06 --> EP09[EP-09 Danh mục]
    EP06 --> EP10[EP-10 Bù trừ T+2]
    EP10 --> EP11[EP-11 Phí thuế]
    EP04 --> EP12[EP-12 Corporate Action]
    EP09 --> EP16[EP-16 Margin]
    EP16 --> EP17[EP-17 Call margin]
    EP02 --> EP23[EP-23 Phái sinh]
    EP23 --> EP24[EP-24 IM/VM]
    EP24 --> EP25[EP-25 Giới hạn vị thế]
    EP24 --> EP26[EP-26 Đáo hạn]
    EP23 --> EP27[EP-27 Đối soát VSDC]
```

## 4. Nguyên tắc ưu tiên

Sử dụng khung **WSJF** (Weighted Shortest Job First):

```
WSJF = (Giá trị kinh doanh + Tính cấp thiết theo thời gian + Giảm rủi ro/Mở cơ hội) / Quy mô công việc
```

Ưu tiên tuyệt đối cho:
1. **Bắt buộc pháp lý** — không có thì không được cấp phép/vận hành (EP-07, EP-10, EP-15, EP-25, EP-27, EP-29).
2. **Chặn đường tới hạn** — nhiều Epic khác phụ thuộc (EP-03, EP-04, EP-06, EP-08).
3. **Doanh thu trực tiếp** — EP-16, EP-18, EP-23.
4. Còn lại xếp theo WSJF.

## 5. Định nghĩa Ready (DoR)

Một User Story được đưa vào sprint khi:
- [ ] Có mô tả theo mẫu `Là <vai trò>, tôi muốn <mục tiêu>, để <giá trị>`.
- [ ] Có tiêu chí chấp nhận viết theo Given–When–Then, đủ cả luồng ngoại lệ.
- [ ] Đã xác định quy tắc nghiệp vụ liên quan (mã `BR-*`).
- [ ] Đã xác định ảnh hưởng tới API/dữ liệu (nếu có).
- [ ] Đã xác định yêu cầu phi chức năng áp dụng (mã `NFR-*`).
- [ ] Đội phát triển đã ước lượng và không còn câu hỏi chặn.

## 6. Định nghĩa Done (DoD)

- [ ] Mã nguồn đã review, merge; độ phủ kiểm thử đơn vị đạt ngưỡng quy định.
- [ ] Kiểm thử tích hợp và kiểm thử hồi quy tự động chạy xanh.
- [ ] Tiêu chí chấp nhận đã được QA xác nhận trên môi trường SIT.
- [ ] Tài liệu API/dữ liệu/vận hành đã cập nhật trong repo này.
- [ ] Đã bổ sung metric và cảnh báo cần thiết.
- [ ] Không phát sinh lỗ hổng bảo mật mức High trở lên.
- [ ] PO nghiệm thu trên môi trường UAT.
