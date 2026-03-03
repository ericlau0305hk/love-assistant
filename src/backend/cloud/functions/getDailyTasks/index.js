const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const $ = db.command.aggregate

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  try {
    // 检查今日任务是否已生成
    const todayTasksRes = await db.collection('userTasks').where({
      _openid: wxContext.OPENID,
      date: today.toISOString().split('T')[0]
    }).get()
    
    let tasks = []
    
    if (todayTasksRes.data.length === 0) {
      // 今日任务未生成，从任务池随机选择3个
      const taskPoolRes = await db.collection('dailyTasks').get()
      const taskPool = taskPoolRes.data
      
      if (taskPool.length > 0) {
        // 随机选择3个任务
        const shuffled = taskPool.sort(() => 0.5 - Math.random())
        const selectedTasks = shuffled.slice(0, 3)
        
        // 创建今日任务记录
        for (const task of selectedTasks) {
          const userTask = {
            _openid: wxContext.OPENID,
            taskId: task._id,
            content: task.content,
            category: task.category,
            completed: false,
            date: today.toISOString().split('T')[0],
            createdAt: db.serverDate(),
            completedAt: null
          }
          
          const addRes = await db.collection('userTasks').add({
            data: userTask
          })
          
          tasks.push({ ...userTask, _id: addRes._id })
        }
      }
    } else {
      // 返回今日任务
      tasks = todayTasksRes.data
    }
    
    return {
      success: true,
      tasks: tasks.map(t => ({
        id: t._id,
        content: t.content,
        category: t.category,
        completed: t.completed
      }))
    }
  } catch (err) {
    console.error('获取任务失败:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
