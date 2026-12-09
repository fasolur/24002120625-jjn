/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 点评路由：/api/review/*
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_reviewList } = require('../controllers/review');

jjn_router.get('/list', jjn_reviewList);

module.exports = jjn_router;
