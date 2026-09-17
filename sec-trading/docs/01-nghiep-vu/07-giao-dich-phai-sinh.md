# 07. Quy trình giao dịch chứng khoán phái sinh

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Derivatives · Đồng duyệt: Khối Quản trị rủi ro, Khối DVCK
>
> ⚠️ Tỷ lệ ký quỹ, giới hạn vị thế và tham số thanh toán do **VSDC** công bố và có thể thay đổi;
> hệ thống bắt buộc nạp từ cấu hình/`file` của VSDC, không hardcode.

## 1. Đặc điểm khác biệt so với thị trường cơ sở

| Tiêu chí | Cơ sở | Phái sinh |
|---|---|---|
| Bản chất | Mua bán quyền sở hữu tài sản | Cam kết hợp đồng trong tương lai |
| Vị thế | Chỉ mua (long) | Mua (long) và **bán khống** (short) |
| Vốn yêu cầu | 100% giá trị giao dịch (hoặc margin) | Chỉ **ký quỹ** một phần giá trị hợp đồng |
| Đòn bẩy | ~2 lần (margin) | ~5–7 lần (theo tỷ lệ ký quỹ) |
| Thanh toán lãi lỗ | Khi bán (T+2) | **Hằng ngày** (mark-to-market) |
| Vòng đời | Vô hạn | Có ngày đáo hạn |
| Đối tác | Nhà đầu tư khác | **VSDC là CCP** đứng giữa |
| Tài sản ký quỹ | — | Tách biệt tại VSDC, có yêu cầu tỷ lệ tiền tối thiểu |
| Rủi ro | Tối đa mất phần vốn đã bỏ ra | Có thể **lỗ vượt số tiền ký quỹ** |

## 2. Kiến trúc nghiệp vụ bù trừ

```mermaid
flowchart LR
    NĐT1[NĐT mua - Long] -->|lệnh| CTCK1[CTCK thành viên bù trừ]
    NĐT2[NĐT bán - Short] -->|lệnh| CTCK2[CTCK thành viên bù trừ]
    CTCK1 --> HNX[HNX - khớp lệnh]
    CTCK2 --> HNX
    HNX --> VSDC[VSDC - CCP<br/>thế vị: bên mua của mọi người bán,<br/>bên bán của mọi người mua]
    VSDC -->|nghĩa vụ ký quỹ, VM| CTCK1
    VSDC -->|nghĩa vụ ký quỹ, VM| CTCK2
    CTCK1 -->|quản lý tài khoản, gọi ký quỹ| NĐT1
    CTCK2 --> NĐT2
```

Mô hình tài khoản ký quỹ: nhà đầu tư nộp ký quỹ vào tài khoản của thành viên bù trừ tại VSDC;
tài sản ký quỹ **tách biệt** khỏi tài sản của CTCK và khỏi tiểu khoản cơ sở.

## 3. Sản phẩm

### 3.1 Hợp đồng tương lai chỉ số VN30 (VN30F)

| Thuộc tính | Giá trị tham chiếu |
|---|---|
| Tài sản cơ sở | Chỉ số VN30 |
| Quy mô hợp đồng | `Giá hợp đồng × 100.000 VND` |
| Bước giá | 0,1 điểm chỉ số |
| Biên độ | ±7% so với giá thanh toán cuối ngày (DSP) hôm trước |
| Tháng đáo hạn | Tháng hiện tại, tháng kế tiếp, 2 tháng cuối 2 quý gần nhất (F1M, F2M, F1Q, F2Q) |
| Ngày giao dịch cuối cùng | Thứ Năm thứ ba của tháng đáo hạn |
| Phương thức thanh toán | Bằng tiền |
| Giá thanh toán cuối cùng | Giá trị đóng cửa chỉ số VN30 ngày giao dịch cuối cùng |

### 3.2 Hợp đồng tương lai trái phiếu Chính phủ (GB05F, GB10F)

