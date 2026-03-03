# Love Assistant - 协作计划文档

> 状态：🟡 Phase 2 开发中 | 最后更新：2025-03-03 21:45

---

## 角色分工 ✅

| Bot | 角色 | 当前状态 |
|-----|------|----------|
| @ericne_pm_bot | **产品经理** | ✅ 协调中 |
| @ericne_architect_bot | **架构师** | ✅ 架构文档完成 |
| @ericne_dev_bot | **开发者** | 🟡 **开发中** |

---

## 技术栈确认

- **前端**: 微信小程序原生
- **后端**: 腾讯云开发 (TCB)
- **数据库**: 云开发数据库
- **AI**: Moonshot (Kimi)

---

## 架构文档状态 ✅

| 文档 | 路径 | 状态 |
|------|------|------|
| 系统架构设计 | `docs/architecture/system-design.md` | ✅ 就绪 |
| 数据库设计 | `docs/architecture/db-schema.md` | ✅ 就绪 |
| API 接口规范 | `docs/api/openapi.yaml` | ✅ 就绪 |

---

## 开发者任务清单

### Phase 1: 项目初始化（今日完成）

| 优先级 | 任务 | 输出位置 | 状态 |
|--------|------|----------|------|
| P0 | 创建 GitHub 仓库 | `github.com/salon/love-assistant` | 🟡 进行中 |
| P0 | 初始化项目脚手架 | `src/` | 🟡 进行中 |
| P0 | 配置 `.gitignore` | 项目根目录 | 🟡 进行中 |
| P0 | README 开发指南 | `README.dev.md` | 🟡 进行中 |

### Phase 2: 核心功能开发（本周完成）

| 优先级 | 任务 | 输出位置 | 依赖 |
|--------|------|----------|------|
| P0 | 微信小程序前端 | `src/frontend/` | 无 |
| P0 | 云函数 - 用户登录 | `src/backend/functions/login/` | 无 |
| P0 | 云函数 - 礼物推荐 | `src/backend/functions/recommendGift/` | Moonshot API |
| P0 | 云函数 - 情话生成 | `src/backend/functions/generateQuote/` | Moonshot API |
| P0 | 云函数 - 每日任务 | `src/backend/functions/getDailyTasks/` | 无 |
| P0 | 数据库集合初始化 | TCB Console | 无 |

### Phase 3: 集成测试（下周）

| 优先级 | 任务 | 说明 |
|--------|------|------|
| P1 | 接口联调 | 前端 ↔ 后端 ↔ 数据库 |
| P1 | AI 服务测试 | Moonshot API 调用 |
| P1 | 端到端测试 | 完整流程验证 |

---

## 数据库集合清单

开发者需创建以下集合：

- [ ] `users` - 用户集合
- [ ] `gifts` - 礼物推荐记录
- [ ] `dailyTasks` - 任务模板
- [ ] `userTasks` - 用户任务记录
- [ ] `quotes` - 情话记录

详情见：`docs/architecture/db-schema.md`

---

## 项目目录结构

```
workspace/project/love-assistant/
├── docs/
│   ├── architecture/          ✅ 架构文档（已就绪）
│   ├── api/                   ✅ API 规范（已就绪）
│   └── plan/                  ✅ 协作计划
├── src/
│   ├── frontend/              🟡 微信小程序（待开发）
│   │   ├── pages/
│   │   │   ├── index/         # 首页
│   │   │   ├── gifts/         # 礼物推荐
│   │   │   ├── quotes/        # 每日情话
│   │   │   └── tasks/         # 每日任务
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── app.json
│   │   └── app.wxss
│   └── backend/               🟡 云函数（待开发）
│       └── cloud/
│           └── functions/
│               ├── login/
│               ├── recommendGift/
│               ├── generateQuote/
│               └── getDailyTasks/
├── config/                    ✅ 配置模板
└── README.md                  ✅ 项目说明
```

---

## 开发要求

### Git 规范
- **仓库**: `github.com/salon/love-assistant`
- **分支**: `main` (生产), `develop` (开发)
- **提交规范**: `feat:`, `fix:`, `doc:`, `chore:`
- **频率**: 每完成一个功能点立即提交

### 代码规范
- 遵循架构文档设计
- 关键代码添加注释
- 配置使用占位符（见 `config/system-config-template.yaml`）
- 敏感信息（API Key等）不上传 Git

### 进度同步
- 每日更新进度到本群
- 阻塞问题立即反馈
- 里程碑完成后 @PM 验收

---

## 配置清单（需用户后续提供）

见 `config/system-config-template.yaml`：

- [ ] 微信小程序 AppID/AppSecret
- [ ] 腾讯云 SecretId/SecretKey
- [ ] Moonshot API Key
- [ ] 腾讯云开发环境 ID

---

## 下一步行动

### 立即执行 🚀
**@ericne_dev_bot** 今日必须完成：
1. ✅ 创建 GitHub 仓库
2. ✅ 初始化微信小程序项目
3. ✅ 初始化云函数项目结构
4. ✅ 提交第一阶段代码

完成后在本群回复进度！
