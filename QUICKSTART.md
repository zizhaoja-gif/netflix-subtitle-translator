# Netflix 字幕翻译器 - 快速开始指南

## 📦 项目文件结构

```
netflix-translator-chrome/
├── manifest.json      # 扩展配置
├── content.js         # 内容脚本（核心翻译逻辑）
├── background.js      # 后台脚本
├── popup.html         # 弹出界面
├── popup.js           # 弹出界面脚本
├── styles.css         # 字幕样式
├── README.md          # 详细说明
├── LICENSE            # MIT 许可证
└── icons/
    ├── icon16.png     # 16x16 图标
    ├── icon48.png     # 48x48 图标
    ├── icon128.png    # 128x128 图标
    ├── icon.svg       # SVG 源文件
    ├── generate-icons.sh  # 图标生成脚本
    └── icon-generator.html # 浏览器图标生成器
```

## 🚀 安装步骤

### 1. 打开 Chrome 扩展管理页面
在地址栏输入：`chrome://extensions/`

### 2. 开启开发者模式
点击右上角「开发者模式」开关

### 3. 加载扩展
点击「加载已解压的扩展程序」，选择 `netflix-translator-chrome` 文件夹

### 4. 验证安装
扩展图标会出现在浏览器工具栏，点击可以打开设置面板

## 🎯 使用方法

1. 打开 Netflix 网站 (netflix.com)
2. 播放任意视频并开启字幕
3. 点击浏览器工具栏的扩展图标
4. 选择目标语言和显示模式
5. 字幕将自动翻译并显示

## ⚙️ 配置选项

- **目标语言**: 简体中文、繁体中文、English、日本語、한국어、Français、Deutsch、Español、Русский、Italiano、Português
- **显示模式**:
  - 双语显示（推荐）：翻译在上，原文在下
  - 仅显示翻译
  - 仅显示原文

## 🔧 自定义翻译 API

默认使用 MyMemory 免费翻译 API。如需使用其他服务，编辑 `content.js`：

```javascript
// 在 translateText 函数中添加你的 API
async function translateWithYourAPI(text, targetLang) {
  const response = await fetch('YOUR_API_URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, target: targetLang })
  });
  const data = await response.json();
  return data.translatedText;
}
```

## 📋 打包发布

### 打包为 .crx 文件
1. 进入 `chrome://extensions/`
2. 点击「打包扩展程序」
3. 选择项目文件夹
4. 生成 `.crx` 和 `.pem` 文件

### 发布到 Chrome Web Store
1. 访问 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. 支付 $5 开发者注册费
3. 上传打包好的 `.zip` 文件
4. 填写应用信息并提交审核

## 🐛 常见问题

**Q: 字幕没有翻译？**
- 确保 Netflix 视频已开启字幕
- 刷新页面重试
- 检查扩展是否已启用

**Q: 翻译延迟？**
- 免费 API 有频率限制
- 等待几秒钟让翻译完成
- 考虑使用付费翻译 API

**Q: 样式显示异常？**
- 刷新页面
- 检查是否与其他扩展冲突
- 在 GitHub 提交 Issue

## 📄 许可证

MIT License - 详见 LICENSE 文件

## 💡 提示

- 扩展仅作用于 netflix.com 域名
- 翻译结果缓存，避免重复请求
- 支持 Netflix 的动态页面导航
