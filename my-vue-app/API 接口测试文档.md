# 健康预警中心 API 接口测试文档

## 接口列表

### 1. 获取预警列表（分页）
**接口**: `GET /api/alert/list`

**参数说明**:
| 参数名   | 类型    | 必填 | 说明                           | 示例值 |
| -------- | ------- | ---- | ------------------------------ | ------ |
| userId   | integer | 否   | 用户ID                         | 1001   |
| severity | string  | 否   | 严重程度：低/中/高/紧急        | 高     |
| handled  | integer | 否   | 是否已处理：0=未处理，1=已处理 | 0      |
| isRead   | integer | 否   | 是否已读：0=未读，1=已读       | 0      |
| pageNum  | integer | 否   | 页码，默认1                    | 1      |
| pageSize | integer | 否   | 每页数量，默认10               | 10     |

**请求示例**:
```http
GET /api/alert/list?userId=1001&severity=高&handled=0&isRead=0&pageNum=1&pageSize=10
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 25,
    "list": [
      {
        "id": 1,
        "userId": 1001,
        "alertType": "心率过高",
        "severity": "紧急",
        "triggerValue": "{\"heartRate\": 150, \"time\": \"2023-10-01 14:30:00\"}",
        "message": "患者心率异常升高，达到150次/分钟",
        "isRead": 0,
        "handled": 0,
        "sourceTable": "vital_signs",
        "sourceId": 123,
        "createdTime": "2023-10-01T14:30:00.000+00:00"
      },
      {
        "id": 2,
        "userId": 1001,
        "alertType": "血压异常",
        "severity": "高",
        "triggerValue": "{\"systolic\": 180, \"diastolic\": 110, \"time\": \"2023-10-01 10:15:00\"}",
        "message": "患者血压异常：180/110 mmHg",
        "isRead": 1,
        "handled": 1,
        "sourceTable": "vital_signs",
        "sourceId": 124,
        "createdTime": "2023-10-01T10:15:00.000+00:00"
      }
    ]
  }
}
```

### 2. 根据ID获取预警详情
**接口**: `GET /api/alert/detail/{id}`

**路径参数**:
| 参数名 | 类型    | 必填 | 说明       | 示例值 |
| ------ | ------- | ---- | ---------- | ------ |
| id     | integer | 是   | 预警记录ID | 1      |

**请求示例**:
```http
GET /api/alert/detail/1
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "userId": 1001,
    "alertType": "心率过高",
    "severity": "紧急",
    "triggerValue": "{\"heartRate\": 150, \"time\": \"2023-10-01 14:30:00\"}",
    "message": "患者心率异常升高，达到150次/分钟",
    "isRead": 0,
    "handled": 0,
    "sourceTable": "vital_signs",
    "sourceId": 123,
    "createdTime": "2023-10-01T14:30:00.000+00:00"
  }
}
```

### 3. 获取未读预警数量
**接口**: `GET /api/alert/unread/count`

**查询参数**:
| 参数名 | 类型    | 必填 | 说明                       | 示例值 |
| ------ | ------- | ---- | -------------------------- | ------ |
| userId | integer | 否   | 用户ID（不传则查所有用户） | 1001   |

**请求示例**:
```http
GET /api/alert/unread/count?userId=1001
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": 5
}
```

### 4. 标记预警为已读
**接口**: `PUT /api/alert/read/{id}`

**路径参数**:
| 参数名 | 类型    | 必填 | 说明       | 示例值 |
| ------ | ------- | ---- | ---------- | ------ |
| id     | integer | 是   | 预警记录ID | 1      |

**请求示例**:
```http
PUT /api/alert/read/1
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": "标记成功"
}
```

### 5. 标记预警为已处理
**接口**: `PUT /api/alert/handle/{id}`

**路径参数**:
| 参数名 | 类型    | 必填 | 说明       | 示例值 |
| ------ | ------- | ---- | ---------- | ------ |
| id     | integer | 是   | 预警记录ID | 1      |

**请求示例**:
```http
PUT /api/alert/handle/1
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": "处理成功"
}
```

### 6. 删除单条预警记录
**接口**: `DELETE /api/alert/delete/{id}`

**路径参数**:
| 参数名 | 类型    | 必填 | 说明       | 示例值 |
| ------ | ------- | ---- | ---------- | ------ |
| id     | integer | 是   | 预警记录ID | 1      |

**请求示例**:
```http
DELETE /api/alert/delete/1
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": "删除成功"
}
```

### 7. 批量删除预警记录
**接口**: `DELETE /api/alert/delete/batch`

**请求体参数**:
```json
{
  "ids": [1, 2, 3, 4, 5]
}
```

**请求示例**:
```http
DELETE /api/alert/delete/batch
Content-Type: application/json

{
  "ids": [1, 2, 3]
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": "成功删除 3 条记录"
}
```

## 接口响应通用格式
所有接口返回统一的 `Result` 格式：
```json
{
  "code": 200,       // 状态码：200=成功，其他=失败
  "message": "success", // 响应消息
  "data": {}         // 响应数据，类型根据接口不同而变化
}
```

## 错误示例
```json
{
  "code": 500,
  "message": "删除失败，可能记录不存在",
  "data": null
}
```

```json
{
  "code": 400,
  "message": "请选择要删除的预警记录",
  "data": null
}
```

# 运动管理 API 接口测试文档

## 1. 接口概述

| 项目     | 说明                            |
| -------- | ------------------------------- |
| 基础URL  | `http://{host}:{port}/exercise` |
| 协议     | HTTP/HTTPS                      |
| 数据格式 | JSON                            |
| 认证方式 | Bearer Token (根据实际系统添加) |
| 版本     | v1.0                            |

## 2. 公共响应结构

```json
{
    "code": 200,
    "message": "success",
    "data": {},
    "timestamp": 1700000000000
}
```

响应码说明：
- 200: 成功
- 400: 参数错误
- 404: 资源不存在
- 500: 服务器内部错误

## 3. 接口列表

### 3.1. 获取运动记录列表（分页）

**接口说明**：分页查询运动记录，支持多条件筛选

**请求方式**：`GET`

**接口地址**：`/exercise/list`

**请求参数**：

| 参数名    | 类型    | 是否必须 | 默认值 | 说明                                |
| --------- | ------- | -------- | ------ | ----------------------------------- |
| userId    | Integer | 否       | -      | 用户ID                              |
| query     | String  | 否       | -      | 运动类型过滤（模糊查询）            |
| startTime | Date    | 否       | -      | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime   | Date    | 否       | -      | 结束时间，格式：yyyy-MM-dd HH:mm:ss |
| pageNum   | Integer | 否       | 1      | 页码                                |
| pageSize  | Integer | 否       | 10     | 每页数量                            |

