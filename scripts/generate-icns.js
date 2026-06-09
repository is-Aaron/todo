const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const assetsDir = path.join(__dirname, '..', 'assets');
const buildDir = path.join(__dirname, '..', 'build');
const svgPath = path.join(assetsDir, 'icon.svg');
const iconsetDir = path.join(buildDir, 'icon.iconset');

// 创建必要的目录
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}
if (!fs.existsSync(iconsetDir)) {
  fs.mkdirSync(iconsetDir, { recursive: true });
}

console.log('📦 开始生成图标...\n');

// 尝试使用 sharp (如果已安装)
try {
  const sharp = require('sharp');
  
  const sizes = [
    { size: 16, name: 'icon_16x16.png' },
    { size: 32, name: 'icon_16x16@2x.png' },
    { size: 32, name: 'icon_32x32.png' },
    { size: 64, name: 'icon_32x32@2x.png' },
    { size: 128, name: 'icon_128x128.png' },
    { size: 256, name: 'icon_128x128@2x.png' },
    { size: 256, name: 'icon_256x256.png' },
    { size: 512, name: 'icon_256x256@2x.png' },
    { size: 512, name: 'icon_512x512.png' },
    { size: 1024, name: 'icon_512x512@2x.png' },
  ];

  const svgBuffer = fs.readFileSync(svgPath);
  
  Promise.all(
    sizes.map(({ size, name }) =>
      sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(path.join(iconsetDir, name))
        .then(() => console.log(`  ✓ 生成 ${name} (${size}x${size})`))
    )
  ).then(() => {
    console.log('\n✅ 所有尺寸的 PNG 图标已生成！\n');
    console.log('现在生成 .icns 文件...\n');
    
    // 使用 iconutil 生成 .icns
    exec(`iconutil -c icns "${iconsetDir}" -o "${path.join(buildDir, 'icon.icns')}"`, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ 生成 .icns 失败:', error.message);
        console.log('\n📝 请手动执行以下命令:');
        console.log(`   iconutil -c icns "${iconsetDir}" -o "${path.join(buildDir, 'icon.icns')}"`);
        return;
      }
      
      console.log('✅ 成功生成 build/icon.icns！');
      console.log('\n🎉 图标生成完成！现在可以构建应用了。\n');
      
      // 清理 iconset 目录（可选）
      // fs.rmSync(iconsetDir, { recursive: true });
    });
  }).catch(error => {
    console.error('❌ 生成 PNG 失败:', error);
  });
  
} catch (error) {
  // Sharp 未安装或 SVG 文件不存在
  if (error.code === 'MODULE_NOT_FOUND') {
    console.log('⚠️  sharp 模块未安装');
  } else if (error.code === 'ENOENT') {
    console.log('❌ 找不到源文件:', svgPath);
    console.log('\n请确保 assets/icon.svg 文件存在！');
    process.exit(1);
  } else {
    console.log('❌ 错误:', error.message);
  }
  
  console.log('\n请选择以下方法之一生成图标:\n');
  
  console.log('方法 1: 安装依赖并重新运行');
  console.log('  npm install');
  console.log('  node scripts/generate-icns.js\n');
  
  console.log('方法 2: 使用在线工具手动生成');
  console.log('  1. 访问 https://cloudconvert.com/svg-to-png');
  console.log('  2. 上传 assets/icon.svg');
  console.log('  3. 设置输出尺寸为 1024x1024');
  console.log('  4. 下载 PNG 文件\n');
  
  console.log('  然后访问 https://cloudconvert.com/png-to-icns');
  console.log('  上传 PNG 文件并下载 .icns 文件');
  console.log('  将 .icns 文件保存到 build/icon.icns\n');
  
  console.log('方法 3: 使用 macOS 命令行工具');
  console.log('  # 如果安装了 ImageMagick:');
  console.log('  brew install imagemagick');
  console.log('  ./scripts/create-icon.sh\n');
}
