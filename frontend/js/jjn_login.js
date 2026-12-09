/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 登录页逻辑：一键登录 + 微信登录 + 协议校验 + 后端 /api/user/login 接口
 */
(function () {
  'use strict';

  // 后端基地址（与 backend/src/app.js 端口 8625 对应）
  var API_BASE = 'http://localhost:8625/api';

  // 轻量 toast 辅助函数（复用 jianingji.css 的 .jjn_toast）
  function jjnToast(msg, duration) {
    var box = document.getElementById('jjn_toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'jjn_toast';
      box.className = 'jjn_toast';
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.classList.add('jjn_toast_show');
    clearTimeout(box._t);
    box._t = setTimeout(function () {
      box.classList.remove('jjn_toast_show');
    }, duration || 1800);
  }

  // 统一 fetch：带 token，后端返回 {code,message,data}
  function jjnFetch(path, options) {
    var opts = options || {};
    opts.headers = opts.headers || {};
    var token = localStorage.getItem('jjn_token');
    if (token) opts.headers['Authorization'] = 'Bearer ' + token;
    if (opts.body && typeof opts.body !== 'string') {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }
    return fetch(API_BASE + path, opts)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        console.log('[login]', path, '=>', json);
        return json;
      })
      .catch(function (err) {
        console.error('[login]', path, 'ERROR', err);
        jjnToast('网络错误，请稍后再试');
        return null;
      });
  }

  // 协议勾选状态
  var $agree = document.getElementById('jjn_agree');
  var $oneClick = document.getElementById('jjn_one_click_login');
  var $wechat = document.getElementById('jjn_wechat_login');

  // 一键登录
  $oneClick.addEventListener('click', function () {
    if (!$agree.checked) {
      jjnToast('请先阅读并同意相关协议');
      return;
    }
    var phone = '18033233323'; // 模拟本机号码（占位）
    $oneClick.disabled = true;
    $oneClick.classList.add('jjn_btn_disabled');
    jjnFetch('/user/login', {
      method: 'POST',
      body: { phone: phone, type: 'oneclick' }
    }).then(function (res) {
      $oneClick.disabled = false;
      $oneClick.classList.remove('jjn_btn_disabled');
      if (res && res.code === 0) {
        localStorage.setItem('jjn_token', res.data.token || '');
        localStorage.setItem('jjn_user', JSON.stringify(res.data.user || {}));
        jjnToast('登录成功');
        setTimeout(function () { location.href = 'home.html'; }, 600);
      } else {
        jjnToast(res ? res.message : '登录失败');
      }
    });
  });

  // 微信登录（模拟，真实环境需接入微信开放平台）
  $wechat.addEventListener('click', function () {
    if (!$agree.checked) {
      jjnToast('请先阅读并同意相关协议');
      return;
    }
    jjnToast('微信登录（演示占位）');
  });
})();
