/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * 路由总入口：挂载各业务子路由
 */
const express = require('express');
const jjn_router = express.Router();

const jjn_healthRouter = require('./health');

jjn_router.use('/health', jjn_healthRouter);

module.exports = jjn_router;
