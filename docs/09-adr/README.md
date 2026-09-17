# Architecture Decision Records (ADR)

> **Chịu trách nhiệm:** Solution Architect

ADR ghi lại **các quyết định kiến trúc quan trọng cùng lý do đằng sau chúng**, để người đọc trong tương lai
hiểu được bối cảnh lúc quyết định — chứ không chỉ thấy kết quả.

## Danh mục

| ADR | Tiêu đề | Trạng thái | Ngày |
|---|---|---|---|
| [ADR-0001](ADR-0001-kien-truc-microservices-event-driven.md) | Kiến trúc microservices hướng sự kiện, tách đường nóng/đường nguội | Accepted | 2026-09-17 |
| [ADR-0002](ADR-0002-event-sourcing-cho-order-va-ledger.md) | Event Sourcing cho vòng đời lệnh và sổ cái | Accepted | 2026-09-17 |
| [ADR-0003](ADR-0003-kafka-lam-event-backbone.md) | Apache Kafka làm xương sống sự kiện | Accepted | 2026-09-17 |
| [ADR-0004](ADR-0004-tach-adapter-theo-san-giao-dich.md) | Adapter riêng cho từng sàn giao dịch (ACL) | Accepted | 2026-09-17 |
| [ADR-0005](ADR-0005-mo-hinh-so-du-da-trang-thai.md) | Mô hình số dư đa trạng thái | Accepted | 2026-09-17 |

## Khi nào cần viết ADR

Viết ADR khi quyết định:
- Khó đảo ngược, hoặc đảo ngược rất tốn kém.
- Ảnh hưởng nhiều hơn một đội hoặc nhiều hơn một dịch vụ.
- Đưa một công nghệ mới vào hệ thống.
- Thay đổi hợp đồng giữa các dịch vụ hoặc với bên ngoài.
- Chấp nhận một khoản nợ kỹ thuật có chủ đích.
- Ảnh hưởng tới nghĩa vụ tuân thủ pháp lý.

**Không cần ADR** cho: lựa chọn thư viện nhỏ trong phạm vi một dịch vụ, tái cấu trúc mã cục bộ,
quy ước đặt tên (đưa vào tài liệu quy ước).

## Quy trình

1. Tác giả sao chép [`../08-mau-bieu/adr-template.md`](../08-mau-bieu/adr-template.md), đánh số tiếp theo.
2. Mở Pull Request với trạng thái `Proposed`.
3. Thảo luận trong PR; ghi lại các lập luận quan trọng ngay trong ADR, không để trôi trong chat.
4. Solution Architect + Tech Lead liên quan duyệt ⇒ chuyển `Accepted`, merge.
5. Cập nhật bảng danh mục ở trên và `CHANGELOG.md`.

## Quy tắc

- **Số thứ tự không tái sử dụng**, kể cả khi ADR bị bỏ.
- ADR đã `Accepted` **không sửa nội dung quyết định**; muốn đổi thì viết ADR mới và đánh dấu ADR cũ là
  `Superseded by ADR-NNNN`.
- ADR phải nêu **các phương án đã loại và lý do loại** — đó mới là phần có giá trị nhất về sau.
- Ngôn ngữ trung tính, không công kích lựa chọn của người khác.
