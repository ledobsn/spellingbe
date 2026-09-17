# 08. Bù trừ & thanh toán (Clearing & Settlement)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Post-trade · Đồng duyệt: Khối Dịch vụ chứng khoán

## 1. Phân biệt khái niệm

| Khái niệm | Định nghĩa |
|---|---|
| **Bù trừ (Clearing)** | Xác định nghĩa vụ tiền và chứng khoán của từng bên sau khi giao dịch khớp |
| **Thanh toán (Settlement)** | Thực hiện chuyển giao tiền và chứng khoán để hoàn tất nghĩa vụ |
| **Bù trừ đa phương** | Cộng gộp nghĩa vụ nhiều giao dịch thành một nghĩa vụ ròng với VSDC |
| **DVP** | Delivery versus Payment — giao chứng khoán đồng thời với thanh toán tiền |

## 2. Chu trình T+2 thị trường cơ sở

```mermaid
gantt
    title Chu trình thanh toán T+2 (cổ phiếu, CCQ, CW)
    dateFormat X
    axisFormat Ngày %s
    section Ngày T
    Khớp lệnh trên sàn          :0, 1
    Nhận kết quả giao dịch từ Sở :0, 1
    Đối chiếu & xác nhận         :0, 1
    section Ngày T+1
    VSDC gửi kết quả bù trừ      :1, 1
    Kiểm tra nghĩa vụ tiền/CK    :1, 1
    Xử lý thiếu hụt (nếu có)     :1, 1
    section Ngày T+2
    Thanh toán tiền qua NH       :2, 1
    Chuyển giao chứng khoán      :2, 1
    Ghi nhận vào tài khoản KH    :2, 1
```

### 2.1 Hoạt động chi tiết

| Ngày | Hoạt động | Hệ thống thực hiện |
|---|---|---|
| T (sau giờ giao dịch) | Nhận file kết quả giao dịch từ Sở | `clearing-service` |
| T | Đối chiếu kết quả Sở với sổ lệnh nội bộ (từng giao dịch) | `reconciliation-service` |
| T | Tính phí, thuế; sinh xác nhận giao dịch cho khách hàng | `fee-service`, `reporting-service` |
| T+1 | Nhận file kết quả bù trừ ròng từ VSDC | `clearing-service` |
| T+1 | Đối chiếu nghĩa vụ; kiểm tra tài khoản khách hàng đủ tiền/chứng khoán | `settlement-service` |
| T+1 | Xử lý thiếu hụt: vay/mượn, sử dụng quỹ hỗ trợ, lùi thanh toán | Quy trình nghiệp vụ + `settlement-service` |
| T+2 | Thực hiện thanh toán tiền với ngân hàng thanh toán | `settlement-service` |
| T+2 | Nhận xác nhận chuyển giao chứng khoán từ VSDC | `settlement-service` |
| T+2 | Ghi có/ghi nợ tài khoản khách hàng; chuyển `pending_receive` → `available` | `cash/securities-ledger` |
| T+2 | Đối soát số dư cuối ngày với VSDC & ngân hàng | `reconciliation-service` |

## 3. Luồng nhận và xử lý kết quả giao dịch

```mermaid
sequenceDiagram
    autonumber
    participant EX as Sở GDCK
    participant CLR as clearing-service
    participant REC as reconciliation-service
    participant LED as ledger services
    participant VSDC
    participant SET as settlement-service
    participant BANK as Ngân hàng thanh toán

    EX-->>CLR: File kết quả giao dịch ngày T
    CLR->>REC: Đối chiếu từng giao dịch với sổ lệnh nội bộ
    alt Khớp hoàn toàn
        CLR->>LED: Ghi nhận nghĩa vụ T+2
    else Có sai lệch
        REC-->>Ops: Cảnh báo sai lệch (mức Critical)
        Note over Ops: Xử lý trước giờ chốt gửi VSDC
    end
    VSDC-->>CLR: Kết quả bù trừ ròng (T+1)
    CLR->>SET: Nghĩa vụ thanh toán ròng
    SET->>SET: Kiểm tra đủ tiền/chứng khoán từng khách hàng
    SET->>BANK: Lệnh thanh toán (T+2)
    BANK-->>SET: Xác nhận
    VSDC-->>SET: Xác nhận chuyển giao chứng khoán
    SET->>LED: Ghi nhận hoàn tất, giải phóng trạng thái chờ về
```

## 4. Xử lý thiếu hụt thanh toán

