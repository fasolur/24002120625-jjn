# 提示词记录（一律追加，禁止覆盖）

## 2026-12-04
- **大模型**：Trae
- **提示词全文**：
> 在当前项目根目录创建 AGENTS.md，写入以下规则。
>
> ## 项目结构与技术栈
> - 前端：frontend/ 目录
>   - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
>   - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；fonts/ 存放 iconfont 图标文件（如果有）
> - 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，所有接口以 /api/ 为前缀，端口固定为 8625
> - 使用 express.static 托管 frontend/ 静态资源目录。
> - 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
> - 后端依赖安装：预先将 npm 源切换为国内镜像：npm config set registry https://registry.npmmirror.com
> - 后端依赖安装： npm i 包名
> - 数据库：MySQL（用户名 root、密码：Root）
> - 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
> - 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据
>
> ## 命名与注释
> - CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 jjn_ 开头
> - 每个文件头部包含注释块：姓名：冀佳宁 | 学号：24002120625 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
>
> ## 记录文件（一律追加写入，禁止覆盖已有内容）
> - jijianing_prompt.md（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
> - backend/jjn_interface.md：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
> - backend/jjn_database.md：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
> - 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，code=0 表示成功，非 0 表示失败
>
> ## 前端约定
> - 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
> - 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；文件名包含 detail 的页面除外

---

## 2026-12-04
- **大模型**：Trae
- **提示词全文**：
> 请初始化本项目：
> 1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
> 3、创建前端首页 index.html，包括姓名冀佳宁、学号24002120625、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号、姓名。

---

## 2026-12-04
- **大模型**：Trae
- **提示词全文**：
> 创建运行后台的 bat 文件，放在项目根目录：
> 1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
> 2、使用 chcp 65001 避免中文日志乱码；
> 3、启动命令与 package.json 中的脚本保持一致；
> 4、结尾加 pause，出错时窗口不关闭。

---

## 2026-12-05
- **大模型**：Trae
- **提示词全文**：
> 在 frontend/ 下创建 database.html：
> 1、页面有用户名、密码两个输入框，默认用户名 root，密码默认Root，一个"测试连接"按钮；
> 2、点击后调用后端接口 /api/db-test，把用户名密码发给后端；
> 3、后端用 mysql2 尝试连接 MySQL，成功返回 { code:0, msg:"数据库连接成功", data:{ 数据库版本 } }，失败返回 code 非 0 和错误信息；
> 4、前端把结果显示在页面上：成功用绿色，失败用红色，同时在控制台输出；
> 5、数据库凭据从 backend/.env 读取，不要写死在代码里；
> 6、完成后在 frontend/index.html 加上本页面的超链接入口。

---

## 2026-12-07
- **大模型**：Trae
- **提示词全文**：
> 参考我发的截图（大众点评美食频道页），一比一还原成 frontend/index.html（首页，移动端）。
> 1、建表 jjn_category（id、name、icon）、jjn_shop（id、name、cover_img、rating、avg_price、address、category_id、review_count），各插入 8 条大连真实商户/分类测试数据；
> 2、后端提供 GET /api/category/list、GET /api/shop/list?page=1&size=10，端口 8625，统一返回 {code, message, data}；
> 3、页面结构（对照截图）：顶部定位+搜索框 → 分类金刚区（美食/休闲玩乐/景点游玩/特价团/打车/酒店民宿/丽人美发/电影演出/按摩足疗/全部服务，横向两行）→ 三张榜单卡片（必吃榜/必玩榜/必住榜）→ 下方商户瀑布流卡片（大图+名称+评分+人均+好评率+距离标签）；
> 4、CSS 全部写进 frontend/css/jianingji.css，类名以 jjn_ 开头；head 设 viewport，页面含页头/主体/页脚；
> 5、用 fetch 拉数据渲染，结果 console.log 输出；图片放 frontend/images/ 本地，加载失败显示占位色块；
> 6、建表 SQL 追加进 backend/jjn_database.md，接口信息追加进 backend/jjn_interface.md，本条提示词追加进 jijianing_prompt.md（只追加，不覆盖已有内容）；
> 7、做完提醒我 git commit（feat 前缀）。
- **产出与修改**：
  - 后端：`jjn_category`（10 条大连分类）+ `jjn_shop`（16 条大连真实商户，美食/景点各 ≥8）；接口 `/api/category/list`、`/api/shop/list`（分页，可选 category_id 筛选）
  - 前端：`frontend/index.html`（按截图 1:1 还原顶部定位搜索 → 10 宫格金刚区 → 榜单 Banner → 商户瀑布流 → 底部 TabBar）、`frontend/css/jianingji.css`（全部样式，类名 jjn_ 前缀）、`frontend/js/jjn_index.js`（fetch 渲染金刚区与瀑布流，console.log 输出）
  - 记录：追加 `backend/jjn_database.md`（2 个建表 + INSERT）、`backend/jjn_interface.md`（2 个新接口）、`jijianing_prompt.md`（本条）
  - 冒烟测试：两个接口均返回 `code:0`，MySQL 9.0.1，自动建库 dianping 已存在

