Page({
  data: {
    userInfo: {},
    quoteStyles: ['浪漫', '诗意', '幽默'],
    quoteStyleIndex: 0,
    budgetRanges: ['50-200元', '200-500元', '500-1000元', '1000元以上'],
    budgetIndex: 1,
    giftTags: ['美妆', '数码', '书籍', '手工', '美食', '体验'],
    selectedTags: ['美妆', '数码'],
    stats: {
      quotes: 0,
      tasks: 0,
      gifts: 0,
      days: 1
    }
  },

  onLoad() {
    this.loadUserInfo()
    this.loadStats()
  },

  onShow() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
      
      // 加载偏好设置
      if (userInfo.preferences) {
        const styleMap = { 'romantic': 0, 'poetic': 1, 'humorous': 2 }
        this.setData({
          quoteStyleIndex: styleMap[userInfo.preferences.quoteStyle] || 0,
          selectedTags: userInfo.preferences.giftCategories || ['美妆', '数码']
        })
      }
    }
  },

  loadStats() {
    const db = wx.cloud.database()
    const _ = db.command
    const openid = wx.getStorageSync('openid') || ''

    // 统计情话数量
    db.collection('quotes').where({ _openid: openid }).count().then(res => {
      this.setData({ 'stats.quotes': res.total })
    })

    // 统计完成任务
    db.collection('userTasks').where({ 
      _openid: openid,
      completed: true 
    }).count().then(res => {
      this.setData({ 'stats.tasks': res.total })
    })

    // 统计礼物浏览
    db.collection('gifts').where({ _openid: openid }).count().then(res => {
      this.setData({ 'stats.gifts': res.total })
    })
  },

  login() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo
        wx.setStorageSync('userInfo', userInfo)
        this.setData({ userInfo })
        
        // 更新到数据库
        wx.cloud.callFunction({
          name: 'updateUserProfile',
          data: {
            nickname: userInfo.nickName,
            avatar: userInfo.avatarUrl
          }
        })
      }
    })
  },

  onQuoteStyleChange(e) {
    this.setData({ quoteStyleIndex: parseInt(e.detail.value) })
  },

  onBudgetChange(e) {
    this.setData({ budgetIndex: parseInt(e.detail.value) })
  },

  toggleTag(e) {
    const tag = e.currentTarget.dataset.tag
    const { selectedTags } = this.data
    
    if (selectedTags.includes(tag)) {
      this.setData({
        selectedTags: selectedTags.filter(t => t !== tag)
      })
    } else {
      this.setData({
        selectedTags: [...selectedTags, tag]
      })
    }
  },

  saveSettings() {
    const styleMap = ['romantic', 'poetic', 'humorous']
    const budgetMap = [[50, 200], [200, 500], [500, 1000], [1000, 2000]]

    const preferences = {
      quoteStyle: styleMap[this.data.quoteStyleIndex],
      budgetRange: budgetMap[this.data.budgetIndex],
      giftCategories: this.data.selectedTags
    }

    wx.cloud.callFunction({
      name: 'updateUserProfile',
      data: { preferences }
    }).then(() => {
      wx.showToast({ title: '保存成功', icon: 'success' })
    }).catch(err => {
      wx.showToast({ title: '保存失败', icon: 'error' })
    })
  }
})
