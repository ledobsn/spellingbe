# 02. Kịch bản UAT (User Acceptance Testing)

> **Trạng thái:** Draft · **Phiên bản:** 0.1.0 · **Cập nhật:** 2026-09-17
> **Chịu trách nhiệm:** QA Lead · Nghiệm thu: Nghiệp vụ & PO

Mã kịch bản: `UAT-<MIỀN>-<số>`. Mỗi kịch bản phải có **người nghiệm thu ký xác nhận**.

---

## Nhóm A — Tài khoản & tiền

### UAT-ACC-001 — Mở tài khoản trực tuyến
| | |
|---|---|
| **Tiền điều kiện** | Khách hàng chưa có tài khoản; có CCCD gắn chip |
| **Các bước** | 1. Đăng ký thông tin cơ bản, xác thực SĐT bằng OTP<br>2. Chụp CCCD 2 mặt, chụp khuôn mặt (liveness)<br>3. Ký hợp đồng điện tử<br>4. Chờ cấp số lưu ký |
| **Kết quả mong đợi** | Tài khoản `ACTIVE` trong ≤ 10 phút; nhận thông tin đăng nhập; số lưu ký hợp lệ |
| **Nghiệm thu bởi** | Khối Dịch vụ chứng khoán |

### UAT-ACC-002 — Hồ sơ cần thẩm định thủ công
| **Các bước** | Nộp hồ sơ với ảnh chất lượng thấp (điểm đối chiếu dưới ngưỡng) |
| **Kết quả mong đợi** | Hồ sơ chuyển `MANUAL_REVIEW`; cán bộ kiểm soát thấy trong hàng đợi; xử lý trong SLA 4 giờ |

### UAT-CASH-001 — Nộp tiền và thấy tiền trong tài khoản
| **Các bước** | Chuyển khoản đúng nội dung quy định |
| **Kết quả mong đợi** | Tiền vào tài khoản, sức mua tăng tương ứng, có thông báo, sao kê ghi nhận đúng |

### UAT-CASH-002 — Rút tiền
| **Các bước** | Tạo yêu cầu rút 20 triệu; xác thực OTP |
| **Kết quả mong đợi** | Tiền được phong tỏa ngay; sau khi ngân hàng xác nhận, số dư giảm; nếu thất bại, phong tỏa được gỡ đầy đủ |

### UAT-CASH-003 — Rút tiền vượt số dư khả dụng
| **Kết quả mong đợi** | Từ chối với `INSUFFICIENT_AVAILABLE_BALANCE`; thông báo nêu rõ số dư khả dụng và phần đang phong tỏa |

---

## Nhóm B — Giao dịch cơ sở

### UAT-ORD-001 — Đặt lệnh mua LO khớp toàn bộ
| **Tiền điều kiện** | Tài khoản có 100 triệu khả dụng; phiên khớp lệnh liên tục |
| **Các bước** | Đặt mua 1.000 VNM giá trần |
| **Kết quả mong đợi** | Lệnh khớp; danh mục hiển thị 1.000 VNM ở trạng thái chờ về T+2; tiền bị trừ đúng bằng giá trị khớp + phí; sổ lệnh hiển thị `FILLED` |

### UAT-ORD-002 — Lệnh khớp một phần
| **Kết quả mong đợi** | Trạng thái `PARTIALLY_FILLED`; phần chưa khớp vẫn phong tỏa; hết phiên tự động hết hiệu lực và giải phóng phong tỏa |

### UAT-ORD-003 — Sửa giá lệnh
| **Kết quả mong đợi** | Giá cập nhật; tiền phong tỏa tính lại; **cảnh báo mất ưu tiên thời gian** hiển thị rõ cho người dùng |

### UAT-ORD-004 — Hủy lệnh
| **Kết quả mong đợi** | Lệnh `CANCELLED`; toàn bộ phong tỏa phần chưa khớp giải phóng trong ≤ 5 giây |

