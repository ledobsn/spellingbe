# 04. Kiến trúc dữ liệu

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Solution Architect / Data Architect

## 1. Phân tầng dữ liệu

```mermaid
flowchart TB
    subgraph OLTP[Tầng vận hành - OLTP]
        PG1[(PostgreSQL<br/>Trading)]
        PG2[(PostgreSQL<br/>Ledger)]
        PG3[(PostgreSQL<br/>Customer)]
        PG4[(PostgreSQL<br/>Risk & Derivatives)]
        RD[(Redis<br/>cache, session, hạn mức nóng)]
        TS[(Time-series DB<br/>tick, OHLC)]
    end
    subgraph STREAM[Tầng sự kiện]
        K[(Kafka<br/>event backbone)]
    end
    subgraph ANALYTIC[Tầng phân tích]
        LAKE[(Data Lake<br/>raw, parquet)]
        DWH[(Data Warehouse<br/>mô hình chiều)]
        MART[(Data Mart<br/>báo cáo nghiệp vụ)]
    end
    subgraph ARCHIVE[Tầng lưu trữ dài hạn]
        OBJ[(Object Storage<br/>WORM, 10+ năm)]
    end

    PG1 -->|CDC| K
    PG2 -->|CDC| K
    PG3 -->|CDC| K
    PG4 -->|CDC| K
    K --> LAKE --> DWH --> MART
    K --> OBJ
    TS --> LAKE
```

## 2. Lựa chọn kho dữ liệu theo đặc tính

| Loại dữ liệu | Kho | Lý do |
|---|---|---|
| Lệnh, khớp lệnh, sổ cái | PostgreSQL (theo miền) | ACID mạnh, quan hệ rõ, quen thuộc vận hành |
| Sự kiện miền | Kafka (giữ dài hạn) + bảng event store | Nguồn sự thật, phát lại được |
| Dữ liệu giá tick, OHLC | Time-series DB (TimescaleDB/ClickHouse) | Nén cao, truy vấn theo thời gian nhanh |
| Trạng thái phiên, cache giá mới nhất, hạn mức nóng | Redis | Độ trễ dưới mili giây |
| Dữ liệu tham chiếu | PostgreSQL + bản sao đọc trong bộ nhớ mỗi dịch vụ | Đọc rất nhiều, ghi rất ít |
| File VSDC, sao kê, chứng từ | Object Storage | Rẻ, bền, hỗ trợ WORM |
| Báo cáo, phân tích | Data Warehouse (cột) | Truy vấn tổng hợp lớn |

## 3. Chiến lược phân tách dữ liệu

| Bảng | Chiến lược | Lý do |
|---|---|---|
| `orders`, `order_events` | Phân vùng theo ngày giao dịch | Truy vấn chủ yếu trong ngày; dễ archive |
| `executions` | Phân vùng theo ngày | như trên |
| `ledger_entries` | Phân vùng theo tháng | Báo cáo theo kỳ |
| `market_tick` | Phân vùng theo ngày + nén | Khối lượng rất lớn |
| `audit_log` | Phân vùng theo tháng, chỉ ghi thêm | Lưu trữ dài hạn |
| `securities_positions` | Không phân vùng (kích thước vừa) | Truy cập theo khóa chính |

**Dữ liệu nóng / lạnh:**
- Nóng (truy vấn thường xuyên): 90 ngày gần nhất trong OLTP.
- Ấm: 13 tháng trong Data Warehouse.
- Lạnh: > 13 tháng trong Object Storage, truy vấn qua công cụ đọc file (parquet).

## 4. Chính sách lưu trữ (Retention)

| Dữ liệu | Thời gian lưu | Căn cứ |
|---|---|---|
| Lệnh, khớp lệnh, sổ cái | ≥ 10 năm | Quy định lưu trữ hồ sơ chứng khoán |
| Audit log | ≥ 10 năm | Yêu cầu kiểm toán |
| Hồ sơ KYC, chứng từ | ≥ 5 năm sau khi đóng tài khoản | Quy định phòng chống rửa tiền |
| Dữ liệu tick thị trường | 2 năm chi tiết, sau đó tổng hợp theo phút/ngày | Cân bằng chi phí |
| Log ứng dụng | 90 ngày trực tuyến, 1 năm lưu trữ | Vận hành |
| Metrics | 13 tháng | So sánh theo mùa |
| Dữ liệu cá nhân của khách hàng đã đóng TK | Xóa/ẩn danh sau khi hết nghĩa vụ lưu trữ | Bảo vệ dữ liệu cá nhân |

