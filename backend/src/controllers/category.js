/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 分类控制器：GET /api/category/list
 */
const jjn_pool = require('../config/db');

async function jjn_categoryList(req, res) {
  try {
    const [jjn_rows] = await jjn_pool.query(
      'SELECT id, name, icon, sort_order FROM jjn_category ORDER BY sort_order ASC, id ASC'
    );
    return res.json({
      code: 0,
      message: 'ok',
      data: { list: jjn_rows, total: jjn_rows.length }
    });
  } catch (jjn_err) {
    console.error('category list err:', jjn_err);
    return res.json({ code: 1, message: '分类查询失败：' + jjn_err.message, data: null });
  }
}

module.exports = { jjn_categoryList };
