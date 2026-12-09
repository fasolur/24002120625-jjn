/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 搜索结果页（search.html）交互：
 *   1. 表单提交（空值校验）→ GET /api/shop/search?kw=xxx&page=N
 *   2. 搜索历史：localStorage（最多10条，去重，可清空）
 *   3. 搜索发现：热门词点击即搜
 *   4. 结果渲染：复用榜单卡片样式；空结果显示空状态
 *   5. 结果分页（上一页/下一页）；返回顶部
 */

(function () {
  'use strict';

  var PAGE_SIZE = 6;
  var STORAGE_KEY = 'jjn_search_history_v1';
  var HISTORY_MAX = 10;

  var DISCOVER = ['羊汤', '烤肉', '茶', '海鲜', '鸡架', '焖子', '烧烤', '农家菜'];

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
  var state = { kw: '', page: 1, totalPages: 1 };

  /* ========== DOM ========== */
  var form        = document.getElementById('jjn_sp_form');
  var input       = document.getElementById('jjn_sp_input');
  var historySec  = document.getElementById('jjn_sp_history');
  var historyTags = document.getElementById('jjn_sp_history_tags');
  var historyClr  = document.getElementById('jjn_sp_history_clear');
  var discoverBox = document.getElementById('jjn_sp_discover');
  var resultSec   = document.getElementById('jjn_sp_result');
  var kwEcho      = document.getElementById('jjn_sp_kw_echo');
  var resultCount = document.getElementById('jjn_sp_result_count');
  var resultGrid  = document.getElementById('jjn_sp_result_grid');
  var pager       = document.getElementById('jjn_sp_pager');
  var pagerPrev   = document.getElementById('jjn_sp_pager_prev');
  var pagerNext   = document.getElementById('jjn_sp_pager_next');
  var pagerInfo   = document.getElementById('jjn_sp_pager_info');
  var emptyBox    = document.getElementById('jjn_sp_empty');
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
  function renderHistory() {
    var list = loadHistory();
    historySec.hidden = !list.length;
    historyTags.innerHTML = '';
    list.forEach(function (kw) {
      var span = document.createElement('span');
      span.className = 'jjn_sp_tag';
      span.textContent = kw;
      span.addEventListener('click', function () { doSearch(kw); });
      historyTags.appendChild(span);
    });
  }

  /* ========== 搜索发现 ========== */
  function renderDiscover() {
    discoverBox.innerHTML = '';
    DISCOVER.forEach(function (kw) {
      var span = document.createElement('span');
      span.className = 'jjn_sp_tag';
      span.textContent = kw;
      span.addEventListener('click', function () { doSearch(kw); });
      discoverBox.appendChild(span);
    });
  }

  /* ========== 搜索动作 ========== */
  function doSearch(kw, page) {
    kw = (kw || '').trim();
    if (!kw) {
      showToast('请输入搜索内容');
      input.focus();
      return;
    }
    state.kw = kw;
    state.page = page || 1;
    input.value = kw;
    pushHistory(kw);
    renderHistory();

    // 隐藏历史/发现，展示结果区
    resultSec.hidden = false;
    emptyBox.hidden = true;
    pager.style.display = 'none';
    resultGrid.innerHTML = '';
    kwEcho.textContent = kw;
    console.log('[search] 关键词:', kw, '页码:', state.page);

    fetch('/api/shop/search?kw=' + encodeURIComponent(kw) + '&page=' + state.page + '&size=' + PAGE_SIZE)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data) {
          console.log('[search] 结果 total:', json.data.total);
          renderResult(json.data.list, json.data.total);
        } else {
          console.warn('[search] API 失败:', json && json.message);
          showEmpty();
        }
      })
      .catch(function (err) {
        console.warn('[search] fetch 失败（后端未启动？）', err);
        showEmpty();
      });
  }

  function showEmpty() {
    resultSec.hidden = true;
    emptyBox.hidden = false;
  }

  /* ========== 结果渲染（复用榜单卡片样式） ========== */
  function renderResult(list, total) {
    if (!list || !list.length) {
      showEmpty();
      return;
    }
    resultGrid.innerHTML = '';
    list.forEach(function (shop, idx) {
      var rank = (state.page - 1) * PAGE_SIZE + idx + 1;
      var emoji = emojiFor(shop.name);
      var imgSrc = 'images/jjn_shop' + (shop.id < 10 ? '0' + shop.id : shop.id) + '.jpg';
      var coverBg = 'jjn_list_card_cover_bg' + ((rank - 1) % 5 + 1);
      var rating = Number(shop.rating || 0).toFixed(1);
      var price = Number(shop.avg_price || 0);
      var hotVal = (Number(shop.praise_rate || 8800) / 100).toFixed(2);

      var card = document.createElement('div');
      card.className = 'jjn_list_card';
      card.innerHTML =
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
          '</div>' +
          '<div class="jjn_list_card_hint"><span class="jjn_list_card_hint_icon">✦</span>' + escapeHtml(shop.intro || '本地人气店') + '</div>' +
        '</div>';
      card.addEventListener('click', function () {
        location.href = 'detail.html?id=' + shop.id;
      });
      resultGrid.appendChild(card);
    });

    resultCount.textContent = '共 ' + total + ' 家';
    state.totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    pager.style.display = 'flex';
    pagerInfo.textContent = '第 ' + state.page + ' / ' + state.totalPages + ' 页';
    pagerPrev.disabled = state.page <= 1;
    pagerNext.disabled = state.page >= state.totalPages;
  }

  /* ========== 事件绑定 ========== */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    doSearch(input.value);
  });
  historyClr.addEventListener('click', function () {
    saveHistory([]);
    renderHistory();
    console.log('[search] 历史已清空');
  });
  pagerPrev.addEventListener('click', function () {
    if (state.page > 1) doSearch(state.kw, state.page - 1);
  });
  pagerNext.addEventListener('click', function () {
    if (state.page < state.totalPages) doSearch(state.kw, state.page + 1);
  });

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

  /* ========== Toast ========== */
  var _toastTimer = null;
  function showToast(msg) {
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.75);color:#fff;font-size:13px;padding:8px 14px;border-radius:6px;z-index:9999';
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { t.remove(); }, 1200);
  }

  /* ========== 启动：URL 带 kw 自动搜索 ========== */
  function init() {
    renderHistory();
    renderDiscover();
    bindBackTop();
    try {
      var usp = new URLSearchParams(location.search);
      var kw = usp.get('kw');
      if (kw) doSearch(kw);
    } catch (e) {}
    console.log('[search] init ok');
  }
  document.addEventListener('DOMContentLoaded', init);
})();
