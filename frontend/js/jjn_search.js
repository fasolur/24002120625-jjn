/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 搜索页交互：
 *   1. 表单提交 → 写入 localStorage 搜索历史（最多 10 条，去重）
 *   2. 搜索历史渲染 / 清空
 *   3. 搜索发现渲染 + 换一换（动画）
 *   4. 点评热点 12 条榜单渲染（参考图精确文案）
 *   5. 返回顶部（滚动监听）
 *   6. 表单校验（空值提示）
 */

(function () {
  'use strict';

  /* ========== 参考图数据（前端 mock，真实环境可 /api/shop/search 替换） ========== */
  var DISCOVER_POOL = [
    '黄泥川羊汤', '大连恒隆广场', '杉木すぎき sugiki', '拼豆',
    '火锅', '百分百万象季抽千元', '不咸糖水', '羊汤',
    '旅顺美食', '高新万达', '奥林匹克', '东港海边',
    '日式拉面', '自助烤肉', '下午茶', '露营基地'
  ];

  // 参考图前 4 行（8 个，2 列）作为初始发现
  var INITIAL_DISCOVER = DISCOVER_POOL.slice(0, 8);

  // 参考图里的「点评热点」12 条（文字 + 热度）
  var HOT_LIST = [
    { title: '谁不想在惬意的冬夜来口热红酒', hot: '100.8万' },
    { title: '北京迎来今冬首场大雪',           hot: '97.8万'  },
    { title: '来2026评友节解锁闪光回忆',       hot: '96.3万'  },
    { title: '吃一顿药膳汤底走地鸡暖胃滋补',   hot: '94.8万'  },
    { title: '来一顿暖乎乎的鱼籽鱼泡火锅',     hot: '93.2万'  },
    { title: '谁不想初冬来个草莓桶下午茶',     hot: '88.5万'  },
    { title: '来顿羊蝎子火锅温补又暖身体',     hot: '77.1万'  },
    { title: '2027年夜饭可以开始订了',          hot: '60.4万'  },
    { title: '秋冬交替采摘柑橘草莓正当时',      hot: '56.4万'  },
    { title: '芋泥烤蛋奶也太适合秋冬了吧',      hot: '46.1万'  },
    { title: '咒语糖葫芦都出蛋糕了',            hot: '36.9万'  },
    { title: '让每一场心动都有真实坐标',        hot: '33.5万'  }
  ];

  var STORAGE_KEY = 'jjn_search_history_v1';
  var HISTORY_MAX = 10;

  /* ========== DOM ========== */
  var form        = document.getElementById('jjn_search_form');
  var input       = document.getElementById('jjn_search_input');
  var historyBox  = document.getElementById('jjn_history_section');
  var historyTags = document.getElementById('jjn_history_tags');
  var historyClear= document.getElementById('jjn_history_clear');
  var discoverUl  = document.getElementById('jjn_search_discover');
  var refreshBtn  = document.querySelector('.jjn_search_section_more');
  var hotList     = document.getElementById('jjn_search_hot_list');
  var backTop     = document.getElementById('jjn_back_top');

  /* ========== 历史存取 ========== */
  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('[search] loadHistory 解析失败', e);
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, HISTORY_MAX)));
    } catch (e) {
      console.warn('[search] saveHistory 失败', e);
    }
  }

  function pushHistory(kw) {
    if (!kw) return;
    var list = loadHistory().filter(function (x) { return x !== kw; });
    list.unshift(kw);
    saveHistory(list);
  }

  /* ========== 渲染 ========== */
  function renderHistory() {
    var list = loadHistory();
    if (!list.length) {
      historyBox.hidden = true;
      return;
    }
    historyBox.hidden = false;
    historyTags.innerHTML = '';
    list.forEach(function (kw) {
      var span = document.createElement('span');
      span.className = 'jjn_search_tag';
      span.textContent = kw;
      span.addEventListener('click', function () { doSearch(kw); });
      historyTags.appendChild(span);
    });
  }

  function renderDiscover(arr) {
    discoverUl.innerHTML = '';
    arr.forEach(function (kw) {
      var li = document.createElement('li');
      li.textContent = kw;
      li.addEventListener('click', function () { doSearch(kw); });
      discoverUl.appendChild(li);
    });
  }

  function renderHot() {
    hotList.innerHTML = '';
    HOT_LIST.forEach(function (item, idx) {
      var li = document.createElement('li');

      var rank = document.createElement('span');
      rank.className = 'jjn_search_hot_rank';
      rank.textContent = (idx + 1);

      var body = document.createElement('div');
      body.className = 'jjn_search_hot_body';

      var text = document.createElement('span');
      text.className = 'jjn_search_hot_text';
      text.textContent = item.title;

      var meta = document.createElement('span');
      meta.className = 'jjn_search_hot_meta';
      meta.textContent = item.hot;

      body.appendChild(text);
      body.appendChild(meta);

      li.appendChild(rank);
      li.appendChild(body);

      li.addEventListener('click', function () { doSearch(item.title); });
      hotList.appendChild(li);
    });
  }

  /* ========== 搜索动作（mock，真实项目走 /api/shop/search） ========== */
  function doSearch(kw) {
    kw = (kw || '').trim();
    if (!kw) {
      input.focus();
      return;
    }
    pushHistory(kw);
    input.value = kw;
    renderHistory();
    console.log('[search] 关键词:', kw);

    // 演示：若存在 home.html，则在 query 上带 kw 跳回首页；无 home 时跳 list
    if (location.hostname) {
      try {
        // 仅本地演示，无真实结果页，暂保留在当前页并给个轻提示
        showToast('搜索：' + kw);
      } catch (e) {}
    }
  }

  /* ========== 轻量 Toast ========== */
  var _toastTimer = null;
  function showToast(msg) {
    var t = document.createElement('div');
    t.style.cssText = [
      'position:fixed', 'top:50%', 'left:50%',
      'transform:translate(-50%,-50%)',
      'background:rgba(0,0,0,.75)', 'color:#fff',
      'font-size:13px', 'padding:8px 14px', 'border-radius:6px',
      'z-index:9999'
    ].join(';');
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { t.remove(); }, 1200);
  }

  /* ========== 换一换（搜索发现） ========== */
  function refreshDiscover() {
    var pool = DISCOVER_POOL.slice();
    // Fisher-Yates 取前 8 条
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    renderDiscover(pool.slice(0, 8));

    // 让 ⟳ 有个小旋转动画（重触发 animation）
    var icon = refreshBtn.querySelector('.jjn_search_section_refresh');
    if (icon) {
      icon.style.animation = 'none';
      // 强制 reflow
      void icon.offsetWidth;
      icon.style.animation = '';
    }
  }

  /* ========== 滚动监听：返回顶部 ========== */
  function bindBackTop() {
    var ticking = false;
    function update() {
      if (!ticking) {
        requestAnimationFrame(function () {
          if (window.pageYOffset > 220) {
            backTop.classList.add('jjn_back_top_show');
          } else {
            backTop.classList.remove('jjn_back_top_show');
          }
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', update, { passive: true });
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========== 事件绑定 ========== */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var kw = input.value.trim();
    if (!kw) {
      showToast('请输入搜索内容');
      input.focus();
      return;
    }
    doSearch(kw);
  });

  historyClear.addEventListener('click', function () {
    saveHistory([]);
    renderHistory();
  });

  if (refreshBtn) {
    refreshBtn.addEventListener('click', refreshDiscover);
  }

  /* ========== 启动 ========== */
  function init() {
    renderHistory();
    renderDiscover(INITIAL_DISCOVER);
    renderHot();
    bindBackTop();
    // URL 带 kw 参数时自动填入并立即搜索（演示）
    try {
      var usp = new URLSearchParams(location.search);
      var kw = usp.get('kw');
      if (kw) { input.value = kw; doSearch(kw); }
    } catch (e) {}
    console.log('[search] init ok');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
