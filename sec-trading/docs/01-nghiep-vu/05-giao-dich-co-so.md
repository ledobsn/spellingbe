# 05. Quy trình giao dịch chứng khoán cơ sở

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Trading

## 1. Mục tiêu

Nhận, kiểm soát, định tuyến và theo dõi vòng đời lệnh giao dịch chứng khoán cơ sở trên HOSE, HNX,
UPCoM; đảm bảo không mất lệnh, không khớp trùng, và mọi thay đổi trạng thái đều truy vết được.

## 2. Vòng đời lệnh

```mermaid
stateDiagram-v2
    [*] --> RECEIVED: Client gửi lệnh
    RECEIVED --> REJECTED: Sai định dạng / vi phạm pre-trade risk
    RECEIVED --> VALIDATED: Qua kiểm tra
    VALIDATED --> QUEUED: Chờ mở phiên phù hợp
    VALIDATED --> SENT: Đẩy ra gateway sàn
    QUEUED --> SENT: Đến phiên hợp lệ
    QUEUED --> CANCELLED: Khách hủy trước khi gửi
    SENT --> ACK: Sở xác nhận nhận lệnh
    SENT --> REJECTED_EXCHANGE: Sở từ chối
    ACK --> PARTIALLY_FILLED: Khớp một phần
    ACK --> FILLED: Khớp toàn bộ
    ACK --> CANCELLED: Hủy thành công
    ACK --> AMENDED: Sửa thành công
    PARTIALLY_FILLED --> FILLED
    PARTIALLY_FILLED --> CANCELLED: Hủy phần còn lại
    PARTIALLY_FILLED --> EXPIRED: Hết phiên/hết hiệu lực
    ACK --> EXPIRED
    AMENDED --> ACK
    FILLED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
    REJECTED --> [*]
    REJECTED_EXCHANGE --> [*]
```

**Nguyên tắc trạng thái:**
- Trạng thái chỉ tiến, không lùi, trừ đường `AMENDED → ACK`.
- Mỗi chuyển trạng thái sinh một sự kiện bất biến `OrderStateChanged` với `sequence_no` tăng dần theo lệnh.
- Trạng thái hiển thị cho khách hàng luôn lấy từ chuỗi sự kiện, không từ bảng cập nhật tại chỗ.

## 3. Luồng đặt lệnh end-to-end

```mermaid
sequenceDiagram
    autonumber
    participant C as Khách hàng
    participant API as API Gateway
    participant ORD as order-service
    participant RISK as pretrade-risk-service
    participant LED as cash/securities-ledger
    participant GW as exchange-gateway
    participant EX as Sở GDCK
    participant PF as portfolio-service

    C->>API: POST /orders (idempotency-key)
    API->>ORD: Tạo lệnh (RECEIVED)
    ORD->>RISK: Yêu cầu kiểm soát rủi ro
    RISK->>LED: Kiểm tra & phong tỏa tiền (mua) / chứng khoán (bán)
    LED-->>RISK: Kết quả phong tỏa
    RISK-->>ORD: PASS / REJECT + mã lý do
    alt REJECT
        ORD-->>C: 422 + mã lỗi nghiệp vụ
    else PASS
        ORD->>GW: Định tuyến lệnh (VALIDATED → SENT)
        GW->>EX: Gửi lệnh theo giao thức Sở
        EX-->>GW: ACK / REJECT
        GW-->>ORD: Cập nhật trạng thái
        ORD-->>C: Push realtime trạng thái
        EX-->>GW: Báo khớp (fill)
        GW-->>ORD: Ghi nhận khớp
        ORD->>LED: Cập nhật tiền/chứng khoán theo khớp
        ORD->>PF: Cập nhật vị thế, giá vốn
        ORD-->>C: Push thông báo khớp lệnh
    end
```

## 4. Kiểm soát trước giao dịch (Pre-trade risk)

Thứ tự kiểm tra — **dừng ở lỗi đầu tiên**, trả mã lỗi cụ thể:

