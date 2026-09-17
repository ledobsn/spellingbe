# 01. Bản đồ năng lực nghiệp vụ (Business Capability Map)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** BA Lead / Solution Architect

## 1. Bản đồ tổng thể

```mermaid
flowchart TB
    subgraph L1[Tiếp cận khách hàng]
        C1[Mở tài khoản & eKYC]
        C2[Quản lý hồ sơ & phân quyền]
        C3[Chăm sóc khách hàng & môi giới]
        C4[Kênh giao tiếp: Web / App / Terminal / Open API]
    end
    subgraph L2[Giao dịch]
        T1[Quản lý lệnh - OMS]
        T2[Kiểm soát rủi ro trước giao dịch]
        T3[Định tuyến lệnh tới Sở - ORS]
        T4[Lệnh điều kiện]
        T5[Dữ liệu thị trường]
        T6[Giao dịch thỏa thuận & lô lẻ]
    end
    subgraph L3[Tài sản & Vị thế]
        A1[Sổ cái tiền]
        A2[Sổ cái chứng khoán]
        A3[Danh mục & lãi lỗ]
        A4[Vị thế phái sinh]
        A5[Sự kiện quyền - Corporate Action]
    end
    subgraph L4[Rủi ro & Tín dụng]
        R1[Giao dịch ký quỹ - Margin]
        R2[Call margin & giải chấp]
        R3[Ký quỹ phái sinh IM/VM]
        R4[Hạn mức & giới hạn vị thế]
        R5[Giám sát rủi ro thời gian thực]
    end
    subgraph L5[Sau giao dịch]
        P1[Bù trừ & thanh toán cơ sở]
        P2[Bù trừ phái sinh với VSDC]
        P3[Đối soát tiền & chứng khoán]
        P4[Phí, lãi & thuế]
        P5[Sao kê & xác nhận giao dịch]
    end
    subgraph L6[Quản trị & Tuân thủ]
        G1[Báo cáo cơ quan quản lý]
        G2[Phòng chống rửa tiền - AML]
        G3[Giám sát giao dịch bất thường]
        G4[Nhật ký kiểm toán]
        G5[Cấu hình tham số thị trường]
    end

    L1 --> L2 --> L3 --> L5
    L2 --> L4 --> L5
    L5 --> L6
```

## 2. Mức độ trưởng thành & ưu tiên

| Năng lực | Giá trị kinh doanh | Độ phức tạp | Giai đoạn | Ghi chú |
|---|---|---|---|---|
| Quản lý lệnh (OMS) | Rất cao | Rất cao | 1 | Trái tim hệ thống, không được lỗi |
| Pre-trade risk | Rất cao | Cao | 1 | Bắt buộc theo quy định |
| Định tuyến lệnh tới Sở | Rất cao | Cao | 1 | Phụ thuộc giao thức của Sở |
| Sổ cái tiền & chứng khoán | Rất cao | Cao | 1 | Nguồn sự thật về tài sản |
| Dữ liệu thị trường | Cao | Trung bình | 1 | Ảnh hưởng trải nghiệm trực tiếp |
| Bù trừ – thanh toán cơ sở | Rất cao | Cao | 1 | T+2, đối soát VSDC |
| Sự kiện quyền (CA) | Cao | Cao | 1 | Sai là sai tài sản khách hàng |
| Mở tài khoản & eKYC | Cao | Trung bình | 1 | Cửa ngõ tăng trưởng |
| Giao dịch ký quỹ | Rất cao | Rất cao | 2 | Nguồn doanh thu lớn nhất của CTCK |
| Lệnh điều kiện | Trung bình | Trung bình | 2 | Khác biệt cạnh tranh |
| Vị thế & ký quỹ phái sinh | Rất cao | Rất cao | 3 | Yêu cầu CCP, đối soát ngày |
| Báo cáo quản lý & AML | Cao (bắt buộc) | Trung bình | 1–3 | Không làm là không được cấp phép |
| Giám sát bất thường | Trung bình | Cao | 3 | Có thể thuê ngoài giai đoạn đầu |

## 3. Ánh xạ năng lực → miền (Domain) → dịch vụ

| Năng lực | Bounded Context | Dịch vụ chính |
|---|---|---|
| Mở tài khoản, hồ sơ, phân quyền | Customer | `customer-service`, `kyc-service` |
| Quản lý lệnh, sửa/hủy, trạng thái | Trading | `order-service`, `order-state-machine` |
| Pre-trade risk | Risk | `pretrade-risk-service` |
| Định tuyến tới Sở | Market Access | `exchange-gateway-hose`, `exchange-gateway-hnx` |
| Dữ liệu thị trường | Market Data | `marketdata-service`, `quote-distributor` |
| Sổ cái tiền / chứng khoán | Asset & Ledger | `cash-ledger-service`, `securities-ledger-service` |
| Danh mục, lãi lỗ | Portfolio | `portfolio-service` |
| Margin, call margin | Credit & Margin | `margin-service`, `collateral-service` |
| Vị thế & ký quỹ phái sinh | Derivatives | `derivatives-position-service`, `derivatives-margin-service` |
| Bù trừ – thanh toán | Post-trade | `clearing-service`, `settlement-service`, `reconciliation-service` |
| Sự kiện quyền | Corporate Action | `corporate-action-service` |
| Phí, lãi, thuế | Fee & Billing | `fee-service` |
| Báo cáo, AML, audit | Compliance | `reporting-service`, `aml-service`, `audit-service` |
| Cấu hình thị trường | Reference Data | `reference-data-service` |

Chi tiết dịch vụ: [`../03-kien-truc/03-danh-sach-dich-vu.md`](../03-kien-truc/03-danh-sach-dich-vu.md).

## 4. Chuỗi giá trị nghiệp vụ (Value Stream) — từ khách hàng đến thanh toán

```mermaid
flowchart LR
    A[Đăng ký & định danh] --> B[Nạp tiền]
    B --> C[Tra cứu thị trường]
    C --> D[Đặt lệnh]
    D --> E[Kiểm soát rủi ro]
    E --> F[Gửi lệnh tới Sở]
    F --> G[Khớp lệnh]
    G --> H[Cập nhật danh mục & sổ cái]
    H --> I[Bù trừ - thanh toán]
    I --> J[Sao kê & báo cáo]
    J --> K[Đối soát & tuân thủ]
```

**Điểm nghẽn cần đo (lead time):** D→F (đặt lệnh đến ra sàn), G→H (khớp đến hiển thị danh mục),
I→J (thanh toán đến sao kê). Đây là ba SLA cốt lõi trong [`../06-van-hanh/03-giam-sat-sla.md`](../06-van-hanh/03-giam-sat-sla.md).
