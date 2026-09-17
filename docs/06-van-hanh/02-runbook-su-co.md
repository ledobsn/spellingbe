# 02. Runbook xử lý sự cố

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** SRE Lead

## 1. Phân loại mức độ sự cố

| Mức | Định nghĩa | Ví dụ | Phản hồi | Thông báo |
|---|---|---|---|---|
| **P1** | Dừng giao dịch hoặc sai tài sản khách hàng | Không đặt được lệnh; số dư sai; mất kết nối sàn giờ cao điểm | Ngay lập tức, 24/7 | Ban lãnh đạo + cơ quan quản lý |
| **P2** | Ảnh hưởng lớn, còn đường vòng | Bảng giá chậm; danh mục cập nhật trễ; một kênh lỗi | ≤ 15 phút | Trưởng bộ phận |
| **P3** | Ảnh hưởng hạn chế | Báo cáo trễ; một chức năng phụ lỗi | ≤ 2 giờ làm việc | Đội phụ trách |
| **P4** | Không ảnh hưởng người dùng | Cảnh báo dung lượng; log bất thường | ≤ 2 ngày làm việc | Đội phụ trách |

**Nguyên tắc leo thang:** P1 chưa khắc phục trong 30 phút ⇒ báo Ban lãnh đạo. P2 quá 2 giờ ⇒ nâng lên P1.

## 2. Vai trò khi có sự cố

| Vai trò | Trách nhiệm |
|---|---|
| **Chỉ huy sự cố (IC)** | Ra quyết định, không tự tay sửa; điều phối và giữ nhịp |
| Kỹ sư xử lý | Chẩn đoán và khắc phục |
| Người ghi chép | Ghi dòng thời gian, quyết định, hành động |
| Người liên lạc | Cập nhật nội bộ, khách hàng, cơ quan quản lý |
| Chuyên gia nghiệp vụ | Đánh giá tác động nghiệp vụ, quyết định phương án bù trừ |

## 3. Quy trình chung

```mermaid
flowchart LR
    A[Phát hiện<br/>cảnh báo/khách hàng báo] --> B[Xác nhận & phân loại]
    B --> C[Lập kênh xử lý<br/>chỉ định IC]
    C --> D[Giảm thiểu tác động<br/>ưu tiên hơn tìm nguyên nhân gốc]
    D --> E[Khắc phục]
    E --> F[Xác minh]
    F --> G[Thông báo kết thúc]
    G --> H[Đánh giá sau sự cố<br/>không đổ lỗi cá nhân]
    H --> I[Hành động cải tiến có người chịu trách nhiệm và hạn]
```

> **Ưu tiên tuyệt đối:** khôi phục dịch vụ trước, tìm nguyên nhân gốc sau. Nhưng **thu thập bằng chứng
> trước khi khởi động lại** (log, dump, snapshot) — nếu không sẽ mất dấu vết điều tra.

---

## 4. Runbook theo tình huống

### RB-01 — Mất kết nối gateway sàn (`ALT-GW-DOWN`)

**Triệu chứng:** heartbeat gateway mất; lệnh bị từ chối với `EXCHANGE_UNAVAILABLE`.

| Bước | Hành động |
|---|---|
| 1 | Xác nhận phạm vi: một sàn hay tất cả; một gateway hay toàn bộ |
| 2 | Kiểm tra trạng thái đường truyền và thiết bị mạng tới Sở |
| 3 | Kiểm tra thông báo sự cố từ Sở (nhiều khi lỗi ở phía Sở) |
| 4 | Nếu lỗi phía ta: chuyển sang kết nối dự phòng theo quy trình đã đăng ký với Sở |
| 5 | **Trước khi nhận lệnh trở lại**: gửi yêu cầu truy vấn trạng thái lệnh, đối chiếu toàn bộ lệnh đang mở |
| 6 | Xác nhận không có lệnh ở trạng thái không xác định |
| 7 | Mở lại nhận lệnh; thông báo khách hàng |

**Tuyệt đối không:** mở lại nhận lệnh trước khi đối chiếu xong trạng thái lệnh với Sở.

---

### RB-02 — Sai lệch đối soát (`ALT-REC-DIFF`)

**Triệu chứng:** đối soát với VSDC/ngân hàng/Sở có chênh lệch ≠ 0.

