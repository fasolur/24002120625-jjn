# 接口记录（一律追加，禁止覆盖）

## 1. 健康检查
- **接口路径**：`/api/health`
- **HTTP 方法**：GET
- **请求参数**：无
- **请求示例**：
  ```
  GET http://localhost:8625/api/health
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "msg": "success",
    "data": {
      "status": "ok",
      "service": "dianping-backend",
      "time": "2026-12-04T00:00:00.000Z"
    }
  }
  ```
- **修改时间**：2026-12-04

## 2. 数据库连接测试
- **接口路径**：`/api/db-test`
- **HTTP 方法**：POST
- **请求参数**：`{ "username": "string", "password": "string" }`（可选；后端 `.env` 的 `DB_USER/DB_PASSWORD` 会作为默认值）
- **请求示例**：
  ```
  POST http://localhost:8625/api/db-test
  Content-Type: application/json

  { "username": "root", "password": "Root" }
  ```
- **响应格式（成功）**：
  ```json
  {
    "code": 0,
    "msg": "数据库连接成功",
    "data": {
      "version": "9.0.1",
      "host": "localhost",
      "user": "root",
      "database": "dianping"
    }
  }
  ```
- **响应格式（失败）**：
  ```json
  {
    "code": 1,
    "msg": "数据库连接失败：Access denied for user ...",
    "data": null
  }
  ```
- **后端额外处理**：mysql2 连接加 `allowPublicKeyRetrieval: true` 兼容 MySQL 8+ caching_sha2_password；首次调用若目标库不存在，自动执行 `CREATE DATABASE IF NOT EXISTS dianping` 后重试。
- **修改时间**：2026-12-05

## 3. 分类列表
- **接口路径**：`/api/category/list`
- **HTTP 方法**：GET
- **请求参数**：无
- **请求示例**：
  ```
  GET http://localhost:8625/api/category/list
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "total": 10,
      "list": [
        { "id": 1, "name": "美食", "icon": "🍜", "sort_order": 1 }
      ]
    }
  }
  ```
- **修改时间**：2026-12-07

## 4. 商户列表（分页 + 可选分类筛选）
- **接口路径**：`/api/shop/list`
- **HTTP 方法**：GET
- **请求参数**：
  | 参数 | 类型 | 必选 | 默认 | 说明 |
  |---|---|---|---|---|
  | page | int | 否 | 1 | 页码 |
  | size | int | 否 | 10 | 每页条数（最大 50）|
  | category_id | int | 否 | — | 分类 ID，过滤指定分类 |
- **请求示例**：
  ```
  GET http://localhost:8625/api/shop/list?page=1&size=5
  GET http://localhost:8625/api/shop/list?page=1&size=5&category_id=1
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "total": 16,
      "page": 1,
      "size": 5,
      "list": [
        {
          "id": 11,
          "name": "星海广场",
          "cover_img": "",
          "rating": "4.9",
          "avg_price": 0,
          "address": "大连市沙河口区星海湾",
          "category_id": 3,
          "review_count": 20000,
          "distance": "3km",
          "praise_rate": 98,
          "intro": "亚洲最大城市广场，免费开放",
          "category_name": "景点游玩"
        }
      ]
    }
  }
  ```
- **修改时间**：2026-12-07
