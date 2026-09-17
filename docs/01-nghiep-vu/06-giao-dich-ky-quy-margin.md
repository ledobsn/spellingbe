# 06. Giao dịch ký quỹ (Margin)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Credit & Margin · Đồng duyệt: Khối Quản trị rủi ro
>
> ⚠️ Mọi tỷ lệ trong tài liệu là **tham số cấu hình**. Giá trị áp dụng do Hội đồng rủi ro phê duyệt,
> không thấp hơn mức tối thiểu của quy định hiện hành.

## 1. Khái niệm & công thức

| Ký hiệu | Tên | Công thức |
|---|---|---|
| `MV` | Giá trị tài sản đảm bảo | `Σ (khối lượng chứng khoán được cho vay × giá tính toán × tỷ lệ cho vay của mã)` |
| `CASH` | Tiền mặt trong tiểu khoản margin | — |
| `DEBT` | Dư nợ vay (gốc + lãi dồn tích + phí) | — |
| `EQUITY` | Vốn chủ sở hữu ròng | `MV + CASH − DEBT` |
| `RTT` | Tỷ lệ ký quỹ thực tế | `EQUITY / (MV + CASH)` |
| `IM` | Tỷ lệ ký quỹ ban đầu | Tham số, ví dụ 50% |
| `MM` | Tỷ lệ ký quỹ duy trì | Tham số, ví dụ 35% |
| `FL` | Tỷ lệ xử lý (force sell) | Tham số, ví dụ 30% |
| `BP` | Sức mua ký quỹ | `(EQUITY / IM) − (MV + CASH)` (không âm), giới hạn bởi hạn mức |

**Giá tính toán tài sản đảm bảo:** mặc định `min(giá đóng cửa gần nhất, giá bình quân N phiên)`, có thể
cấu hình theo chính sách rủi ro; mã bị cắt margin tạm thời được tính tỷ lệ cho vay = 0%.

## 2. Các ngưỡng & hành động

```mermaid
flowchart LR
    A["RTT ≥ IM (50%)<br/>An toàn"] -->|giảm| B["MM ≤ RTT < IM<br/>Hạn chế: không được mua mới"]
    B -->|giảm| C["FL ≤ RTT < MM<br/>CALL MARGIN"]
    C -->|giảm| D["RTT < FL<br/>FORCE SELL"]
    D -->|bổ sung tài sản| C
    C -->|bổ sung tài sản/bán bớt| B
    B -->|bổ sung| A
```

| Vùng | Hành động hệ thống |
|---|---|
| `RTT ≥ IM` | Bình thường; tính sức mua ký quỹ |
| `MM ≤ RTT < IM` | Chặn mở vị thế mua mới bằng margin; cảnh báo khách hàng |
| `FL ≤ RTT < MM` | Phát hành **thông báo gọi ký quỹ**; khách có thời hạn bổ sung (T+1, T+2 theo hợp đồng) |
| `RTT < FL` | Kích hoạt **bán giải chấp** trong phiên tiếp theo theo quy tắc chọn mã |

## 3. Quy trình call margin

```mermaid
sequenceDiagram
    autonumber
    participant MG as margin-service
    participant MD as marketdata-service
    participant NT as notification-service
    participant NĐT as Khách hàng
    participant BRK as Môi giới
    participant ORD as order-service

    MD-->>MG: Giá thị trường cập nhật (realtime)
    MG->>MG: Tính lại MV, EQUITY, RTT
    alt RTT < MM
        MG->>NT: Tạo thông báo gọi ký quỹ (số tiền cần bổ sung)
        NT-->>NĐT: SMS + Email + Push + hiển thị trên app
        NT-->>BRK: Danh sách khách hàng bị call
        MG->>MG: Ghi nhận call_margin_case, hạn xử lý
    end
    NĐT->>MG: Nộp tiền / bán bớt chứng khoán
    MG->>MG: Tính lại RTT
    alt RTT ≥ MM trong hạn
        MG->>MG: Đóng case (RESOLVED)
    else Quá hạn hoặc RTT < FL
        MG->>ORD: Sinh danh sách lệnh bán giải chấp
        ORD-->>NĐT: Thông báo đã thực hiện bán giải chấp
    end
```

**Số tiền cần bổ sung để về ngưỡng an toàn `TARGET`:**

```
Bổ sung tiền           = (TARGET × (MV + CASH) − EQUITY) / (1 − TARGET)
Giá trị cần bán (mã i) = (TARGET × (MV + CASH) − EQUITY) / (TARGET × w_i − w_i + ... )
```

> Công thức bán được triển khai bằng thuật toán lặp chọn mã cho đến khi `RTT ≥ TARGET`;
> đặc tả thuật toán chi tiết nằm trong tài liệu thiết kế của `margin-service`.

## 4. Quy tắc chọn mã bán giải chấp

Thứ tự ưu tiên (cấu hình được):

1. Mã bị cắt margin / tỷ lệ cho vay bị giảm.
2. Mã có thanh khoản cao nhất (khối lượng khớp bình quân 10 phiên) — giảm rủi ro không bán được.
3. Mã đang lỗ nhiều nhất so với giá vốn (hạn chế lỗ tiếp).
4. Mã chiếm tỷ trọng lớn nhất trong danh mục (giảm rủi ro tập trung).

**Ràng buộc:**
- Chỉ bán phần chứng khoán khả dụng, không bán chứng khoán chờ về hoặc bị hạn chế.
- Bán tối thiểu đủ để đưa `RTT` về `TARGET`, cộng biên an toàn cấu hình (ví dụ +3%).
- Ưu tiên lệnh LO tại giá sàn hoặc MP theo chính sách; ghi rõ căn cứ trong nhật ký.
- Toàn bộ lệnh giải chấp gắn cờ `force_sell = true`, không tính hoa hồng môi giới.

