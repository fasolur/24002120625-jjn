/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 用户控制器：
 *   POST /api/user/send-code  — 发送验证码（内存存储，演示用）
 *   POST /api/user/register   — 手机号 + 验证码 注册
 *   POST /api/user/login      — 密码登录 / 一键登录 / 验证码登录
 */
const bcrypt = require('bcrypt');
const jjn_pool = require('../config/db');
const { jjn_sign } = require('../utils/jwt');

// ===== 验证码临时存储（内存，进程重启清空；课程作业够用） =====
// key = phone，value = { code, expire }
const JJN_CODE_BOX = {};
const JJN_CODE_EXPIRE_MS = 5 * 60 * 1000;   // 5 分钟有效
const JJN_CODE_RESEND_MS = 60 * 1000;        // 60s 内不可重发

// 统一手机号校验
const PHONE_RE = /^1[3-9]\d{9}$/;

// 生成 6 位验证码
function jjn_genCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// 统一：从 user 对象剔除 password_hash
function jjn_public(u) {
  if (!u) return null;
  const o = { ...u };
  delete o.password_hash;
  return o;
}

// ===== 发送验证码 =====
async function jjn_sendCode(req, res) {
  try {
    const { phone } = req.body || {};
    if (!phone || !PHONE_RE.test(phone)) {
      return res.json({ code: 1, message: '手机号格式错误', data: null });
    }
    const now = Date.now();
    const prev = JJN_CODE_BOX[phone];
    if (prev && now - prev.sentAt < JJN_CODE_RESEND_MS) {
      const left = Math.ceil((JJN_CODE_RESEND_MS - (now - prev.sentAt)) / 1000);
      return res.json({ code: 2, message: `${left} 秒后可重新获取`, data: null });
    }
    const code = jjn_genCode();
    JJN_CODE_BOX[phone] = { code, expire: now + JJN_CODE_EXPIRE_MS, sentAt: now };
    console.log('[jjn_code] phone=', phone, ' code=', code, '（演示用，未实际发送）');
    return res.json({ code: 0, message: '验证码已发送', data: { expireIn: 300 } });
  } catch (e) {
    console.error('sendCode err:', e);
    return res.json({ code: 1, message: '发送失败：' + e.message, data: null });
  }
}

// ===== 注册 =====
async function jjn_register(req, res) {
  try {
    const { phone, code, nickname, type } = req.body || {};
    if (!phone || !PHONE_RE.test(phone)) {
      return res.json({ code: 1, message: '手机号格式错误', data: null });
    }
    if (type === 'code') {
      // 验证码注册/登录
      const box = JJN_CODE_BOX[phone];
      if (!box || box.expire < Date.now()) {
        return res.json({ code: 1, message: '验证码已过期，请重新获取', data: null });
      }
      if (box.code !== String(code)) {
        return res.json({ code: 1, message: '验证码错误', data: null });
      }
      // 清除验证码
      delete JJN_CODE_BOX[phone];
    } else {
      return res.json({ code: 1, message: '注册参数错误', data: null });
    }

    // 查是否已存在
    const [exist] = await jjn_pool.query(
      'SELECT id FROM jjn_user WHERE phone = ? LIMIT 1', [phone]
    );
    if (exist.length) {
      // 已存在 => 走登录逻辑（相当于验证码登录）
      const user = exist[0];
      const token = jjn_sign({ id: user.id, phone });
      return res.json({ code: 0, message: '登录成功', data: { token, user: jjn_public(user) } });
    }

    // 新建用户：无密码（验证码注册），nickname 自动生成
    const nick = (nickname && String(nickname).trim().slice(0, 20)) || '点评用户' + phone.slice(-4);
    const [ret] = await jjn_pool.query(
      `INSERT INTO jjn_user (phone, nickname, password_hash, avatar, bio, gender)
       VALUES (?, ?, NULL, ?, ?, ?)`,
      [phone, nick, '', '', 'secret']
    );
    const userId = ret.insertId;
    const [rows] = await jjn_pool.query('SELECT * FROM jjn_user WHERE id = ?', [userId]);
    const user = rows[0];
    const token = jjn_sign({ id: user.id, phone });
    return res.json({ code: 0, message: '注册成功', data: { token, user: jjn_public(user) } });
  } catch (e) {
    console.error('register err:', e);
    return res.json({ code: 1, message: '注册失败：' + e.message, data: null });
  }
}

