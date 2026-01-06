import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { PROMPTS, HURTS, getDaysDifference } from '@/lib/config'

const LLM_API_KEY = process.env.LLM_API_KEY
const LLM_BASE_URL = process.env.LLM_BASE_URL || 'https://api.xiaomimimo.com/v1'
const LLM_MODEL = process.env.LLM_MODEL || 'mimo-v2-flash'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'daily'

  try {
    const user = await prisma.user.findFirst()
    if (!user) {
      return NextResponse.json({ message: 'No user found' }, { status: 404 })
    }

    const daysNoContact = getDaysDifference(new Date(user.startDate))
    const hurtsList = HURTS.map(h => `• ${h.description} (严重: ${h.severity}/10)`).join('\n')
    
    let prompt = ''
    if (type === 'night') {
      prompt = PROMPTS.dailyReminder
        .replace('{days_no_contact}', daysNoContact.toString())
        .replace('{hurts_list}', hurtsList)
    } else {
      prompt = PROMPTS.dailyReminder
        .replace('{days_no_contact}', daysNoContact.toString())
        .replace('{hurts_list}', hurtsList)
    }

    if (!LLM_API_KEY) {
      const randomHurt = HURTS[Math.floor(Math.random() * HURTS.length)]
      return NextResponse.json({
        message: 'Reminder generated (no AI)',
        reminder: `【严重程度: ${randomHurt.severity}/10】\n${randomHurt.description}\n\n这不是浪漫，这是伤害。必须结束。`,
        daysNoContact
      })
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
          { role: 'system', content: '你是一个用归谬法和意象比喻帮助用户看清现实的朋友，语气是"你这想法太荒唐了"，不是"你真傻"。' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1000,
        temperature: 0.3
      })
    })

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status}`)
    }

    const result = await response.json()
    const content = result.choices?.[0]?.message?.content || '记住那些伤害，必须结束。'

    return NextResponse.json({
      message: 'Reminder generated successfully',
      reminder: content,
      daysNoContact,
      type
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json(
      { error: 'Failed to generate reminder' },
      { status: 500 }
    )
  }
}