**请求示例**：
```bash
GET /exercise/list?userId=1001&pageNum=1&pageSize=10&startTime=2024-01-01 00:00:00&endTime=2024-01-31 23:59:59
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": {
        "total": 28,
        "list": [
            {
                "id": 1,
                "userId": 1001,
                "exerciseType": "跑步",
                "duration": 30,
                "intensity": "中",
                "caloriesBurned": 250,
                "startTime": "2024-01-15 07:30:00",
                "endTime": "2024-01-15 08:00:00",
                "distance": 5.2,
                "heartRateAvg": 130,
                "notes": "晨跑，状态不错",
                "createTime": "2024-01-15 08:05:12",
                "updateTime": "2024-01-15 08:05:12"
            },
            {
                "id": 2,
                "userId": 1001,
                "exerciseType": "游泳",
                "duration": 45,
                "intensity": "高",
                "caloriesBurned": 350,
                "startTime": "2024-01-14 18:00:00",
                "endTime": "2024-01-14 18:45:00",
                "distance": 1.5,
                "heartRateAvg": 140,
                "notes": "自由泳1000米",
                "createTime": "2024-01-14 19:02:33",
                "updateTime": "2024-01-14 19:02:33"
            }
        ]
    },
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常分页查询：`GET /exercise/list?pageNum=1&pageSize=10`
2. 按用户查询：`GET /exercise/list?userId=1001`
3. 按运动类型模糊查询：`GET /exercise/list?query=跑步`
4. 按时间范围查询：`GET /exercise/list?startTime=2024-01-01 00:00:00&endTime=2024-01-31 23:59:59`
5. 组合条件查询：`GET /exercise/list?userId=1001&query=跑&startTime=2024-01-01 00:00:00`

### 3.2. 添加运动记录

**接口说明**：添加一条新的运动记录

**请求方式**：`POST`

**接口地址**：`/exercise/add`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "userId": 1001,
    "exerciseType": "跑步",
    "duration": 30,
    "intensity": "中",
    "caloriesBurned": 250,
    "startTime": "2024-01-15 07:30:00",
    "endTime": "2024-01-15 08:00:00",
    "distance": 5.2,
    "heartRateAvg": 130,
    "notes": "晨跑，状态不错"
}
```

**成功响应**：
```json
{
    "code": 200,
    "message": "运动记录添加成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "用户ID不能为空",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常添加：使用完整数据
2. 缺少必要字段：`{"exerciseType": "跑步", "duration": 30}`
3. 数据类型错误：`{"userId": "abc", "duration": "thirty"}`
4. 时间逻辑错误：endTime早于startTime
5. 边界值测试：
   - duration=0
   - duration=9999（极大值）
   - caloriesBurned=-1（负数）
   - distance=0

### 3.3. 根据ID查询详情

**接口说明**：根据ID获取运动记录详情

**请求方式**：`GET`

**接口地址**：`/exercise/{id}`

**路径参数**：

| 参数名 | 类型    | 是否必须 | 说明       |
| ------ | ------- | -------- | ---------- |
| id     | Integer | 是       | 运动记录ID |

**请求示例**：
```bash
GET /exercise/1
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": {
        "id": 1,
        "userId": 1001,
        "exerciseType": "跑步",
        "duration": 30,
        "intensity": "中",
        "caloriesBurned": 250,
        "startTime": "2024-01-15 07:30:00",
        "endTime": "2024-01-15 08:00:00",
        "distance": 5.2,
        "heartRateAvg": 130,
        "notes": "晨跑，状态不错",
        "createTime": "2024-01-15 08:05:12",
        "updateTime": "2024-01-15 08:05:12"
    },
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "记录不存在",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常查询：`GET /exercise/1`
2. 查询不存在的ID：`GET /exercise/99999`
3. 非法ID格式：`GET /exercise/abc`
4. 查询已删除的记录

### 3.4. 更新运动记录

**接口说明**：更新已有的运动记录

**请求方式**：`PUT`

**接口地址**：`/exercise/update`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "id": 1,
    "userId": 1001,
    "exerciseType": "跑步",
    "duration": 35,
    "intensity": "高",
    "caloriesBurned": 280,
    "startTime": "2024-01-15 07:30:00",
    "endTime": "2024-01-15 08:05:00",
    "distance": 5.5,
    "heartRateAvg": 135,
    "notes": "晨跑，状态不错，比平时快了5分钟"
}
```

**成功响应**：
```json
{
    "code": 200,
    "message": "更新成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "ID不能为空",
    "data": null,
    "timestamp": 1705297215000
}
```

```json
{
    "code": 400,
    "message": "更新失败",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常更新：修改部分字段
2. 缺少ID：`{"userId": 1001, "exerciseType": "跑步"}`
3. 更新不存在的记录：`{"id": 99999, ...}`
4. 更新其他用户的记录（需要权限验证）
5. 部分字段更新：
   ```json
   {
       "id": 1,
       "notes": "更新备注信息"
   }
   ```

### 3.5. 删除运动记录

**接口说明**：删除单条运动记录

**请求方式**：`DELETE`

**接口地址**：`/exercise/delete/{id}`

**路径参数**：

| 参数名 | 类型    | 是否必须 | 说明       |
| ------ | ------- | -------- | ---------- |
| id     | Integer | 是       | 运动记录ID |

**请求示例**：
```bash
DELETE /exercise/delete/1
```

**成功响应**：
```json
{
    "code": 200,
    "message": "删除成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "删除失败，可能记录不存在",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常删除：`DELETE /exercise/delete/1`
2. 删除不存在的记录：`DELETE /exercise/delete/99999`
3. 重复删除：`DELETE /exercise/delete/1`（多次执行）
4. 非法ID格式：`DELETE /exercise/delete/abc`
5. 删除后验证数据不存在

### 3.6. 批量删除运动记录

**接口说明**：批量删除多条运动记录

**请求方式**：`DELETE`

**接口地址**：`/exercise/delete/batch`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "ids": [1, 2, 3]
}
```

**请求示例**：
```bash
DELETE /exercise/delete/batch
Content-Type: application/json

{
    "ids": [1, 2, 3]
}
```

**成功响应**：
```json
{
    "code": 200,
    "message": "成功删除 3 条记录",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "请选择要删除的记录",
    "data": null,
    "timestamp": 1705297215000
}
```

```json
{
    "code": 400,
    "message": "批量删除失败",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常批量删除：`{"ids": [1,2,3]}`
2. 空列表：`{"ids": []}`
3. 空请求体：`{}`
4. 包含不存在的ID：`{"ids": [1,99999]}`
5. 非法ID格式：`{"ids": ["abc"]}`
6. 单条删除：`{"ids": [1]}`
7. 大量数据删除：`{"ids": [1..1000]}`（测试性能）

### 3.7. 获取用户运动汇总信息

**接口说明**：获取用户在指定时间段内的运动汇总统计

**请求方式**：`GET`

**接口地址**：`/exercise/summary`

**请求参数**：

| 参数名    | 类型    | 是否必须 | 说明                                |
| --------- | ------- | -------- | ----------------------------------- |
| userId    | Integer | 是       | 用户ID                              |
| startTime | Date    | 否       | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime   | Date    | 否       | 结束时间，格式：yyyy-MM-dd HH:mm:ss |

**请求示例**：
```bash
GET /exercise/summary?userId=1001&startTime=2024-01-01 00:00:00&endTime=2024-01-31 23:59:59
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": {
        "totalDuration": 1560,
        "totalCalories": 12500,
        "totalCount": 28,
        "favoriteType": "跑步"
    },
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 按月统计：`GET /exercise/summary?userId=1001&startTime=2024-01-01&endTime=2024-01-31`
2. 按年统计：`GET /exercise/summary?userId=1001&startTime=2024-01-01&endTime=2024-12-31`
3. 全部统计：`GET /exercise/summary?userId=1001`
4. 指定周统计：`GET /exercise/summary?userId=1001&startTime=2024-01-08&endTime=2024-01-14`
5. 无数据用户：`GET /exercise/summary?userId=9999`
6. 无时间段数据：`GET /exercise/summary?userId=1001&startTime=2025-01-01&endTime=2025-12-31`

