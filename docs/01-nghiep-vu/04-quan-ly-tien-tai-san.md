# 04. Quản lý tiền & tài sản

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Asset & Ledger

## 1. Nguyên tắc nền tảng

1. **Sổ cái kép (double-entry).** Mọi biến động tiền và chứng khoán là bút toán có Nợ – Có cân bằng.
   Số dư là *kết quả tính từ bút toán*, không phải giá trị được ghi đè.
2. **Bất biến (append-only).** Không sửa/xóa bút toán đã ghi; sai thì ghi bút toán điều chỉnh đối ứng.
3. **Tách trạng thái số dư.** Không có khái niệm "số dư" đơn nhất — luôn phân biệt khả dụng / phong tỏa / chờ về.
4. **Tiền của khách hàng tách biệt tiền công ty.** Đối soát hằng ngày với ngân hàng và VSDC.

## 2. Mô hình số dư tiền

| Thành phần | Ký hiệu | Ý nghĩa |
|---|---|---|
| Số dư sổ sách | `ledger_balance` | Tổng tiền ghi nhận trên sổ |
| Tiền phong tỏa cho lệnh mua | `hold_order` | Đã giữ khi đặt lệnh, chưa thanh toán |
| Tiền phong tỏa khác | `hold_other` | Phong tỏa theo yêu cầu cơ quan, tranh chấp, thanh toán phí |
| Tiền bán chờ về | `pending_sell` | Tiền bán chứng khoán chưa tới ngày thanh toán |
| Tiền có thể ứng trước | `advanceable` | Phần `pending_sell` đủ điều kiện ứng trước |
| Số dư khả dụng | `available` | `ledger_balance − hold_order − hold_other` |
| Sức mua | `buying_power` | `available` (+ hạn mức margin) (+ tiền ứng trước nếu đăng ký tự động) |

```mermaid
flowchart LR
    LB[Số dư sổ sách] --> AV[Khả dụng]
    LB --> HO[Phong tỏa cho lệnh]
    LB --> HX[Phong tỏa khác]
    AV --> BP[Sức mua]
    ML[Hạn mức margin khả dụng] --> BP
    AD[Tiền ứng trước] --> BP
    PS[Tiền bán chờ về T+2] -.đủ điều kiện.-> AD
```

## 3. Mô hình số dư chứng khoán

| Thành phần | Ý nghĩa |
|---|---|
| `total_qty` | Tổng khối lượng sở hữu trên sổ |
| `available_qty` | Có thể bán ngay |
| `hold_sell_qty` | Đã đặt lệnh bán, đang chờ khớp |
| `pending_receive_qty` | Đã mua, chờ về (T+1, T+2) |
| `blocked_qty` | Phong tỏa: cầm cố, hạn chế chuyển nhượng, chờ sự kiện quyền, yêu cầu cơ quan |
| `pledged_qty` | Thế chấp làm tài sản bảo đảm cho khoản vay margin |

**Quy tắc bán:** `available_qty` = `total_qty − hold_sell_qty − blocked_qty − pledged_qty_không_được_bán`.
Chứng khoán `pending_receive_qty` **không** được bán trước ngày thanh toán, trừ khi quy chế cho phép và công ty bật cấu hình tương ứng.

## 4. Luồng nộp tiền

```mermaid
sequenceDiagram
    participant NĐT
    participant APP as App
    participant CASH as cash-ledger-service
    participant BANK as Ngân hàng
    NĐT->>BANK: Chuyển khoản vào tài khoản chuyên dụng (nội dung: số lưu ký)
    BANK-->>CASH: Thông báo giao dịch (API/file)
    CASH->>CASH: Đối chiếu nội dung → xác định tài khoản
    alt Khớp tài khoản
        CASH->>CASH: Ghi bút toán Nợ TK tiền gửi / Có TK khách hàng
        CASH-->>NĐT: Thông báo nộp tiền thành công
    else Không xác định được chủ tài khoản
        CASH->>CASH: Treo vào tài khoản chờ xử lý (suspense)
        CASH-->>Ops: Cảnh báo xử lý thủ công
    end
```

## 5. Luồng rút tiền

**Điều kiện rút:** `available ≥ số tiền rút + phí` và tài khoản không bị phong tỏa; với khách hàng có
dư nợ margin, phải đảm bảo tỷ lệ ký quỹ sau khi rút vẫn trên ngưỡng an toàn.

