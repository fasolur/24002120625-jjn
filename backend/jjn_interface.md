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

## 5. 发送验证码（用户）
- **接口路径**：`/api/user/send-code`
- **HTTP 方法**：POST
- **请求参数（JSON body）**：
  | 字段 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | phone | string | ✅ | 11 位中国大陆手机号（正则 `/^1[3-9]\d{9}$/`） |
- **请求示例**：
  ```json
  { "phone": "13800001001" }
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "验证码已发送",
    "data": { "expireIn": 300 }
  }
  ```
  > 验证码存服务端内存（进程重启清空），5 分钟有效，60s 内不可重发
- **修改时间**：2026-12-09

## 6. 注册（验证码注册）
- **接口路径**：`/api/user/register`
- **HTTP 方法**：POST
- **请求参数（JSON body）**：
  | 字段 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | phone | string | ✅ | 11 位手机号 |
  | code | string | ✅ | 6 位验证码 |
  | type | string | ✅ | 固定传 `code` |
  | nickname | string | ❌ | 最长 20；不传则自动生成 `点评用户`+手机尾4 |
- **请求示例**：
  ```json
  { "phone": "13800001099", "code": "123456", "type": "code" }
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "注册成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIs...",
      "user": {
        "id": 9,
        "phone": "13800001099",
        "nickname": "点评用户1099",
        "avatar": "",
        "bio": "",
        "gender": "secret",
        "review_count": 0,
        "created_at": "2026-12-09T05:47:34.000Z",
        "updated_at": "2026-12-09T05:47:34.000Z"
      }
    }
  }
  ```
  > `user` 对象已剔除 `password_hash`
- **修改时间**：2026-12-09

## 7. 登录（密码 / 验证码 / 一键登录）
- **接口路径**：`/api/user/login`
- **HTTP 方法**：POST
- **请求参数（JSON body）**：
  | 字段 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | phone | string | ✅ | 11 位手机号 |
  | type | string | ✅ | `pwd` 密码登录 / `code` 验证码登录 / `oneclick` 一键登录 |
  | password | string | pwd 必填 | 6-20 位明文密码 |
  | code | string | code 必填 | 6 位验证码 |
- **请求示例（密码登录）**：
  ```json
  { "phone": "13800001001", "password": "123456", "type": "pwd" }
  ```
- **请求示例（一键登录 / 自动注册）**：
  ```json
  { "phone": "18033233323", "type": "oneclick" }
  ```
- **响应格式**（成功）：与注册接口一致，返回 `token` + `user` 对象
- **失败响应示例**：
  ```json
  { "code": 1, "message": "密码错误", "data": null }
  ```
  常见错误码：`code=1` 参数/业务错误、`code=2` 重发冷却中
- **修改时间**：2026-12-09

## 8. 获取当前用户信息（需 token）
- **接口路径**：`/api/user/me`
- **HTTP 方法**：GET
- **鉴权**：请求头 `Authorization: Bearer <token>`，未登录返回 HTTP 401 + `{"code":401,...}`
- **请求示例**：
  ```
  GET http://localhost:8625/api/user/me
  Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
  ```
- **响应格式**：
  ```json
  { "code": 0, "message": "ok", "data": { "user": { "id": 1, ... } } }
  ```
- **修改时间**：2026-12-09