// ===== 登录（密码 / 一键登录 / 验证码） =====
async function jjn_login(req, res) {
  try {
    const { phone, password, code, type } = req.body || {};
    if (!phone || !PHONE_RE.test(phone)) {
      return res.json({ code: 1, message: '手机号格式错误', data: null });
    }

    const [rows] = await jjn_pool.query(
      'SELECT * FROM jjn_user WHERE phone = ? LIMIT 1', [phone]
    );
    let user = rows[0];

    if (type === 'pwd') {
      // 密码登录
      if (!user) return res.json({ code: 1, message: '用户不存在', data: null });
      if (!user.password_hash) return res.json({ code: 1, message: '该账号未设置密码，请用验证码登录', data: null });
      const ok = await bcrypt.compare(String(password || ''), user.password_hash);
      if (!ok) return res.json({ code: 1, message: '密码错误', data: null });
    } else if (type === 'code') {
      // 验证码登录
      const box = JJN_CODE_BOX[phone];
      if (!box || box.expire < Date.now()) {
        return res.json({ code: 1, message: '验证码已过期，请重新获取', data: null });
      }
      if (box.code !== String(code)) {
        return res.json({ code: 1, message: '验证码错误', data: null });
      }
      delete JJN_CODE_BOX[phone];
      if (!user) {
        // 不存在则自动注册
        const nick = '点评用户' + phone.slice(-4);
        const [ret] = await jjn_pool.query(
          `INSERT INTO jjn_user (phone, nickname, password_hash, avatar, bio, gender)
           VALUES (?, ?, NULL, ?, ?, ?)`,
          [phone, nick, '', '', 'secret']
        );
        const [rs] = await jjn_pool.query('SELECT * FROM jjn_user WHERE id = ?', [ret.insertId]);
        user = rs[0];
      }
    } else if (type === 'oneclick') {
      // 一键登录：后端不做真校验（课程作业），存在即登录，不存在即注册
      if (!user) {
        const nick = '点评用户' + phone.slice(-4);
        const [ret] = await jjn_pool.query(
          `INSERT INTO jjn_user (phone, nickname, password_hash, avatar, bio, gender)
           VALUES (?, ?, NULL, ?, ?, ?)`,
          [phone, nick, '', '', 'secret']
        );
        const [rs] = await jjn_pool.query('SELECT * FROM jjn_user WHERE id = ?', [ret.insertId]);
        user = rs[0];
      }
    } else {
      return res.json({ code: 1, message: '登录类型错误', data: null });
    }

    const token = jjn_sign({ id: user.id, phone });
    return res.json({ code: 0, message: '登录成功', data: { token, user: jjn_public(user) } });
  } catch (e) {
    console.error('login err:', e);
    return res.json({ code: 1, message: '登录失败：' + e.message, data: null });
  }
}

// ===== 我的信息（需 token） =====
async function jjn_me(req, res) {
  try {
    const id = req.user && req.user.id;
    const [rows] = await jjn_pool.query('SELECT * FROM jjn_user WHERE id = ?', [id]);
    if (!rows.length) return res.json({ code: 1, message: '用户不存在', data: null });
    return res.json({ code: 0, message: 'ok', data: { user: jjn_public(rows[0]) } });
  } catch (e) {
    console.error('me err:', e);
    return res.json({ code: 1, message: '失败：' + e.message, data: null });
  }
}

module.exports = { jjn_sendCode, jjn_register, jjn_login, jjn_me };
