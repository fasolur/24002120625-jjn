/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-05 | 大模型：Trae
 * 数据库连接测试路由：POST /api/db-test
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_dbTest } = require('../controllers/dbTest');

jjn_router.post('/', jjn_dbTest);

module.exports = jjn_router;
