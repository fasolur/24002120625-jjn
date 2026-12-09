/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台管理控制器（全部需 token，由路由层 jjn_auth 统一校验）：
 *   shop：列表(分页+搜索) / 新增 / 编辑 / 删除
 *   category：新增 / 编辑 / 删除（列表复用 GET /api/category/list）
 *   user：列表(分页+搜索) / 编辑 / 删除
 *   stat：GET /api/admin/stat/overview 仪表盘图表数据（禁止写死）
 */
const jjn_pool = require('../config/db');

/* ================= 商户 ================= */
async function jjn_adminShopList(req, res) {
  try {
    const jjn_page = parseInt(req.query.page) || 1;
    const jjn_size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 50);
    const jjn_offset = (jjn_page - 1) * jjn_size;
    const jjn_kw = String(req.query.kw || '').trim();

    let jjn_where = '';
    const jjn_params = [];
    if (jjn_kw) {
      jjn_where = 'WHERE s.name LIKE ? OR s.intro LIKE ?';
      jjn_params.push('%' + jjn_kw + '%', '%' + jjn_kw + '%');
    }

    const [jjn_count] = await jjn_pool.query(
      `SELECT COUNT(*) AS cnt FROM jjn_shop s ${jjn_where}`, jjn_params
    );
    const [jjn_rows] = await jjn_pool.query(
      `SELECT s.*, c.name AS category_name
         FROM jjn_shop s
         LEFT JOIN jjn_category c ON s.category_id = c.id
         ${jjn_where}
         ORDER BY s.id ASC
         LIMIT ? OFFSET ?`,
      [...jjn_params, jjn_size, jjn_offset]
    );

    return res.json({
      code: 0, message: 'ok',
      data: { total: jjn_count[0].cnt, page: jjn_page, size: jjn_size, list: jjn_rows }
    });
  } catch (jjn_err) {
    console.error('admin shop list err:', jjn_err);
    return res.json({ code: 1, message: '后台商户列表失败：' + jjn_err.message, data: null });
  }
}

/* 商户新增/编辑公共校验 */
function jjn_shopFields(body) {
  return [
    String(body.name || '').trim(),
    String(body.cover_img || ''),
    Number(body.rating) || 0,
    parseInt(body.avg_price) || 0,
    String(body.address || '').trim(),
    body.category_id ? parseInt(body.category_id) : null,
    parseInt(body.review_count) || 0,
    String(body.distance || '').trim(),
    parseInt(body.praise_rate) || 0,
    String(body.intro || '').trim()
  ];
}

