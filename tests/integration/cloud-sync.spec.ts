import { test, expect } from '@playwright/test'

test.describe('Cloud Data Sync - 云端数据同步', () => {
  test('1. API 数据格式验证', async ({ page }) => {
    const response = await page.request.get('/api/data')
    expect(response.ok()).toBeTruthy()
    
    const data = await response.json()
    
    expect(data).toHaveProperty('user')
    expect(data.user).toHaveProperty('id')
    expect(data.user).toHaveProperty('startDate')
    expect(data.user).toHaveProperty('daysNoContact')
    
    expect(data).toHaveProperty('hurts')
    expect(Array.isArray(data.hurts)).toBe(true)
    expect(data.hurts.length).toBeGreaterThan(0)
    
    const firstHurt = data.hurts[0]
    expect(firstHurt).toHaveProperty('description')
    expect(firstHurt).toHaveProperty('type')
    expect(firstHurt).toHaveProperty('severity')
    
    expect(data).toHaveProperty('stats')
    expect(data.stats).toHaveProperty('avgMood')
    expect(data.stats).toHaveProperty('totalImpulses')
    
    expect(data).toHaveProperty('milestones')
    expect(Array.isArray(data.milestones)).toBe(true)
    expect(data.milestones.length).toBe(4)
    
    expect(data).toHaveProperty('nextMilestone')
    expect([7, 30, 100, 365]).toContain(data.nextMilestone)
  })

  test('2. 用户数据初始化验证', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data.user).toHaveProperty('startDate')
    const startDate = new Date(data.user.startDate)
    expect(startDate).toBeInstanceOf(Date)
    
    const daysNoContact = data.user.daysNoContact
    expect(typeof daysNoContact).toBe('number')
    expect(daysNoContact).toBeGreaterThanOrEqual(0)
  })

  test('3. 数据库字段完整性验证', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    data.hurts.forEach((hurt: any) => {
      expect(hurt).toHaveProperty('id')
      expect(hurt).toHaveProperty('description')
      expect(hurt).toHaveProperty('type')
      expect(hurt).toHaveProperty('severity')
      expect(typeof hurt.severity).toBe('number')
      expect(hurt.severity).toBeGreaterThanOrEqual(0)
      expect(hurt.severity).toBeLessThanOrEqual(10)
    })
    
    if (data.todayMood) {
      expect(data.todayMood).toHaveProperty('id')
      expect(data.todayMood).toHaveProperty('moodScore')
      expect(data.todayMood).toHaveProperty('impulseCount')
      expect(data.todayMood).toHaveProperty('date')
    }
  })

  test('4. 成就系统数据同步', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data).toHaveProperty('achievements')
    expect(Array.isArray(data.achievements)).toBe(true)
    
    expect(data).toHaveProperty('milestones')
    data.milestones.forEach((milestone: any) => {
      expect(milestone).toHaveProperty('days')
      expect(milestone).toHaveProperty('name')
      expect(milestone).toHaveProperty('achieved')
      expect(typeof milestone.achieved).toBe('boolean')
    })
  })

  test('5. 伤害历史数据一致性', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data.hurts.length).toBe(7)
    
    const expectedTypes = [
      '情感+学业',
      '经济',
      '学业+精神+经济',
      '名誉+精神',
      '精神',
      '情感背叛',
      '情感+经济'
    ]
    
    const actualTypes = data.hurts.map((h: any) => h.type)
    expectedTypes.forEach(expectedType => {
      expect(actualTypes).toContain(expectedType)
    })
    
    const severities = data.hurts.map((h: any) => h.severity)
    severities.forEach(severity => {
      expect(severity).toBeGreaterThanOrEqual(8)
      expect(severity).toBeLessThanOrEqual(10)
    })
  })

  test('6. 幻想模式数据同步', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data).toHaveProperty('fantasies')
    expect(Array.isArray(data.fantasies)).toBe(true)
    
    if (data.fantasies.length > 0) {
      data.fantasies.forEach((fantasy: any) => {
        expect(fantasy).toHaveProperty('id')
        expect(fantasy).toHaveProperty('pattern')
        expect(fantasy).toHaveProperty('rebuttal')
      })
    }
  })

  test('7. 情绪记录数据验证', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data).toHaveProperty('todayMood')
    
    if (data.todayMood) {
      expect(data.todayMood).toHaveProperty('moodScore')
      expect(typeof data.todayMood.moodScore).toBe('number')
      expect(data.todayMood.moodScore).toBeGreaterThanOrEqual(1)
      expect(data.todayMood.moodScore).toBeLessThanOrEqual(10)
      
      expect(data.todayMood).toHaveProperty('impulseCount')
      expect(typeof data.todayMood.impulseCount).toBe('number')
      expect(data.todayMood.impulseCount).toBeGreaterThanOrEqual(0)
    }
    
    expect(data.stats).toHaveProperty('avgMood')
    expect(typeof data.stats.avgMood).toBe('number')
  })

  test('8. 冲动记录数据验证', async ({ page }) => {
    const response = await page.request.get('/api/data')
    const data = await response.json()
    
    expect(data).toHaveProperty('stats')
    expect(data.stats).toHaveProperty('recentImpulses')
    expect(Array.isArray(data.stats.recentImpulses)).toBe(true)
    
    expect(data.stats).toHaveProperty('totalImpulses')
    expect(typeof data.stats.totalImpulses).toBe('number')
    expect(data.stats.totalImpulses).toBeGreaterThanOrEqual(0)
    
    if (data.stats.recentImpulses.length > 0) {
      const recentImpulse = data.stats.recentImpulses[0]
      expect(recentImpulse).toHaveProperty('id')
      expect(recentImpulse).toHaveProperty('trigger')
      expect(recentImpulse).toHaveProperty('intensity')
      expect(typeof recentImpulse.intensity).toBe('number')
    }
  })
})
