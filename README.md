# Netflix Subtitle Translator / Netflix 字幕翻译器

一个 Chrome 浏览器扩展，为 Netflix 视频提供实时字幕翻译功能。

## 功能特点

- 🎯 **实时翻译** - 自动检测并翻译 Netflix 字幕
- 🌐 **多语言支持** - 支持 11 种语言的互译
- 📺 **双语显示** - 可选择双语、仅译文或仅原文模式
- ⚡ **自动检测** - 智能识别字幕变化，无需手动刷新
- 💾 **翻译缓存** - 避免重复翻译相同内容
- 🎨 **Netflix 风格 UI** - 界面与 Netflix 原生体验一致

## 支持的语言

- 简体中文 (zh-CN)
- 繁体中文 (zh-TW)
- English
- 日本語
- 한국어
- Français
- Deutsch
- Español
- Русский
- Italiano
- Português

## 安装方法

### 方法一：开发者模式加载（推荐测试）

1. 下载本项目的所有文件到一个文件夹
2. 打开 Chrome 浏览器，进入 `chrome://extensions/`
3. 开启右上角的「开发者模式」
4. 点击「加载已解压的扩展程序」
5. 选择项目文件夹
6. 扩展图标会出现在浏览器工具栏

### 方法二：打包安装

1. 在 `chrome://extensions/` 页面
2. 点击「打包扩展程序」
3. 选择项目文件夹
4. 安装生成的 `.crx` 文件

## 使用方法

1. 打开 Netflix 网站并播放任意视频
2. 确保视频已开启字幕
3. 点击浏览器工具栏的扩展图标
4. 选择目标语言和显示模式
5. 字幕将自动翻译并显示

## 设置选项

- **启用翻译** - 开关翻译功能
- **目标语言** - 选择翻译后的语言
- **显示模式**:
  - 双语显示（翻译在上，原文在下）
  - 仅显示翻译
  - 仅显示原文
- **翻译服务** - 选择翻译 API（默认 MyMemory）

## 翻译 API 说明

### MyMemory (默认)
- 免费使用，无需 API Key
- 每日有请求次数限制
- 支持自动语言检测

### LibreTranslate
- 需要自建服务器或使用公共实例
- 可在代码中修改 `libreUrl` 配置

## 自定义翻译 API

如需使用自己的翻译服务，编辑 `content.js`：

```javascript
// 替换为你自己的 API
async function translateWithCustom(text, targetLang) {
  const response = await fetch('YOUR_API_URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, target: targetLang })
  });
  const data = await response.json();
  return data.translatedText;
}
```

## 常见问题

**Q: 字幕没有翻译？**
A: 确保：
1. Netflix 视频已开启字幕
2. 扩展已启用（点击图标确认）
3. 刷新页面重试

**Q: 翻译延迟很高？**
A: 免费 API 有请求限制，高峰期可能较慢。可以考虑：
1. 等待几秒让翻译完成
2. 使用更快的翻译 API
3. 减少频繁切换字幕

**Q: 字幕样式很奇怪？**
A: 扩展会自动适配 Netflix 的字幕样式。如遇到问题：
1. 尝试刷新页面
2. 检查是否与其他字幕扩展冲突
3. 反馈问题到 GitHub Issues

## 技术说明

- 使用 MutationObserver 监听字幕 DOM 变化
- 使用 MyMemory API 进行免费翻译
- 纯前端实现，不收集任何用户数据
- 支持 Netflix 的动态 SPA 导航

## 免责声明

本扩展仅用于学习和个人使用。Netflix 是 Netflix Inc. 的注册商标。本项目与 Netflix 官方无关。

## License

MIT License - 详见 LICENSE 文件

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v1.0.0
- 初始版本发布
- 支持实时字幕翻译
- 支持 11 种语言
- 双语/单语显示模式
