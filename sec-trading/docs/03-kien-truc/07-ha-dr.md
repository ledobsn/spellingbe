# 07. Tính sẵn sàng cao & Khôi phục thảm họa (HA/DR)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / SRE Lead

## 1. Mục tiêu

| Mức dịch vụ | RTO | RPO | Uptime giờ giao dịch |
|---|---|---|---|
| Tier 0 (giao dịch) | ≤ 5 phút | **0** | ≥ 99,95% |
| Tier 1 (nghiệp vụ) | ≤ 15 phút | ≤ 1 phút | ≥ 99,9% |
| Tier 2 (báo cáo, phân tích) | ≤ 4 giờ | ≤ 15 phút | ≥ 99,5% |

**RPO = 0** cho dữ liệu lệnh và sổ cái: ghi đồng bộ sang bản sao ở vùng khả dụng khác **trước khi**
phản hồi client.

## 2. Mô hình triển khai

```mermaid
flowchart TB
    subgraph DC1[Trung tâm dữ liệu chính - Site A]
        AZ1[AZ-1<br/>Tier 0 active]
        AZ2[AZ-2<br/>Tier 0 active]
        DB1[(CSDL primary)]
        DB2[(Bản sao đồng bộ)]
    end
    subgraph DC2[Trung tâm dữ liệu dự phòng - Site B]
        AZ3[AZ-3<br/>warm standby]
        DB3[(Bản sao bất đồng bộ)]
    end
    LB[Global Load Balancer] --> AZ1
    LB --> AZ2
    LB -.chuyển đổi khi thảm họa.-> AZ3
    DB1 ---|đồng bộ| DB2
    DB1 -.bất đồng bộ.-> DB3
```

| Cấp độ sự cố | Phạm vi | Cơ chế | Thời gian |
|---|---|---|---|
| Lỗi một instance | 1 pod/VM | Tự động khởi động lại, health check | Giây |
| Lỗi một vùng khả dụng (AZ) | 1 AZ | Active-active giữa AZ trong cùng site | ≤ 30 giây, tự động |
| Lỗi toàn site | Site A | Chuyển sang Site B | ≤ 15 phút, có quyết định của người |
| Mất kết nối tới Sở | Gateway | Chuyển đường truyền dự phòng | ≤ 1 phút, tự động |

## 3. Chiến lược theo thành phần

| Thành phần | HA trong site | DR sang site khác |
|---|---|---|
| Dịch vụ không trạng thái | Nhiều bản sao, tự mở rộng | Image sẵn sàng, khởi chạy theo IaC |
| `order-service` (có trạng thái) | Active-active với phân vùng theo tài khoản | Khôi phục từ event store |
| Gateway sàn | Active-standby (Sở thường chỉ cho 1 phiên hoạt động) | Kết nối dự phòng đã đăng ký với Sở |
| PostgreSQL | Primary + synchronous replica khác AZ | Asynchronous replica ở Site B |
| Kafka | Cluster nhiều AZ, `min.insync.replicas ≥ 2` | MirrorMaker sang Site B |
| Redis | Cluster + replica | Rebuild từ nguồn (cache, không phải nguồn sự thật) |
| Object storage | Sao chép chéo vùng | Sẵn có |

**Lưu ý đặc thù:** kết nối tới Sở GDCK thường bị giới hạn số phiên đồng thời. Vì vậy gateway **không**
chạy active-active tùy tiện — phải theo đúng mô hình mà Sở cho phép, và cơ chế chuyển đổi phải bảo toàn
số thứ tự tin nhắn.

## 4. Kịch bản sự cố & xử lý

| Kịch bản | Tác động | Xử lý tự động | Xử lý thủ công |
|---|---|---|---|
| Một node `order-service` chết | Giảm công suất | Cân bằng tải chuyển hướng, khởi tạo pod mới | Không |
| Mất primary PostgreSQL | Dừng ghi tạm | Tự động failover sang synchronous replica | Xác nhận sau failover |
| Mất kết nối gateway HOSE | Không đặt được lệnh HOSE | Từ chối lệnh mới với lý do rõ ràng; thử kết nối lại | Liên hệ Sở, cân nhắc đường dự phòng |
| Mất nguồn dữ liệu thị trường | Bảng giá không cập nhật | Chuyển nguồn dự phòng; gắn cảnh báo "dữ liệu cũ" | Thông báo khách hàng |
| Kafka mất một broker | Không ảnh hưởng | Replica tiếp quản | Thay broker |
| Kafka mất quorum | Xử lý bất đồng bộ dừng | Dịch vụ đường nóng vẫn nhận lệnh (ghi bền vững cục bộ) | Khôi phục cluster, phát lại sự kiện |
| Mất toàn bộ Site A | Toàn hệ thống | Không tự động | Kích hoạt quy trình DR có phê duyệt |
| Lỗi logic gây sai số dư | Sai tài sản khách | Không | Dừng nghiệp vụ liên quan, điều tra, bút toán điều chỉnh |

