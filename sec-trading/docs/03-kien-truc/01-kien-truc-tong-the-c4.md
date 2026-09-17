# 01. Kiến trúc tổng thể (mô hình C4)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect

## 1. Nguyên tắc kiến trúc

| # | Nguyên tắc | Hệ quả thiết kế |
|---|---|---|
| A1 | **Phân tách theo miền nghiệp vụ**, không theo lớp kỹ thuật | Mỗi bounded context sở hữu dữ liệu riêng |
| A2 | **Đường lệnh (order path) tối giản** | Lệnh chỉ đi qua các thành phần thực sự cần thiết; mọi thứ khác là bất đồng bộ |
| A3 | **Sự kiện là nguồn sự thật** cho trạng thái lệnh và sổ cái | Event sourcing cho Trading & Ledger, CQRS cho truy vấn |
| A4 | **Bất đồng bộ ở mọi nơi có thể**, đồng bộ chỉ khi bắt buộc | Kafka làm xương sống; REST chỉ cho request–response thực sự |
| A5 | **Cách ly lỗi (bulkhead)** | Sự cố dịch vụ báo cáo không được ảnh hưởng đặt lệnh |
| A6 | **Anti-corruption layer với hệ thống ngoài** | Adapter riêng cho từng sàn/VSDC/ngân hàng |
| A7 | **Cấu hình có ngày hiệu lực** | Không hardcode tham số thị trường |
| A8 | **Idempotency toàn hệ thống** | Mọi lệnh ghi có khóa chống trùng |
| A9 | **Bảo mật theo chiều sâu** | Nhiều lớp kiểm soát, không tin tưởng mạng nội bộ |
| A10 | **Đơn giản trước, tối ưu sau — nhưng đo từ đầu** | Có metric trước khi có tối ưu |

## 2. C4 — Mức 1: Ngữ cảnh hệ thống

```mermaid
flowchart TB
    NDT[Nhà đầu tư]
    MG[Môi giới / CSKH]
    QTRR[Quản trị rủi ro]
    BO[Nghiệp vụ back office]

    TRS[["Hệ thống TRS<br/>Giao dịch chứng khoán cơ sở & phái sinh"]]

    HOSE[Gateway HOSE]
    HNXG[Gateway HNX + Phái sinh]
    VSDC[VSDC]
    NH[Ngân hàng thanh toán / liên kết]
    MDP[Nhà cung cấp dữ liệu thị trường]
    EKYC[Dịch vụ eKYC / VNeID]
    NOTI[SMS / Email / Push]
    AMLP[Nguồn danh sách AML]
    ERP[Hệ thống kế toán doanh nghiệp]

    NDT --> TRS
    MG --> TRS
    QTRR --> TRS
    BO --> TRS
    TRS <--> HOSE
    TRS <--> HNXG
    TRS <--> VSDC
    TRS <--> NH
    MDP --> TRS
    TRS <--> EKYC
    TRS --> NOTI
    AMLP --> TRS
    TRS --> ERP
```

## 3. C4 — Mức 2: Container

```mermaid
flowchart TB
    subgraph CH[Kênh giao tiếp]
        WEB[Web App<br/>SPA]
        MOB[Mobile App<br/>iOS/Android]
        TRM[Terminal môi giới]
        PART[Open API / FIX cho tổ chức]
    end

    subgraph EDGE[Lớp biên]
        WAF[WAF / CDN]
        APIGW[API Gateway<br/>xác thực, rate limit, routing]
        WS[Streaming Gateway<br/>WebSocket]
    end

    subgraph CORE[Miền giao dịch - đường nóng]
        ORD[order-service]
        RISK[pretrade-risk-service]
        GWH[exchange-gateway-hose]
        GWN[exchange-gateway-hnx]
        GWD[exchange-gateway-derivatives]
    end

    subgraph ASSET[Miền tài sản]
        CASH[cash-ledger-service]
        SEC[securities-ledger-service]
        PTF[portfolio-service]
        CA[corporate-action-service]
    end

    subgraph RISKD[Miền rủi ro]
        MGN[margin-service]
        DMGN[derivatives-margin-service]
        DPOS[derivatives-position-service]
        RMON[risk-monitor-service]
    end

    subgraph POST[Miền sau giao dịch]
        CLR[clearing-service]
        SET[settlement-service]
        REC[reconciliation-service]
        FEE[fee-service]
    end

    subgraph SUP[Dịch vụ hỗ trợ]
        CUS[customer-service]
        KYC[kyc-service]
        REF[reference-data-service]
        MD[marketdata-service]
        RPT[reporting-service]
        AML[aml-service]
        AUD[audit-service]
        NTF[notification-service]
    end

    subgraph INF[Nền tảng dữ liệu]
        KAFKA[(Kafka<br/>event backbone)]
        PG[(PostgreSQL<br/>OLTP theo miền)]
        REDIS[(Redis<br/>cache & session)]
        TS[(Time-series DB<br/>market data)]
        DWH[(Data Lake / Warehouse)]
        OBJ[(Object Storage<br/>file, chứng từ)]
    end

    WEB --> WAF --> APIGW
    MOB --> WAF
    TRM --> APIGW
    PART --> APIGW
    WEB -.realtime.-> WS
    MOB -.realtime.-> WS

    APIGW --> ORD
    APIGW --> CUS
    APIGW --> PTF
    APIGW --> MD
    ORD --> RISK
    RISK --> CASH
    RISK --> SEC
    RISK --> MGN
    RISK --> DMGN
    ORD --> GWH
    ORD --> GWN
    ORD --> GWD
    GWH --> KAFKA
    GWN --> KAFKA
    GWD --> KAFKA
    KAFKA --> PTF
    KAFKA --> CASH
    KAFKA --> SEC
    KAFKA --> DPOS
    KAFKA --> CLR
    KAFKA --> RMON
    KAFKA --> AUD
    KAFKA --> WS
    MD --> TS
    MD --> KAFKA
    CLR --> SET
    SET --> REC
    KAFKA --> DWH
    DWH --> RPT
```

