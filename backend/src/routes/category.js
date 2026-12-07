/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 分类路由：/api/category/*
 */
const express = require('express');
const jjn_router = express.Router();
const { jjn_categoryList } = require('../controllers/category');

jjn_router.get('/list', jjn_categoryList);

module.exports = jjn_router;
