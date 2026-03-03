const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// Moonshot API 配置
const MOONSHOT_API_KEY = process.env.MOONSHOT_API_KEY || ''
const MOONSHOT_API_URL = 'https://api.moonshot.cn/v1/chat/completions'

exports.main = async (event, context) => {
  const { type = 'daily', customPrompt = '' } = event
  const wxContext = cloud.getWXContext()
  
  try {
    // 获取用户偏好
    const userRes = await db.collection('users').where({
      _openid: wxContext.OPENID
    }).get()
    
    const user = userRes.data[0] || {}
    const style = user.preferences?.quoteStyle || 'romantic'
    
    // 构建提示词
    let prompt = ''
    if (type === 'daily') {
      prompt = `请生成一句${style === 'romantic' ? '浪漫' : style === 'poetic' ? '诗意' : '幽默'}风格的情话，适合发给爱人。要求：
1. 简短温馨，50字以内
2. 真挚动人
3. 不需要署名

直接返回情话内容，不要有任何解释。`
    } else if (customPrompt) {
      prompt = customPrompt
    }
    
    // 调用 Moonshot API
    const response = await fetch(MOONSHOT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MOONSHOT_API_KEY}`
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k',
        messages: [
          { role: 'system', content: '你是一个情话生成专家，擅长创作温馨浪漫的情话。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 100
      })
    })
    
    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || '你是我今生最美的遇见。'
    
    // 保存到数据库
    const quote = {
      _openid: wxContext.OPENID,
      content: content.trim(),
      style: style,
      type: type,
      createdAt: db.serverDate()
    }
    
    await db.collection('quotes').add({ data: quote })
    
    return {
      success: true,
      quote: {
        content: content.trim(),
        style: style
      }
    }
  } catch (err) {
    console.error('生成情话失败:', err)
    // 返回默认情话
    return {
      success: true,
      quote: {
        content: '你是我今生最美的遇见，也是我此生仅有的一次执着。',
        style: 'romantic'
      }
    }
  }
}
