# 数据库 SQL 记录（按执行顺序追加，仅凭此文件可在新机器完整重建）

## 1. 自动建库（由 POST /api/db-test 首次调用触发）
```sql
CREATE DATABASE IF NOT EXISTS `dianping`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```
- 执行时间：2026-12-05
- 执行方式：后端 POST /api/db-test 时自动执行（连接失败为 Unknown database 时触发）
- 建库后 MySQL 版本：9.0.1（localhost / root）

## 2. 分类表 jjn_category（10 条测试数据）
```sql
CREATE TABLE IF NOT EXISTS jjn_category (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(50) DEFAULT NULL COMMENT '图标 emoji/图标标识',
  sort_order INT DEFAULT 0 COMMENT '排序权重'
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
```
- 执行时间：2026-12-07

## 3. 商户表 jjn_shop（16 条大连真实商户测试数据，覆盖美食 + 景点）
```sql
CREATE TABLE IF NOT EXISTS jjn_shop (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL COMMENT '店铺名称',
  cover_img VARCHAR(500) DEFAULT NULL COMMENT '封面图 URL',
  rating DECIMAL(2,1) DEFAULT 0 COMMENT '评分（0-5）',
  avg_price INT DEFAULT 0 COMMENT '人均价格（元）',
  address VARCHAR(300) DEFAULT NULL COMMENT '地址',
  category_id INT DEFAULT NULL COMMENT '所属分类',
  review_count INT DEFAULT 0 COMMENT '点评数量',
  distance VARCHAR(20) DEFAULT NULL COMMENT '距离标签',
  praise_rate INT DEFAULT 0 COMMENT '好评率（%）',
  intro VARCHAR(300) DEFAULT NULL COMMENT '简介/推荐语',
  FOREIGN KEY (category_id) REFERENCES jjn_category(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO jjn_shop (name, cover_img, rating, avg_price, address, category_id, review_count, distance, praise_rate, intro) VALUES
('黄泥川农家全羊旅顺','',4.8,128,'大连市旅顺口区黄泥川村',1,2013,'3.0km',96,'旅顺老字号农家全羊，炭火现烤'),
('正黄旗海鲜烧烤大排档','',4.7,156,'大连市中山区民主广场附近',1,4521,'2.1km',95,'大连本地人常去的海鲜烧烤大排档'),
('品海楼（老虎滩店）','',4.9,188,'大连市中山区老虎滩海洋公园旁',1,3892,'5.6km',97,'大连海鲜头牌，老虎滩地标餐厅'),
('咸鱼饼子农家菜','',4.6,68,'大连市西岗区八一路',1,1280,'1.8km',92,'地道大连渔家菜，咸鱼饼子一绝'),
('大梁鸡架（总店）','',4.5,32,'大连市沙河口区西安路',1,5632,'1.2km',94,'大连鸡架天花板，营业到凌晨'),
('群英楼老菜','',4.8,98,'大连市中山区人民路',1,2103,'2.5km',96,'大连老菜代表，三鲜焖子必点'),
('鸣记脆皮烤鱼','',4.7,88,'大连市甘井子区华南广场',1,3420,'4.3km',95,'脆皮烤鱼开创者，香辣味招牌'),
('一锅到底家常菜','',4.4,58,'大连市高新区高新园区',1,987,'7.3km',90,'高新区人气工作餐，量大实惠'),
('发现王国主题公园','',4.9,220,'大连市金州区金石滩',3,12000,'45km',97,'大连必玩主题乐园'),
('老虎滩海洋公园','',4.8,198,'大连市中山区滨海中路',3,9800,'8km',96,'海洋动物表演+极地馆'),
('星海广场','',4.9,0,'大连市沙河口区星海湾',3,20000,'3km',98,'亚洲最大城市广场，免费开放'),
('金石滩国家旅游度假区','',4.7,150,'大连市金州区金石滩',3,5600,'48km',95,'黄金海岸+地质公园'),
('圣亚海洋世界','',4.7,148,'大连市沙河口区星海广场西侧',3,6700,'3.2km',95,'海底隧道+白鲸表演'),
('森林动物园','',4.6,120,'大连市西岗区南石道街',3,4200,'4.1km',94,'依山而建的大型动物园'),
('滨海路','',4.9,0,'大连市中山区滨海路',3,15000,'2km',98,'徒步/自驾观景首选，免费'),
('白玉山景区','',4.5,60,'大连市旅顺口区白玉山',3,1800,'42km',92,'俯瞰旅顺港全景');
```
- 执行时间：2026-12-07
- 备注：SQL 中 `FOREIGN KEY` 保证 category_id 与 jjn_category 的引用关系；实际运行时若 jjn_category 已存在，建表 SQL 会被 `CREATE TABLE IF NOT EXISTS` 跳过，仅执行 INSERT。

