/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 修正 jjn_category：按参考图（大众点评美食频道）重排 10 项
 * 行1：美食/休闲玩乐/酒店民宿/景点游玩/美团外卖
 * 行2：医疗口腔/特价团/按摩足疗/丽人美发/电影演出
 * icon 字段恢复为参考图里的 emoji（参考图原始就是 emoji，不是 iconfont）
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

  // 参考图 10 项（sort_order 决定前端渲染顺序，1-10）
  const jjn_list = [
    [1,  '美食',       '🍜', 1],
    [2,  '休闲玩乐',   '🎮', 2],
    [3,  '酒店民宿',   '🏨', 3],
    [4,  '景点游玩',   '🏞️', 4],
    [5,  '美团外卖',   '🥡', 5],
    [6,  '医疗口腔',   '🏥', 6],
    [7,  '特价团',     '🔥', 7],
    [8,  '按摩足疗',   '💆', 8],
    [9,  '丽人美发',   '💇', 9],
    [10, '电影演出',   '🎬', 10]
  ];

  for (const [jjn_id, jjn_name, jjn_icon, jjn_sort] of jjn_list) {
    await jjn_conn.query(
      'UPDATE jjn_category SET name = ?, icon = ?, sort_order = ? WHERE id = ?',
      [jjn_name, jjn_icon, jjn_sort, jjn_id]
    );
  }

  const [jjn_rows] = await jjn_conn.query('SELECT id, name, icon, sort_order FROM jjn_category ORDER BY sort_order');
  console.log('Refreshed categories (matches 参考图):');
  console.table(jjn_rows);

  await jjn_conn.end();
}

jjn_main().catch(err => { console.error(err); process.exit(1); });
