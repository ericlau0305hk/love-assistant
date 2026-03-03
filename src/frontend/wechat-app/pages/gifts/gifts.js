Page({
  data: {
    budget: [100, 500],
    categories: ['美妆', '数码', '书籍', '手工', '美食', '体验'],
    selectedCategories: ['美妆', '数码'],
    gifts: []
  },

  onLoad() {
    this.getRecommendations()
  },

  onBudgetChange(e) {
    this.setData({
      budget: [50, e.detail.value]
    })
  },

  toggleCategory(e) {
    const category = e.currentTarget.dataset.category
    const { selectedCategories } = this.data
    
    if (selectedCategories.includes(category)) {
      this.setData({
        selectedCategories: selectedCategories.filter(c => c !== category)
      })
    } else {
      this.setData({
        selectedCategories: [...selectedCategories, category]
      })
    }
  },

  getRecommendations() {
    wx.showLoading({ title: '推荐中...' })
    
    wx.cloud.callFunction({
      name: 'recommendGift',
      data: {
        budget: this.data.budget,
        categories: this.data.selectedCategories
      }
    }).then(res => {
      wx.hideLoading()
      if (res.result && res.result.success) {
        this.setData({ gifts: res.result.gifts })
      }
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({ title: '推荐失败', icon: 'error' })
      console.error(err)
    })
  }
})
