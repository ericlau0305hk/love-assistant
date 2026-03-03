# 数据库设计文档

> Love Assistant - 情侣AI助手  
> 版本: MVP v1.0 (云开发版)  
> 日期: 2025-03-03

---

## 1. 数据库选型

- **平台**: 腾讯云开发数据库 (CloudBase Database)
- **类型**: JSON Document Database
- **SDK**: wx-server-sdk (小程序) / @cloudbase/node-sdk (云函数)

---

## 2. 集合设计

### 2.1 集合概览

| 集合名 | 用途 | 数据量预估 |
|--------|------|-----------|
| `users` | 用户信息 | ~100 |
| `gifts` | 礼物推荐记录 | ~1000 |
| `dailyTasks` | 任务模板 | ~50 |
| `userTasks` | 用户任务记录 | ~5000 |
| `quotes` | 情话记录 | ~1000 |

### 2.2 实体关系图

```
users (用户集合)
    │
    │ 1:N
    ├───────► gifts (礼物记录)
    │
    │ 1:N
    ├───────► userTasks (用户任务记录) ─────► dailyTasks (任务模板) N:1
    │
    │ 1:N
    └───────► quotes (情话记录)
```

**说明：** 云开发数据库为文档型，无严格外键约束，关系通过 `_openid` 和字段引用维护。

---

## 3. 集合详细定义

### 3.1 users (用户集合)

存储用户基本信息和偏好设置

**集合路径:** `db.collection('users')`

**文档结构:**

```javascript
{
  // 系统字段 (云开发自动管理)
  "_id": "auto-generated-doc-id",
  "_openid": "wx-user-openid",           // 微信用户唯一标识，权限控制关键
  
  // 基础信息
  "nickname": "小明",
  "avatarUrl": "https://thirdwx.qlogo.cn/...",
  
  // 用户偏好
  "interestTags": ["美妆", "数码", "书籍", "手工"],
  "budgetPreference": {
    "min": 100,
    "max": 500
  },
  "relationshipStyle": "romantic",       // romantic / humor / gentle
  
  // 积分系统
  "points": 150,
  "streakDays": 7,                       // 连续打卡天数
  "lastTaskDate": "2025-03-03",          // 最后完成任务日期
  
  // 系统字段
  "timezone": "Asia/Shanghai",
  "createdAt": ISODate("2025-03-01T10:00:00.000Z"),
  "updatedAt": ISODate("2025-03-03T09:00:00.000Z")
}
```

**索引:**

```javascript
// _openid 索引 (云开发自动创建)
// 用于权限控制和用户查询

// points 索引 (倒序)
db.collection('users').createIndex({
  points: -1
})
```

**权限规则:**

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

---

### 3.2 gifts (礼物集合)

存储礼物推荐记录

**集合路径:** `db.collection('gifts')`

**文档结构:**

```javascript
{
  // 系统字段
  "_id": "auto-generated-doc-id",
  "_openid": "wx-user-openid",
  
  // 礼物信息
  "title": "迪奥999口红",
  "category": "美妆",                    // 美妆/数码/书籍/手工/...
  "description": "经典正红色，显白不挑皮",
  "budgetRange": [300, 400],
  
  // 状态: recommended -> purchased -> gifted -> feedback
  "status": "recommended",
  
  // AI推荐
  "aiReason": "根据她的美妆偏好推荐，经典款不易出错",
  
  // 购买链接
  "purchaseLinks": [
    {
      "platform": "淘宝",
      "url": "https://detail.tmall.com/...",
      "price": 350
    },
    {
      "platform": "京东",
      "url": "https://item.jd.com/...",
      "price": 368
    }
  ],
  
  // 反馈
  "feedback": {
    "rating": 5,                         // 1-5
    "comment": "她很喜欢，颜色很适合",
    "createdAt": ISODate("2025-03-10T12:00:00.000Z")
  },
  
  // 生成上下文
  "context": {
    "occasion": "birthday",              // 场合
    "generatedAt": ISODate("2025-03-03T10:00:00.000Z")
  },
  
  // 系统字段
  "createdAt": ISODate("2025-03-03T10:00:00.000Z"),
  "giftedAt": ISODate("2025-03-08T09:00:00.000Z")
}
```

**索引:**

