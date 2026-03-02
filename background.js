// Background Service Worker

chrome.runtime.onInstalled.addListener(() => {
  console.log('Netflix Subtitle Translator installed');
  
  // 初始化默认配置
  chrome.storage.sync.set({
    netflixTranslatorConfig: {
      enabled: true,
      targetLanguage: 'zh-CN',
      displayMode: 'bilingual',
      translationService: 'google',
      delay: 500
    }
  });
});

// 监听标签页更新，检查是否是 Netflix 播放页面
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('netflix.com/watch/')) {
    // 页面加载完成，可以尝试注入或通知内容脚本
    chrome.tabs.sendMessage(tabId, {
      action: 'pageLoaded',
      url: tab.url
    }).catch(() => {
      // 内容脚本可能还没准备好，忽略错误
    });
  }
});

// 处理跨域请求（如果需要）
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fetchTranslation') {
    // 如果需要绕过 CSP，可以在这里处理请求
    fetch(request.url, request.options)
      .then(response => response.json())
      .then(data => sendResponse({ success: true, data }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // 保持消息通道开放
  }
});
