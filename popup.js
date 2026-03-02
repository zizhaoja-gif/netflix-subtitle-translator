// Popup 脚本

document.addEventListener('DOMContentLoaded', async () => {
  const enableToggle = document.getElementById('enableToggle');
  const targetLanguage = document.getElementById('targetLanguage');
  const translationService = document.getElementById('translationService');
  const statusBox = document.getElementById('statusBox');
  const statusText = document.getElementById('statusText');

  // 加载保存的配置
  chrome.storage.sync.get(['netflixTranslatorConfig'], (result) => {
    const config = result.netflixTranslatorConfig || {};
    
    // 设置开关状态
    if (config.enabled !== false) {
      enableToggle.classList.add('active');
    }

    // 设置目标语言
    if (config.targetLanguage) {
      targetLanguage.value = config.targetLanguage;
    }

    // 设置显示模式
    if (config.displayMode) {
      const radio = document.querySelector(`input[name="displayMode"][value="${config.displayMode}"]`);
      if (radio) radio.checked = true;
    }

    // 设置翻译服务
    if (config.translationService) {
      translationService.value = config.translationService;
    }
  });

  // 检查当前标签页是否是 Netflix
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentTab = tabs[0];
    if (currentTab && currentTab.url && currentTab.url.includes('netflix.com')) {
      statusBox.style.display = 'block';
      if (currentTab.url.includes('/watch/')) {
        statusText.textContent = '正在运行 - 视频播放中';
      } else {
        statusText.textContent = '已就绪 - 打开视频即可翻译';
      }
    }
  });

  // 开关切换
  enableToggle.addEventListener('click', () => {
    const isEnabled = enableToggle.classList.toggle('active');
    updateConfig({ enabled: isEnabled });
  });

  // 目标语言变更
  targetLanguage.addEventListener('change', (e) => {
    updateConfig({ targetLanguage: e.target.value });
  });

  // 显示模式变更
  document.querySelectorAll('input[name="displayMode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        updateConfig({ displayMode: e.target.value });
      }
    });
  });

  // 翻译服务变更
  translationService.addEventListener('change', (e) => {
    updateConfig({ translationService: e.target.value });
  });

  // 更新配置并发送到内容脚本
  function updateConfig(newConfig) {
    chrome.storage.sync.get(['netflixTranslatorConfig'], (result) => {
      const currentConfig = result.netflixTranslatorConfig || {};
      const updatedConfig = { ...currentConfig, ...newConfig };
      
      chrome.storage.sync.set({ netflixTranslatorConfig: updatedConfig }, () => {
        // 通知当前标签页的内容脚本
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0] && tabs[0].url && tabs[0].url.includes('netflix.com')) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'updateConfig',
              config: newConfig
            }).catch(() => {
              // 内容脚本可能还没加载，忽略错误
            });
          }
        });
      });
    });
  }
});
