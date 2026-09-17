# ADR-0005: Mô hình số dư đa trạng thái thay vì một con số duy nhất

> **Trạng thái:** Accepted
> **Ngày:** 2026-09-17 · **Người đề xuất:** Tech Lead — Assets · **Người duyệt:** Solution Architect, Trưởng khối DVCK

## Bối cảnh

Chu kỳ thanh toán T+2 của thị trường cơ sở tạo ra tình huống mà nhiều hệ thống non-tài-chính không có:
cùng một lúc, một khách hàng có thể có tiền đã bán nhưng chưa về, chứng khoán đã mua nhưng chưa về,
tiền đang phong tỏa cho lệnh chờ khớp, và chứng khoán bị hạn chế chuyển nhượng do sự kiện quyền.

Khiếu nại phổ biến nhất của khách hàng ở hệ thống cũ: *"Tôi có tiền mà sao không đặt được lệnh?"* và
*"Tôi có cổ phiếu mà sao không bán được?"* — nguyên nhân là hệ thống chỉ hiển thị một con số "số dư"
mơ hồ, không phân biệt được các trạng thái.

## Vấn đề cần giải quyết

Mô hình dữ liệu nào cho số dư tiền và chứng khoán vừa ngăn được việc đặt lệnh vượt tài sản, vừa giải thích
được cho khách hàng vì sao một phần tài sản chưa dùng được?

## Các phương án đã cân nhắc

### Phương án A — Một cột `balance`, trừ ngay khi đặt lệnh
- **Ưu:** đơn giản nhất.
- **Nhược:** mất thông tin về lý do; hủy lệnh phải cộng lại thủ công, dễ sai; không giải thích được cho khách hàng; không truy vết được.

### Phương án B — `balance` + `available_balance` (hai cột)
- **Ưu:** tốt hơn A.
- **Nhược:** vẫn không phân biệt được phong tỏa vì lệnh, phong tỏa vì rút tiền, hay phong tỏa theo yêu cầu cơ quan; không thể hiện tiền bán chờ về.

### Phương án C — Số dư đa trạng thái, tính từ bút toán và bản ghi phong tỏa *(chọn)*

## Quyết định

Chọn **phương án C**.

### Tiền

| Thành phần | Nguồn |
|---|---|
| `ledger_balance` | **Tính từ các bút toán** trong `cash_ledger_entry`, không phải cột được ghi đè |
| `hold_order` | Tổng các bản ghi `cash_hold` loại `ORDER_BUY` đang hoạt động |
| `hold_other` | Tổng `cash_hold` các loại khác (rút tiền, đăng ký quyền, pháp lý) |
| `pending_sell` | Nghĩa vụ phải thu chưa đến ngày thanh toán |
| `available_balance` | **Dẫn xuất** = `ledger_balance − hold_order − hold_other` |
| `buying_power` | **Dẫn xuất** = `available_balance` + hạn mức margin khả dụng + tiền ứng trước (nếu bật) |

### Chứng khoán

| Thành phần | Ý nghĩa |
|---|---|
| `total_quantity` | Tổng sở hữu trên sổ |
| `available_quantity` | Bán được ngay |
| `hold_sell_quantity` | Đang treo lệnh bán |
| `pending_receive[]` | Đã mua, chờ về — kèm **ngày về cụ thể** |
| `blocked_quantity` | Phong tỏa, kèm **lý do**: hạn chế chuyển nhượng, chờ sự kiện quyền, yêu cầu pháp lý |
| `pledged_quantity` | Thế chấp cho khoản vay margin |

### Nguyên tắc bắt buộc

1. **`available` luôn là giá trị dẫn xuất**, không bao giờ là cột được cập nhật độc lập.
2. **Mỗi bản ghi phong tỏa có `reference_id`** trỏ về nghiệp vụ gốc (lệnh nào, yêu cầu rút nào).
   Hủy lệnh ⇒ giải phóng đúng bản ghi phong tỏa của lệnh đó, không phải "cộng lại một số tiền".
3. **Mỗi trạng thái hiển thị cho khách hàng phải kèm lý do và mốc thời gian** —
   "200 cổ phiếu chờ về ngày 19/09/2026", không phải "200 cổ phiếu không khả dụng".
4. **Thông báo lỗi phải nói rõ thành phần nào thiếu**: không đủ sức mua vì tiền đang phong tỏa cho lệnh
   nào, hay vì tiền bán chưa về ngày nào.
5. Bút toán và bản ghi phong tỏa đều **idempotent** theo `idempotency_key`.

### Ví dụ ràng buộc kiểm tra định kỳ

```
ledger_balance = Σ(credit) − Σ(debit)                     -- tính lại từ bút toán
available_balance = ledger_balance − Σ(hold đang hoạt động)
total_quantity = available + hold_sell + blocked + pledged
```

Job đối soát nội bộ chạy hằng ngày kiểm tra các đẳng thức trên. Lệch ⇒ cảnh báo **P1** ngay lập tức
(`ledger_imbalance_total > 0`).

## Hệ quả

**Tích cực**
- Không thể đặt lệnh vượt tài sản khả dụng.
- Khách hàng hiểu được vì sao tài sản chưa dùng được ⇒ giảm mạnh khiếu nại và cuộc gọi hỗ trợ.
- Truy vết được từng khoản phong tỏa về nghiệp vụ gốc.
- Giải phóng phong tỏa chính xác, không còn lỗi "cộng lại sai số tiền".

**Tiêu cực / nợ kỹ thuật chấp nhận**
- Mô hình dữ liệu phức tạp hơn; truy vấn số dư phải tổng hợp nhiều nguồn.
- Cần cache read model để đạt NFR-PERF-008 (truy vấn danh mục p95 ≤ 300 ms).
- Giao diện phải thiết kế kỹ để trình bày nhiều trạng thái mà không rối.

**Cần làm tiếp**
- [ ] Thiết kế read model số dư có cache, cập nhật qua sự kiện.
- [ ] Thiết kế giao diện hiển thị số dư đa trạng thái (phối hợp với UX).
- [ ] Job đối soát nội bộ kiểm tra các đẳng thức, chạy hằng ngày.
- [ ] Chuẩn hóa nội dung thông báo lỗi nêu rõ thành phần thiếu.

## Ảnh hưởng

| Khía cạnh | Ảnh hưởng |
|---|---|
| Dịch vụ | `cash-ledger-service`, `securities-ledger-service`, `portfolio-service`, `pretrade-risk-service` |
| Dữ liệu | Bảng `cash_ledger_entry`, `cash_hold`, `securities_position`, `pending_receive` |
| API | `GET /v1/accounts/{id}/cash-balance`, `/sellable`, `/buying-power` trả về đầy đủ thành phần |
| Trải nghiệm | Màn hình tài sản và thông báo lỗi phải thể hiện rõ từng trạng thái |
| Tuân thủ | Truy vết được mọi khoản phong tỏa — đáp ứng yêu cầu kiểm toán |

## Điều kiện xem xét lại

- Nếu chu kỳ thanh toán của thị trường chuyển sang T+0/T+1 làm mất khái niệm "chờ về", cân nhắc đơn giản
  hóa mô hình — nhưng vẫn giữ cơ chế phong tỏa có `reference_id`.
