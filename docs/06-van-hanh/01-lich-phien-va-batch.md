# 01. Lịch phiên & quy trình batch (SOD / EOD)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** SRE Lead / Trưởng bộ phận Vận hành nghiệp vụ

## 1. Dòng thời gian một ngày giao dịch

```mermaid
gantt
    title Dòng thời gian vận hành một ngày giao dịch (giờ Việt Nam)
    dateFormat HH:mm
    axisFormat %H:%M
    section Đầu ngày
    Nạp dữ liệu tham chiếu SOD      :06:00, 90m
    Kiểm tra sẵn sàng hệ thống      :07:30, 30m
    Kết nối gateway sàn             :08:00, 30m
    section Giao dịch
    Phiên phái sinh mở cửa          :08:45, 15m
    Phiên cơ sở mở cửa (ATO)        :09:00, 15m
    Khớp lệnh liên tục sáng         :09:15, 135m
    Nghỉ trưa                       :11:30, 90m
    Khớp lệnh liên tục chiều        :13:00, 90m
    ATC                             :14:30, 15m
    Phiên sau ATC / thỏa thuận      :14:45, 15m
    section Cuối ngày
    Nhận kết quả giao dịch          :15:15, 45m
    Đối chiếu giao dịch             :16:00, 30m
    Tính phí, thuế, lãi             :16:30, 20m
    MtM & quyết toán phái sinh      :16:00, 45m
    Đối soát VSDC phái sinh         :16:45, 30m
    Bù trừ & nghĩa vụ thanh toán    :17:00, 30m
    Sinh sao kê & báo cáo           :17:30, 30m
    Sao lưu & lưu trữ               :18:00, 60m
```

## 2. Quy trình đầu ngày (SOD)

| # | Job | Thời điểm | Phụ thuộc | Bắt buộc thành công |
|---|---|---|---|---|
| SOD-01 | Kiểm tra sức khỏe hạ tầng & dung lượng | 06:00 | — | ✔ |
| SOD-02 | Nạp lịch giao dịch, xác định `business_date` | 06:05 | SOD-01 | ✔ |
| SOD-03 | Nạp danh mục chứng khoán, giá tham chiếu, trần/sàn | 06:10 | SOD-02 | ✔ |
| SOD-04 | Nạp room nước ngoài | 06:20 | SOD-03 | ✔ |
| SOD-05 | Nạp danh mục hợp đồng phái sinh & tỷ lệ ký quỹ | 06:25 | SOD-02 | ✔ |
| SOD-06 | Nạp danh mục cho vay ký quỹ, tài sản được nhận ký quỹ | 06:30 | SOD-03 | ✔ |
| SOD-07 | Kiểm tra tính hợp lệ toàn bộ dữ liệu tham chiếu | 06:40 | SOD-03..06 | ✔ |
| SOD-08 | Chuyển chứng khoán/tiền đến hạn thanh toán T+2 sang khả dụng | 06:50 | SOD-02 | ✔ |
| SOD-09 | Tính lại tỷ lệ ký quỹ toàn bộ tài khoản margin | 07:00 | SOD-03, SOD-06, SOD-08 | ✔ |
| SOD-10 | Tính lại ký quỹ phái sinh theo DSP hôm trước | 07:05 | SOD-05, SOD-08 | ✔ |
| SOD-11 | Sinh danh sách gọi ký quỹ cần xử lý trong ngày | 07:15 | SOD-09, SOD-10 | ✔ |
| SOD-12 | Mở khóa phong tỏa hết hạn (hạn chế chuyển nhượng, CA) | 07:20 | SOD-02 | ✔ |
| SOD-13 | Khởi động & kiểm tra kết nối gateway sàn | 08:00 | SOD-07 | ✔ |
| SOD-14 | Kiểm tra sẵn sàng toàn hệ thống (smoke test) | 08:15 | SOD-13 | ✔ |
| SOD-15 | Mở nhận lệnh cho khách hàng | 08:30 | SOD-14 | ✔ |

