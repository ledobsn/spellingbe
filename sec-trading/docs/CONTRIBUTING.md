# Hướng dẫn đóng góp tài liệu

## 1. Nguyên tắc Docs-as-Code

1. Tài liệu nằm cùng vòng đời với mã nguồn: nhánh → commit → Pull Request → review → merge.
2. Ưu tiên **markdown + Mermaid**. Không commit ảnh chụp màn hình sơ đồ nếu có thể vẽ bằng Mermaid.
3. Một Pull Request chỉ giải quyết một chủ đề; mô tả PR nêu rõ tài liệu nào đổi và vì sao.
4. Không xóa nội dung đã `Approved` — chuyển sang `Deprecated` và ghi lý do để giữ khả năng truy vết.

## 2. Quy ước đặt tên

- Thư mục: `NN-ten-khong-dau/` (số thứ tự 2 chữ số, chữ thường, gạch nối).
- File: `NN-ten-khong-dau.md`.
- ADR: `ADR-NNNN-tom-tat-quyet-dinh.md`, số tăng dần, không tái sử dụng số đã dùng.
- Mã yêu cầu: `REQ-<MIỀN>-<số>`; NFR: `NFR-<NHÓM>-<số>`; rủi ro: `RISK-<số>`.

## 3. Khối metadata bắt buộc đầu mỗi tài liệu

```markdown
> **Trạng thái:** Draft | In Review | Approved | Deprecated
> **Phiên bản:** 0.1.0 · **Cập nhật:** YYYY-MM-DD
> **Chịu trách nhiệm:** <vai trò / tên>
```

## 4. Quy trình review

```mermaid
flowchart LR
    A[Tác giả soạn trên nhánh docs/*] --> B[Pull Request]
    B --> C{Loại tài liệu}
    C -->|Nghiệp vụ| D[BA + PO duyệt]
    C -->|Kiến trúc/ADR| E[SA + Tech Lead duyệt]
    C -->|API/Dữ liệu| F[SA + Dev Lead duyệt]
    C -->|Tuân thủ| G[Bộ phận Pháp chế/Tuân thủ duyệt]
    D --> H[Merge + cập nhật CHANGELOG]
    E --> H
    F --> H
    G --> H
```

- Tối thiểu **1 approver** cho `Draft`, **2 approver** để chuyển trạng thái sang `Approved`.
- Tài liệu chạm đến quy định pháp lý bắt buộc có chữ ký duyệt của bộ phận Tuân thủ.

## 5. Quy tắc viết

- Câu ngắn, chủ động. Mỗi đoạn một ý.
- Khi nêu con số thị trường (biên độ, tỷ lệ ký quỹ…), **luôn** ghi kèm nguồn và ghi chú "cấu hình động".
- Không viết tắt khi chưa định nghĩa trong [`glossary.md`](glossary.md).
- Với mỗi quy trình nghiệp vụ, tối thiểu phải có: mục tiêu, tác nhân, tiền điều kiện, luồng chính,
  luồng ngoại lệ, hậu điều kiện, quy tắc nghiệp vụ, dữ liệu liên quan.

## 6. Kiểm tra trước khi tạo PR

- [ ] Metadata đầy đủ, ngày cập nhật đúng.
- [ ] Liên kết nội bộ không gãy (kiểm tra thủ công hoặc bằng `markdown-link-check`).
- [ ] Sơ đồ Mermaid render được.
- [ ] Thuật ngữ mới đã thêm vào `glossary.md`.
- [ ] Nếu đổi phạm vi/kiến trúc: đã thêm hoặc cập nhật ADR.
- [ ] Đã cập nhật `CHANGELOG.md`.
