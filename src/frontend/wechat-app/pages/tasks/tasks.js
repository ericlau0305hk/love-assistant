Page({
  data: {
    tasks: [],
    completedCount: 0,
    totalCount: 0,
    progress: 0
  },

  onLoad() {
    this.loadTasks()
  },

  onShow() {
    this.loadTasks()
  },

  onPullDownRefresh() {
    this.loadTasks().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  loadTasks() {
    return new Promise((resolve) => {
      wx.cloud.callFunction({
        name: 'getDailyTasks'
      }).then(res => {
        if (res.result && res.result.success) {
          const tasks = res.result.tasks.map(t => ({
            ...t,
            completedAt: t.completedAt ? this.formatTime(t.completedAt) : null
          }))
          const completed = tasks.filter(t => t.completed).length
          const total = tasks.length
          const progress = total > 0 ? (completed / total) * 100 : 0

          this.setData({
            tasks: tasks,
            completedCount: completed,
            totalCount: total,
            progress: progress
          })
        }
        resolve()
      }).catch(err => {
        console.error('加载任务失败:', err)
        resolve()
      })
    })
  },

  formatTime(dateStr) {
    const d = new Date(dateStr)
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  },

  toggleTask(e) {
    const id = e.currentTarget.dataset.id
    const task = this.data.tasks.find(t => t._id === id || t.id === id)
    
    if (!task) return

    wx.cloud.callFunction({
      name: 'completeTask',
      data: { taskId: id }
    }).then(res => {
      if (res.result && res.result.success) {
        const newStatus = res.result.completed
        wx.showToast({
          title: newStatus ? '已完成' : '已取消',
          icon: 'success'
        })
        this.loadTasks()
      }
    }).catch(err => {
      wx.showToast({ title: '操作失败', icon: 'error' })
      console.error(err)
    })
  }
})
