# Hướng dẫn Deploy SpellingBe lên Render

## Bước 1: Tạo Repository trên GitHub

1. Truy cập https://github.com/new
2. Tạo repository mới với tên `spellingbe`
3. Chọn **Public**
4. **KHÔNG** tích vào "Add a README file", "Add .gitignore", hoặc "Choose a license"
5. Click **Create repository**

## Bước 2: Push code lên GitHub

Chạy các lệnh sau trong terminal:

```bash
cd /Users/hangdo/Documents/cursor/spellingbe

# Thêm remote origin (thay YOUR_USERNAME bằng username GitHub của bạn)
git remote add origin https://github.com/YOUR_USERNAME/spellingbe.git

# Push code lên GitHub
git branch -M main
git push -u origin main
```

## Bước 3: Deploy lên Render

1. Truy cập https://render.com
2. Đăng nhập bằng GitHub account
3. Click **New +** → **Static Site**
4. Connect GitHub repository `spellingbe`
5. Cấu hình:
   - **Name**: `spellingbe`
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Node Version**: `18`
6. Click **Create Static Site**

## Bước 4: Cấu hình Environment Variables (nếu cần)

Trong Render dashboard, vào **Environment** tab và thêm:
- `NODE_ENV=production`

## Bước 5: Deploy

Render sẽ tự động build và deploy ứng dụng. Sau khi hoàn thành, bạn sẽ có URL để truy cập ứng dụng.

## Lưu ý

- Render sẽ tự động redeploy khi bạn push code mới lên GitHub
- File `render.yaml` đã được tạo sẵn để cấu hình deployment
- File `Dockerfile` cũng đã được tạo sẵn nếu bạn muốn sử dụng Docker deployment
