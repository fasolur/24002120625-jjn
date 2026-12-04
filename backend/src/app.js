/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * 后端入口：Express 应用，端口 8625，托管 frontend 静态资源，/api 前缀路由
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const jjn_routes = require('./routes');

const jjn_app = express();
const jjn_port = process.env.PORT || 8625;

// 开放全部跨域访问（仅用于课程作业）
jjn_app.use(cors());
jjn_app.use(express.json());
jjn_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源目录
jjn_app.use(express.static(path.join(__dirname, '../../frontend')));

// 所有接口以 /api/ 为前缀
jjn_app.use('/api', jjn_routes);

jjn_app.listen(jjn_port, () => {
  console.log(`Server is running at http://localhost:${jjn_port}`);
});