### UAT-ORD-005 — Đặt lệnh trong phiên ATO
| **Kết quả mong đợi** | Chấp nhận lệnh ATO; phong tỏa theo giá trần; không cho sửa/hủy trong phiên ATO; lệnh không khớp tự hết hiệu lực khi kết thúc phiên |

### UAT-ORD-006 — Bán chứng khoán chờ về
| **Các bước** | Cố bán phần chứng khoán mua hôm nay |
| **Kết quả mong đợi** | Từ chối với `INSUFFICIENT_SECURITIES`; màn hình hiển thị rõ khối lượng khả dụng và khối lượng chờ về kèm ngày về |

### UAT-ORD-007 — Vượt room nước ngoài
| **Tiền điều kiện** | Tài khoản nhà đầu tư nước ngoài; mã gần hết room |
| **Kết quả mong đợi** | Từ chối với `FOREIGN_ROOM_EXCEEDED`; hiển thị room còn lại |

### UAT-ORD-008 — Môi giới đặt lệnh hộ khách hàng
| **Kết quả mong đợi** | Lệnh đặt thành công; khách hàng nhận thông báo; nhật ký ghi đủ `placed_by`, `on_behalf_of`, IP, kênh |

---

## Nhóm C — Sau giao dịch

### UAT-SET-001 — Thanh toán T+2 lệnh mua
| **Các bước** | Mua ngày T, chờ tới T+2 |
| **Kết quả mong đợi** | Ngày T+2, chứng khoán chuyển từ chờ về sang khả dụng; sao kê ghi nhận đúng ngày giá trị |

### UAT-SET-002 — Thanh toán T+2 lệnh bán
| **Kết quả mong đợi** | Ngày T+2, tiền bán về số dư khả dụng đúng số tiền trừ phí và thuế 0,1% |

### UAT-SET-003 — Đối soát với VSDC
| **Kết quả mong đợi** | Báo cáo đối soát khớp 100%; nếu cố tình tạo lệch, hệ thống cảnh báo và chỉ rõ giao dịch gây lệch |

### UAT-FEE-001 — Tính phí bậc thang
| **Các bước** | Giao dịch nhiều lần trong ngày vượt các mốc giá trị |
| **Kết quả mong đợi** | Phí áp đúng bậc theo tổng giá trị giao dịch trong ngày; xác nhận giao dịch hiển thị chi tiết phí |

---

## Nhóm D — Sự kiện quyền

### UAT-CA-001 — Cổ tức bằng tiền
| **Các bước** | Sở hữu cổ phiếu qua ngày đăng ký cuối cùng |
| **Kết quả mong đợi** | Ngày thực hiện: tiền về đúng `số lượng × cổ tức × (1 − 5% thuế)`; thông báo gửi khách hàng |

### UAT-CA-002 — Mua vào ngày giao dịch không hưởng quyền
| **Các bước** | Mua cổ phiếu đúng ngày ex-date |
| **Kết quả mong đợi** | **Không** được nhận quyền (vì thanh toán T+2 sau ngày đăng ký cuối cùng) |

### UAT-CA-003 — Bán vào ngày giao dịch không hưởng quyền
| **Kết quả mong đợi** | **Vẫn** được nhận quyền |

### UAT-CA-004 — Cổ phiếu thưởng & điều chỉnh giá vốn
| **Kết quả mong đợi** | Số lượng tăng đúng tỷ lệ; giá vốn được điều chỉnh; lãi/lỗ **không** biến động giả do pha loãng |

### UAT-CA-005 — Đăng ký quyền mua
| **Các bước** | Đăng ký mua toàn bộ quyền được phân bổ, nộp tiền |
| **Kết quả mong đợi** | Tiền bị phong tỏa; sau ngày phân bổ, cổ phiếu về tài khoản ở trạng thái hạn chế chuyển nhượng; tự động mở khóa đúng ngày |

---

## Nhóm E — Giao dịch ký quỹ

