# 03. Phạm vi hệ thống (Scope)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Product Owner / Solution Architect

## 1. Sơ đồ ngữ cảnh (System Context)

```mermaid
flowchart TB
    subgraph EXT[Bên ngoài]
        HOSE[Gateway HOSE]
        HNX[Gateway HNX / Phái sinh]
        VSDC[VSDC - lưu ký, bù trừ]
        BANK[Ngân hàng: thanh toán, nộp/rút tiền]
        MD[Nhà cung cấp dữ liệu thị trường]
        EKYC[eKYC / CCCD / VNeID]
        SMS[SMS / Email / Push]
        CIC[Danh sách sàng lọc AML]
    end

    subgraph TRS[Hệ thống TRS]
        CH[Kênh: Web, Mobile, Terminal môi giới, Open API]
        CORE[Lõi: OMS, Risk, Ledger, Position]
        BO[Back office: bù trừ, đối soát, báo cáo]
    end

    INV[Nhà đầu tư] --> CH
    BRK[Môi giới / Chăm sóc KH] --> CH
    OPS[Vận hành / Kiểm soát rủi ro] --> BO
    CH --> CORE
    CORE --> BO
    CORE <--> HOSE
    CORE <--> HNX
    BO <--> VSDC
    BO <--> BANK
    MD --> CORE
    CH --> EKYC
    CORE --> SMS
    BO --> CIC
```

## 2. Trong phạm vi (In Scope)

### 2.1 Giai đoạn 1 — Nền tảng cơ sở (MVP)

| Mã | Năng lực | Mô tả tóm tắt |
|---|---|---|
| S1-01 | Mở tài khoản & eKYC | Đăng ký trực tuyến, định danh, ký hợp đồng điện tử, mở số lưu ký |
| S1-02 | Quản lý khách hàng & phân quyền | Hồ sơ, tiểu khoản, ủy quyền, phân quyền môi giới |
| S1-03 | Quản lý tiền | Nộp/rút, phong tỏa, sổ cái tiền, tích hợp ngân hàng |
| S1-04 | Quản lý chứng khoán | Số dư đa trạng thái, chứng khoán chờ về, phong tỏa |
| S1-05 | Đặt lệnh cơ sở | LO, MP/MTL, ATO, ATC, MOK, MAK, PLO; sửa/hủy lệnh |
| S1-06 | Pre-trade risk | Sức mua, sức bán, biên độ, bước giá, lô, room ngoại, hạn mức |
| S1-07 | Kết nối sàn | Adapter HOSE/HNX/UPCoM, xử lý xác nhận, khớp, từ chối |
| S1-08 | Dữ liệu thị trường | Bảng giá realtime, sổ lệnh, chỉ số, lịch sử giá |
| S1-09 | Danh mục & lãi lỗ | Vị thế cơ sở, giá vốn bình quân, lãi/lỗ thực hiện & chưa thực hiện |
| S1-10 | Bù trừ – thanh toán cơ sở | Kết quả giao dịch, nghĩa vụ T+2, đối soát VSDC |
| S1-11 | Phí & thuế | Phí giao dịch, phí lưu ký, thuế TNCN chuyển nhượng |
| S1-12 | Sự kiện quyền (CA) | Cổ tức tiền/cổ phiếu, thưởng, quyền mua, chia tách, điều chỉnh giá |
| S1-13 | Báo cáo & sao kê | Sao kê tiền/chứng khoán, xác nhận giao dịch, báo cáo quản trị |
| S1-14 | Quản trị hệ thống | Cấu hình tham số thị trường, lịch phiên, người dùng, audit log |

### 2.2 Giai đoạn 2 — Margin & sản phẩm mở rộng

| Mã | Năng lực |
|---|---|
| S2-01 | Giao dịch ký quỹ: danh mục cho vay, tỷ lệ ký quỹ, hạn mức, lãi vay |
| S2-02 | Call margin & bán giải chấp tự động/bán thủ công |
| S2-03 | Ứng trước tiền bán (UTTB) |
| S2-04 | Lệnh điều kiện: dừng lỗ, chốt lãi, lệnh theo thời gian, lệnh xu hướng |
| S2-05 | Giao dịch lô lẻ, giao dịch thỏa thuận |
| S2-06 | ETF, chứng quyền có bảo đảm, trái phiếu |
| S2-07 | Cơ chế NPF cho nhà đầu tư nước ngoài |

### 2.3 Giai đoạn 3 — Phái sinh

