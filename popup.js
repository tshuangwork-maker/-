// 获取页面中的 DOM 元素
const tabCountElement = document.getElementById('tab-count');
const tabListElement = document.getElementById('tab-list');

// 查询“当前窗口”的所有标签页
chrome.tabs.query({ currentWindow: true }, (tabs) => {
  // 显示标签页总数
  tabCountElement.textContent = `标签总数：${tabs.length}`;

  // 先清空列表（避免重复渲染）
  tabListElement.innerHTML = '';

  // 遍历每个标签页，创建对应的列表项
  tabs.forEach((tab) => {
    const item = document.createElement('li');
    item.className = 'tab-item';

    const title = document.createElement('p');
    title.className = 'tab-title';
    title.textContent = tab.title || '无标题';

    const url = document.createElement('p');
    url.className = 'tab-url';
    url.textContent = tab.url || '无 URL';

    item.appendChild(title);
    item.appendChild(url);
    tabListElement.appendChild(item);
  });
});
