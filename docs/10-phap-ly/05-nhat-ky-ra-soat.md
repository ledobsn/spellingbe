# 05. Nhật ký rà soát hiệu lực văn bản

> **Trạng thái:** Living document · **Chịu trách nhiệm:** Bộ phận Tuân thủ – Pháp chế

Mỗi lần rà soát ghi một dòng. Không xóa dòng cũ.

## Lịch rà soát

| Lớp | Tần suất | Người chịu trách nhiệm |
|---|---|---|
| Layer 1 — Luật / Nghị định / Thông tư | Hằng tháng | Tuân thủ – Pháp chế |
| Layer 2 — Quy chế Sở (VNX/HOSE/HNX) | Hằng tháng | BA Trading |
| Layer 3 — Quy chế VSDC | Hằng tháng | BA Post-trade |
| Layer 4 — Thông báo vận hành (margin, contract, calendar) | **Hằng ngày** | Vận hành thị trường |
| Xác minh toàn bộ baseline | Mỗi baseline phát hành | Tuân thủ + SA |

## Nhật ký

| Ngày rà soát | Phạm vi | Người thực hiện | Phát hiện | Hành động | Tài liệu bị ảnh hưởng | Trạng thái |
|---|---|---|---|---|---|---|
| 2026-09-17 | Khởi tạo baseline (Layer 1–4) | *(chờ Tuân thủ xác nhận)* | Baseline ban đầu ghi nhận theo bảng master tại `01-legal-baseline.md`, mốc rà soát **18/09/2026**. Ghi nhận: NĐ phái sinh có VBHN 16/VBHN-BTC (13/05/2026); TT phái sinh có 43/VBHN-BTC (28/10/2025); TT lưu ký–bù trừ có 45/VBHN-BTC (28/10/2025); TT CTCK 42/VBHN-BTC (28/10/2025); giám sát 13/VBHN-BTC (22/04/2026); lộ trình thị trường 12/VBHN-BTC (22/04/2026); TT 08/2026 sửa TT 120/2020. Bộ quy chế VSDC 2025: QĐ 25, 26, 27, 28, 39. | Tạo `/legal`, `docs/10-phap-ly`; cập nhật tham chiếu trong `00-tong-quan/02` | `00-tong-quan/02`, `01-nghiep-vu/*`, `02-yeu-cau/*` | **Chờ Tuân thủ ký xác nhận** |

## Việc còn treo

- [ ] Tải bản PDF từ nguồn chính thức cho toàn bộ 15 mục trong bảng master, ghi SHA-256.
- [ ] Lấy **quy chế giao dịch hiện hành của HNX/VNX** trực tiếp từ Sở (mục 14 — chưa có số hiệu cố định).
- [ ] Lấy thông báo VSDC hiện hành về danh mục HĐTL và tỷ lệ ký quỹ ban đầu (mục 15).
- [ ] Đối chiếu các thông số tham chiếu đang ghi trong `00-tong-quan/02-boi-canh-thi-truong-viet-nam.md`
      và `01-nghiep-vu/07-giao-dich-phai-sinh.md` với văn bản gốc; thay số minh họa bằng số có nguồn.
- [ ] Bộ phận Tuân thủ ký xác nhận baseline để chuyển trạng thái `01-legal-baseline.md` sang `Approved`.
