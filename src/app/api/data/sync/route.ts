import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { moodEntries, impulses } = body

    let user = await prisma.user.findFirst()
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          startDate: new Date('2025-12-31')
        }
      })
    }

    if (!user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    const results = {
      syncedMoodEntries: 0,
      syncedImpulses: 0,
      user: null as any
    }

    if (moodEntries && Array.isArray(moodEntries) && moodEntries.length > 0) {
      for (const entry of moodEntries) {
        try {
          await prisma.moodEntry.create({
            data: {
              userId: user.id,
              moodScore: entry.moodScore,
              impulseCount: entry.impulseCount || 0,
              thoughts: entry.thoughts || null,
              date: new Date(entry.date)
            }
          })
          results.syncedMoodEntries++
        } catch (e) {
          console.error('Failed to sync mood entry:', e)
        }
      }
    }

    if (impulses && Array.isArray(impulses) && impulses.length > 0) {
      for (const impulse of impulses) {
        try {
          await prisma.impulse.create({
            data: {
              userId: user.id,
              trigger: impulse.trigger,
              intensity: impulse.intensity || 5,
              date: new Date(impulse.date)
            }
          })
          results.syncedImpulses++
        } catch (e) {
          console.error('Failed to sync impulse:', e)
        }
      }
    }

    const updatedUser = await prisma.user.findFirst({
      where: { id: user.id },
      include: {
        moodEntries: { orderBy: { date: 'desc' }, take: 7 },
        achievements: { orderBy: { unlockedAt: 'desc' } },
        impulses: { orderBy: { date: 'desc' }, take: 10 },
        hurts: true,
        fantasies: true
      }
    })

    if (updatedUser) {
      const daysNoContact = Math.floor(
        (Date.now() - new Date(updatedUser.startDate).getTime()) / (1000 * 60 * 60 * 24)
      )

      results.user = {
        id: updatedUser.id,
        startDate: updatedUser.startDate,
        daysNoContact,
        moodEntries: updatedUser.moodEntries
      }
    }

    return NextResponse.json({
      success: true,
      ...results
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json({ 
      error: 'Sync failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ 
    status: 'ok',
    timestamp: new Date().toISOString()
  })
}
