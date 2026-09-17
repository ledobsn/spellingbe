# 03. Dữ liệu tham chiếu (Reference Data)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — Reference Data · Vận hành thị trường

## 1. Vai trò

Dữ liệu tham chiếu là **nền móng của mọi kiểm tra nghiệp vụ**: không có mã chứng khoán đúng, không có
biên độ đúng, không có lịch phiên đúng thì mọi tầng phía trên đều sai. Đây là dữ liệu đọc rất nhiều,
ghi rất ít, và **luôn có vòng đời hiệu lực**.

## 2. Danh mục dữ liệu tham chiếu

| Nhóm | Bảng | Nguồn | Tần suất cập nhật |
|---|---|---|---|
| Sở giao dịch | `exchange` | Cấu hình nội bộ | Hiếm |
| Chứng khoán niêm yết | `security_master` | Sở GDCK, VSDC | Hằng ngày |
| Giá tham chiếu, trần, sàn | `daily_price_basis` | Sở GDCK | **Hằng ngày trước phiên** |
| Biên độ dao động | `price_limit_rule` | Quy chế Sở | Khi có thay đổi |
| Bước giá | `tick_size_rule` | Quy chế Sở | Khi có thay đổi |
| Lô giao dịch | `lot_size_rule` | Quy chế Sở | Khi có thay đổi |
| Lịch phiên | `trading_session_rule` | Quy chế Sở | Khi có thay đổi |
| Lịch giao dịch (ngày nghỉ) | `trading_calendar` | Sở GDCK | Hằng năm + điều chỉnh |
| Room nước ngoài | `foreign_ownership` | VSDC, Sở | Hằng ngày |
| Hợp đồng phái sinh | `contract` | HNX, VSDC | Khi niêm yết mã mới |
| Tỷ lệ ký quỹ phái sinh | `instrument_margin_rule` | **Thông báo VSDC** | Bất kỳ lúc nào |
| Giới hạn vị thế | `position_limit_rule` | Quy định + VSDC | Khi có thay đổi |
| Danh mục cho vay ký quỹ | `marginable_security` | Hội đồng rủi ro nội bộ | Hằng tuần/tháng |
| Tài sản được nhận ký quỹ | `eligible_collateral` | VSDC | Khi có thay đổi |
| Biểu phí, thuế suất | `fee_tax_rule` | Nội bộ + quy định | Khi có thay đổi |
| Chỉ số | `index_master` | Sở GDCK | Khi cơ cấu lại rổ |
| Ngân hàng | `bank_master` | Nội bộ | Hiếm |

## 3. Quy trình nạp dữ liệu đầu ngày (SOD)

```mermaid
sequenceDiagram
    autonumber
    participant EX as Sở GDCK / VSDC
    participant REF as reference-data-service
    participant VAL as Bộ kiểm tra
    participant OPS as Vận hành
    participant SVC as Các dịch vụ khác

    EX-->>REF: File danh mục chứng khoán + giá tham chiếu (trước phiên)
    REF->>VAL: Kiểm tra tính đầy đủ và hợp lý
    alt Đạt
        REF->>REF: Kích hoạt dữ liệu cho ngày giao dịch
        REF-->>SVC: Phát sự kiện ReferenceDataUpdated
        SVC->>SVC: Nạp lại bản sao cục bộ
    else Không đạt
        VAL-->>OPS: Cảnh báo, yêu cầu xử lý thủ công
        Note over OPS: KHÔNG mở phiên giao dịch cho tới khi xử lý xong
    end
```

### Kiểm tra bắt buộc trước khi kích hoạt

| Kiểm tra | Điều kiện |
|---|---|
| Đầy đủ | Số mã trong file ≈ số mã ngày hôm trước (chênh lệch > 5% ⇒ cảnh báo) |
| Giá tham chiếu | Không có mã nào giá tham chiếu = 0 hoặc NULL (trừ mã mới niêm yết) |
| Trần/sàn | `floor_price < reference_price < ceiling_price`; khớp công thức biên độ |
| Bước giá | Giá trần/sàn chia hết cho bước giá tương ứng |
| Room ngoại | `foreign_room_remaining ≥ 0` và `≤ listed_quantity × FOL` |
| Hợp đồng phái sinh | Mã đáo hạn hôm nay đã được đánh dấu; mã mới đã có đủ thông số |
| Tỷ lệ ký quỹ | Mọi hợp đồng đang niêm yết đều có `initial_margin_rate` còn hiệu lực |
| Lịch giao dịch | Ngày hôm nay có trong `trading_calendar` và được đánh dấu là ngày giao dịch |