async function jjn_adminShopAdd(req, res) {
  try {
    const jjn_f = jjn_shopFields(req.body);
    if (!jjn_f[0]) return res.json({ code: 1, message: '店铺名称不能为空', data: null });
    const [jjn_r] = await jjn_pool.query(
      `INSERT INTO jjn_shop
         (name, cover_img, rating, avg_price, address, category_id, review_count, distance, praise_rate, intro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      jjn_f
    );
    return res.json({ code: 0, message: '新增成功', data: { id: jjn_r.insertId } });
  } catch (jjn_err) {
    console.error('admin shop add err:', jjn_err);
    return res.json({ code: 1, message: '商户新增失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminShopUpdate(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    const jjn_f = jjn_shopFields(req.body);
    if (!jjn_id || jjn_id < 1) return res.json({ code: 1, message: '无效的商户 id', data: null });
    if (!jjn_f[0]) return res.json({ code: 1, message: '店铺名称不能为空', data: null });
    const [jjn_r] = await jjn_pool.query(
      `UPDATE jjn_shop SET name=?, cover_img=?, rating=?, avg_price=?, address=?,
              category_id=?, review_count=?, distance=?, praise_rate=?, intro=?
       WHERE id=?`,
      [...jjn_f, jjn_id]
    );
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '商户不存在', data: null });
    return res.json({ code: 0, message: '修改成功', data: null });
  } catch (jjn_err) {
    console.error('admin shop update err:', jjn_err);
    return res.json({ code: 1, message: '商户修改失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminShopDelete(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    if (!jjn_id || jjn_id < 1) return res.json({ code: 1, message: '无效的商户 id', data: null });
    const [jjn_r] = await jjn_pool.query('DELETE FROM jjn_shop WHERE id = ?', [jjn_id]);
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '商户不存在', data: null });
    return res.json({ code: 0, message: '删除成功', data: null });
  } catch (jjn_err) {
    console.error('admin shop delete err:', jjn_err);
    return res.json({ code: 1, message: '商户删除失败：' + jjn_err.message, data: null });
  }
}

/* ================= 分类 ================= */
async function jjn_adminCategoryAdd(req, res) {
  try {
    const jjn_name = String(req.body.name || '').trim();
    if (!jjn_name) return res.json({ code: 1, message: '分类名称不能为空', data: null });
    const [jjn_r] = await jjn_pool.query(
      'INSERT INTO jjn_category (name, icon, sort_order) VALUES (?, ?, ?)',
      [jjn_name, String(req.body.icon || '📌'), parseInt(req.body.sort_order) || 99]
    );
    return res.json({ code: 0, message: '新增成功', data: { id: jjn_r.insertId } });
  } catch (jjn_err) {
    console.error('admin category add err:', jjn_err);
    return res.json({ code: 1, message: '分类新增失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminCategoryUpdate(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    const jjn_name = String(req.body.name || '').trim();
    if (!jjn_id || !jjn_name) return res.json({ code: 1, message: '参数不完整', data: null });
    const [jjn_r] = await jjn_pool.query(
      'UPDATE jjn_category SET name=?, icon=?, sort_order=? WHERE id=?',
      [jjn_name, String(req.body.icon || '📌'), parseInt(req.body.sort_order) || 99, jjn_id]
    );
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '分类不存在', data: null });
    return res.json({ code: 0, message: '修改成功', data: null });
  } catch (jjn_err) {
    console.error('admin category update err:', jjn_err);
    return res.json({ code: 1, message: '分类修改失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminCategoryDelete(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    if (!jjn_id || jjn_id < 1) return res.json({ code: 1, message: '无效的分类 id', data: null });
    // 外键 ON DELETE SET NULL：商户的 category_id 置空，不级联删商户
    const [jjn_r] = await jjn_pool.query('DELETE FROM jjn_category WHERE id = ?', [jjn_id]);
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '分类不存在', data: null });
    return res.json({ code: 0, message: '删除成功（相关商户分类已置空）', data: null });
  } catch (jjn_err) {
    console.error('admin category delete err:', jjn_err);
    return res.json({ code: 1, message: '分类删除失败：' + jjn_err.message, data: null });
  }
}

/* ================= 用户 ================= */
async function jjn_adminUserList(req, res) {
  try {
    const jjn_page = parseInt(req.query.page) || 1;
    const jjn_size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 50);
    const jjn_offset = (jjn_page - 1) * jjn_size;
    const jjn_kw = String(req.query.kw || '').trim();

    let jjn_where = '';
    const jjn_params = [];
    if (jjn_kw) {
      jjn_where = 'WHERE u.phone LIKE ? OR u.nickname LIKE ?';
      jjn_params.push('%' + jjn_kw + '%', '%' + jjn_kw + '%');
    }

    const [jjn_count] = await jjn_pool.query(
      `SELECT COUNT(*) AS cnt FROM jjn_user u ${jjn_where}`, jjn_params
    );
    const [jjn_rows] = await jjn_pool.query(
      `SELECT u.id, u.phone, u.nickname, u.avatar, u.bio, u.gender, u.review_count, u.created_at
         FROM jjn_user u ${jjn_where}
         ORDER BY u.id ASC
         LIMIT ? OFFSET ?`,
      [...jjn_params, jjn_size, jjn_offset]
    );

    return res.json({
      code: 0, message: 'ok',
      data: { total: jjn_count[0].cnt, page: jjn_page, size: jjn_size, list: jjn_rows }
    });
  } catch (jjn_err) {
    console.error('admin user list err:', jjn_err);
    return res.json({ code: 1, message: '后台用户列表失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminUserUpdate(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    const jjn_nickname = String(req.body.nickname || '').trim();
    if (!jjn_id || !jjn_nickname) return res.json({ code: 1, message: '参数不完整', data: null });
    const [jjn_r] = await jjn_pool.query(
      'UPDATE jjn_user SET nickname=?, bio=?, gender=? WHERE id=?',
      [jjn_nickname, String(req.body.bio || ''), String(req.body.gender || 'secret'), jjn_id]
    );
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '用户不存在', data: null });
    return res.json({ code: 0, message: '修改成功', data: null });
  } catch (jjn_err) {
    console.error('admin user update err:', jjn_err);
    return res.json({ code: 1, message: '用户修改失败：' + jjn_err.message, data: null });
  }
}

async function jjn_adminUserDelete(req, res) {
  try {
    const jjn_id = parseInt(req.params.id);
    if (!jjn_id || jjn_id < 1) return res.json({ code: 1, message: '无效的用户 id', data: null });
    const [jjn_r] = await jjn_pool.query('DELETE FROM jjn_user WHERE id = ?', [jjn_id]);
    if (!jjn_r.affectedRows) return res.json({ code: 1, message: '用户不存在', data: null });
    return res.json({ code: 0, message: '删除成功', data: null });
  } catch (jjn_err) {
    console.error('admin user delete err:', jjn_err);
    return res.json({ code: 1, message: '用户删除失败：' + jjn_err.message, data: null });
  }
}

/* ================= 统计仪表盘 ================= */
async function jjn_adminStatOverview(req, res) {
  try {
    const [jjn_totals] = await jjn_pool.query(`
      SELECT
        (SELECT COUNT(*) FROM jjn_shop)     AS shop_total,
        (SELECT COUNT(*) FROM jjn_user)     AS user_total,
        (SELECT COUNT(*) FROM jjn_review)   AS review_total,
        (SELECT COUNT(*) FROM jjn_category) AS category_total,
        (SELECT IFNULL(ROUND(AVG(rating), 2), 0) FROM jjn_shop) AS rating_avg,
        (SELECT IFNULL(ROUND(AVG(avg_price), 0), 0) FROM jjn_shop) AS price_avg
    `);

    // 评分分布（柱状图）
    const [jjn_ratingDist] = await jjn_pool.query(`
      SELECT CASE
               WHEN rating >= 4.5 THEN '4.5-5.0'
               WHEN rating >= 4.0 THEN '4.0-4.4'
               WHEN rating >= 3.0 THEN '3.0-3.9'
               ELSE '3.0以下'
             END AS label, COUNT(*) AS cnt
        FROM jjn_shop GROUP BY label
    `);

    // 各分类商户数（饼图）
    const [jjn_catDist] = await jjn_pool.query(`
      SELECT c.name, COUNT(s.id) AS cnt
        FROM jjn_category c
        LEFT JOIN jjn_shop s ON s.category_id = c.id
       GROUP BY c.id, c.name ORDER BY cnt DESC
    `);

    // 热门指数 TOP5（横向条形图）
    const [jjn_topHot] = await jjn_pool.query(`
      SELECT name, ROUND(praise_rate / 100, 2) AS hot
        FROM jjn_shop ORDER BY praise_rate DESC LIMIT 5
    `);

    return res.json({
      code: 0, message: 'ok',
      data: {
        totals: jjn_totals[0],
        rating_dist: jjn_ratingDist,
        category_dist: jjn_catDist,
        top_hot: jjn_topHot
      }
    });
  } catch (jjn_err) {
    console.error('admin stat err:', jjn_err);
    return res.json({ code: 1, message: '统计数据查询失败：' + jjn_err.message, data: null });
  }
}

module.exports = {
  jjn_adminShopList, jjn_adminShopAdd, jjn_adminShopUpdate, jjn_adminShopDelete,
  jjn_adminCategoryAdd, jjn_adminCategoryUpdate, jjn_adminCategoryDelete,
  jjn_adminUserList, jjn_adminUserUpdate, jjn_adminUserDelete,
  jjn_adminStatOverview
};
