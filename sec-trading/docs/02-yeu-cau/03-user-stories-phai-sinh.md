# 03. User Stories — Chứng khoán phái sinh

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA — miền Derivatives

Ký hiệu: `REQ-DER-*`.

---

## REQ-DER-001 — Mở tài khoản giao dịch phái sinh

**Epic:** EP-23 · **Ưu tiên:** Must · **Ước lượng:** 8

> **Là** nhà đầu tư đã có tài khoản cơ sở,
> **tôi muốn** mở tài khoản giao dịch phái sinh trực tuyến,
> **để** giao dịch hợp đồng tương lai.

```gherkin
Scenario: Mở tài khoản phái sinh thành công
  Given tôi có tài khoản cơ sở ở trạng thái ACTIVE
    And tôi chưa có tiểu khoản phái sinh
  When tôi đăng ký mở tài khoản phái sinh
    And tôi đọc, xác nhận đã hiểu tài liệu cảnh báo rủi ro
    And tôi ký phụ lục hợp đồng bằng OTP
  Then hệ thống tạo tiểu khoản phái sinh trạng thái PENDING
    And gửi đăng ký tài khoản ký quỹ tới VSDC
    And khi VSDC xác nhận, tiểu khoản chuyển ACTIVE
    And tôi nhận thông báo kèm hướng dẫn nộp ký quỹ

Scenario: Từ chối khi chưa xác nhận hiểu rủi ro
  When tôi bỏ qua bước xác nhận cảnh báo rủi ro
  Then hệ thống không cho phép hoàn tất đăng ký
    And hiển thị thông báo yêu cầu đọc và xác nhận
```

---

## REQ-DER-002 — Nộp và rút ký quỹ

**Epic:** EP-23 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Chuyển tiền từ tiểu khoản cơ sở sang tài khoản ký quỹ phái sinh
  Given tiểu khoản cơ sở của tôi có 200.000.000 đ khả dụng
  When tôi chuyển 100.000.000 đ sang tài khoản ký quỹ phái sinh
  Then hệ thống ghi nợ tiểu khoản cơ sở, ghi có tài khoản ký quỹ
    And gửi yêu cầu nộp ký quỹ tới VSDC
    And tài sản ký quỹ khả dụng tăng sau khi VSDC xác nhận
    And hai sổ cái vẫn tách biệt, không bù trừ lẫn nhau

Scenario: Từ chối rút ký quỹ làm vi phạm ngưỡng
  Given tôi đang có vị thế mở với IM yêu cầu 112.000.000 đ
    And tài sản ký quỹ là 130.000.000 đ
  When tôi yêu cầu rút 50.000.000 đ
  Then hệ thống từ chối với mã lỗi MARGIN_WITHDRAWAL_LIMIT
    And hiển thị số tiền tối đa được phép rút
```

---

## REQ-DER-003 — Đặt lệnh mở vị thế

**Epic:** EP-23 · **Ưu tiên:** Must · **Ước lượng:** 13

```gherkin
Scenario: Mở vị thế mua (long) thành công
  Given tài sản ký quỹ khả dụng của tôi là 150.000.000 đ
    And mã VN30F2609 có giá hiện tại 1.320,0 điểm
    And tỷ lệ ký quỹ ban đầu là 17%
  When tôi đặt lệnh MUA 5 hợp đồng VN30F2609 giá 1.320,0
  Then hệ thống tính IM yêu cầu = 1.320,0 × 100.000 × 5 × 17% = 112.200.000 đ
    And kiểm tra ký quỹ đủ, giới hạn vị thế chưa vượt
    And gửi lệnh tới HNX
    And khi khớp, vị thế của tôi là LONG 5 hợp đồng, giá vào 1.320,0

Scenario: Từ chối khi không đủ ký quỹ
  Given tài sản ký quỹ khả dụng là 50.000.000 đ
  When tôi đặt lệnh MUA 5 hợp đồng VN30F2609 giá 1.320,0
  Then hệ thống từ chối với mã lỗi INSUFFICIENT_MARGIN
    And thông báo hiển thị IM yêu cầu, tài sản ký quỹ hiện có và số hợp đồng tối đa có thể mở

