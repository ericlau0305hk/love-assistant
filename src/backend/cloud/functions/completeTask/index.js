const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { taskId } = event
  const wxContext = cloud.getWXContext()
  
  try {
    // 获取任务当前状态
    const taskRes = await db.collection('userTasks').doc(taskId).get()
    const task = taskRes.data
    
    // 验证权限
    if (task._openid !== wxContext.OPENID) {
      return {
        success: false,
        error: '无权限'
      }
    }
    
    // 切换完成状态
    const newStatus = !task.completed
    
    await db.collection('userTasks').doc(taskId).update({
      data: {
        completed: newStatus,
        completedAt: newStatus ? db.serverDate() : null
      }
    })
    
    return {
      success: true,
      completed: newStatus
    }
  } catch (err) {
    console.error('更新任务失败:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