## 5. 测试数据示例

### 5.1. 各种运动类型示例

**跑步记录**：
```json
{
    "userId": 1001,
    "exerciseType": "跑步",
    "duration": 30,
    "intensity": "中",
    "caloriesBurned": 250,
    "startTime": "2024-01-15 07:30:00",
    "endTime": "2024-01-15 08:00:00",
    "distance": 5.2,
    "heartRateAvg": 130,
    "notes": "晨跑，公园5公里"
}
```

**游泳记录**：
```json
{
    "userId": 1001,
    "exerciseType": "游泳",
    "duration": 45,
    "intensity": "高",
    "caloriesBurned": 350,
    "startTime": "2024-01-14 18:00:00",
    "endTime": "2024-01-14 18:45:00",
    "distance": 1.5,
    "heartRateAvg": 140,
    "notes": "自由泳1000米"
}
```

**瑜伽记录**：
```json
{
    "userId": 1002,
    "exerciseType": "瑜伽",
    "duration": 60,
    "intensity": "低",
    "caloriesBurned": 180,
    "startTime": "2024-01-13 19:00:00",
    "endTime": "2024-01-13 20:00:00",
    "distance": null,
    "heartRateAvg": 95,
    "notes": "晚间瑜伽放松"
}
```

**骑行记录**：
```json
{
    "userId": 1001,
    "exerciseType": "骑行",
    "duration": 90,
    "intensity": "中",
    "caloriesBurned": 450,
    "startTime": "2024-01-12 15:00:00",
    "endTime": "2024-01-12 16:30:00",
    "distance": 25.8,
    "heartRateAvg": 125,
    "notes": "周末骑行，风景很好"
}
```

### 5.2. 边界值测试数据

**最小数据**：
```json
{
    "userId": 1001,
    "exerciseType": "步行",
    "duration": 1,
    "intensity": "低"
}
```

**最大数据**：
```json
{
    "userId": 1001,
    "exerciseType": "健身",
    "duration": 240,
    "intensity": "高",
    "caloriesBurned": 1200,
    "startTime": "2024-01-15 09:00:00",
    "endTime": "2024-01-15 13:00:00",
    "distance": null,
    "heartRateAvg": 160,
    "notes": "长时间高强度训练"
}
```

**特殊字符测试**：
```json
{
    "userId": 1001,
    "exerciseType": "其他",
    "duration": 30,
    "intensity": "中",
    "notes": "测试特殊字符：!@#$%^&*()_+{}|:\"<>?[]\\;',./`~"
}
```

# 日程管理 API 接口测试文档

## 1. 接口概述

| 项目     | 说明                            |
| -------- | ------------------------------- |
| 基础URL  | `http://{host}:{port}/schedule` |
| 协议     | HTTP/HTTPS                      |
| 数据格式 | JSON                            |
| 认证方式 | Bearer Token (根据实际系统添加) |
| 版本     | v1.0                            |

## 2. 公共响应结构

```json
{
    "code": 200,
    "message": "success",
    "data": {},
    "timestamp": 1700000000000
}
```

响应码说明：
- 200: 成功
- 400: 参数错误
- 404: 资源不存在
- 500: 服务器内部错误

## 4. 接口列表

### 4.1. 获取日程列表（分页）

**接口说明**：分页查询日程记录，支持多条件筛选

**请求方式**：`GET`

**接口地址**：`/schedule/list`

**请求参数**：

| 参数名    | 类型    | 是否必须 | 默认值 | 说明                                    |
| --------- | ------- | -------- | ------ | --------------------------------------- |
| userId    | Integer | 否       | -      | 用户ID                                  |
| query     | String  | 否       | -      | 标题模糊搜索                            |
| type      | String  | 否       | -      | 类型过滤：用药/复诊/运动/康复/培训/其他 |
| status    | String  | 否       | -      | 状态过滤：待办/进行中/已完成/已取消     |
| priority  | String  | 否       | -      | 优先级过滤：低/中/高/紧急               |
| startTime | String  | 否       | -      | 开始时间起（格式：yyyy-MM-dd HH:mm:ss） |
| endTime   | String  | 否       | -      | 开始时间止（格式：yyyy-MM-dd HH:mm:ss） |
| pageNum   | Integer | 否       | 1      | 页码                                    |
| pageSize  | Integer | 否       | 10     | 每页数量                                |

**请求示例**：
```bash
GET /schedule/list?userId=1001&status=待办&priority=高&pageNum=1&pageSize=10
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": {
        "total": 25,
        "list": [
            {
                "id": 1,
                "userId": 1001,
                "title": "服用降压药",
                "content": "早晚各一次，每次一片",
                "type": "用药",
                "status": "待办",
                "priority": "高",
                "startTime": "2024-01-15 08:00:00",
                "endTime": "2024-01-15 08:10:00",
                "location": "家中",
                "remindBefore": 15,
                "repeatType": "每日",
                "isReminded": 0,
                "createTime": "2024-01-14 10:30:00",
                "updateTime": "2024-01-14 10:30:00"
            },
            {
                "id": 2,
                "userId": 1001,
                "title": "医院复查",
                "content": "心内科复查，带好病历本",
                "type": "复诊",
                "status": "进行中",
                "priority": "紧急",
                "startTime": "2024-01-15 14:00:00",
                "endTime": "2024-01-15 16:00:00",
                "location": "市人民医院",
                "remindBefore": 60,
                "repeatType": "无",
                "isReminded": 1,
                "createTime": "2024-01-10 09:15:00",
                "updateTime": "2024-01-14 15:20:00"
            }
        ]
    },
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常分页查询：`GET /schedule/list?pageNum=1&pageSize=10`
2. 按用户查询：`GET /schedule/list?userId=1001`
3. 按状态筛选：`GET /schedule/list?status=待办`
4. 按优先级筛选：`GET /schedule/list?priority=高`
5. 按类型筛选：`GET /schedule/list?type=用药`
6. 标题模糊搜索：`GET /schedule/list?query=医院`
7. 时间范围查询：`GET /schedule/list?startTime=2024-01-01 00:00:00&endTime=2024-01-31 23:59:59`
8. 组合条件查询：`GET /schedule/list?userId=1001&status=待办&priority=高&type=用药`
9. 排序验证：应按照 start_time ASC 排序
10. 空结果查询：`GET /schedule/list?userId=9999`

### 4.2. 添加日程

**接口说明**：创建新的日程记录

**请求方式**：`POST`

**接口地址**：`/schedule/add`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "userId": 1001,
    "title": "服用降压药",
    "content": "早晚各一次，每次一片",
    "type": "用药",
    "status": "待办",
    "priority": "高",
    "startTime": "2024-01-15 08:00:00",
    "endTime": "2024-01-15 08:10:00",
    "location": "家中",
    "remindBefore": 15,
    "repeatType": "每日"
}
```

