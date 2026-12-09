/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 路由总入口：挂载各业务子路由
 */
const express = require('express');
const jjn_router = express.Router();

const jjn_healthRouter = require('./health');
const jjn_dbTestRouter = require('./dbTest');
const jjn_categoryRouter = require('./category');
const jjn_shopRouter = require('./shop');
const jjn_userRouter = require('./user');
const jjn_reviewRouter = require('./review');
const jjn_adminRouter = require('./admin');

jjn_router.use('/health', jjn_healthRouter);
jjn_router.use('/db-test', jjn_dbTestRouter);
jjn_router.use('/category', jjn_categoryRouter);
jjn_router.use('/shop', jjn_shopRouter);
jjn_router.use('/user', jjn_userRouter);
jjn_router.use('/review', jjn_reviewRouter);
jjn_router.use('/admin', jjn_adminRouter);

module.exports = jjn_router;
