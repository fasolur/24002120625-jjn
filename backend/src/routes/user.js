/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 用户路由：注册 / 登录 / 我的
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_sendCode, jjn_register, jjn_login, jjn_me } = require('../controllers/user');
const { jjn_auth } = require('../utils/jwt');

jjn_router.post('/send-code', jjn_sendCode);
jjn_router.post('/register', jjn_register);
jjn_router.post('/login', jjn_login);
jjn_router.get('/me', jjn_auth, jjn_me);

module.exports = jjn_router;
