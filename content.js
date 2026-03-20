// content.js - 页面注入脚本

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractPage') {
    const data = extractPageInfo();
    sendResponse(data);
  }
  return true;
});

// 提取页面信息
function extractPageInfo() {
  // 获取标题
  const title = document.title;
  
  // 获取URL
  const url = window.location.href;
  
  // 获取描述
  const description = 
    document.querySelector('meta[name="description"]')?.content ||
    document.querySelector('meta[property="og:description"]')?.content ||
    '';
  
  // 获取关键词
  const keywords = 
    document.querySelector('meta[name="keywords"]')?.content?.split(',').map(k => k.trim()).filter(k => k) || [];
  
  // 获取图片
  const images = Array.from(document.querySelectorAll('img'))
    .filter(img => img.src && img.naturalWidth > 50)
    .map(img => ({
      src: img.src,
      alt: img.alt,
      width: img.naturalWidth,
      height: img.naturalHeight
    }));
  
  // 获取主要文本内容（用于AI总结）
  const mainContent = document.body.innerText.slice(0, 2000);
  
  return {
    title,
    url,
    description,
    keywords,
    images,
    content: mainContent
  };
}

// 页面能力提取增强
function enablePageExtraction() {
  // 可以扩展更多提取能力
  console.log('xyz-extension: 页面提取已启用');
}

// 初始化
document.addEventListener('DOMContentLoaded', enablePageExtraction);
