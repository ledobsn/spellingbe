#!/bin/bash

# SpellingBe Auto Deploy Script for Render
# This script automates the deployment process to Render.com

echo "🚀 SpellingBe Auto Deploy to Render"
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Please run this script from the project root directory.${NC}"
    exit 1
fi

# Extract and prepare dist folder
echo -e "${BLUE}📦 Preparing build files...${NC}"
if [ -f "english-learning-fun-dist.zip" ]; then
    echo "Extracting build files from english-learning-fun-dist.zip..."
    unzip -o english-learning-fun-dist.zip
    echo -e "${GREEN}✅ Build files extracted successfully${NC}"
else
    echo -e "${YELLOW}⚠️  No dist zip found. Building from source...${NC}"
    npm install
    npm run build
fi

# Check if dist folder exists
if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Error: dist folder not found. Build failed.${NC}"
    exit 1
fi

echo -e "${BLUE}📂 Dist folder contents:${NC}"
ls -la dist/

# Get current branch
CURRENT_BRANCH=$(git branch --show-current)
echo -e "${BLUE}📝 Current git branch: ${CURRENT_BRANCH}${NC}"

# Add dist folder to git (force add since it's in .gitignore)
echo -e "${BLUE}📤 Adding build files to git...${NC}"
git add -f dist/

# Check if there are changes to commit
if git diff --staged --quiet; then
    echo -e "${YELLOW}⚠️  No changes to commit. Dist folder may already be up to date.${NC}"
else
    # Commit the changes
    echo -e "${BLUE}💾 Committing build files...${NC}"
    git commit -m "Deploy: Update production build for Render deployment $(date '+%Y-%m-%d %H:%M:%S')"
fi

# Push to remote
echo -e "${BLUE}🔄 Pushing to remote repository...${NC}"
if git push origin "$CURRENT_BRANCH"; then
    echo -e "${GREEN}✅ Successfully pushed to GitHub!${NC}"
else
    echo -e "${RED}❌ Failed to push to GitHub${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 Deployment files pushed successfully!${NC}"
echo ""
echo -e "${YELLOW}📋 Next steps to complete Render deployment:${NC}"
echo ""
echo "1. Go to https://dashboard.render.com"
echo "2. Click 'New +' -> 'Static Site'"
echo "3. Connect your GitHub repository: ledobsn/spellingbe"
echo "4. Select branch: $CURRENT_BRANCH"
echo "5. Use these settings:"
echo "   - Build Command: npm install && npm run build"
echo "   - Publish Directory: ./dist"
echo "   - Environment: Node.js"
echo ""
echo "OR use the render.yaml config file already in your repo:"
echo "6. Click 'New +' -> 'Blueprint'"
echo "7. Connect to repository and select render.yaml"
echo ""
echo -e "${BLUE}🔗 GitHub Repository: https://github.com/ledobsn/spellingbe${NC}"
echo -e "${BLUE}🌐 Your app will be available at: https://your-app-name.render.com${NC}"
echo ""
echo -e "${GREEN}✨ Render will automatically redeploy when you push changes to this branch!${NC}"