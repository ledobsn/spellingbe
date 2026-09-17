# 05. Tích hợp hệ thống

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / Integration Lead

## 1. Bản đồ tích hợp

```mermaid
flowchart LR
    subgraph TRS[Hệ thống TRS]
        ACL1[ACL: Exchange Adapter]
        ACL2[ACL: VSDC Adapter]
        ACL3[ACL: Bank Adapter]
        ACL4[ACL: MarketData Adapter]
        ACL5[ACL: eKYC Adapter]
        CORE[Miền nghiệp vụ nội bộ]
        ACL1 --- CORE
        ACL2 --- CORE
        ACL3 --- CORE
        ACL4 --- CORE
        ACL5 --- CORE
    end
    HOSE[HOSE Gateway] <--> ACL1
    HNX[HNX Gateway] <--> ACL1
    HNXD[HNX Phái sinh] <--> ACL1
    VSDC[VSDC] <--> ACL2
    BANK[Ngân hàng] <--> ACL3
    MDV[Market Data Vendor] --> ACL4
    EKYC[eKYC / VNeID] <--> ACL5
```

**Nguyên tắc Anti-Corruption Layer:** mô hình dữ liệu và giao thức của hệ thống ngoài **không được lan**
vào miền nghiệp vụ. Mỗi adapter dịch hai chiều giữa hợp đồng nội bộ ổn định và giao thức bên ngoài.

## 2. Tích hợp với Sở Giao dịch Chứng khoán

### 2.1 Đặc điểm

| Thuộc tính | Mô tả |
|---|---|
| Giao thức | Theo chuẩn của Sở (FIX hoặc giao thức riêng của hệ thống giao dịch) |
| Kết nối | Phiên (session) có xác thực, heartbeat, chuỗi số thứ tự tin nhắn |
| Chiều vào | Xác nhận lệnh, từ chối, khớp lệnh, thông báo hệ thống, thay đổi trạng thái phiên |
| Chiều ra | Đặt lệnh, sửa lệnh, hủy lệnh, yêu cầu trạng thái |
| Hạn mức | Giới hạn số tin nhắn/giây do Sở quy định |

### 2.2 Yêu cầu bắt buộc với adapter

| # | Yêu cầu |
|---|---|
| 1 | Quản lý số thứ tự tin nhắn bền vững; khôi phục đúng sau khi khởi động lại |
| 2 | Không mất tin nhắn: ghi bền vững trước khi gửi, ghi bền vững ngay khi nhận |
| 3 | Xử lý lại (resend/gap fill) theo đúng chuẩn giao thức |
| 4 | Điều tiết tốc độ (throttling) dưới hạn mức Sở, có hàng đợi ưu tiên cho lệnh hủy |
| 5 | Heartbeat và phát hiện mất kết nối trong ≤ 3 giây |
| 6 | Tự động kết nối lại có backoff; báo động ngay khi mất kết nối |
| 7 | Ghi log toàn bộ tin nhắn vào/ra (tuân thủ và điều tra sự cố) |
| 8 | Đối chiếu trạng thái lệnh với Sở khi kết nối lại (order status request) |
| 9 | Hỗ trợ chuyển đổi dự phòng sang đường truyền/kết nối backup |
| 10 | Chế độ mô phỏng (mock) đầy đủ cho môi trường phát triển và kiểm thử |

### 2.3 Xử lý mất kết nối

```mermaid
stateDiagram-v2
    [*] --> CONNECTED
    CONNECTED --> DEGRADED: Mất heartbeat 1 lần
    DEGRADED --> CONNECTED: Heartbeat khôi phục
    DEGRADED --> DISCONNECTED: Mất heartbeat quá ngưỡng
    DISCONNECTED --> RECONNECTING: Tự động kết nối lại
    RECONNECTING --> RECOVERING: Kết nối thành công
    RECOVERING --> CONNECTED: Đồng bộ xong trạng thái lệnh
    RECONNECTING --> DISCONNECTED: Thất bại, thử lại
```

| Trạng thái | Hành vi hệ thống |
|---|---|
| `CONNECTED` | Nhận lệnh bình thường |
| `DEGRADED` | Vẫn nhận lệnh, cảnh báo vận hành |
| `DISCONNECTED` | **Từ chối lệnh mới** với mã lỗi rõ ràng; vẫn cho phép xem danh mục và trạng thái lệnh cũ |
| `RECOVERING` | Chưa nhận lệnh mới; đối chiếu trạng thái lệnh với Sở trước |

## 3. Tích hợp với VSDC

| Nghiệp vụ | Chiều | Phương thức | Tần suất | Ghi chú |
|---|---|---|---|---|
| Đăng ký số lưu ký, mở tài khoản | 2 chiều | File / API | Trong ngày | Có SLA phản hồi |
| Kết quả bù trừ giao dịch | Vào | File (SFTP) | Ngày (T+1) | Định dạng chuẩn VSDC |
| Số dư lưu ký | Vào | File | Ngày | Dùng đối soát |
| Nghĩa vụ thanh toán | 2 chiều | File | Ngày | |
| Sự kiện quyền | Vào | File / API | Theo sự kiện | |
| Vị thế phái sinh | Vào | File | Nhiều lần/ngày | Đối soát bắt buộc |
| Ký quỹ phái sinh | 2 chiều | File / API | Nhiều lần/ngày | Nộp/rút ký quỹ |
| Báo cáo thành viên | Ra | File | Ngày/Tháng | |

