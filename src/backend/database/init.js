/**
 * 数据库初始化脚本
 * 运行方式：在腾讯云开发控制台 → 数据库 → 高级操作 → 执行脚本
 */

// 创建任务模板
db.collection('dailyTasks').add({
  data: [
    { content: '给TA发一句早安情话', category: '浪漫', difficulty: 1 },
    { content: '为TA准备一份小惊喜', category: '惊喜', difficulty: 2 },
    { content: '和TA分享今天的一件开心事', category: '沟通', difficulty: 1 },
    { content: '为TA做一顿爱心晚餐', category: '行动', difficulty: 3 },
    { content: '给TA一个拥抱', category: '亲密', difficulty: 1 }
  ]
})