**字段说明**：

| 字段名       | 类型    | 是否必须 | 说明                                  |
| ------------ | ------- | -------- | ------------------------------------- |
| userId       | Integer | 是       | 用户ID                                |
| title        | String  | 是       | 标题                                  |
| content      | String  | 否       | 详细内容                              |
| type         | String  | 否       | 类型：用药/复诊/运动/康复/培训/其他   |
| status       | String  | 否       | 状态，默认"待办"                      |
| priority     | String  | 否       | 优先级，默认"中"                      |
| startTime    | String  | 是       | 开始时间                              |
| endTime      | String  | 否       | 结束时间                              |
| location     | String  | 否       | 地点                                  |
| remindBefore | Integer | 否       | 提前提醒分钟数                        |
| repeatType   | String  | 否       | 重复类型：无/每日/每周/每月，默认"无" |

**成功响应**：
```json
{
    "code": 200,
    "message": "日程添加成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "用户ID不能为空",
    "data": null,
    "timestamp": 1705297215000
}
```

```json
{
    "code": 400,
    "message": "开始时间不能为空",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常添加：`POST /schedule/add` 完整数据
2. 必填字段缺失：`POST /schedule/add` 缺少userId
3. 缺少开始时间：`POST /schedule/add` 缺少startTime
4. 默认值测试：不传status/priority/repeatType，验证默认值
5. 数据验证：
   - startTime格式错误
   - endTime早于startTime
   - remindBefore为负数
   - type/status/priority传入非法值
6. 特殊字符：content中包含换行、emoji等
7. 边界值测试：
   - title超长（200字符以上）
   - remindBefore超大值
   - 时间字段为未来很久或过去很久

### 4.3. 根据ID查询详情

**接口说明**：获取单条日程记录的详细信息

**请求方式**：`GET`

**接口地址**：`/schedule/{id}`

**路径参数**：

| 参数名 | 类型    | 是否必须 | 说明       |
| ------ | ------- | -------- | ---------- |
| id     | Integer | 是       | 日程记录ID |

**请求示例**：
```bash
GET /schedule/1
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": {
        "id": 1,
        "userId": 1001,
        "title": "服用降压药",
        "content": "早晚各一次，每次一片",
        "type": "用药",
        "status": "待办",
        "priority": "高",
        "startTime": "2024-01-15 08:00:00",
        "endTime": "2024-01-15 08:10:00",
        "location": "家中",
        "remindBefore": 15,
        "repeatType": "每日",
        "isReminded": 0,
        "createTime": "2024-01-14 10:30:00",
        "updateTime": "2024-01-14 10:30:00"
    },
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 404,
    "message": "日程不存在",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常查询：`GET /schedule/1`
2. 查询不存在的ID：`GET /schedule/99999`
3. 非法ID格式：`GET /schedule/abc`
4. 已删除的记录：先删除ID=1，再查询
5. 跨用户查询：用户A查询用户B的日程（需要权限控制）

### 4.4. 更新日程

**接口说明**：更新已存在的日程记录

**请求方式**：`PUT`

**接口地址**：`/schedule/update`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "id": 1,
    "title": "服用降压药（调整）",
    "content": "早晚各一次，每次一片，饭后服用",
    "type": "用药",
    "status": "进行中",
    "priority": "紧急",
    "startTime": "2024-01-15 08:30:00",
    "endTime": "2024-01-15 08:40:00",
    "location": "公司",
    "remindBefore": 30,
    "repeatType": "每日"
}
```

**字段说明**：

| 字段名       | 类型    | 是否必须 | 说明                 |
| ------------ | ------- | -------- | -------------------- |
| id           | Integer | 是       | 记录ID               |
| userId       | Integer | 否       | 用户ID（通常不更新） |
| title        | String  | 否       | 标题                 |
| content      | String  | 否       | 详细内容             |
| type         | String  | 否       | 类型                 |
| status       | String  | 否       | 状态                 |
| priority     | String  | 否       | 优先级               |
| startTime    | String  | 否       | 开始时间             |
| endTime      | String  | 否       | 结束时间             |
| location     | String  | 否       | 地点                 |
| remindBefore | Integer | 否       | 提前提醒分钟数       |
| repeatType   | String  | 否       | 重复类型             |

**成功响应**：
```json
{
    "code": 200,
    "message": "更新成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "ID不能为空",
    "data": null,
    "timestamp": 1705297215000
}
```

```json
{
    "code": 400,
    "message": "更新失败",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常更新：`PUT /schedule/update` 完整数据
2. 缺少ID：`PUT /schedule/update` 不传id
3. 更新不存在的记录：`PUT /schedule/update` id=99999
4. 部分更新：只更新status字段
5. 更新为已完成状态：status="已完成"
6. 时间逻辑验证：endTime早于startTime
7. 枚举值验证：传入非法的status/priority/type
8. 并发更新：同时更新同一条记录
9. updateTime验证：更新后updateTime应变化

### 4.5. 删除日程

**接口说明**：删除指定的日程记录

**请求方式**：`DELETE`

**接口地址**：`/schedule/delete/{id}`

**路径参数**：

| 参数名 | 类型    | 是否必须 | 说明       |
| ------ | ------- | -------- | ---------- |
| id     | Integer | 是       | 日程记录ID |

**请求示例**：
```bash
DELETE /schedule/delete/1
```

**成功响应**：
```json
{
    "code": 200,
    "message": "删除成功",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "删除失败",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常删除：`DELETE /schedule/delete/1`
2. 删除不存在的记录：`DELETE /schedule/delete/99999`
3. 非法ID格式：`DELETE /schedule/delete/abc`
4. 重复删除：对同一ID执行两次删除
5. 删除后验证：删除后查询该ID应返回不存在
6. 删除与其他数据的关联：如果有提醒功能，应一并处理

### 4.6. 批量删除日程

**接口说明**：批量删除多条日程记录

**请求方式**：`DELETE`

**接口地址**：`/schedule/delete/batch`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
    "ids": [1, 2, 3]
}
```

**请求示例**：
```bash
DELETE /schedule/delete/batch
Content-Type: application/json

{
    "ids": [1, 2, 3]
}
```

**成功响应**：
```json
{
    "code": 200,
    "message": "成功删除 3 条日程",
    "data": null,
    "timestamp": 1705297215000
}
```

**错误响应**：
```json
{
    "code": 400,
    "message": "请选择要删除的日程",
    "data": null,
    "timestamp": 1705297215000
}
```

```json
{
    "code": 400,
    "message": "批量删除失败",
    "data": null,
    "timestamp": 1705297215000
}
```

**测试用例**：
1. 正常批量删除：`DELETE /schedule/delete/batch` + `{"ids": [1,2,3]}`
2. 空列表：`DELETE /schedule/delete/batch` + `{"ids": []}`
3. 空请求体：`DELETE /schedule/delete/batch` + `{}`
4. 包含不存在的ID：`DELETE /schedule/delete/batch` + `{"ids": [1,99999]}`
5. 单条删除：`DELETE /schedule/delete/batch` + `{"ids": [1]}`
6. 大量数据删除：`DELETE /schedule/delete/batch` + `{"ids": [1..1000]}`（测试性能）
7. 包含已删除的ID：先删除ID=1，再批量删除包含1的列表
8. 权限验证：批量删除其他用户的日程（需要权限控制）

### 4.7. 获取今日待办数量

**接口说明**：获取用户今日的待办事项数量（用于首页角标显示）

**请求方式**：`GET`

**接口地址**：`/schedule/today/count`

**请求参数**：

| 参数名 | 类型    | 是否必须 | 说明   |
| ------ | ------- | -------- | ------ |
| userId | Integer | 是       | 用户ID |

**请求示例**：
```bash
GET /schedule/today/count?userId=1001
```

**成功响应**：
```json
{
    "code": 200,
    "message": "success",
    "data": 5,
    "timestamp": 1705297215000
}
```

**SQL逻辑**：
```sql
SELECT COUNT(*) FROM schedule
WHERE user_id = #{userId}
  AND status IN ('待办', '进行中')
  AND DATE(start_time) = CURDATE()
```

**测试用例**：
1. 正常统计：`GET /schedule/today/count?userId=1001`
2. 用户无今日待办：`GET /schedule/today/count?userId=9999`
3. 参数缺失：`GET /schedule/today/count`
4. 非法参数：`GET /schedule/today/count?userId=abc`
5. 统计逻辑验证：
   - 创建今日的待办/进行中日程，验证数量
   - 创建明日的待办日程，不应计入
   - 创建今日的已完成/已取消日程，不应计入
   - 创建昨日未完成的日程，不应计入
6. 跨日期测试：在不同日期测试



# 睡眠目标管理 API 文档 

## 基础信息

- **基础URL**: `http://localhost:9000`
- **模块路径**: `/api/sleep/goal`
- **数据格式**: JSON

---

## 接口列表

### 1. 获取睡眠目标

- **接口名称**: 获取睡眠目标
- **请求方式**: GET
- **接口路径**: `/api/sleep/goal/get`
- **接口描述**: 获取指定用户的睡眠目标

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功（目标存在）**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "userId": 1,
    "targetBedTime": "22:30:00",
    "targetWakeUpTime": "06:30:00",
    "targetSleepDuration": 480,
    "targetDaysPerWeek": 7,
    "targetSleepQuality": 80,
    "bedtimeReminderEnabled": true,
    "bedtimeReminderTime": "22:00:00",
    "wakeupReminderEnabled": true,
    "wakeupReminderTime": "07:00:00",
    "isActive": true,
    "startDate": null,
    "endDate": null,
    "createTime": "2025-12-26 06:54:06",
    "updateTime": "2025-12-26 06:54:06"
  }
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

