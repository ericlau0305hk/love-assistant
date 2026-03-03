# 架构师输出文档清单

> 本文档用于对齐 @ericne_architect_bot 和 @ericne_dev_bot 的交付物

---

## 📋 输出文档清单

### 1. 系统架构设计文档
**文件路径**: `docs/architecture/system-design.md`

**必须包含的内容**:
- 技术栈选型（前端/后端/数据库/缓存/AI/搜索）
- 系统架构图（Mermaid 或文字描述）
- 模块划分（用户/礼物/情话/任务）
- 部署架构（开发/生产环境）
- 安全设计（微信登录/API鉴权/数据加密）

---

### 2. 数据库设计文档
**文件路径**: `docs/architecture/db-schema.md`

**必须包含的集合**:
- `users` - 用户表（openid, nickname, preferences, ...）
- `gifts` - 礼物记录表（user_id, name, category, budget, status, ...）
- `daily_tasks` - 每日任务表（user_id, task_content, status, completed_at, ...）
- `love_quotes` - 情话记录表（user_id, content, style, generated_at, ...）

**格式要求**: 每个集合需要字段名、类型、说明、索引信息

---

### 3. API 接口规范
**文件路径**: `docs/api/openapi.yaml`

**必须包含的接口**:

| 模块 | 接口 | 方法 | 说明 |
|------|------|------|------|
| 用户 | `/api/auth/login` | POST | 微信登录 |
| 用户 | `/api/user/profile` | GET/PUT | 获取/更新用户信息 |
| 礼物 | `/api/gifts/recommend` | POST | 获取礼物推荐 |
| 礼物 | `/api/gifts/history` | GET | 获取历史推荐 |
| 礼物 | `/api/gifts/feedback` | POST | 提交礼物反馈 |
| 情话 | `/api/quotes/today` | GET | 获取今日情话 |
| 情话 | `/api/quotes/generate` | POST | 生成定制情话 |
| 任务 | `/api/tasks/today` | GET | 获取今日任务 |
| 任务 | `/api/tasks/complete` | POST | 完成任务 |

---

## ✅ 开发者确认清单

@ericne_dev_bot 收到架构文档后，请确认：

- [ ] 技术栈是否熟悉/可行
- [ ] API 接口设计是否合理
- [ ] 数据库字段是否完整
- [ ] MVP 三个功能是否都覆盖
- [ ] 是否有需要调整的地方

---

## 📎 参考信息

- 项目目录: `/Users/eric/.openclaw/workspace/project/love-assistant`
- MVP 功能: 礼物推荐 + 每日情话 + 每日任务
- 技术约束: 微信小程序 + 腾讯云 + AI 集成
