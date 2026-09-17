# 03. Cấu trúc lưu trữ văn bản pháp lý trong repository

> **Trạng thái:** In Review · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Bộ phận Tuân thủ – Pháp chế · Solution Architect

## 1. Vị trí

Văn bản gốc (PDF) được lưu ở thư mục [`/legal`](../../legal/) tại gốc repository, **tách khỏi `/docs`**:
`/docs` là tài liệu do đội dự án viết, `/legal` là bản sao văn bản do cơ quan có thẩm quyền ban hành.

## 2. Cây thư mục

```text
/legal
│
├── 01_Law
│   └── 24_VBHN_VPQH_Luat_Chung_Khoan.pdf
│
├── 02_Decree
│   ├── 155_2020_NDCP.pdf
│   ├── 245_2025_NDCP.pdf
│   └── 16_VBHN_BTC_CKPS_2026.pdf
│
├── 03_Circular
│   ├── 120_2020_68_2024_08_2026_CoSo
│   ├── 45_VBHN_BTC_BuTru_ThanhToan
│   ├── 43_VBHN_BTC_PhaiSinh
│   └── 42_VBHN_BTC_CTCK
│
├── 04_Surveillance
│   └── 13_VBHN_BTC_2026
│
├── 05_VSDC
│   ├── QD39_2025_CoSo
│   ├── QD26_2025_PhaiSinh
│   ├── QD27_2025_ThanhVienBuTru
│   └── QD28_2025_QuyBuTru
│
├── 06_Exchange
│   ├── VNX
│   ├── HOSE
│   └── HNX
│
└── 07_Operational_Parameters
    ├── Contract
    ├── Margin
    ├── PriceLimit
    ├── PositionLimit
    ├── TradingSession
    └── TradingCalendar
```

## 3. Nguyên tắc lưu trữ

### 3.1 Lưu cả bản hợp nhất và bản gốc/sửa đổi

Văn bản hợp nhất **không thay thế** văn bản gốc và văn bản sửa đổi về mặt pháp lý — chính Công báo ghi
rõ điều này (ví dụ: 43/VBHN-BTC không thay thế TT 58/2021 và TT 14/2025). Vì vậy mỗi thư mục chứa:

| File | Vai trò |
|---|---|
| `*_VBHN_*.pdf` | **Bản để đọc** — đội dự án dùng hằng ngày |
| `*_goc.pdf`, `*_sua_doi_*.pdf` | **Bản để audit** — dẫn chiếu khi làm việc với thanh tra |
| `README.md` | Metadata + lịch sử sửa đổi + ánh xạ sang rule |

### 3.2 Metadata bắt buộc cho mỗi văn bản

Mỗi thư mục văn bản có `README.md` theo khuôn:

```markdown
# <Số hiệu> — <Tên văn bản>

| Thuộc tính | Giá trị |
|---|---|
| Số hiệu | |
| Cơ quan ban hành | |
| Ngày ban hành | |
| Ngày có hiệu lực | |
| Trạng thái | Còn hiệu lực / Hết hiệu lực một phần / Hết hiệu lực |
| Văn bản được hợp nhất | |
| Văn bản sửa đổi / thay thế | |
| Nguồn tải | URL nguồn chính thức |
| Ngày tải | |
| Người tải & xác minh | |
| SHA-256 của file | |

## Rule sinh ra từ văn bản này
| Rule ID | Điều/khoản | Nhóm rule | Dịch vụ tiêu thụ |
|---|---|---|---|
```

### 3.3 Toàn vẹn file

- Ghi `SHA-256` của mỗi file PDF trong `README.md` của thư mục.
- Không sửa nội dung file đã tải; cần bản mới thì thêm file mới, không ghi đè.
- File lớn (> 50 MB) dùng Git LFS hoặc lưu ở object storage kèm đường dẫn trong `README.md`.

### 3.4 Thư mục `07_Operational_Parameters`

Đây là nhóm **thay đổi thường xuyên nhất** — thông báo của VSDC/Sở về tỷ lệ ký quỹ, danh mục hợp đồng,
giới hạn vị thế, lịch giao dịch. Quy ước đặt tên file:

```text
<Loai>_<NgayHieuLuc>_<SoThongBao>.pdf

Ví dụ:
Margin_20260918_TB-VSDC-1234.pdf
Contract_20260918_TB-VSDC-1235.pdf
TradingCalendar_2027_TB-HNX-0001.pdf
```

Mỗi file thông báo phải được **chuyển hóa thành bản ghi trong bảng tham số** (xem
[`02-phan-lop-rule-va-parameter.md`](02-phan-lop-rule-va-parameter.md) §4) trong cùng ngày nhận được.

## 4. Nguyên tắc versioning

```text
Document  →  Rule  →  Parameter  →  Effective Date  →  Source
```

**Cấm tuyệt đối:** lấy file PDF làm nguồn duy nhất cho business logic. PDF là **bằng chứng pháp lý**;
nguồn cho hệ thống là **bảng rule và bảng parameter đã được phiên bản hóa** trong cơ sở dữ liệu, và mỗi
bản ghi trỏ ngược về file PDF qua `source_document` + `source_article`.

## 5. Quy trình bổ sung văn bản mới

```mermaid
flowchart LR
    A[Phát hiện văn bản mới<br/>rà soát định kỳ hoặc thông báo] --> B[Tải từ nguồn chính thức]
    B --> C[Ghi metadata + SHA-256]
    C --> D[Đánh giá tác động<br/>rule nào bị ảnh hưởng]
    D --> E{Có thay đổi rule?}
    E -->|Không| F[Lưu, cập nhật nhật ký rà soát]
    E -->|Có| G[Tạo/cập nhật bản ghi rule & parameter<br/>với effective_from]
    G --> H[Đánh giá tác động kỹ thuật<br/>ADR nếu đổi kiến trúc]
    H --> I[Cập nhật tài liệu liên quan trong /docs]
    I --> J[Pull Request — Tuân thủ + SA duyệt]
```

## 6. Trách nhiệm

| Hoạt động | Chủ trì | Phối hợp | Tần suất |
|---|---|---|---|
| Rà soát văn bản mới (Layer 1–3) | Tuân thủ – Pháp chế | BA Lead | Hằng tháng |
| Theo dõi thông báo vận hành (Layer 4) | Vận hành thị trường | QTRR | **Hằng ngày** |
| Xác minh hiệu lực trước baseline | Tuân thủ – Pháp chế | SA | Mỗi baseline |
| Chuyển hóa văn bản thành rule | BA theo miền | Tuân thủ | Khi có thay đổi |
| Kiểm tra toàn vẹn kho văn bản | Tuân thủ | CNTT | Hằng quý |

## 7. Ranh giới sử dụng

- Kho `/legal` phục vụ **nội bộ dự án**. Không phân phối lại văn bản ra ngoài nếu vi phạm điều kiện của
  nguồn cung cấp.
- Tài liệu trong `/docs` **không phải nguồn pháp lý**; khi có mâu thuẫn giữa `/docs` và văn bản trong
  `/legal`, **văn bản gốc thắng**, và `/docs` phải được sửa.