| Bước | Hành động | Kiểm soát |
|---|---|---|
| 1 | Khách hàng tạo yêu cầu rút | Xác thực OTP/sinh trắc |
| 2 | Kiểm tra số dư khả dụng & ràng buộc margin | Từ chối nêu rõ lý do |
| 3 | Phong tỏa số tiền rút | Bút toán `hold_other` |
| 4 | Duyệt (theo hạn mức: tự động / kiểm soát viên / lãnh đạo) | Ngưỡng cấu hình |
| 5 | Gửi lệnh chuyển tiền tới ngân hàng | Idempotent theo `withdrawal_id` |
| 6 | Nhận kết quả | Thành công ⇒ ghi giảm sổ cái; thất bại ⇒ gỡ phong tỏa |

**Chỉ được rút về tài khoản ngân hàng đứng tên chính chủ khách hàng** — bắt buộc kiểm tra tên thụ hưởng.

## 6. Ứng trước tiền bán (UTTB)

| Thuộc tính | Quy tắc |
|---|---|
| Điều kiện | Có giao dịch bán đã khớp, chưa đến ngày thanh toán, không bị hủy/sửa |
| Số tiền tối đa | `giá trị bán − phí − thuế − nghĩa vụ phải trả` |
| Phí ứng trước | `số tiền ứng × lãi suất/365 × số ngày đến ngày thanh toán`, tối thiểu theo biểu phí |
| Thu hồi | Tự động cấn trừ khi tiền bán về vào ngày T+2 |
| Rủi ro | Nếu giao dịch bị hủy bởi Sở/VSDC, khách hàng phải hoàn trả ngay; ghi nhận công nợ |

## 7. Bảng bút toán chuẩn (Chart of Ledger Entries)

| Sự kiện | Nợ | Có |
|---|---|---|
| Khách nộp tiền | TK tiền gửi khách hàng tại NH | Phải trả khách hàng (tiền của KH) |
| Khách rút tiền | Phải trả khách hàng | TK tiền gửi khách hàng tại NH |
| Đặt lệnh mua (phong tỏa) | Tiền khả dụng KH | Tiền phong tỏa KH |
| Khớp lệnh mua | Tiền phong tỏa KH | Phải trả VSDC (nghĩa vụ thanh toán) |
| Thanh toán T+2 mua | Phải trả VSDC | TK tiền gửi thanh toán |
| Khớp lệnh bán | Phải thu VSDC | Tiền bán chờ về của KH |
| Thanh toán T+2 bán | Tiền bán chờ về | Tiền khả dụng KH |
| Thu phí giao dịch | Tiền khả dụng KH | Doanh thu phí |
| Thu thuế TNCN (bán) | Tiền khả dụng KH | Phải nộp ngân sách |
| Cổ tức tiền về | Phải thu cổ tức | Tiền khả dụng KH |
| Giải ngân margin | Cho vay margin | Tiền khả dụng KH |
| Thu lãi margin | Tiền khả dụng KH | Doanh thu lãi |

> Bảng trên là *mẫu logic nghiệp vụ*; ánh xạ sang hệ thống tài khoản kế toán chi tiết do Khối Tài chính – Kế toán chốt.

## 8. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-CASH-01 | Không cho phép số dư khả dụng âm trong mọi tình huống nghiệp vụ thông thường |
| BR-CASH-02 | Mọi bút toán phải có `reference_id` trỏ về nghiệp vụ gốc (lệnh, giao dịch, phí, CA…) |
| BR-CASH-03 | Bút toán tạo bởi cùng `idempotency_key` chỉ được ghi một lần |
| BR-CASH-04 | Số dư cuối ngày phải khớp tuyệt đối với sao kê ngân hàng và báo cáo VSDC |
| BR-CASH-05 | Điều chỉnh thủ công cần phê duyệt hai lớp (maker–checker) và ghi lý do |
| BR-SEC-01 | Chứng khoán chờ về không được dùng làm tài sản bảo đảm margin |
| BR-SEC-02 | Chứng khoán bị hạn chế chuyển nhượng phải tự động mở phong tỏa đúng ngày hết hạn chế |
| BR-SEC-03 | Số dư chứng khoán phải khớp với báo cáo lưu ký VSDC hằng ngày |

## 9. Đối soát

| Đối tượng | Tần suất | Nguồn đối chiếu | Ngưỡng chấp nhận |
|---|---|---|---|
| Tiền gửi khách hàng | Hằng ngày | Sao kê ngân hàng | 0 sai lệch |
| Số dư chứng khoán | Hằng ngày | Báo cáo lưu ký VSDC | 0 sai lệch |
| Nghĩa vụ thanh toán T+2 | Hằng ngày | File kết quả bù trừ VSDC | 0 sai lệch |
| Ký quỹ phái sinh | Hằng ngày | Báo cáo VSDC | 0 sai lệch |

Quy trình xử lý sai lệch: [`../06-van-hanh/02-runbook-su-co.md`](../06-van-hanh/02-runbook-su-co.md).
