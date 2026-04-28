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

// 固定分类输出顺序
const CATEGORY_ORDER = ['Job Search', 'Study / Work', 'Video / Media', 'Shopping', 'Social', 'Other'];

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

function createEmptyGroupedTabs() {
  return {
    'Job Search': [],
    'Study / Work': [],
    'Video / Media': [],
    Shopping: [],
    Social: [],
    Other: [],
  };
}

// 关闭某个分类下所有“非 pinned”标签页
function closeCategoryTabs(categoryName, tabs) {
  const tabIdsToClose = tabs.filter((tab) => !tab.pinned).map((tab) => tab.id);

  if (tabIdsToClose.length === 0) {
    // 不关闭 pinned tabs，避免误操作
    console.info(`[Tab Organizer] Skip closing group "${categoryName}" because all tabs are pinned.`);
    return;
  }

  chrome.tabs.remove(tabIdsToClose, () => {
    if (chrome.runtime.lastError) {
      console.error('[Tab Organizer] Failed to close tabs:', chrome.runtime.lastError.message);
      return;
    }

    // 关闭成功后重新查询并渲染
    loadAndRenderTabs();
  });
}

// 点击 tab 卡片后跳转到对应标签页；若在别的窗口，尝试聚焦窗口
function jumpToTab(tab) {
  chrome.tabs.update(tab.id, { active: true }, () => {
    if (chrome.runtime.lastError) {
      console.error('[Tab Organizer] Failed to activate tab:', chrome.runtime.lastError.message);
      return;
    }

    chrome.windows.update(tab.windowId, { focused: true }, () => {
      if (chrome.runtime.lastError) {
        // 某些场景可能无法聚焦窗口，不影响基本切换能力
        console.info('[Tab Organizer] Window focus skipped:', chrome.runtime.lastError.message);
      }

      // 跳转后关闭 popup，符合浏览器交互习惯
      window.close();
    });
  });
}

// 渲染单个分类区块
function renderCategoryGroup(categoryName, tabs) {
  const group = document.createElement('section');
  group.className = 'category-group';

  const header = document.createElement('div');
  header.className = 'category-header';

  const title = document.createElement('h2');
  title.className = 'category-title';
  title.textContent = `${categoryName} (${tabs.length})`;

  const closeGroupButton = document.createElement('button');
  closeGroupButton.className = 'close-group-btn';
  closeGroupButton.type = 'button';
  closeGroupButton.textContent = 'Close Group';
  closeGroupButton.addEventListener('click', () => {
    const confirmed = window.confirm('Are you sure you want to close all tabs in this group?');
    if (!confirmed) return;

    closeCategoryTabs(categoryName, tabs);
  });

  header.appendChild(title);
  header.appendChild(closeGroupButton);

  const list = document.createElement('ul');
  list.className = 'tab-list';

  tabs.forEach((tab) => {
    const item = document.createElement('li');
    item.className = 'tab-item';
    item.title = '点击跳转到该标签页';
    item.addEventListener('click', () => jumpToTab(tab));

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

  group.appendChild(header);
  group.appendChild(list);
  tabGroupsElement.appendChild(group);
}

function renderTabs(tabs) {
  tabCountElement.textContent = `标签页总数：${tabs.length}`;
  tabGroupsElement.innerHTML = '';

  const groupedTabs = createEmptyGroupedTabs();

  tabs.forEach((tab) => {
    const category = classifyTab(tab);
    groupedTabs[category].push(tab);
  });

  CATEGORY_ORDER.forEach((categoryName) => {
    const categoryTabs = groupedTabs[categoryName];
    // 空分类不渲染
    if (categoryTabs.length > 0) {
      renderCategoryGroup(categoryName, categoryTabs);
    }
  });
}

function loadAndRenderTabs() {
  // 查询所有窗口标签页：支持点击后切换到其它窗口内的 tab
  chrome.tabs.query({}, (tabs) => {
    if (chrome.runtime.lastError) {
      tabCountElement.textContent = '读取标签页失败';
      console.error('[Tab Organizer] Failed to load tabs:', chrome.runtime.lastError.message);
      return;
    }

    renderTabs(tabs);
  });
}

loadAndRenderTabs();
