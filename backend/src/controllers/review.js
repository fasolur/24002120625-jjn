/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 点评控制器：GET /api/review/list?shop_id=1 按商户查评价
 */
const jjn_pool = require('../config/db');

async function jjn_reviewList(req, res) {
  try {
    const jjn_shopId = parseInt(req.query.shop_id);
    if (!jjn_shopId || jjn_shopId < 1) {
      return res.json({ code: 1, message: '缺少有效的 shop_id 参数', data: null });
    }

    const [jjn_rows] = await jjn_pool.query(
      `SELECT id, shop_id, user_name, rating, content, created_at
         FROM jjn_review
         WHERE shop_id = ?
         ORDER BY created_at DESC`,
      [jjn_shopId]
    );

    return res.json({
      code: 0,
      message: 'ok',
      data: { total: jjn_rows.length, list: jjn_rows }
    });
  } catch (jjn_err) {
    console.error('review list err:', jjn_err);
    return res.json({ code: 1, message: '评价查询失败：' + jjn_err.message, data: null });
  }
}

module.exports = { jjn_reviewList };