---

## 2026-12-07（续）
- **大模型**：Trae
- **提示词全文**：
> 参考我发的截图（大众点评美食频道页），一比一还原成 frontend/index.html（首页，移动端）。
> 现在差别太大了，没有做到一比一还原，请修正。
- **产出与修改**（第二次对齐参考图，修正前版偏差）：
  - **金刚区**：恢复 emoji 渲染（参考图原始就是 emoji 🍜🎮🏨🏞️🥡 行1 / 🏥🔥💆💇🎬 行2），放弃之前错误引入的 iconfont 图标；数据库 jjn_category.icon 从 iconfont font_class 改回 emoji + 正确分类名/顺序（去掉"打车""全部服务"，新增"美团外卖""医疗口腔"）
  - **榜单 Banner**：从 3 个（必吃+必玩+必住）改为参考图真实的 2 个（必吃红 / 必玩绿），右侧免费试卡保留
  - **主色调**：从错误的橙色体系（#ff6a00）改为参考图真实的红(#ff4d4d)+黄(#ffd100)体系；Header Tab active 改黑色加粗（不是橙色）
  - **商户区重做**：原来错误理解为"2 列瀑布流商户大图卡"，实际参考图是「榜单条（五常地锅炖）+ 免费试套餐卡 + 2 条用户点评帖」的社区内容流结构；前端改为 mock 渲染真实内容（因原 shop 表接口结构不匹配社区流）
  - **其他**：得金币条移到 header 内部白色区域（参考图位置），底部 TabBar "+" 按钮改红色
  - 文件改动：`frontend/index.html`（Banner/结构）、`frontend/css/jianingji.css`（整套重写）、`frontend/js/jjn_index.js`（金刚区 emoji + 社区流 mock）、`backend/scripts/fixCategoryForRef.js`（一次性 category 重排）

---

## 2026-12-09
- **大模型**：Trae
- **提示词全文**：
> 接下来还原这个页面（附件 c3ce1bd2ad0cf3c3c1312f92583d008e_origin(1).jpg，大众点评风格的搜索页：顶部返回 + 搜索框、搜索发现双列、点评热点 12 条榜单 + 热度值）。
- **产出与修改**：
  - 新建 `frontend/search.html`：按参考图 1:1 还原，结构为 返回箭头 + 搜索框（含相机图标、搜索按钮） → 搜索历史（localStorage） → 搜索发现（2 列关键词） → 点评热点（浅红渐变头 + 12 条榜单，前 3 序号彩色大字体） → 返回顶部按钮 → 页脚
  - 追加 `frontend/css/jianingji.css` 搜索页专用样式：`jjn_search_*` 前缀，含 `@keyframes jjn_spin_once` 动画（换一换 ⟳ 旋转）、scroll 下返回顶部淡入淡出、focus-within 搜索框高亮
  - 新建 `frontend/js/jjn_search.js`：表单校验 + localStorage 搜索历史（去重，最多 10 条） + 搜索发现「换一换」（Fisher-Yates 随机） + 12 条参考图原文榜单渲染 + `scroll` 监听 + 返回顶部 + 轻量 Toast 提示
  - 修改 `frontend/index.html`：search 入口去掉 `jjn_sk_link_disabled`，描述改为「按移动端截图 1:1 还原（搜索发现 + 点评热点 + 本地历史）」

