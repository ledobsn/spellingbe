# 03. Mở tài khoản & Định danh khách hàng (KYC/eKYC)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Customer

## 1. Mục tiêu

Cho phép nhà đầu tư mở tài khoản giao dịch chứng khoán trực tuyến trong ≤ 10 phút, đảm bảo tuân thủ
quy định định danh khách hàng và phòng chống rửa tiền, đồng thời đăng ký số lưu ký tại VSDC.

## 2. Tác nhân

| Tác nhân | Vai trò |
|---|---|
| Nhà đầu tư | Nộp hồ sơ, xác thực danh tính, ký hợp đồng điện tử |
| Hệ thống eKYC | So khớp khuôn mặt, đọc CCCD gắn chip, kiểm tra giấy tờ |
| Cán bộ kiểm soát hồ sơ | Duyệt hồ sơ cần thẩm định thủ công |
| Bộ phận AML | Sàng lọc danh sách cảnh báo, PEP |
| VSDC | Cấp số lưu ký |
| Môi giới | Được gán chăm sóc khách hàng |

## 3. Luồng chính — mở tài khoản cá nhân trực tuyến

```mermaid
sequenceDiagram
    participant NĐT as Nhà đầu tư
    participant APP as App/Web
    participant KYC as kyc-service
    participant EKYC as Nhà cung cấp eKYC
    participant AML as aml-service
    participant CUS as customer-service
    participant VSDC as VSDC

    NĐT->>APP: Nhập thông tin cơ bản, SĐT
    APP->>KYC: Tạo hồ sơ (DRAFT)
    KYC-->>NĐT: OTP xác thực số điện thoại
    NĐT->>APP: Chụp CCCD 2 mặt + selfie/liveness
    APP->>KYC: Tải ảnh & dữ liệu chip
    KYC->>EKYC: OCR + đối chiếu khuôn mặt + kiểm tra giả mạo
    EKYC-->>KYC: Điểm tin cậy, dữ liệu trích xuất
    KYC->>AML: Sàng lọc danh sách cấm vận / PEP
    AML-->>KYC: Kết quả (CLEAR / REVIEW / BLOCK)
    alt Điểm tin cậy cao và AML CLEAR
        KYC->>CUS: Tạo khách hàng (PENDING_ACTIVATION)
        CUS->>NĐT: Hợp đồng điện tử để ký (OTP/chữ ký số)
        NĐT->>CUS: Ký hợp đồng
        CUS->>VSDC: Đề nghị cấp số lưu ký
        VSDC-->>CUS: Số lưu ký
        CUS-->>NĐT: Tài khoản ACTIVE + thông tin đăng nhập
    else Cần thẩm định
        KYC->>KYC: Chuyển trạng thái MANUAL_REVIEW
        Note over KYC: Cán bộ kiểm soát xử lý trong SLA 4 giờ làm việc
    end
```

## 4. Trạng thái hồ sơ khách hàng

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> KYC_SUBMITTED: Nộp hồ sơ định danh
    KYC_SUBMITTED --> MANUAL_REVIEW: Điểm tin cậy thấp / AML REVIEW
    KYC_SUBMITTED --> KYC_PASSED: Tự động đạt
    MANUAL_REVIEW --> KYC_PASSED: Cán bộ duyệt
    MANUAL_REVIEW --> REJECTED: Cán bộ từ chối
    KYC_PASSED --> PENDING_ACTIVATION: Chờ ký hợp đồng & số lưu ký
    PENDING_ACTIVATION --> ACTIVE: Có số lưu ký, hợp đồng đã ký
    ACTIVE --> SUSPENDED: Vi phạm / yêu cầu cơ quan quản lý
    SUSPENDED --> ACTIVE: Gỡ đình chỉ
    ACTIVE --> CLOSED: Đóng tài khoản
    REJECTED --> [*]
    CLOSED --> [*]
```

## 5. Cấu trúc tài khoản

```mermaid
flowchart TB
    CUS[Khách hàng<br/>customer_id] --> TK[Tài khoản giao dịch<br/>số lưu ký + mã CTCK]
    TK --> SUB1[Tiểu khoản thường<br/>.1]
    TK --> SUB2[Tiểu khoản ký quỹ<br/>.6]
    TK --> SUB3[Tiểu khoản phái sinh<br/>.8]
    SUB3 --> VSDCACC[Tài khoản ký quỹ tại VSDC<br/>tách biệt tài sản]
