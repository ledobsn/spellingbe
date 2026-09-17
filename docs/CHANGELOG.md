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
- `glossary.md`, `CONTRIBUTING.md`.