| Thuộc tính | Giá trị tham chiếu |
|---|---|
| Tài sản cơ sở | TPCP kỳ hạn 5 năm / 10 năm (trái phiếu giả định, lãi suất danh nghĩa theo quy chế) |
| Phương thức thanh toán | **Chuyển giao vật chất** từ rổ trái phiếu giao nhận |
| Hệ số chuyển đổi | Do HNX/VSDC công bố cho từng mã trong rổ |
| Ghi chú hệ thống | Phải hỗ trợ quy trình thông báo giao nhận, chọn trái phiếu rẻ nhất để giao (CTD) |

## 4. Vòng đời vị thế

```mermaid
stateDiagram-v2
    [*] --> FLAT: Không có vị thế
    FLAT --> LONG: Mua mở vị thế
    FLAT --> SHORT: Bán mở vị thế
    LONG --> LONG: Mua thêm (tăng vị thế)
    LONG --> FLAT: Bán đóng toàn bộ
    LONG --> SHORT: Bán vượt số vị thế long (đảo chiều)
    SHORT --> SHORT: Bán thêm
    SHORT --> FLAT: Mua đóng toàn bộ
    SHORT --> LONG: Mua vượt số vị thế short
    LONG --> SETTLED: Đáo hạn - thanh toán bằng tiền
    SHORT --> SETTLED: Đáo hạn - thanh toán bằng tiền
    LONG --> FORCED_CLOSE: Đóng bắt buộc do vi phạm ký quỹ/giới hạn
    SHORT --> FORCED_CLOSE
    SETTLED --> [*]
    FORCED_CLOSE --> FLAT
```

**Quy tắc bù trừ vị thế:** vị thế được tính **ròng (net)** theo từng mã hợp đồng trong cùng một tài khoản.
Không tồn tại đồng thời long và short trên cùng mã hợp đồng trong cùng tài khoản.

## 5. Ký quỹ

### 5.1 Các loại ký quỹ

| Loại | Ký hiệu | Mô tả | Thời điểm |
|---|---|---|---|
| Ký quỹ ban đầu | IM | Số tiền tối thiểu để mở/duy trì vị thế | Khi đặt lệnh mở & liên tục trong ngày |
| Ký quỹ biến đổi | VM | Lãi/lỗ vị thế theo giá thị trường | Tính realtime, quyết toán theo DSP cuối ngày |
| Ký quỹ chuyển giao | DM | Áp dụng cho hợp đồng chuyển giao vật chất (TPCP) | Trước ngày giao nhận |
| Quỹ bù trừ | — | Thành viên bù trừ đóng góp vào VSDC | Theo yêu cầu VSDC |

### 5.2 Công thức

```
Giá trị hợp đồng       = Giá × Hệ số nhân × Số hợp đồng
IM yêu cầu             = Giá trị hợp đồng × Tỷ lệ ký quỹ ban đầu (theo mã hợp đồng, do VSDC công bố)
VM (long)              = (Giá hiện tại − Giá vào vị thế) × Hệ số nhân × Số hợp đồng
VM (short)             = (Giá vào vị thế − Giá hiện tại) × Hệ số nhân × Số hợp đồng
Giá trị tài sản ký quỹ = Tiền ký quỹ + Giá trị chứng khoán ký quỹ × tỷ lệ chiết khấu
Tỷ lệ sử dụng tài sản  = (IM yêu cầu + VM lỗ + phí phải trả) / Giá trị tài sản ký quỹ hợp lệ
```

### 5.3 Ngưỡng cảnh báo (tham chiếu — cấu hình theo chính sách công ty, chặt hơn VSDC)

| Tỷ lệ sử dụng tài sản ký quỹ | Trạng thái | Hành động |
|---|---|---|
| < 70% | An toàn | Giao dịch bình thường |
| 70% – < 80% | Cảnh báo sớm | Thông báo khách hàng, không chặn giao dịch |
| 80% – < 90% | Gọi ký quỹ | Yêu cầu bổ sung; chặn mở vị thế mới |
| 90% – < 100% | Nguy hiểm | Đóng vị thế bắt buộc một phần |
| ≥ 100% | Vi phạm | Đóng toàn bộ vị thế bắt buộc |