**响应示例 - 失败（目标不存在）**:

```json
{
  "code": 500,
  "message": "用户未设置睡眠目标",
  "data": null
}
```

---

### 2. 获取睡眠目标或默认模板

- **接口名称**: 获取睡眠目标或默认模板
- **请求方式**: GET
- **接口路径**: `/api/sleep/goal/getOrTemplate`
- **接口描述**: 获取用户的睡眠目标，如果不存在则返回默认模板（不保存到数据库）

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功（目标存在）**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "hasGoal": true,
    "goal": {
      "id": 1,
      "userId": 1,
      "targetBedTime": "22:30:00",
      "targetWakeUpTime": "06:30:00",
      "targetSleepDuration": 480,
      "targetDaysPerWeek": 7,
      "targetSleepQuality": 80,
      "bedtimeReminderEnabled": true,
      "bedtimeReminderTime": "22:00:00",
      "wakeupReminderEnabled": true,
      "wakeupReminderTime": "07:00:00",
      "isActive": true,
      "startDate": null,
      "endDate": null,
      "createTime": "2025-12-26 06:54:06",
      "updateTime": "2025-12-26 06:54:06"
    }
  }
}
```

**响应示例 - 成功（目标不存在，返回模板）**:

```json
{
  "code": 200,
  "message": "用户未设置睡眠目标，这是默认模板",
  "data": {
    "hasGoal": false,
    "template": {
      "targetBedTime": "22:30:00",
      "targetWakeUpTime": "06:30:00",
      "targetSleepDuration": 480,
      "targetSleepQuality": 80,
      "targetDaysPerWeek": 5,
      "bedtimeReminderEnabled": true,
      "bedtimeReminderTime": "22:00:00",
      "wakeupReminderEnabled": true,
      "wakeupReminderTime": "07:00:00",
      "isActive": true
    }
  }
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

---

### 3. 保存睡眠目标

- **接口名称**: 保存睡眠目标
- **请求方式**: POST
- **接口路径**: `/api/sleep/goal/save`
- **接口描述**: 保存或更新用户的睡眠目标
- **Content-Type**: `application/json`

**请求参数 - Body (raw JSON)**:

```json
{
  "userId": 2,
  "targetBedTime": "23:00:00",
  "targetWakeUpTime": "07:00:00",
  "targetSleepDuration": 480,
  "targetDaysPerWeek": 5,
  "targetSleepQuality": 85,
  "bedtimeReminderEnabled": true,
  "bedtimeReminderTime": "22:30:00",
  "wakeupReminderEnabled": true,
  "wakeupReminderTime": "06:30:00",
  "isActive": true
}
```

**字段说明**:

| 字段名                 | 类型    | 必填 | 说明               | 取值范围     |
| ---------------------- | ------- | ---- | ------------------ | ------------ |
| userId                 | integer | 是   | 用户ID             | >0           |
| targetBedTime          | string  | 否   | 目标上床时间       | HH:mm:ss格式 |
| targetWakeUpTime       | string  | 否   | 目标起床时间       | HH:mm:ss格式 |
| targetSleepDuration    | integer | 否   | 目标睡眠时长(分钟) | 240-720      |
| targetDaysPerWeek      | integer | 否   | 每周达标天数       | 1-7          |
| targetSleepQuality     | integer | 否   | 目标睡眠质量评分   | 0-100        |
| bedtimeReminderEnabled | boolean | 否   | 是否开启睡前提醒   | true/false   |
| bedtimeReminderTime    | string  | 否   | 睡前提醒时间       | HH:mm:ss格式 |
| wakeupReminderEnabled  | boolean | 否   | 是否开启起床提醒   | true/false   |
| wakeupReminderTime     | string  | 否   | 起床提醒时间       | HH:mm:ss格式 |
| isActive               | boolean | 否   | 是否启用           | true/false   |

**响应示例 - 成功**:

```json
{
  "code": 200,
  "message": "保存成功",
  "data": "保存成功"
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

**响应示例 - 失败（睡眠时长超出范围）**:

```json
{
  "code": 500,
  "message": "目标睡眠时长应在4-12小时之间",
  "data": null
}
```

---

### 4. 获取目标达成情况

- **接口名称**: 获取目标达成情况
- **请求方式**: GET
- **接口路径**: `/api/sleep/goal/achievement`
- **接口描述**: 获取用户本周的目标达成统计信息

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "goal": {
      "id": 1,
      "userId": 1,
      "targetBedTime": "22:30:00",
      "targetWakeUpTime": "06:30:00",
      "targetSleepDuration": 480,
      "targetDaysPerWeek": 7,
      "targetSleepQuality": 80,
      "bedtimeReminderEnabled": true,
      "bedtimeReminderTime": "22:00:00",
      "wakeupReminderEnabled": true,
      "wakeupReminderTime": "07:00:00",
      "isActive": true,
      "startDate": null,
      "endDate": null,
      "createTime": "2025-12-26 06:54:06",
      "updateTime": "2025-12-26 06:54:06"
    },
    "statistics": {
      "totalDays": 5,
      "qualityDays": 4,
      "durationDays": 3,
      "qualityRate": 80.0,
      "durationRate": 60.0,
      "overallRate": 70.0,
      "weeklyGoalMet": false,
      "currentStreak": 2,
      "todayMet": true,
      "avgQuality": 85.5,
      "avgDuration": 455.2,
      "minQuality": 70,
      "minDuration": 420,
      "maxQuality": 95,
      "maxDuration": 510
    }
  }
}
```

**响应示例 - 用户不存在**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "error": "用户不存在"
  }
}
```

**响应示例 - 目标不存在**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "goal": null,
    "statistics": null,
    "message": "用户没有设置睡眠目标"
  }
}
```

