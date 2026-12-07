/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 商户控制器：GET /api/shop/list 分页列表
 */
const jjn_pool = require('../config/db');

async function jjn_shopList(req, res) {
  try {
    const jjn_page = parseInt(req.query.page) || 1;
    const jjn_size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 50);
    const jjn_offset = (jjn_page - 1) * jjn_size;
    const jjn_catId = req.query.category_id;

    let jjn_where = '';
    const jjn_params = [];
    if (jjn_catId) {
      jjn_where = 'WHERE s.category_id = ?';
      jjn_params.push(jjn_catId);
    }

    const [jjn_count] = await jjn_pool.query(
      `SELECT COUNT(*) AS cnt FROM jjn_shop s ${jjn_where}`, jjn_params
    );
    const jjn_total = jjn_count[0].cnt;

    const [jjn_rows] = await jjn_pool.query(
      `SELECT s.*, c.name AS category_name
         FROM jjn_shop s
         LEFT JOIN jjn_category c ON s.category_id = c.id
         ${jjn_where}
         ORDER BY s.rating DESC, s.review_count DESC
         LIMIT ? OFFSET ?`,
      [...jjn_params, jjn_size, jjn_offset]
    );

    return res.json({
      code: 0,
      message: 'ok',
      data: {
        total: jjn_total,
        page: jjn_page,
        size: jjn_size,
        list: jjn_rows
      }
    });
  } catch (jjn_err) {
    console.error('shop list err:', jjn_err);
    return res.json({ code: 1, message: '商户列表查询失败：' + jjn_err.message, data: null });
  }
}

module.exports = { jjn_shopList };