## 6. Luồng giao dịch phái sinh trong ngày

```mermaid
sequenceDiagram
    autonumber
    participant C as Khách hàng
    participant ORD as order-service
    participant DRISK as derivatives-risk-service
    participant POS as derivatives-position-service
    participant GW as gateway HNX phái sinh
    participant HNX
    participant VSDC

    C->>ORD: Đặt lệnh mua/bán hợp đồng
    ORD->>DRISK: Kiểm tra ký quỹ, giới hạn vị thế
    DRISK->>POS: Vị thế hiện tại + vị thế dự kiến sau lệnh
    DRISK-->>ORD: PASS / REJECT
    ORD->>GW: Gửi lệnh
    GW->>HNX: Lệnh phái sinh
    HNX-->>GW: Khớp lệnh
    GW-->>POS: Cập nhật vị thế (mở/đóng/đảo chiều)
    POS->>DRISK: Tính lại IM, VM, tỷ lệ sử dụng
    DRISK-->>C: Cảnh báo nếu chạm ngưỡng
    Note over VSDC: Cuối ngày
    VSDC-->>POS: File vị thế & ký quỹ cuối ngày
    POS->>POS: Đối soát; xử lý sai lệch
```

## 7. Quy trình cuối ngày (EOD) phái sinh

| Bước | Hoạt động | Thời điểm tham chiếu |
|---|---|---|
| 1 | Nhận giá thanh toán cuối ngày (DSP) từ HNX/VSDC | Sau 15:00 |
| 2 | Tính lãi/lỗ vị thế theo DSP cho từng tài khoản | |
| 3 | Đối chiếu vị thế mở với file của VSDC | 0 sai lệch bắt buộc |
| 4 | Tính lại IM yêu cầu theo DSP và tỷ lệ ký quỹ mới | |
| 5 | Xác định nghĩa vụ nộp/được nhận VM | |
| 6 | Tính phí giao dịch, phí quản lý vị thế, phí quản lý tài sản ký quỹ | |
| 7 | Sinh thông báo gọi ký quỹ cho tài khoản thiếu | Trước giờ quy định sáng hôm sau |
| 8 | Thực hiện chuyển tiền VM với VSDC | Theo lịch VSDC |
| 9 | Sinh sao kê, xác nhận giao dịch cho khách hàng | |

**Nguyên tắc:** khách hàng lãi được ghi có tiền vào ngày làm việc kế tiếp; khách hàng lỗ bị ghi nợ ngay
và phải đảm bảo đủ tài sản ký quỹ trước giờ quy định sáng hôm sau, nếu không sẽ bị đóng vị thế bắt buộc.

## 8. Giới hạn vị thế

| Đối tượng | Giới hạn tham chiếu (VN30F) |
|---|---|
| Nhà đầu tư cá nhân | 5.000 hợp đồng |
| Nhà đầu tư tổ chức | 10.000 hợp đồng |
| Nhà đầu tư chứng khoán chuyên nghiệp | 20.000 hợp đồng |

**Quy tắc kiểm soát:**
- Tính trên **vị thế ròng** của tất cả các mã hợp đồng cùng loại tài sản cơ sở.
- Kiểm tra tại pre-trade: `|vị thế ròng dự kiến sau khi lệnh khớp toàn bộ| ≤ giới hạn`.
- Vượt giới hạn (do biến động hoặc thay đổi quy định) ⇒ chỉ cho phép lệnh **đóng** vị thế.
- Cảnh báo ở mức 80% và 90% giới hạn.

## 9. Đáo hạn hợp đồng

```mermaid
flowchart LR
    A[Ngày giao dịch cuối cùng<br/>Thứ Năm thứ 3 của tháng] --> B[Phiên ATC xác định<br/>giá đóng cửa VN30]
    B --> C[Giá thanh toán cuối cùng FSP]
    C --> D[Tính lãi/lỗ đáo hạn<br/>= FSP − giá vào vị thế × hệ số nhân × số HĐ]
    D --> E[Đóng toàn bộ vị thế mã đáo hạn]
    E --> F[Thanh toán tiền T+1]
    E --> G[Giải phóng ký quỹ IM của mã đáo hạn]
```

