/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：Trae
 * 一次性脚本：创建 jjn_user 表 + 插入测试用户（8 条）
 * 运行方式：node backend/scripts/initUser.js
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function main() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 2,
    allowPublicKeyRetrieval: true
  });

  const createSql = `
    CREATE TABLE IF NOT EXISTS jjn_user (
      id INT AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(20) NOT NULL UNIQUE COMMENT '手机号',
      nickname VARCHAR(50) NOT NULL COMMENT '昵称',
      password_hash VARCHAR(255) DEFAULT NULL COMMENT 'bcrypt 密码哈希（可空=验证码注册）',
      avatar VARCHAR(255) DEFAULT '' COMMENT '头像',
      bio VARCHAR(140) DEFAULT '' COMMENT '个性签名',
      gender ENUM('secret','male','female') DEFAULT 'secret',
      review_count INT DEFAULT 0 COMMENT '点评数',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_phone (phone)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;
  console.log('>> CREATE TABLE jjn_user ...');
  await pool.query(createSql);

  // 8 条测试用户，密码统一用 123456
  const testPhones = [
    { phone: '13800001001', nick: '大连老饕',     pwd: '123456', gender: 'male',   bio: '爱吃海鲜的大连本地人' },
    { phone: '13800001002', nick: '星海漫步者',   pwd: '123456', gender: 'female', bio: '周末去星海公园散步' },
    { phone: '13800001003', nick: '吃货小王',     pwd: '123456', gender: 'male',   bio: '吃遍大连是人生目标' },
    { phone: '13800001004', nick: '东港夜景控',   pwd: '123456', gender: 'female', bio: '东港水城夜景太美啦' },
    { phone: '13800001005', nick: '韩餐爱好者',   pwd: '123456', gender: 'male',   bio: '爱吃部队锅和烤肉' },
    { phone: '13800001006', nick: '大学城妹子',   pwd: '123456', gender: 'female', bio: '东软学生日常打卡' },
    { phone: '13800001007', nick: 'IT 宅男',      pwd: '123456', gender: 'male',   bio: '加班也要吃好' },
    { phone: '13800001008', nick: '新晋宝妈',     pwd: '123456', gender: 'female', bio: '带娃也要品质生活' }
  ];

  console.log('>> TRUNCATE + INSERT 8 users ...');
  await pool.query('TRUNCATE TABLE jjn_user');
  const saltRounds = 10;
  for (const u of testPhones) {
    const hash = await bcrypt.hash(u.pwd, saltRounds);
    await pool.query(
      `INSERT INTO jjn_user (phone, nickname, password_hash, avatar, bio, gender, review_count)
       VALUES (?, ?, ?, '', ?, ?, ?)`,
      [u.phone, u.nick, hash, u.bio, u.gender, Math.floor(Math.random() * 20)]
    );
    console.log('   +', u.phone, u.nick);
  }

  // 查一下
  const [rows] = await pool.query('SELECT id, phone, nickname, gender FROM jjn_user');
  console.log('\n>> 共', rows.length, '条用户：');
  rows.forEach(r => console.log('   ', r));

  await pool.end();
  console.log('\nDone ✅');
}

main().catch(err => {
  console.error('initUser ERR:', err);
  process.exit(1);
});
