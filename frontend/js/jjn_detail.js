/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 店铺详情页（detail.html）核心：
 *   1. URLSearchParams 解析 id → GET /api/shop/detail?id=xxx，失败回退 mock
 *   2. 填充：品牌卡店名、红星评分、口味/环境/服务 + 右侧chips、标签行、
 *      营业行、收录chips、地址、打车/电话、距离
 *   3. 到店套餐双列卡（招牌推荐角标 + 划线价 + 抢购 + 共省/半年售）
 *   4. Tab 切换（优惠 / 推荐菜 / 评价）
 *   5. 头图缩略卡点击切换主图 emoji
 *   6. 底部栏收藏（☆↔★）/ 打卡交互
 */

(function () {
  'use strict';

  /* ========== mock 兜底（与参考图文案一致） ========== */
  var DEFAULT_MOCK = {
    id: 1,
    name: '黄泥川·旅顺羊肉汤·大连地方菜（黄泥川店）',
    rating: 4.8,
    avg_price: 75,
    review_count: 7674,
    category_name: '农家菜',
    address: '旅顺口区黄泥川村旅顺南路地铁12号线黄泥川站对面（中山、沙河口均有分店）',
    business_hours: '10:30-21:30',
    facilities: ['收录12年', '免费停车', '有包间', '7-10人桌'],
    dishes: [
      { name: '【黄泥川非遗特色】暖锅', price: 151.05, old_price: 222, save: '共省70.95元',  sold: '半年售4000+' },
      { name: '【黄泥川招牌】非遗全羊', price: 299,    old_price: 400, save: '共省101元',    sold: '半年售900+' }
    ],
    tags: ['必吃榜', '2026年上榜餐厅', '王牌菜', '大连烤羊腿·第9名'],
    score: { taste: 4.8, env: 4.7, service: 4.8 },
    walk_text: '距您步行950m,需要13分钟',
    dim_chips: ['农家菜', '高新园区']
  };

  var EMOJI_MAP = [
    { kw: '羊肉汤', emoji: '🍲' }, { kw: '羊汤', emoji: '🍲' }, { kw: '羊', emoji: '🍲' },
    { kw: '烤肉', emoji: '🥩' }, { kw: '烧烤', emoji: '🍖' },
    { kw: '茶寮', emoji: '🍵' }, { kw: '茶', emoji: '🍵' },
    { kw: '老菜', emoji: '🥘' }, { kw: '海鲜', emoji: '🦐' },
    { kw: '鸡架', emoji: '🍗' }, { kw: '火锅', emoji: '🍲' }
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

  /* ========== DOM ========== */
  var brandName    = document.getElementById('jjn_detail_brand_name');
  var nameEl       = document.getElementById('jjn_detail_name');
  var starsEl      = document.getElementById('jjn_detail_stars');
  var ratingEl     = document.getElementById('jjn_detail_rating');
  var reviewsEl    = document.getElementById('jjn_detail_reviews');
  var priceEl      = document.getElementById('jjn_detail_price');
  var dimEl        = document.getElementById('jjn_detail_dim');
  var dimChipsEl   = document.getElementById('jjn_detail_dim_chips');
  var tagsEl       = document.getElementById('jjn_detail_tags');
  var hoursEl      = document.getElementById('jjn_detail_hours');
  var facChipsEl   = document.getElementById('jjn_detail_fac_chips');
  var addrEl       = document.getElementById('jjn_detail_address');
  var walkEl       = document.getElementById('jjn_detail_walk');
  var reviewCntEl  = document.getElementById('jjn_detail_review_count');
  var dishBox      = document.getElementById('jjn_detail_dishes');
  var recommendBox = document.getElementById('jjn_detail_recommend');
  var reviewBox    = document.getElementById('jjn_detail_review_list');
  var tabs         = document.querySelectorAll('.jjn_detail_tab[data-tab]');
  var panes        = document.querySelectorAll('.jjn_detail_pane[data-pane]');
  var thumbs       = document.getElementById('jjn_detail_hero_thumbs');
  var mask         = document.getElementById('jjn_detail_mask');
  var backTop      = document.getElementById('jjn_back_top');
  var favBtn       = document.getElementById('jjn_detail_bottom_fav');
  var checkBtn     = document.getElementById('jjn_detail_bottom_check');

  /* ========== 主入口 ========== */
  function init() {
    var shopId = 1;
    try {
      var usp = new URLSearchParams(location.search);
      var q = usp.get('id');
      if (q && parseInt(q) > 0) shopId = parseInt(q);
    } catch (e) {}

    loadDetail(shopId);
    bindTabs();
    bindThumbs();
    bindBackTop();
    bindBottomActions();
  }

  function loadDetail(id) {
    mask.hidden = false;
    fetch('/api/shop/detail?id=' + id)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data) {
          console.log('[detail] API ok, id:', id);
          render(json.data);
        } else {
          console.warn('[detail] API 空/失败，mock 兜底');
          render(Object.assign({}, DEFAULT_MOCK, { id: id }));
        }
      })
      .catch(function (err) {
        console.warn('[detail] fetch 失败（后端未启动？），mock 兜底', err);
        render(Object.assign({}, DEFAULT_MOCK, { id: id }));
      })
      .then(function () { mask.hidden = true; });
  }

  /* ========== 填充页面 ========== */
  function render(s) {
    /* 品牌卡：取店名前3-4字（黄泥川） */
    var shortName = (s.name || '黄泥川').replace(/[·（(].*$/, '').slice(0, 4);
    brandName.textContent = shortName;

    /* 店名（保留皇冠 emoji） */
    nameEl.innerHTML = escapeHtml(s.name) + '<i class="jjn_detail_crown">👑</i>';

    /* 评分行 */
    var r = Number(s.rating || 0);
    starsEl.textContent = starsStr(r);
    ratingEl.textContent = r.toFixed(1);
    reviewsEl.textContent = (s.review_count || 0) + '条 ›';
    priceEl.innerHTML = '<b>¥' + (s.avg_price || 0) + '</b>/人';

    /* 维度 + 右侧 chips */
    if (s.score) {
      dimEl.innerHTML =
        '<span>口味 ' + s.score.taste + '</span>' +
        '<span>环境 ' + s.score.env + '</span>' +
        '<span>服务 ' + s.score.service + '</span>';
    }
    var chips = s.dim_chips || [s.category_name || '美食'];
    dimChipsEl.innerHTML = chips.map(function (c) {
      return '<span class="jjn_detail_chip">' + escapeHtml(c) + '</span>';
    }).join('');

    /* 标签行 */
    tagsEl.innerHTML = '';
    (s.tags || DEFAULT_MOCK.tags).forEach(function (t) {
      var sp = document.createElement('span');
      sp.className = 'jjn_detail_tag';
      sp.textContent = t;
      tagsEl.appendChild(sp);
    });

    /* 营业 / 收录chips / 地址 / 距离 */
    hoursEl.textContent = s.business_hours || '10:30-21:30';
    facChipsEl.innerHTML = (s.facilities || DEFAULT_MOCK.facilities).map(function (f) {
      return '<span class="jjn_detail_chip">' + escapeHtml(f) + '</span>';
    }).join('');
    addrEl.textContent = (s.address || '暂无地址信息') + ' ›';
    walkEl.textContent = s.walk_text || ('距您步行950m,需要13分钟');

    /* 评价 Tab 数 */
    if (reviewCntEl) reviewCntEl.textContent = '(' + (s.review_count || 0) + ')';

    /* 套餐双列卡 */
    renderDishes(s.dishes || DEFAULT_MOCK.dishes, s.id);
    renderRecommend();
    loadReviews(s.id);
  }

  /* ========== 评价：GET /api/review/list?shop_id=xxx，失败回退 mock ========== */
  var REVIEW_MOCK = [
    { user_name: '大连老饕',   rating: 5, content: '羊汤真的太鲜了！汤头浓郁，羊肉很嫩，服务员小姐姐很热情，下次带朋友再来。', created_at: '2026-12-05 12:30:00' },
    { user_name: '星海漫步者', rating: 5, content: '环境不错，包间很宽敞，全羊份量很足，三四个人吃的很饱。',                   created_at: '2026-11-28 18:20:00' },
    { user_name: '吃货小王',   rating: 4, content: '味道还是一如既往的好，就是排队时间有点长，建议提前预约。',                 created_at: '2026-11-20 19:05:00' }
  ];

  function loadReviews(shopId) {
    fetch('/api/review/list?shop_id=' + shopId)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data && json.data.list && json.data.list.length) {
          console.log('[detail] 评价来自 API，共', json.data.total, '条');
          renderReviews(json.data.list);
        } else {
          console.warn('[detail] 评价接口空，mock 兜底');
          renderReviews(REVIEW_MOCK);
        }
      })
      .catch(function (err) {
        console.warn('[detail] 评价接口失败（后端未启动？），mock 兜底', err);
        renderReviews(REVIEW_MOCK);
      });
  }

  /* ========== 双列套餐卡 ========== */
  function renderDishes(dishes, shopId) {
    dishBox.innerHTML = '';
    var covers = ['🍲', '🍖', '🥣', '🥘'];
    var pad = (shopId < 10 ? '0' : '') + (shopId || 1);
    dishes.forEach(function (d, idx) {
      var label = idx === 0 ? '招牌推荐' : '甄选套餐';
      var save = d.save || ('共省' + Math.round((d.old_price - d.price) * 100) / 100 + '元');
      var sold = d.sold || '';

      var wrap = document.createElement('div');
      wrap.className = 'jjn_detail_dish';
      wrap.innerHTML =
        '<div class="jjn_detail_dish_cover">' +
          '<img class="jjn_cover_img" src="images/jjn_shop' + pad + '_dish' + (idx + 1) + '.jpg" onerror="this.remove()" alt="">' +
          covers[idx % covers.length] +
          '<span class="jjn_detail_dish_cover_label">' + label + '</span>' +
          '<span class="jjn_detail_dish_cover_txt">下单立减<br>超值套餐</span>' +
        '</div>' +
        '<div class="jjn_detail_dish_body">' +
          '<div class="jjn_detail_dish_name">' + escapeHtml(d.name) + '</div>' +
          '<div class="jjn_detail_dish_price_row">' +
            '<span class="jjn_detail_dish_price"><span class="jjn_now">¥' + d.price + '</span><span class="jjn_old">¥' + d.old_price + '</span></span>' +
            '<button class="jjn_detail_dish_buy" type="button">抢购</button>' +
          '</div>' +
          '<div class="jjn_detail_dish_save">' +
            '<span class="jjn_save_red">' + escapeHtml(save) + '</span>' +
            '<span class="jjn_sold_gray">' + escapeHtml(sold) + '</span>' +
          '</div>' +
        '</div>';
      wrap.querySelector('.jjn_detail_dish_buy').addEventListener('click', function () {
        showToast('已放入购物车：' + d.name);
      });
      dishBox.appendChild(wrap);
    });
  }

  /* ========== 推荐菜 4 宫格 ========== */
  function renderRecommend() {
    var items = [
      { name: '招牌全羊', emoji: '🍲' },
      { name: '烤羊腿',   emoji: '🍖' },
      { name: '羊汤',     emoji: '🥣' },
      { name: '小菜拼盘', emoji: '🥗' }
    ];
    recommendBox.innerHTML = '';
    items.forEach(function (it) {
      var div = document.createElement('div');
      div.className = 'jjn_detail_rec_item';
      div.innerHTML =
        '<div class="jjn_detail_rec_icon">' + it.emoji + '</div>' +
        '<div class="jjn_detail_rec_name">' + it.name + '</div>';
      div.addEventListener('click', function () { showToast('推荐菜：' + it.name); });
      recommendBox.appendChild(div);
    });
  }

  /* ========== 评价（数据来自 jjn_review 表，UTC 转本地时间） ========== */
  function fmtDate(s) {
    var d = new Date(s);
    if (isNaN(d.getTime())) return String(s || '').replace('T', ' ').slice(0, 16);
    var p = function (n) { return n < 10 ? '0' + n : n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function renderReviews(list) {
    reviewBox.innerHTML = '';
    list.forEach(function (rv) {
      var div = document.createElement('div');
      div.className = 'jjn_detail_review';
      div.innerHTML =
        '<div class="jjn_detail_review_head">' +
          '<div class="jjn_detail_review_avatar">' + escapeHtml((rv.user_name || '评').charAt(0)) + '</div>' +
          '<span class="jjn_detail_review_name">' + escapeHtml(rv.user_name) + '</span>' +
          '<span class="jjn_detail_review_star">' + starsStr(rv.rating) + '</span>' +
        '</div>' +
        '<div class="jjn_detail_review_text">' + escapeHtml(rv.content) + '</div>' +
        '<div class="jjn_detail_review_date">' + escapeHtml(fmtDate(rv.created_at)) + '</div>';
      reviewBox.appendChild(div);
    });
  }

  /* ========== Tab 切换（优惠/推荐菜/评价） ========== */
  function bindTabs() {
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var target = t.getAttribute('data-tab');
        tabs.forEach(function (x) { x.classList.remove('jjn_detail_tab_active'); });
        t.classList.add('jjn_detail_tab_active');
        panes.forEach(function (p) {
          p.classList.toggle('jjn_detail_pane_hide', p.getAttribute('data-pane') !== target);
        });
      });
    });
  }

  /* ========== 头图缩略卡点击切换主图 ========== */
  function bindThumbs() {
    thumbs.addEventListener('click', function (e) {
      var t = e.target.closest('.jjn_detail_hero_thumb');
      if (!t) return;
      thumbs.querySelectorAll('.jjn_detail_hero_thumb').forEach(function (x) {
        x.classList.remove('jjn_detail_hero_thumb_active');
      });
      t.classList.add('jjn_detail_hero_thumb_active');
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

  /* ========== 底部栏：收藏 / 打卡 ========== */
  function bindBottomActions() {
    favBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var icn = favBtn.querySelector('.jjn_detail_bottom_icn');
      if (icn.textContent === '☆') {
        icn.textContent = '★';
        icn.style.color = '#ff4d1f';
        showToast('已收藏');
      } else {
        icn.textContent = '☆';
        icn.style.color = '';
        showToast('已取消收藏');
      }
    });
    checkBtn.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('打卡成功 ✨');
    });
  }

  /* ========== Toast ========== */
  var _toastTimer = null;
  function showToast(msg) {
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.78);color:#fff;font-size:13px;padding:10px 16px;border-radius:8px;z-index:9999';
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { t.remove(); }, 1400);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