**Cổng chặn:** SOD-07 và SOD-14 là cổng bắt buộc. Không đạt ⇒ **không mở nhận lệnh**, kích hoạt quy trình
sự cố và thông báo khách hàng.

## 3. Quy trình cuối ngày (EOD)

| # | Job | Thời điểm | Phụ thuộc | Mức tới hạn |
|---|---|---|---|---|
| EOD-01 | Đóng nhận lệnh, hủy lệnh `DAY` chưa khớp | 15:00 | — | Cao |
| EOD-02 | Nhận file kết quả giao dịch từ Sở | 15:15 | EOD-01 | **Rất cao** |
| EOD-03 | Đối chiếu kết quả Sở với sổ lệnh nội bộ | 16:00 | EOD-02 | **Rất cao** |
| EOD-04 | Tính phí giao dịch, thuế, lãi margin | 16:30 | EOD-03 | Cao |
| EOD-05 | Nhận DSP phái sinh, tính MtM & VM | 16:00 | EOD-02 | **Rất cao** |
| EOD-06 | Đối soát vị thế & ký quỹ phái sinh với VSDC | 16:45 | EOD-05 | **Rất cao** |
| EOD-07 | Xử lý hợp đồng đáo hạn (nếu có) | 16:50 | EOD-05 | **Rất cao** |
| EOD-08 | Tạo nghĩa vụ thanh toán T+2 | 17:00 | EOD-03 | **Rất cao** |
| EOD-09 | Đối soát tiền với ngân hàng | 17:10 | EOD-04 | Cao |
| EOD-10 | Đối soát số dư chứng khoán với VSDC | 17:15 | EOD-03 | **Rất cao** |
| EOD-11 | Tính lại rủi ro & sinh cảnh báo cho ngày hôm sau | 17:20 | EOD-04, EOD-05 | Cao |
| EOD-12 | Sinh sao kê, xác nhận giao dịch cho khách hàng | 17:30 | EOD-08 | Trung bình |
| EOD-13 | Sinh báo cáo cơ quan quản lý | 17:40 | EOD-08, EOD-10 | Cao |
| EOD-14 | Đẩy dữ liệu sang kho phân tích | 17:50 | EOD-12 | Thấp |
| EOD-15 | Sao lưu cơ sở dữ liệu | 18:00 | EOD-14 | Cao |
| EOD-16 | Lưu trữ file gốc từ Sở/VSDC vào object storage | 18:30 | EOD-15 | Trung bình |
| EOD-17 | Báo cáo tổng kết EOD cho vận hành | 19:00 | Tất cả | Trung bình |

**Mục tiêu:** hoàn tất từ EOD-01 đến EOD-13 trong ≤ **60 phút** kể từ khi nhận đủ file đầu vào (NFR-PERF-010).

## 4. Sơ đồ phụ thuộc EOD

```mermaid
flowchart TB
    E01[EOD-01 Đóng nhận lệnh] --> E02[EOD-02 Nhận kết quả GD]
    E02 --> E03[EOD-03 Đối chiếu GD]
    E02 --> E05[EOD-05 DSP & MtM phái sinh]
    E03 --> E04[EOD-04 Phí, thuế, lãi]
    E03 --> E08[EOD-08 Nghĩa vụ T+2]
    E03 --> E10[EOD-10 Đối soát CK với VSDC]
    E05 --> E06[EOD-06 Đối soát VSDC phái sinh]
    E05 --> E07[EOD-07 Đáo hạn]
    E04 --> E09[EOD-09 Đối soát tiền NH]
    E04 --> E11[EOD-11 Tính lại rủi ro]
    E05 --> E11
    E08 --> E12[EOD-12 Sao kê]
    E08 --> E13[EOD-13 Báo cáo cơ quan QL]
    E10 --> E13
    E12 --> E14[EOD-14 Kho phân tích]
    E14 --> E15[EOD-15 Sao lưu]
    E15 --> E16[EOD-16 Lưu trữ file]
    E16 --> E17[EOD-17 Tổng kết]
```

