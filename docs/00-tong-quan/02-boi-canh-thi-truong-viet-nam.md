# 02. Bối cảnh thị trường chứng khoán Việt Nam

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA Lead / Chuyên gia nghiệp vụ
>
> ⚠️ **Toàn bộ tham số trong tài liệu này phải được cấu hình động trong hệ thống**, không hardcode.
> Trước mỗi đợt phát hành, đối chiếu lại quy chế hiện hành của HOSE/HNX/VSDC.

## 1. Cấu trúc thị trường

```mermaid
flowchart TB
    SSC[UBCKNN<br/>quản lý nhà nước] --> VNX[Sở GDCK Việt Nam - VNX]
    VNX --> HOSE[HOSE<br/>cổ phiếu, ETF, CW, TP]
    VNX --> HNX[HNX<br/>cổ phiếu, TPCP, UPCoM,<br/>toàn bộ phái sinh]
    SSC --> VSDC[VSDC<br/>đăng ký, lưu ký, bù trừ, thanh toán<br/>CCP cho phái sinh]
    VSDC --> BANK[Ngân hàng thanh toán]
    HOSE --- SC[Công ty chứng khoán<br/>thành viên GD / thành viên bù trừ]
    HNX --- SC
    VSDC --- SC
    SC --- INV[Nhà đầu tư cá nhân / tổ chức / nước ngoài]
```

- **HOSE**: cổ phiếu niêm yết chuẩn cao, ETF, chứng quyền có bảo đảm, trái phiếu doanh nghiệp niêm yết.
- **HNX**: cổ phiếu niêm yết, trái phiếu Chính phủ, thị trường UPCoM, và **toàn bộ chứng khoán phái sinh**.
- **VSDC**: đăng ký chứng khoán, lưu ký, bù trừ và thanh toán; đóng vai trò **đối tác bù trừ trung tâm (CCP)** cho thị trường phái sinh.
- **Hệ thống công nghệ KRX**: từ 2025 vận hành cho thị trường cơ sở, thay đổi giao thức kết nối, cơ chế khớp lệnh và một số nghiệp vụ so với hệ thống cũ. Thiết kế tích hợp phải **tách biệt lớp adapter theo sàn** để hấp thụ thay đổi.

## 2. Lịch phiên giao dịch (tham chiếu)

### 2.1 Thị trường cơ sở

| Sàn | Phiên | Khung giờ | Loại lệnh chấp nhận |
|---|---|---|---|
| **HOSE** | Khớp lệnh định kỳ mở cửa | 09:00 – 09:15 | ATO, LO |
| | Khớp lệnh liên tục sáng | 09:15 – 11:30 | LO, MP |
| | Nghỉ trưa | 11:30 – 13:00 | — |
| | Khớp lệnh liên tục chiều | 13:00 – 14:30 | LO, MP |
| | Khớp lệnh định kỳ đóng cửa | 14:30 – 14:45 | ATC, LO |
| | Thỏa thuận | 09:00 – 15:00 | PT |
| **HNX** | Khớp lệnh liên tục sáng | 09:00 – 11:30 | LO, MTL, MOK, MAK |
| | Khớp lệnh liên tục chiều | 13:00 – 14:30 | LO, MTL, MOK, MAK |
| | Khớp lệnh định kỳ đóng cửa | 14:30 – 14:45 | ATC, LO |
| | Khớp lệnh sau giờ | 14:45 – 15:00 | PLO |
| **UPCoM** | Khớp lệnh liên tục | 09:00 – 11:30, 13:00 – 15:00 | LO |

### 2.2 Thị trường phái sinh (HNX)

| Phiên | Khung giờ | Ghi chú |
|---|---|---|
| Khớp lệnh định kỳ mở cửa | 08:45 – 09:00 | Mở sớm 15 phút so với cơ sở |
| Khớp lệnh liên tục sáng | 09:00 – 11:30 | |
| Nghỉ trưa | 11:30 – 13:00 | |
| Khớp lệnh liên tục chiều | 13:00 – 14:30 | |
| Khớp lệnh định kỳ đóng cửa | 14:30 – 14:45 | Xác định giá đóng cửa |

## 3. Quy tắc giá & khối lượng (tham chiếu)

### 3.1 Biên độ dao động giá — cơ sở

