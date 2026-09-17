# 06. Kiến trúc bảo mật

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Security Architect · Đồng duyệt: Khối An ninh thông tin

## 1. Mô hình mối đe dọa (Threat Model)

| Tác nhân | Mục tiêu | Kịch bản tấn công | Biện pháp chính |
|---|---|---|---|
| Kẻ tấn công bên ngoài | Chiếm đoạt tài sản | Chiếm tài khoản, đặt lệnh trái phép, rút tiền | MFA, xác thực giao dịch, phát hiện bất thường, giới hạn rút |
| Kẻ tấn công bên ngoài | Phá hoại | DDoS giờ giao dịch | WAF, CDN, rate limit, khả năng mở rộng tự động |
| Kẻ tấn công bên ngoài | Đánh cắp dữ liệu | Khai thác lỗ hổng ứng dụng, SQL injection | SAST/DAST, tham số hóa truy vấn, quét phụ thuộc |
| Người trong nội bộ | Trục lợi | Sửa số dư, đặt lệnh hộ trái phép, xem dữ liệu khách | Tách biệt chức năng, maker–checker, audit log bất biến |
| Đối tác/nhà cung cấp | Lây nhiễm | Thư viện/phụ thuộc bị chèn mã độc | SBOM, ghim phiên bản, quét chuỗi cung ứng |
| Nhà đầu tư gian lận | Thao túng | Tạo cung cầu giả, tự giao dịch | Giám sát hành vi, cảnh báo, báo cáo cơ quan quản lý |

## 2. Kiến trúc phòng thủ nhiều lớp

```mermaid
flowchart TB
    U[Người dùng] --> L1[Lớp 1: CDN + WAF + chống DDoS]
    L1 --> L2[Lớp 2: API Gateway<br/>xác thực, rate limit, kiểm tra schema]
    L2 --> L3[Lớp 3: Dịch vụ ứng dụng<br/>phân quyền, kiểm tra nghiệp vụ]
    L3 --> L4[Lớp 4: Dữ liệu<br/>mã hóa, phân quyền hàng/cột]
    L3 --> L5[Lớp 5: Giám sát<br/>SIEM, phát hiện bất thường]
    L4 --> L6[Lớp 6: Lưu trữ khóa<br/>HSM / KMS]
```

**Nguyên tắc Zero Trust:** không tin tưởng mạng nội bộ. Mọi lời gọi giữa dịch vụ đều xác thực bằng
mTLS + token dịch vụ; không dịch vụ nào được truy cập dữ liệu của dịch vụ khác chỉ vì cùng mạng.

## 3. Xác thực & ủy quyền

### 3.1 Xác thực người dùng

| Ngữ cảnh | Yếu tố bắt buộc |
|---|---|
| Đăng nhập | Mật khẩu / sinh trắc thiết bị + xác thực thiết bị đã đăng ký |
| Đăng nhập thiết bị mới | + OTP qua kênh độc lập |
| Đặt lệnh | PIN giao dịch hoặc sinh trắc (có thể cấu hình "nhớ trong phiên") |
| Rút tiền, đổi thông tin ngân hàng | + OTP + giới hạn thời gian chờ (cooling period) |
| Đổi mật khẩu / số điện thoại | + OTP + thông báo tới kênh cũ |

### 3.2 Phân quyền

- **RBAC** cho nhân viên: vai trò gắn với tập quyền tối thiểu; không tồn tại vai trò "siêu quản trị" dùng hằng ngày.
- **Ủy quyền giao dịch**: môi giới chỉ thao tác trên tài khoản có bản ủy quyền còn hiệu lực; kiểm tra tại mỗi lời gọi.
- **Quyền nâng cao tạm thời (JIT)**: truy cập production cần phê duyệt, có thời hạn, ghi log phiên làm việc.

### 3.3 Token & phiên

| Loại | Thời hạn | Ghi chú |
|---|---|---|
| Access token | ≤ 15 phút | JWT ký bằng khóa xoay định kỳ |
| Refresh token | ≤ 12 giờ | Gắn thiết bị, thu hồi được |
| Phiên WebSocket | Theo access token | Tự ngắt khi token hết hạn |
| Token dịch vụ | ≤ 1 giờ | Cấp tự động, không lưu trong mã nguồn |

## 4. Bảo vệ dữ liệu

| Loại dữ liệu | Khi truyền | Khi lưu | Khi hiển thị |
|---|---|---|---|
| Mật khẩu | TLS 1.3 | Băm Argon2id | Không bao giờ |
| OTP / PIN | TLS 1.3 | Băm, TTL ngắn | Không bao giờ |
| Số CCCD | TLS 1.3 | Mã hóa cấp trường | Che: `0791****678` |
| Dữ liệu sinh trắc | TLS 1.3 | Mã hóa, lưu tách biệt | Không hiển thị |
| Số tài khoản ngân hàng | TLS 1.3 | Mã hóa cấp trường | Che 4 số cuối |
| Số dư, danh mục | TLS 1.3 | Mã hóa volume | Chỉ chủ tài khoản & người được ủy quyền |
| Log ứng dụng | TLS | Mã hóa | Không chứa dữ liệu nhạy cảm |

