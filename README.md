# Love Assistant - 情侣AI助手

一个专注于情侣互动、礼物推荐和爱情经营的微信小程序。

## MVP 功能

- 🎁 **礼物推荐引擎** - 基于预算和偏好的智能礼物推荐
- 💌 **每日情话** - AI生成的个性化浪漫情话
- 📋 **每日任务** - 增进感情的小任务

## 技术栈

- **前端**: 微信小程序原生
- **后端**: 腾讯云开发 (TCB)
- **数据库**: 云开发数据库
- **AI**: Moonshot (Kimi)

## 项目结构

```
├── src/
│   ├── frontend/wechat-app/     # 微信小程序
│   │   ├── pages/               # 页面
│   │   ├── utils/               # 工具函数
│   │   ├── app.js               # 应用入口
│   │   ├── app.json             # 应用配置
│   │   └── app.wxss             # 全局样式
│   └── backend/
│       ├── cloud/functions/     # 云函数
│       │   ├── login/           # 用户登录
│       │   ├── recommendGift/   # 礼物推荐
│       │   ├── generateQuote/   # 情话生成
│       │   ├── getDailyTasks/   # 获取任务
│       │   └── completeTask/    # 完成任务
│       └── database/            # 数据库脚本
├── docs/
│   ├── architecture/            # 架构文档
│   ├── api/                     # API文档
│   └── plan/                    # 项目计划
└── config/                      # 配置模板
```

## 快速开始

### 1. 配置环境
复制 `config/system-config-template.yaml` 为 `config.yaml` 并填入实际配置：
- 微信小程序 AppID
- 腾讯云开发环境 ID
- Moonshot API Key

### 2. 部署云函数
```bash
cd src/backend/cloud/functions/
# 使用微信开发者工具上传云函数
```

### 3. 初始化数据库
在腾讯云开发控制台执行 `src/backend/database/init.js`

### 4. 运行小程序
使用微信开发者工具打开 `src/frontend/wechat-app`

## 开发规范

- 提交规范: `feat:`, `fix:`, `doc:`, `chore:`
- 代码注释: 关键逻辑添加注释
- 配置分离: 敏感信息使用环境变量

## 文档

- [系统架构设计](docs/architecture/system-design.md)
- [数据库设计](docs/architecture/db-schema.md)
- [API接口规范](docs/api/openapi.yaml)

## License

MIT
