# 01. Legal Baseline — Bộ văn bản pháp lý nền tảng của hệ thống

> **Trạng thái:** In Review · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Mốc rà soát hiệu lực:** **18/09/2026**
> **Chịu trách nhiệm:** Bộ phận Tuân thủ – Pháp chế (chủ trì) · BA Lead · Solution Architect

## 1. Nguyên tắc chọn văn bản đưa vào baseline

Baseline này **không phải danh mục văn bản pháp luật đầy đủ**. Đây là tập tối thiểu mà đội xây dựng hệ
thống phải đọc và chuyển hóa thành business rule. Nguyên tắc lọc:

1. **Không liệt kê lại toàn bộ văn bản sửa đổi cũ** nếu đã có văn bản hợp nhất mới.
2. **Chưa có văn bản hợp nhất ⇒ giữ cả văn bản gốc + văn bản sửa đổi mới nhất**, vì hệ thống cần biết
   chính xác điều khoản hiện hành.
3. Tách theo tầng: **Luật nền tảng / Giao dịch / Bù trừ – Thanh toán / Quy chế Sở – VSDC / Giám sát**.
4. Ưu tiên văn bản có khả năng tạo thành **business rule hoặc API rule** trong hệ thống.

> ⚠️ **Lưu ý pháp lý quan trọng:** văn bản hợp nhất (VBHN) giúp đọc "luật hiện hành" thuận tiện hơn
> nhưng **không thay thế văn bản gốc và văn bản sửa đổi về mặt pháp lý**. Vì vậy repository lưu
> **cả bản hợp nhất để đọc** và **văn bản gốc/sửa đổi để audit**. Xem
> [`03-cau-truc-luu-tru-van-ban.md`](03-cau-truc-luu-tru-van-ban.md).

## 2. Bảng master — bộ văn bản dùng để xây hệ thống

| # | Tầng | Văn bản hiện dùng | Trạng thái đến 18/09/2026 | Phạm vi trong hệ thống | Mức quan trọng |
|---|---|---|---|---|---|
| 1 | **Luật** | **24/VBHN-VPQH — Luật Chứng khoán** | Hiện hành; hợp nhất Luật 54/2019 + Luật 56/2024 | Khung pháp lý tổng thể | ★★★★★ |
| 2 | **NĐ — Cơ sở** | **NĐ 155/2020/NĐ-CP + NĐ 245/2025/NĐ-CP** | 155 được sửa bởi 245/2025 | Niêm yết, đăng ký giao dịch, CTCK, nhà đầu tư, tổ chức thị trường | ★★★★ |
| 3 | **NĐ — Phái sinh** | **16/VBHN-BTC ngày 13/05/2026** | Bản hợp nhất mới nhất | Toàn bộ CKPS: HĐTL, thành viên, giao dịch, bù trừ, ký quỹ | ★★★★★ |
| 4 | **TT — Giao dịch cơ sở** | **TT 120/2020/TT-BTC + TT 68/2024 + TT 08/2026** | TT120 đã được sửa năm 2024 và 2026 | Quy tắc giao dịch cổ phiếu, CCQ, trái phiếu, CW | ★★★★★ |
| 5 | **TT — Lưu ký / bù trừ** | **45/VBHN-BTC ngày 28/10/2025** | Bản hợp nhất mới nhất | Đăng ký, lưu ký, bù trừ, thanh toán | ★★★★★ |
| 6 | **TT — Phái sinh** | **43/VBHN-BTC ngày 28/10/2025** | Bản hợp nhất mới nhất (hợp nhất TT 58/2021 + TT 14/2025) | Giao dịch + bù trừ + thanh toán CKPS | ★★★★★ |
| 7 | **TT — CTCK** | **42/VBHN-BTC ngày 28/10/2025** | Bản hợp nhất mới nhất | Hoạt động CTCK, tài khoản, quản trị rủi ro | ★★★★ |
| 8 | **TT — Giám sát giao dịch** | **13/VBHN-BTC ngày 22/04/2026** | Bản hợp nhất mới nhất | Surveillance, phát hiện giao dịch bất thường | ★★★★ |
| 9 | **TT — Lộ trình thị trường** | **12/VBHN-BTC ngày 22/04/2026** | Bản hợp nhất mới nhất | Kiến trúc VNX / HOSE / HNX và thị trường phái sinh | ★★★ |
| 10 | **VSDC — Cơ sở** | **QĐ 39/QĐ-HĐTV ngày 29/04/2025** | Quy chế hiện hành được VSDC dẫn chiếu | Bù trừ & thanh toán thị trường cơ sở | ★★★★★ |
| 11 | **VSDC — Phái sinh** | **QĐ 26/QĐ-HĐTV ngày 16/04/2025** | Quy chế hiện hành | Bù trừ & thanh toán CKPS | ★★★★★ |
| 12 | **VSDC — TVBT phái sinh** | **QĐ 27/QĐ-HĐTV ngày 16/04/2025** | Quy chế hiện hành | Thành viên bù trừ, kết nối, nghĩa vụ | ★★★★ |
| 13 | **VSDC — Quỹ bù trừ** | **QĐ 28/QĐ-HĐTV ngày 16/04/2025** | Quy chế hiện hành | Default fund / clearing fund | ★★★★ |
| 14 | **VNX / HNX — giao dịch** | **Quy chế giao dịch hiện hành của HNX/VNX** | Phải lấy bản đang hiệu lực trực tiếp từ HNX/VNX | Matching engine, session, order type, trading rule | ★★★★★ |
| 15 | **VSDC — sản phẩm CKPS** | Thông báo/danh mục HĐTL + tỷ lệ ký quỹ hiện hành | Thay đổi định kỳ | Contract master, margin parameter | ★★★★★ |