| # | Kiểm tra | Từ chối khi | Mã lỗi |
|---|---|---|---|
| 1 | Trạng thái tài khoản | Tài khoản không `ACTIVE`, bị phong tỏa giao dịch | `ACC_NOT_TRADABLE` |
| 2 | Quyền giao dịch | Đặt lệnh hộ không có ủy quyền hợp lệ | `NO_PERMISSION` |
| 3 | Mã chứng khoán | Mã không tồn tại, bị tạm ngừng, hủy niêm yết | `SYMBOL_NOT_TRADABLE` |
| 4 | Phiên giao dịch | Loại lệnh không hợp lệ trong phiên hiện tại | `INVALID_SESSION_ORDER_TYPE` |
| 5 | Giá | Ngoài biên độ trần/sàn | `PRICE_OUT_OF_BAND` |
| 6 | Bước giá | Giá không chia hết cho tick size của sàn | `INVALID_TICK_SIZE` |
| 7 | Khối lượng | Không đúng lô, vượt khối lượng tối đa một lệnh | `INVALID_QUANTITY` |
| 8 | Sức mua (lệnh mua) | Giá trị lệnh + phí > sức mua | `INSUFFICIENT_BUYING_POWER` |
| 9 | Sức bán (lệnh bán) | Khối lượng > khối lượng khả dụng | `INSUFFICIENT_SECURITIES` |
| 10 | Room nước ngoài | NĐTNN mua vượt room còn lại | `FOREIGN_ROOM_EXCEEDED` |
| 11 | Hạn mức khách hàng | Vượt hạn mức giá trị/ngày, hạn mức theo mã | `CUSTOMER_LIMIT_EXCEEDED` |
| 12 | Danh mục margin | Mua ký quỹ mã không thuộc danh mục cho vay | `SYMBOL_NOT_MARGINABLE` |
| 13 | Tỷ lệ ký quỹ sau lệnh | Tỷ lệ sau khi mua thấp hơn ngưỡng cho phép | `MARGIN_RATIO_VIOLATION` |
| 14 | Kiểm soát giao dịch bất thường | Cảnh báo tự giao dịch (wash trade), thao túng | `SUSPICIOUS_ORDER` |
| 15 | Hạn mức toàn công ty | Vượt hạn mức rủi ro tổng thể | `FIRM_LIMIT_EXCEEDED` |

**Quy tắc phong tỏa:**
- Lệnh mua: phong tỏa `giá đặt × khối lượng + phí dự tính`. Với lệnh MP/ATO/ATC, phong tỏa theo **giá trần**.
- Lệnh bán: phong tỏa khối lượng chứng khoán, không phong tỏa tiền.
- Hủy/hết hiệu lực/từ chối: gỡ phong tỏa phần chưa khớp **ngay lập tức**.
- Khớp một phần: gỡ phần chênh lệch giữa giá phong tỏa và giá khớp thực tế.

## 5. Bảng loại lệnh theo sàn & phiên

| Loại lệnh | HOSE | HNX | UPCoM | Phiên áp dụng | Ghi chú |
|---|---|---|---|---|---|
| LO | ✔ | ✔ | ✔ | Mọi phiên khớp lệnh | Giá xác định |
| MP | ✔ | — | — | Liên tục | Phần dư chuyển thành LO theo quy chế |
| MTL | — | ✔ | — | Liên tục | Phần dư chuyển thành LO |
| MOK | — | ✔ | — | Liên tục | Không khớp hết ⇒ hủy toàn bộ |
| MAK | — | ✔ | — | Liên tục | Khớp được bao nhiêu, hủy phần dư |
| ATO | ✔ | — | — | Định kỳ mở cửa | Ưu tiên trước LO khi khớp |
| ATC | ✔ | ✔ | — | Định kỳ đóng cửa | |
| PLO | — | ✔ | — | Sau ATC | Khớp tại giá đóng cửa |
| PT (thỏa thuận) | ✔ | ✔ | ✔ | Theo khung giờ từng sàn | Hai bên đã thỏa thuận |

> Bảng này là dữ liệu cấu hình của `reference-data-service`, không hardcode trong mã nguồn.

## 6. Sửa & hủy lệnh

| Hành động | Điều kiện | Ảnh hưởng |
|---|---|---|
| Sửa giá | Lệnh LO, còn khối lượng chưa khớp, đang trong phiên cho phép | **Mất ưu tiên thời gian**; tính lại phong tỏa |
| Sửa giảm khối lượng | Còn khối lượng chưa khớp | Giữ ưu tiên thời gian; gỡ bớt phong tỏa |
| Sửa tăng khối lượng | Tùy quy chế sàn | Mất ưu tiên thời gian; phong tỏa thêm |
| Hủy lệnh | Còn khối lượng chưa khớp, phiên cho phép hủy | Gỡ toàn bộ phong tỏa phần chưa khớp |