| Tình huống | Xử lý |
|---|---|
| Khách hàng thiếu tiền tại T+2 (mua) | Sử dụng nguồn hỗ trợ của CTCK; ghi nhận công nợ khách hàng + lãi phạt; bán chứng khoán vừa mua nếu không hoàn trả trong hạn |
| Khách hàng thiếu chứng khoán tại T+2 (bán) | Vay chứng khoán từ hệ thống hỗ trợ của VSDC (nếu có); nếu không, lùi thanh toán và chịu phạt theo quy chế |
| Khách hàng NPF (nước ngoài) thiếu tiền | Chuyển số cổ phiếu tương ứng sang tài khoản tự doanh CTCK theo quy định; ghi nhận rủi ro và báo cáo |
| Lỗi giao dịch của CTCK | Xử lý qua tài khoản sửa lỗi giao dịch; báo cáo Sở/VSDC theo quy định |

**Nguyên tắc:** mọi trường hợp thiếu hụt đều tạo `settlement_incident` với mức độ, người xử lý, hành động,
kết quả — phục vụ báo cáo rủi ro và thanh tra.

## 5. Bù trừ thị trường phái sinh

| Nội dung | Quy tắc |
|---|---|
| Vai trò VSDC | CCP — thế vị vào giữa mọi giao dịch |
| Bù trừ vị thế | Ròng theo tài khoản, theo mã hợp đồng |
| Thanh toán lãi lỗ | Hằng ngày theo DSP (T+0 tính toán, chuyển tiền T+1) |
| Thanh toán khi đáo hạn | VN30F bằng tiền (T+1); TPCP chuyển giao vật chất theo lịch giao nhận |
| Ký quỹ | Nộp/rút theo yêu cầu VSDC, kiểm tra nhiều lần trong ngày |
| Xử lý mất khả năng thanh toán | Theo thứ tự: tài sản ký quỹ của khách → tài sản thành viên bù trừ → quỹ bù trừ → nguồn của VSDC |

## 6. Đối soát (Reconciliation)

| Loại đối soát | Tần suất | Nguồn A | Nguồn B | Hành động khi lệch |
|---|---|---|---|---|
| Giao dịch | Hằng ngày sau phiên | Sổ lệnh nội bộ | File kết quả của Sở | Cảnh báo Critical, xử lý trước 17:00 |
| Nghĩa vụ thanh toán | Hằng ngày T+1 | Tính toán nội bộ | File bù trừ VSDC | Chặn quy trình thanh toán, escalate |
| Số dư chứng khoán | Hằng ngày | `securities_ledger` | Báo cáo lưu ký VSDC | Điều tra từng tài khoản |
| Số dư tiền | Hằng ngày | `cash_ledger` | Sao kê ngân hàng | Điều tra, lập bút toán điều chỉnh có phê duyệt |
| Vị thế phái sinh | Hằng ngày | `derivatives_position` | File vị thế VSDC | Sự cố nghiêm trọng, dừng mở vị thế mới nếu chưa giải quyết |
| Ký quỹ phái sinh | Nhiều lần/ngày | Tính nội bộ | Báo cáo VSDC | Bổ sung ký quỹ ngay |

**Quy trình xử lý sai lệch:** phát hiện → phân loại (lệch thời điểm / lệch dữ liệu / lệch logic) →
truy vết đến giao dịch gốc → lập phương án xử lý → phê duyệt hai lớp → ghi bút toán điều chỉnh →
đóng sai lệch và lưu hồ sơ.

## 7. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-CLR-01 | Không được thay đổi kết quả giao dịch đã nhận từ Sở; sai lệch xử lý bằng bút toán điều chỉnh có phê duyệt |
| BR-CLR-02 | Batch bù trừ phải idempotent: chạy lại cùng file không tạo trùng bút toán |
| BR-CLR-03 | Mọi nghĩa vụ thanh toán phải có trạng thái rõ ràng: `PENDING`, `SETTLED`, `FAILED`, `ADJUSTED` |
| BR-CLR-04 | Không giải phóng chứng khoán chờ về trước khi có xác nhận chuyển giao từ VSDC |
| BR-CLR-05 | Mọi can thiệp thủ công vào dữ liệu sau giao dịch phải qua maker–checker và ghi audit log |
| BR-CLR-06 | Kết thúc ngày, tổng nghĩa vụ ròng nội bộ phải bằng nghĩa vụ ròng do VSDC xác định |
| BR-CLR-07 | Phí và thuế phải được tính lại và đối chiếu độc lập trước khi ghi nhận vào tài khoản khách hàng |

## 8. Đầu ra nghiệp vụ

| Tài liệu | Người nhận | Thời điểm |
|---|---|---|
| Xác nhận giao dịch | Khách hàng | Cuối ngày T |
| Sao kê tiền & chứng khoán | Khách hàng | Hằng ngày / theo yêu cầu |
| Báo cáo nghĩa vụ thanh toán | Nội bộ, VSDC | T+1 |
| Báo cáo sai lệch đối soát | Ban Kiểm soát, QTRR | Hằng ngày |
| Báo cáo sự cố thanh toán | UBCKNN, VSDC | Theo quy định |
