# 大众点评 · 三级项目

- **姓名**：冀佳宁
- **学号**：24002120625
- **项目类别**：模仿
- **课程**：高级网页设计

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（`frontend/`，无第三方库、框架、CDN）
- 后端：Node.js + Express（`backend/`，RESTful + MVC 风格）
- 数据库：MySQL（用户名 root，密码 Root）
- 端口：后端固定 `8625`，所有接口以 `/api/` 为前缀

## 目录结构

```
sanjixiangmu/
├── frontend/              # 前端静态资源
│   ├── css/
│   ├── js/
│   ├── fonts/
│   ├── images/
│   └── index.html         # 首页（项目信息 + 页面导航）
├── backend/               # 后端
│   ├── src/
│   │   ├── app.js         # 入口（端口 8625、cors、托管 frontend）
│   │   ├── routes/        # 路由层
│   │   ├── controllers/   # 控制器层
│   │   ├── models/        # 模型层
│   │   └── config/        # 配置（数据库连接池等）
│   ├── .env               # 数据库凭据（不提交）
│   └── package.json
├── AGENTS.md              # 项目规则
├── .gitignore
└── readme.md
```

## 启动方式

```bash
# 1. 安装后端依赖
cd backend
npm config set registry https://registry.npmmirror.com
npm i

# 2. 启动后端（同时托管前端静态资源）
npm start

# 3. 浏览器访问
# http://localhost:8625
```

健康检查接口：`GET http://localhost:8625/api/health`
