# 数据库集合说明

## users - 用户集合
- _openid, nickname, avatar, preferences, createdAt

## quotes - 情话记录
- _openid, content, style, type, createdAt

## gifts - 礼物记录
- _openid, name, category, budget, tags, status, createdAt

## dailyTasks - 任务模板
- content, category, difficulty

## userTasks - 用户任务记录
- _openid, taskId, content, completed, date, createdAt
