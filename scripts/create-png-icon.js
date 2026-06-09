/**
 * 使用纯 JavaScript 创建 PNG 图标
 * 生成一个简单但漂亮的待办事项图标
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 创建目录
const buildDir = path.join(__dirname, '..', 'build');
const iconsetDir = path.join(buildDir, 'icon.iconset');

if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });
if (!fs.existsSync(iconsetDir)) fs.mkdirSync(iconsetDir, { recursive: true });

// 创建一个高质量的 SVG 图标
const svgIcon = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#8b5cf6"/>
      <stop offset="50%" style="stop-color:#7c3aed"/>
      <stop offset="100%" style="stop-color:#6d28d9"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:rgba(255,255,255,0.25)"/>
      <stop offset="100%" style="stop-color:rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>
  
  <!-- 圆角矩形背景 -->
  <rect x="32" y="32" width="960" height="960" rx="224" fill="url(#bg)"/>
  
  <!-- 顶部光泽 -->
  <rect x="32" y="32" width="960" height="480" rx="224" fill="url(#shine)"/>
  
  <!-- 勾选框 - 外框 -->
  <rect x="200" y="300" width="200" height="200" rx="48" fill="white"/>
  
  <!-- 勾选标记 -->
  <path d="M 260 400 L 310 460 L 370 340" 
        fill="none" 
        stroke="#10b981" 
        stroke-width="32" 
        stroke-linecap="round" 
        stroke-linejoin="round"/>
  
  <!-- 第一行文字 -->
  <rect x="460" y="340" width="320" height="40" rx="20" fill="white"/>
  <rect x="460" y="400" width="200" height="28" rx="14" fill="rgba(255,255,255,0.6)"/>
  
  <!-- 第二个任务 - 未完成 -->
  <rect x="200" y="560" width="200" height="200" rx="48" 
        fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="8"/>
  
  <!-- 第二行文字 -->
  <rect x="460" y="600" width="360" height="40" rx="20" fill="rgba(255,255,255,0.9)"/>
  <rect x="460" y="660" width="240" height="28" rx="14" fill="rgba(255,255,255,0.5)"/>
</svg>`;

// 保存 SVG
fs.writeFileSync(path.join(buildDir, 'icon.svg'), svgIcon);
console.log('✓ 已创建 icon.svg');

// 尝试使用 rsvg-convert（如果安装了 librsvg）或其他方法
const sizes = [16, 32, 64, 128, 256, 512, 1024];
let converted = false;

// 方法1: 尝试使用 rsvg-convert
try {
  execSync('which rsvg-convert', { stdio: 'ignore' });
  console.log('使用 rsvg-convert 转换...');
  
  for (const size of sizes) {
    execSync(`rsvg-convert -w ${size} -h ${size} ${path.join(buildDir, 'icon.svg')} > ${path.join(iconsetDir, `icon_${size}x${size}.png`)}`);
  }
  converted = true;
} catch (e) {
  console.log('rsvg-convert 不可用，尝试其他方法...');
}

// 方法2: 尝试使用 Inkscape
if (!converted) {
  try {
    execSync('which inkscape', { stdio: 'ignore' });
    console.log('使用 Inkscape 转换...');
    
    for (const size of sizes) {
      execSync(`inkscape --export-type=png --export-width=${size} --export-height=${size} --export-filename=${path.join(iconsetDir, `icon_${size}x${size}.png`)} ${path.join(buildDir, 'icon.svg')} 2>/dev/null`);
    }
    converted = true;
  } catch (e) {
    console.log('Inkscape 不可用...');
  }
}

// 方法3: 使用 qlmanage + sips (macOS 内置)
if (!converted) {
  console.log('尝试使用 macOS 原生工具...');
  try {
    // qlmanage 有时候会失败，尝试使用 Automator 或 screencapture
    // 这里使用一个简单的 HTML 页面方法
    
    // 创建 HTML 文件用于渲染
    const html = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; padding: 0; }
    img { width: 1024px; height: 1024px; }
  </style>
</head>
<body>
  ${svgIcon}
</body>
</html>`;
    
    fs.writeFileSync(path.join(buildDir, 'icon.html'), html);
    console.log('已创建 icon.html，请手动在浏览器中打开并截图保存为 PNG');
    console.log('');
    console.log('或者使用以下在线工具：');
    console.log('1. https://cloudconvert.com/svg-to-png');
    console.log('2. 上传 assets/icon.svg');
    console.log('3. 导出 1024x1024 PNG');
    console.log('4. 再使用 https://cloudconvert.com/png-to-icns 转换为 ICNS');
    console.log('5. 保存为 build/icon.icns');
  } catch (e) {
    console.error('创建失败:', e.message);
  }
}

// 如果成功转换，创建 iconset 并生成 icns
if (converted) {
  try {
    // 创建 @2x 版本
    const copies = [
      ['icon_32x32.png', 'icon_16x16@2x.png'],
      ['icon_64x64.png', 'icon_32x32@2x.png'],
      ['icon_256x256.png', 'icon_128x128@2x.png'],
      ['icon_512x512.png', 'icon_256x256@2x.png'],
      ['icon_1024x1024.png', 'icon_512x512@2x.png'],
    ];
    
    for (const [src, dst] of copies) {
      fs.copyFileSync(path.join(iconsetDir, src), path.join(iconsetDir, dst));
    }
    
    // 删除不需要的文件
    fs.unlinkSync(path.join(iconsetDir, 'icon_64x64.png'));
    fs.unlinkSync(path.join(iconsetDir, 'icon_1024x1024.png'));
    
    // 生成 icns
    execSync(`iconutil -c icns ${iconsetDir} -o ${path.join(buildDir, 'icon.icns')}`);
    console.log('✓ 已生成 icon.icns');
    
    // 清理
    fs.rmSync(iconsetDir, { recursive: true, force: true });
  } catch (e) {
    console.error('生成 icns 失败:', e.message);
  }
}

console.log('');
console.log('完成！');