## 5. Hạn mức

| Cấp hạn mức | Mục đích | Ví dụ tham số |
|---|---|---|
| Toàn công ty | Tổng dư nợ margin không vượt giới hạn theo quy định trên vốn chủ sở hữu | Theo Thông tư 121/2020/TT-BTC |
| Theo mã chứng khoán | Hạn chế tập trung rủi ro vào một mã | ≤ x% tổng dư nợ, ≤ y% khối lượng lưu hành |
| Theo khách hàng | Giới hạn tín dụng từng khách | Theo xếp hạng tín dụng nội bộ |
| Theo nhóm khách hàng liên quan | Chống lách hạn mức | Nhóm người liên quan |

## 6. Danh mục chứng khoán được cho vay ký quỹ

| Thuộc tính | Mô tả |
|---|---|
| `symbol` | Mã chứng khoán |
| `ltv_ratio` | Tỷ lệ cho vay (ví dụ 50%, 30%, 0%) |
| `max_exposure_value` | Dư nợ tối đa theo mã |
| `max_qty_per_customer` | Khối lượng tối đa nhận đảm bảo/khách hàng |
| `effective_from` / `effective_to` | Hiệu lực theo ngày |
| `status` | ACTIVE / SUSPENDED (cắt margin) |

**Quy trình thay đổi danh mục:** đề xuất (QTRR) → phê duyệt (Hội đồng rủi ro) → cấu hình có ngày hiệu lực →
thông báo khách hàng trước tối thiểu N ngày làm việc khi giảm tỷ lệ cho vay → tự động tính lại `RTT`
toàn bộ tài khoản bị ảnh hưởng và cảnh báo trước.

## 7. Lãi vay margin

| Nội dung | Quy tắc |
|---|---|
| Cơ sở tính | Dư nợ cuối mỗi ngày (kể cả ngày nghỉ, lễ) |
| Công thức | `lãi_ngày = dư_nợ × lãi_suất_năm / 365` |
| Kỳ tính | Dồn tích hằng ngày, ghi nhận vào dư nợ theo chu kỳ cấu hình (ngày/tháng) |
| Lãi quá hạn | Áp dụng lãi suất phạt sau thời hạn vay tối đa |
| Ưu đãi | Hỗ trợ lãi suất theo chương trình, gói khách hàng — cấu hình theo thời gian |

## 8. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-MGN-01 | Chỉ khách hàng đã ký hợp đồng giao dịch ký quỹ và đủ điều kiện mới được mở tiểu khoản margin |
| BR-MGN-02 | Không cho vay để mua mã ngoài danh mục cho vay tại thời điểm đặt lệnh |
| BR-MGN-03 | `RTT` phải được tính lại khi: giá thay đổi, khớp lệnh, nộp/rút tiền, CA, thay đổi danh mục cho vay |
| BR-MGN-04 | Thông báo call margin phải gửi qua tối thiểu 2 kênh và lưu bằng chứng gửi |
| BR-MGN-05 | Bán giải chấp chỉ thực hiện sau khi hết thời hạn bổ sung, trừ trường hợp `RTT < FL` — xử lý ngay phiên gần nhất |
| BR-MGN-06 | Mọi lệnh giải chấp phải ghi log đầy đủ: căn cứ, RTT trước/sau, người/hệ thống ra quyết định |
| BR-MGN-07 | Không được dùng chứng khoán chờ về, chứng khoán bị hạn chế chuyển nhượng làm tài sản đảm bảo |
| BR-MGN-08 | Khi cổ phiếu bị đưa vào diện cảnh báo/kiểm soát, tự động đưa `ltv_ratio` về 0 và tính lại toàn bộ |
| BR-MGN-09 | Rút tiền chỉ được phép nếu `RTT` sau khi rút vẫn `≥ IM` |
| BR-MGN-10 | Hệ thống phải mô phỏng được ảnh hưởng của kịch bản giảm giá (ví dụ −7%, −15%, −30%) lên toàn bộ danh mục margin |

## 9. Ví dụ tính toán

Khách hàng có: tiền mặt 200 triệu, cổ phiếu ABC 10.000 CP × 50.000 đ = 500 triệu (tỷ lệ cho vay 50%),
dư nợ 300 triệu.

```
MV      = 500.000.000 (giá trị thị trường)
CASH    = 200.000.000
DEBT    = 300.000.000
EQUITY  = 500.000.000 + 200.000.000 − 300.000.000 = 400.000.000
RTT     = 400.000.000 / (500.000.000 + 200.000.000) = 57,1%  →  An toàn (≥ IM 50%)
BP      = (400.000.000 / 0,5) − 700.000.000 = 100.000.000
```

Nếu giá ABC giảm 20% còn 40.000 đ:

```
MV      = 400.000.000
EQUITY  = 400.000.000 + 200.000.000 − 300.000.000 = 300.000.000
RTT     = 300.000.000 / 600.000.000 = 50,0%  →  vẫn ≥ IM
```

Nếu giá ABC giảm tiếp còn 25.000 đ:

```
MV      = 250.000.000
EQUITY  = 250.000.000 + 200.000.000 − 300.000.000 = 150.000.000
RTT     = 150.000.000 / 450.000.000 = 33,3%  →  MM (35%) > RTT ≥ FL (30%)  →  CALL MARGIN
Tiền cần bổ sung để về 35% = (0,35 × 450.000.000 − 150.000.000) / (1 − 0,35) ≈ 11.538.462 đ
```