## 4. jjn_category.icon 由 emoji 更新为 iconfont font_class（前端图标化）
```sql
UPDATE jjn_category SET icon='meishi'               WHERE id=1;
UPDATE jjn_category SET icon='xiuxianyule'          WHERE id=2;
UPDATE jjn_category SET icon='building'             WHERE id=3;
UPDATE jjn_category SET icon='quanbufuwu-active'    WHERE id=4;
UPDATE jjn_category SET icon='dache'                WHERE id=5;
UPDATE jjn_category SET icon='a-jiudianminsu-jian'  WHERE id=6;
UPDATE jjn_category SET icon='weibiaoti-2-14'       WHERE id=7;
UPDATE jjn_category SET icon='dianying'             WHERE id=8;
UPDATE jjn_category SET icon='anmo'                 WHERE id=9;
UPDATE jjn_category SET icon='quanbufuwu-active'    WHERE id=10;
```
- 执行时间：2026-12-07
- 配套：iconfont 资源来源为四级项目目录下的 `font_5242167_zmdijgi1pwe`（本地 woff2/woff/ttf），已全部拷入 `frontend/fonts/`，无 CDN
- 执行脚本：`backend/scripts/updateCategoryIcon.js`

## 5. 第二次重排 jjn_category（按参考图 1:1 还原金刚区内容+顺序）
参考图 10 项 emoji（行1：美食/休闲玩乐/酒店民宿/景点游玩/美团外卖；行2：医疗口腔/特价团/按摩足疗/丽人美发/电影演出），不再使用 iconfont。
```sql
UPDATE jjn_category SET name='美食',     icon='🍜', sort_order=1  WHERE id=1;
UPDATE jjn_category SET name='休闲玩乐', icon='🎮', sort_order=2  WHERE id=2;
UPDATE jjn_category SET name='酒店民宿', icon='🏨', sort_order=3  WHERE id=3;
UPDATE jjn_category SET name='景点游玩', icon='🏞️', sort_order=4  WHERE id=4;
UPDATE jjn_category SET name='美团外卖', icon='🥡', sort_order=5  WHERE id=5;
UPDATE jjn_category SET name='医疗口腔', icon='🏥', sort_order=6  WHERE id=6;
UPDATE jjn_category SET name='特价团',   icon='🔥', sort_order=7  WHERE id=7;
UPDATE jjn_category SET name='按摩足疗', icon='💆', sort_order=8  WHERE id=8;
UPDATE jjn_category SET name='丽人美发', icon='💇', sort_order=9  WHERE id=9;
UPDATE jjn_category SET name='电影演出', icon='🎬', sort_order=10 WHERE id=10;
```
- 执行时间：2026-12-07
- 执行脚本：`backend/scripts/fixCategoryForRef.js`

## 6. 用户表 jjn_user（8 条测试数据，密码统一 123456 / bcrypt 加密）
```sql
CREATE TABLE IF NOT EXISTS jjn_user (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(20) NOT NULL UNIQUE COMMENT '手机号',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  password_hash VARCHAR(255) DEFAULT NULL COMMENT 'bcrypt 密码哈希（可空=验证码注册未设密码）',
  avatar VARCHAR(255) DEFAULT '' COMMENT '头像',
  bio VARCHAR(140) DEFAULT '' COMMENT '个性签名',
  gender ENUM('secret','male','female') DEFAULT 'secret',
  review_count INT DEFAULT 0 COMMENT '点评数',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 测试数据：password_hash 由后端脚本 bcrypt.hashSync('123456', 10) 生成；
-- 仅凭本 SQL 重建数据库时，密码字段可置空（走验证码登录），或用原脚本重新插入。

INSERT INTO jjn_user (phone, nickname, password_hash, avatar, bio, gender, review_count) VALUES
('13800001001','大连老饕',   '$2b$10$...','','爱吃海鲜的大连本地人','male',   17),
('13800001002','星海漫步者', '$2b$10$...','','周末去星海公园散步',   'female',  5),
('13800001003','吃货小王',   '$2b$10$...','','吃遍大连是人生目标',   'male',   12),
('13800001004','东港夜景控', '$2b$10$...','','东港水城夜景太美啦',   'female',  8),
('13800001005','韩餐爱好者', '$2b$10$...','','爱吃部队锅和烤肉',     'male',    3),
('13800001006','大学城妹子', '$2b$10$...','','东软学生日常打卡',     'female', 19),
('13800001007','IT 宅男',    '$2b$10$...','','加班也要吃好',         'male',   11),
('13800001008','新晋宝妈',   '$2b$10$...','','带娃也要品质生活',     'female',  2);
```
- 执行时间：2026-12-09
- 执行脚本：`backend/scripts/initUser.js`（会自动 bcrypt 密码）

## 7. 本次变更附带：连接池增加 allowPublicKeyRetrieval
MySQL 8 默认 `caching_sha2_password`，mysql2 连接需开启 RSA 公钥检索（仅本地开发）：
```js
// backend/src/config/db.js
allowPublicKeyRetrieval: true
```
- 修改时间：2026-12-09