```

**Quy tắc:**
- Một khách hàng có **một** số lưu ký duy nhất trên toàn thị trường.
- Tiểu khoản phái sinh chỉ mở sau khi khách hàng ký phụ lục hợp đồng phái sinh và xác nhận đã hiểu rủi ro.
- Tài sản ký quỹ phái sinh **tách biệt** khỏi tài sản giao dịch cơ sở; không tự động bù trừ giữa hai tiểu khoản.

## 6. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-KYC-01 | Khách hàng cá nhân phải đủ 18 tuổi tại ngày nộp hồ sơ |
| BR-KYC-02 | Một CCCD/hộ chiếu chỉ gắn với một hồ sơ khách hàng đang hoạt động tại công ty |
| BR-KYC-03 | Điểm đối chiếu khuôn mặt < ngưỡng cấu hình ⇒ chuyển thẩm định thủ công |
| BR-KYC-04 | Trùng khớp danh sách cấm vận ⇒ chặn tuyệt đối, ghi log, báo cáo AML |
| BR-KYC-05 | Khách hàng là người có ảnh hưởng chính trị (PEP) ⇒ thẩm định tăng cường, cấp lãnh đạo duyệt |
| BR-KYC-06 | Giấy tờ hết hạn trong vòng 30 ngày ⇒ cảnh báo, yêu cầu cập nhật |
| BR-KYC-07 | Tài khoản `SUSPENDED` chỉ được đóng vị thế/bán, không được mở mới |
| BR-KYC-08 | Đóng tài khoản chỉ khi số dư tiền = 0, số dư chứng khoán = 0, không còn vị thế phái sinh và nghĩa vụ chưa thanh toán |
| BR-KYC-09 | Rà soát định kỳ hồ sơ theo mức rủi ro: cao 1 năm, trung bình 2 năm, thấp 3 năm |
| BR-KYC-10 | Nhà đầu tư nước ngoài phải có mã số giao dịch chứng khoán do VSDC cấp trước khi giao dịch |

## 7. Luồng ngoại lệ

| Tình huống | Xử lý |
|---|---|
| eKYC không phản hồi / lỗi | Lưu hồ sơ ở `KYC_SUBMITTED`, thử lại có backoff; quá 3 lần ⇒ `MANUAL_REVIEW` |
| VSDC từ chối cấp số lưu ký (trùng, sai thông tin) | Thông báo lý do cụ thể, cho phép sửa hồ sơ, không tạo lại khách hàng mới |
| Khách hàng bỏ dở giữa chừng | Giữ `DRAFT` 30 ngày, nhắc lại 2 lần, sau đó ẩn và xóa dữ liệu nhạy cảm theo chính sách |
| Nghi ngờ giả mạo giấy tờ | Chặn, chuyển hồ sơ cho bộ phận kiểm soát nội bộ, không thông báo chi tiết cho khách |

## 8. Dữ liệu chính

| Thực thể | Trường chính |
|---|---|
| `customer` | customer_id, full_name, dob, id_type, id_number, id_issue_date, nationality, residency, risk_level, pep_flag, status |
| `trading_account` | account_no (số lưu ký), customer_id, open_date, status, broker_id |
| `sub_account` | sub_account_no, account_no, type (NORMAL/MARGIN/DERIVATIVES), status |
| `kyc_case` | case_id, customer_id, channel, ekyc_score, aml_result, reviewer_id, decision, decided_at |
| `customer_document` | doc_id, customer_id, doc_type, storage_ref, expiry_date |

Chi tiết trường: [`../05-du-lieu/02-tu-dien-du-lieu.md`](../05-du-lieu/02-tu-dien-du-lieu.md).

## 9. Yêu cầu bảo mật & dữ liệu cá nhân

- Ảnh CCCD, ảnh khuôn mặt: mã hóa khi lưu, chỉ truy cập theo vai trò, có log truy cập.
- Không ghi số CCCD đầy đủ vào log ứng dụng; chỉ ghi dạng che (`0791****678`).
- Lưu trữ hồ sơ tối thiểu theo quy định lưu trữ chứng từ; sau đó xóa/ẩn danh theo chính sách.
- Mọi truy vấn dữ liệu khách hàng bởi nhân viên đều ghi audit log kèm lý do truy cập.