### Ghi chú bổ sung

- **QĐ 25/QĐ-HĐTV (2025)** — thanh toán công cụ nợ; thuộc bộ quy chế VSDC ban hành năm 2025 chuẩn bị cho
  hệ thống CNTT KRX, cùng nhóm với QĐ 26, QĐ 27, QĐ 28. Lưu khi hệ thống mở rộng sang trái phiếu.
- Nhóm văn bản phòng chống rửa tiền và bảo vệ dữ liệu cá nhân **không nằm trong baseline giao dịch** nhưng
  vẫn bắt buộc với miền Customer/Compliance — xem [`../01-nghiep-vu/11-bao-cao-tuan-thu.md`](../01-nghiep-vu/11-bao-cao-tuan-thu.md).

## 3. Core Legal Baseline theo thị trường

### 3.1 Thị trường cơ sở

```text
24/VBHN-VPQH  (Luật Chứng khoán)
       ↓
NĐ 155/2020  +  NĐ 245/2025
       ↓
TT 120/2020  +  TT 68/2024  +  TT 08/2026
       ↓
45/VBHN-BTC  (đăng ký, lưu ký, bù trừ, thanh toán)
       ↓
QĐ 39/QĐ-HĐTV  (VSDC — bù trừ & thanh toán cơ sở)
       ↓
Quy chế giao dịch VNX / HOSE / HNX
```

### 3.2 Thị trường phái sinh

```text
24/VBHN-VPQH  (Luật Chứng khoán)
       ↓
16/VBHN-BTC  (Nghị định về CKPS và thị trường CKPS)
       ↓
43/VBHN-BTC  (Thông tư hướng dẫn CKPS)
       ↓
45/VBHN-BTC  (đăng ký, lưu ký, bù trừ, thanh toán)
       ↓
QĐ 26/QĐ-HĐTV  (VSDC — bù trừ & thanh toán CKPS)
       ↓
QĐ 27/QĐ-HĐTV  (VSDC — thành viên bù trừ CKPS)
       ↓
QĐ 28/QĐ-HĐTV  (VSDC — Quỹ bù trừ CKPS)
       ↓
Quy chế giao dịch HNX / VNX
```

