const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { budget = [100, 500], categories = [], occasion = '' } = event
  const wxContext = cloud.getWXContext()
  
  try {
    // 获取用户历史偏好
    const userRes = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()
    
    const user = userRes.data[0] || {}
    const userCategories = categories.length > 0 ? categories : (user.preferences?.giftCategories || ['美妆', '数码'])
    
    // 礼物数据库（实际项目中可维护在数据库中）
    const giftDatabase = [
      { name: '定制情侣手链', category: '手工', budget: 100, tags: ['浪漫', '纪念'] },
      { name: '香氛蜡烛套装', category: '美妆', budget: 200, tags: ['温馨', '居家'] },
      { name: '蓝牙耳机', category: '数码', budget: 300, tags: ['实用', '潮流'] },
      { name: '经典文学作品', category: '书籍', budget: 80, tags: ['文艺', '内涵'] },
      { name: '手工烘焙工具', category: '手工', budget: 150, tags: ['DIY', '美食'] },
      { name: '护肤礼盒', category: '美妆', budget: 400, tags: ['精致', '呵护'] },
      { name: '智能手环', category: '数码', budget: 250, tags: ['健康', '科技'] },
      { name: '情侣写真', category: '体验', budget: 500, tags: ['纪念', '浪漫'] }
    ]
    
    // 筛选符合条件的礼物
    const filteredGifts = giftDatabase.filter(gift => {
      const inBudget = gift.budget >= budget[0] && gift.budget <= budget[1]
      const inCategory = userCategories.includes(gift.category)
      return inBudget && inCategory
    })
    
    // 随机选择3个推荐
    const shuffled = filteredGifts.sort(() => 0.5 - Math.random())
    const recommendations = shuffled.slice(0, 3)
    
    // 保存推荐记录
    for (const gift of recommendations) {
      await db.collection('gifts').add({
        data: {
          _openid: wxContext.OPENID,
          name: gift.name,
          category: gift.category,
          budget: gift.budget,
          tags: gift.tags,
          status: 'recommended',
          createdAt: db.serverDate()
        }
      })
    }
    
    return {
      success: true,
      gifts: recommendations
    }
  } catch (err) {
    console.error('推荐礼物失败:', err)
    return {
      success: false,
      error: err.message
    }
  }
}
