# Hệ thống Giao dịch Chứng khoán Cơ sở & Phái sinh — Bộ tài liệu hệ thống

> **Mã dự án:** TRS (Trading & Risk System)
> **Phiên bản tài liệu:** 0.1.0 · **Trạng thái:** Draft (Discovery / Inception)
> **Chủ sở hữu:** Product Owner & Solution Architect
> **Thị trường áp dụng:** Việt Nam (HOSE, HNX, UPCoM, VSDC)

Đây là *documentation repository* — nguồn sự thật duy nhất (single source of truth) cho
toàn bộ tri thức nghiệp vụ, yêu cầu, kiến trúc, API, dữ liệu, vận hành và kiểm thử của
hệ thống giao dịch chứng khoán cơ sở và phái sinh.

Tài liệu được viết theo nguyên tắc **Docs-as-Code**: markdown + sơ đồ Mermaid, versioned
bằng Git, review qua Pull Request, không dùng file nhị phân khi có thể thay bằng text.

---

## 1. Bản đồ tài liệu

| Thư mục | Nội dung | Đối tượng đọc chính |
|---|---|---|
| [`00-tong-quan/`](00-tong-quan/) | Tầm nhìn, mục tiêu, bối cảnh thị trường VN, phạm vi, lộ trình | Ban lãnh đạo, PO, SA |
| [`01-nghiep-vu/`](01-nghiep-vu/) | Bản đồ năng lực, quy trình nghiệp vụ cơ sở/phái sinh, margin, bù trừ, rủi ro | BA, PO, Nghiệp vụ, Kiểm soát |
| [`02-yeu-cau/`](02-yeu-cau/) | Epic backlog, user story, NFR, ma trận truy vết | PO, BA, QA, Dev |
| [`03-kien-truc/`](03-kien-truc/) | Kiến trúc C4, domain model, danh sách dịch vụ, dữ liệu, tích hợp, bảo mật, HA/DR | SA, Tech Lead, DevOps |
| [`04-api/`](04-api/) | Quy ước API, đặc tả REST/WebSocket, mã lỗi | Dev backend/frontend, đối tác |
| [`05-du-lieu/`](05-du-lieu/) | ERD, từ điển dữ liệu, dữ liệu tham chiếu | DBA, Data Engineer, BA |
| [`06-van-hanh/`](06-van-hanh/) | Lịch phiên & batch EOD/SOD, runbook sự cố, giám sát/SLA, quy trình phát hành | Ops, SRE, Vận hành nghiệp vụ |
| [`07-kiem-thu/`](07-kiem-thu/) | Chiến lược kiểm thử, kịch bản UAT | QA, Nghiệp vụ |
| [`08-mau-bieu/`](08-mau-bieu/) | Template BRD, ADR, user story, test case | Tất cả |
| [`09-adr/`](09-adr/) | Architecture Decision Records — các quyết định kiến trúc đã chốt | SA, Tech Lead |
| [`10-phap-ly/`](10-phap-ly/) | **Legal Baseline** — bộ văn bản nền tảng, phân lớp rule, mô hình tham số theo hiệu lực, business rule catalog | Tuân thủ, BA, SA |
| [`glossary.md`](glossary.md) | Từ điển thuật ngữ nghiệp vụ & kỹ thuật (Việt – Anh) | Tất cả |

## 2. Lộ trình đọc đề xuất

```mermaid
flowchart LR
    A[00 Tổng quan] --> B[01 Nghiệp vụ]
    B --> C[02 Yêu cầu]
    C --> D[03 Kiến trúc]
    D --> E[04 API]
    D --> F[05 Dữ liệu]
    D --> G[06 Vận hành]
    C --> H[07 Kiểm thử]
    D --> I[09 ADR]
    J[10 Pháp lý] --> B
    J --> C
```

