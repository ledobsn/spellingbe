# 06. Danh mục mã lỗi

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** API Design Owner

## 1. Nguyên tắc

1. Mã lỗi là **hợp đồng ổn định** — không đổi ý nghĩa sau khi phát hành.
2. Mỗi mã lỗi có: HTTP status, thông điệp tiếng Việt cho người dùng, hành động khắc phục.
3. Thông điệp **không tiết lộ** thông tin nội bộ (tên bảng, câu truy vấn, stack trace).
4. Client phải xử lý được mã lỗi lạ: hiển thị `message` từ server thay vì ánh xạ cứng.

## 2. Xác thực & phân quyền

| Mã | HTTP | Thông điệp người dùng | Hành động |
|---|---|---|---|
| `AUTH_REQUIRED` | 401 | Bạn cần đăng nhập để tiếp tục. | Đăng nhập lại |
| `TOKEN_EXPIRED` | 401 | Phiên làm việc đã hết hạn. | Làm mới token hoặc đăng nhập lại |
| `INVALID_CREDENTIALS` | 401 | Tên đăng nhập hoặc mật khẩu không đúng. | Thử lại |
| `ACCOUNT_LOCKED` | 423 | Tài khoản đã bị khóa do nhập sai nhiều lần. | Liên hệ tổng đài |
| `MFA_REQUIRED` | 401 | Cần xác thực thêm để thực hiện thao tác này. | Nhập OTP/sinh trắc |
| `INVALID_OTP` | 401 | Mã xác thực không đúng hoặc đã hết hạn. | Yêu cầu mã mới |
| `NO_PERMISSION` | 403 | Bạn không có quyền thực hiện thao tác này. | Liên hệ quản trị |
| `DEVICE_NOT_TRUSTED` | 403 | Thiết bị chưa được đăng ký. | Xác minh thiết bị |

## 3. Tài khoản & trạng thái

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `ACCOUNT_NOT_FOUND` | 404 | Không tìm thấy tài khoản. | Kiểm tra lại số tài khoản |
| `ACC_NOT_TRADABLE` | 423 | Tài khoản đang bị hạn chế giao dịch. | Liên hệ bộ phận dịch vụ khách hàng |
| `SUB_ACCOUNT_NOT_FOUND` | 404 | Không tìm thấy tiểu khoản. | — |
| `DERIVATIVES_ACCOUNT_NOT_OPENED` | 422 | Bạn chưa mở tài khoản giao dịch phái sinh. | Đăng ký mở tài khoản phái sinh |
| `DERIVATIVES_ACCOUNT_SUSPENDED` | 423 | Tiểu khoản phái sinh đang bị đình chỉ. | Liên hệ bộ phận quản trị rủi ro |
| `KYC_INCOMPLETE` | 422 | Hồ sơ định danh chưa hoàn tất. | Hoàn thiện hồ sơ |

## 4. Đặt lệnh — kiểm tra hợp lệ

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `SYMBOL_NOT_FOUND` | 404 | Không tìm thấy mã chứng khoán. | Kiểm tra lại mã |
| `SYMBOL_NOT_TRADABLE` | 422 | Mã chứng khoán hiện không được phép giao dịch. | Chọn mã khác |
| `PRICE_OUT_OF_BAND` | 422 | Giá đặt nằm ngoài biên độ cho phép. | Đặt trong khoảng giá sàn – trần |
| `INVALID_TICK_SIZE` | 422 | Giá đặt không đúng bước giá quy định. | Điều chỉnh theo bước giá |
| `INVALID_QUANTITY` | 422 | Khối lượng không hợp lệ. | Đặt theo lô giao dịch |
| `QUANTITY_EXCEEDS_MAX` | 422 | Khối lượng vượt giới hạn một lệnh. | Chia nhỏ lệnh |
| `INVALID_SESSION_ORDER_TYPE` | 422 | Loại lệnh không được phép trong phiên hiện tại. | Chọn loại lệnh phù hợp |
| `MARKET_CLOSED` | 422 | Thị trường đã đóng cửa. | Đặt lại trong giờ giao dịch |
| `PRICE_REQUIRED` | 400 | Thiếu giá đặt cho lệnh giới hạn. | Nhập giá |
| `PRICE_NOT_ALLOWED` | 400 | Lệnh thị trường không được nhập giá. | Bỏ trường giá |

