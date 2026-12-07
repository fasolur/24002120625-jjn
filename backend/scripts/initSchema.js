/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 一次性建表 + 测试数据脚本：jjn_category、jjn_shop
 * 直接运行：node scripts/initSchema.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const path = require('path');
const mysql = require('mysql2/promise');

async function jjn_main() {
  const jjn_conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  });

  const jjn_sql = `
CREATE TABLE IF NOT EXISTS jjn_category (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(50) DEFAULT NULL COMMENT '图标 emoji/图标标识',
  sort_order INT DEFAULT 0 COMMENT '排序权重'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jjn_shop (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL COMMENT '店铺名称',
  cover_img VARCHAR(500) DEFAULT NULL COMMENT '封面图 URL',
  rating DECIMAL(2,1) DEFAULT 0 COMMENT '评分（0-5）',
  avg_price INT DEFAULT 0 COMMENT '人均价格（元）',
  address VARCHAR(300) DEFAULT NULL COMMENT '地址',
  category_id INT DEFAULT NULL COMMENT '所属分类',
  review_count INT DEFAULT 0 COMMENT '点评数量',
  distance VARCHAR(20) DEFAULT NULL COMMENT '距离标签（如 2.3km）',
  praise_rate INT DEFAULT 0 COMMENT '好评率（%）',
  intro VARCHAR(300) DEFAULT NULL COMMENT '简介/推荐语',
  FOREIGN KEY (category_id) REFERENCES jjn_category(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO jjn_category (name, icon, sort_order) VALUES
('美食','🍜',1),
('休闲玩乐','🎮',2),
('景点游玩','🏞️',3),
('特价团','🎟️',4),
('打车','🚕',5),
('酒店民宿','🏨',6),
('丽人美发','💇',7),
('电影演出','🎬',8),
('按摩足疗','💆',9),
('全部服务','🔍',10);

INSERT INTO jjn_shop (name, cover_img, rating, avg_price, address, category_id, review_count, distance, praise_rate, intro) VALUES
('黄泥川农家全羊旅顺','','4.8',128,'大连市旅顺口区黄泥川村',1,2013,'3.0km',96,'旅顺老字号农家全羊，炭火现烤'),
('正黄旗海鲜烧烤大排档','','4.7',156,'大连市中山区民主广场附近',1,4521,'2.1km',95,'大连本地人常去的海鲜烧烤大排档'),
('品海楼（老虎滩店）','','4.9',188,'大连市中山区老虎滩海洋公园旁',1,3892,'5.6km',97,'大连海鲜头牌，老虎滩地标餐厅'),
('咸鱼饼子农家菜','','4.6',68,'大连市西岗区八一路',1,1280,'1.8km',92,'地道大连渔家菜，咸鱼饼子一绝'),
('大梁鸡架（总店）','','4.5',32,'大连市沙河口区西安路',1,5632,'1.2km',94,'大连鸡架天花板，营业到凌晨'),
('群英楼老菜','','4.8',98,'大连市中山区人民路',1,2103,'2.5km',96,'大连老菜代表，三鲜焖子必点'),
('鸣记脆皮烤鱼','','4.7',88,'大连市甘井子区华南广场',1,3420,'4.3km',95,'脆皮烤鱼开创者，香辣味招牌'),
('一锅到底家常菜','','4.4',58,'大连市高新区高新园区',1,987,'7.3km',90,'高新区人气工作餐，量大实惠'),
('发现王国主题公园','','4.9',220,'大连市金州区金石滩',3,12000,'45km',97,'大连必玩主题乐园'),
('老虎滩海洋公园','','4.8',198,'大连市中山区滨海中路',3,9800,'8km',96,'海洋动物表演+极地馆'),
('星海广场','','4.9',0,'大连市沙河口区星海湾',3,20000,'3km',98,'亚洲最大城市广场，免费开放'),
('金石滩国家旅游度假区','','4.7',150,'大连市金州区金石滩',3,5600,'48km',95,'黄金海岸+地质公园'),
('圣亚海洋世界','','4.7',148,'大连市沙河口区星海广场西侧',3,6700,'3.2km',95,'海底隧道+白鲸表演'),
('森林动物园','','4.6',120,'大连市西岗区南石道街',3,4200,'4.1km',94,'依山而建的大型动物园'),
('滨海路','','4.9',0,'大连市中山区滨海路',3,15000,'2km',98,'徒步/自驾观景首选，免费'),
('白玉山景区','','4.5',60,'大连市旅顺口区白玉山',3,1800,'42km',92,'俯瞰旅顺港全景');
  `;

  const [jjn_res] = await jjn_conn.query(jjn_sql);
  console.log('Schema init OK');
  await jjn_conn.end();
}

jjn_main().catch(err => { console.error(err); process.exit(1); });