- **Người mới (dev/QA):** `00-tong-quan/01` → `glossary.md` → `01-nghiep-vu/01` → `03-kien-truc/01`.
- **Nghiệp vụ / vận hành:** `01-nghiep-vu/*` → `06-van-hanh/01` → `07-kiem-thu/02`.
- **Đối tác tích hợp:** `04-api/01` → `04-api/02..05` → `04-api/06`.
- **Tuân thủ / pháp chế:** `10-phap-ly/01` → `10-phap-ly/02` → `10-phap-ly/04` → `01-nghiep-vu/11`.

## 3. Quy ước

- Ngôn ngữ chính: **tiếng Việt**; thuật ngữ kỹ thuật/nghiệp vụ giữ nguyên tiếng Anh kèm giải thích lần đầu xuất hiện.
- Đơn vị tiền tệ mặc định: **VND**. Giá chứng khoán ghi theo **đồng** (ví dụ `25,450`), không dùng "nghìn đồng".
- Thời gian: giờ Việt Nam **UTC+7**; trong dữ liệu/API dùng ISO-8601 với offset (`2026-09-17T09:15:00+07:00`).
- Mã định danh tài liệu: `<Khu vực>-<Số thứ tự>` (ví dụ `REQ-ORD-012`, `ADR-0003`, `NFR-PERF-002`).
- Sơ đồ: **Mermaid** nhúng trực tiếp trong markdown (render được trên GitHub).
- Mọi thay đổi ảnh hưởng phạm vi/kiến trúc phải kèm cập nhật ADR tương ứng.

## 4. Trạng thái tài liệu

| Ký hiệu | Ý nghĩa |
|---|---|
| `Draft` | Đang soạn, chưa dùng để ước lượng/phát triển |
| `In Review` | Đang lấy ý kiến, có thể thay đổi lớn |
| `Approved` | Đã duyệt, là baseline cho sprint |
| `Deprecated` | Không còn hiệu lực, giữ để truy vết |

Mỗi tài liệu có khối metadata ở đầu file: `Trạng thái`, `Phiên bản`, `Cập nhật`, `Người chịu trách nhiệm`.

## 5. Phạm vi trách nhiệm (RACI rút gọn)

| Hoạt động | PO | SA | BA | QA | Ops | Tuân thủ |
|---|---|---|---|---|---|---|
| Xác định phạm vi & ưu tiên | **A/R** | C | C | I | I | C |
| Đặc tả nghiệp vụ | A | C | **R** | C | I | C |
| Quyết định kiến trúc (ADR) | C | **A/R** | I | I | C | I |
| Đặc tả API | C | **A** | C | C | I | I |
| Kịch bản UAT | A | I | C | **R** | C | C |
| Runbook vận hành | I | C | I | C | **A/R** | I |
| Rà soát tuân thủ pháp lý | C | C | C | I | I | **A/R** |

## 6. Tách thành repository độc lập

Thư mục này được thiết kế tự chứa. Khi cần tách ra repo riêng:

```bash
git subtree split --prefix=docs -b trs-docs
git push git@github.com:<org>/trs-docs.git trs-docs:main
```

## 7. Tài liệu liên quan

- [CONTRIBUTING.md](CONTRIBUTING.md) — cách đóng góp, quy trình review tài liệu.
- [CHANGELOG.md](CHANGELOG.md) — lịch sử thay đổi bộ tài liệu.

---

> **Lưu ý pháp lý:** Các thông số thị trường (biên độ, bước giá, tỷ lệ ký quỹ, giới hạn vị thế,
> chu kỳ thanh toán…) trích dẫn trong tài liệu là **số minh họa tại thời điểm soạn thảo**, không phải
> nguồn pháp lý, và **phải được cấu hình động** theo `effective_date` trong hệ thống.
> Bộ văn bản nền tảng đang áp dụng: [`10-phap-ly/01-legal-baseline.md`](10-phap-ly/01-legal-baseline.md).
> Văn bản gốc (PDF) lưu tại [`/legal`](../legal/). Khi có mâu thuẫn giữa tài liệu trong `/docs` và văn
> bản trong `/legal`, **văn bản gốc thắng**.
