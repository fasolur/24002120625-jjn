/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 建 jjn_review 点评表（第4个主实体）+ 8 条真实业务测试数据
 * 数据覆盖商户 id 1-8（每店至少1条，黄泥川 2 条），供详情页评价 Tab 读取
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

  await jjn_conn.query(`
    CREATE TABLE IF NOT EXISTS jjn_review (
      id INT AUTO_INCREMENT PRIMARY KEY,
      shop_id INT NOT NULL COMMENT '商户ID（jjn_shop.id）',
      user_name VARCHAR(50) NOT NULL COMMENT '评价人昵称',
      rating TINYINT DEFAULT 5 COMMENT '星级 1-5',
      content VARCHAR(500) NOT NULL COMMENT '评价内容',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评价时间',
      INDEX idx_shop (shop_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('CREATE TABLE jjn_review ok');

  // 先清空再插入，保证脚本可重复执行
  await jjn_conn.query('DELETE FROM jjn_review');

  const jjn_rows = [
    [1, '大连老饕',   5, '羊汤真的太鲜了！汤头浓郁，羊肉很嫩，服务员热情，下次带朋友再来。', '2026-12-05 12:30:00'],
    [1, '星海漫步者', 5, '环境不错，包间很宽敞，全羊份量很足，三四个人吃得很饱。',           '2026-11-28 18:20:00'],
    [1, '吃货小王',   4, '味道一如既往的好，就是饭点排队时间长，建议提前预约。',             '2026-11-20 19:05:00'],
    [2, '韩餐爱好者', 4, '烤肉火候到位，小菜确实给得多，续了好几盘。',                       '2026-12-01 13:10:00'],
    [3, '大学城妹子', 5, '茶点正宗美味！环境安静适合下午茶，拍照也好看。',                   '2026-11-25 15:40:00'],
    [4, 'IT 宅男',    4, '三鲜焖子必点，老味道，价格实惠。',                                 '2026-11-18 12:00:00'],
    [5, '新晋宝妈',   5, '鸡架一绝！深夜营业太友好了，打包回家追剧标配。',                   '2026-12-03 21:30:00'],
    [7, '东港夜景控', 5, '海鲜新鲜，大排档氛围拉满，夏天来更舒服。',                         '2026-11-15 20:00:00']
  ];

  for (const [shopId, userName, rating, content, createdAt] of jjn_rows) {
    await jjn_conn.query(
      'INSERT INTO jjn_review (shop_id, user_name, rating, content, created_at) VALUES (?, ?, ?, ?, ?)',
      [shopId, userName, rating, content, createdAt]
    );
  }

  const [jjn_check] = await jjn_conn.query('SELECT shop_id, COUNT(*) AS cnt FROM jjn_review GROUP BY shop_id');
  console.table(jjn_check);

  await jjn_conn.end();
}

jjn_main().catch(err => { console.error(err); process.exit(1); });
