# 🐝 Spelling Bee 2026 — app luyện đánh vần

Web app luyện đánh vần tiếng Anh cho học sinh tiểu học, bám theo **wordbank
Spelling Bee Contest 2026** của trường (English / Science / Maths, chia theo độ
dài từ 4–10+ chữ cái).

## Hai chế độ, khớp với hai phần thi

| Chế độ | Luồng | Dành cho |
|---|---|---|
| 🖼️ **Nhìn hình → đánh vần** | Hiện hình (không hiện chữ) → phát âm → bé gõ từng chữ cái → chấm | Phần thi lớp lớn |
| 🔊 **Nghe từ → đánh vần** | Chỉ phát âm, giấu hình → bé gõ từng chữ cái → chấm, rồi mới hiện hình | Phần thi lớp nhỏ |

## Chạy

```bash
npm install
npm run dev      # mở http://localhost:3000
npm run build    # build ra dist/
```

Không cần server, không cần đăng nhập, không cần mạng sau lần tải đầu. Mọi dữ
liệu nằm trong trình duyệt (IndexedDB + localStorage).

## Bộ từ

`src/data/wordbank.js` chứa **181 từ** chép lại từ tờ wordbank của trường.

> ⚠️ Bản chép này lấy từ ảnh chụp tờ đề nên **có thể sai**. Vào màn hình
> **📝 Sửa bộ từ & ảnh** để đối chiếu với bản in và sửa trước khi cho bé luyện.

Ở màn hình đó có thể: sửa chính tả, sửa nghĩa tiếng Việt, đổi emoji, tải ảnh
riêng cho từng từ, thêm/xoá từ, hoặc khôi phục bộ từ gốc.

## Ảnh minh hoạ

Mỗi từ đều có hình, theo thứ tự ưu tiên:

1. **Ảnh tự tải lên** — lưu trong IndexedDB, dùng được offline
2. **Hình SVG tự vẽ** (`src/data/illustrations.js`) — 50 hình cho khái niệm Toán
   và Khoa học không có emoji phù hợp: `translucent`, `one third`, `count back`,
   `photosynthesis`, `greater than`…
3. **Emoji cỡ lớn** — cho danh từ cụ thể
4. **Thẻ nghĩa tiếng Việt** — cho từ trừu tượng không vẽ được

Không dùng API tìm ảnh online: ở trường mạng yếu thì hỏng buổi luyện, và ảnh
chụp thật không diễn tả được những từ như `approximately` hay `equal parts`.

## Phát âm

Web Speech API (`speechSynthesis`) — miễn phí, có sẵn, chạy offline với giọng
cài trong máy. Ba lựa chọn trong **⚙️ Cài đặt**:

- **Đọc cả từ** — `"elephant"`
- **Đọc cả từ + đánh vần** — `"elephant… E–L–E–P–H–A–N–T"` (giai đoạn đang học)
- **Không phát âm** — chỉ nhìn hình (chế độ kiểm tra thật)

Kèm chọn giọng, chỉnh tốc độ (0.5×–1.2×), nút **Thử giọng**. Nếu máy chưa có
giọng tiếng Anh, màn hình cài đặt sẽ chỉ cách cài thêm.

## Ô nhập chữ cái

- Số ô = đúng độ dài từ; dấu cách và gạch nối (`boa constrictor`, `human-made`)
  hiện sẵn nên bé không phải đoán
- Bàn phím A–Z trên màn hình (bật/tắt được) — cần cho máy tính bảng
- Chấm theo từng chữ: ô sai tô đỏ và hiện chữ đúng bên dưới
- Sai thì được thử lại (số lần chỉnh được), từ sai bị đẩy lại vào cuối lượt
- 💡 Gợi ý mở chữ cái đầu tiên chưa đúng

## Kết quả

Điểm, danh sách từ sai kèm hình và nút nghe đánh vần, và nút **Luyện lại các từ
sai** — thứ dùng nhiều nhất trước hôm thi.

## Kiểm thử

```bash
npm install -D playwright && npx playwright install chromium
npx serve dist -l 4173
npm run e2e
```

`e2e.mjs` chạy hết một lượt luyện (cả hai chế độ), màn hình quản lý từ và cài
đặt, rồi báo lỗi console nếu có.

## Cấu trúc

```
src/
├── data/
│   ├── wordbank.js       181 từ + nghĩa + emoji, chia theo môn và độ dài
│   └── illustrations.js  50 hình SVG tự vẽ cho khái niệm Toán/Khoa học
├── services/
│   ├── AudioService.js   phát âm, đánh vần, âm báo đúng/sai
│   └── WordStore.js      IndexedDB (ảnh) + localStorage (cài đặt, sửa từ, lịch sử)
└── components/
    ├── HomeScreen.js     chọn bé / chế độ / môn / độ dài / số từ
    ├── PracticeScreen.js vòng luyện
    ├── LetterInput.js    ô nhập chữ cái + bàn phím ảo
    ├── WordImage.js      chọn nguồn hình theo thứ tự ưu tiên
    ├── ResultScreen.js   điểm + luyện lại từ sai
    ├── WordManager.js    sửa bộ từ, gán ảnh
    └── SettingsScreen.js giọng đọc, tốc độ, bàn phím
```

## Triển khai

Build tĩnh, deploy thẳng lên Netlify / Render / GitHub Pages (`netlify.toml`,
`render.yaml`, `_redirects` đã có sẵn trong repo).