### UAT-MGN-001 — Mua ký quỹ
| **Tiền điều kiện** | Tiểu khoản margin có 100 triệu; mã trong danh mục cho vay tỷ lệ 50% |
| **Kết quả mong đợi** | Sức mua ký quỹ hiển thị đúng công thức; lệnh mua vượt tiền mặt nhưng trong sức mua ký quỹ được chấp nhận; dư nợ ghi nhận đúng |

### UAT-MGN-002 — Gọi ký quỹ
| **Các bước** | Mô phỏng giá giảm để `RTT` xuống dưới ngưỡng duy trì |
| **Kết quả mong đợi** | Thông báo gọi ký quỹ phát trong ≤ 5 giây qua ≥ 2 kênh; nêu rõ số tiền cần bổ sung và hạn xử lý; chặn mua mới bằng margin |

### UAT-MGN-003 — Bán giải chấp
| **Các bước** | Không bổ sung, để `RTT` xuống dưới ngưỡng xử lý |
| **Kết quả mong đợi** | Hệ thống sinh danh sách bán theo đúng thứ tự ưu tiên; chỉ bán đủ để về ngưỡng an toàn + biên; nhật ký ghi đủ căn cứ và tỷ lệ trước/sau |

### UAT-MGN-004 — Mã bị cắt margin
| **Các bước** | Đưa `ltv_ratio` của một mã về 0% |
| **Kết quả mong đợi** | Toàn bộ tài khoản liên quan được tính lại `RTT`; khách hàng bị ảnh hưởng nhận cảnh báo trước khi có hiệu lực |

### UAT-MGN-005 — Rút tiền vi phạm tỷ lệ ký quỹ
| **Kết quả mong đợi** | Từ chối với `MARGIN_WITHDRAWAL_LIMIT`; hiển thị số tiền tối đa được rút |

---

## Nhóm F — Phái sinh

### UAT-DER-001 — Mở tài khoản phái sinh
| **Kết quả mong đợi** | Bắt buộc xác nhận đã đọc cảnh báo rủi ro; tiểu khoản `ACTIVE` sau khi VSDC xác nhận |

### UAT-DER-002 — Nộp ký quỹ
| **Các bước** | Chuyển 100 triệu từ tiểu khoản cơ sở sang tài khoản ký quỹ |
| **Kết quả mong đợi** | Hai sổ cái tách biệt rõ ràng; tài sản ký quỹ khả dụng tăng sau khi VSDC xác nhận |

### UAT-DER-003 — Mở vị thế long
| **Các bước** | Mua 5 hợp đồng VN30F tại 1.320,0 |
| **Kết quả mong đợi** | Kiểm tra IM = giá trị hợp đồng × tỷ lệ ký quỹ; vị thế LONG 5; tỷ lệ sử dụng ký quỹ hiển thị đúng |

### UAT-DER-004 — Mở vị thế short
| **Kết quả mong đợi** | Cho phép bán khống không cần sở hữu trước; vị thế SHORT ghi nhận đúng |

### UAT-DER-005 — Đảo chiều vị thế
| **Các bước** | Đang LONG 3, bán 5 hợp đồng |
| **Kết quả mong đợi** | 3 hợp đồng đóng vị thế (ghi lãi/lỗ thực hiện), 2 hợp đồng mở SHORT mới; kiểm tra ký quỹ cho phần mở mới **trước** khi gửi lệnh |

### UAT-DER-006 — MtM thời gian thực
| **Kết quả mong đợi** | Lãi/lỗ cập nhật trong ≤ 2 giây khi giá đổi; công thức hiển thị minh bạch |

### UAT-DER-007 — Gọi ký quỹ phái sinh
| **Các bước** | Mô phỏng giá bất lợi để tỷ lệ sử dụng vượt 80% |
| **Kết quả mong đợi** | Thông báo trong ≤ 5 giây; chặn mở vị thế mới; **vẫn cho phép đóng vị thế** |

### UAT-DER-008 — Đóng vị thế bắt buộc
| **Các bước** | Để tỷ lệ vượt 100% và không bổ sung |
| **Kết quả mong đợi** | Hệ thống đóng vị thế bắt buộc; chỉ đóng đủ để về ngưỡng an toàn; nhật ký đầy đủ; khách hàng được thông báo ngay |