**Yêu cầu với adapter VSDC:**
- Kiểm tra checksum/tính toàn vẹn file trước khi xử lý.
- Xử lý idempotent: nhận lại cùng file không tạo dữ liệu trùng (khóa theo tên file + hash nội dung).
- Lưu file gốc vào object storage phục vụ đối chiếu và thanh tra.
- Cảnh báo khi file đến trễ so với lịch dự kiến.
- Quy trình xử lý khi file sai định dạng: không tự đoán, đưa vào hàng đợi xử lý thủ công.

## 4. Tích hợp ngân hàng

| Nghiệp vụ | Phương thức | Yêu cầu |
|---|---|---|
| Nộp tiền trực tuyến | API realtime | Xác nhận trong ≤ 10 giây; đối chiếu bằng mã tham chiếu |
| Rút tiền | API + hàng đợi | Idempotent theo `withdrawal_id`; kiểm tra tên thụ hưởng |
| Sao kê tài khoản chuyên dụng | File cuối ngày | Đối soát bắt buộc |
| Thanh toán bù trừ | Theo quy trình ngân hàng thanh toán | Có xác nhận hai chiều |

**Xử lý tình huống không chắc chắn:** khi gọi API rút tiền bị timeout, hệ thống **không được giả định
thất bại**. Phải truy vấn trạng thái giao dịch (query API) trước khi quyết định; nếu không xác định
được, giữ trạng thái `PENDING_VERIFICATION` và chuyển xử lý thủ công.

## 5. Tích hợp dữ liệu thị trường

| Nguồn | Nội dung | Giao thức | Dự phòng |
|---|---|---|---|
| Sở GDCK (trực tiếp) | Giá, sổ lệnh, chỉ số, trạng thái phiên | Multicast / TCP | Nguồn chính |
| Nhà cung cấp dữ liệu | Giá, chỉ số, dữ liệu cơ bản, tin tức | API / stream | Nguồn dự phòng & bổ sung |

**Yêu cầu:**
- Phát hiện mất dữ liệu (gap detection) theo số thứ tự bản tin; yêu cầu gửi lại nếu giao thức hỗ trợ.
- Chuyển nguồn dự phòng tự động khi nguồn chính im lặng quá ngưỡng.
- Gắn nhãn "độ tươi" (freshness) cho mọi dữ liệu đẩy tới client; client hiển thị cảnh báo khi dữ liệu cũ.
- Không được "làm mượt" dữ liệu bằng cách đoán giá.

## 6. Tích hợp eKYC & định danh

| Dịch vụ | Chức năng | Yêu cầu |
|---|---|---|
| OCR giấy tờ | Trích xuất thông tin CCCD/hộ chiếu | Trả về điểm tin cậy từng trường |
| Đối chiếu khuôn mặt | So khớp selfie với ảnh giấy tờ | Ngưỡng cấu hình được |
| Kiểm tra sự sống (liveness) | Chống giả mạo ảnh/video | Bắt buộc |
| Đọc chip CCCD / VNeID | Xác thực nguồn dữ liệu chính thống | Ưu tiên hơn OCR |

**Xử lý lỗi:** nhà cung cấp eKYC không phản hồi ⇒ hồ sơ giữ trạng thái chờ, thử lại có backoff,
quá ngưỡng ⇒ chuyển thẩm định thủ công. **Không bao giờ** mặc định "đạt" khi không có kết quả.

## 7. Hợp đồng tích hợp & quản lý phiên bản

| Nguyên tắc | Chi tiết |
|---|---|
| Hợp đồng trước, mã sau | Định nghĩa OpenAPI / schema sự kiện trước khi hiện thực |
| Tương thích ngược | Thêm trường tùy chọn được; xóa/đổi nghĩa trường là breaking change |
| Kiểm thử hợp đồng | Consumer-driven contract test trong CI |
| Phiên bản hóa | API: `/v1`, `/v2`; sự kiện: trường `event_version` |
| Vòng đời ngừng hỗ trợ | Thông báo trước ≥ 6 tháng cho đối tác bên ngoài |

## 8. Bảng tóm tắt SLA tích hợp

| Đối tác | Chỉ tiêu | Hành động khi vi phạm |
|---|---|---|
| Gateway Sở | Khả dụng ≥ 99,99% giờ GD; độ trễ round-trip < 50 ms | Chuyển kết nối dự phòng, báo Sở |
| VSDC | File đến đúng lịch | Cảnh báo sau 15 phút trễ; liên hệ VSDC |
| Ngân hàng | API nộp/rút phản hồi < 10 giây | Chuyển hàng đợi, thông báo khách hàng |
| Market data | Độ trễ < 500 ms; không gap > 1 giây | Chuyển nguồn dự phòng |
| eKYC | Phản hồi < 30 giây | Chuyển thẩm định thủ công |
