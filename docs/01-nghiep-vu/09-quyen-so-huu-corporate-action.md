# 09. Sự kiện quyền của cổ đông (Corporate Action)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Corporate Action

## 1. Vì sao quan trọng

Sai sót trong xử lý sự kiện quyền dẫn tới **sai tài sản khách hàng** và khiếu nại pháp lý. Đây là miền
nghiệp vụ yêu cầu độ chính xác tuyệt đối, có kiểm soát hai lớp và đối soát với VSDC ở mọi bước.

## 2. Các loại sự kiện

| Loại | Mã | Tác động | Điều chỉnh giá tham chiếu |
|---|---|---|---|
| Cổ tức bằng tiền | `CASH_DIV` | Ghi có tiền (sau thuế 5%) | Có — giảm đúng số cổ tức |
| Cổ tức bằng cổ phiếu | `STOCK_DIV` | Tăng số lượng cổ phiếu | Có |
| Cổ phiếu thưởng | `BONUS` | Tăng số lượng cổ phiếu | Có |
| Quyền mua cổ phiếu phát hành thêm | `RIGHTS` | Cấp quyền mua, khách hàng chọn thực hiện | Có |
| Chia tách cổ phiếu | `SPLIT` | Tăng số lượng, giảm mệnh giá | Có |
| Gộp cổ phiếu | `REVERSE_SPLIT` | Giảm số lượng | Có |
| Trả lãi trái phiếu | `COUPON` | Ghi có tiền | Không |
| Đáo hạn trái phiếu | `BOND_MATURITY` | Ghi có gốc + lãi, xóa số dư trái phiếu | — |
| Hoán đổi / sáp nhập | `MERGER` | Đổi mã, đổi tỷ lệ | Có |
| Họp đại hội cổ đông | `AGM` | Chốt danh sách, không ảnh hưởng tài sản | Không |
| Mua lại cổ phiếu quỹ | `BUYBACK` | Tùy chương trình | Tùy |

## 3. Các mốc thời gian

```mermaid
flowchart LR
    A[Ngày thông báo<br/>announcement_date] --> B[Ngày giao dịch không hưởng quyền<br/>ex-date]
    B --> C[Ngày đăng ký cuối cùng<br/>record_date = ex-date + 1]
    C --> D[Ngày thực hiện<br/>payment_date / distribution_date]
```

**Quan hệ then chốt (chu kỳ T+2):** nhà đầu tư **mua vào ngày ex-date sẽ KHÔNG được hưởng quyền**, vì
giao dịch chỉ hoàn tất vào T+2 — sau ngày đăng ký cuối cùng. Người bán vào ngày ex-date **vẫn được hưởng quyền**.

## 4. Quy tắc xác định danh sách hưởng quyền

Danh sách sở hữu tại ngày đăng ký cuối cùng (`record_date`) bao gồm:

```
Số lượng hưởng quyền = số dư sở hữu cuối ngày record_date
                     = available_qty + hold_sell_qty + blocked_qty + pledged_qty
                     + chứng khoán mua đã hoàn tất thanh toán trước/tại record_date
                     − chứng khoán bán đã hoàn tất thanh toán trước/tại record_date
```

**Lưu ý:** phải dựa trên **ngày thanh toán**, không phải ngày khớp lệnh. VSDC là nguồn xác nhận cuối cùng;
hệ thống tính độc lập rồi **đối chiếu** với danh sách của VSDC, chênh lệch phải làm rõ trước ngày thực hiện.

## 5. Điều chỉnh giá tham chiếu ngày giao dịch không hưởng quyền

```
P_adj = (P_trước − Div_tiền + P_phát_hành × Tỷ_lệ_quyền_mua) / (1 + Tỷ_lệ_thưởng + Tỷ_lệ_cổ_tức_CP + Tỷ_lệ_quyền_mua)
```

Trong đó:
- `P_trước`: giá tham chiếu (đóng cửa) phiên liền trước ngày ex-date
- `Div_tiền`: cổ tức bằng tiền trên một cổ phiếu
- `P_phát_hành`: giá phát hành thêm cho quyền mua
- Các tỷ lệ tính trên một cổ phiếu đang sở hữu

Giá điều chỉnh do **Sở GDCK công bố** — hệ thống phải **nhận và sử dụng giá của Sở**, đồng thời tính độc lập
để đối chiếu và cảnh báo nếu lệch.

### Ví dụ

Cổ phiếu XYZ, giá tham chiếu trước ex-date = 40.000 đ. Doanh nghiệp trả cổ tức tiền 1.500 đ/CP,
cổ phiếu thưởng tỷ lệ 10% (10:1), quyền mua tỷ lệ 20% (5:1) giá 10.000 đ.

```
P_adj = (40.000 − 1.500 + 10.000 × 0,2) / (1 + 0,1 + 0,2)
      = (40.000 − 1.500 + 2.000) / 1,3
      = 40.500 / 1,3
      ≈ 31.153,85  →  làm tròn theo bước giá: 31.150 đ
```

**Ảnh hưởng giá vốn danh mục:** giá vốn bình quân của khách hàng phải được điều chỉnh tương ứng để lãi/lỗ
hiển thị không bị "giả lỗ" do pha loãng. Quy tắc điều chỉnh giá vốn phải được Khối Tài chính phê duyệt.