**Nguyên tắc cứng:** nếu kiểm tra không đạt, hệ thống **không mở nhận lệnh**. Thà chậm mở còn hơn nhận
lệnh với dữ liệu sai.

## 4. Chiến lược phân phối

```mermaid
flowchart LR
    REF[(reference-data-service<br/>nguồn sự thật)] -->|sự kiện| K[(Kafka)]
    K --> C1[order-service<br/>bản sao trong bộ nhớ]
    K --> C2[pretrade-risk-service<br/>bản sao trong bộ nhớ]
    K --> C3[marketdata-service]
    K --> C4[derivatives-*]
    REF -->|REST| UI[Web / Mobile]
```

| Đặc tính | Quyết định |
|---|---|
| Truy cập trong đường nóng | **Bản sao trong bộ nhớ** của từng dịch vụ — không gọi mạng khi kiểm tra lệnh |
| Đồng bộ | Qua sự kiện Kafka; dịch vụ nạp lại khi nhận `ReferenceDataUpdated` |
| Khởi động | Nạp toàn bộ snapshot trước khi báo sẵn sàng (readiness probe) |
| Xử lý lệch | Mỗi bản sao có `version`; lệch quá ngưỡng ⇒ cảnh báo và tự nạp lại |
| Dữ liệu cho UI | Qua REST có cache CDN ngắn hạn |

## 5. Quản lý phiên bản & hiệu lực

Mọi bảng tham chiếu mang tính quy tắc đều theo mô hình **temporal**:

```sql
SELECT * FROM price_limit_rule
WHERE exchange_code = :exchange
  AND security_type = :type
  AND effective_from <= :business_date
  AND (effective_to IS NULL OR effective_to > :business_date);
```

**Không bao giờ UPDATE tại chỗ.** Thay đổi = đóng bản ghi cũ (`effective_to = ngày mới`) + chèn bản ghi mới.

## 6. Quy trình thay đổi tham số vận hành

| Bước | Người thực hiện | Kiểm soát |
|---|---|---|
| 1. Nhận thông báo từ VSDC/Sở | Vận hành thị trường | Lưu file vào [`/legal/07_Operational_Parameters`](../../legal/07_Operational_Parameters/) |
| 2. Nhập tham số mới (maker) | Vận hành thị trường | Bắt buộc điền `source_document`, `effective_from` |
| 3. Đối chiếu văn bản | Tuân thủ | Xác nhận số hiệu, ngày hiệu lực |
| 4. Mô phỏng tác động | Quản trị rủi ro | Bắt buộc với margin, giới hạn vị thế |
| 5. Phê duyệt (checker) | Quản trị rủi ro / Lãnh đạo | Không được trùng người với bước 2 |
| 6. Kích hoạt | Hệ thống | Tự động tính lại rủi ro tài khoản bị ảnh hưởng |
| 7. Thông báo khách hàng | Vận hành | Khi thay đổi bất lợi cho khách hàng |

## 7. Chất lượng dữ liệu

| Chỉ số | Mục tiêu | Cảnh báo khi |
|---|---|---|
| Thời điểm hoàn tất nạp SOD | Trước 08:00 | Sau 08:15 |
| Số mã thiếu giá tham chiếu | 0 | > 0 |
| Số hợp đồng phái sinh thiếu tỷ lệ ký quỹ | 0 | > 0 |
| Độ trễ đồng bộ bản sao giữa các dịch vụ | < 5 giây | > 30 giây |
| Số lần phải sửa tham số trong phiên | 0 | > 0 (điều tra nguyên nhân) |
| Tham số thiếu `source_document` | 0 | > 0 (chặn kích hoạt) |

## 8. Dữ liệu tham chiếu lịch sử

Giữ **toàn bộ** lịch sử tham số để phục vụ:

- Tái hiện quyết định chấp nhận/từ chối lệnh trong quá khứ.
- Đối soát khi có khiếu nại của khách hàng.
- Trả lời yêu cầu thanh tra của cơ quan quản lý.
- Tính lại lãi/lỗ, phí, thuế cho kỳ đã qua.

Không xóa bản ghi tham số đã hết hiệu lực — chuyển sang lưu trữ lạnh sau 3 năm nhưng vẫn truy vấn được.
