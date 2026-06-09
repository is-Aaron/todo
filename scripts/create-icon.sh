#!/bin/bash

# 创建 build 目录
cd "$(dirname "$0")/.."
mkdir -p build/icon.iconset

# 使用 qlmanage 将 SVG 转换为 PNG (macOS 内置)
qlmanage -t -s 1024 -o build/ assets/icon.svg 2>/dev/null
if [ -f "build/icon.svg.png" ]; then
    mv build/icon.svg.png build/icon_1024.png
    
    # 使用 sips 生成各种尺寸
    for size in 16 32 128 256 512; do
        sips -z $size $size build/icon_1024.png --out build/icon.iconset/icon_${size}x${size}.png
    done
    
    # 生成 @2x 版本
    sips -z 32 32 build/icon_1024.png --out build/icon.iconset/icon_16x16@2x.png
    sips -z 64 64 build/icon_1024.png --out build/icon.iconset/icon_32x32@2x.png
    sips -z 256 256 build/icon_1024.png --out build/icon.iconset/icon_128x128@2x.png
    sips -z 512 512 build/icon_1024.png --out build/icon.iconset/icon_256x256@2x.png
    sips -z 1024 1024 build/icon_1024.png --out build/icon.iconset/icon_512x512@2x.png
    
    # 生成 icns
    iconutil -c icns build/icon.iconset -o build/icon.icns
    
    # 清理
    rm -rf build/icon.iconset build/icon_1024.png
    
    echo "✓ 已生成 build/icon.icns"
else
    echo "使用备用方法..."
    # 如果 qlmanage 失败，使用 PNG 文件创建
fi

