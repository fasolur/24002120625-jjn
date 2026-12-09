/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 商户路由：/api/shop/*
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_shopList, jjn_shopDetail, jjn_shopSearch } = require('../controllers/shop');

jjn_router.get('/list',   jjn_shopList);
jjn_router.get('/detail', jjn_shopDetail);
jjn_router.get('/search', jjn_shopSearch);

module.exports = jjn_router;
