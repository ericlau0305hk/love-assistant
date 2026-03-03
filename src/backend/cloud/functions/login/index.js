const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { code } = event
  
  try {
    // 获取 OpenID
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID
    
    // 查询用户是否存在
    let userRes = await db.collection('users').where({
      _openid: openid
    }).get()
    
    let userInfo
    
    if (userRes.data.length === 0) {
      // 新用户，创建记录
      const newUser = {
        _openid: openid,
        nickname: '',
        avatar: '',
        preferences: {
          quoteStyle: 'romantic',
          giftCategories: ['美妆', '数码', '书籍', '手工'],
          budgetRange: [100, 500]
        },
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      }
      
      const addRes = await db.collection('users').add({
        data: newUser
      })
      
      userInfo = { ...newUser, _id: addRes._id }
    } else {
      // 已存在用户
      userInfo = userRes.data[0]
    }
    
    return {
      success: true,
      userInfo: {
        _id: userInfo._id,
        nickname: userInfo.nickname,
        avatar: userInfo.avatar,
        preferences: userInfo.preferences
      }
    }
  } catch (err) {
    console.error('登录失败:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
