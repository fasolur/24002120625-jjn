/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 底部 5 Tab 导航（首页/地图/打卡/消息/我的）—— map/checkin/message 三页共用
 * 用法：<script src="js/jjn_tabbar.js" data-active="map"></script>
 *       data-active ∈ home | map | checkin | message | profile
 * 消息 Tab 固定红点角标 1（同参考图）
 */
(function () {
  'use strict';

  var active = 'home';
  try {
    if (document.currentScript && document.currentScript.getAttribute('data-active')) {
      active = document.currentScript.getAttribute('data-active');
    }
  } catch (e) {}

  var TABS = [
    { key: 'home',     href: 'home.html',     icon: '🏠', label: '首页' },
    { key: 'map',      href: 'map.html',      icon: '🗺️', label: '地图' },
    { key: 'checkin',  href: 'checkin.html',  icon: '📍', label: '打卡', center: true },
    { key: 'message',  href: 'message.html',  icon: '💬', label: '消息', badge: 1 },
    { key: 'profile',  href: 'profile.html',  icon: '👤', label: '我的' }
  ];

  function render() {
    var html = '';
    TABS.forEach(function (t) {
      var cls = 'jjn_tabbar_item' + (t.center ? ' jjn_tabbar_center' : '') + (t.key === active ? ' jjn_tabbar_active' : '');
      html += '<a class="' + cls + '" href="' + t.href + '">' +
        '<span class="jjn_tabbar_icon">' + t.icon +
          (t.badge ? '<i class="jjn_tabbar_badge">' + t.badge + '</i>' : '') +
        '</span>' +
        '<span class="jjn_tabbar_label">' + t.label + '</span>' +
      '</a>';
    });
    var nav = document.createElement('nav');
    nav.className = 'jjn_tabbar';
    nav.innerHTML = html;
    document.body.appendChild(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
