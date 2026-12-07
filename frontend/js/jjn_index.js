/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 首页渲染：金刚区（fetch /api/category/list） + 社区内容流（前端 mock，参考图真实内容）
 */
(function () {
  'use strict';

  var jjn_knav = document.getElementById('jjn_knav');
  var jjn_feed = document.querySelector('.jjn_feed');

  function jjn_fetch(url) {
    return fetch(url).then(function (r) { return r.json(); });
  }

  /* ===== 金刚区（emoji，按参考图顺序 2 行 5+5）===== */
  function jjn_renderCategory(list) {
    console.log('[category]', list);
    var html = '';
    list.forEach(function (c) {
      html += '<div class="jjn_knav_item" data-id="' + c.id + '">'
            + '<div class="jjn_knav_icon">' + (c.icon || '📌') + '</div>'
            + '<div class="jjn_knav_label">' + c.name + '</div>'
            + '</div>';
    });
    jjn_knav.innerHTML = html;

    jjn_knav.addEventListener('click', function (e) {
      var item = e.target.closest('.jjn_knav_item');
      if (!item) return;
      console.log('[knav click] category_id=' + item.getAttribute('data-id'));
    });
  }

  /* ===== 社区内容流（前端 mock，按参考图真实内容）===== */
  function jjn_renderFeed() {
    console.log('[feed] mock community posts');

    // 参考图里的 4 组内容
    var jjn_feed = [
      // 1) 榜单条：五常地锅炖
      {
        type: 'rank_strip',
        cover: '🍲',
        title: '五常地锅炖',
        badge: '口味榜第2名',
        sub: '3.0km · 68元/人'
      },
      // 2) 免费试套餐卡片
      {
        type: 'freecard',
        badge: '免费试',
        title: '磨盘山下双人套餐',
        nowPrice: '¥0',
        oldPrice: '¥275',
        dist: '7.3km',
        cover: '🍽️'
      },
      // 3) 点评帖 1：大连高新园区三家美食
      {
        type: 'post',
        title: '大连高新园区三家美食 🔥🔥🔥',
        imgs: ['🍲', '🦀', '🍖'],
        tags: ['#打卡指南', '#必吃榜'],
        text: '火锅+大连海鲜+烧烤，美味打卡！推荐这三家，量大味好还实惠，高新园附近的同学可以走起了～',
        author: '懒人虾飞行',
        likes: 3,
        showHeart: true
      },
      // 4) 点评帖 2：必吃喝上榜餐厅 + 多图打卡
      {
        type: 'post',
        title: '下次有机会还会来的羊汤不错，汤水可以免费免费加',
        imgs: ['🥘', '🥟', '🍲'],
        tag: '必吃喝 上榜餐厅',
        text: '大连这家羊汤馆真的绝了，鲜而不膻，大饼免费加，汤也可以续。老板人特别好，吃撑了还送了糖蒜，下次一定要带爸妈来！📍高新园',
        loc: '高新园',
        author: '偏爱人间烟火',
        likes: 18,
        showHeart: false
      }
    ];

    var html = '';
    jjn_feed.forEach(function (c) {
      if (c.type === 'rank_strip') {
        html += '<div class="jjn_rank_strip">'
              + '  <div class="jjn_rank_strip_cover">' + c.cover + '</div>'
              + '  <div class="jjn_rank_strip_body">'
              + '    <div class="jjn_rank_strip_title">' + c.title + '</div>'
              + '    <div class="jjn_rank_strip_sub">'
              + '      <span class="jjn_badge">' + c.badge + '</span>' + c.sub
              + '    </div>'
              + '  </div>'
              + '</div>';
      } else if (c.type === 'freecard') {
        html += '<div class="jjn_freecard">'
              + '  <div class="jjn_freecard_cover">'
              + '    <div class="jjn_freecard_badge">' + c.badge + '</div>'
              + '    <span>' + c.cover + '</span>'
              + '  </div>'
              + '  <div class="jjn_freecard_body">'
              + '    <div class="jjn_freecard_title">' + c.title + '</div>'
              + '    <div class="jjn_freecard_price">'
              + '      <span class="jjn_now">' + c.nowPrice + '</span>'
              + '      <span class="jjn_old">' + c.oldPrice + '</span>'
              + '      <span class="jjn_dist">' + c.dist + '</span>'
              + '    </div>'
              + '  </div>'
              + '</div>';
      } else if (c.type === 'post') {
        html += '<article class="jjn_post">'
              + '  <div class="jjn_post_head">' + c.title + '</div>';
        if (c.imgs && c.imgs.length) {
          html += '  <div class="jjn_post_imgs">';
          c.imgs.forEach(function (em) {
            html += '<div class="jjn_post_img">' + em + '</div>';
          });
          html += '  </div>';
        }
        if (c.tags && c.tags.length) {
          html += '  <div class="jjn_post_tags">'
                + c.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('')
                + '</div>';
        }
        html += '  <div class="jjn_post_text">' + c.text + '</div>';
        if (c.loc) html += '  <div class="jjn_post_loc">📍 ' + c.loc + '</div>';
        html += '  <div class="jjn_post_foot">'
              + '    <div class="jjn_post_author">'
              + '      <div class="jjn_post_avatar">🤖</div>'
              + '      <span>' + c.author + '</span>'
              + '    </div>'
              + '    <div class="jjn_post_likes">'
              + (c.showHeart ? '<span class="jjn_heart">❤️</span>' : '')
              + (c.showHeart ? '赞 ' : '') + c.likes
              + '    </div>'
              + '  </div>'
              + '</article>';
      }
    });

    jjn_feed.innerHTML = html;
  }

  function jjn_init() {
    // 分类
    jjn_fetch('/api/category/list').then(function (data) {
      console.log('[category resp]', data);
      if (data.code === 0) jjn_renderCategory(data.data.list);
    }).catch(function (err) { console.error('[category err]', err); });

    // 社区内容流（参考图真实内容）
    jjn_renderFeed();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', jjn_init);
  } else {
    jjn_init();
  }
})();
