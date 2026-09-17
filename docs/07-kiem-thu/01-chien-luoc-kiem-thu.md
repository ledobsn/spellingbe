# 01. Chiến lược kiểm thử

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** QA Lead

## 1. Nguyên tắc

1. **Sai số dư khách hàng là lỗi không được phép lọt.** Mọi luồng chạm tài sản phải có kiểm thử tự động.
2. **Kiểm thử là tài sản chung**, không phải việc riêng của QA.
3. **Kiểm thử càng sớm càng rẻ** — dịch chuyển kiểm thử về phía trái.
4. **Kiểm thử luồng ngoại lệ được ưu tiên ngang luồng chính** trong hệ thống tài chính.
5. **Không có kiểm thử thủ công lặp lại** — đã lặp thì phải tự động hóa.

## 2. Kim tự tháp kiểm thử

```mermaid
flowchart TB
    E2E["E2E / UAT<br/>~5% — luồng nghiệp vụ đầu-cuối"]
    INT["Kiểm thử tích hợp<br/>~25% — giữa dịch vụ, với CSDL, với mock sàn"]
    CONTRACT["Contract test<br/>~10% — hợp đồng API & sự kiện"]
    UNIT["Unit test<br/>~60% — logic nghiệp vụ, tính toán"]
    UNIT --> CONTRACT --> INT --> E2E
```

## 3. Các cấp kiểm thử

| Cấp | Phạm vi | Công cụ | Ai viết | Khi chạy |
|---|---|---|---|---|
| Unit | Hàm, lớp, quy tắc nghiệp vụ | JUnit 5, AssertJ | Dev | Mỗi commit |
| Contract | Hợp đồng API, schema sự kiện | Pact / Spring Cloud Contract | Dev | Mỗi commit |
| Tích hợp | Dịch vụ + CSDL + Kafka + mock ngoài | Testcontainers | Dev + QA | Mỗi merge |
| Hệ thống | Nhiều dịch vụ, luồng nghiệp vụ | Kịch bản tự động | QA | Hằng đêm + trước phát hành |
| Hiệu năng | Tải, đỉnh, bền, chịu đựng | k6, Gatling | QA + SRE | Hằng tuần + trước phát hành lớn |
| Bảo mật | SAST, DAST, SCA, pen-test | Công cụ + bên thứ ba | Security | CI + định kỳ |
| Chứng nhận với Sở | Bộ test case của HOSE/HNX/VSDC | Theo yêu cầu của Sở | QA + Dev | Trước go-live |
| UAT | Nghiệp vụ nghiệm thu | Thủ công có kịch bản | Nghiệp vụ | Trước mỗi baseline |

## 4. Khu vực trọng yếu bắt buộc phủ kín

| Khu vực | Lý do | Yêu cầu độ phủ |
|---|---|---|
| Tính sức mua, sức bán | Sai ⇒ cho đặt lệnh vượt tài sản | 100% nhánh |
| Phong tỏa & giải phóng tiền/chứng khoán | Sai ⇒ mất/dư tiền khách hàng | 100% nhánh |
| Máy trạng thái lệnh | Sai ⇒ trạng thái không nhất quán | 100% chuyển trạng thái |
| Tính giá vốn bình quân | Sai ⇒ lãi/lỗ sai | 100% nhánh |
| Tính phí, thuế | Sai ⇒ thu sai tiền khách | 100% bậc phí |
| Tính tỷ lệ ký quỹ margin (RTT) | Sai ⇒ call margin oan hoặc bỏ sót | 100% nhánh |
| Tính IM/VM phái sinh | Sai ⇒ rủi ro tài chính lớn | 100% nhánh |
| Bù trừ vị thế phái sinh (net, đảo chiều) | Logic phức tạp, dễ sai | 100% nhánh |
| Tính quyền của cổ đông | Sai ⇒ sai tài sản, khiếu nại | 100% loại sự kiện |
| Điều chỉnh giá tham chiếu ngày ex-date | Sai ⇒ biên độ sai toàn thị trường | 100% công thức |
| Bút toán sổ cái | Sai ⇒ mất cân đối | 100% loại bút toán |
| Idempotency | Sai ⇒ ghi trùng | Mọi endpoint ghi |

## 5. Kiểm thử theo hợp đồng (Contract Testing)

```mermaid
flowchart LR
    C[Consumer viết kỳ vọng] --> P[Pact broker]
    P --> V[Provider xác minh trong CI]
    V -->|Đạt| M[Cho phép deploy]
    V -->|Không đạt| B[Chặn deploy, thông báo cả hai bên]
```

Áp dụng cho: API giữa các dịch vụ nội bộ, schema sự kiện Kafka, API công khai với ứng dụng web/mobile.

**Quy tắc:** provider không được phá vỡ hợp đồng mà consumer đang dùng. Muốn thay đổi phá vỡ ⇒ tạo phiên
bản mới, cùng tồn tại cho đến khi consumer chuyển đổi xong.

## 6. Mock gateway sàn

