// popup.js - 主要交互逻辑

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initBookmarkActions();
  initExtractActions();
  initAIActions();
});

// 标签页切换
function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  const contents = document.querySelectorAll('.tab-content');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
}

// 书签管理
function initBookmarkActions() {
  document.getElementById('addBookmark').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.bookmarks.create({
      title: tab.title,
      url: tab.url
    }, () => {
      showToast('书签添加成功！');
      loadBookmarks();
    });
  });
  
  document.getElementById('exportBookmarks').addEventListener('click', async () => {
    const bookmarks = await chrome.bookmarks.getTree();
    const data = JSON.stringify(bookmarks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bookmarks.json';
    a.click();
    
    showToast('书签导出成功！');
  });
  
  document.getElementById('importBookmarks').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  
  document.getElementById('importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const bookmarks = JSON.parse(event.target.result);
        await importBookmarks(bookmarks);
        showToast('书签导入成功！');
        loadBookmarks();
      } catch (err) {
        showToast('导入失败：' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  });
  
  loadBookmarks();
}

async function importBookmarks(nodes) {
  for (const node of nodes) {
    if (node.children) {
      await importBookmarks(node.children);
    } else if (node.url) {
      await chrome.bookmarks.create({
        title: node.title,
        url: node.url
      });
    }
  }
}

async function loadBookmarks() {
  const list = document.getElementById('bookmarkList');
  const bookmarks = await chrome.bookmarks.getTree();
  
  list.innerHTML = renderBookmarks(bookmarks);
  
  // 删除事件
  list.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      chrome.bookmarks.remove(id, () => {
        showToast('书签已删除');
        loadBookmarks();
      });
    });
  });
}

function renderBookmarks(nodes, depth = 0) {
  let html = '';
  for (const node of nodes) {
    if (node.children) {
      html += `<div class="folder" style="padding-left: ${depth * 16}px">📁 ${node.title}</div>`;
      html += renderBookmarks(node.children, depth + 1);
    } else if (node.url) {
      html += `
        <div class="bookmark" style="padding-left: ${depth * 16}px">
          <a href="${node.url}" target="_blank">${node.title}</a>
          <button class="delete btn-icon" data-id="${node.id}">🗑️</button>
        </div>
      `;
    }
  }
  return html;
}

// 页面提取
function initExtractActions() {
  document.getElementById('extractPage').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const result = document.getElementById('extractResult');
    
    result.innerHTML = '<div class="loading">提取中...</div>';
    
    try {
      const data = await chrome.tabs.sendMessage(tab.id, { action: 'extractPage' });
      
      result.innerHTML = `
        <div class="extract-item">
          <strong>标题：</strong>${data.title}
        </div>
        <div class="extract-item">
          <strong>URL：</strong><a href="${data.url}" target="_blank">${data.url}</a>
        </div>
        <div class="extract-item">
          <strong>描述：</strong>${data.description || '无'}
        </div>
        <div class="extract-item">
          <strong>图片数：</strong>${data.images.length} 张
        </div>
        <div class="extract-item">
          <strong>关键词：</strong>${data.keywords.join(', ') || '无'}
        </div>
      `;
    } catch (err) {
      result.innerHTML = '<div class="error">提取失败：请刷新页面后重试</div>';
    }
  });
}

// AI 总结
function initAIActions() {
  document.getElementById('aiSummarize').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const result = document.getElementById('aiResult');
    
    result.innerHTML = '<div class="loading"><div class="spinner"></div><p>AI 总结中...</p></div>';
    
    try {
      // 获取页面内容
      const data = await chrome.tabs.sendMessage(tab.id, { action: 'extractPage' });
      
      // 调用AI API（需要配置）
      const summary = await callAIAPI(data);
      
      result.innerHTML = `
        <div class="summary-content">
          <h3>📝 页面总结</h3>
          <p>${summary}</p>
        </div>
      `;
    } catch (err) {
      result.innerHTML = '<div class="error">AI 总结失败：' + err.message + '</div>';
    }
  });
}

async function callAIAPI(pageData) {
  // 获取API配置
  const { aiApiKey, aiEndpoint } = await chrome.storage.local.get(['aiApiKey', 'aiEndpoint']);
  
  if (!aiApiKey) {
    throw new Error('请先在设置中配置 AI API Key');
  }
  
  const prompt = `请用简洁的语言总结以下网页内容（50字以内）：\n\n标题：${pageData.title}\n描述：${pageData.description}`;
  
  const response = await fetch(aiEndpoint || 'https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${aiApiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 100
    })
  });
  
  const data = await response.json();
  return data.choices?.[0]?.message?.content || '总结失败';
}

// 提示消息
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}
