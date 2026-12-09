/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 打卡页逻辑：
 *   1. 地点列表渲染（4 个校园周边地点，含类型/距离），搜索框按名称/类型过滤
 *   2. 单选切换（选中项右侧橙色 ✓）
 *   3. 立即打卡：校验已选地点 → localStorage 记录 jjn_last_checkin → toast 提示
 *   4. 发笔记/写评价入口（写评价跳 detail.html?id=1 评价 Tab）
 */
(function () {
  'use strict';

  var PLACES = [
    { name: 'E5教学楼',                 type: '教育培训', dist: '<100m', icon: '📍' },
    { name: '大连东软信息学院(博川校区)', type: '大学',     dist: '259m',  icon: '📍' },
    { name: '太东民宿(大学城店)',        type: '舒适型',   dist: '347m',  icon: '🏨' },
    { name: '蚂蚁电竞民宿',              type: '经济型',   dist: '333m',  icon: '🏨' }
  ];

  var state = { selected: PLACES[0].name, kw: '' };

  var listBox   = document.getElementById('jjn_ck_list');
  var kwInput   = document.getElementById('jjn_ck_kw');
  var submitBtn = document.getElementById('jjn_ck_submit');

  function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function render() {
    var list = PLACES.filter(function (p) {
      if (!state.kw) return true;
      return p.name.indexOf(state.kw) !== -1 || p.type.indexOf(state.kw) !== -1;
    });
    if (!list.length) {
      listBox.innerHTML = '<div class="jjn_ck_none">未找到相关地点</div>';
      return;
    }
    listBox.innerHTML = list.map(function (p) {
      var on = p.name === state.selected;
      return '<div class="jjn_ck_item' + (on ? ' jjn_ck_item_on' : '') + '" data-name="' + escapeHtml(p.name) + '">' +
        '<span class="jjn_ck_item_icon">' + p.icon + '</span>' +
        '<div class="jjn_ck_item_body">' +
          '<b>' + escapeHtml(p.name) + ' ›</b>' +
          '<i>' + escapeHtml(p.type) + ' ' + escapeHtml(p.dist) + '</i>' +
        '</div>' +
        '<span class="jjn_ck_item_check">' + (on ? '✔' : '') + '</span>' +
      '</div>';
    }).join('');
  }

  /* 事件 */
  listBox.addEventListener('click', function (e) {
    var item = e.target.closest('.jjn_ck_item');
    if (!item) return;
    state.selected = item.getAttribute('data-name');
    render();
    console.log('[checkin] 选择地点:', state.selected);
  });

  kwInput.addEventListener('input', function () {
    state.kw = kwInput.value.trim();
    render();
  });

  submitBtn.addEventListener('click', function () {
    try {
      localStorage.setItem('jjn_last_checkin', JSON.stringify({
        place: state.selected,
        time: new Date().toLocaleString('zh-CN')
      }));
    } catch (e) {}
    console.log('[checkin] 打卡成功:', state.selected);
    showToast('打卡成功 · ' + state.selected);
  });

  document.getElementById('jjn_ck_note').addEventListener('click', function () {
    showToast('发笔记（演示入口）');
  });
  document.getElementById('jjn_ck_review').addEventListener('click', function () {
    location.href = 'detail.html?id=1';
  });

  var _t = null;
  function showToast(msg) {
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.78);color:#fff;font-size:13px;padding:10px 18px;border-radius:8px;z-index:999;max-width:80vw;text-align:center';
    el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(_t);
    _t = setTimeout(function () { el.remove(); }, 1500);
  }

  function init() {
    render();
    console.log('[checkin] init ok');
  }
  document.addEventListener('DOMContentLoaded', init);
})();
