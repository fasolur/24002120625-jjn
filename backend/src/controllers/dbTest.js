/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-05 | 大模型：Trae
 * 数据库连接测试控制器
 * 逻辑：
 *   1) 优先使用前端传入的 username/password；未传入则回退到 backend/.env 的 DB_USER/DB_PASSWORD
 *   2) DB_HOST / DB_NAME 始终从 .env 读取
 *   3) 用 mysql2 一次性建立连接，查询 VERSION() 后立即断开
 */
const mysql = require('mysql2/promise');

async function jjn_dbTest(req, res) {
  try {
    const jjn_username = (req.body && req.body.username) || process.env.DB_USER;
    const jjn_password = (req.body && req.body.password !== undefined)
      ? req.body.password
      : process.env.DB_PASSWORD;
    const jjn_host = process.env.DB_HOST || 'localhost';
    const jjn_database = process.env.DB_NAME;

    if (!jjn_username || jjn_password === undefined || !jjn_host) {
      return res.json({
        code: 1,
        msg: '后端数据库配置缺失（请检查 backend/.env 的 DB_USER/DB_PASSWORD/DB_HOST）',
        data: null
      });
    }

    const jjn_connOpts = {
      host: jjn_host,
      user: jjn_username,
      password: jjn_password,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true
    };
    if (jjn_database) {
      jjn_connOpts.database = jjn_database;
    }

    let jjn_conn;
    try {
      jjn_conn = await mysql.createConnection(jjn_connOpts);
    } catch (jjn_connectErr) {
      // 若指定库不存在，尝试先自动建库，再重试
      if (
        jjn_database &&
        jjn_connectErr &&
        /unknown database/i.test(String(jjn_connectErr.message || ''))
      ) {
        const jjn_createConn = await mysql.createConnection({
          host: jjn_host,
          user: jjn_username,
          password: jjn_password,
          connectTimeout: 5000,
          allowPublicKeyRetrieval: true,
          multipleStatements: true
        });
        await jjn_createConn.query(
          'CREATE DATABASE IF NOT EXISTS `' + jjn_database + '` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
        );
        await jjn_createConn.end();
        jjn_conn = await mysql.createConnection(jjn_connOpts);
      } else {
        throw jjn_connectErr;
      }
    }

    const [jjn_rows] = await jjn_conn.query('SELECT VERSION() AS jjn_version');
    await jjn_conn.end();

    const jjn_version = jjn_rows && jjn_rows[0] && jjn_rows[0].jjn_version;

    return res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        version: jjn_version || 'unknown',
        host: jjn_host,
        user: jjn_username,
        database: jjn_database || '(未指定库)'
      }
    });
  } catch (jjn_err) {
    const jjn_msg = (jjn_err && jjn_err.message) ? jjn_err.message : String(jjn_err);
    return res.json({
      code: 1,
      msg: '数据库连接失败：' + jjn_msg,
      data: null
    });
  }
}

module.exports = { jjn_dbTest };
