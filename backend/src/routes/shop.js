/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 商户路由：/api/shop/*
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_shopList } = require('../controllers/shop');

jjn_router.get('/list', jjn_shopList);

module.exports = jjn_router;
