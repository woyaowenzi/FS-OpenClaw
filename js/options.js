// options.js - 设置页面逻辑

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  initActions();
});

async function loadSettings() {
  const settings = await chrome.storage.local.get([
    'aiApiKey',
    'aiEndpoint',
    'theme'
  ]);
  
  document.getElementById('aiApiKey').value = settings.aiApiKey || '';
  document.getElementById('aiEndpoint').value = settings.aiEndpoint || '';
  document.getElementById('theme').value = settings.theme || 'light';
}

function initActions() {
  document.getElementById('saveSettings').addEventListener('click', async () => {
    const settings = {
      aiApiKey: document.getElementById('aiApiKey').value,
      aiEndpoint: document.getElementById('aiEndpoint').value,
      theme: document.getElementById('theme').value
    };
    
    await chrome.storage.local.set(settings);
    showToast('设置已保存！');
  });
  
  document.getElementById('clearData').addEventListener('click', async () => {
    if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
      await chrome.storage.local.clear();
      await chrome.bookmarks.getTree(async (bookmarks) => {
        for (const node of bookmarks) {
          await deleteAllBookmarks(node);
        }
        showToast('数据已清除');
        loadSettings();
      });
    }
  });
}

async function deleteAllBookmarks(node) {
  if (node.children) {
    for (const child of node.children) {
      await deleteAllBookmarks(child);
    }
  }
  if (node.id && node.url) {
    await chrome.bookmarks.remove(node.id);
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}
