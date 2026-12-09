/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 按榜单参考图 1:1 对齐美食商户数据（TOP01-04）：
 *   1) jjn_shop 增加 cuisine_tag 列（菜系标签，用于卡片 chips 行）
 *   2) 美食商户改名/改评分/价格/距离/点评数，保证 /api/shop/list?category_id=1
 *      按 rating DESC, review_count DESC 排序后顺序 = 参考图 TOP01-04
 *   3) praise_rate 语义调整：存"热门指数*100"（如 9346 = 93.46）
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mysql = require('mysql2/promise');

async function jjn_main() {
  const jjn_conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true
  });

  // 1) 加菜系标签列（已存在则跳过）
  try {
    await jjn_conn.query(
      "ALTER TABLE jjn_shop ADD COLUMN cuisine_tag VARCHAR(30) DEFAULT NULL COMMENT '菜系标签（榜单chips行）' AFTER distance"
    );
    console.log('ADD COLUMN cuisine_tag ok');
  } catch (e) {
    if (e.code === 'ER_DUP_FIELDNAME') console.log('cuisine_tag 已存在，跳过');
    else throw e;
  }

  // 2) 美食商户对齐参考图（id 1-8）
  //    [id, name, rating, avg_price, distance, review_count, cuisine_tag, praise_rate(热门指数*100), intro]
  const jjn_shops = [
    [1, '黄泥川·旅顺羊肉汤·大连地方菜（黄泥川店）', 4.8,  75,  '489m',   7674, '农家菜',   9346, '羊汤味道纯正，汤鲜肉嫩，非遗全羊'],
    [2, '大鑫烤肉城',                              4.4,  65,  '15.3km', 3521, '韩式烤肉', 8932, '赠送小菜丰富，肉质新鲜'],
    [3, '时隐茶寮（私房菜 茶 咖啡）',               4.4,  102, '19.5km', 1310, '私房菜',   8827, '茶点正宗美味'],
    [4, '坊间老菜',                                4.3,  68,  '5.2km',  2890, '东北菜',   8615, '地道大连老菜，三鲜焖子必点'],
    [5, '大梁鸡架（总店）',                        4.2,  32,  '1.2km',  5632, '小吃',     8402, '大连鸡架天花板，营业到凌晨'],
    [6, '群英楼老菜',                              4.2,  98,  '2.5km',  2103, '东北菜',   8350, '大连老菜代表，三鲜焖子必点'],
    [7, '正黄旗海鲜烧烤大排档',                    4.1,  156, '2.1km',  4521, '烧烤',     8211, '大连本地人常去的海鲜烧烤大排档'],
    [8, '一锅到底家常菜',                          4.0,  58,  '7.3km',  987,  '家常菜',   8064, '高新区人气工作餐，量大实惠']
  ];

  for (const [id, name, rating, price, dist, reviews, cuisine, hot, intro] of jjn_shops) {
    await jjn_conn.query(
      `UPDATE jjn_shop
         SET name = ?, rating = ?, avg_price = ?, distance = ?,
             review_count = ?, cuisine_tag = ?, praise_rate = ?, intro = ?
       WHERE id = ?`,
      [name, rating, price, dist, reviews, cuisine, hot, intro, id]
    );
  }

  const [jjn_rows] = await jjn_conn.query(
    `SELECT id, name, rating, avg_price, distance, review_count, cuisine_tag, praise_rate
       FROM jjn_shop WHERE category_id = 1
      ORDER BY rating DESC, review_count DESC`
  );
  console.log('美食商户榜单顺序（应与参考图 TOP01-04 一致）：');
  console.table(jjn_rows);

  await jjn_conn.end();
}

jjn_main().catch(err => { console.error(err); process.exit(1); });
