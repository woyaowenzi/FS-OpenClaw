// background.js - 后台服务脚本

// 监听插件安装
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('xyz-extension 已安装');
    
    // 创建默认配置
    chrome.storage.local.set({
      aiApiKey: '',
      aiEndpoint: 'https://api.openai.com/v1/chat/completions',
      theme: 'light'
    });
  }
});

// 监听标签页更新，处理书签自动保存等
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // 可以在这里添加自动处理逻辑
  }
});

// 处理来自内容脚本的长期消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSettings') {
    chrome.storage.local.get(['aiApiKey', 'aiEndpoint'], sendResponse);
    return true;
  }
  
  if (request.action === 'saveSettings') {
    chrome.storage.local.set(request.settings, sendResponse);
    return true;
  }
});
