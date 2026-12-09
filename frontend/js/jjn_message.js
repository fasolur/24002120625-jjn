/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 消息页逻辑：
 *   1. 三个圆形入口点击 toast（演示）
 *   2. 活动消息点击：红点角标清除 + 顶部计数减一 + toast 展开全文
 *   3. 添加好友：toast
 */
(function () {
  'use strict';

  var badge   = document.getElementById('jjn_msg_badge');
  var countEl = document.getElementById('jjn_msg_count');
  var read    = false;

  document.querySelectorAll('.jjn_msg_entry').forEach(function (en) {
    en.addEventListener('click', function () {
      showToast(en.getAttribute('data-tip') + '（暂无新消息）');
    });
  });

  document.getElementById('jjn_msg_activity').addEventListener('click', function () {
    showToast('你已被系统选中为本期幸运用户，666元红包已到账 🧧');
    if (!read) {
      read = true;
      badge.style.display = 'none';
      countEl.textContent = '0';
      console.log('[message] 活动消息已读');
    }
  });

  document.querySelector('.jjn_msg_addfriend').addEventListener('click', function () {
    showToast('添加好友（演示入口）');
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

  document.addEventListener('DOMContentLoaded', function () {
    console.log('[message] init ok');
  });
})();