| Bước | Hành động |
|---|---|
| 1 | **Chặn mọi bút toán điều chỉnh tự động** cho đến khi làm rõ |
| 2 | Phân loại: lệch thời điểm (timing) hay lệch dữ liệu thực |
| 3 | Truy vết đến từng giao dịch gốc bằng `reference_id` |
| 4 | Xác định bên nào sai: nội bộ hay đối tác |
| 5 | Nếu nội bộ sai: lập phương án bút toán điều chỉnh, phê duyệt hai lớp |
| 6 | Nếu đối tác sai: liên hệ chính thức, lưu văn bản trao đổi |
| 7 | Đóng sai lệch, ghi hồ sơ, báo cáo Ban Kiểm soát |
| 8 | Nếu ảnh hưởng tài sản khách hàng: thông báo khách hàng và khắc phục trong ngày làm việc |

**Không bao giờ:** sửa trực tiếp số dư để "cho khớp". Luôn ghi bút toán điều chỉnh có nguồn gốc.

---

### RB-03 — Dữ liệu thị trường gián đoạn (`MARKET_DATA_STALE`)

| Bước | Hành động |
|---|---|
| 1 | Xác nhận nguồn chính im lặng bao lâu |
| 2 | Kiểm tra nguồn dự phòng đã tự động tiếp quản chưa |
| 3 | Nếu chưa: chuyển thủ công sang nguồn dự phòng |
| 4 | Đảm bảo client hiển thị `data_freshness = STALE` — **không hiển thị dữ liệu cũ như trực tiếp** |
| 5 | Kiểm tra pre-trade risk đã chuyển chế độ thận trọng (chặn lệnh thị trường nếu không định giá được) |
| 6 | Thông báo khách hàng qua kênh trong ứng dụng |
| 7 | Sau khi khôi phục: kiểm tra có mất bản tin (gap) không, yêu cầu gửi lại nếu hỗ trợ |

---

### RB-04 — Hàng đợi lệnh tồn đọng / độ trễ tăng

| Bước | Hành động |
|---|---|
| 1 | Xem metric: độ trễ p99, độ dài hàng đợi, mức sử dụng CPU/bộ nhớ |
| 2 | Xác định nút thắt: OMS, risk service, gateway, hay CSDL |
| 3 | Mở rộng theo chiều ngang nếu là dịch vụ không trạng thái |
| 4 | Kiểm tra có truy vấn CSDL chậm bất thường không (khóa, thiếu chỉ mục) |
| 5 | Nếu quá tải thực sự: bật throttle theo tài khoản, ưu tiên lệnh hủy hơn lệnh đặt |
| 6 | Thông báo minh bạch cho khách hàng |
| 7 | Cân nhắc tạm dừng chức năng phụ để giải phóng tài nguyên |

**Không bao giờ:** tắt kiểm tra rủi ro để tăng tốc.

---

### RB-05 — Nghi ngờ số dư khách hàng sai

**Đây là sự cố P1 bất kể quy mô.**

| Bước | Hành động |
|---|---|
| 1 | Xác định phạm vi: một tài khoản hay hệ thống |
| 2 | **Phong tỏa giao dịch tài khoản bị ảnh hưởng** (không cho phát sinh thêm) |
| 3 | Tính lại số dư từ bút toán gốc, so với số dư hiển thị |
| 4 | Truy vết bút toán đầu tiên gây lệch bằng `transaction_id`, `reference_id` |
| 5 | Xác định nguyên nhân: lỗi mã nguồn, ghi trùng, thiếu bút toán, hay lỗi dữ liệu đầu vào |
| 6 | Lập phương án khắc phục + bút toán điều chỉnh, phê duyệt hai lớp |
| 7 | Rà soát toàn bộ tài khoản có thể bị ảnh hưởng bởi cùng nguyên nhân |
| 8 | Thông báo và bồi hoàn khách hàng nếu có thiệt hại |
| 9 | Báo cáo Ban Kiểm soát và cơ quan quản lý theo quy định |

---

### RB-06 — Gọi ký quỹ / giải chấp bị lỗi

