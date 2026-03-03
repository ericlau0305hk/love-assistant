# 系统架构设计文档

> Love Assistant - 情侣AI助手  
> 版本: MVP v1.0 (云开发版)  
> 日期: 2025-03-03

---

## 1. 技术选型确认

### 1.1 前端技术栈

- [x] **小程序原生** 
- [ ] Taro
- [ ] UniApp
- [ ] 其他

**选型理由：**
- 与腾讯云开发生态无缝集成
- 云开发 SDK 直接支持
- 免运维，专注业务开发

### 1.2 后端部署方式

- [x] **云开发 (TCB)**
- [ ] 云函数
- [ ] CVM + Node.js
- [ ] 其他

**选型理由：**
- 免服务器运维
- 自动弹性扩缩容
- 与小程序深度集成
- 云函数按调用计费，初期成本低

### 1.3 数据库选型

- [ ] MongoDB
- [ ] MySQL
- [x] **云开发数据库** (云开发自带 JSON 数据库)
- [ ] 其他

**选型理由：**
- 与云开发无缝集成
- JSON 格式，Schema 灵活
- 自动备份，免运维
- 实时数据推送能力（可选）

### 1.4 AI 服务方案

- [ ] OpenAI
- [x] **Moonshot (Kimi)**
- [ ] MiniMax
- [ ] 其他

**统一使用 Moonshot：**
| 功能 | AI服务 | 模型 |
|------|--------|------|
| 每日情话生成 | Moonshot | moonshot-v1-8k |
| 礼物推荐 | Moonshot | moonshot-v1-8k |
| 任务点评 | Moonshot | moonshot-v1-8k |

---

## 2. 系统架构图

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         用户 (微信)                              │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTPS/WSS
┌───────────────────────────▼─────────────────────────────────────┐
│                      微信小程序                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐      │
│  │   礼物推荐    │  │   每日任务    │  │    每日情话       │      │
│  │   pages/     │  │   pages/     │  │    pages/        │      │
│  └──────────────┘  └──────────────┘  └──────────────────┘      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              云开发 SDK (wx.cloud)                       │   │
│  │   - 云函数调用   - 数据库操作   - 云存储   - 登录鉴权    │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    腾讯云开发 (TCB)                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                      云函数                              │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │   │
│  │  │  auth    │ │  gifts   │ │  tasks   │ │  quotes  │  │   │
│  │  │  登录    │ │  礼物    │ │  任务    │ │  情话    │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │   │
│  │  ┌──────────┐ ┌──────────┐                            │   │
│  │  │  users   │ │   ai     │                            │   │
│  │  │  用户    │ │  AI调用  │                            │   │
│  │  └──────────┘ └──────────┘                            │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   云开发数据库                           │   │
│  │   - users       用户集合                                │   │
│  │   - gifts       礼物集合                                │   │
│  │   - tasks       任务模板                                │   │
│  │   - userTasks   用户任务记录                             │   │
│  │   - quotes      情话记录                                │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   云存储                                 │   │
│  │   - 用户头像                                            │   │
│  │   - 任务完成照片                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────────────┐
│                   外部服务                                       │
│  ┌─────────────────────┐  ┌─────────────────────┐               │
│  │   微信服务器         │  │    Moonshot AI      │               │
│  │   (openid获取)      │  │   情话/礼物/点评    │               │
│  └─────────────────────┘  └─────────────────────┘               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   云开发定时触发器                               │
│         每日 8:00  生成并推送情话                               │
│         每日 9:00  生成每日任务                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 云开发架构特点

```
云开发环境 (Love-Assistant-Prod)
├── 云函数 (Cloud Functions)
│   ├── auth/                 # 登录相关
│   │   └── login.js          # 微信登录，返回自定义登录态
│   │
│   ├── gifts/                # 礼物模块
│   │   ├── getRecommendations.js
│   │   ├── refreshRecommendations.js
│   │   ├── updateStatus.js
│   │   └── submitFeedback.js
│   │
│   ├── tasks/                # 任务模块
│   │   ├── getTodayTask.js
│   │   ├── completeTask.js
│   │   ├── skipTask.js
│   │   ├── getHistory.js
│   │   └── generateDailyTask.js  # 定时触发
│   │
│   ├── quotes/               # 情话模块
│   │   ├── getTodayQuote.js
│   │   ├── getHistory.js
│   │   ├── toggleFavorite.js
│   │   └── generateQuote.js      # 定时触发
│   │
│   ├── users/                # 用户模块
│   │   ├── getProfile.js
│   │   ├── updateProfile.js
│   │   └── getPointsHistory.js
│   │
│   └── ai/                   # AI 服务封装
│       └── moonshot.js       # 统一调用 Moonshot API
│
├── 数据库 (JSON Document)
│   └── 5 个集合 (见 db-schema.md)
│
├── 云存储
│   └── photos/               # 用户上传的任务照片
│
└── 定时触发器
    ├── daily-quote-generator    # 每日 8:00
    └── daily-task-generator     # 每日 9:00
```

### 2.3 数据流图

```
用户登录
    │
    ▼
微信小程序 ──wx.login()──▶ 微信服务器
    │                           │
    │◀────code + openid───────┘
    │
    ▼
调用云函数 auth/login
    │
    ▼
云开发数据库 users 集合
    │
    ▼
返回自定义登录态 ──▶ 小程序存储

---

礼物推荐流程
    │
    ▼
用户点击"礼物推荐"
    │
    ▼
调用云函数 gifts/getRecommendations
    │
    ▼
查询用户画像 (云数据库)
    │
    ▼
调用 Moonshot API (服务端)
    │
    ▼
AI 生成推荐列表
    │
    ▼
聚合购买链接
    │
    ▼
保存到 gifts 集合
    │
    ▼
返回推荐结果 ──▶ 小程序展示

---

每日任务流程
    │
    ▼
定时触发器 (每日 9:00)
    │
    ▼
调用云函数 tasks/generateDailyTask
    │
    ▼
AI 生成任务 / 从任务池随机
    │
    ▼
保存到 userTasks 集合
    │
    ▼
推送微信订阅消息
```