## 8. 榜单对齐参考图：jjn_shop 加 cuisine_tag 列 + 美食商户数据更新
```sql
ALTER TABLE jjn_shop
  ADD COLUMN cuisine_tag VARCHAR(30) DEFAULT NULL COMMENT '菜系标签（榜单chips行）' AFTER distance;

-- 美食商户（category_id=1）改名/评分/价格/距离/点评数，保证
-- /api/shop/list?category_id=1 按 rating DESC, review_count DESC 排序 = 参考图 TOP 顺序
-- praise_rate 语义调整为"热门指数*100"（9346 = 93.46）
UPDATE jjn_shop SET name='黄泥川·旅顺羊肉汤·大连地方菜（黄泥川店）', rating=4.8, avg_price=75,  distance='489m',   review_count=7674, cuisine_tag='农家菜',   praise_rate=9346, intro='羊汤味道纯正，汤鲜肉嫩，非遗全羊' WHERE id=1;
UPDATE jjn_shop SET name='大鑫烤肉城',               rating=4.4, avg_price=65,  distance='15.3km', review_count=3521, cuisine_tag='韩式烤肉', praise_rate=8932, intro='赠送小菜丰富，肉质新鲜'           WHERE id=2;
UPDATE jjn_shop SET name='时隐茶寮（私房菜 茶 咖啡）', rating=4.4, avg_price=102, distance='19.5km', review_count=1310, cuisine_tag='私房菜',   praise_rate=8827, intro='茶点正宗美味'                     WHERE id=3;
UPDATE jjn_shop SET name='坊间老菜',                 rating=4.3, avg_price=68,  distance='5.2km',  review_count=2890, cuisine_tag='东北菜',   praise_rate=8615, intro='地道大连老菜，三鲜焖子必点'       WHERE id=4;
UPDATE jjn_shop SET name='大梁鸡架（总店）',         rating=4.2, avg_price=32,  distance='1.2km',  review_count=5632, cuisine_tag='小吃',     praise_rate=8402, intro='大连鸡架天花板，营业到凌晨'       WHERE id=5;
UPDATE jjn_shop SET name='群英楼老菜',               rating=4.2, avg_price=98,  distance='2.5km',  review_count=2103, cuisine_tag='东北菜',   praise_rate=8350, intro='大连老菜代表，三鲜焖子必点'       WHERE id=6;
UPDATE jjn_shop SET name='正黄旗海鲜烧烤大排档',     rating=4.1, avg_price=156, distance='2.1km',  review_count=4521, cuisine_tag='烧烤',     praise_rate=8211, intro='大连本地人常去的海鲜烧烤大排档'   WHERE id=7;
UPDATE jjn_shop SET name='一锅到底家常菜',           rating=4.0, avg_price=58,  distance='7.3km',  review_count=987,  cuisine_tag='家常菜',   praise_rate=8064, intro='高新区人气工作餐，量大实惠'       WHERE id=8;
```
- 执行时间：2026-12-09
- 执行脚本：`backend/scripts/updateShopsForRank.js`（列已存在时自动跳过）
- 验证输出：榜单顺序 = 黄泥川(4.8) → 大鑫烤肉城(4.4, 3521条) → 时隐茶寮(4.4, 1310条) → 坊间老菜(4.3)，与参考图 TOP01-04 一致

## 9. 点评表 jjn_review（第4个主实体，8 条测试数据）
```sql
CREATE TABLE IF NOT EXISTS jjn_review (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_id INT NOT NULL COMMENT '商户ID（jjn_shop.id）',
  user_name VARCHAR(50) NOT NULL COMMENT '评价人昵称',
  rating TINYINT DEFAULT 5 COMMENT '星级 1-5',
  content VARCHAR(500) NOT NULL COMMENT '评价内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评价时间',
  INDEX idx_shop (shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO jjn_review (shop_id, user_name, rating, content, created_at) VALUES
(1, '大连老饕',   5, '羊汤真的太鲜了！汤头浓郁，羊肉很嫩，服务员热情，下次带朋友再来。', '2026-12-05 12:30:00'),
(1, '星海漫步者', 5, '环境不错，包间很宽敞，全羊份量很足，三四个人吃得很饱。',           '2026-11-28 18:20:00'),
(1, '吃货小王',   4, '味道一如既往的好，就是饭点排队时间长，建议提前预约。',             '2026-11-20 19:05:00'),
(2, '韩餐爱好者', 4, '烤肉火候到位，小菜确实给得多，续了好几盘。',                       '2026-12-01 13:10:00'),
(3, '大学城妹子', 5, '茶点正宗美味！环境安静适合下午茶，拍照也好看。',                   '2026-11-25 15:40:00'),
(4, 'IT 宅男',    4, '三鲜焖子必点，老味道，价格实惠。',                                 '2026-11-18 12:00:00'),
(5, '新晋宝妈',   5, '鸡架一绝！深夜营业太友好了，打包回家追剧标配。',                   '2026-12-03 21:30:00'),
(7, '东港夜景控', 5, '海鲜新鲜，大排档氛围拉满，夏天来更舒服。',                         '2026-11-15 20:00:00');
```
- 执行时间：2026-12-09
- 执行脚本：`backend/scripts/initReview.js`（可重复执行，先 DELETE 再 INSERT）
- 用途：详情页评价 Tab 通过 GET /api/review/list?shop_id=xxx 读取
