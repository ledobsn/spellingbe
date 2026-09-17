# sec-trading — Hệ thống Giao dịch Chứng khoán Cơ sở & Phái sinh

> **Mã dự án:** TRS (Trading & Risk System) · **Thị trường:** Việt Nam (HOSE, HNX, UPCoM, VSDC)
> **Phiên bản tài liệu:** 0.1.0 · **Trạng thái:** Draft (Discovery / Inception)

Documentation repository — nguồn sự thật duy nhất cho tri thức nghiệp vụ, yêu cầu, kiến trúc, API,
dữ liệu, vận hành, kiểm thử và khung pháp lý của hệ thống giao dịch chứng khoán cơ sở và phái sinh.

Viết theo nguyên tắc **Docs-as-Code**: markdown + sơ đồ Mermaid, versioned bằng Git, review qua Pull Request.

---

## Hai khu vực chính

| Thư mục | Nội dung |
|---|---|
| **[`docs/`](docs/)** | Toàn bộ tài liệu hệ thống — [bắt đầu tại đây](docs/README.md) |
| **[`legal/`](legal/)** | Kho văn bản pháp lý gốc (PDF) — [quy tắc lưu trữ](legal/README.md) |

## Bản đồ nhanh

| Khu vực | Nội dung | Đối tượng đọc |
|---|---|---|
| [`docs/00-tong-quan/`](docs/00-tong-quan/) | Tầm nhìn, bối cảnh thị trường VN, phạm vi, lộ trình | Lãnh đạo, PO, SA |
| [`docs/01-nghiep-vu/`](docs/01-nghiep-vu/) | 11 miền nghiệp vụ: KYC, sổ cái, giao dịch cơ sở, margin, phái sinh, bù trừ, CA, rủi ro, tuân thủ | BA, PO, Nghiệp vụ |
| [`docs/02-yeu-cau/`](docs/02-yeu-cau/) | 32 Epic, user story (Gherkin), NFR, ma trận truy vết | PO, BA, QA, Dev |
| [`docs/03-kien-truc/`](docs/03-kien-truc/) | C4, domain model, danh mục dịch vụ, dữ liệu, tích hợp, bảo mật, HA/DR | SA, Tech Lead, DevOps |
| [`docs/04-api/`](docs/04-api/) | Quy ước API, REST, WebSocket, mã lỗi | Dev, đối tác tích hợp |
| [`docs/05-du-lieu/`](docs/05-du-lieu/) | ERD, từ điển dữ liệu, dữ liệu tham chiếu | DBA, Data Engineer |
| [`docs/06-van-hanh/`](docs/06-van-hanh/) | Lịch phiên & batch SOD/EOD, runbook, SLO, quy trình phát hành | Ops, SRE |
| [`docs/07-kiem-thu/`](docs/07-kiem-thu/) | Chiến lược kiểm thử, kịch bản UAT | QA, Nghiệp vụ |
| [`docs/08-mau-bieu/`](docs/08-mau-bieu/) | Template BRD, ADR, user story, test case | Tất cả |
| [`docs/09-adr/`](docs/09-adr/) | Architecture Decision Records | SA, Tech Lead |
| [`docs/10-phap-ly/`](docs/10-phap-ly/) | **Legal Baseline**, phân lớp rule, business rule catalog | Tuân thủ, BA, SA |

## Lộ trình đọc đề xuất

- **Người mới (dev/QA):** [`docs/00-tong-quan/01`](docs/00-tong-quan/01-tam-nhin-muc-tieu.md) → [`glossary`](docs/glossary.md) → [`docs/01-nghiep-vu/01`](docs/01-nghiep-vu/01-ban-do-nang-luc-nghiep-vu.md) → [`docs/03-kien-truc/01`](docs/03-kien-truc/01-kien-truc-tong-the-c4.md)
- **Nghiệp vụ / vận hành:** [`docs/01-nghiep-vu/`](docs/01-nghiep-vu/) → [`docs/06-van-hanh/01`](docs/06-van-hanh/01-lich-phien-va-batch.md) → [`docs/07-kiem-thu/02`](docs/07-kiem-thu/02-kich-ban-uat.md)
- **Tuân thủ / pháp chế:** [`docs/10-phap-ly/01`](docs/10-phap-ly/01-legal-baseline.md) → [`docs/10-phap-ly/02`](docs/10-phap-ly/02-phan-lop-rule-va-parameter.md) → [`docs/10-phap-ly/04`](docs/10-phap-ly/04-business-rule-catalog.md)
- **Đối tác tích hợp:** [`docs/04-api/01`](docs/04-api/01-quy-uoc-api.md) → [`docs/04-api/06`](docs/04-api/06-ma-loi.md)

## Ba nguyên tắc không thỏa hiệp

1. **An toàn tài sản khách hàng là ưu tiên số một.** Khi nghi ngờ, hệ thống *từ chối* thay vì đoán.
2. **Không hardcode tham số thị trường.** Tỷ lệ ký quỹ, biên độ, bước giá, giới hạn vị thế, lịch phiên
   đều có `effective_from` / `effective_to` và trỏ về `source_document`.
3. **PDF không phải nguồn của business logic.** Văn bản trong [`legal/`](legal/) là bằng chứng pháp lý;
   nguồn cho hệ thống là bảng rule/parameter đã phiên bản hóa.

## Đóng góp

- [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) — quy ước viết, quy trình review, checklist trước PR
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — lịch sử thay đổi bộ tài liệu

---

> **Lưu ý pháp lý:** Thông số thị trường trích dẫn trong tài liệu là **số minh họa tại thời điểm soạn thảo**,
> không phải nguồn pháp lý. Bộ văn bản nền tảng đang áp dụng:
> [`docs/10-phap-ly/01-legal-baseline.md`](docs/10-phap-ly/01-legal-baseline.md) (mốc rà soát **18/09/2026**,
> đang chờ Bộ phận Tuân thủ ký xác nhận). Khi có mâu thuẫn giữa `docs/` và văn bản trong `legal/`,
> **văn bản gốc thắng**.
