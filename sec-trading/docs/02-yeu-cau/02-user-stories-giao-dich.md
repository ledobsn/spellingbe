# 02. User Stories — Giao dịch chứng khoán cơ sở

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Trading

Ký hiệu: `REQ-ORD-*` (đặt lệnh), `REQ-RSK-*` (kiểm soát rủi ro), `REQ-PTF-*` (danh mục), `REQ-MD-*` (dữ liệu thị trường).

---

## REQ-ORD-001 — Đặt lệnh giới hạn (LO)

**Epic:** EP-06 · **Ưu tiên:** Must · **Ước lượng:** 8

> **Là** nhà đầu tư cá nhân,
> **tôi muốn** đặt lệnh mua/bán giới hạn với giá và khối lượng tự chọn,
> **để** kiểm soát được mức giá giao dịch của mình.

### Tiêu chí chấp nhận

```gherkin
Scenario: Đặt lệnh mua LO hợp lệ trong phiên liên tục
  Given tài khoản 068C123456 ở trạng thái ACTIVE
    And số dư khả dụng là 100.000.000 đ
    And mã VNM đang giao dịch trên HOSE, giá trần 70.000 đ, giá sàn 61.000 đ
    And thời điểm hiện tại nằm trong phiên khớp lệnh liên tục
  When tôi đặt lệnh MUA 1.000 VNM giá 65.000 đ
  Then hệ thống tạo lệnh ở trạng thái RECEIVED
    And phong tỏa 65.000.000 đ cộng phí dự tính
    And lệnh được gửi tới HOSE trong vòng 150 ms
    And tôi nhận được xác nhận trạng thái ACK kèm số hiệu lệnh của Sở

Scenario: Từ chối khi giá ngoài biên độ
  Given mã VNM có giá trần 70.000 đ
  When tôi đặt lệnh MUA 1.000 VNM giá 71.000 đ
  Then hệ thống từ chối với mã lỗi PRICE_OUT_OF_BAND
    And không phong tỏa tiền
    And thông báo nêu rõ khoảng giá hợp lệ 61.000 – 70.000 đ

Scenario: Từ chối khi giá sai bước giá
  When tôi đặt lệnh MUA 1.000 VNM giá 65.030 đ
  Then hệ thống từ chối với mã lỗi INVALID_TICK_SIZE
    And thông báo nêu rõ bước giá áp dụng là 100 đ

Scenario: Từ chối khi không đủ sức mua
  Given số dư khả dụng là 10.000.000 đ
  When tôi đặt lệnh MUA 1.000 VNM giá 65.000 đ
  Then hệ thống từ chối với mã lỗi INSUFFICIENT_BUYING_POWER
    And thông báo hiển thị sức mua hiện tại và giá trị lệnh

Scenario: Từ chối khi khối lượng không đúng lô
  When tôi đặt lệnh MUA 150 VNM giá 65.000 đ trên HOSE
  Then hệ thống từ chối với mã lỗi INVALID_QUANTITY
    And gợi ý đặt lô chẵn 100 hoặc dùng chức năng giao dịch lô lẻ
```

### Quy tắc nghiệp vụ áp dụng
`BR-ORD-01`, `BR-ORD-02`, `BR-ORD-08`, toàn bộ bảng kiểm tra pre-trade trong [`../01-nghiep-vu/05-giao-dich-co-so.md`](../01-nghiep-vu/05-giao-dich-co-so.md).

### NFR áp dụng
`NFR-PERF-001` (p99 ≤ 150 ms), `NFR-SEC-003` (xác thực giao dịch), `NFR-AUD-001` (audit log).

---

## REQ-ORD-002 — Đặt lệnh ATO/ATC

**Epic:** EP-06 · **Ưu tiên:** Must · **Ước lượng:** 5

> **Là** nhà đầu tư,
> **tôi muốn** đặt lệnh ATO/ATC,
> **để** tham gia phiên khớp lệnh định kỳ mở cửa/đóng cửa.

