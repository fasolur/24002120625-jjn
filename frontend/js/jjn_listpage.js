/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 列表页（list.html）交互：
 *   1. 菜系 Tab 渲染 + 切换（全部美食=橙块+三角；其余菜系前端按 cuisine_tag 过滤）
 *   2. 榜单 Tab 切换（必吃榜=浅红胶囊）
 *   3. 全部美食：GET /api/shop/list?category_id=1&page=N&size=6 真实分页
 *      指定菜系：GET /api/shop/list?category_id=1&page=1&size=50 后前端过滤 + 本地分页
 *   4. TOP 卡片渲染：缎带编号 + 封面 + 星级/人均 + 区/菜系/距离chips + 热门指数 + 亮点
 *   5. 卡片点击跳 detail.html?id=xxx；分页按钮；返回顶部；header 滚动变色
 */

(function () {
  'use strict';

  var PAGE_SIZE = 6;

  /* ========== mock 兜底（与数据库 TOP 顺序一致） ========== */
  var MOCK_SHOPS = [
    { id: 1, name: '黄泥川·旅顺羊肉汤·大连地方菜（黄泥川店）', rating: 4.8, avg_price: 75,  distance: '489m',   review_count: 7674, cuisine_tag: '农家菜',   praise_rate: 9346, intro: '1357人说"羊汤味道纯正"', address: '大连市旅顺口区黄泥川村' },
    { id: 2, name: '大鑫烤肉城',                              rating: 4.4, avg_price: 65,  distance: '15.3km', review_count: 3521, cuisine_tag: '韩式烤肉', praise_rate: 8932, intro: '103人说"赠送小菜丰富"',   address: '大连市旅顺口区' },
    { id: 3, name: '时隐茶寮（私房菜 茶 咖啡）',              rating: 4.4, avg_price: 102, distance: '19.5km', review_count: 1310, cuisine_tag: '私房菜',   praise_rate: 8827, intro: '131人说"茶点正宗美味"',   address: '大连市旅顺口区' },
    { id: 4, name: '坊间老菜',                                rating: 4.3, avg_price: 68,  distance: '5.2km',  review_count: 2890, cuisine_tag: '东北菜',   praise_rate: 8615, intro: '203人说"三鲜焖子必点"',   address: '大连市中山区' },
    { id: 5, name: '大梁鸡架（总店）',                        rating: 4.2, avg_price: 32,  distance: '1.2km',  review_count: 5632, cuisine_tag: '小吃',     praise_rate: 8402, intro: '320人说"鸡架一绝"',       address: '大连市沙河口区' },
    { id: 6, name: '群英楼老菜',                              rating: 4.2, avg_price: 98,  distance: '2.5km',  review_count: 2103, cuisine_tag: '东北菜',   praise_rate: 8350, intro: '188人说"焖子地道"',       address: '大连市中山区' },
    { id: 7, name: '正黄旗海鲜烧烤大排档',                    rating: 4.1, avg_price: 156, distance: '2.1km',  review_count: 4521, cuisine_tag: '烧烤',     praise_rate: 8211, intro: '256人说"海鲜新鲜"',       address: '大连市中山区' },
    { id: 8, name: '一锅到底家常菜',                          rating: 4.0, avg_price: 58,  distance: '7.3km',  review_count: 987,  cuisine_tag: '家常菜',   praise_rate: 8064, intro: '96人说"量大实惠"',        address: '大连市高新区' }
  ];

  var CUISINES = ['全部美食', '东北菜', '农家菜', '小吃', '火锅', '烧烤', '海鲜', '韩式烤肉', '私房菜', '家常菜'];

  var EMOJI_MAP = [
    { kw: '羊肉汤', emoji: '🍲' }, { kw: '羊汤', emoji: '🍲' }, { kw: '羊', emoji: '🍲' },
    { kw: '烤肉', emoji: '🥩' }, { kw: '烧烤', emoji: '🍖' },
    { kw: '茶寮', emoji: '🍵' }, { kw: '茶', emoji: '🍵' },
    { kw: '老菜', emoji: '🥘' }, { kw: '海鲜', emoji: '🦐' },
    { kw: '鸡架', emoji: '🍗' }, { kw: '火锅', emoji: '🍲' },
    { kw: '家常菜', emoji: '🥘' }, { kw: '咖啡', emoji: '☕' }
  ];
  function emojiFor(name) {
    for (var i = 0; i < EMOJI_MAP.length; i++) {
      if (name.indexOf(EMOJI_MAP[i].kw) !== -1) return EMOJI_MAP[i].emoji;
    }
    return '🍽️';
  }
  function starsStr(rating) {
    var full = Math.round((rating || 0) * 2) / 2;
    var out = '';
    for (var i = 0; i < 5; i++) out += (i < Math.floor(full) ? '★' : '☆');
    return out;
  }
  function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function districtOf(addr) {
    var mt = String(addr || '').match(/([\u4e00-\u9fa5]{1,4}区)/);
    return mt ? mt[1] : '大连';
  }

  /* ========== 状态 ========== */
  var state = {
    cuisine: '全部美食',
    page: 1,
    totalPages: 1,
    cache: null,   // 菜系过滤用的全量缓存（size=50 拉一次）
    allTotal: 1    // 全部美食 total（服务端分页）
  };

  /* ========== DOM ========== */
  var grid     = document.getElementById('jjn_list_grid');
  var loading  = document.getElementById('jjn_list_loading');
  var catTabs  = document.getElementById('jjn_list_cattabs');
  var subTabs  = document.getElementById('jjn_list_subtabs');
  var pager    = document.getElementById('jjn_list_pager');
  var pagerPrev= document.getElementById('jjn_list_pager_prev');
  var pagerNext= document.getElementById('jjn_list_pager_next');
  var pagerInfo= document.getElementById('jjn_list_pager_info');
  var endMark  = document.getElementById('jjn_list_end');
  var backTop  = document.getElementById('jjn_back_top');

  /* ========== 菜系 Tab（橙块 + 三角） ========== */
  function renderCuisines() {
    catTabs.innerHTML = '';
    CUISINES.forEach(function (name) {
      var span = document.createElement('span');
      span.className = 'jjn_list_cat' + (name === state.cuisine ? ' jjn_list_cat_active' : '');
      span.textContent = name;
      span.addEventListener('click', function () {
        if (state.cuisine === name) return;
        state.cuisine = name;
        state.page = 1;
        renderCuisines();
        loadList();
        console.log('[list] 菜系筛选:', name);
      });
      catTabs.appendChild(span);
    });
  }

  /* ========== 榜单 Tab（浅红胶囊） ========== */
  function bindSubTabs() {
    var tabs = subTabs.querySelectorAll('.jjn_list_subtab[data-tab]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('jjn_list_subtab_active'); });
        t.classList.add('jjn_list_subtab_active');
        console.log('[list] 榜单:', t.getAttribute('data-tab'));
      });
    });
  }

  /* ========== 加载列表 ========== */
  function fetchList(size, page) {
    return fetch('/api/shop/list?category_id=1&page=' + page + '&size=' + size)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data) return json.data;
        console.warn('[list] API 返回失败', json && json.message);
        return null;
      })
      .catch(function (err) {
        console.warn('[list] fetch 失败（后端未启动？），mock 兜底', err);
        return null;
      });
  }

  function loadList() {
    loading.style.display = 'block';
    grid.innerHTML = '';
    pager.style.display = 'none';
    endMark.hidden = true;

    if (state.cuisine === '全部美食') {
      /* 服务端分页：size=6 + page 参数 */
      fetchList(PAGE_SIZE, state.page).then(function (data) {
        var list = data ? data.list : MOCK_SHOPS.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
        state.totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 2;
        renderCards(list, (state.page - 1) * PAGE_SIZE);
        updatePager();
      }).finally(function () {
        loading.style.display = 'none';
        endMark.hidden = false;
      });
    } else {
      /* 菜系过滤：拉全量（size=50）后前端按 cuisine_tag 过滤 + 本地分页 */
      var ensure = state.cache ? Promise.resolve(state.cache) : fetchList(50, 1).then(function (data) {
        state.cache = data ? data.list : MOCK_SHOPS;
        return state.cache;
      });
      ensure.then(function (all) {
        var filtered = all.filter(function (s) {
          return (s.cuisine_tag || '') === state.cuisine;
        });
        console.log('[list] 菜系「' + state.cuisine + '」过滤结果:', filtered.length, '家');
        state.totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (state.page > state.totalPages) state.page = 1;
        var slice = filtered.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
        renderCards(slice, (state.page - 1) * PAGE_SIZE);
        updatePager();
      }).finally(function () {
        loading.style.display = 'none';
        endMark.hidden = false;
      });
    }
  }

  /* ========== 分页控件 ========== */
  function updatePager() {
    pager.style.display = 'flex';
    pagerInfo.textContent = '第 ' + state.page + ' / ' + state.totalPages + ' 页';
    pagerPrev.disabled = state.page <= 1;
    pagerNext.disabled = state.page >= state.totalPages;
  }
  function bindPager() {
    pagerPrev.addEventListener('click', function () {
      if (state.page <= 1) return;
      state.page--;
      loadList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagerNext.addEventListener('click', function () {
      if (state.page >= state.totalPages) return;
      state.page++;
      loadList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========== TOP 卡片渲染（缎带 + chips + 热门指数） ========== */
  function renderCards(shops, rankOffset) {
    grid.innerHTML = '';
    shops.forEach(function (shop, idx) {
      var rank = rankOffset + idx + 1;
      var rankCls = rank === 1 ? '' : (rank === 2 ? ' jjn_rank_2' : (rank === 3 ? ' jjn_rank_3' : ' jjn_rank_other'));
      var rankText = rank < 10 ? ('TOP 0' + rank) : ('TOP ' + rank);
      var emoji = emojiFor(shop.name);
      var imgSrc = 'images/jjn_shop' + (shop.id < 10 ? '0' + shop.id : shop.id) + '.jpg';
      var coverBg = 'jjn_list_card_cover_bg' + ((rank - 1) % 5 + 1);
      var rating = Number(shop.rating || 0).toFixed(1);
      var price = Number(shop.avg_price || 0);
      var hotVal = (Number(shop.praise_rate || 8800) / 100).toFixed(2);

      var card = document.createElement('div');
      card.className = 'jjn_list_card';
      card.innerHTML =
        '<div class="jjn_list_card_rank' + rankCls + '">' + rankText + '</div>' +
        '<div class="jjn_list_card_left">' +
          '<div class="jjn_list_card_cover ' + coverBg + '">' +
            '<img class="jjn_cover_img" src="' + imgSrc + '" onerror="this.remove()" alt="">' + emoji +
          '</div>' +
        '</div>' +
        '<div class="jjn_list_card_body">' +
          '<div class="jjn_list_card_title">' + escapeHtml(shop.name) + '</div>' +
          '<div class="jjn_list_card_row">' +
            '<span class="jjn_list_card_stars">' + starsStr(shop.rating || 0) + '</span>' +
            '<span class="jjn_list_card_rating">' + rating + '</span>' +
            '<span class="jjn_list_card_price"><b>¥' + price + '</b>/人</span>' +
          '</div>' +
          '<div class="jjn_list_card_row jjn_list_card_chips">' +
            '<span class="jjn_list_card_chip">' + escapeHtml(districtOf(shop.address)) + '</span>' +
            '<span class="jjn_list_card_chip">' + escapeHtml(shop.cuisine_tag || '美食') + '</span>' +
            '<span class="jjn_list_card_chip">' + escapeHtml(shop.distance || '') + '</span>' +
          '</div>' +
          '<div class="jjn_list_card_row jjn_list_card_hotrow">' +
            '<span class="jjn_list_card_hot"><span class="jjn_list_card_hot_flame">🔥</span>热门指数' + hotVal + '</span>' +
            '<span class="jjn_list_card_year">2026年必吃榜</span>' +
          '</div>' +
          '<div class="jjn_list_card_hint"><span class="jjn_list_card_hint_icon">✦</span>亮点 · ' + escapeHtml(shop.intro || '本地人气店') + '</div>' +
        '</div>';

      card.addEventListener('click', function () {
        location.href = 'detail.html?id=' + shop.id;
      });
      grid.appendChild(card);
    });
  }

  /* ========== 返回顶部 ========== */
  function bindBackTop() {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          backTop.classList.toggle('jjn_back_top_show', window.pageYOffset > 220);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========== 启动 ========== */
  function init() {
    renderCuisines();
    bindSubTabs();
    bindPager();
    bindBackTop();
    loadList();
    console.log('[list] init ok');
  }
  document.addEventListener('DOMContentLoaded', init);
})();