## 5. Sao lưu & khôi phục

| Loại | Tần suất | Lưu giữ | Kiểm chứng |
|---|---|---|---|
| Full backup CSDL | Hằng ngày (ngoài giờ GD) | 30 ngày | Khôi phục thử hằng tháng |
| WAL / transaction log | Liên tục | 7 ngày | PITR thử hằng quý |
| Snapshot Kafka topic quan trọng | Hằng ngày | 90 ngày | — |
| Object storage | Sao chép chéo vùng | Theo retention | Kiểm tra toàn vẹn định kỳ |

**RPO = 0** với dữ liệu giao dịch và sổ cái — đạt được bằng đồng bộ ghi (synchronous replication) tới
bản sao trong vùng khả dụng khác trước khi xác nhận với client.

## 6. Chất lượng dữ liệu

| Chiều | Kiểm tra | Tần suất |
|---|---|---|
| Đầy đủ | Số bản ghi kết quả giao dịch = số của Sở | Ngày |
| Chính xác | Số dư tính từ bút toán = số dư ghi nhận | Ngày |
| Nhất quán | Tổng nghĩa vụ nội bộ = nghĩa vụ VSDC | Ngày |
| Kịp thời | Độ trễ CDC → Data Lake | Liên tục (cảnh báo > 15 phút) |
| Hợp lệ | Ràng buộc khóa ngoại, miền giá trị | Liên tục ở tầng ứng dụng & CSDL |
| Duy nhất | Không trùng `idempotency_key`, `client_order_id` | Liên tục |

## 7. Bảo mật dữ liệu

| Biện pháp | Áp dụng |
|---|---|
| Mã hóa khi lưu | Toàn bộ volume CSDL, object storage |
| Mã hóa cấp trường | Số CCCD, số tài khoản ngân hàng, dữ liệu sinh trắc |
| Che dữ liệu (masking) | Môi trường phi sản xuất dùng dữ liệu đã ẩn danh |
| Phân quyền hàng/cột | Môi giới chỉ thấy khách hàng được phân công |
| Kiểm soát truy cập CSDL | Không ai có quyền truy cập trực tiếp production; chỉ qua công cụ có ghi log và phê duyệt |
| Phát hiện rò rỉ | Giám sát truy vấn bất thường, khối lượng export lớn |

## 8. Quản trị dữ liệu (Data Governance)

| Vai trò | Trách nhiệm |
|---|---|
| Data Owner (nghiệp vụ) | Định nghĩa ý nghĩa, quy tắc chất lượng, quyền truy cập |
| Data Steward | Duy trì từ điển dữ liệu, xử lý vấn đề chất lượng |
| Data Architect | Mô hình dữ liệu, chiến lược lưu trữ |
| DPO / An ninh thông tin | Tuân thủ bảo vệ dữ liệu cá nhân |

Từ điển dữ liệu chi tiết: [`../05-du-lieu/02-tu-dien-du-lieu.md`](../05-du-lieu/02-tu-dien-du-lieu.md).

## 9. Chuyển đổi dữ liệu từ hệ thống cũ

```mermaid
flowchart LR
    A[Trích xuất từ hệ thống cũ] --> B[Làm sạch & chuẩn hóa]
    B --> C[Ánh xạ trường & mã]
    C --> D[Nạp vào môi trường thử nghiệm]
    D --> E[Đối soát tự động từng tài khoản]
    E -->|lệch| B
    E -->|khớp 100%| F[Ký xác nhận của nghiệp vụ]
    F --> G[Nạp vào production trong cửa sổ cắt chuyển]
    G --> H[Đối soát sau chuyển đổi + vận hành song song]
```

**Nguyên tắc:** chuyển đổi phải chạy tối thiểu **3 vòng thử** trước vòng thật; mỗi vòng đều đối soát
100% số dư tiền, số dư chứng khoán, dư nợ margin, vị thế phái sinh và nghĩa vụ chưa thanh toán.
Sai lệch dù chỉ một đồng cũng phải được giải thích.
