#!/bin/bash

echo "🚀 开始优化构建 Todo..."
echo ""

# 清理旧的构建文件
echo "📦 清理旧构建..."
rm -rf release/ dist/ dist-electron/

# 构建应用
echo "🔨 构建应用..."
npm run electron:build

# 显示构建结果
echo ""
echo "✅ 构建完成！"
echo ""
echo "📊 构建大小统计:"
echo "----------------------------------------"
du -sh release/
echo ""
du -sh release/* | sort -hr
echo "----------------------------------------"
echo ""

# 显示优化建议
echo "💡 进一步优化建议:"
echo "  1. 如果不需要 DMG，可在 package.json 中只保留 zip"
echo "  2. 使用 upx 压缩可执行文件（高级）"
echo "  3. 考虑使用 Tauri 替代 Electron（需要重写）"
echo ""