## 5. Đặt lệnh — nguồn lực & rủi ro

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `INSUFFICIENT_BUYING_POWER` | 422 | Sức mua không đủ để thực hiện lệnh này. | Nạp thêm tiền hoặc giảm khối lượng |
| `INSUFFICIENT_SECURITIES` | 422 | Khối lượng chứng khoán khả dụng không đủ. | Kiểm tra chứng khoán chờ về |
| `FOREIGN_ROOM_EXCEEDED` | 422 | Vượt giới hạn sở hữu của nhà đầu tư nước ngoài. | Giảm khối lượng |
| `CUSTOMER_LIMIT_EXCEEDED` | 422 | Vượt hạn mức giao dịch của tài khoản. | Liên hệ môi giới |
| `FIRM_LIMIT_EXCEEDED` | 422 | Hệ thống tạm thời không nhận thêm lệnh cho mã này. | Thử lại sau |
| `SYMBOL_NOT_MARGINABLE` | 422 | Mã này không thuộc danh mục cho vay ký quỹ. | Dùng tiểu khoản thường |
| `MARGIN_RATIO_VIOLATION` | 422 | Lệnh làm tỷ lệ ký quỹ vượt ngưỡng cho phép. | Bổ sung tài sản hoặc giảm khối lượng |
| `SUSPICIOUS_ORDER` | 422 | Lệnh có dấu hiệu bất thường và đã bị tạm dừng. | Liên hệ bộ phận hỗ trợ |

## 6. Vòng đời lệnh

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `ORDER_NOT_FOUND` | 404 | Không tìm thấy lệnh. | — |
| `ORDER_ALREADY_FILLED` | 409 | Lệnh đã khớp toàn bộ, không thể sửa/hủy. | — |
| `ORDER_ALREADY_CANCELLED` | 409 | Lệnh đã được hủy trước đó. | — |
| `ORDER_NOT_AMENDABLE` | 409 | Trạng thái lệnh không cho phép sửa. | — |
| `AMEND_NOT_ALLOWED_IN_SESSION` | 422 | Không được sửa lệnh trong phiên hiện tại. | Chờ phiên khớp lệnh liên tục |
| `CANCEL_NOT_ALLOWED_IN_SESSION` | 422 | Không được hủy lệnh trong phiên hiện tại. | Chờ phiên khớp lệnh liên tục |
| `AMEND_QTY_BELOW_FILLED` | 422 | Khối lượng mới nhỏ hơn khối lượng đã khớp. | Nhập khối lượng lớn hơn |
| `DUPLICATE_CLIENT_ORDER_ID` | 409 | Mã lệnh này đã tồn tại. | Dùng mã lệnh khác |

## 7. Tiền & tài sản

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `INSUFFICIENT_AVAILABLE_BALANCE` | 422 | Số dư khả dụng không đủ. | Kiểm tra tiền đang phong tỏa |
| `BANK_ACCOUNT_NOT_VERIFIED` | 422 | Tài khoản ngân hàng chưa được xác minh. | Xác minh tài khoản nhận |
| `BANK_ACCOUNT_NAME_MISMATCH` | 422 | Tên tài khoản nhận không trùng khớp. | Dùng tài khoản chính chủ |
| `WITHDRAWAL_COOLING_PERIOD` | 422 | Chưa thể rút tiền do vừa thay đổi thông tin ngân hàng. | Thử lại sau thời gian chờ |
| `DAILY_WITHDRAWAL_LIMIT_EXCEEDED` | 422 | Vượt hạn mức rút tiền trong ngày. | Rút số tiền nhỏ hơn |
| `MARGIN_WITHDRAWAL_LIMIT` | 422 | Không thể rút do ràng buộc tỷ lệ ký quỹ. | Giảm số tiền rút |
| `ADVANCE_NOT_ELIGIBLE` | 422 | Không có khoản bán nào đủ điều kiện ứng trước. | — |

