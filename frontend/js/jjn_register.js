/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 注册/登录页逻辑：手机号 + 验证码 + 密码登录 双模式切换
 * 校验：手机号格式、验证码位数、密码长度、协议勾选
 * 后端：/api/user/register（注册）、/api/user/login（密码登录）
 */
(function () {
  'use strict';

  var API_BASE = 'http://localhost:8625/api';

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
        console.log('[register]', path, '=>', json);
        return json;
      })
      .catch(function (err) {
        console.error('[register]', path, 'ERROR', err);
        jjnToast('网络错误，请稍后再试');
        return null;
      });
  }

  // ===== DOM =====
  var $phone     = document.getElementById('jjn_phone');
  var $code      = document.getElementById('jjn_code');
  var $codeRow   = document.getElementById('jjn_code_row');
  var $codeLine  = document.getElementById('jjn_code_line');
  var $pwd       = document.getElementById('jjn_pwd');
  var $pwdRow    = document.getElementById('jjn_pwd_row');
  var $pwdLine   = document.getElementById('jjn_pwd_line');
  var $pwdToggle = document.getElementById('jjn_pwd_toggle');
  var $agree     = document.getElementById('jjn_agree');
  var $submit    = document.getElementById('jjn_submit_btn');
  var $sendCode  = document.getElementById('jjn_send_code');
  var $switch    = document.getElementById('jjn_mode_switch');

  // 模式：'code' 验证码登录/注册  |  'pwd' 密码登录
  var mode = 'code';

  // ===== 工具函数 =====
  var PHONE_RE = /^1[3-9]\d{9}$/;
  function isValidPhone(p) { return PHONE_RE.test(p); }
  function setMode(m) {
    mode = m;
    if (m === 'code') {
      $codeRow.classList.remove('jjn_hide');
      $codeLine.classList.remove('jjn_hide');
      $pwdRow.classList.add('jjn_hide');
      $pwdLine.classList.add('jjn_hide');
      $submit.textContent = '获取验证码';
      $switch.textContent = '密码登录';
    } else {
      $codeRow.classList.add('jjn_hide');
      $codeLine.classList.add('jjn_hide');
      $pwdRow.classList.remove('jjn_hide');
      $pwdLine.classList.remove('jjn_hide');
      $submit.textContent = '登录';
      $switch.textContent = '验证码登录';
    }
  }
  setMode('code');

  // 只允许数字输入
  function keepDigits(el) {
    el.addEventListener('input', function () {
      el.value = el.value.replace(/\D/g, '');
    });
  }
  keepDigits($phone);
  keepDigits($code);

  // 密码可见性切换
  $pwdToggle.addEventListener('click', function () {
    $pwd.type = ($pwd.type === 'password') ? 'text' : 'password';
  });

  // 模式切换
  $switch.addEventListener('click', function () {
    setMode(mode === 'code' ? 'pwd' : 'code');
  });

  // ===== 获取验证码（带 60s 倒计时） =====
  var countdownTimer = null;
  function startCountdown(sec) {
    var s = sec || 60;
    $sendCode.classList.add('jjn_code_countdown');
    $sendCode.disabled = true;
    $sendCode.textContent = s + 's 后重新获取';
    countdownTimer = setInterval(function () {
      s--;
      if (s <= 0) {
        clearInterval(countdownTimer);
        $sendCode.classList.remove('jjn_code_countdown');
        $sendCode.disabled = false;
        $sendCode.textContent = '获取验证码';
      } else {
        $sendCode.textContent = s + 's 后重新获取';
      }
    }, 1000);
  }

  $sendCode.addEventListener('click', function () {
    var phone = $phone.value.trim();
    if (!isValidPhone(phone)) {
      jjnToast('请输入正确的手机号');
      return;
    }
    jjnFetch('/user/send-code', {
      method: 'POST',
      body: { phone: phone }
    }).then(function (res) {
      // 后端可能尚未实现 send-code，这里做容错
      if (!res || res.code !== 0) {
        console.warn('send-code not ready, fallback to demo countdown');
      } else {
        jjnToast('验证码已发送');
      }
      startCountdown(60);
    });
  });

  // ===== 提交 =====
  $submit.addEventListener('click', function () {
    if (!$agree.checked) {
      jjnToast('请先阅读并同意相关协议');
      return;
    }
    var phone = $phone.value.trim();
    if (!isValidPhone(phone)) {
      jjnToast('请输入正确的手机号');
      return;
    }

    if (mode === 'code') {
      var code = $code.value.trim();
      if (!/^\d{4,6}$/.test(code)) {
        jjnToast('请输入 4-6 位验证码');
        return;
      }
      doSubmit('/user/register', { phone: phone, code: code, type: 'code' });
    } else {
      var pwd = $pwd.value;
      if (pwd.length < 6 || pwd.length > 20) {
        jjnToast('密码长度应为 6-20 位');
        return;
      }
      doSubmit('/user/login', { phone: phone, password: pwd, type: 'pwd' });
    }
  });

  function doSubmit(path, body) {
    $submit.disabled = true;
    $submit.classList.add('jjn_btn_disabled');
    var oldText = $submit.textContent;
    $submit.textContent = '请求中...';

    jjnFetch(path, { method: 'POST', body: body }).then(function (res) {
      $submit.disabled = false;
      $submit.classList.remove('jjn_btn_disabled');
      $submit.textContent = oldText;

      if (res && res.code === 0) {
        localStorage.setItem('jjn_token', res.data.token || '');
        localStorage.setItem('jjn_user', JSON.stringify(res.data.user || {}));
        jjnToast((mode === 'code' ? '注册' : '登录') + '成功');
        setTimeout(function () { location.href = 'home.html'; }, 700);
      } else {
        jjnToast(res ? res.message : '操作失败');
      }
    });
  }
})();
