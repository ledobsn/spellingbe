# Lịch sử thay đổi bộ tài liệu

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/); phiên bản theo SemVer
áp dụng cho tài liệu: `MAJOR` = thay đổi phạm vi/kiến trúc nền tảng, `MINOR` = bổ sung tài liệu
mới, `PATCH` = chỉnh sửa nội dung nhỏ.

## [0.1.0] — 2026-09-17

### Thêm mới
- Khởi tạo documentation repository cho hệ thống giao dịch chứng khoán cơ sở & phái sinh.
- `00-tong-quan`: tầm nhìn & mục tiêu, bối cảnh thị trường Việt Nam, phạm vi hệ thống, lộ trình triển khai.
- `01-nghiep-vu`: bản đồ năng lực, stakeholder/persona, mở tài khoản & KYC, quản lý tiền & tài sản,
  giao dịch cơ sở, giao dịch ký quỹ (margin), giao dịch phái sinh, bù trừ – thanh toán,
  quyền của cổ đông (corporate action), quản trị rủi ro, báo cáo & tuân thủ.
- `02-yeu-cau`: epic backlog, user story giao dịch cơ sở và phái sinh, yêu cầu phi chức năng, ma trận truy vết.
- `03-kien-truc`: kiến trúc tổng thể C4, domain model, danh mục dịch vụ, kiến trúc dữ liệu,
  tích hợp hệ thống, bảo mật, HA/DR, lựa chọn công nghệ.
- `04-api`: quy ước API, API đặt lệnh, API tài khoản/danh mục, API phái sinh, streaming WebSocket, mã lỗi.
- `05-du-lieu`: ERD, từ điển dữ liệu, dữ liệu tham chiếu.
- `06-van-hanh`: lịch phiên & batch, runbook sự cố, giám sát/SLA, quy trình phát hành.
- `07-kiem-thu`: chiến lược kiểm thử, kịch bản UAT.
- `08-mau-bieu`: template ADR, BRD, user story, test case.
- `09-adr`: ADR-0001 → ADR-0005.
- `10-phap-ly`: **Legal Baseline** (bảng master 15 văn bản, chuỗi baseline cơ sở & phái sinh, ưu tiên
  đọc P0/P1/P2), phân lớp 4 tầng quy định + 5 nhóm business rule, mô hình tham số theo `effective_date`
  và khả năng replay lịch sử, cấu trúc lưu trữ văn bản, khung Business Rule Catalog, nhật ký rà soát.
- `/legal`: cây thư mục kho văn bản gốc (Law / Decree / Circular / Surveillance / VSDC / Exchange /
  Operational Parameters) kèm README metadata cho từng nhóm văn bản.
- `glossary.md`, `CONTRIBUTING.md`.

### Hoàn thiện
- `03-kien-truc`: bảo mật (threat model, phòng thủ nhiều lớp, kiểm soát đặc thù chứng khoán),
  HA/DR (RTO/RPO theo tier, suy giảm có kiểm soát, quy trình chuyển đổi site, lịch diễn tập),
  lựa chọn công nghệ và ràng buộc kỹ thuật bắt buộc.
- `04-api`: quy ước API, API lệnh cơ sở, API tài khoản/tiền/danh mục, API phái sinh (gồm nhánh
  chuyển giao vật chất TPCP), streaming WebSocket, danh mục mã lỗi.
- `05-du-lieu`: ERD 6 miền, từ điển dữ liệu, dữ liệu tham chiếu và quy trình nạp SOD.
- `06-van-hanh`: lịch phiên & 15 job SOD / 17 job EOD, runbook 8 tình huống sự cố, giám sát & SLO,
  quy trình phát hành và rollback.
- `07-kiem-thu`: chiến lược kiểm thử và 40+ kịch bản UAT theo 7 nhóm nghiệp vụ.
- `08-mau-bieu`, `09-adr`: template và ADR-0001 → ADR-0005.

### Ghi chú
- Mốc rà soát hiệu lực văn bản: **18/09/2026**. Baseline đang ở trạng thái *chờ Bộ phận Tuân thủ ký xác nhận*.
- Ghi nhận khác biệt kiến trúc settlement engine phái sinh: HĐTL chỉ số thanh toán bằng tiền (T+1) so với
  HĐTL trái phiếu Chính phủ chuyển giao vật chất, DVP (E+3) — hai luồng xử lý tách biệt.
