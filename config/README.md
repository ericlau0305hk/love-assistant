# 系统配置说明

## 配置文件
- `system-config-template.yaml` - 配置模板（含所有配置项说明）
- `config.yaml` - 实际配置文件（从模板复制并填入实际值）

---

## 配置项清单

### 🔴 必填项（MVP 运行必需）

| 配置项 | 用途 | 获取方式 |
|--------|------|----------|
| `wechat.app_id` | 小程序身份标识 | 微信公众平台 → 开发 → 开发设置 |
| `wechat.app_secret` | 小程序密钥 | 微信公众平台 → 开发 → 开发设置 |
| `tencent_cloud.secret_id` | 腾讯云 API 密钥 | 腾讯云控制台 → 访问管理 → API密钥管理 |
| `tencent_cloud.secret_key` | 腾讯云 API 密钥 | 腾讯云控制台 → 访问管理 → API密钥管理 |
| `ai.llm.api_key` | AI 文本生成 | 对应 LLM 服务商控制台 |
| `database.mongodb.uri` | 数据存储 | MongoDB Atlas 或腾讯云 MongoDB |

### 🟡 推荐配置（功能完整）

| 配置项 | 用途 | 获取方式 |
|--------|------|----------|
| `tencent_cloud.cos.bucket` | 图片/文件存储 | 腾讯云控制台 → 对象存储 |
| `ai.search.api_key` | 约会灵感搜索 | Tavily 官网注册 |
| `notification.wechat_subscribe.template_id_daily` | 每日任务提醒 | 微信小程序后台 → 订阅消息 |
| `redis.host` | 缓存加速 | 腾讯云 Redis 或本地部署 |

### 🟢 可选配置（增强体验）

| 配置项 | 用途 | 获取方式 |
|--------|------|----------|
| `wechat.encoding_aes_key` | 消息加密 | 小程序后台 → 开发 → 消息推送 |
| `notification.wecom_webhook.webhook_url` | 备用通知 | 企业微信 → 群机器人 |
| `tencent_cloud.scf.namespace` | 云函数部署 | 腾讯云控制台 → 云函数 |

---

## 快速配置步骤

### 1. 微信小程序
1. 访问 https://mp.weixin.qq.com
2. 注册小程序账号
3. 获取 AppID 和 AppSecret

### 2. 腾讯云
1. 访问 https://cloud.tencent.com
2. 开通云开发或云服务器
3. 创建 API 密钥（SecretId/SecretKey）
4. 可选：开通对象存储 COS、MongoDB、Redis

### 3. AI 服务
1. 选择 LLM 服务商（OpenAI / Moonshot / MiniMax）
2. 注册并获取 API Key
3. 可选：注册 Tavily 获取搜索 API Key

### 4. 数据库
- 方案 A：腾讯云 MongoDB（推荐，与小程序同地域）
- 方案 B：MongoDB Atlas（免费额度充足）

---

## 安全配置检查清单

- [ ] 所有密钥未提交到 Git
- [ ] 生产环境使用环境变量注入密钥
- [ ] 数据库已设置访问白名单
- [ ] API 密钥已设置最小权限原则
- [ ] 小程序服务器域名已配置（生产环境）
