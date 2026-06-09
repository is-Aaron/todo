/**
 * 应用图标生成脚本
 * 生成 macOS 所需的各种尺寸图标
 */

const fs = require('fs');
const path = require('path');

// 创建 build 目录
const buildDir = path.join(__dirname, '..', 'build');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// 创建 iconset 目录 (用于生成 .icns)
const iconsetDir = path.join(buildDir, 'icon.iconset');
if (!fs.existsSync(iconsetDir)) {
  fs.mkdirSync(iconsetDir, { recursive: true });
}

// SVG 图标模板
const createSvgIcon = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#7c3aed"/>
      <stop offset="100%" style="stop-color:#a855f7"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:rgba(255,255,255,0.2)"/>
      <stop offset="50%" style="stop-color:rgba(255,255,255,0)"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="rgba(0,0,0,0.3)"/>
    </filter>
  </defs>
  
  <!-- 背景圆角矩形 -->
  <rect x="16" y="16" width="480" height="480" rx="96" fill="url(#bg)"/>
  
  <!-- 光泽效果 -->
  <rect x="16" y="16" width="480" height="240" rx="96" fill="url(#shine)"/>
  
  <!-- 复选框 -->
  <g filter="url(#shadow)">
    <!-- 勾选框背景 -->
    <rect x="120" y="180" width="100" height="100" rx="24" fill="rgba(255,255,255,0.95)"/>
    
    <!-- 勾选标记 -->
    <polyline 
      points="145,235 165,260 200,210" 
      fill="none" 
      stroke="#10b981" 
      stroke-width="14" 
      stroke-linecap="round" 
      stroke-linejoin="round"
    />
  </g>
  
  <!-- 任务文本行 -->
  <g fill="rgba(255,255,255,0.95)">
    <rect x="250" y="200" width="150" height="18" rx="9"/>
    <rect x="250" y="235" width="100" height="14" rx="7" opacity="0.6"/>
  </g>
  
  <!-- 第二个任务项 -->
  <g filter="url(#shadow)">
    <rect x="120" y="320" width="100" height="100" rx="24" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="4"/>
  </g>
  
  <g fill="rgba(255,255,255,0.9)">
    <rect x="250" y="340" width="180" height="18" rx="9"/>
    <rect x="250" y="375" width="120" height="14" rx="7" opacity="0.6"/>
  </g>
</svg>`;

// 保存主 SVG 图标
const mainSvg = createSvgIcon(512);
fs.writeFileSync(path.join(buildDir, 'icon.svg'), mainSvg);
console.log('✓ 已生成 icon.svg');

// 生成不同尺寸的 PNG 提示信息
console.log(`
图标 SVG 已生成！

要完成图标设置，请执行以下步骤：

1. 使用在线工具将 SVG 转换为 PNG：
   - 访问 https://cloudconvert.com/svg-to-png
   - 上传 assets/icon.svg
   - 导出 1024x1024 的 PNG

2. 使用在线工具将 PNG 转换为 ICNS：
   - 访问 https://cloudconvert.com/png-to-icns
   - 上传 1024x1024 的 PNG
   - 下载生成的 .icns 文件

3. 将 .icns 文件保存到 build/icon.icns

或者使用命令行工具（需要安装 ImageMagick 和 iconutil）：

# 安装 ImageMagick
brew install imagemagick

# 生成各种尺寸的 PNG
for size in 16 32 64 128 256 512 1024; do
  convert -background none -resize \${size}x\${size} assets/icon.svg build/icon.iconset/icon_\${size}x\${size}.png
done

# 生成 @2x 版本
cp build/icon.iconset/icon_32x32.png build/icon.iconset/icon_16x16@2x.png
cp build/icon.iconset/icon_64x64.png build/icon.iconset/icon_32x32@2x.png
cp build/icon.iconset/icon_256x256.png build/icon.iconset/icon_128x128@2x.png
cp build/icon.iconset/icon_512x512.png build/icon.iconset/icon_256x256@2x.png
cp build/icon.iconset/icon_1024x1024.png build/icon.iconset/icon_512x512@2x.png

# 删除不需要的文件
rm build/icon.iconset/icon_64x64.png build/icon.iconset/icon_1024x1024.png

# 生成 .icns 文件
iconutil -c icns build/icon.iconset -o build/icon.icns

echo "✓ 已生成 icon.icns"
`);

console.log('完成！');

