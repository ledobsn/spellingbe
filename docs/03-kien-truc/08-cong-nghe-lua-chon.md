# 08. Lựa chọn công nghệ

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / Tech Leads

## 1. Nguyên tắc lựa chọn

1. **Ưu tiên công nghệ đội đã vận hành được** hơn công nghệ tối ưu trên lý thuyết.
2. **Ưu tiên công nghệ có cộng đồng và nhân lực tại Việt Nam** — hệ thống sống 10+ năm.
3. **Tránh khóa chặt nhà cung cấp** ở tầng dữ liệu và tầng ứng dụng.
4. **Mỗi công nghệ mới phải có ADR** nêu rõ phương án thay thế đã cân nhắc.
5. **Không dùng công nghệ chỉ vì mới.**

## 2. Đề xuất ngăn xếp công nghệ

| Tầng | Lựa chọn đề xuất | Phương án thay thế | Lý do |
|---|---|---|---|
| Ngôn ngữ dịch vụ nghiệp vụ | **Java 21 (Spring Boot 3)** | .NET 8, Go | Hệ sinh thái tài chính trưởng thành, nhân lực dồi dào tại VN, GC hiện đại |
| Ngôn ngữ thành phần độ trễ thấp | **Java tối ưu (off-heap, LMAX Disruptor)** hoặc **Go** | Rust, C++ | Cân bằng hiệu năng và khả năng bảo trì |
| Giao tiếp nội bộ | **gRPC** (đồng bộ), **Kafka** (bất đồng bộ) | REST nội bộ | Hiệu năng, hợp đồng rõ ràng |
| API công khai | **REST/JSON** + **WebSocket** | GraphQL, FIX (cho tổ chức) | Phổ biến, dễ tích hợp |
| Event backbone | **Apache Kafka** | Pulsar, Redpanda | Bền, phát lại được, hệ sinh thái lớn ([ADR-0003](../09-adr/ADR-0003-kafka-lam-event-backbone.md)) |
| CSDL giao dịch | **PostgreSQL 16+** | Oracle, SQL Server | ACID mạnh, chi phí thấp, mở rộng tốt với phân vùng |
| Cache & trạng thái nóng | **Redis** (cluster) | Hazelcast | Độ trễ dưới mili giây |
| Time-series (market data) | **ClickHouse** hoặc **TimescaleDB** | InfluxDB | Nén tốt, truy vấn phân tích nhanh |
| Kho phân tích | **ClickHouse** / **Trino + object storage** | Snowflake | Chi phí, dữ liệu ở trong nước |
| Object storage | **MinIO** (on-prem) / dịch vụ tương thích S3 | — | Chuẩn S3, hỗ trợ WORM |
| Điều phối container | **Kubernetes** | Nomad | Chuẩn ngành, hệ sinh thái vận hành |
| Hạ tầng như mã | **Terraform** + **Helm/Kustomize** | Pulumi, Ansible | Đồng nhất môi trường |
| CI/CD | **GitLab CI** hoặc **GitHub Actions** + **ArgoCD** | Jenkins | GitOps, kiểm soát thay đổi rõ ràng |
| Quan sát | **OpenTelemetry** + **Prometheus** + **Grafana** + **Loki/ELK** + **Tempo/Jaeger** | Datadog | Chuẩn mở, tránh khóa nhà cung cấp |
| Secret management | **HashiCorp Vault** | KMS của nhà cung cấp hạ tầng | Tách biệt, audit tốt |
| Web frontend | **React + TypeScript** | Vue, Angular | Nhân lực, hệ sinh thái biểu đồ tài chính |
| Mobile | **React Native** hoặc **native (Kotlin/Swift)** | Flutter | Native nếu cần hiệu năng biểu đồ realtime cao |
| Biểu đồ giá | **TradingView Lightweight Charts** hoặc thư viện tương đương | ECharts | Chuyên biệt cho dữ liệu tài chính |
| Kiểm thử | **JUnit 5 + Testcontainers**, **k6** (tải), **Playwright** (E2E) | Gatling, Cypress | Bao phủ đủ tầng |

## 3. Lý do không chọn một số phương án

| Phương án | Lý do không chọn ở giai đoạn này |
|---|---|
| Kiến trúc serverless cho đường nóng | Độ trễ khởi động lạnh không chấp nhận được; khó kiểm soát tài nguyên giờ cao điểm |
| NoSQL cho sổ cái | Cần ACID đa bản ghi; nhất quán cuối không phù hợp với tài sản khách hàng |
| Service mesh đầy đủ ngay từ đầu | Tăng độ phức tạp vận hành; cân nhắc lại khi > 30 dịch vụ |
| Đa đám mây (multi-cloud) chủ động | Chi phí và độ phức tạp vượt lợi ích ở giai đoạn 1 |
| Rust cho toàn bộ dịch vụ | Thiếu nhân lực tại thị trường Việt Nam; chỉ cân nhắc cho thành phần siêu nhạy độ trễ |

## 4. Ràng buộc kỹ thuật bắt buộc

| Ràng buộc | Chi tiết |
|---|---|
| Múi giờ | Toàn hệ thống lưu UTC; hiển thị theo UTC+7; **không** dùng giờ địa phương trong logic |
| Tiền tệ | Dùng kiểu số thập phân chính xác (`BigDecimal`/`DECIMAL`), **cấm số thực dấu phẩy động** cho tiền và giá |
| Định danh | ULID/UUIDv7 cho khóa chính phân tán; không dùng số tăng tự động làm định danh công khai |
| Mã hóa ký tự | UTF-8 toàn hệ thống |
| Đồng hồ | NTP đồng bộ, sai lệch < 50 ms giữa các node |
| Ngày làm việc | Mọi hàm nghiệp vụ nhận `business_date` tường minh, không đọc đồng hồ hệ thống |

## 5. Tiêu chí đánh giá công nghệ mới

Trước khi đưa một công nghệ mới vào hệ thống, trả lời bằng ADR:

- [ ] Vấn đề nào không giải được bằng công nghệ hiện có?
- [ ] Ai trong đội đã vận hành nó ở quy mô tương đương?
- [ ] Chi phí vận hành (con người + hạ tầng) trong 3 năm?
- [ ] Nếu nhà cung cấp/dự án nguồn mở ngừng phát triển thì phương án thoát là gì?
- [ ] Có ảnh hưởng tới yêu cầu lưu trữ dữ liệu trong nước không?
- [ ] Kế hoạch đào tạo và chuyển giao?

## 6. Quản lý phiên bản & vòng đời

| Nguyên tắc | Chi tiết |
|---|---|
| Nâng cấp phiên bản chính | Lập kế hoạch trước 6 tháng, có môi trường thử |
| Phiên bản LTS | Ưu tiên bản hỗ trợ dài hạn cho runtime và CSDL |
| Ngừng hỗ trợ (EOL) | Không vận hành thành phần đã hết hỗ trợ bảo mật trên production |
| SBOM | Sinh tự động mỗi lần build, lưu cùng artifact |