| Sàn | Biên độ thường ngày | Ngày giao dịch đầu tiên / sau tạm ngừng ≥ 25 phiên |
|---|---|---|
| HOSE | ±7% | ±20% |
| HNX | ±10% | ±30% |
| UPCoM | ±15% | ±40% |

Cổ phiếu trong ngày giao dịch không hưởng quyền: giá tham chiếu được điều chỉnh theo sự kiện quyền
(xem [`../01-nghiep-vu/09-quyen-so-huu-corporate-action.md`](../01-nghiep-vu/09-quyen-so-huu-corporate-action.md)).

### 3.2 Bước giá (tick size) — cổ phiếu

| Sàn | Mức giá | Bước giá |
|---|---|---|
| HOSE | < 10.000 đ | 10 đ |
| HOSE | 10.000 – 49.950 đ | 50 đ |
| HOSE | ≥ 50.000 đ | 100 đ |
| HNX | Mọi mức giá | 100 đ |
| UPCoM | Mọi mức giá | 100 đ |

### 3.3 Lô giao dịch

| Loại | HOSE | HNX | UPCoM |
|---|---|---|---|
| Lô chẵn (khớp lệnh) | 100 CP | 100 CP | 100 CP |
| Lô lẻ | 1 – 99 CP, giao dịch riêng | 1 – 99 CP | 1 – 99 CP |
| Khối lượng tối đa 1 lệnh LO | 500.000 CP | 1.000.000 CP | 1.000.000 CP |
| Ngưỡng giao dịch thỏa thuận | Theo quy chế từng sàn | | |

### 3.4 Đặc tả hợp đồng tương lai chỉ số VN30

| Thuộc tính | Giá trị tham chiếu |
|---|---|
| Tài sản cơ sở | Chỉ số VN30 |
| Mã hợp đồng | `VN30F<YYMM>`; bốn tháng đáo hạn: tháng hiện tại, tháng kế tiếp, 2 tháng cuối 2 quý gần nhất |
| Hệ số nhân | 100.000 VND / điểm chỉ số |
| Bước giá | 0,1 điểm (≈ 10.000 VND) |
| Biên độ | ±7% so với giá thanh toán cuối ngày liền trước |
| Ngày giao dịch cuối cùng | Thứ Năm thứ ba của tháng đáo hạn |
| Phương thức thanh toán | Bằng tiền (cash settlement) |
| Giá thanh toán cuối cùng (FSP) | Giá trị chỉ số VN30 đóng cửa ngày giao dịch cuối cùng |
| Giới hạn vị thế (tham chiếu) | Cá nhân 5.000 HĐ · Tổ chức 10.000 HĐ · NĐT chuyên nghiệp 20.000 HĐ |

Hợp đồng tương lai TPCP (5 năm, 10 năm) giao dịch trên HNX, **chuyển giao vật chất**, quy mô hợp đồng
và rổ trái phiếu giao nhận theo quy chế riêng — xem [`../01-nghiep-vu/07-giao-dich-phai-sinh.md`](../01-nghiep-vu/07-giao-dich-phai-sinh.md).

## 4. Chu kỳ thanh toán

| Thị trường | Nghĩa vụ | Chu kỳ |
|---|---|---|
| Cổ phiếu, CCQ, CW (cơ sở) | Tiền và chứng khoán | **T+2**, tài sản về tài khoản trong ngày T+2 |
| Trái phiếu Chính phủ | Tiền và chứng khoán | T+1 |
| Phái sinh — ký quỹ biến đổi (VM) | Tiền | **Hằng ngày (T+0 tính toán, T+1 chuyển tiền)** |
| Phái sinh — đáo hạn VN30F | Tiền | T+1 sau ngày đáo hạn |

**Non-Prefunding (NPF):** cơ chế cho phép nhà đầu tư tổ chức nước ngoài đặt lệnh mua cổ phiếu không
yêu cầu đủ 100% tiền tại thời điểm đặt lệnh; CTCK đánh giá rủi ro và chịu trách nhiệm thanh toán.
Hệ thống phải hỗ trợ: hạn mức NPF theo khách hàng, theo dõi nghĩa vụ thanh toán, và xử lý trường hợp
khách hàng thiếu tiền tại ngày T+2 (chuyển sang tài khoản tự doanh của CTCK).