| Bước | Hành động |
|---|---|
| 1 | Xác định sai ở đâu: tính toán tỷ lệ, sinh thông báo, hay sinh lệnh bán |
| 2 | Nếu **tính sai dẫn đến gọi ký quỹ oan**: dừng ngay, thu hồi thông báo, xin lỗi khách hàng |
| 3 | Nếu **bán giải chấp sai**: dừng ngay các lệnh chưa gửi; đánh giá thiệt hại lệnh đã khớp |
| 4 | Nếu **bỏ sót gọi ký quỹ**: đánh giá rủi ro tín dụng, xử lý theo quy trình QTRR |
| 5 | Tính lại toàn bộ tài khoản bằng dữ liệu đúng |
| 6 | Lập hồ sơ bồi thường nếu khách hàng bị thiệt hại do lỗi hệ thống |
| 7 | Báo cáo Hội đồng rủi ro |

---

### RB-07 — Batch EOD thất bại

| Bước | Hành động |
|---|---|
| 1 | Xác định job nào thất bại và có phải job bắt buộc không |
| 2 | Kiểm tra dữ liệu đầu vào đã đến đủ chưa (file Sở/VSDC/ngân hàng) |
| 3 | Nếu do dữ liệu chưa đến: liên hệ đối tác, theo dõi hạn chót nghiệp vụ |
| 4 | Nếu do lỗi kỹ thuật: khắc phục và chạy lại (job idempotent nên an toàn) |
| 5 | Nếu do lỗi dữ liệu: điều tra, lập phương án, phê duyệt trước khi chạy lại |
| 6 | Theo dõi chuỗi job phụ thuộc, ưu tiên job có hạn chót với VSDC |
| 7 | Nếu không kịp hạn: báo cáo lãnh đạo, thông báo VSDC/cơ quan quản lý theo quy định |

---

### RB-08 — Nghi ngờ chiếm đoạt tài khoản khách hàng

| Bước | Hành động |
|---|---|
| 1 | **Phong tỏa ngay** tài khoản: chặn đặt lệnh và rút tiền |
| 2 | Vô hiệu hóa toàn bộ phiên đăng nhập đang hoạt động |
| 3 | Liên hệ khách hàng qua kênh đã đăng ký (gọi điện, không chỉ nhắn tin) |
| 4 | Thu thập bằng chứng: log đăng nhập, thiết bị, IP, lịch sử giao dịch |
| 5 | Đánh giá thiệt hại; nếu có lệnh/rút tiền trái phép, phối hợp xử lý |
| 6 | Báo cáo bộ phận an ninh thông tin và tuân thủ |
| 7 | Khôi phục quyền truy cập sau khi xác minh danh tính chặt chẽ |
| 8 | Rà soát xem có tài khoản khác bị tấn công theo cùng cách không |

---

## 5. Danh sách liên hệ khẩn cấp

| Vai trò | Kênh | Thời gian phản hồi cam kết |
|---|---|---|
| Trực SRE | Hệ thống gọi tự động | ≤ 5 phút, 24/7 |
| Trưởng bộ phận CNTT | Điện thoại | ≤ 15 phút |
| Trưởng bộ phận Vận hành nghiệp vụ | Điện thoại | ≤ 15 phút giờ hành chính |
| Quản trị rủi ro | Điện thoại | ≤ 15 phút giờ giao dịch |
| Tuân thủ – Pháp chế | Điện thoại | ≤ 30 phút giờ hành chính |
| Đầu mối HOSE / HNX | Theo hợp đồng thành viên | Theo SLA |
| Đầu mối VSDC | Theo hợp đồng thành viên | Theo SLA |
| Đầu mối ngân hàng thanh toán | Theo hợp đồng | Theo SLA |

> Danh sách số điện thoại cụ thể lưu trong hệ thống quản lý trực, **không đưa vào repository**.

## 6. Đánh giá sau sự cố (Post-mortem)

Bắt buộc với mọi sự cố P1 và P2, hoàn tất trong **5 ngày làm việc**.

Nội dung bắt buộc:
- Dòng thời gian chi tiết (phát hiện, chẩn đoán, khắc phục, xác minh).
- Tác động: số khách hàng, số lệnh, giá trị, thời gian gián đoạn.
- Nguyên nhân gốc (dùng kỹ thuật 5 Whys hoặc tương đương).
- Vì sao không phát hiện sớm hơn.
- Vì sao khắc phục không nhanh hơn.
- Hành động cải tiến: mỗi hành động có người chịu trách nhiệm và hạn hoàn thành.

**Văn hóa không đổ lỗi:** phân tích hệ thống và quy trình, không truy cứu cá nhân. Mục tiêu là hệ thống
lần sau không hỏng theo cách đó.