## 5. Nguyên tắc thiết kế batch

| Nguyên tắc | Chi tiết |
|---|---|
| **Idempotent** | Chạy lại cùng đầu vào không tạo dữ liệu trùng; khóa theo `business_date` + `job_id` + hash file |
| **Có thể khởi động lại** | Job thất bại giữa chừng phải chạy lại được từ đầu hoặc từ điểm kiểm tra |
| **Không tự ý bỏ qua** | Job bắt buộc thất bại ⇒ dừng chuỗi, cảnh báo, **không** chạy tiếp job phụ thuộc |
| **Có giới hạn thời gian** | Mỗi job có timeout; vượt ⇒ cảnh báo, không treo vô hạn |
| **Ghi tiến độ** | Job dài ghi tiến độ để vận hành theo dõi |
| **Tách đọc/ghi** | Job đọc dữ liệu lớn dùng bản sao đọc, không ảnh hưởng OLTP |
| **Chạy lại có kiểm soát** | Chạy lại thủ công cần lý do và phê duyệt, ghi audit log |

## 6. Bảng điều khiển batch cho vận hành

Màn hình bắt buộc có:

| Thông tin | Mục đích |
|---|---|
| Trạng thái từng job: chờ / đang chạy / thành công / thất bại / bỏ qua | Nhìn tổng thể |
| Thời gian bắt đầu, kết thúc, thời lượng, so sánh với trung bình 30 ngày | Phát hiện chậm bất thường |
| Số bản ghi xử lý / lỗi | Kiểm tra khối lượng |
| Nút chạy lại (có phê duyệt) | Xử lý sự cố |
| Liên kết tới log và runbook của job | Xử lý nhanh |
| Đồng hồ đếm ngược tới hạn chót nghiệp vụ | Ưu tiên xử lý |

## 7. Lịch giao dịch & ngày nghỉ

| Nội dung | Quy tắc |
|---|---|
| Nguồn | Thông báo chính thức của Sở GDCK, cập nhật vào `trading_calendar` |
| Thời điểm nạp | Đầu năm cho cả năm; cập nhật ngay khi có điều chỉnh |
| Ảnh hưởng | Tính ngày thanh toán T+2, ngày đáo hạn, ngày tính lãi margin, hạn gọi ký quỹ |
| Lãi margin | Tính cả ngày nghỉ, lễ (theo hợp đồng) |
| Kiểm tra | SOD-02 kiểm tra ngày hiện tại có trong lịch; không có ⇒ chặn và cảnh báo |

## 8. Xử lý khi batch trễ hoặc thất bại

```mermaid
flowchart TB
    A[Job thất bại / quá hạn] --> B{Job bắt buộc?}
    B -->|Không| C[Ghi nhận, tiếp tục chuỗi, xử lý sau]
    B -->|Có| D[Dừng chuỗi phụ thuộc]
    D --> E[Cảnh báo trực vận hành + trưởng bộ phận]
    E --> F{Nguyên nhân}
    F -->|Dữ liệu đầu vào chưa đến| G[Liên hệ Sở/VSDC/Ngân hàng]
    F -->|Lỗi kỹ thuật| H[Theo runbook, khắc phục, chạy lại]
    F -->|Lỗi dữ liệu| I[Điều tra, lập phương án, phê duyệt hai lớp]
    G --> J{Kịp hạn nghiệp vụ?}
    H --> J
    I --> J
    J -->|Có| K[Hoàn tất, ghi nhận sự cố]
    J -->|Không| L[Báo cáo lãnh đạo, thông báo cơ quan quản lý nếu cần]
```

**Hạn chót nghiệp vụ không thể trễ:**
- Gửi nghĩa vụ thanh toán cho VSDC theo lịch của VSDC.
- Nộp ký quỹ phái sinh trước giờ quy định.
- Gửi báo cáo định kỳ cho cơ quan quản lý.

Trễ các mốc này là **sự cố mức nghiêm trọng**, phải báo cáo theo quy định.
