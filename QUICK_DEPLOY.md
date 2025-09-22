# 🚀 Quick Deploy to Render

## Bước 1: Tạo GitHub Repository

1. Truy cập https://github.com/new
2. Repository name: `spellingbe`
3. Chọn **Public**
4. **KHÔNG** tích các tùy chọn khác
5. Click **Create repository**

## Bước 2: Push Code lên GitHub

```bash
cd /Users/hangdo/Documents/cursor/spellingbe

# Thêm remote (thay YOUR_USERNAME bằng username GitHub của bạn)
git remote add origin https://github.com/YOUR_USERNAME/spellingbe.git

# Push code
git branch -M main
git push -u origin main
```

## Bước 3: Deploy lên Render

1. Truy cập https://render.com
2. Đăng nhập bằng GitHub
3. Click **New +** → **Static Site**
4. Connect repository `spellingbe`
5. Cấu hình:
   - **Name**: `spellingbe`
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
6. Click **Create Static Site**

## ✅ Hoàn thành!

Render sẽ tự động build và deploy. Sau khi hoàn thành, bạn sẽ có URL để truy cập ứng dụng.

**Lưu ý**: Render sẽ tự động redeploy khi bạn push code mới lên GitHub.
