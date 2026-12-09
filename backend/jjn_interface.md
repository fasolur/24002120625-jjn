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

## 9. 商户详情（店铺详情页调用）
- **接口路径**：`/api/shop/detail`
- **HTTP 方法**：GET
- **请求参数**：`id`（必填，正整数，商户 ID）
- **请求示例**：
  ```
  GET http://localhost:8625/api/shop/detail?id=1
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "id": 1,
      "name": "黄泥川农家全羊旅顺",
      "cover_img": "",
      "rating": 4.8,
      "avg_price": 128,
      "address": "大连市旅顺口区黄泥川村",
      "category_id": 1,
      "category_name": "美食",
      "review_count": 2013,
      "distance": "3.0km",
      "praise_rate": 96,
      "intro": "旅顺老字号农家全羊，炭火现烤",
      "business_hours": "10:30-21:30",
      "facilities": ["免费停车", "有包间", "7-10人桌"],
      "dishes": [
        { "name": "招牌全羊", "price": 118, "old_price": 222, "sold": "半年售 4000+" }
      ],
      "tags": ["必吃榜", "2026年上榜餐厅", "王熠案", "大连烤羊腿·第9名"],
      "rank_tag": "2026必吃榜",
      "score": { "taste": 4.8, "env": 4.7, "service": 4.8 },
      "phone": "0411-88888888",
      "district": "旅顺口区",
      "landmark": "地铁12号线黄泥川站",
      "walk_minutes": 13
    }
  }
  ```
- **说明**：基础字段来自 `jjn_shop` 表 LEFT JOIN `jjn_category`，扩展字段（营业时间 / 推荐菜 / 标签 / 维度评分 / 电话 / 到达方式）在控制器中 mock 返回，便于前端详情页完整渲染；后续数据库加字段可直接替换。
- **修改时间**：2026-12-09

## 10. 商户详情（2026-12-09 二版：扩展字段对齐参考图文案）
- **接口路径**：`/api/shop/detail`（GET，参数 `id`）
- **响应 data 扩展字段变更**：
  ```json
  {
    "facilities": ["收录12年", "免费停车", "有包间", "7-10人桌"],
    "dishes": [
      { "name": "【黄泥川非遗特色】暖锅", "price": 151.05, "old_price": 222, "save": "共省70.95元", "sold": "半年售4000+" },
      { "name": "【黄泥川招牌】非遗全羊", "price": 299, "old_price": 400, "save": "共省101元", "sold": "半年售900+" }
    ],
    "tags": ["必吃榜", "2026年上榜餐厅", "王牌菜", "大连烤羊腿·第9名"],
    "score": { "taste": 4.8, "env": 4.7, "service": 4.8 },
    "walk_text": "距您步行950m,需要13分钟",
    "dim_chips": ["农家菜", "高新园区"]
  }
  ```
- **变更说明**：dishes 增加 `save`（共省文案）字段；`walk_minutes` 改为 `walk_text`；tags 中"王熠案"修正为"王牌菜"；facilities 增加"收录12年"；新增 `dim_chips`（评分行右侧灰 chips）。前端 detail.html 按这些字段渲染双列套餐卡。
- **修改时间**：2026-12-09

## 11. 商户搜索
- **接口路径**：`/api/shop/search`
- **HTTP 方法**：GET
- **请求参数**：`kw`（必填，关键词）、`page`（默认1）、`size`（默认10，上限50）
- **请求示例**：
  ```
  GET http://localhost:8625/api/shop/search?kw=羊汤&page=1
  ```
- **匹配范围**：name / intro / cuisine_tag / address 四字段 LIKE 模糊匹配
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "total": 1,
      "page": 1,
      "size": 10,
      "kw": "羊汤",
      "list": [ { "id": 1, "name": "黄泥川·旅顺羊肉汤·大连地方菜（黄泥川店）", "rating": "4.8", ... } ]
    }
  }
  ```
- **修改时间**：2026-12-09

## 12. 评价列表（按商户）
- **接口路径**：`/api/review/list`
- **HTTP 方法**：GET
- **请求参数**：`shop_id`（必填，商户 ID）
- **请求示例**：
  ```
  GET http://localhost:8625/api/review/list?shop_id=1
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "total": 3,
      "list": [
        { "id": 1, "shop_id": 1, "user_name": "大连老饕", "rating": 5, "content": "羊汤真的太鲜了！...", "created_at": "2026-12-05T04:30:00.000Z" }
      ]
    }
  }
  ```
- **说明**：按 created_at 倒序；前端将 UTC 时间转本地展示
- **修改时间**：2026-12-09

## 13. 后台管理接口（全部需 token：Authorization: Bearer xxx，未登录返回 HTTP 401）
- **修改时间**：2026-12-09
- **商户**：
  | 接口 | 方法 | 参数 | 响应 |
  |---|---|---|---|
  | /api/admin/shop/list | GET | page,size,kw(名称/简介模糊) | `{code:0,data:{total,page,size,list:[商户...]}}` |
  | /api/admin/shop/add | POST | body: name*,cover_img,rating,avg_price,address,category_id,review_count,distance,praise_rate,intro | `{code:0,data:{id}}` |
  | /api/admin/shop/:id | PUT | 同上 body | `{code:0,message:"修改成功"}` |
  | /api/admin/shop/:id | DELETE | - | `{code:0,message:"删除成功"}` |
- **分类**：
  | /api/admin/category/add | POST | name*,icon,sort_order | `{code:0,data:{id}}` |
  | /api/admin/category/:id | PUT | 同上 | `{code:0}` |
  | /api/admin/category/:id | DELETE | -（商户分类置空，不级联删） | `{code:0}` |
- **用户**：
  | /api/admin/user/list | GET | page,size,kw(手机号/昵称) | `{code:0,data:{total,page,size,list:[用户...]}}`（不含 password_hash） |
  | /api/admin/user/:id | PUT | nickname*,bio,gender | `{code:0}` |
  | /api/admin/user/:id | DELETE | - | `{code:0}` |
- **统计**：
  | /api/admin/stat/overview | GET | - | `{code:0,data:{totals:{shop_total,user_total,review_total,category_total,rating_avg,price_avg},rating_dist:[{label,cnt}],category_dist:[{name,cnt}],top_hot:[{name,hot}]}}` |
- **实测记录**（2026-12-09）：无 token→401 ✓；13800001001/123456 登录→token ✓；stat 返回 16 商户/9 用户/8 评价 ✓；kw=羊 搜索 ✓；新增#17→PUT→DELETE 全链路 ✓
