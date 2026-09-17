# 04. Lộ trình triển khai

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** Product Owner / Delivery Manager

## 1. Tổng quan lộ trình

```mermaid
timeline
    title Lộ trình TRS (ước lượng theo quý)
    Q1 : Discovery & Kiến trúc : Chốt phạm vi, ADR nền tảng, môi trường, hợp đồng tích hợp
    Q2 : Nền tảng cơ sở - phần 1 : Tài khoản, KYC, sổ cái tiền & chứng khoán, dữ liệu thị trường
    Q3 : Nền tảng cơ sở - phần 2 : OMS, pre-trade risk, kết nối sàn, danh mục, bù trừ T+2
    Q4 : Go-live cơ sở : UAT, kiểm thử với Sở/VSDC, chuyển đổi dữ liệu, vận hành song song
    Q5 : Margin & sản phẩm mở rộng : Ký quỹ, call margin, UTTB, lệnh điều kiện, ETF/CW
    Q6 : Phái sinh : Vị thế, IM/VM, đối soát VSDC, đáo hạn, go-live phái sinh
    Q7 : Tối ưu & mở rộng : Hiệu năng, Open API đối tác, phân tích dữ liệu, tự động hóa vận hành
```

## 2. Các mốc chính (Milestones)

| Mốc | Nội dung | Tiêu chí hoàn thành |
|---|---|---|
| M0 | Chốt kiến trúc & phạm vi | ADR-0001..0005 `Approved`, backlog Epic được ưu tiên |
| M1 | Môi trường & CI/CD sẵn sàng | Dev/SIT/UAT dựng tự động, pipeline build–test–deploy |
| M2 | Sổ cái & tài khoản hoạt động | Mở tài khoản, nộp/rút, số dư đối soát đúng 100% trên bộ dữ liệu mẫu |
| M3 | Đặt lệnh nội bộ end-to-end | Lệnh đi qua OMS → risk → adapter mô phỏng sàn → cập nhật danh mục |
| M4 | Kết nối thành công môi trường test của Sở | Vượt bộ test case chứng nhận thành viên |
| M5 | UAT cơ sở nghiệm thu | Không còn lỗi Blocker/Critical; nghiệp vụ ký biên bản |
| M6 | **Go-live cơ sở** | Vận hành thật, giám sát tăng cường 2 tuần |
| M7 | Margin vận hành | Call margin & giải chấp chạy đúng trên dữ liệu thật |
| M8 | Chứng nhận phái sinh với VSDC | Đối soát vị thế/ký quỹ khớp trong 10 ngày kiểm thử liên tiếp |
| M9 | **Go-live phái sinh** | Vận hành thật, hoàn tất chu kỳ đáo hạn đầu tiên |

## 3. Chiến lược phát hành (Release Strategy)

1. **Vận hành song song (parallel run)** với hệ thống hiện hữu tối thiểu 4 tuần trước khi cắt chuyển:
   mọi giao dịch được xử lý ở cả hai hệ thống, đối soát tự động hằng ngày.
2. **Cắt chuyển theo nhóm khách hàng**: nhân sự nội bộ → nhóm khách hàng thử nghiệm → theo chi nhánh → toàn bộ.
3. **Cửa sổ triển khai**: ngoài giờ giao dịch; thay đổi chạm core chỉ thực hiện cuối tuần hoặc ngày nghỉ lễ.
4. **Feature flag** cho mọi tính năng nghiệp vụ mới, cho phép tắt ngay không cần deploy.
5. **Kế hoạch rollback bắt buộc** cho mỗi lần phát hành, có kịch bản đã diễn tập.

## 4. Đội hình đề xuất

| Squad | Phạm vi | Thành phần |
|---|---|---|
| Squad Trading | OMS, pre-trade risk, adapter sàn, dữ liệu thị trường | 1 PO, 1 BA, 1 TL, 4 Dev, 1 QA |
| Squad Assets | Tài khoản, KYC, sổ cái tiền/chứng khoán, danh mục, CA | 1 PO, 1 BA, 1 TL, 4 Dev, 1 QA |
| Squad Risk & Derivatives | Margin, IM/VM, vị thế phái sinh, bù trừ, đối soát | 1 PO, 1 BA, 1 TL, 4 Dev, 1 QA |
| Nền tảng (Platform) | Hạ tầng, CI/CD, quan sát, bảo mật, HA/DR | 1 TL, 3 SRE/DevOps, 1 Security Engineer |
| Xuyên suốt | SA trưởng, QA Lead, Tuân thủ, UX | Chia sẻ giữa các squad |

## 5. Rủi ro dự án & giảm thiểu

| Mã | Rủi ro | Khả năng | Ảnh hưởng | Giảm thiểu |
|---|---|---|---|---|
| RISK-01 | Lịch cấp môi trường test của Sở/VSDC trượt | Trung bình | Cao | Xây mock gateway đầy đủ; ký cam kết lịch từ đầu dự án |
| RISK-02 | Thay đổi quy chế thị trường giữa chừng | Cao | Trung bình | Rule engine cấu hình theo ngày hiệu lực; theo dõi văn bản hằng tháng |
| RISK-03 | Sai lệch dữ liệu khi chuyển đổi từ hệ thống cũ | Trung bình | Rất cao | Chạy 3 vòng thử chuyển đổi, đối soát từng tài khoản, ký xác nhận |
| RISK-04 | Không đạt mục tiêu hiệu năng ở đỉnh thị trường | Trung bình | Cao | Kiểm thử tải sớm từ M3; tách core in-memory; back-pressure |
| RISK-05 | Thiếu nhân sự hiểu nghiệp vụ phái sinh | Cao | Cao | Đào tạo sớm, thuê chuyên gia tư vấn, tài liệu hóa nghiệp vụ chi tiết |
| RISK-06 | Sự cố bảo mật / rò rỉ dữ liệu khách hàng | Thấp | Rất cao | Pen-test trước go-live, mã hóa, phân quyền tối thiểu, giám sát SIEM |
| RISK-07 | Phụ thuộc một nhà cung cấp dữ liệu thị trường | Trung bình | Trung bình | Thiết kế nhiều nguồn, có cơ chế chuyển dự phòng |
| RISK-08 | Ước lượng thấp khối lượng nghiệp vụ back office | Cao | Trung bình | Workshop nghiệp vụ sớm, ưu tiên đặc tả bù trừ – đối soát ngay Q1 |

## 6. Phụ thuộc bên ngoài cần chốt sớm

- [ ] Lịch và điều kiện cấp môi trường kiểm thử HOSE / HNX / VSDC.
- [ ] Bộ test case chứng nhận thành viên giao dịch và thành viên bù trừ.
- [ ] Hợp đồng dữ liệu thị trường (phạm vi, độ trễ, quyền phân phối lại).
- [ ] Hợp đồng tích hợp với ngân hàng thanh toán và ngân hàng liên kết.
- [ ] Phê duyệt của UBCKNN đối với các thay đổi hệ thống theo quy định.
