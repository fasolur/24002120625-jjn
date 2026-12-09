/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * JWT 工具：签发 / 校验 token；secret 固定（课程作业，不上 .env 以免泄漏）
 */
const jwt = require('jsonwebtoken');

const JJN_SECRET = 'jjn_dianping_secret_2026_24002120625';
const JJN_EXPIRES = '7d';

// 签发
function jjn_sign(payload) {
  return jwt.sign(payload, JJN_SECRET, { expiresIn: JJN_EXPIRES });
}

// 校验中间件：Authorization: Bearer xxx
function jjn_auth(req, res, next) {
  const header = req.headers['authorization'] || req.headers['Authorization'];
  if (!header || typeof header !== 'string') {
    return res.status(401).json({ code: 401, message: '未登录：缺少 Authorization', data: null });
  }
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({ code: 401, message: '未登录：格式错误', data: null });
  }
  try {
    const decoded = jwt.verify(parts[1], JJN_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ code: 401, message: '登录已过期，请重新登录', data: null });
  }
}

module.exports = { jjn_sign, jjn_auth, JJN_SECRET };
