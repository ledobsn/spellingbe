#!/bin/bash

# SpellingBe - Render Quick Setup Script
# This script provides quick commands to set up Render deployment

echo "🎯 SpellingBe - Render Quick Setup"
echo "=================================="
echo ""
echo "Your build files are ready for Render deployment!"
echo ""
echo "Repository: https://github.com/ledobsn/spellingbe"
echo "Branch: $(git branch --show-current)"
echo ""

# Function to open URLs (works on multiple platforms)
open_url() {
    if command -v xdg-open > /dev/null; then
        xdg-open "$1"
    elif command -v open > /dev/null; then
        open "$1"
    else
        echo "Please open this URL in your browser: $1"
    fi
}

echo "Choose your deployment option:"
echo ""
echo "1️⃣  Static Site Deployment (Recommended)"
echo "2️⃣  Blueprint Deployment (Using render.yaml)"
echo "3️⃣  Show deployment guide"
echo "4️⃣  Open GitHub repository"
echo "5️⃣  Exit"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Opening Render Dashboard for Static Site deployment..."
        echo ""
        echo "Follow these steps:"
        echo "1. Click 'New +' → 'Static Site'"
        echo "2. Connect GitHub repository: ledobsn/spellingbe"
        echo "3. Select branch: $(git branch --show-current)"
        echo "4. Use settings:"
        echo "   Build Command: npm install && npm run build"
        echo "   Publish Directory: ./dist"
        echo ""
        open_url "https://dashboard.render.com/select-repo?type=static"
        ;;
    2)
        echo ""
        echo "📋 Opening Render Dashboard for Blueprint deployment..."
        echo ""
        echo "Follow these steps:"
        echo "1. Click 'New +' → 'Blueprint'"
        echo "2. Connect to repository: ledobsn/spellingbe"
        echo "3. Select render.yaml file"
        echo "4. Review configuration and deploy"
        echo ""
        open_url "https://dashboard.render.com/create?type=blueprint"
        ;;
    3)
        echo ""
        echo "📖 Opening deployment guide..."
        echo ""
        if command -v code > /dev/null; then
            code RENDER_DEPLOY_GUIDE.md
        elif command -v cat > /dev/null; then
            cat RENDER_DEPLOY_GUIDE.md
        else
            echo "Please open RENDER_DEPLOY_GUIDE.md to read the full guide"
        fi
        ;;
    4)
        echo ""
        echo "🔗 Opening GitHub repository..."
        open_url "https://github.com/ledobsn/spellingbe"
        ;;
    5)
        echo ""
        echo "👋 Goodbye! Run this script again when you're ready to deploy."
        exit 0
        ;;
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again and choose 1-5."
        exit 1
        ;;
esac

echo ""
echo "💡 Tip: After deployment, Render will automatically redeploy when you push changes!"
echo "🔄 To update your app, use: ./deploy-render.sh"
echo ""