Page({
  data: {
    greeting: '',
    currentDate: '',
    todayQuote: {
      content: '你是我今生最美的遇见，也是我此生仅有的一次执着。',
      author: ''
    },
    todayTasks: [],
    completedTasks: 0,
    totalTasks: 3
  },

  onLoad() {
    this.setGreeting()
    this.setCurrentDate()
    this.loadTodayQuote()
    this.loadTodayTasks()
  },

  onShow() {
    this.loadTodayTasks()
  },

  // 设置问候语
  setGreeting() {
    const hour = new Date().getHours()
    let greeting = '你好'
    if (hour < 6) greeting = '夜深了'
    else if (hour < 9) greeting = '早上好'
    else if (hour < 12) greeting = '上午好'
    else if (hour < 14) greeting = '中午好'
    else if (hour < 18) greeting = '下午好'
    else greeting = '晚上好'
    this.setData({ greeting })
  },

  // 设置当前日期
  setCurrentDate() {
    const date = new Date()
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    const weekDay = weekDays[date.getDay()]
    this.setData({
      currentDate: `${year}年${month}月${day}日 星期${weekDay}`
    })
  },

  // 加载今日情话
  loadTodayQuote() {
    wx.cloud.callFunction({
      name: 'generateQuote',
      data: { type: 'daily' }
    }).then(res => {
      if (res.result && res.result.quote) {
        this.setData({ todayQuote: res.result.quote })
      }
    }).catch(err => {
      console.error('加载情话失败:', err)
    })
  },

  // 刷新情话
  refreshQuote() {
    this.loadTodayQuote()
  },

  // 分享情话
  shareQuote() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  },

  // 加载今日任务
  loadTodayTasks() {
    wx.cloud.callFunction({
      name: 'getDailyTasks'
    }).then(res => {
      if (res.result && res.result.tasks) {
        const completed = res.result.tasks.filter(t => t.completed).length
        this.setData({
          todayTasks: res.result.tasks,
          completedTasks: completed,
          totalTasks: res.result.tasks.length
        })
      }
    }).catch(err => {
      console.error('加载任务失败:', err)
    })
  },

  // 切换任务状态
  toggleTask(e) {
    const id = e.currentTarget.dataset.id
    wx.cloud.callFunction({
      name: 'completeTask',
      data: { taskId: id }
    }).then(() => {
      this.loadTodayTasks()
    })
  },

  // 跳转到礼物页
  goToGifts() {
    wx.switchTab({ url: '/pages/gifts/gifts' })
  },

  // 跳转到任务页
  goToTasks() {
    wx.switchTab({ url: '/pages/tasks/tasks' })
  },

  onShareAppMessage() {
    return {
      title: this.data.todayQuote.content,
      path: '/pages/index/index'
    }
  }
})
