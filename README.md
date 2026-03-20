# xyz-extension

Chrome 插件 - 书签管理、页面能力提取与 AI 总结工具

## 功能

### 🔖 书签管理
- 添加当前页面到书签
- 删除书签
- 导出书签为 JSON
- 从 JSON 导入书签

### 🔍 页面提取
- 提取页面标题、URL
- 提取页面描述
- 提取页面关键词
- 提取页面图片列表

### 🤖 AI 总结
- 调用 AI API 总结页面内容
- 支持 OpenAI、Claude 等兼容 API

## 安装

1. 克隆项目到本地
2. 打开 Chrome，访问 `chrome://extensions/`
3. 开启「开发者模式」
4. 点击「加载已解压的扩展程序」
5. 选择项目文件夹

## 配置

1. 点击插件图标，选择「...」查看更多
2. 进入「设置」页面
3. 配置 AI API Key
4. 保存设置

## 项目结构

```
xyz-extension/
├── manifest.json      # 插件配置文件
├── popup.html         # 弹出窗口
├── popup.js          # 弹出窗口逻辑
├── options.html      # 设置页面
├── options.js        # 设置页面逻辑
├── content.js       # 页面注入脚本
├── background.js    # 后台服务脚本
├── styles/
│   ├── popup.css
│   └── options.css
└── icons/            # 插件图标
```

## License

MIT