```mermaid
flowchart TB
    L[24/VBHN-VPQH<br/>Luật Chứng khoán]
    L --> ND1[NĐ 155/2020 + NĐ 245/2025<br/>Cơ sở]
    L --> ND2[16/VBHN-BTC<br/>Phái sinh]
    ND1 --> TT1[TT 120/2020 + TT 68/2024 + TT 08/2026<br/>Giao dịch cơ sở]
    ND2 --> TT2[43/VBHN-BTC<br/>Giao dịch + bù trừ CKPS]
    TT1 --> TT3[45/VBHN-BTC<br/>Đăng ký, lưu ký, bù trừ, thanh toán]
    TT2 --> TT3
    TT3 --> V1[QĐ 39 VSDC<br/>Cơ sở]
    TT3 --> V2[QĐ 26 VSDC<br/>Phái sinh]
    V2 --> V3[QĐ 27 VSDC<br/>Thành viên bù trừ]
    V2 --> V4[QĐ 28 VSDC<br/>Quỹ bù trừ]
    V1 --> EX[Quy chế giao dịch<br/>VNX / HOSE / HNX]
    V2 --> EX
    EX --> OP[Tham số vận hành<br/>margin, contract, limit, calendar]
```

## 4. Bảng ưu tiên đọc cho đội xây hệ thống

| Ưu tiên | Tài liệu | Đội cần đọc |
|---|---|---|
| **P0** | 24/VBHN-VPQH | BA / Legal / Architecture |
| **P0** | 16/VBHN-BTC — CKPS (Nghị định) | BA + Derivatives |
| **P0** | 43/VBHN-BTC — CKPS (Thông tư) | Derivatives / Trading |
| **P0** | TT 120/2020 + TT 68/2024 + TT 08/2026 | Core Trading |
| **P0** | 45/VBHN-BTC | Clearing |
| **P0** | QĐ 26/QĐ-HĐTV (VSDC) | Derivatives Clearing |
| **P0** | QĐ 39/QĐ-HĐTV (VSDC) | Cash Equity Clearing |
| **P0** | Quy chế giao dịch HNX / VNX | Matching Engine / Gateway |
| **P1** | QĐ 27/QĐ-HĐTV (VSDC) | Clearing Membership |
| **P1** | QĐ 28/QĐ-HĐTV (VSDC) | Risk / Default Management |
| **P1** | 13/VBHN-BTC — Giám sát giao dịch | Surveillance |
| **P1** | 42/VBHN-BTC — CTCK | Broker / OMS / Risk |
| **P2** | 12/VBHN-BTC — Lộ trình thị trường | Architecture / Market Structure |

## 5. Điểm nhấn kỹ thuật rút ra từ baseline

### 5.1 Phái sinh: 43/VBHN-BTC là chưa đủ để xây clearing engine

43/VBHN-BTC xác định phạm vi: hoạt động giao dịch, bù trừ, thanh toán, HĐTL chỉ số, HĐTL trái phiếu
Chính phủ, hoạt động của thành viên Sở, VSDC, thành viên giao dịch, thành viên bù trừ và nhà đầu tư.
Nhưng **các quy tắc vận hành cụ thể của clearing engine nằm ở QĐ 26/QĐ-HĐTV của VSDC** — phải đọc ghép.

### 5.2 Hai mô hình settlement engine hoàn toàn khác nhau

**HĐTL chỉ số — thanh toán bằng tiền:**

```text
Daily P/L  →  Cash settlement  →  T+1
```

```text
Final trading day  →  Final P/L  →  Cash settlement  →  T+1
```

**HĐTL trái phiếu Chính phủ — chuyển giao vật chất:**

```text
Physical delivery  →  DVP  →  E+3
```

