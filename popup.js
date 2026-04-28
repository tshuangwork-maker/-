// 获取页面中的 DOM 元素
const tabCountElement = document.getElementById('tab-count');
const tabGroupsElement = document.getElementById('tab-groups');

// 分类关键词配置：标题或 URL 里包含任一关键词即归入对应分类
const CATEGORY_RULES = [
  {
    name: 'Job Search',
    keywords: ['linkedin', 'jobs', 'career', 'recruit', 'boss', 'zhipin', 'liepin'],
  },
  {
    name: 'Study / Work',
    keywords: ['chatgpt', 'openai', 'google', 'notion', 'github', 'docs', 'drive', 'developer', 'mdn'],
  },
  {
    name: 'Video / Media',
    keywords: ['youtube', 'bilibili', 'netflix', 'spotify'],
  },
  {
    name: 'Shopping',
    keywords: ['taobao', 'amazon', 'shopee', 'lazada', 'jd', 'tmall'],
  },
  {
    name: 'Social',
    keywords: ['instagram', 'tiktok', 'x.com', 'twitter', 'facebook', 'xiaohongshu', 'reddit'],
  },
];

// 按规则分类：命中第一个分类即停止，否则放入 Other
function classifyTab(tab) {
  const text = `${tab.title || ''} ${tab.url || ''}`.toLowerCase();

  for (const category of CATEGORY_RULES) {
    if (category.keywords.some((keyword) => text.includes(keyword))) {
      return category.name;
    }
  }

  return 'Other';
}

// 渲染单个分类区块
function renderCategoryGroup(categoryName, tabs) {
  const group = document.createElement('section');
  group.className = 'category-group';

  const title = document.createElement('h2');
  title.className = 'category-title';
  title.textContent = `${categoryName} (${tabs.length})`;

  const list = document.createElement('ul');
  list.className = 'tab-list';

  tabs.forEach((tab) => {
    const item = document.createElement('li');
    item.className = 'tab-item';

    const tabTitle = document.createElement('p');
    tabTitle.className = 'tab-title';
    tabTitle.textContent = tab.title || '无标题';

    const tabUrl = document.createElement('p');
    tabUrl.className = 'tab-url';
    tabUrl.textContent = tab.url || '无 URL';

    item.appendChild(tabTitle);
    item.appendChild(tabUrl);
    list.appendChild(item);
  });

  group.appendChild(title);
  group.appendChild(list);
  tabGroupsElement.appendChild(group);
}

// 查询“当前窗口”的所有标签页
chrome.tabs.query({ currentWindow: true }, (tabs) => {
  // 显示标签页总数
  tabCountElement.textContent = `标签页总数：${tabs.length}`;

  // 先清空旧内容（避免重复渲染）
  tabGroupsElement.innerHTML = '';

  // 初始化分类容器，保持固定输出顺序
  const groupedTabs = {
    'Job Search': [],
    'Study / Work': [],
    'Video / Media': [],
    Shopping: [],
    Social: [],
    Other: [],
  };

  // 将每个 tab 放入对应分类
  tabs.forEach((tab) => {
    const category = classifyTab(tab);
    groupedTabs[category].push(tab);
  });

  // 仅渲染“有内容”的分类
  Object.entries(groupedTabs).forEach(([categoryName, categoryTabs]) => {
    if (categoryTabs.length > 0) {
      renderCategoryGroup(categoryName, categoryTabs);
    }
  });
});
