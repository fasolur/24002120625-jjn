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