---

## 3. 模块划分

### 3.1 云函数结构

```
cloudfunctions/
├── auth/
│   └── login/
│       ├── index.js
│       └── config.json
│
├── gifts/
│   ├── getRecommendations/
│   ├── refreshRecommendations/
│   ├── updateStatus/
│   ├── submitFeedback/
│   └── getHistory/
│
├── tasks/
│   ├── getTodayTask/
│   ├── completeTask/
│   ├── skipTask/
│   ├── getHistory/
│   └── generateDailyTask/      # 定时触发
│
├── quotes/
│   ├── getTodayQuote/
│   ├── getHistory/
│   ├── toggleFavorite/
│   ├── generateQuote/          # 定时触发
│   └── generateDailyQuote/     # 定时触发
│
├── users/
│   ├── getProfile/
│   ├── updateProfile/
│   └── getPointsHistory/
│
└── common/
    └── moonshot/               # AI 服务封装
        ├── index.js
        └── utils.js
```

### 3.2 小程序目录结构

```
miniprogram/
├── app.js                      # 应用入口
├── app.json                    # 全局配置
├── app.wxss                    # 全局样式
├── config.js                   # 云开发环境配置
│
├── cloudfunctions/             # 云函数本地开发目录
│   └── (同 3.1 结构)
│
├── pages/
│   ├── index/                  # 首页 - 今日概览
│   │   ├── index.wxml
│   │   ├── index.wxss
│   │   └── index.js
│   │
│   ├── gifts/
│   │   ├── list.js             # 礼物推荐列表
│   │   ├── detail.js           # 礼物详情
│   │   └── history.js          # 礼物历史
│   │
│   ├── tasks/
│   │   ├── today.js            # 今日任务
│   │   ├── complete.js         # 完成打卡
│   │   └── history.js          # 任务历史
│   │
│   ├── quotes/
│   │   ├── today.js            # 今日情话
│   │   └── history.js          # 历史情话
│   │
│   └── profile/
│       └── index.js            # 我的页面
│
├── components/                 # 公共组件
│   ├── gift-card/
│   ├── task-card/
│   └── quote-card/
│
└── utils/
    ├── cloud.js                # 云开发封装
    ├── auth.js                 # 登录逻辑
    └── storage.js              # 本地存储
```

---

## 4. 云开发配置

### 4.1 环境配置

```javascript
// config.js
const config = {
  // 云开发环境ID (从云开发控制台获取)
  env: 'love-assistant-prod-xxx',
  
  // 云函数路由
  functions: {
    login: 'auth/login',
    getGifts: 'gifts/getRecommendations',
    refreshGifts: 'gifts/refreshRecommendations',
    // ...
  },
  
  // 外部 API
  apis: {
    moonshot: 'https://api.moonshot.cn/v1'
  }
}

module.exports = config
```

### 4.2 云开发权限配置

```json
// database.rules
{
  "users": {
    "read": "auth.openid == doc._openid",
    "write": "auth.openid == doc._openid"
  },
  "gifts": {
    "read": "auth.openid == doc._openid",
    "write": "auth.openid == doc._openid"
  },
  "userTasks": {
    "read": "auth.openid == doc._openid",
    "write": "auth.openid == doc._openid"
  },
  "quotes": {
    "read": "auth.openid == doc._openid",
    "write": "auth.openid == doc._openid"
  },
  "dailyTasks": {
    "read": true,           // 任务模板可读
    "write": false          // 仅管理员可写
  }
}
```

---

## 5. 安全设计

### 5.1 认证流程

```
小程序 wx.login() 
    │
    ▼
获取 code
    │
    ▼
调用云函数 auth/login
    │
    ▼
云函数用 code 换取 openid (服务端)
    │
    ▼
查询/创建用户记录
    │
    ▼
返回自定义登录态 (可选JWT)
    │
    ▼
小程序存储登录态
```

### 5.2 数据安全

- 云开发数据库权限规则控制
- 每个用户只能访问自己的数据 (`_openid` 匹配)
- 敏感操作在云函数中执行

### 5.3 AI API 安全

- Moonshot API Key 存储在云函数环境变量
- 小程序不直接调用 AI API

---

## 6. 成本估算

| 服务 | 用量预估 | 月费用 |
|------|----------|--------|
| **云开发基础套餐** | 包含免费额度 | 0元 |
| 云函数调用 | ~1000次/月 | ~5元 |
| 数据库读 | ~10000次/月 | 0元 (免费额度内) |
| 数据库写 | ~5000次/月 | 0元 (免费额度内) |
| 云存储 | ~1GB | 0元 (免费额度内) |
| 外网出流量 | ~5GB | ~5元 |
| **Moonshot API** | ~300次/月 | ~10元 |
| **总计** | | **~20元/月** |

---

## 7. 云开发 vs 传统部署对比

| 维度 | 云开发 (当前) | 传统部署 (原方案) |
|------|--------------|------------------|
| 运维成本 | 几乎为零 | 需要服务器运维 |
| 开发效率 | 高，SDK集成 | 中等 |
| 弹性扩容 | 自动 | 手动配置 |
| 数据库 | JSON 灵活 | SQL 结构化 |
| 费用 | ~20元/月 | ~200元/月 |
| 可控性 | 受平台限制 | 完全可控 |
| 长期演进 | 适合MVP快速验证 | 适合大规模生产 |

---

*文档版本: v1.0*  
*最后更新: 2025-03-03*
