/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 地图页逻辑：
 *   1. 底部抽屉商户卡：GET /api/shop/list?category_id=1&size=2 真实数据（黄泥川/顺城家香鲜羊）
 *      渲染必吃榜标 + 星级 + 点评数 + 人均 + 菜系/区域 + 距离 + 资质chips
 *   2. 分类 chips / 筛选 chips 切换（演示交互 + console）
 *   3. 卡片点击跳 detail.html?id=xxx
 *   4. 定位按钮：回到地图中心动画
 */
(function () {
  'use strict';

  var box = document.getElementById('jjn_map_cards');

  function starsStr(r) {
    var full = Math.round((r || 0) * 2) / 2;
    var out = '';
    for (var i = 0; i < 5; i++) out += (i < Math.floor(full) ? '★' : '☆');
    return out;
  }
  function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* mock 兜底（与参考图一致） */
  var MOCK = [
    { id: 1, name: '黄泥川·旅顺羊肉汤·大连地方菜', rating: 4.8, review_count: 7674, avg_price: 75, cuisine_tag: '农家菜', distance: '492m' },
    { id: 9, name: '顺城家香鲜羊', rating: 4.2, review_count: 107, avg_price: 63, cuisine_tag: '农家菜', distance: '1.2km' }
  ];

  function render(list) {
    box.innerHTML = '';
    list.slice(0, 3).forEach(function (s) {
      var card = document.createElement('div');
      card.className = 'jjn_map_card';
      card.innerHTML =
        '<div class="jjn_map_card_cover">' +
          '<img class="jjn_cover_img" src="images/jjn_shop' + (s.id < 10 ? '0' + s.id : s.id) + '.jpg" onerror="this.remove()" alt="">🍲' +
          '<i class="jjn_map_card_must">必吃榜</i>' +
        '</div>' +
        '<div class="jjn_map_card_body">' +
          '<div class="jjn_map_card_title">' + escapeHtml(s.name) + '</div>' +
          '<div class="jjn_map_card_row">' +
            '<span class="jjn_map_card_stars">' + starsStr(s.rating) + '</span>' +
            '<b class="jjn_map_card_rating">' + Number(s.rating).toFixed(1) + '</b>' +
            '<span class="jjn_map_card_cnt">' + (s.review_count || 0) + '条</span>' +
            '<span class="jjn_map_card_price">¥' + s.avg_price + '/人</span>' +
          '</div>' +
          '<div class="jjn_map_card_row2">' +
            '<span>' + escapeHtml(s.cuisine_tag || '美食') + '</span>' +
            '<span>高新园区</span>' +
            '<b class="jjn_map_card_dist">' + escapeHtml(s.distance || '') + '</b>' +
          '</div>' +
          '<div class="jjn_map_card_tags">' +
            '<span class="jjn_map_card_tag_heritage">非物质文化遗&gt;产</span>' +
            '<span class="jjn_map_card_tag_must">必吃榜 2026年上榜餐厅</span>' +
            '<span class="jjn_map_card_tag_plain">收录12年</span>' +
          '</div>' +
        '</div>';
      card.addEventListener('click', function () {
        location.href = 'detail.html?id=' + s.id;
      });
      box.appendChild(card);
    });
  }

  function load() {
    fetch('/api/shop/list?category_id=1&page=1&size=3')
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data && json.data.list && json.data.list.length) {
          console.log('[map] 商户卡来自 API, total:', json.data.total);
          render(json.data.list);
        } else {
          console.warn('[map] API 空，mock 兜底');
          render(MOCK);
        }
      })
      .catch(function (err) {
        console.warn('[map] fetch 失败，mock 兜底', err);
        render(MOCK);
      });
  }

  /* chips 切换 */
  function bindChips() {
    document.querySelectorAll('.jjn_map_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('.jjn_map_chip').forEach(function (c) { c.classList.remove('jjn_map_chip_active'); });
        chip.classList.add('jjn_map_chip_active');
        console.log('[map] 分类:', chip.textContent.trim());
      });
    });
    document.querySelectorAll('.jjn_map_filter').forEach(function (f) {
      f.addEventListener('click', function () {
        f.classList.toggle('jjn_map_filter_active');
        console.log('[map] 筛选:', f.textContent.trim());
      });
    });
  }

  /* 定位按钮动画 */
  function bindLocate() {
    document.getElementById('jjn_map_locate_btn').addEventListener('click', function () {
      var dot = document.querySelector('.jjn_map_locate');
      dot.classList.add('jjn_map_locate_ping');
      setTimeout(function () { dot.classList.remove('jjn_map_locate_ping'); }, 900);
      jjnToast('已定位到当前位置');
    });
  }

  var _t = null;
  function jjnToast(msg) {
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.75);color:#fff;font-size:13px;padding:9px 16px;border-radius:8px;z-index:999';
    el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(_t);
    _t = setTimeout(function () { el.remove(); }, 1300);
  }

  function init() {
    bindChips();
    bindLocate();
    load();
    console.log('[map] init ok');
  }
  document.addEventListener('DOMContentLoaded', init);
})();
