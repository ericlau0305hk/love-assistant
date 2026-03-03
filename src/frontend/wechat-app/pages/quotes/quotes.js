Page({
  data: {
    customPrompt: '',
    quoteHistory: []
  },

  onLoad() {
    this.loadQuoteHistory()
  },

  onShow() {
    this.loadQuoteHistory()
  },

  onInputChange(e) {
    this.setData({ customPrompt: e.detail.value })
  },

  generateCustomQuote() {
    if (!this.data.customPrompt.trim()) {
      wx.showToast({ title: '请输入关键词', icon: 'none' })
      return
    }

    wx.showLoading({ title: '生成中...' })

    wx.cloud.callFunction({
      name: 'generateQuote',
      data: {
        type: 'custom',
        customPrompt: this.data.customPrompt
      }
    }).then(res => {
      wx.hideLoading()
      if (res.result && res.result.success) {
        wx.showToast({ title: '生成成功', icon: 'success' })
        this.setData({ customPrompt: '' })
        this.loadQuoteHistory()
      }
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({ title: '生成失败', icon: 'error' })
      console.error(err)
    })
  },

  loadQuoteHistory() {
    const db = wx.cloud.database()
    db.collection('quotes')
      .where({ _openid: '{openid}' })
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get()
      .then(res => {
        const history = res.data.map(item => ({
          ...item,
          createdAt: this.formatDate(item.createdAt)
        }))
        this.setData({ quoteHistory: history })
      })
  },

  formatDate(date) {
    const d = new Date(date)
    return `${d.getMonth() + 1}月${d.getDate()}日`
  },

  copyQuote(e) {
    wx.setClipboardData({
      data: e.currentTarget.dataset.content,
      success: () => {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  shareQuote(e) {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  onShareAppMessage() {
    return {
      title: 'Love Assistant - 专属情话',
      path: '/pages/quotes/quotes'
    }
  }
})