## 5. Quản lý khóa & bí mật

- Khóa mã hóa dữ liệu quản lý trong **HSM hoặc dịch vụ KMS**; ứng dụng không bao giờ giữ khóa gốc.
- Xoay khóa định kỳ; có quy trình xoay khẩn cấp khi nghi ngờ lộ.
- Bí mật (mật khẩu DB, API key) lưu trong secret manager, nạp lúc chạy, **không nằm trong mã nguồn hay biến môi trường tĩnh**.
- Quét bí mật lộ trong lịch sử Git ở mỗi lần commit (pre-commit hook + CI).

## 6. Bảo mật trong vòng đời phát triển

```mermaid
flowchart LR
    A[Thiết kế<br/>Threat modeling] --> B[Lập trình<br/>Secure coding, review]
    B --> C[CI<br/>SAST, SCA, secret scan]
    C --> D[Kiểm thử<br/>DAST, fuzzing]
    D --> E[Triển khai<br/>Image scan, ký image]
    E --> F[Vận hành<br/>SIEM, phát hiện bất thường]
    F --> A
```

| Cổng kiểm soát | Tiêu chí chặn |
|---|---|
| SAST | Lỗ hổng mức Critical/High → chặn merge |
| SCA (phụ thuộc) | CVE Critical → chặn build |
| Secret scan | Phát hiện bí mật → chặn ngay |
| Container image scan | Lỗ hổng Critical trong base image → chặn deploy |
| DAST trên môi trường SIT | Lỗ hổng High → chặn phát hành |
| Pen-test độc lập | Trước mỗi go-live lớn, tối thiểu 1 lần/năm |

## 7. Kiểm soát đặc thù nghiệp vụ chứng khoán

| Kiểm soát | Mô tả |
|---|---|
| Xác thực giao dịch độc lập kênh | Lệnh giá trị lớn yêu cầu xác thực qua kênh khác kênh đặt lệnh |
| Giới hạn rút tiền | Ngưỡng/ngày; vượt ngưỡng cần duyệt thủ công |
| Cooling period đổi tài khoản nhận tiền | Không cho rút trong N giờ sau khi đổi thông tin ngân hàng |
| Phát hiện chiếm đoạt tài khoản | Đăng nhập từ thiết bị/vị trí lạ + thay đổi hành vi giao dịch ⇒ chặn tạm và xác minh |
| Chống tự giao dịch | Cảnh báo khi lệnh mua/bán cùng mã, cùng khách/nhóm liên quan có khả năng khớp nhau |
| Kill switch | Dừng nhận lệnh toàn hệ thống; yêu cầu xác thực hai người |
| Tách biệt chức năng | Người cấu hình hạn mức ≠ người giao dịch ≠ người điều chỉnh sổ cái |

## 8. Ứng phó sự cố an ninh

```mermaid
flowchart LR
    A[Phát hiện] --> B[Phân loại mức độ]
    B --> C[Cô lập / ngăn chặn]
    C --> D[Điều tra & thu thập bằng chứng]
    D --> E[Khắc phục]
    E --> F[Khôi phục dịch vụ]
    F --> G[Báo cáo cơ quan quản lý & khách hàng]
    G --> H[Bài học & cải tiến]
```

| Mức | Ví dụ | Thời gian phản hồi | Người phụ trách |
|---|---|---|---|
| P1 — Nghiêm trọng | Rò rỉ dữ liệu khách hàng, chiếm quyền hệ thống giao dịch | Ngay lập tức, 24/7 | CISO + Ban lãnh đạo |
| P2 — Cao | Chiếm đoạt tài khoản đơn lẻ, tấn công DDoS có ảnh hưởng | ≤ 30 phút | Đội an ninh |
| P3 — Trung bình | Phát hiện lỗ hổng chưa bị khai thác | ≤ 4 giờ làm việc | Đội an ninh |
| P4 — Thấp | Cảnh báo cấu hình sai không ảnh hưởng | ≤ 2 ngày làm việc | Đội vận hành |

**Nghĩa vụ báo cáo:** sự cố ảnh hưởng dữ liệu khách hàng hoặc hoạt động giao dịch phải báo cáo cơ quan
quản lý theo quy định — xem [`../01-nghiep-vu/11-bao-cao-tuan-thu.md`](../01-nghiep-vu/11-bao-cao-tuan-thu.md).

## 9. Danh sách kiểm tra trước go-live

- [ ] Threat model đã cập nhật cho toàn bộ luồng nghiệp vụ mới.
- [ ] Pen-test độc lập hoàn tất, không còn lỗ hổng High/Critical.
- [ ] Toàn bộ bí mật đã chuyển sang secret manager; không còn trong mã nguồn.
- [ ] mTLS bật giữa mọi dịch vụ nội bộ.
- [ ] Audit log bất biến đã được xác minh (thử xóa phải thất bại).
- [ ] Quy trình ứng phó sự cố đã diễn tập.
- [ ] Ma trận phân quyền được Khối An ninh thông tin rà soát và ký.
- [ ] Sao lưu đã được kiểm chứng bằng khôi phục thử.
