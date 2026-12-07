/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 一次性脚本：把 jjn_category.icon 从 emoji 更新为 iconfont font_class
 * 对应 iconfont 包：font_5242167（四级项目 10 个 glyphs）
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

  // category_id 1-10 → iconfont font_class
  const jjn_map = [
    [1,  'meishi'],                 // 美食
    [2,  'xiuxianyule'],            // 休闲玩乐
    [3,  'building'],               // 景点游玩
    [4,  'quanbufuwu-active'],      // 特价团（用全部服务 glyph 复用，无专用 glyph）
    [5,  'dache'],                  // 打车
    [6,  'a-jiudianminsu-jian'],    // 酒店民宿
    [7,  'weibiaoti-2-14'],         // 丽人美发
    [8,  'dianying'],               // 电影演出
    [9,  'anmo'],                   // 按摩足疗
    [10, 'quanbufuwu-active']       // 全部服务
  ];

  for (const [jjn_id, jjn_icon] of jjn_map) {
    await jjn_conn.query('UPDATE jjn_category SET icon = ? WHERE id = ?', [jjn_icon, jjn_id]);
  }

  const [jjn_rows] = await jjn_conn.query('SELECT id, name, icon FROM jjn_category ORDER BY id');
  console.log('Updated jjn_category.icon → iconfont font_class:');
  console.table(jjn_rows);

  await jjn_conn.end();
}

jjn_main().catch(err => { console.error(err); process.exit(1); });