## 5. Suy giảm có kiểm soát (Graceful Degradation)

Nguyên tắc: **mất một phần chức năng còn hơn hành xử sai**.

| Thành phần mất | Hệ thống vẫn phải làm được | Hệ thống phải từ chối |
|---|---|---|
| Dữ liệu thị trường | Xem danh mục, hủy lệnh, xem lệnh cũ | Đặt lệnh MP/ATO/ATC (không định giá phong tỏa được) — hoặc dùng giá trần với cảnh báo |
| `margin-service` | Giao dịch bằng tiền mặt sẵn có | Mọi giao dịch sử dụng hạn mức ký quỹ |
| `derivatives-margin-service` | Đóng vị thế | Mở vị thế mới |
| `notification-service` | Toàn bộ giao dịch | Không (chỉ chậm thông báo, phải gửi bù sau) |
| `reporting-service` | Toàn bộ giao dịch | Không |
| Gateway sàn | Xem, hủy lệnh đã gửi (nếu kênh hủy còn) | Đặt lệnh mới |

**Cấm:** bỏ qua kiểm tra rủi ro khi dịch vụ rủi ro không phản hồi. Timeout ⇒ **từ chối lệnh**.

## 6. Quy trình chuyển đổi DR

```mermaid
sequenceDiagram
    participant OPS as Trực vận hành
    participant IM as Chỉ huy sự cố
    participant MGT as Ban lãnh đạo
    participant SYS as Hệ thống
    participant REG as Sở / VSDC / UBCKNN

    OPS->>IM: Báo sự cố mất site
    IM->>IM: Đánh giá trong ≤ 5 phút
    IM->>MGT: Đề xuất kích hoạt DR
    MGT-->>IM: Phê duyệt
    IM->>SYS: Kích hoạt kịch bản DR (runbook)
    SYS->>SYS: Nâng replica lên primary, khởi chạy dịch vụ Site B
    SYS->>SYS: Đối chiếu trạng thái lệnh với Sở trước khi mở giao dịch
    IM->>REG: Thông báo sự cố theo quy định
    IM->>OPS: Xác nhận mở lại dịch vụ
```

**Điều kiện bắt buộc trước khi mở lại giao dịch sau DR:**
1. Đối chiếu toàn bộ lệnh đang mở với Sở (order status request).
2. Đối chiếu số dư tiền và chứng khoán với bản ghi cuối cùng.
3. Xác nhận không có lệnh nào ở trạng thái không xác định.
4. Thông báo khách hàng về khoảng thời gian gián đoạn.

## 7. Diễn tập

| Loại diễn tập | Tần suất | Phạm vi |
|---|---|---|
| Failover CSDL | Hằng quý | Môi trường sản xuất, ngoài giờ giao dịch |
| Chuyển đổi site (DR drill) | 2 lần/năm | Toàn hệ thống, có đo RTO/RPO thực tế |
| Chaos engineering | Hằng tháng | Môi trường tiền sản xuất: giết pod, chậm mạng, mất phụ thuộc |
| Game day sự cố | Hằng quý | Diễn tập quy trình con người, không chỉ kỹ thuật |
| Khôi phục từ backup | Hằng tháng | Khôi phục thử một CSDL, đo thời gian |

Mỗi diễn tập có biên bản: thời gian thực tế, sai khác so với runbook, hành động cải tiến, người chịu trách nhiệm.

## 8. Chỉ số theo dõi liên tục

| Chỉ số | Ngưỡng cảnh báo |
|---|---|
| Độ trễ sao chép CSDL | > 1 giây |
| Độ trễ MirrorMaker Kafka | > 30 giây |
| Tuổi backup gần nhất | > 26 giờ |
| Kết quả health check DR site | Bất kỳ lỗi nào |
| Thời gian kể từ lần diễn tập DR gần nhất | > 6 tháng |
| Dung lượng còn lại của cluster | < 30% |
