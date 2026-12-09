/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台管理公共脚本：
 *   1. token 读取（localStorage jjn_admin_token / 兼容 jjn_token）
 *   2. jjn_adm_require_auth()：页面加载时校验，未登录/过期跳转 ../login.html
 *   3. jjn_adm_fetch()：统一带 Authorization: Bearer xxx；401 统一拦截跳登录
 *   4. 公共工具：escapeHtml / toast / 分页渲染
 */

(function () {
  'use strict';

  var TOKEN_KEY = 'jjn_token';

  window.jjn_adm_getToken = function () {
    try {
      return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
    } catch (e) { return ''; }
  };

  /* 页面加载时校验：无 token 直接跳前台登录页 */
  window.jjn_adm_require_auth = function () {
    var tk = window.jjn_adm_getToken();
    if (!tk) {
      console.warn('[admin] 无 token，跳转登录页');
      location.href = '../login.html';
      return '';
    }
    return tk;
  };

  /* 统一请求：自动带 token；401 统一拦截跳登录 */
  window.jjn_adm_fetch = function (url, options) {
    options = options || {};
    options.headers = Object.assign({}, options.headers, {
      'Authorization': 'Bearer ' + window.jjn_adm_getToken()
    });
    if (options.body && typeof options.body !== 'string') {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    return fetch(url, options).then(function (res) {
      if (res.status === 401) {
        console.warn('[admin] 401 未登录/过期，跳转登录页');
        location.href = '../login.html';
        throw new Error('unauthorized');
      }
      return res.json();
    });
  };

  window.jjn_adm_escape = function (s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* 轻量 Toast */
  var _admToastTimer = null;
  window.jjn_adm_toast = function (msg) {
    var t = document.createElement('div');
    t.className = 'jjn_adm_toast';
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(_admToastTimer);
    requestAnimationFrame(function () { t.classList.add('jjn_adm_toast_show'); });
    _admToastTimer = setTimeout(function () {
      t.classList.remove('jjn_adm_toast_show');
      setTimeout(function () { t.remove(); }, 250);
    }, 1600);
  };

  /* 通用分页信息 */
  window.jjn_adm_pager = function (infoEl, prevBtn, nextBtn, page, total, size) {
    var pages = Math.max(1, Math.ceil(total / size));
    infoEl.textContent = '第 ' + page + ' / ' + pages + ' 页 · 共 ' + total + ' 条';
    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= pages;
    return pages;
  };
})();