Scenario: Từ chối khi vượt giới hạn vị thế
  Given tôi là nhà đầu tư cá nhân với giới hạn 5.000 hợp đồng
    And vị thế ròng hiện tại là LONG 4.990 hợp đồng
  When tôi đặt lệnh MUA thêm 20 hợp đồng
  Then hệ thống từ chối với mã lỗi POSITION_LIMIT_EXCEEDED
    And thông báo nêu rõ vị thế hiện tại, giới hạn và số hợp đồng còn được mở

Scenario: Bán khống mở vị thế short
  Given tôi không có vị thế nào trên VN30F2609
  When tôi đặt lệnh BÁN 3 hợp đồng VN30F2609
  Then hệ thống chấp nhận (không yêu cầu sở hữu trước)
    And sau khi khớp, vị thế là SHORT 3 hợp đồng
```

---

## REQ-DER-004 — Đóng vị thế & đảo chiều

**Epic:** EP-23 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Đóng một phần vị thế long
  Given tôi đang LONG 5 hợp đồng VN30F2609, giá vào bình quân 1.320,0
  When tôi đặt lệnh BÁN 2 hợp đồng và khớp tại giá 1.330,0
  Then vị thế còn lại là LONG 3 hợp đồng
    And lãi đã thực hiện = (1.330,0 − 1.320,0) × 100.000 × 2 = 2.000.000 đ
    And IM yêu cầu giảm tương ứng

Scenario: Lệnh vượt số vị thế gây đảo chiều
  Given tôi đang LONG 3 hợp đồng VN30F2609
  When tôi đặt lệnh BÁN 5 hợp đồng và khớp toàn bộ
  Then 3 hợp đồng đóng vị thế long (ghi nhận lãi/lỗ thực hiện)
    And 2 hợp đồng mở vị thế short mới tại giá khớp
    And hệ thống kiểm tra đủ ký quỹ cho phần mở mới TRƯỚC khi gửi lệnh

Scenario: Ưu tiên kiểm tra nhẹ hơn cho lệnh đóng vị thế
  Given tỷ lệ sử dụng tài sản ký quỹ của tôi là 92% (vùng nguy hiểm)
  When tôi đặt lệnh đóng bớt vị thế
  Then hệ thống CHO PHÉP lệnh đóng vị thế
    And vẫn CHẶN mọi lệnh mở vị thế mới
```

---

## REQ-DER-005 — Theo dõi lãi/lỗ và ký quỹ thời gian thực

**Epic:** EP-24 · **Ưu tiên:** Must · **Ước lượng:** 13

```gherkin
Scenario: MtM cập nhật theo giá thị trường
  Given tôi đang LONG 5 hợp đồng VN30F2609, giá vào 1.320,0
  When giá thị trường chuyển sang 1.315,0
  Then trong ≤ 2 giây tôi thấy lãi/lỗ chưa thực hiện = −2.500.000 đ
    And tỷ lệ sử dụng tài sản ký quỹ được tính lại và hiển thị

Scenario: Hiển thị minh bạch công thức ký quỹ
  When tôi mở màn hình chi tiết ký quỹ
  Then tôi thấy: giá trị hợp đồng, tỷ lệ ký quỹ áp dụng, IM yêu cầu,
       VM lãi/lỗ, phí phải trả, tài sản ký quỹ hợp lệ, tỷ lệ sử dụng,
       và số tiền cần bổ sung để về mức an toàn
```

---

## REQ-DER-006 — Cảnh báo & gọi ký quỹ

**Epic:** EP-24, EP-25 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Cảnh báo khi vượt ngưỡng 80%
  Given tỷ lệ sử dụng tài sản ký quỹ của tôi là 78%
  When giá thị trường biến động làm tỷ lệ tăng lên 82%
  Then trong ≤ 5 giây hệ thống tạo thông báo gọi ký quỹ
    And gửi qua tối thiểu 2 kênh (push + SMS/email)
    And chặn mọi lệnh mở vị thế mới của tôi
    And cán bộ quản trị rủi ro thấy tôi trong danh sách cảnh báo

Scenario: Đóng vị thế bắt buộc khi vượt 100%
  Given tỷ lệ sử dụng tài sản ký quỹ của tôi vượt 100%
    And tôi không bổ sung trong thời hạn quy định
  Then hệ thống sinh lệnh đóng vị thế bắt buộc
    And chỉ đóng đủ số hợp đồng để đưa tỷ lệ về ngưỡng an toàn cộng biên cấu hình
    And ghi log đầy đủ: tỷ lệ trước/sau, số hợp đồng đóng, căn cứ
    And tôi nhận thông báo ngay sau khi lệnh được thực hiện
