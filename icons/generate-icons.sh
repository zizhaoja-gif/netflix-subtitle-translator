#!/bin/bash

# 图标生成脚本
# 如果你有 ImageMagick 或 rsvg-convert 安装，运行此脚本生成图标

cd "$(dirname "$0")"

if command -v convert &> /dev/null; then
    # 使用 ImageMagick
    convert -background none icon.svg -resize 16x16 icon16.png
    convert -background none icon.svg -resize 48x48 icon48.png
    convert -background none icon.svg -resize 128x128 icon128.png
    echo "Icons generated with ImageMagick"
elif command -v rsvg-convert &> /dev/null; then
    # 使用 rsvg-convert
    rsvg-convert -w 16 -h 16 icon.svg > icon16.png
    rsvg-convert -w 48 -h 48 icon.svg > icon48.png
    rsvg-convert -w 128 -h 128 icon.svg > icon128.png
    echo "Icons generated with rsvg-convert"
elif command -v inkscape &> /dev/null; then
    # 使用 Inkscape
    inkscape icon.svg --export-filename=icon16.png -w 16 -h 16
    inkscape icon.svg --export-filename=icon48.png -w 48 -h 48
    inkscape icon.svg --export-filename=icon128.png -w 128 -h 128
    echo "Icons generated with Inkscape"
else
    echo "No SVG converter found. Please install ImageMagick, librsvg or Inkscape."
    echo "Or use online converter: https://convertio.co/svg-png/"
    echo ""
    echo "Required sizes: 16x16, 48x48, 128x128"
    exit 1
fi
