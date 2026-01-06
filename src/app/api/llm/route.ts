import { NextResponse } from 'next/server'
import { PROMPTS, HURTS } from '@/lib/config'

const LLM_API_KEY = process.env.LLM_API_KEY
const LLM_BASE_URL = process.env.LLM_BASE_URL || 'https://api.xiaomimimo.com/v1'
const LLM_MODEL = process.env.LLM_MODEL || 'mimo-v2-flash'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, data } = body

    if (!LLM_API_KEY) {
      return NextResponse.json({ error: 'LLM API key not configured' }, { status: 500 })
    }

    let prompt = ''
    const hurtsList = HURTS.map(h => `• ${h.description} (严重: ${h}/10)`).join('\n')

    switch (type) {
      case 'break-fantasy': {
        const fantasy = data.fantasy
        const context = data.context
        
        let fullPrompt = PROMPTS.fantasyBreaker
          .replace('{hurts_list}', hurtsList)
          .replace('{user_fantasy}', fantasy)
        
        if (context) {
          fullPrompt = `以下是对话上下文信息（包含历史总结和最近的对话记录），请参考这些信息来更精准地击碎用户的当前幻想：\n\n${context}\n\n${fullPrompt}`
        }
        
        prompt = fullPrompt
        break
      }

      case 'summarize-context': {
        const history = data.history
        prompt = `请总结以下关于"击碎幻想"的对话历史，提取要点：

${history}

请用简洁的段落总结：
1. 用户反复出现的幻想模式
2. AI给出的主要反驳要点
3. 用户目前的认知状态

总结控制在200字以内，保留关键信息便于后续参考。`
        break
      }

      case 'mood-analysis': {
        prompt = PROMPTS.moodAnalysis
          .replace('{mood_score}', data.moodScore.toString())
          .replace('{impulse_count}', data.impulseCount.toString())
          .replace('{thoughts}', data.thoughts || '无')
        break
      }

      case 'weekly-report': {
        prompt = PROMPTS.weeklyReport
          .replace('{days_no_contact}', data.daysNoContact.toString())
          .replace('{avg_mood}', data.avgMood.toString())
          .replace('{total_impulses}', data.totalImpulses.toString())
        break
      }

      case 'emergency': {
        prompt = PROMPTS.emergencyMode
          .replace('{hurts_list}', hurtsList)
        break
      }

      case 'daily-reminder': {
        prompt = PROMPTS.dailyReminder
          .replace('{days_no_contact}', data.daysNoContact.toString())
          .replace('{hurts_list}', hurtsList)
        break
      }

      case 'achievement-unlock': {
        prompt = PROMPTS.achievementUnlock
          .replace('{achievement_name}', data.achievementName)
          .replace('{days}', data.days.toString())
        break
      }

      default:
        return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
    }

    const response = await fetch(`${LLM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LLM_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [
          { role: 'system', content: '你是一个专业的心理咨询师，专门帮助用户识别和打破不切实际的幻想（幻想是指对于前任、感情关系或未来的过度理想化的期待）。你的任务是温柔但坚定地帮助用户看清现实，接受分手的事实，并鼓励他们向前看。不要说教，要用理解和共情的态度，同时保持清醒和理性的引导。' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000,
        temperature: 0.3
      })
    })

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status}`)
    }

    const result = await response.json()
    const content = result.choices?.[0]?.message?.content || '生成失败'

    let finalContent = content
      .replace(/\{[\s]*days_no_contact[\s]*\}/g, data.daysNoContact?.toString() || '0')
      .replace(/\{[\s]*avg_mood[\s]*\}/g, data.avgMood?.toString() || '0')
      .replace(/\{[\s]*total_impulses[\s]*\}/g, data.totalImpulses?.toString() || '0')
      .replace(/\{[\s]*mood_score[\s]*\}/g, data.moodScore?.toString() || '0')
      .replace(/\{[\s]*impulse_count[\s]*\}/g, data.impulseCount?.toString() || '0')
      .replace(/\{[\s]*thoughts[\s]*\}/g, data.thoughts || '')
      .replace(/\{[\s]*achievement_name[\s]*\}/g, data.achievementName || '')
      .replace(/\{[\s]*days[\s]*\}/g, data.days?.toString() || '0')
      .replace(/\{[\s]*user_fantasy[\s]*\}/g, data.fantasy || '')

    return NextResponse.json({ content: finalContent })
  } catch (error) {
    console.error('LLM API error:', error)
    return NextResponse.json({ error: 'Failed to generate response' }, { status: 500 })
  }
}