**Không được sửa/hủy** trong phiên khớp lệnh định kỳ ATO/ATC theo quy chế HOSE; hệ thống phải chặn ngay
ở tầng validation và thông báo rõ nguyên nhân.

**Xử lý tranh chấp (race condition):** nếu lệnh khớp trong lúc yêu cầu hủy đang đi đến Sở, kết quả của
Sở là quyết định cuối cùng. Hệ thống không được tự suy diễn trạng thái mà phải đợi phản hồi.

## 7. Cập nhật danh mục & giá vốn

| Sự kiện | Cập nhật |
|---|---|
| Khớp mua | `pending_receive_qty += qty`; giá vốn bình quân tính lại theo `(giá vốn cũ × KL cũ + giá khớp × KL mới + phí)/(KL cũ + KL mới)` |
| Khớp bán | `available_qty −= qty` (đã phong tỏa từ trước); ghi nhận lãi/lỗ thực hiện = `(giá bán − giá vốn) × KL − phí − thuế` |
| Thanh toán T+2 mua | `pending_receive_qty → available_qty` |
| Hủy giao dịch bởi Sở | Đảo toàn bộ bút toán liên quan, ghi log đặc biệt, thông báo khách hàng |

**Phương pháp giá vốn:** bình quân gia quyền (weighted average), cấu hình được để chuyển sang FIFO khi
yêu cầu kế toán thay đổi.

## 8. Phí & thuế (tham chiếu)

| Khoản | Cách tính | Ghi chú |
|---|---|---|
| Phí giao dịch CTCK | `giá trị khớp × tỷ lệ phí` (bậc thang theo giá trị/ngày) | Tối thiểu theo biểu phí; không vượt trần quy định |
| Phí trả Sở | Theo biểu phí HOSE/HNX | Thường gộp trong phí CTCK |
| Phí lưu ký VSDC | Theo số lượng chứng khoán/tháng | Thu định kỳ |
| Thuế TNCN chuyển nhượng | `giá trị bán × 0,1%` | Thu ngay khi bán, CTCK khấu trừ tại nguồn |
| Thuế cổ tức tiền mặt | `cổ tức × 5%` | Khấu trừ khi chi trả |

Tất cả tỷ lệ là **tham số cấu hình có hiệu lực theo ngày**.

## 9. Quy tắc nghiệp vụ tổng hợp

| Mã | Quy tắc |
|---|---|
| BR-ORD-01 | Mỗi lệnh có `client_order_id` duy nhất theo tài khoản; gửi trùng trả về lệnh đã tạo, không tạo lệnh mới |
| BR-ORD-02 | Không chấp nhận lệnh khi hệ thống mất kết nối tới gateway sàn — từ chối rõ ràng thay vì xếp hàng vô hạn |
| BR-ORD-03 | Lệnh đặt ngoài giờ giao dịch: xếp hàng `QUEUED` và tự động gửi khi mở phiên, nếu khách hàng chọn tùy chọn này |
| BR-ORD-04 | Hệ thống phải phát hiện và cảnh báo lệnh mua/bán cùng mã, cùng tài khoản, khớp với chính mình |
| BR-ORD-05 | Mọi lệnh đặt hộ bởi môi giới phải ghi `placed_by`, `on_behalf_of`, kênh và địa chỉ IP |
| BR-ORD-06 | Khi Sở hủy kết quả giao dịch, hệ thống đảo bút toán trong cùng ngày làm việc và thông báo khách hàng |
| BR-ORD-07 | Lệnh chưa khớp tự động hết hiệu lực cuối ngày giao dịch (`Day` order) trừ khi sản phẩm hỗ trợ GTC |
| BR-ORD-08 | Chứng khoán chờ về không được bán, trừ khi quy chế và cấu hình công ty cho phép |

## 10. Chỉ số cần đo

| Chỉ số | Mục tiêu |
|---|---|
| Độ trễ nhận lệnh → gửi sàn (p99) | ≤ 150 ms |
| Tỷ lệ lệnh bị từ chối do lỗi kỹ thuật | < 0,01% |
| Độ trễ khớp lệnh → cập nhật danh mục (p95) | ≤ 1 giây |
| Tỷ lệ lệnh mất/không rõ trạng thái | 0 |