## 6. Luồng xử lý sự kiện quyền

```mermaid
sequenceDiagram
    autonumber
    participant VSDC
    participant CA as corporate-action-service
    participant OPS as Cán bộ nghiệp vụ
    participant LED as ledger services
    participant NT as notification-service
    participant NĐT as Khách hàng

    VSDC-->>CA: Thông báo sự kiện quyền (file/API)
    CA->>CA: Phân tích, tạo bản ghi CA (DRAFT)
    OPS->>CA: Kiểm tra & phê duyệt (maker-checker)
    CA->>CA: Trạng thái ANNOUNCED
    NT-->>NĐT: Thông báo sự kiện & các mốc thời gian
    Note over CA: Đến ngày ex-date
    CA->>CA: Áp giá tham chiếu điều chỉnh, điều chỉnh giá vốn
    Note over CA: Đến ngày record_date
    CA->>LED: Chốt danh sách sở hữu
    CA->>VSDC: Đối chiếu danh sách
    alt Có quyền lựa chọn (RIGHTS)
        NT-->>NĐT: Mở đăng ký thực hiện quyền
        NĐT->>CA: Đăng ký + nộp tiền mua
        CA->>VSDC: Tổng hợp đăng ký gửi VSDC
    end
    Note over CA: Đến ngày thực hiện
    VSDC-->>CA: Xác nhận phân bổ tiền/chứng khoán
    CA->>LED: Ghi có tiền/chứng khoán cho từng khách hàng
    NT-->>NĐT: Thông báo hoàn tất
```

## 7. Xử lý quyền mua (RIGHTS)

| Bước | Nội dung | Kiểm soát |
|---|---|---|
| 1 | Phân bổ số quyền = `số CP sở hữu × tỷ lệ` (làm tròn xuống) | Ghi rõ phần lẻ bị hủy theo phương án phát hành |
| 2 | Mở cổng đăng ký, hiển thị hạn chót và số tiền cần nộp | Hạn chót nội bộ sớm hơn hạn của VSDC ≥ 1 ngày làm việc |
| 3 | Khách hàng đăng ký, hệ thống phong tỏa tiền | Không đủ tiền ⇒ không nhận đăng ký |
| 4 | Chuyển tiền và danh sách cho tổ chức phát hành qua VSDC | Đối chiếu số lượng, số tiền |
| 5 | Nhận cổ phiếu phát hành thêm, ghi có tài khoản | Cổ phiếu thường bị hạn chế chuyển nhượng — đặt `blocked_qty` |
| 6 | Hoàn tiền cho phần đăng ký không thành công | Trong 3 ngày làm việc |

**Chuyển nhượng quyền mua:** nếu phương án cho phép, hệ thống phải hỗ trợ ghi nhận chuyển nhượng quyền
giữa nhà đầu tư theo thủ tục của VSDC.

## 8. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-CA-01 | Mọi sự kiện quyền phải qua maker–checker trước khi có hiệu lực trong hệ thống |
| BR-CA-02 | Số lượng hưởng quyền tính theo **ngày thanh toán**, không theo ngày khớp lệnh |
| BR-CA-03 | Danh sách hưởng quyền nội bộ phải đối chiếu với VSDC; lệch ⇒ chặn thực hiện đến khi giải quyết |
| BR-CA-04 | Giá tham chiếu ngày ex-date lấy từ Sở; tính độc lập chỉ để đối chiếu |
| BR-CA-05 | Cổ phiếu phát hành thêm bị hạn chế chuyển nhượng phải tự động mở khóa đúng ngày |
| BR-CA-06 | Cổ tức tiền mặt khấu trừ thuế TNCN theo tỷ lệ quy định trước khi ghi có |
| BR-CA-07 | Phần lẻ cổ phiếu xử lý theo phương án của tổ chức phát hành, ghi rõ trong thông báo khách hàng |
| BR-CA-08 | Sự kiện tác động đến margin (pha loãng) phải kích hoạt tính lại `RTT` toàn bộ tài khoản liên quan |
| BR-CA-09 | Lưu vết mọi lần tính toán phân bổ, cho phép tái tạo kết quả tại bất kỳ thời điểm nào |
| BR-CA-10 | Thông báo khách hàng ở tối thiểu 3 mốc: công bố, trước ex-date 1 ngày, khi hoàn tất phân bổ |

## 9. Rủi ro thường gặp & phòng ngừa

| Rủi ro | Phòng ngừa |
|---|---|
| Phân bổ sai do tính theo ngày khớp thay vì ngày thanh toán | Kiểm thử chuyên biệt, đối chiếu VSDC bắt buộc |
| Quên điều chỉnh giá vốn ⇒ khách hàng thấy lỗ giả | Kiểm thử hồi quy cho mọi loại sự kiện |
| Chi trả trùng khi chạy lại batch | Batch idempotent theo `ca_id + account_no` |
| Bỏ sót tài khoản đang bị phong tỏa/cầm cố | Công thức tính lấy tổng sở hữu, không chỉ số dư khả dụng |
| Hạn chót đăng ký quyền mua sát giờ VSDC | Đặt hạn nội bộ sớm hơn, cảnh báo tự động |
