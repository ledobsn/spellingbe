# <Mã> — <Tên user story>

> **Epic:** EP-XX · **Ưu tiên:** Must | Should | Could | Won't
> **Ước lượng:** <điểm> · **Sprint dự kiến:** · **Trạng thái:**

## Mô tả

> **Là** <vai trò>,
> **tôi muốn** <mục tiêu>,
> **để** <giá trị nhận được>.

## Bối cảnh nghiệp vụ

Vì sao cần tính năng này. Liên kết tới tài liệu nghiệp vụ liên quan.

## Tiêu chí chấp nhận

```gherkin
Scenario: <Luồng chính>
  Given <tiền điều kiện>
  When <hành động>
  Then <kết quả mong đợi>

Scenario: <Luồng ngoại lệ 1>
  Given
  When
  Then

Scenario: <Luồng biên>
  Given
  When
  Then
```

> Bắt buộc có tối thiểu: 1 luồng chính, 2 luồng ngoại lệ, 1 trường hợp biên.

## Quy tắc nghiệp vụ áp dụng

| Mã | Quy tắc |
|---|---|

## Ảnh hưởng kỹ thuật

| Khía cạnh | Chi tiết |
|---|---|
| Dịch vụ | |
| API mới/thay đổi | |
| Dữ liệu / lược đồ | |
| Sự kiện phát ra | |
| Mã lỗi mới | |
| Metric & cảnh báo | |

## NFR áp dụng

| Mã | Nội dung |
|---|---|

## Phụ thuộc

| # | Phụ thuộc vào | Trạng thái |
|---|---|---|

## Ngoài phạm vi story này

-

## Định nghĩa Done

- [ ] Mã nguồn đã review, merge
- [ ] Unit test & integration test xanh
- [ ] Contract test cập nhật
- [ ] Tiêu chí chấp nhận được QA xác nhận
- [ ] Tài liệu API/dữ liệu cập nhật
- [ ] Metric & cảnh báo đã thêm
- [ ] Không phát sinh lỗ hổng bảo mật High+
- [ ] PO nghiệm thu trên UAT