---

## 2026-12-09（续）
- **大模型**：Trae
- **提示词全文**：
> 登录页和注册页 是这两个吧 是的话就做这两个（附件两张参考图：第一张一键登录页 + 第二张手机号登录/注册页）
- **产出与修改**：
  - 新建 `frontend/login.html`：一键登录页（大众点评 logo + "发现好去处" slogan + 手机号展示 + 本机号码一键登录按钮 + 微信登录按钮 + 协议勾选 + 其他登录方式/登录遇到问题 页脚）
  - 新建 `frontend/register.html`：手机号登录/注册页（返回箭头 + 标题 + 中国+86 + 手机号输入 + 验证码/密码 双模式切换 + 60s 倒计时 + 协议勾选 + Toast 轻提示）
  - 追加 `frontend/css/jianingji.css` 登录注册页全套样式（`jjn_login_*` / `jjn_register_*` / `jjn_btn_*` / `jjn_form_*` 前缀，主色品牌橙 `#ff6a3d`，含 `@keyframes jjn_logo_fadein` / `jjn_fadein_up` 动画、自定义圆形勾选框、Toast）
  - 新建 `frontend/js/jjn_login.js`：协议校验 + 一键登录/微信登录（调用 `/api/user/login`，token 存 localStorage，登录成功跳 home.html）
  - 新建 `frontend/js/jjn_register.js`：手机号正则校验、验证码位数校验、密码长度校验、协议勾选校验、获取验证码 60s 倒计时、密码可见性切换、验证码登录/密码登录 双模式切换、统一 Toast、后端接口调用框架（`/api/user/register` + `/api/user/login` + `/api/user/send-code`，send-code 暂未实现时自动降级）
  - 修改 `frontend/index.html`：login.html / register.html 两个入口去掉 `jjn_sk_link_disabled`，更新描述文案

---

## 2026-12-09（续 · 后端补全）
- **大模型**：Trae
- **提示词全文**：
> 你做的这些符合规则 的话 就补上
- **产出与修改**（后端 user 模块，配合刚才的登录注册页）：
  - 安装依赖：`npm i bcrypt jsonwebtoken`（bcrypt 6.0.0 + jsonwebtoken）
  - 新建 `backend/src/utils/jwt.js`：签发 + `jjn_auth` 中间件，固定 secret 7 天有效期
  - 新建 `backend/src/controllers/user.js`：send-code / register / login（pwd/code/oneclick 三模式）/ me，统一剔除 `password_hash`，验证码存内存 5 分钟 + 60s 重发冷却
  - 新建 `backend/src/routes/user.js`：挂载 4 个路由，`/api/user/me` 需 token
  - 修改 `backend/src/routes/index.js`：追加 `jjn_userRouter`
  - 新建 `backend/scripts/initUser.js`：建 `jjn_user` 表 + 插入 8 条真实业务测试用户（密码统一 123456，bcrypt 加密）
  - 修改 `backend/src/config/db.js`：mysql2 连接加 `allowPublicKeyRetrieval: true` 兼容 MySQL 8 `caching_sha2_password`
  - 验证：`/api/user/login`（pwd 123456）✅ 返回 token + user；`/api/user/send-code` ✅ 返回 0；`/api/user/login` oneclick ✅ 自动注册新用户
  - 追加 `backend/jjn_interface.md`：接口 5-8（send-code / register / login / me）
  - 追加 `backend/jjn_database.md`：jjn_user 建表 SQL + 8 条测试数据
  - 追加本文件（jijianing_prompt.md）本条