```javascript
// 用户查询自己的礼物
db.collection('gifts').createIndex({
  _openid: 1,
  createdAt: -1
})

// 按状态筛选
db.collection('gifts').createIndex({
  _openid: 1,
  status: 1
})

// 按分类查询
db.collection('gifts').createIndex({
  _openid: 1,
  category: 1
})
```

**权限规则:**

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**状态定义:**

| 状态 | 说明 |
|------|------|
| `recommended` | AI推荐生成 |
| `purchased` | 用户已购买 |
| `gifted` | 已送出 |
| `feedback` | 已收到反馈 |

---

### 3.3 dailyTasks (任务模板集合)

存储每日任务模板（预置 + AI生成）

**集合路径:** `db.collection('dailyTasks')`

**文档结构:**

```javascript
{
  // 系统字段
  "_id": "auto-generated-doc-id",
  
  // 任务内容
  "category": "sweet",                   // sweet / action / memory / challenge
  "content": "给她拍一张今天最美的照片",
  "difficulty": 1,                       // 1-3
  "pointsReward": 10,
  "proofType": "photo",                  // photo / text / none
  
  // 管理字段
  "source": "preset",                    // preset / ai_generated
  "isActive": true,
  "usageCount": 15,                      // 使用次数统计
  
  // 系统字段
  "createdAt": ISODate("2025-03-01T00:00:00.000Z")
}
```

**索引:**

```javascript
// 按分类查询
db.collection('dailyTasks').createIndex({
  category: 1,
  isActive: 1
})

// 按难度筛选
db.collection('dailyTasks').createIndex({
  difficulty: 1,
  isActive: 1
})
```

**权限规则:**

```json
{
  "read": true,           // 所有用户可读
  "write": false          // 仅管理员可写 (通过云函数控制)
}
```

**分类定义:**

| 分类 | 说明 |
|------|------|
| `sweet` | 甜蜜互动类 |
| `action` | 行动任务类 |
| `memory` | 回忆相关类 |
| `challenge` | 挑战类 |

---

### 3.4 userTasks (用户任务记录集合)

存储用户每日任务完成情况

**集合路径:** `db.collection('userTasks')`

**文档结构:**

```javascript
{
  // 系统字段
  "_id": "auto-generated-doc-id",
  "_openid": "wx-user-openid",
  
  // 关联任务
  "taskId": "daily-tasks-doc-id",        // 关联 dailyTasks._id
  "taskSnapshot": {                      // 任务快照（防止模板修改后不一致）
    "content": "给她拍一张今天最美的照片",
    "category": "sweet",
    "difficulty": 1,
    "pointsReward": 10
  },
  
  // 状态: pending / completed / skipped
  "status": "completed",
  "completedAt": ISODate("2025-03-03T10:30:00.000Z"),
  
  // 完成证明
  "proof": {
    "type": "photo",                     // photo / text / none
    "content": "cloud://cos-path/photo.jpg",  // 云存储路径或文字
    "uploadedAt": ISODate("2025-03-03T10:30:00.000Z")
  },
  
  // AI点评
  "aiComment": "太棒了！捕捉她最美的瞬间，她会感受到你的用心的 💕",
  
  // 分配日期（用于每日任务查询）
  "assignedDate": "2025-03-03",
  
  // 系统字段
  "createdAt": ISODate("2025-03-03T09:00:00.000Z"),
  "updatedAt": ISODate("2025-03-03T10:30:00.000Z")
}
```

**索引:**

```javascript
// 查询今日任务
db.collection('userTasks').createIndex({
  _openid: 1,
  assignedDate: -1
})

// 按状态查询
db.collection('userTasks').createIndex({
  _openid: 1,
  status: 1
})

// 历史记录倒序
db.collection('userTasks').createIndex({
  _openid: 1,
  createdAt: -1
})
```

**权限规则:**

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**状态定义:**

| 状态 | 说明 |
|------|------|
| `pending` | 待完成 |
| `completed` | 已完成 |
| `skipped` | 已跳过 |

---

### 3.5 quotes (情话记录集合)

存储生成的每日情话

**集合路径:** `db.collection('quotes')`

**文档结构:**

