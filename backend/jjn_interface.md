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
