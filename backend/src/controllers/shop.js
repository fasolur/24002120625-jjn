/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 商户控制器：GET /api/shop/list 分页列表 + GET /api/shop/detail 详情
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

/* ===== 详情接口：GET /api/shop/detail?id=3 ===== */
async function jjn_shopDetail(req, res) {
  try {
    const jjn_id = parseInt(req.query.id);
    if (!jjn_id || jjn_id < 1) {
      return res.json({ code: 1, message: '缺少有效的 id 参数', data: null });
    }

    const [jjn_rows] = await jjn_pool.query(
      `SELECT s.*, c.name AS category_name
         FROM jjn_shop s
         LEFT JOIN jjn_category c ON s.category_id = c.id
         WHERE s.id = ? LIMIT 1`,
      [jjn_id]
    );

    if (!jjn_rows || jjn_rows.length === 0) {
      return res.json({ code: 1, message: '未找到该商户', data: null });
    }

    // 附加一些前端需要的冗余字段（营业时间、特色、标签等）
    // 若后续数据库加字段，可直接替换
    const jjn_item = jjn_rows[0];
    const jjn_ext = {
      business_hours: '10:30-21:30',
      facilities: ['收录12年', '免费停车', '有包间', '7-10人桌'],
      dishes: [
        { name: '【黄泥川非遗特色】暖锅', price: 151.05, old_price: 222, save: '共省70.95元', sold: '半年售4000+' },
        { name: '【黄泥川招牌】非遗全羊', price: 299,    old_price: 400, save: '共省101元',   sold: '半年售900+' }
      ],
      tags: ['必吃榜', '2026年上榜餐厅', '王牌菜', '大连烤羊腿·第9名'],
      rank_tag: '2026必吃榜',
      score: { taste: 4.8, env: 4.7, service: 4.8 },
      phone: '0411-88888888',
      district: '旅顺口区',
      landmark: '地铁12号线黄泥川站',
      walk_text: '距您步行950m,需要13分钟',
      dim_chips: ['农家菜', '高新园区']
    };

    return res.json({
      code: 0,
      message: 'ok',
      data: Object.assign({}, jjn_item, jjn_ext)
    });
  } catch (jjn_err) {
    console.error('shop detail err:', jjn_err);
    return res.json({ code: 1, message: '商户详情查询失败：' + jjn_err.message, data: null });
  }
}

/* ===== 搜索接口：GET /api/shop/search?kw=xxx&page=1&size=10 ===== */
async function jjn_shopSearch(req, res) {
  try {
    const jjn_kw = String(req.query.kw || '').trim();
    const jjn_page = parseInt(req.query.page) || 1;
    const jjn_size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 50);
    const jjn_offset = (jjn_page - 1) * jjn_size;

    if (!jjn_kw) {
      return res.json({ code: 1, message: '缺少关键词参数 kw', data: null });
    }

    const jjn_like = '%' + jjn_kw + '%';
    const jjn_where = 'WHERE s.name LIKE ? OR s.intro LIKE ? OR s.cuisine_tag LIKE ? OR s.address LIKE ?';
    const jjn_params = [jjn_like, jjn_like, jjn_like, jjn_like];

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
      data: { total: jjn_total, page: jjn_page, size: jjn_size, kw: jjn_kw, list: jjn_rows }
    });
  } catch (jjn_err) {
    console.error('shop search err:', jjn_err);
    return res.json({ code: 1, message: '商户搜索失败：' + jjn_err.message, data: null });
  }
}

module.exports = { jjn_shopList, jjn_shopDetail, jjn_shopSearch };