```gherkin
Scenario: Đặt ATO trong phiên mở cửa HOSE
  Given thời điểm hiện tại là 09:05, phiên khớp lệnh định kỳ mở cửa HOSE
  When tôi đặt lệnh MUA 1.000 VNM loại ATO
  Then lệnh được chấp nhận và phong tỏa theo GIÁ TRẦN
    And lệnh không có giá hiển thị trong sổ lệnh

Scenario: Từ chối ATO ngoài phiên mở cửa
  Given thời điểm hiện tại là 10:00 (phiên liên tục)
  When tôi đặt lệnh MUA 1.000 VNM loại ATO
  Then hệ thống từ chối với mã lỗi INVALID_SESSION_ORDER_TYPE

Scenario: Lệnh ATO không khớp bị hủy khi kết thúc phiên
  Given tôi có lệnh ATO chưa khớp
  When phiên khớp lệnh định kỳ mở cửa kết thúc
  Then lệnh chuyển sang trạng thái EXPIRED
    And toàn bộ tiền phong tỏa được giải phóng trong ≤ 5 giây
```

---

## REQ-ORD-003 — Sửa lệnh

**Epic:** EP-06 · **Ưu tiên:** Must · **Ước lượng:** 8

> **Là** nhà đầu tư, **tôi muốn** sửa giá hoặc khối lượng lệnh chưa khớp, **để** điều chỉnh theo diễn biến thị trường.

```gherkin
Scenario: Sửa giảm giá lệnh mua LO
  Given tôi có lệnh MUA 1.000 VNM giá 65.000 đ, chưa khớp, trạng thái ACK
  When tôi sửa giá xuống 64.000 đ
  Then hệ thống gửi yêu cầu sửa tới Sở
    And khi Sở xác nhận, phong tỏa giảm còn 64.000.000 đ + phí
    And lệnh mất ưu tiên thời gian, nhận thời điểm mới

Scenario: Sửa lệnh đã khớp một phần
  Given lệnh MUA 1.000 VNM đã khớp 300, còn 700 chưa khớp
  When tôi sửa khối lượng xuống 500
  Then hệ thống chỉ chấp nhận nếu khối lượng mới ≥ khối lượng đã khớp
    And phần chưa khớp còn lại là 200

Scenario: Không được sửa lệnh trong phiên ATC
  Given thời điểm hiện tại là 14:35, phiên ATC của HOSE
  When tôi sửa lệnh LO chưa khớp
  Then hệ thống từ chối với mã lỗi AMEND_NOT_ALLOWED_IN_SESSION

Scenario: Lệnh khớp trong lúc yêu cầu sửa đang xử lý
  Given tôi gửi yêu cầu sửa lệnh
  When Sở báo lệnh đã khớp toàn bộ trước khi nhận yêu cầu sửa
  Then hệ thống ghi nhận yêu cầu sửa thất bại với lý do ORDER_ALREADY_FILLED
    And trạng thái lệnh hiển thị là FILLED
    And không có bút toán trùng lặp
```

---

## REQ-ORD-004 — Hủy lệnh

**Epic:** EP-06 · **Ưu tiên:** Must · **Ước lượng:** 5

```gherkin
Scenario: Hủy lệnh chưa khớp
  Given tôi có lệnh MUA 1.000 VNM giá 65.000 đ, trạng thái ACK, chưa khớp
  When tôi yêu cầu hủy lệnh
  Then Sở xác nhận hủy
    And lệnh chuyển trạng thái CANCELLED
    And toàn bộ tiền phong tỏa được giải phóng trong ≤ 5 giây

Scenario: Hủy lệnh đã khớp một phần
  Given lệnh đã khớp 300/1.000
  When tôi yêu cầu hủy
  Then chỉ phần 700 chưa khớp bị hủy
    And trạng thái lệnh là CANCELLED với filled_qty = 300
    And phong tỏa được giải phóng tương ứng phần chưa khớp

Scenario: Hủy hàng loạt
  Given tôi có 20 lệnh chưa khớp
  When tôi chọn "Hủy tất cả"
  Then hệ thống gửi yêu cầu hủy cho từng lệnh
    And hiển thị kết quả từng lệnh: thành công / thất bại kèm lý do
```

---

## REQ-ORD-005 — Theo dõi trạng thái lệnh theo thời gian thực

**Epic:** EP-06 · **Ưu tiên:** Must · **Ước lượng:** 5

```gherkin
Scenario: Nhận cập nhật khớp lệnh tức thì
  Given tôi đang mở màn hình sổ lệnh
  When lệnh của tôi khớp một phần trên sàn
  Then trong ≤ 1 giây tôi thấy khối lượng khớp và giá khớp cập nhật
    And tôi nhận thông báo đẩy trên thiết bị di động

Scenario: Khôi phục sau khi mất kết nối
  Given tôi mất kết nối mạng trong 2 phút
  When kết nối được khôi phục
  Then hệ thống đồng bộ lại toàn bộ trạng thái lệnh và danh mục
    And không hiển thị sai lệch so với dữ liệu máy chủ
```