> Đây là **khác biệt kiến trúc lớn nhất** trong settlement engine phái sinh: hai nhánh xử lý riêng biệt,
> không dùng chung luồng. Nhánh TPCP cần thêm: rổ trái phiếu giao nhận, hệ số chuyển đổi, quy trình
> thông báo giao nhận, xác định trái phiếu rẻ nhất để giao (CTD). Xem
> [`../01-nghiep-vu/07-giao-dich-phai-sinh.md`](../01-nghiep-vu/07-giao-dich-phai-sinh.md) và
> [`../01-nghiep-vu/08-bu-tru-thanh-toan.md`](../01-nghiep-vu/08-bu-tru-thanh-toan.md).

### 5.3 Margin và thông số sản phẩm thay đổi bằng thông báo vận hành

VSDC ban hành thông báo riêng, có hiệu lực theo ngày, cho: tỷ lệ ký quỹ ban đầu, danh mục HĐTL, danh sách
hợp đồng hiệu lực, danh sách TPCP có thể chuyển giao. Ví dụ: ngày **18/09/2026** VSDC có thông báo mới về
danh mục HĐTL VN30/VN100 và tỷ lệ ký quỹ ban đầu có hiệu lực cùng ngày.

⇒ **Không hardcode tham số vào mã nguồn.** Chi tiết mô hình tham số:
[`02-phan-lop-rule-va-parameter.md`](02-phan-lop-rule-va-parameter.md).

### 5.4 Thị trường cơ sở cũng phải thiết kế theo effective-date

TT 120/2020 đã được sửa bởi TT 68/2024 và tiếp tục được TT 08/2026 sửa đổi. Loại lệnh, phiên giao dịch
và điều kiện áp dụng **không phải hằng số** — chúng có vòng đời hiệu lực. Điều này đặc biệt quan trọng khi
cần **replay historical trading** (tái hiện giao dịch quá khứ phục vụ điều tra, đối soát, kiểm toán).

## 6. Nguồn tra cứu chính thức

| Nguồn | Dùng để |
|---|---|
| Cơ sở dữ liệu quốc gia về văn bản pháp luật (vbpl.vn) | Tra trạng thái hiệu lực, quan hệ sửa đổi/thay thế |
| Công báo điện tử (congbao.chinhphu.vn) | Bản gốc có giá trị công bố; tải văn bản hợp nhất |
| Cổng thông tin điện tử Chính phủ (vanban.chinhphu.vn) | Văn bản hợp nhất của Bộ Tài chính |
| VSDC (vsdc.vn) | Quy chế bù trừ – thanh toán, thông báo sản phẩm, tỷ lệ ký quỹ |
| HNX / HOSE / VNX | Quy chế giao dịch, thông báo sản phẩm, lịch giao dịch |
| UBCKNN (ssc.gov.vn) | Hướng dẫn, thông báo của cơ quan quản lý |

> **Quy trình xác minh bắt buộc:** trước mỗi baseline phát hành, Bộ phận Tuân thủ tải lại văn bản từ
> nguồn chính thức, đối chiếu số hiệu – ngày ban hành – trạng thái hiệu lực, và ký xác nhận vào
> [`05-nhat-ky-ra-soat.md`](05-nhat-ky-ra-soat.md). Thông tin trong tài liệu này là **ảnh chụp tại
> thời điểm rà soát**, không phải nguồn pháp lý.

## 7. Cảnh báo dành cho đội phát triển

1. **Không lấy file PDF làm nguồn cho business logic.** PDF là bằng chứng; nguồn cho hệ thống là bảng
   rule và bảng parameter đã được phiên bản hóa.
2. **Không đọc mỗi văn bản hợp nhất rồi code.** Khi cần chứng minh tính đúng đắn với thanh tra, phải
   dẫn chiếu được điều khoản trong văn bản gốc/sửa đổi.
3. **Không giả định tham số ổn định.** Tỷ lệ ký quỹ, danh mục hợp đồng, giới hạn vị thế thay đổi bằng
   thông báo vận hành, không cần chờ Thông tư mới.
4. **Mọi rule phải có `source_document` và `source_article`.** Rule không truy được nguồn là rule không
   được phép đưa vào production.