---

### 5. 删除睡眠目标

- **接口名称**: 删除睡眠目标
- **请求方式**: DELETE
- **接口路径**: `/api/sleep/goal/delete`
- **接口描述**: 删除用户的睡眠目标

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功**:

```json
{
  "code": 200,
  "message": "删除成功",
  "data": "删除成功"
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

---

### 6. 重置睡眠目标

- **接口名称**: 重置睡眠目标
- **请求方式**: POST
- **接口路径**: `/api/sleep/goal/reset`
- **接口描述**: 将用户的睡眠目标重置为默认值

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功**:

```json
{
  "code": 200,
  "message": "重置成功",
  "data": "重置成功"
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

---

### 7. 检查目标是否存在

- **接口名称**: 检查目标是否存在
- **请求方式**: GET
- **接口路径**: `/api/sleep/goal/exists`
- **接口描述**: 检查用户是否已设置睡眠目标

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功（目标存在）**:

```json
{
  "code": 200,
  "message": "success",
  "data": true
}
```

**响应示例 - 成功（目标不存在）**:

```json
{
  "code": 200,
  "message": "success",
  "data": false
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

---

### 8. 创建默认睡眠目标

- **接口名称**: 创建默认睡眠目标
- **请求方式**: POST
- **接口路径**: `/api/sleep/goal/createDefault`
- **接口描述**: 为用户创建默认睡眠目标（如果已存在则返回错误）

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功**:

```json
{
  "code": 200,
  "message": "创建默认目标成功",
  "data": "创建默认目标成功"
}
```

**响应示例 - 失败（目标已存在）**:

```json
{
  "code": 500,
  "message": "该用户已存在睡眠目标",
  "data": null
}
```

**响应示例 - 失败（用户不存在）**:

```json
{
  "code": 500,
  "message": "用户不存在",
  "data": null
}
```

---

### 9. 检查用户是否存在

- **接口名称**: 检查用户是否存在
- **请求方式**: GET
- **接口路径**: `/api/sleep/goal/checkUser`
- **接口描述**: 检查用户是否存在于系统中（用于测试）

**请求参数**:

| 参数名 | 位置  | 类型    | 必填 | 说明   |
| ------ | ----- | ------- | ---- | ------ |
| userId | query | integer | 是   | 用户ID |

**响应示例 - 成功（用户存在）**

```json
{
  "code": 200,
  "message": "success",
  "data": true
}
```

**响应示例 - 成功（用户不存在）**:

```json
{
  "code": 200,
  "message": "success",
  "data": false
}
```



1. **测试流程建议**：

   ```bash
   # 1. 先检查用户是否存在
   GET /api/sleep/goal/checkUser?userId=1
   
   # 2. 获取目标或模板
   GET /api/sleep/goal/getOrTemplate?userId=1
   
   # 3. 如果不存在目标，使用模板数据调用保存
   POST /api/sleep/goal/save
   ```

---

## 错误码说明

| 状态码 | 说明           |
| ------ | -------------- |
| 200    | 请求成功       |
| 400    | 请求参数错误   |
| 404    | 资源不存在     |
| 500    | 服务器内部错误 |

## 注意事项

1. 所有时间字段使用 `HH:mm:ss` 格式
2. `userId` 参数在所有接口中都是必需的
3. 必须先确保用户存在于系统中才能进行睡眠目标操作
4. 睡眠目标与用户是一对一关系，每个用户只能有一个活跃目标



# 睡眠管理API接口文档

## 基础信息

- **基础URL**: `http://localhost:9000/api/sleep`
- **请求格式**: JSON
- **响应格式**: JSON
- **认证方式**: 用户ID参数传递

---

## 接口列表

### 1. 添加或更新睡眠记录

**接口**: `POST /record/save`

**描述**: 保存或更新用户的睡眠记录

**请求头**:
```
Content-Type: application/json
```

**请求体参数**:

| 参数名             | 类型    | 必填 | 说明                                |
| ------------------ | ------- | ---- | ----------------------------------- |
| userId             | Integer | 是   | 用户ID                              |
| recordDate         | String  | 是   | 记录日期，格式：yyyy-MM-dd          |
| bedTime            | String  | 是   | 上床时间，格式：yyyy-MM-dd HH:mm:ss |
| wakeUpTime         | String  | 是   | 起床时间，格式：yyyy-MM-dd HH:mm:ss |
| fallAsleepTime     | String  | 否   | 入睡时间，格式：yyyy-MM-dd HH:mm:ss |
| sleepDuration      | Integer | 否   | 总睡眠时长（分钟）                  |
| deepSleepDuration  | Integer | 否   | 深度睡眠时长（分钟）                |
| lightSleepDuration | Integer | 否   | 浅度睡眠时长（分钟）                |
| remSleepDuration   | Integer | 否   | REM睡眠时长（分钟）                 |
| awakeDuration      | Integer | 否   | 清醒时长（分钟）                    |
| sleepQualityScore  | Integer | 否   | 睡眠质量评分（1-100）               |
| sleepEfficiency    | Double  | 否   | 睡眠效率                            |
| sleepLatency       | Integer | 否   | 入睡潜伏期（分钟）                  |
| moodBeforeBed      | String  | 否   | 睡前心情                            |
| activityBeforeBed  | String  | 否   | 睡前活动                            |
| caffeineIntake     | Boolean | 否   | 是否摄入咖啡因                      |
| alcoholIntake      | Boolean | 否   | 是否饮酒                            |
| medicationIntake   | Boolean | 否   | 是否服用助眠药物                    |
| wakeUpCount        | Integer | 否   | 夜间醒来次数                        |
| nightmare          | Boolean | 否   | 是否做噩梦                          |
| snoring            | Boolean | 否   | 是否打鼾                            |
| sleepTalking       | Boolean | 否   | 是否说梦话                          |
| teethGrinding      | Boolean | 否   | 是否磨牙                            |
| morningMood        | String  | 否   | 早晨情绪                            |
| morningEnergy      | String  | 否   | 早晨精力                            |
| difficultyWakingUp | String  | 否   | 起床困难程度                        |
| note               | String  | 否   | 备注                                |

**请求示例**:
```json
{
  "userId": 1,
  "recordDate": "2024-01-15",
  "bedTime": "2024-01-15 22:30:00",
  "fallAsleepTime": "2024-01-15 23:00:00",
  "wakeUpTime": "2024-01-16 06:30:00",
  "sleepDuration": 450,
  "deepSleepDuration": 120,
  "lightSleepDuration": 180,
  "remSleepDuration": 90,
  "awakeDuration": 60,
  "sleepQualityScore": 85,
  "sleepEfficiency": 92.5,
  "sleepLatency": 30,
  "moodBeforeBed": "好",
  "activityBeforeBed": "阅读",
  "caffeineIntake": false,
  "alcoholIntake": false,
  "medicationIntake": false,
  "wakeUpCount": 1,
  "nightmare": false,
  "snoring": true,
  "sleepTalking": false,
  "teethGrinding": false,
  "morningMood": "很好",
  "morningEnergy": "充沛",
  "difficultyWakingUp": "容易",
  "note": "昨晚睡得很好",
  "isComplete": true,
  "dataSource": "manual",
  "deviceType": "小米手环"
}
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": "保存成功"
}
```

**错误响应**:
```json
{
  "code": 500,
  "msg": "保存失败: 用户ID不能为空",
  "data": null
}
```

---

### 2. 获取睡眠记录列表（分页）

**接口**: `POST /record/list`

**描述**: 分页查询用户的睡眠记录列表，支持时间范围筛选

**请求体参数**:

| 参数名    | 类型    | 必填 | 说明                       |
| --------- | ------- | ---- | -------------------------- |
| userId    | Integer | 是   | 用户ID                     |
| pageNum   | Integer | 是   | 页码，从1开始              |
| pageSize  | Integer | 是   | 每页条数                   |
| startTime | String  | 否   | 开始时间，格式：yyyy-MM-dd |
| endTime   | String  | 否   | 结束时间，格式：yyyy-MM-dd |

**请求示例**:
```json
{
  "userId": 1,
  "pageNum": 1,
  "pageSize": 10,
  "startTime": "2024-01-01",
  "endTime": "2024-01-31"
}
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "total": 25,
    "list": [
      {
        "id": 1,
        "userId": 1,
        "recordDate": "2024-01-15",
        "bedTime": "2024-01-15 22:30:00",
        "fallAsleepTime": "2024-01-15 23:00:00",
        "wakeUpTime": "2024-01-16 06:30:00",
        "sleepDuration": 450,
        "deepSleepDuration": 120,
        "lightSleepDuration": 180,
        "remSleepDuration": 90,
        "awakeDuration": 60,
        "sleepQualityScore": 85,
        "sleepEfficiency": 92.5,
        "sleepLatency": 30,
        "moodBeforeBed": "好",
        "activityBeforeBed": "阅读",
        "caffeineIntake": false,
        "alcoholIntake": false,
        "medicationIntake": false,
        "wakeUpCount": 1,
        "nightmare": false,
        "snoring": true,
        "sleepTalking": false,
        "teethGrinding": false,
        "morningMood": "很好",
        "morningEnergy": "充沛",
        "difficultyWakingUp": "容易",
        "note": "昨晚睡得很好",
        "isComplete": true,
        "dataSource": "manual",
        "deviceType": "小米手环",
        "createTime": "2024-01-16 07:00:00",
        "updateTime": "2024-01-16 07:00:00",
        "deepSleepRatio": 26.67,
        "sleepQualityLevel": "良好",
        "isTargetMet": true
      }
      // ... 更多记录
    ]
  }
}
```

---

### 3. 根据ID获取睡眠记录

**接口**: `GET /record/{id}`

**描述**: 根据记录ID获取睡眠记录的详细信息

**路径参数**:

| 参数名 | 类型    | 必填 | 说明       |
| ------ | ------- | ---- | ---------- |
| id     | Integer | 是   | 睡眠记录ID |

**请求示例**:
```
GET /api/sleep/record/1
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": 1,
    "userId": 1,
    "recordDate": "2024-01-15",
    "bedTime": "2024-01-15 22:30:00",
    "fallAsleepTime": "2024-01-15 23:00:00",
    "wakeUpTime": "2024-01-16 06:30:00",
    // ... 完整记录字段
  }
}
```

---

### 4. 删除睡眠记录

**接口**: `DELETE /record/delete/{id}`

**描述**: 根据ID删除睡眠记录

**路径参数**:

| 参数名 | 类型    | 必填 | 说明       |
| ------ | ------- | ---- | ---------- |
| id     | Integer | 是   | 睡眠记录ID |

**请求示例**:
```
DELETE /api/sleep/record/delete/1
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": "删除成功"
}
```

---

### 5. 获取睡眠统计

**接口**: `GET /statistics`

**描述**: 获取用户的睡眠统计数据，支持日、周、月统计

**查询参数**:

| 参数名 | 类型    | 必填 | 说明                                 |
| ------ | ------- | ---- | ------------------------------------ |
| userId | Integer | 是   | 用户ID                               |
| period | String  | 否   | 统计周期：day, week, month，默认week |
| date   | String  | 否   | 统计日期，格式：yyyy-MM-dd，默认当天 |

**请求示例**:
```
GET /api/sleep/statistics?userId=1&period=week&date=2024-01-15
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": 1,
    "userId": 1,
    "statDate": "2024-01-15",
    "statPeriod": "week",
    "totalDays": 7,
    "recordedDays": 6,
    "avgSleepDuration": 465.5,
    "avgSleepQuality": 82.3,
    "avgSleepEfficiency": 90.8,
    "avgSleepLatency": 28.5,
    "avgDeepSleepRatio": 25.8,
    "avgWakeUpCount": 1.2,
    "qualityDays": 4,
    "durationDays": 5,
    "consistencyDays": 3,
    "trendDuration": "up",
    "trendQuality": "stable",
    "createTime": "2024-01-15 10:00:00",
    "updateTime": "2024-01-15 10:00:00"
  }
}
```

---

### 6. 获取睡眠趋势数据

**接口**: `POST /trend`

**描述**: 获取用户最近一段时间的睡眠趋势数据，用于图表展示

**请求体参数**:

| 参数名    | 类型    | 必填 | 说明                       |
| --------- | ------- | ---- | -------------------------- |
| userId    | Integer | 是   | 用户ID                     |
| startTime | String  | 否   | 开始时间，格式：yyyy-MM-dd |
| endTime   | String  | 否   | 结束时间，格式：yyyy-MM-dd |

**请求示例**:
```json
{
  "userId": 1,
  "startTime": "2024-01-08",
  "endTime": "2024-01-14"
}
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "dates": ["01-08", "01-09", "01-10", "01-11", "01-12", "01-13", "01-14"],
    "durations": [450, 480, 420, 460, 440, 430, 470],
    "qualities": [85, 90, 75, 80, 82, 78, 88],
    "efficiencies": [92.5, 95.0, 88.0, 90.5, 91.0, 89.5, 93.0],
    "avgDuration": 450.0,
    "avgQuality": 82.57,
    "avgEfficiency": 91.5
  }
}
```

---

### 7. 获取睡眠建议

**接口**: `GET /advice`

**描述**: 基于用户的睡眠数据获取个性化建议

**查询参数**:

| 参数名 | 类型    | 必填 | 说明   |
| ------ | ------- | ---- | ------ |
| userId | Integer | 是   | 用户ID |

**请求示例**:
```
GET /api/sleep/advice?userId=1
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": [
    {
      "type": "duration",
      "title": "睡眠时间不足",
      "content": "您最近一周平均睡眠时间为6.5小时，建议增加睡眠时间至7-9小时。",
      "priority": "high"
    },
    {
      "type": "general",
      "title": "保持良好睡眠习惯",
      "content": "继续保持规律的作息时间，避免睡前使用电子设备。",
      "priority": "low"
    }
  ]
}
```

---

### 8. 获取最新睡眠记录

**接口**: `GET /latest`

**描述**: 获取用户最新的睡眠记录

**查询参数**:

| 参数名 | 类型    | 必填 | 说明   |
| ------ | ------- | ---- | ------ |
| userId | Integer | 是   | 用户ID |

**请求示例**:
```
GET /api/sleep/latest?userId=1
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": 7,
    "userId": 1,
    "recordDate": "2024-01-14",
    "bedTime": "2024-01-14 23:00:00",
    "fallAsleepTime": "2024-01-14 23:30:00",
    "wakeUpTime": "2024-01-15 07:00:00",
    // ... 其他字段
  }
}
```

---

### 9. 根据日期获取睡眠记录

**接口**: `GET /record/date`

**描述**: 根据日期获取指定用户的睡眠记录

**查询参数**:

| 参数名 | 类型    | 必填 | 说明                   |
| ------ | ------- | ---- | ---------------------- |
| userId | Integer | 是   | 用户ID                 |
| date   | String  | 是   | 日期，格式：yyyy-MM-dd |

**请求示例**:
```
GET /api/sleep/record/date?userId=1&date=2024-01-15
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": 5,
    "userId": 1,
    "recordDate": "2024-01-15",
    // ... 其他字段
  }
}
```

---

## 通用响应格式

所有接口都遵循以下响应格式：

### 成功响应
```json
{
  "code": 200,
  "msg": "success",
  "data": { /* 具体数据 */ }
}
```

### 错误响应
```json
{
  "code": 500,
  "msg": "错误信息",
  "data": null
}
```

## 测试要点

1. **必填字段验证**：测试缺少必填字段时的错误响应
2. **日期格式验证**：测试日期格式不正确的情况
3. **数据一致性**：测试添加、更新、删除操作后数据的正确性
4. **分页功能**：测试不同页码和每页大小的返回结果
5. **时间范围查询**：测试带时间范围筛选的查询
6. **统计计算**：验证统计数据的准确性
7. **趋势分析**：验证趋势数据是否符合预期
8. **建议逻辑**：根据不同的睡眠数据验证建议的合理性

## 注意事项

1. 所有时间字段都需要使用正确的格式
2. 用户ID必须有效且存在
3. 睡眠时长单位是分钟
4. 睡眠质量评分范围是1-100
5. 分页查询时，pageNum从1开始
6. 统计周期支持day、week、month三种
7. 趋势数据默认返回最近7天

## 数据库字段说明

### sleep_record表主要字段
- `record_date`: 睡眠开始的日期
- `bed_time`: 实际上床时间
- `fall_asleep_time`: 实际入睡时间
- `wake_up_time`: 起床时间
- `sleep_duration`: 自动计算（入睡到起床的时间差）
- `sleep_efficiency`: 自动计算（睡眠时长/在床时长）

### sleep_statistics表主要字段
- `stat_period`: 统计周期类型
- `avg_xxx`: 各项指标的平均值
- `xxx_days`: 各项指标的达标天数
- `trend_xxx`: 各项指标的趋势变化



# 睡眠统计管理API测试接口文档

## 基础信息

- **基础URL**: `http://localhost:8080/api/statistics`
- **请求格式**: JSON
- **响应格式**: JSON
- **认证方式**: 用户ID参数传递

## 接口列表

### 1. 手动触发统计计算

**接口**: `POST /manual-calculate`

**描述**: 手动触发指定用户、周期和日期的统计计算，结果保存到`sleep_statistics`表

**请求参数**:

| 参数名 | 类型    | 必填 | 说明                                 | 示例         |
| ------ | ------- | ---- | ------------------------------------ | ------------ |
| userId | Integer | 是   | 用户ID                               | 1            |
| period | String  | 是   | 统计周期：day, week, month           | "day"        |
| date   | String  | 否   | 统计日期，格式：yyyy-MM-dd，默认当天 | "2024-01-15" |

**请求示例**:
```
POST http://localhost:8080/api/statistics/manual-calculate?userId=1&period=day&date=2024-01-15
```

**响应示例（成功）**:
```json
{
  "code": 200,
  "msg": "success",
  "data": "统计计算完成"
}
```

**响应示例（失败）**:
```json
{
  "code": 500,
  "msg": "统计计算失败: 用户ID不能为空",
  "data": null
}
```

**测试用例**:

| 测试场景     | 参数组合                                | 预期结果                               |
| ------------ | --------------------------------------- | -------------------------------------- |
| 正常日统计   | userId=1, period=day, date=2024-01-15   | 成功，在sleep_statistics表生成记录     |
| 正常周统计   | userId=1, period=week, date=2024-01-15  | 成功，计算2024-01-08到2024-01-14的统计 |
| 正常月统计   | userId=1, period=month, date=2024-01-15 | 成功，计算2024年1月的统计              |
| 缺少userId   | period=day, date=2024-01-15             | 失败，返回错误信息                     |
| 无效period   | userId=1, period=year, date=2024-01-15  | 失败，返回周期参数错误                 |
| 无效日期格式 | userId=1, period=day, date=2024/01/15   | 失败，日期解析错误                     |
| 不存在的用户 | userId=999, period=day, date=2024-01-15 | 成功，创建空统计记录                   |

### 2. 查询统计结果（通过睡眠管理API）

**接口**: `GET /api/sleep/statistics`

**描述**: 查询用户的睡眠统计数据（实时计算）

**请求参数**:

| 参数名 | 类型    | 必填 | 说明                                 | 示例         |
| ------ | ------- | ---- | ------------------------------------ | ------------ |
| userId | Integer | 是   | 用户ID                               | 1            |
| period | String  | 否   | 统计周期：day, week, month，默认week | "day"        |
| date   | String  | 否   | 统计日期，格式：yyyy-MM-dd，默认当天 | "2024-01-15" |

**请求示例**:
```
GET http://localhost:9000/api/sleep/statistics?userId=1&period=day&date=2024-01-15
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "userId": 1,
    "statDate": "2024-01-15",
    "statPeriod": "day",
    "totalDays": 1,
    "recordedDays": 1,
    "avgSleepDuration": 450.0,
    "avgSleepQuality": 85.0,
    "avgSleepEfficiency": 92.5,
    "avgSleepLatency": 30.0,
    "avgDeepSleepRatio": 26.67,
    "avgWakeUpCount": 1.0,
    "qualityDays": 1,
    "durationDays": 1,
    "consistencyDays": 0,
    "trendDuration": "stable",
    "trendQuality": "stable"
  }
}
```
