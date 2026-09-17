# /legal — Kho văn bản pháp lý gốc

> Bản sao văn bản do **cơ quan có thẩm quyền ban hành**. Tách khỏi `/docs` (tài liệu do đội dự án viết).
> Quy tắc lưu trữ đầy đủ: [`../docs/10-phap-ly/03-cau-truc-luu-tru-van-ban.md`](../docs/10-phap-ly/03-cau-truc-luu-tru-van-ban.md)

## Cấu trúc

| Thư mục | Nội dung | Tần suất thay đổi |
|---|---|---|
| `01_Law/` | Luật Chứng khoán (24/VBHN-VPQH) | Năm |
| `02_Decree/` | Nghị định cơ sở (155/2020 + 245/2025) và phái sinh (16/VBHN-BTC) | Năm |
| `03_Circular/` | Thông tư: giao dịch cơ sở, lưu ký–bù trừ, phái sinh, CTCK | Năm |
| `04_Surveillance/` | Thông tư giám sát giao dịch (13/VBHN-BTC) | Năm |
| `05_VSDC/` | Quy chế VSDC: QĐ 39 (cơ sở), QĐ 26/27/28 (phái sinh) | Quý – năm |
| `06_Exchange/` | Quy chế giao dịch VNX / HOSE / HNX | Quý – năm |
| `07_Operational_Parameters/` | **Thông báo vận hành**: margin, contract, price limit, position limit, session, calendar | **Ngày – tuần** |

## Ba quy tắc bắt buộc

1. **Không ghi đè file.** Cần bản mới thì thêm file mới, giữ nguyên file cũ.
2. **Mỗi thư mục có `README.md`** ghi metadata: số hiệu, ngày ban hành, ngày hiệu lực, trạng thái,
   văn bản được hợp nhất/sửa đổi, nguồn tải, ngày tải, người xác minh, SHA-256.
3. **Lưu cả bản hợp nhất (để đọc) và bản gốc/sửa đổi (để audit).** Văn bản hợp nhất không thay thế văn
   bản gốc về mặt pháp lý.

## Quy ước đặt tên file thông báo vận hành

```text
<Loai>_<NgayHieuLuc>_<SoThongBao>.pdf

Margin_20260918_TB-VSDC-1234.pdf
Contract_20260918_TB-VSDC-1235.pdf
TradingCalendar_2027_TB-HNX-0001.pdf
```

## Trạng thái hiện tại

Cây thư mục đã được tạo; **file PDF chưa được tải**. Danh sách việc còn treo:
[`../docs/10-phap-ly/05-nhat-ky-ra-soat.md`](../docs/10-phap-ly/05-nhat-ky-ra-soat.md).
