//app.js
App({
  onLaunch: function () {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'your-env-id', // 替换为你的云开发环境ID
        traceUser: true,
      })
    }

    // 检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo) {
      this.silentLogin()
    }
  },

  // 静默登录
  silentLogin() {
    wx.login({
      success: (res) => {
        if (res.code) {
          wx.cloud.callFunction({
            name: 'login',
            data: { code: res.code }
          }).then(res => {
            if (res.result && res.result.userInfo) {
              wx.setStorageSync('userInfo', res.result.userInfo)
            }
          }).catch(err => {
            console.error('登录失败:', err)
          })
        }
      }
    })
  },

  globalData: {
    userInfo: null,
    hasUserInfo: false
  }
})
