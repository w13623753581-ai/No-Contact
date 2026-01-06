import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { HURTS, FANTASIES, PROMPTS, getDaysDifference } from '@/lib/config'

function convertHurtForPrisma(hurt: typeof HURTS[0]) {
  return {
    description: hurt.description,
    type: hurt.type,
    severity: hurt.severity
  }
}

function convertFantasyForPrisma(fantasy: typeof FANTASIES[0]) {
  return {
    pattern: fantasy.pattern,
    rebuttal: fantasy.rebuttal
  }
}

export async function GET() {
  try {
    let user = await prisma.user.findFirst({
      include: {
        moodEntries: { orderBy: { date: 'desc' }, take: 7 },
        achievements: { orderBy: { unlockedAt: 'desc' } },
        impulses: { orderBy: { date: 'desc' }, take: 10 },
        hurts: true,
        fantasies: true
      }
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          startDate: new Date('2025-12-31'),
          hurts: { create: HURTS.map(convertHurtForPrisma) },
          fantasies: { create: FANTASIES.map(convertFantasyForPrisma) }
        },
        include: {
          moodEntries: { orderBy: { date: 'desc' }, take: 7 },
          achievements: { orderBy: { unlockedAt: 'desc' } },
          impulses: { orderBy: { date: 'desc' }, take: 10 },
          hurts: true,
          fantasies: true
        }
      })
    }

    if (!user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    const daysNoContact = getDaysDifference(new Date(user.startDate))
    
    const today = new Date().toISOString().split('T')[0]
    const todayMood = user.moodEntries.find(
      entry => entry.date.toISOString().split('T')[0] === today
    )

    const recentMood = user.moodEntries.slice(0, 7)
    const avgMood = recentMood.length > 0
      ? recentMood.reduce((sum, e) => sum + e.moodScore, 0) / recentMood.length
      : 0

    const nextMilestone = [7, 30, 100, 365].find(d => d > daysNoContact) || 365

    return NextResponse.json({
      user: {
        id: user.id,
        startDate: user.startDate,
        daysNoContact,
        moodEntries: user.moodEntries
      },
      hurts: user.hurts,
      fantasies: user.fantasies,
      todayMood,
      stats: {
        avgMood: Math.round(avgMood * 10) / 10,
        totalImpulses: user.impulses.length,
        recentImpulses: user.impulses.slice(0, 5)
      },
      achievements: user.achievements,
      nextMilestone,
      milestones: [
        { days: 7, name: "7天 - 初见成效", achieved: daysNoContact >= 7 },
        { days: 30, name: "30天 - 习惯养成", achieved: daysNoContact >= 30 },
        { days: 100, name: "100天 - 重获新生", achieved: daysNoContact >= 100 },
        { days: 365, name: "365天 - 完全自由", achieved: daysNoContact >= 365 }
      ]
    })
  } catch (error) {
    console.error('Error fetching data:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, data } = body

    let user = await prisma.user.findFirst()
    if (!user) {
      user = await prisma.user.create({
        data: {
          startDate: new Date('2025-12-31'),
          hurts: { create: HURTS.map(convertHurtForPrisma) },
          fantasies: { create: FANTASIES.map(convertFantasyForPrisma) }
        }
      })
    }

    if (!user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    switch (action) {
      case 'addMoodEntry': {
        const entry = await prisma.moodEntry.create({
          data: {
            userId: user.id,
            moodScore: data.moodScore,
            impulseCount: data.impulseCount || 0,
            thoughts: data.thoughts || null
          }
        })
        return NextResponse.json(entry)
      }

      case 'recordImpulse': {
        const impulse = await prisma.impulse.create({
          data: {
            userId: user.id,
            trigger: data.trigger,
            intensity: data.intensity || 5
          }
        })
        return NextResponse.json(impulse)
      }

      case 'updateSettings': {
        const settings = await prisma.settings.upsert({
          where: { userId: user.id },
          update: data,
          create: { userId: user.id, ...data }
        })
        return NextResponse.json(settings)
      }

      case 'resetStartDate': {
        const updated = await prisma.user.update({
          where: { id: user.id },
          data: { startDate: new Date() }
        })
        return NextResponse.json(updated)
      }

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error processing action:', error)
    return NextResponse.json({ error: 'Failed to process action' }, { status: 500 })
  }
}