### UAT-DER-009 — Vượt giới hạn vị thế
| **Kết quả mong đợi** | Từ chối với `POSITION_LIMIT_EXCEEDED`; hiển thị vị thế hiện tại, giới hạn, số hợp đồng còn mở được |

### UAT-DER-010 — Quyết toán cuối ngày
| **Kết quả mong đợi** | VM tính đúng theo DSP; sao kê ghi nhận; tiền lãi về T+1, tiền lỗ ghi nợ đúng lịch |

### UAT-DER-011 — Đáo hạn hợp đồng chỉ số
| **Kết quả mong đợi** | Cảnh báo trước 3 phiên; ngày đáo hạn chặn mở vị thế mới sau mốc quy định; vị thế đóng theo FSP; **thanh toán bằng tiền T+1**; IM được giải phóng |

### UAT-DER-012 — Đáo hạn hợp đồng TPCP (chuyển giao vật chất)
| **Kết quả mong đợi** | Luồng xử lý **tách biệt** với hợp đồng chỉ số; có thông báo giao nhận; chọn trái phiếu từ rổ giao nhận; **thanh toán DVP chu kỳ E+3** |

### UAT-DER-013 — Đối soát vị thế với VSDC
| **Các bước** | Cố tình tạo sai lệch trên môi trường UAT |
| **Kết quả mong đợi** | Hệ thống phát hiện, cảnh báo mức nghiêm trọng, liệt kê giao dịch liên quan, chặn mở vị thế mới trên tài khoản đó |

---

## Nhóm G — Vận hành & khả năng phục hồi

### UAT-OPS-001 — Mất kết nối gateway sàn
| **Kết quả mong đợi** | Lệnh mới bị từ chối với thông báo rõ ràng; khách hàng vẫn xem được danh mục và lệnh cũ; khi khôi phục, hệ thống đối chiếu trạng thái lệnh **trước** khi nhận lệnh trở lại |

### UAT-OPS-002 — Dữ liệu thị trường gián đoạn
| **Kết quả mong đợi** | Bảng giá hiển thị cảnh báo dữ liệu chậm kèm thời điểm dữ liệu gần nhất; không hiển thị dữ liệu cũ như trực tiếp |

### UAT-OPS-003 — Mất kết nối phía khách hàng
| **Các bước** | Ngắt mạng thiết bị 2 phút rồi kết nối lại |
| **Kết quả mong đợi** | Ứng dụng tự đồng bộ lại toàn bộ trạng thái lệnh, danh mục, ký quỹ; không hiển thị sai lệch |

### UAT-OPS-004 — Batch EOD hoàn tất đúng hạn
| **Kết quả mong đợi** | Toàn bộ job bắt buộc thành công trong ≤ 60 phút; bảng điều khiển hiển thị đúng trạng thái; báo cáo tổng kết được sinh |

---

## Quy trình nghiệm thu

| Bước | Người thực hiện |
|---|---|
| 1. Chuẩn bị môi trường và dữ liệu UAT | QA + SRE |
| 2. Đào tạo người dùng nghiệp vụ tham gia UAT | QA + BA |
| 3. Thực hiện kịch bản, ghi kết quả | Người dùng nghiệp vụ |
| 4. Ghi nhận lỗi, phân mức, theo dõi khắc phục | QA |
| 5. Kiểm thử lại sau khi sửa | Người dùng nghiệp vụ |
| 6. Lập biên bản nghiệm thu | PO + Trưởng bộ phận nghiệp vụ |
| 7. Ký xác nhận | Đại diện nghiệp vụ, PO, Tuân thủ (với hạng mục pháp lý) |

**Điều kiện ký nghiệm thu:** 100% kịch bản bắt buộc `PASS`; không còn lỗi Blocker/Critical;
lỗi Major có phương án xử lý được PO chấp nhận bằng văn bản.