## 5. Khung pháp lý cần tuân thủ

> 📌 **Bộ văn bản chính thức đang áp dụng (Legal Baseline) nằm tại
> [`../10-phap-ly/01-legal-baseline.md`](../10-phap-ly/01-legal-baseline.md)** — đã lọc theo nguyên tắc
> "ưu tiên văn bản hợp nhất mới nhất, giữ văn bản gốc + sửa đổi khi chưa hợp nhất", có mức ưu tiên đọc
> P0/P1/P2 cho từng đội. Bảng dưới đây chỉ là **bản đồ tra cứu theo chủ đề**, không thay thế baseline.

| Văn bản | Nội dung liên quan |
|---|---|
| Luật Chứng khoán 54/2019/QH14 | Khung pháp lý tổng thể |
| Nghị định 155/2020/NĐ-CP | Hướng dẫn Luật Chứng khoán |
| Nghị định 158/2020/NĐ-CP | Chứng khoán phái sinh & thị trường CKPS |
| Thông tư 121/2020/TT-BTC | Tổ chức và hoạt động công ty chứng khoán |
| Thông tư 120/2020/TT-BTC | Giao dịch cổ phiếu, chứng chỉ quỹ, trái phiếu, CW |
| Thông tư 119/2020/TT-BTC | Đăng ký, lưu ký, bù trừ và thanh toán giao dịch |
| Thông tư 58/2021/TT-BTC | Hướng dẫn về chứng khoán phái sinh |
| Thông tư 96/2020/TT-BTC | Công bố thông tin trên thị trường chứng khoán |
| Thông tư 68/2024/TT-BTC | Giao dịch không yêu cầu ký quỹ đủ 100% (NPF) cho NĐTNN |
| Quy chế giao dịch của HOSE / HNX | Loại lệnh, phiên, biên độ, bước giá |
| Quy chế bù trừ – thanh toán của VSDC | Ký quỹ, vị thế, quỹ bù trừ, xử lý mất khả năng thanh toán |
| Luật Phòng, chống rửa tiền 14/2022/QH15 + NĐ 19/2023/NĐ-CP | KYC, sàng lọc, báo cáo giao dịch đáng ngờ |
| Luật An toàn thông tin mạng, Nghị định 13/2023/NĐ-CP | Bảo vệ dữ liệu cá nhân |

> Danh sách này là *bản đồ tra cứu theo chủ đề*, không thay thế ý kiến pháp lý và không thay thế
> [Legal Baseline](../10-phap-ly/01-legal-baseline.md). Nhiều văn bản trong bảng đã có **bản hợp nhất
> mới hơn** (ví dụ: Luật Chứng khoán → 24/VBHN-VPQH; NĐ 158/2020 → 16/VBHN-BTC; TT 58/2021 → 43/VBHN-BTC;
> TT 119/2020 → 45/VBHN-BTC; TT 121/2020 → 42/VBHN-BTC). Bộ phận Tuân thủ chịu trách nhiệm rà soát hiệu
> lực trước mỗi baseline — xem [`../10-phap-ly/05-nhat-ky-ra-soat.md`](../10-phap-ly/05-nhat-ky-ra-soat.md).

## 6. Hàm ý thiết kế rút ra

| Đặc thù thị trường | Hàm ý thiết kế |
|---|---|
| Nhiều sàn, nhiều quy tắc khác nhau | Tách `Market Rule Engine` theo sàn, nạp cấu hình theo ngày hiệu lực |
| Hệ thống sàn thay đổi (KRX) | Adapter theo sàn, anti-corruption layer, hợp đồng nội bộ ổn định |
| Phiên định kỳ ATO/ATC | Máy trạng thái phiên (session state machine) điều khiển validation lệnh |
| T+2 và chứng khoán chờ về | Mô hình số dư đa trạng thái: khả dụng / chờ về / phong tỏa |
| CCP cho phái sinh | Tính ký quỹ theo danh mục, đối soát vị thế hằng ngày với VSDC |
| Giới hạn vị thế & room ngoại | Pre-trade check bắt buộc, cập nhật room theo thời gian thực |
| Báo cáo định kỳ cho cơ quan quản lý | Data warehouse + bộ sinh báo cáo có kiểm tra tính toàn vẹn |