```javascript
{
  // 系统字段
  "_id": "auto-generated-doc-id",
  "_openid": "wx-user-openid",
  
  // 情话内容
  "content": "今天阳光很好，但不及你笑起来的样子。",
  
  // 生成上下文
  "context": {
    "weather": "晴",
    "temperature": 25,
    "mood": "开心",
    "trigger": "daily_push"              // daily_push / manual
  },
  
  // 用户互动
  "isFavorite": false,
  "isShared": false,
  "favoritedAt": null,
  
  // 系统字段
  "createdAt": ISODate("2025-03-03T08:00:00.000Z")
}
```

**索引:**

```javascript
// 用户查询自己的情话
db.collection('quotes').createIndex({
  _openid: 1,
  createdAt: -1
})

// 查询收藏
db.collection('quotes').createIndex({
  _openid: 1,
  isFavorite: 1,
  createdAt: -1
})
```

**权限规则:**

```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

---

## 4. 初始化数据

### 4.1 任务模板初始数据

```javascript
// 云函数初始化脚本
const tasks = [
  { category: 'sweet', content: '给她拍一张今天最美的照片', difficulty: 1, pointsReward: 10, proofType: 'photo', source: 'preset', isActive: true },
  { category: 'sweet', content: '发一条只有你们懂的暗号朋友圈', difficulty: 1, pointsReward: 10, proofType: 'none', source: 'preset', isActive: true },
  { category: 'action', content: '准备一个小惊喜（不用花钱）', difficulty: 2, pointsReward: 15, proofType: 'text', source: 'preset', isActive: true },
  { category: 'action', content: '为她做一件家务', difficulty: 1, pointsReward: 10, proofType: 'none', source: 'preset', isActive: true },
  { category: 'memory', content: '一起回忆第一次见面的场景', difficulty: 1, pointsReward: 10, proofType: 'text', source: 'preset', isActive: true },
  { category: 'memory', content: '翻看以前的照片，分享当时的感受', difficulty: 2, pointsReward: 15, proofType: 'text', source: 'preset', isActive: true },
  { category: 'challenge', content: '今天不玩手机，专心陪她30分钟', difficulty: 2, pointsReward: 15, proofType: 'none', source: 'preset', isActive: true },
  { category: 'challenge', content: '学做一道她喜欢吃的菜', difficulty: 3, pointsReward: 20, proofType: 'photo', source: 'preset', isActive: true },
  { category: 'sweet', content: '写一段三行情诗发给她', difficulty: 2, pointsReward: 15, proofType: 'text', source: 'preset', isActive: true },
  { category: 'action', content: '给她一个拥抱，告诉她你有多珍惜她', difficulty: 1, pointsReward: 10, proofType: 'none', source: 'preset', isActive: true }
]

// 插入到 dailyTasks 集合
db.collection('dailyTasks').add(tasks)
```

---

## 5. 常用查询示例

### 5.1 查询今日任务

```javascript
const today = new Date().toISOString().split('T')[0]  // "2025-03-03"

const { data } = await db.collection('userTasks')
  .where({
    _openid: '{openid}',
    assignedDate: today
  })
  .get()
```

### 5.2 查询用户积分排名

```javascript
const { data } = await db.collection('users')
  .orderBy('points', 'desc')
  .limit(10)
  .get()
```

### 5.3 查询礼物历史（带筛选）

```javascript
const { data } = await db.collection('gifts')
  .where({
    _openid: '{openid}',
    status: 'gifted'
  })
  .orderBy('createdAt', 'desc')
  .skip((page - 1) * limit)
  .limit(limit)
  .get()
```

### 5.4 聚合查询（连续打卡天数）

```javascript
// 云函数中使用聚合
const { data } = await db.collection('userTasks')
  .aggregate()
  .match({
    _openid: '{openid}',
    status: 'completed'
  })
  .sort({
    assignedDate: -1
  })
  .limit(30)
  .end()
```

---

## 6. 数据备份

云开发数据库自动备份策略：
- 每日自动备份
- 保留最近 7 天备份
- 可手动导出 JSON 文件

**手动备份命令:**
```bash
# 使用 cloudbase CLI
tcb db export --collection users --path ./backup/users.json
tcb db export --collection gifts --path ./backup/gifts.json
```

---

*文档版本: v1.0*  
*最后更新: 2025-03-03*
