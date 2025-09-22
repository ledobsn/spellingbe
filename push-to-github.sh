#!/bin/bash

# Script để push code lên GitHub
echo "🚀 Pushing SpellingBe to GitHub..."

# Kiểm tra xem đã có remote origin chưa
if ! git remote get-url origin >/dev/null 2>&1; then
    echo "❌ Chưa có remote origin. Vui lòng chạy lệnh sau trước:"
    echo "git remote add origin https://github.com/YOUR_USERNAME/spellingbe.git"
    echo "Thay YOUR_USERNAME bằng username GitHub của bạn"
    exit 1
fi

# Push code lên GitHub
echo "📤 Pushing to GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ Đã push thành công lên GitHub!"
    echo "🌐 Bây giờ bạn có thể deploy lên Render:"
    echo "1. Truy cập https://render.com"
    echo "2. Đăng nhập bằng GitHub"
    echo "3. Click 'New +' → 'Static Site'"
    echo "4. Chọn repository 'spellingbe'"
    echo "5. Cấu hình và deploy!"
else
    echo "❌ Có lỗi khi push lên GitHub"
    exit 1
fi