## 4. Phân tách "đường nóng" và "đường nguội"

| Loại | Thành phần | Yêu cầu | Chiến lược |
|---|---|---|---|
| **Đường nóng** (hot path) | `order-service`, `pretrade-risk-service`, `exchange-gateway-*`, `marketdata-service`, `streaming-gateway` | Độ trễ thấp, không được nghẽn | Ưu tiên tài nguyên riêng, cache trạng thái trong bộ nhớ, không gọi dịch vụ chậm đồng bộ |
| **Đường ấm** (warm path) | `portfolio-service`, `margin-service`, `derivatives-*`, `notification-service` | Gần thời gian thực (≤ vài giây) | Tiêu thụ sự kiện từ Kafka |
| **Đường nguội** (cold path) | `clearing-service`, `reporting-service`, `reconciliation-service`, `aml-service` | Theo lô, cuối ngày | Tách hạ tầng, đọc từ kho dữ liệu, không chạm OLTP giờ giao dịch |

**Quy tắc bất di bất dịch:** không có dịch vụ đường nguội nào được gọi đồng bộ từ đường nóng.

## 5. Luồng dữ liệu chính của một lệnh

```mermaid
sequenceDiagram
    participant CL as Client
    participant GW as API Gateway
    participant ORD as order-service
    participant RSK as pretrade-risk-service
    participant LED as ledger (cash/securities)
    participant EGW as exchange-gateway
    participant K as Kafka
    participant CONS as portfolio / risk / clearing / audit
    participant WSG as streaming-gateway

    CL->>GW: POST /v1/orders (Idempotency-Key)
    GW->>ORD: Định tuyến + ngữ cảnh xác thực
    ORD->>ORD: Ghi bền vững OrderReceived
    ORD->>RSK: Kiểm tra rủi ro (đồng bộ, timeout 30 ms)
    RSK->>LED: Phong tỏa tiền/chứng khoán (đồng bộ)
    LED-->>RSK: OK
    RSK-->>ORD: PASS
    ORD->>EGW: Gửi lệnh (đồng bộ tối thiểu)
    ORD->>K: Phát OrderValidated, OrderSent
    EGW-->>ORD: ACK / Fill / Reject
    ORD->>K: Phát OrderAcked / OrderFilled / OrderRejected
    K-->>CONS: Tiêu thụ bất đồng bộ
    K-->>WSG: Đẩy realtime tới client
    ORD-->>CL: 202 Accepted + order_id
```

## 6. Ranh giới nhất quán dữ liệu

| Dữ liệu | Mức nhất quán | Lý do |
|---|---|---|
| Phong tỏa tiền/chứng khoán khi đặt lệnh | **Mạnh** (transaction) | Không được cho phép đặt lệnh vượt tài sản |
| Trạng thái lệnh | **Mạnh** trong `order-service` | Nguồn sự thật duy nhất |
| Vị thế phái sinh & IM | **Mạnh** | Rủi ro tài chính trực tiếp |
| Danh mục hiển thị, lãi/lỗ | **Nhất quán cuối** (≤ 2 s) | Chấp nhận trễ nhỏ đổi lấy khả năng mở rộng |
| Dữ liệu thị trường | **Nhất quán cuối** | Bản chất là luồng |
| Báo cáo, kho dữ liệu | **Nhất quán cuối** (phút–giờ) | Không ảnh hưởng giao dịch |

## 7. Mẫu thiết kế áp dụng

| Mẫu | Áp dụng ở đâu | Mục đích |
|---|---|---|
| Event Sourcing | `order-service`, `cash-ledger`, `securities-ledger` | Truy vết đầy đủ, tái tạo trạng thái |
| CQRS | Trading, Portfolio | Tách mô hình ghi (tối ưu nhất quán) và đọc (tối ưu truy vấn) |
| Saga (orchestration) | Mở tài khoản, nộp/rút tiền, thanh toán | Giao dịch phân tán có bù trừ |
| Outbox | Mọi dịch vụ phát sự kiện | Đảm bảo ghi DB và phát sự kiện nguyên tử |
| Circuit Breaker + Bulkhead | Gọi hệ thống ngoài | Chặn lan truyền sự cố |
| Anti-Corruption Layer | Adapter sàn, VSDC, ngân hàng | Cách ly thay đổi giao thức bên ngoài |
| Strangler Fig | Chuyển đổi từ hệ thống cũ | Cắt chuyển từng phần, giảm rủi ro |
| Idempotent Receiver | Mọi consumer Kafka | Chống xử lý trùng |
| Rate limiting & Back-pressure | API Gateway, gateway sàn | Bảo vệ hệ thống và hạn mức của Sở |

## 8. Quyết định kiến trúc liên quan

| ADR | Nội dung |
|---|---|
| [ADR-0001](../09-adr/ADR-0001-kien-truc-microservices-event-driven.md) | Chọn kiến trúc microservices hướng sự kiện |
| [ADR-0002](../09-adr/ADR-0002-event-sourcing-cho-order-va-ledger.md) | Event sourcing cho lệnh và sổ cái |
| [ADR-0003](../09-adr/ADR-0003-kafka-lam-event-backbone.md) | Kafka làm xương sống sự kiện |
| [ADR-0004](../09-adr/ADR-0004-tach-adapter-theo-san-giao-dich.md) | Adapter riêng theo từng sàn |
| [ADR-0005](../09-adr/ADR-0005-mo-hinh-so-du-da-trang-thai.md) | Mô hình số dư đa trạng thái |