| Mã | Năng lực |
|---|---|
| S3-01 | Tài khoản giao dịch phái sinh, tài khoản ký quỹ tại VSDC |
| S3-02 | Đặt lệnh phái sinh, quản lý vị thế mở/đóng, long/short |
| S3-03 | Tính ký quỹ ban đầu (IM), ký quỹ biến đổi (VM), MtM theo thời gian thực |
| S3-04 | Giới hạn vị thế, cảnh báo, xử lý vi phạm, đóng vị thế bắt buộc |
| S3-05 | Đáo hạn hợp đồng, thanh toán bằng tiền |
| S3-06 | Đối soát vị thế & ký quỹ với VSDC hằng ngày |
| S3-07 | Quản lý tài sản ký quỹ (tiền, chứng khoán được chấp nhận) |

## 3. Ngoài phạm vi (Out of Scope)

| Hạng mục | Lý do | Xử lý thay thế |
|---|---|---|
| Hệ thống khớp lệnh của Sở | Thuộc HOSE/HNX | Kết nối qua gateway |
| Kế toán tổng hợp doanh nghiệp | Thuộc ERP tài chính | Tích hợp bút toán tổng hợp |
| Quản lý nhân sự, chấm công | Không liên quan | Hệ thống HR sẵn có |
| Tự doanh thuật toán tần suất cao | Chiến lược riêng, hạ tầng riêng | Đánh giá ở giai đoạn sau |
| Quyền chọn (options) | Sản phẩm chưa triển khai trên thị trường VN theo lộ trình | Domain model để chỗ mở rộng |
| Chứng khoán quốc tế | Ngoài giấy phép | — |
| Tư vấn / bảo lãnh phát hành (IB) | Nghiệp vụ khác miền | — |

## 4. Ranh giới tích hợp

| Hệ thống ngoài | Chiều | Giao thức đề xuất | Tần suất |
|---|---|---|---|
| Gateway HOSE | 2 chiều | Giao thức chuẩn của Sở (FIX / native) | Realtime |
| Gateway HNX (cơ sở + phái sinh) | 2 chiều | Giao thức chuẩn của Sở | Realtime |
| VSDC | 2 chiều | File chuẩn (SFTP) + API | Theo lô/ngày + trong ngày với phái sinh |
| Ngân hàng thanh toán | 2 chiều | API + file đối soát | Realtime + EOD |
| Ngân hàng liên kết (nộp/rút) | 2 chiều | API | Realtime |
| Nhà cung cấp dữ liệu thị trường | 1 chiều vào | Multicast / TCP / API | Realtime |
| eKYC / VNeID | 2 chiều | API | Theo yêu cầu |
| Hệ thống sàng lọc AML | 2 chiều | API / file | Ngày + realtime khi mở TK |
| Kênh thông báo (SMS/Email/Push) | 1 chiều ra | API | Realtime |

Chi tiết: [`../03-kien-truc/05-tich-hop-he-thong.md`](../03-kien-truc/05-tich-hop-he-thong.md).

## 5. Giả định & phụ thuộc

| # | Nội dung | Loại | Rủi ro nếu sai |
|---|---|---|---|
| A1 | CTCK đã là thành viên giao dịch HOSE/HNX, thành viên bù trừ VSDC | Giả định | Không thể kết nối sàn — chặn toàn bộ dự án |
| A2 | Được cấp môi trường kiểm thử (test/UAT) của Sở và VSDC đúng lịch | Phụ thuộc | Trễ kiểm thử tích hợp |
| A3 | Ngân hàng đối tác cung cấp API nộp/rút tiền trực tuyến | Phụ thuộc | Phải quay về quy trình thủ công |
| A4 | Dữ liệu thị trường realtime được cấp phép | Phụ thuộc | Bảng giá không đầy đủ |
| A5 | Quy chế thị trường không thay đổi lớn trong 6 tháng đầu | Giả định | Phải làm lại rule engine |

## 6. Tiêu chí hoàn thành từng giai đoạn (Exit Criteria)

- Vượt toàn bộ kiểm thử tích hợp với môi trường test của Sở và VSDC.
- Kiểm thử hiệu năng đạt mục tiêu NFR (xem [`../02-yeu-cau/04-yeu-cau-phi-chuc-nang.md`](../02-yeu-cau/04-yeu-cau-phi-chuc-nang.md)).
- Diễn tập chuyển đổi dữ liệu và diễn tập DR thành công.
- UAT nghiệp vụ ký nghiệm thu, không còn lỗi mức Blocker/Critical.
- Bộ phận Tuân thủ xác nhận đáp ứng nghĩa vụ báo cáo.
- Runbook vận hành và đào tạo đội vận hành hoàn tất.
