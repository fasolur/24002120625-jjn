## 项目元信息
- 课程：高级网页设计 I 三级项目
- 学校：大连东软信息学院
- 后端路径：路径 A（真实后端 Node.js + Express + MySQL）
- 端：移动端（不强制响应式）
- 选题：大众点评（模仿类）
- 一人一题，不得与同班重复

---

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML5、CSS3、JavaScript（ES6+），**禁止**使用 Vue、React、jQuery、Bootstrap、任何 UI 组件库、CSS 框架、CDN 在线资源
  - 允许的本地库（下载到本地使用）：ECharts、Swiper、animate.css、iconfont 字体文件及配套 CSS
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；fonts/ 存放 iconfont 图标文件
  - 所有页面引用**同一个外部 CSS 文件**，文件名使用本人姓名全拼（jianingji.css）
  - 全部文件名与目录名使用英文，禁止汉字命名
  - 每个 HTML 页面 head 中必须设置 viewport；页面结构完整（页头、主体、页脚）
- 后端：backend/ 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8625
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry https://registry.npmmirror.com
- 后端依赖安装：npm i 包名
- 数据库：MySQL（用户名 root、密码：Root）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 **8 条**有真实业务意义的测试数据

---

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 jjn_ 开头（jjn 为「冀佳宁」拼音首字母，符合"本人姓或名拼音开头"要求）
- 所有文件名与目录名使用英文小写（如 list.html、detail.html、profile.html）
- 每个文件头部包含注释块：
  姓名：冀佳宁 | 学号：24002120625 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

---

## 前台页面清单（不少于 8 页）
所有页面文件名均为英文，结构完整（页头、主体、页脚），viewport 正确设置：
| 序号 | 页面文件 | 名称 | 层级 | 是否必选 |
|------|---------|------|------|---------|
| 1 | index.html | 首页 | 一级 | 必选 |
| 2 | list.html | 栏目/列表页 | 二级 | 必选 |
| 3 | detail.html | 内容/详情页 | 三级 | 必选（通过 URL 传参 id 加载）|
| 4 | login.html | 登录页 | — | 必选 |
| 5 | register.html | 注册页 | — | 必选 |
| 6 | profile.html | 个人中心（我的）| — | 必选 |
| 7 | search.html | 搜索结果页 | — | 自选 |
| 8 | database.html | 数据库连接测试 | — | 自选（演示用）|
- detail.html 必须通过 URL 传参加载：前端用 `location.search` 或 `URLSearchParams` 解析 id，再调用 `/api/detail?id=xxx` 接口
- 后台管理页独立规划，不计入上述 8 页

---

## 后端实体与接口
### 实体（不少于 3 个）
主实体：category（分类）、shop（店铺/商户）、review（点评/评论）、user（用户）
### 接口（不少于 5 个，须包含列表、详情、搜索）
| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 列表 | GET | /api/shop/list?page=1&size=10 | 分页列表，返回 total 与 list |
| 详情 | GET | /api/shop/detail?id=3 | 按 id 返回单条完整数据 |
| 搜索 | GET | /api/shop/search?kw=xxx&page=1 | 关键词过滤并分页 |
| 分类 | GET | /api/category/list | 分类导航 |
| 登录 | POST | /api/user/login | 返回 token 与用户信息 |
| 注册 | POST | /api/user/register | 校验用户名唯一性 |
| 新增 | POST | /api/admin/shop/add | 需携带 token |
| 修改 | PUT | /api/admin/shop/3 | 需携带 token |
| 删除 | DELETE | /api/admin/shop/3 | 需携带 token |
| 统计 | GET | /api/admin/stat/overview | 仪表盘图表数据 |
| db-test | POST | /api/db-test | 数据库连接测试（演示用）|
- 统一响应格式：`{ "code": 0, "message": "ok", "data": { ... } }`
  code=0 成功；401 未登录（后台接口返回）；其他非 0 失败
- **登录/注册接口之外的所有 /api/admin/** 路由**：必须校验 token（登录态保持），未登录返回 401，前端统一拦截跳转登录页

---

## 后台管理（3 个以上实体，全量 CRUD）
- 至少管理 shop、category、user 3 个实体（可选 review 为第 4 个）
- 每个实体：列表 + 搜索 + 分页 + 新增 + 编辑 + 删除
- 后台页面加载时校验 token，未登录跳转 login.html
- 必须有仪表盘页面（dashboard.html），图表数据来自 /api/admin/stat/overview，**禁止写死**

---

## 静态资源与图标
- 所有图片、图标、字体**全部本地**放在 frontend/images/、frontend/fonts/ 下
- 禁止使用 CDN 在线资源，禁止带文字的截图充当页面图片，页面文字一律用 HTML + CSS
- iconfont 自定义图标**不少于 3 处**

---

## 交互与动效
### JavaScript 效果（不少于 6 个，至少覆盖其中 3 种）
轮播图、tab 选项卡、滚动监听、本地存储、表单校验、搜索过滤、返回顶部、瀑布流等
### 动画（不少于 3 处，canvas / transition / animation 至少覆盖 2 种）
- canvas 粒子动画（首页背景）
- transition 卡片悬停反馈
- animation 轮播指示点 / 滚动数字

---

## 登录与鉴权
- 登录成功后 token 存入 localStorage 或 sessionStorage，刷新页面仍保持登录
- 后续请求在请求头携带 token（`Authorization: Bearer xxx`）
- 后端校验失败返回 401，前端统一拦截跳转 login.html
- 密码加密存储（bcrypt 或 md5）或图形验证码，至少实现 1 项

---

## 记录文件（一律追加写入，禁止覆盖已有内容）
- **jijianing_prompt.md**（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称 | 产出与修改；**不少于 10 条**（评分项 15 有硬要求）
- **backend/jjn_interface.md**：每次创建或修改接口后追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- **backend/jjn_database.md**：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "message": "提示信息", "data": {...} }`

---

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口
- 文件名包含 detail 的页面除外（按指导书 detail.html 已独立规划）
- 列表页使用 Flex/Grid 布局；detail.html 通过 URL 传参按 id 加载，详情内容必须**多于**列表项展示内容
- 布局使用 Flex/Grid + 相对单位；移动端禁止 float

---

## Git 与提交规范
- 使用 Git 管理版本，提交次数**不少于 3 次**（建议每完成一个功能提交一次，commit message 使用 feat / fix / docs / chore 前缀）
- 禁止一次性 push；推送到 GitHub 或 Gitee 并设为公开
- .gitignore 必须排除 node_modules/、.env、.DS_Store、Thumbs.db

---

## 禁止清单
- ❌ Vue / React / jQuery / Bootstrap / 任何 UI 组件库
- ❌ 任何 CDN 在线资源（CSS、JS、图标、字体都必须本地）
- ❌ 带文字的截图充当页面图片
- ❌ 汉字文件名或目录名
- ❌ 在代码或 AGENTS.md 中写死数据库密码

---

## 交付物清单（全部完成后提交）
1. 学号-姓名.zip：前后端源码（不含 node_modules、不含 .env）
2. README.md：项目概况 + 技术架构 + 本地运行步骤
3. AGENTS.md：本文件（项目规则）
4. jijianing_prompt.md：提示词记录 ≥ 10 条
5. backend/jjn_interface.md：接口文档（请求 + 响应示例）
6. backend/jjn_database.md：建表 SQL + 测试数据（可单独导出 .sql）
7. 学号-姓名.mp4：演示视频 1–3 分钟（本人出镜或语音讲解）
8. 学号-姓名.pdf / .docx：项目报告
9. Git/Gitee 公开仓库链接（写入 README 和报告）