## 8. Phái sinh

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `INSUFFICIENT_MARGIN` | 422 | Tài sản ký quỹ không đủ để mở vị thế. | Nộp thêm ký quỹ hoặc giảm số hợp đồng |
| `POSITION_LIMIT_EXCEEDED` | 422 | Vượt giới hạn vị thế cho phép. | Giảm số hợp đồng |
| `MARGIN_USAGE_TOO_HIGH` | 422 | Tỷ lệ sử dụng ký quỹ đang ở mức cảnh báo, không được mở vị thế mới. | Bổ sung ký quỹ hoặc đóng bớt vị thế |
| `CONTRACT_EXPIRING` | 422 | Hợp đồng sắp đáo hạn, chỉ được phép đóng vị thế. | Chuyển sang mã tháng kế tiếp |
| `CONTRACT_NOT_ACTIVE` | 422 | Hợp đồng không còn giao dịch. | Chọn hợp đồng khác |
| `SECURITY_NOT_ELIGIBLE_COLLATERAL` | 422 | Chứng khoán không được chấp nhận làm tài sản ký quỹ. | Chọn mã khác |
| `CASH_MARGIN_RATIO_VIOLATION` | 422 | Vi phạm tỷ lệ ký quỹ bằng tiền tối thiểu. | Nộp thêm tiền mặt |
| `VSDC_REJECTED` | 422 | Trung tâm lưu ký từ chối yêu cầu. | Xem lý do chi tiết |

## 9. Sự kiện quyền

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `CA_NOT_FOUND` | 404 | Không tìm thấy sự kiện quyền. | — |
| `CA_REGISTRATION_CLOSED` | 422 | Đã hết hạn đăng ký thực hiện quyền. | — |
| `CA_QUANTITY_EXCEEDS_ENTITLEMENT` | 422 | Khối lượng đăng ký vượt số quyền được nhận. | Giảm khối lượng |

## 10. Hệ thống & tích hợp

| Mã | HTTP | Thông điệp | Hành động |
|---|---|---|---|
| `RATE_LIMITED` | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Chờ theo `Retry-After` |
| `IDEMPOTENCY_KEY_REUSED` | 409 | Yêu cầu trùng lặp với nội dung khác. | Dùng khóa mới |
| `EXCHANGE_UNAVAILABLE` | 503 | Hệ thống giao dịch của Sở tạm thời không kết nối được. | Thử lại sau |
| `MARKET_DATA_STALE` | 503 | Dữ liệu thị trường đang gián đoạn. | Thử lại sau |
| `RISK_SERVICE_TIMEOUT` | 503 | Không thể kiểm tra rủi ro, lệnh chưa được gửi. | Thử lại |
| `DEPENDENCY_UNAVAILABLE` | 503 | Một thành phần hệ thống tạm thời không sẵn sàng. | Thử lại sau |
| `INTERNAL_ERROR` | 500 | Đã xảy ra lỗi, vui lòng thử lại. | Cung cấp `trace_id` khi liên hệ hỗ trợ |
| `MAINTENANCE_MODE` | 503 | Hệ thống đang bảo trì. | Xem thông báo lịch bảo trì |

## 11. Quy tắc quan trọng

> **Khi kiểm tra rủi ro bị timeout (`RISK_SERVICE_TIMEOUT`), lệnh KHÔNG được gửi ra sàn.**
> Hệ thống từ chối rõ ràng thay vì đoán. Đây là nguyên tắc an toàn không thỏa hiệp —
> xem `BR-RSK-06` trong [`../01-nghiep-vu/10-quan-tri-rui-ro.md`](../01-nghiep-vu/10-quan-tri-rui-ro.md).

## 12. Thêm mã lỗi mới

- [ ] Mã không trùng với mã đã có, không tái sử dụng mã đã ngừng dùng.
- [ ] Có HTTP status phù hợp (lỗi nghiệp vụ ⇒ `422`, không phải `400`).
- [ ] Có thông điệp tiếng Việt cho người dùng cuối, không lộ chi tiết kỹ thuật.
- [ ] Có hành động khắc phục nếu người dùng tự xử lý được.
- [ ] Đã thêm vào tài liệu này và OpenAPI.
- [ ] Đã có ca kiểm thử kích hoạt được mã lỗi này.