Thành phần quan trọng bậc nhất của môi trường kiểm thử, phải mô phỏng được:

| Khả năng | Mục đích |
|---|---|
| Xác nhận lệnh, từ chối lệnh với đủ mã lý do | Kiểm thử luồng chính và ngoại lệ |
| Khớp lệnh toàn bộ / một phần / nhiều lần | Kiểm thử cập nhật trạng thái |
| Chuyển trạng thái phiên (ATO, liên tục, ATC, đóng cửa) | Kiểm thử validation theo phiên |
| Độ trễ có thể cấu hình | Kiểm thử timeout và hiệu năng |
| Mất kết nối, mất bản tin, sai số thứ tự | Kiểm thử khả năng phục hồi |
| Hủy kết quả giao dịch | Kiểm thử luồng đảo bút toán |
| Đẩy dữ liệu thị trường theo kịch bản | Kiểm thử MtM, call margin |

## 7. Dữ liệu kiểm thử

| Nguyên tắc | Chi tiết |
|---|---|
| Không dùng dữ liệu thật trên môi trường phi sản xuất | Trừ UAT với dữ liệu đã ẩn danh và có phê duyệt |
| Sinh dữ liệu theo kịch bản | Bộ sinh dữ liệu có tham số: số tài khoản, quy mô danh mục, mức rủi ro |
| Dữ liệu biên | Số dư = 0, giá trần/sàn, khối lượng tối đa, vị thế sát giới hạn |
| Khả năng tái lập | Cùng seed ⇒ cùng dữ liệu; kiểm thử không phụ thuộc thứ tự chạy |
| Dọn dẹp | Mỗi bộ kiểm thử tự tạo và tự dọn dữ liệu của mình |

## 8. Kiểm thử hiệu năng

| Loại | Kịch bản | Tiêu chí đạt |
|---|---|---|
| Tải (load) | 3.000 lệnh/giây trong 30 phút | p99 ≤ 150 ms, tỷ lệ lỗi < 0,01% |
| Đỉnh (spike) | Tăng vọt lên 10.000 lệnh/giây trong 60 giây | Không mất lệnh, phục hồi < 2 phút |
| Bền (soak) | 1.500 lệnh/giây trong 8 giờ | Không rò rỉ bộ nhớ, độ trễ không trôi |
| Chịu đựng (stress) | Tăng dần tới khi hỏng | Xác định giới hạn, suy giảm có kiểm soát |
| Mở phiên | Dồn lệnh vào phiên ATO/ATC | Không nghẽn hàng đợi |
| WebSocket | 200.000 kết nối đồng thời | Độ trễ đẩy p95 ≤ 500 ms |

## 9. Kiểm thử khả năng phục hồi (Chaos)

| Thí nghiệm | Kỳ vọng |
|---|---|
| Giết ngẫu nhiên pod dịch vụ | Không mất lệnh, không lỗi người dùng thấy được |
| Ngắt kết nối CSDL 30 giây | Dịch vụ từ chối rõ ràng, phục hồi tự động |
| Làm chậm mạng 500 ms | Circuit breaker hoạt động, không lan truyền sự cố |
| Mất một broker Kafka | Không ảnh hưởng, replica tiếp quản |
| Mất mock gateway sàn | Lệnh bị từ chối với `EXCHANGE_UNAVAILABLE`, không treo |
| Đồng hồ lệch 5 giây | Phát hiện và cảnh báo |
| Đầy đĩa | Cảnh báo trước khi dịch vụ hỏng |

## 10. Tiêu chí vào/ra của kiểm thử

**Tiêu chí vào (Entry):**
- Yêu cầu đã `Approved`, có tiêu chí chấp nhận.
- Môi trường sẵn sàng, dữ liệu kiểm thử đã chuẩn bị.
- Bản build đã qua unit test và contract test.

**Tiêu chí ra (Exit):**
- 100% ca kiểm thử bắt buộc đã chạy.
- Không còn lỗi Blocker/Critical.
- Lỗi Major đã có phương án xử lý và được PO chấp nhận.
- Kiểm thử hồi quy tự động xanh.
- Kiểm thử hiệu năng đạt ngưỡng NFR.
- Ma trận truy vết cho thấy độ phủ 100% yêu cầu.

## 11. Quản lý lỗi

| Mức | Định nghĩa | Thời gian xử lý |
|---|---|---|
| Blocker | Chặn kiểm thử tiếp; sai tài sản khách hàng | Ngay lập tức |
| Critical | Chức năng chính không dùng được, không có đường vòng | ≤ 1 ngày làm việc |
| Major | Chức năng lỗi nhưng có đường vòng | ≤ 3 ngày làm việc |
| Minor | Ảnh hưởng nhỏ tới trải nghiệm | Theo ưu tiên backlog |
| Trivial | Lỗi hiển thị, chính tả | Theo ưu tiên backlog |

**Quy tắc:** mọi lỗi liên quan đến **tính toán tiền, chứng khoán, ký quỹ** mặc định là **Blocker**
cho đến khi chứng minh được tác động nhỏ hơn.