---

## REQ-RSK-001 — Hiển thị sức mua chính xác

**Epic:** EP-07 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Sức mua phản ánh ngay sau khi đặt lệnh
  Given sức mua của tôi là 100.000.000 đ
  When tôi đặt lệnh mua trị giá 65.000.000 đ (bao gồm phí)
  Then sức mua hiển thị giảm còn khoảng 35.000.000 đ trong ≤ 1 giây

Scenario: Sức mua bao gồm hạn mức margin
  Given tôi có tiểu khoản ký quỹ với sức mua ký quỹ 50.000.000 đ
    And tiền mặt khả dụng 100.000.000 đ
  When tôi xem sức mua trên tiểu khoản ký quỹ
  Then hệ thống hiển thị tách bạch: tiền mặt, hạn mức ký quỹ khả dụng, tổng sức mua
```

---

## REQ-MD-001 — Bảng giá thời gian thực

**Epic:** EP-05 · **Ưu tiên:** Must · **Ước lượng:** 13

```gherkin
Scenario: Hiển thị bảng giá 3 bước giá mua/bán
  Given tôi mở bảng giá HOSE
  Then tôi thấy với mỗi mã: giá trần, giá sàn, giá tham chiếu,
       3 mức giá mua/bán tốt nhất kèm khối lượng,
       giá khớp gần nhất, khối lượng khớp, tổng khối lượng,
       khối lượng mua/bán của nhà đầu tư nước ngoài, room còn lại
    And dữ liệu cập nhật với độ trễ p95 ≤ 500 ms so với nguồn

Scenario: Xử lý khi mất nguồn dữ liệu thị trường
  Given kết nối tới nguồn dữ liệu bị gián đoạn
  Then bảng giá hiển thị cảnh báo "Dữ liệu chậm/không cập nhật" kèm thời điểm dữ liệu gần nhất
    And hệ thống KHÔNG hiển thị dữ liệu cũ như thể đang realtime
    And pre-trade risk chuyển sang chế độ thận trọng theo BR-RSK-06
```

---

## REQ-PTF-001 — Xem danh mục & lãi lỗ

**Epic:** EP-09 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Hiển thị danh mục đầy đủ trạng thái
  Given tôi sở hữu 1.000 VNM (800 khả dụng, 200 chờ về T+2)
  When tôi mở màn hình danh mục
  Then tôi thấy: tổng khối lượng, khối lượng khả dụng, khối lượng chờ về kèm ngày về,
       giá vốn bình quân, giá thị trường, lãi/lỗ số tiền và phần trăm

Scenario: Lãi lỗ cập nhật theo giá thị trường
  When giá VNM thay đổi
  Then lãi/lỗ chưa thực hiện cập nhật trong ≤ 2 giây
    And công thức: (giá thị trường − giá vốn) × khối lượng, chưa trừ phí bán dự kiến

Scenario: Điều chỉnh giá vốn sau sự kiện quyền
  Given tôi sở hữu 1.000 XYZ, giá vốn 40.000 đ
  When cổ phiếu XYZ chia thưởng tỷ lệ 10% vào ngày ex-date
  Then số lượng của tôi tăng lên 1.100 sau ngày thực hiện
    And giá vốn được điều chỉnh về khoảng 36.364 đ
    And lãi/lỗ không bị biến động giả do pha loãng
```

---

## REQ-ORD-006 — Đặt lệnh hộ khách hàng (môi giới)

**Epic:** EP-06 · **Ưu tiên:** Should · **Ước lượng:** 5

```gherkin
Scenario: Môi giới đặt lệnh cho khách có ủy quyền
  Given tôi là môi giới được ủy quyền hợp lệ cho tài khoản 068C123456
  When tôi đặt lệnh thay mặt khách hàng
  Then lệnh được ghi nhận với placed_by = mã nhân viên, on_behalf_of = tài khoản khách
    And khách hàng nhận thông báo về lệnh được đặt hộ
    And audit log ghi đầy đủ IP, thiết bị, kênh và thời điểm

Scenario: Từ chối đặt lệnh không có ủy quyền
  Given tôi không được ủy quyền cho tài khoản 068C999999
  When tôi cố đặt lệnh cho tài khoản này
  Then hệ thống từ chối với mã lỗi NO_PERMISSION
    And ghi lại sự kiện truy cập trái phép để bộ phận kiểm soát rà soát
```
