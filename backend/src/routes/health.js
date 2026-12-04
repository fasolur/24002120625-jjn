/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * 健康检查路由：GET /api/health
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_getHealth } = require('../controllers/health');

jjn_router.get('/', jjn_getHealth);

module.exports = jjn_router;
