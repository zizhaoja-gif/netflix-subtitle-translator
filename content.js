(function() {
  'use strict';

  // 配置
  let config = {
    enabled: true,
    targetLanguage: 'zh-CN',
    displayMode: 'bilingual', // 'translation-only', 'bilingual', 'original-only'
    translationService: 'google', // 'google', 'libre'
    delay: 500 // 翻译延迟，避免频繁请求
  };

  // 缓存
  const translationCache = new Map();
  let observer = null;
  let isTranslating = false;

  // 从存储加载配置
  chrome.storage.sync.get(['netflixTranslatorConfig'], (result) => {
    if (result.netflixTranslatorConfig) {
      config = { ...config, ...result.netflixTranslatorConfig };
    }
  });

  // 监听配置更新
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateConfig') {
      config = { ...config, ...request.config };
      chrome.storage.sync.set({ netflixTranslatorConfig: config });
      sendResponse({ success: true });
    } else if (request.action === 'getConfig') {
      sendResponse(config);
    }
    return true;
  });

  // 检测字幕容器
  function findSubtitleContainer() {
    // Netflix 字幕选择器（可能随时间变化）
    const selectors = [
      '.player-timedtext',
      '[data-uia="player-timedtext"]',
      '.watch-video--player-view video ~ div div[style*="subtitle"]',
      'video ~ div[class*="timedtext"]',
      '.player-timedtext-text-container',
      '[class*="timedtext-text"]'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) return element;
    }

    // 备用：查找包含字幕特征的元素
    const allDivs = document.querySelectorAll('div');
    for (const div of allDivs) {
      const style = window.getComputedStyle(div);
      if (style.position === 'absolute' && 
          (div.textContent.length < 200 && div.textContent.length > 0) &&
          div.querySelector('span')) {
        return div;
      }
    }

    return null;
  }

  // 获取纯文本内容
  function getTextContent(element) {
    if (!element) return '';
    // 递归获取文本，但排除我们自己的翻译元素
    let text = '';
    element.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE && 
                 !node.classList.contains('nft-translated')) {
        text += getTextContent(node);
      }
    });
    return text.trim();
  }

  // 翻译文本
  async function translateText(text, targetLang) {
    if (!text || translationCache.has(text + targetLang)) {
      return translationCache.get(text + targetLang);
    }

    try {
      let translated;
      
      if (config.translationService === 'libre') {
        translated = await translateWithLibre(text, targetLang);
      } else {
        translated = await translateWithGoogle(text, targetLang);
      }

      translationCache.set(text + targetLang, translated);
      return translated;
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  }

  // Google Translate API (使用MyMemory作为备选)
  async function translateWithGoogle(text, targetLang) {
    const langMap = {
      'zh-CN': 'zh-CN',
      'zh-TW': 'zh-TW',
      'en': 'en',
      'ja': 'ja',
      'ko': 'ko',
      'fr': 'fr',
      'de': 'de',
      'es': 'es',
      'ru': 'ru',
      'it': 'it',
      'pt': 'pt'
    };

    const target = langMap[targetLang] || targetLang;
    
    // 使用 MyMemory API（免费，有频率限制）
    const encodedText = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=auto|${target}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.responseStatus === 200) {
      return data.responseData.translatedText;
    }
    
    throw new Error('Translation failed');
  }

  // LibreTranslate API (需要自建或找公共实例)
  async function translateWithLibre(text, targetLang) {
    // 这里可以配置你自己的LibreTranslate实例
    const libreUrl = 'https://libretranslate.de/translate';
    
    const response = await fetch(libreUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        q: text,
        source: 'auto',
        target: targetLang.split('-')[0],
        format: 'text'
      })
    });
    
    const data = await response.json();
    return data.translatedText || text;
  }

  // 创建翻译元素
  function createTranslationElement(originalText, translatedText) {
    const container = document.createElement('div');
    container.className = 'nft-translated';
    
    if (config.displayMode === 'translation-only') {
      container.innerHTML = `<span class="nft-translation">${escapeHtml(translatedText)}</span>`;
    } else if (config.displayMode === 'bilingual') {
      container.innerHTML = `
        <span class="nft-translation">${escapeHtml(translatedText)}</span>
        <span class="nft-original">${escapeHtml(originalText)}</span>
      `;
    } else {
      container.innerHTML = `<span class="nft-original">${escapeHtml(originalText)}</span>`;
    }
    
    return container;
  }

  // HTML转义
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // 处理字幕元素
  async function processSubtitle(subtitleElement) {
    if (!config.enabled || isTranslating) return;
    
    const originalText = getTextContent(subtitleElement);
    if (!originalText) return;

    // 检查是否已经处理过
    if (subtitleElement.querySelector('.nft-translated')) {
      const existingTranslation = subtitleElement.querySelector('.nft-translated');
      const currentText = getTextContent(subtitleElement);
      if (existingTranslation.dataset.original === currentText) {
        return; // 文本没变，不需要重新翻译
      }
    }

    isTranslating = true;
    
    try {
      const translatedText = await translateText(originalText, config.targetLanguage);
      
      // 清理旧的翻译
      const oldTranslations = subtitleElement.querySelectorAll('.nft-translated');
      oldTranslations.forEach(el => el.remove());

      // 创建新翻译元素
      if (config.displayMode !== 'original-only') {
        const translationEl = createTranslationElement(originalText, translatedText);
        translationEl.dataset.original = originalText;
        
        // 根据Netflix的字幕结构插入
        subtitleElement.style.position = 'relative';
        subtitleElement.appendChild(translationEl);
      }
    } catch (error) {
      console.error('Error processing subtitle:', error);
    } finally {
      isTranslating = false;
    }
  }

  // 启动字幕监控
  function startWatching() {
    if (observer) {
      observer.disconnect();
    }

    const container = findSubtitleContainer();
    if (!container) {
      // 如果没找到，稍后重试
      setTimeout(startWatching, 1000);
      return;
    }

    console.log('[Netflix Translator] Subtitle container found');

    // 观察字幕变化
    observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      
      mutations.forEach(mutation => {
        if (mutation.type === 'childList' || mutation.type === 'characterData') {
          shouldProcess = true;
        }
      });

      if (shouldProcess) {
        clearTimeout(window.nftProcessTimeout);
        window.nftProcessTimeout = setTimeout(() => {
          const subtitleEl = findSubtitleContainer();
          if (subtitleEl) {
            processSubtitle(subtitleEl);
          }
        }, config.delay);
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true
    });

    // 立即处理一次
    processSubtitle(container);
  }

  // 检查是否在播放页面
  function isWatchPage() {
    return window.location.pathname.includes('/watch/');
  }

  // 初始化
  function init() {
    if (!isWatchPage()) return;
    
    console.log('[Netflix Translator] Initializing...');
    
    // 等待视频播放器加载
    const checkPlayer = setInterval(() => {
      const video = document.querySelector('video');
      const subtitleContainer = findSubtitleContainer();
      
      if (video && subtitleContainer) {
        clearInterval(checkPlayer);
        startWatching();
      }
    }, 500);

    // 10秒后停止检查
    setTimeout(() => clearInterval(checkPlayer), 10000);
  }

  // 监听页面变化（SPA导航）
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      if (isWatchPage()) {
        setTimeout(init, 2000); // 等待新页面加载
      }
    }
  }).observe(document, { subtree: true, childList: true });

  // 初始启动
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 定期检查字幕容器（Netflix会动态重建字幕元素）
  setInterval(() => {
    if (isWatchPage() && config.enabled) {
      const container = findSubtitleContainer();
      if (container && !observer) {
        startWatching();
      }
    }
  }, 2000);

})();