```

---

## REQ-DER-007 — Đáo hạn hợp đồng

**Epic:** EP-26 · **Ưu tiên:** Must · **Ước lượng:** 8

```gherkin
Scenario: Cảnh báo trước ngày đáo hạn
  Given tôi đang có vị thế trên VN30F2609 sắp đáo hạn
  When còn 3 phiên giao dịch tới ngày đáo hạn
  Then tôi nhận thông báo nhắc kèm hướng dẫn chuyển vị thế sang tháng kế tiếp
    And hệ thống KHÔNG tự động chuyển vị thế

Scenario: Thanh toán khi đáo hạn
  Given tôi đang LONG 5 hợp đồng VN30F2609, giá vào bình quân 1.320,0
  When đến ngày giao dịch cuối cùng và giá thanh toán cuối cùng là 1.335,0
  Then vị thế của tôi tự động đóng
    And lãi = (1.335,0 − 1.320,0) × 100.000 × 5 = 7.500.000 đ
    And tiền được ghi có vào tài khoản ký quỹ theo lịch thanh toán của VSDC
    And IM của mã đáo hạn được giải phóng

Scenario: Chặn mở vị thế mới trên mã đáo hạn
  Given hôm nay là ngày giao dịch cuối cùng của VN30F2609
  When thời điểm hiện tại vượt mốc cấu hình (ví dụ 14:30)
  Then hệ thống chỉ chấp nhận lệnh ĐÓNG vị thế trên mã này
    And từ chối lệnh mở vị thế mới với mã lỗi CONTRACT_EXPIRING
```

---

## REQ-DER-008 — Đối soát vị thế và ký quỹ với VSDC

**Epic:** EP-27 · **Ưu tiên:** Must · **Ước lượng:** 13

```gherkin
Scenario: Đối soát khớp hoàn toàn
  Given batch cuối ngày đã chạy
  When hệ thống nhận file vị thế cuối ngày từ VSDC
  Then hệ thống so khớp từng tài khoản, từng mã hợp đồng
    And khi khớp 100%, ghi nhận trạng thái đối soát THÀNH CÔNG
    And sinh báo cáo đối soát lưu trữ

Scenario: Phát hiện sai lệch vị thế
  Given hệ thống ghi nhận tài khoản X đang LONG 10 hợp đồng
  When file VSDC ghi nhận LONG 8 hợp đồng
  Then hệ thống tạo sự cố đối soát mức NGHIÊM TRỌNG
    And cảnh báo tới back office và quản trị rủi ro ngay lập tức
    And liệt kê các giao dịch liên quan để truy vết
    And chặn mở vị thế mới trên tài khoản đó cho tới khi được xử lý
```

---

## REQ-DER-009 — Quản lý tài sản ký quỹ bằng chứng khoán

**Epic:** EP-24 · **Ưu tiên:** Should · **Ước lượng:** 8

```gherkin
Scenario: Nộp chứng khoán làm tài sản ký quỹ
  Given mã ABC nằm trong danh mục chứng khoán được chấp nhận ký quỹ với tỷ lệ chiết khấu 30%
    And tôi sở hữu 10.000 ABC khả dụng, giá 50.000 đ
  When tôi nộp 10.000 ABC làm tài sản ký quỹ
  Then giá trị ký quỹ ghi nhận = 10.000 × 50.000 × (1 − 30%) = 350.000.000 đ
    And chứng khoán chuyển sang trạng thái phong tỏa ký quỹ
    And hệ thống kiểm tra tỷ lệ ký quỹ bằng tiền tối thiểu vẫn được đảm bảo

Scenario: Từ chối khi tỷ lệ tiền tối thiểu không đạt
  Given tỷ lệ ký quỹ bằng tiền tối thiểu theo quy định là 80%
  When việc nộp chứng khoán làm tỷ lệ tiền giảm xuống dưới mức tối thiểu
  Then hệ thống từ chối với mã lỗi CASH_MARGIN_RATIO_VIOLATION
```
