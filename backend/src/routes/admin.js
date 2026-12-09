/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台管理路由：/api/admin/*（全部经 jjn_auth 校验 token，未登录返回 401）
 */
const express = require('express');
const jjn_router = express.Router();
const jjn_ctrl = require('../controllers/admin');
const { jjn_auth } = require('../utils/jwt');

jjn_router.use(jjn_auth);

/* 商户 */
jjn_router.get('/shop/list',        jjn_ctrl.jjn_adminShopList);
jjn_router.post('/shop/add',        jjn_ctrl.jjn_adminShopAdd);
jjn_router.put('/shop/:id',         jjn_ctrl.jjn_adminShopUpdate);
jjn_router.delete('/shop/:id',      jjn_ctrl.jjn_adminShopDelete);

/* 分类 */
jjn_router.post('/category/add',    jjn_ctrl.jjn_adminCategoryAdd);
jjn_router.put('/category/:id',     jjn_ctrl.jjn_adminCategoryUpdate);
jjn_router.delete('/category/:id',  jjn_ctrl.jjn_adminCategoryDelete);

/* 用户 */
jjn_router.get('/user/list',        jjn_ctrl.jjn_adminUserList);
jjn_router.put('/user/:id',         jjn_ctrl.jjn_adminUserUpdate);
jjn_router.delete('/user/:id',      jjn_ctrl.jjn_adminUserDelete);

/* 统计 */
jjn_router.get('/stat/overview',    jjn_ctrl.jjn_adminStatOverview);

module.exports = jjn_router;