**Hỗ trợ khách hàng:** trước ngày đáo hạn 3 phiên, hệ thống gửi cảnh báo và gợi ý chuyển vị thế
(roll-over) sang tháng kế tiếp; không tự động roll-over nếu khách hàng không yêu cầu.

## 10. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-DER-01 | Chỉ khách hàng đã mở tài khoản phái sinh, ký cam kết hiểu rủi ro mới được giao dịch |
| BR-DER-02 | Tài sản ký quỹ phái sinh tách biệt hoàn toàn với tiểu khoản cơ sở; chuyển tiền giữa hai bên phải là giao dịch tường minh của khách hàng |
| BR-DER-03 | Tỷ lệ ký quỹ bằng tiền phải đạt mức tối thiểu do VSDC quy định; chứng khoán ký quỹ chỉ trong danh mục được chấp nhận và có chiết khấu |
| BR-DER-04 | Pre-trade phải kiểm tra: ký quỹ đủ cho vị thế dự kiến, giới hạn vị thế, trạng thái tài khoản, biên độ giá, bước giá |
| BR-DER-05 | Vị thế tính ròng theo mã hợp đồng; lệnh đóng vị thế được ưu tiên kiểm tra nhẹ hơn lệnh mở |
| BR-DER-06 | MtM phải chạy liên tục trong phiên với giá gần nhất; quyết toán chính thức theo DSP |
| BR-DER-07 | Vi phạm ngưỡng ký quỹ ⇒ thông báo ngay qua tối thiểu 2 kênh và lưu bằng chứng |
| BR-DER-08 | Đóng vị thế bắt buộc theo nguyên tắc: đóng mã có mức lỗ lớn nhất/thanh khoản cao nhất trước, chỉ đóng đủ để về ngưỡng an toàn + biên |
| BR-DER-09 | Đối soát vị thế và ký quỹ với VSDC phải khớp 100% mỗi ngày; sai lệch là sự cố mức nghiêm trọng |
| BR-DER-10 | Ngày đáo hạn, chặn mở vị thế mới trên mã đáo hạn sau thời điểm cấu hình; chỉ cho phép đóng |
| BR-DER-11 | Hệ thống phải lưu lịch sử đầy đủ: giá vào vị thế, mọi lần MtM, mọi lần gọi ký quỹ, mọi lần đóng bắt buộc |
| BR-DER-12 | Khi khách hàng lỗ vượt tài sản ký quỹ, ghi nhận công nợ phải thu và khởi động quy trình thu hồi |

## 11. Ví dụ tính toán

Khách hàng mở **long 5 hợp đồng VN30F** tại giá 1.320,0 điểm. Tỷ lệ ký quỹ ban đầu 17%.

```
Giá trị hợp đồng = 1.320,0 × 100.000 × 5 = 660.000.000 đ
IM yêu cầu       = 660.000.000 × 17%      = 112.200.000 đ
```

Cuối ngày, DSP = 1.305,0 điểm:

```
VM = (1.305,0 − 1.320,0) × 100.000 × 5 = −7.500.000 đ   (lỗ, phải nộp)
```

Giả sử tài sản ký quỹ hợp lệ của khách là 130.000.000 đ:

```
Sau khi trừ lỗ: 130.000.000 − 7.500.000 = 122.500.000 đ
IM yêu cầu mới = 1.305,0 × 100.000 × 5 × 17% = 110.925.000 đ
Tỷ lệ sử dụng  = 110.925.000 / 122.500.000 ≈ 90,6%  →  Vùng nguy hiểm, đóng vị thế bắt buộc một phần
```

Để đưa tỷ lệ về 80%, khách cần tài sản ký quỹ `110.925.000 / 0,8 ≈ 138.656.250 đ`, tức **bổ sung ~16,16 triệu đồng**,
hoặc đóng bớt vị thế tương ứng.
