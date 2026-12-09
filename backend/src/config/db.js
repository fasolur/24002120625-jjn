/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * MySQL 连接池配置（凭据来自 backend/.env）
 */
const mysql = require('mysql2/promise');

const jjn_pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true
});

module.exports = jjn_pool;
