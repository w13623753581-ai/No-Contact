import { test, expect } from '@playwright/test'
import { testData, expectedContent } from '../fixtures/test-data'

test.describe('Dashboard - 仪表盘', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')
  })

  test('1. 页面加载和重定向', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    await expect(page).toHaveURL(/\/dashboard/)
  })

  test('2. 断联天数显示', async ({ page }) => {
    const daysElement = page.locator('h1').first()
    await expect(daysElement).toBeVisible({ timeout: 15000 })
    
    await expect(daysElement).toContainText(/\d+/)
  })

  test('3. 进度百分比显示', async ({ page }) => {
    const progressText = page.getByText(/\d+%/)
    await expect(progressText.first()).toBeVisible({ timeout: 15000 })
  })

  test('4. 统计卡片显示', async ({ page }) => {
    const avgMoodCard = page.getByText(/平均情绪/)
    await expect(avgMoodCard.first()).toBeVisible({ timeout: 15000 })
    
    const impulsesCard = page.getByText(/冲动次数/)
    await expect(impulsesCard.first()).toBeVisible()
  })

  test('5. 快捷入口导航', async ({ page }) => {
    const firstAction = page.getByRole('link', { name: /记录情绪/i })
    await expect(firstAction.first()).toBeVisible({ timeout: 15000 })
    
    const secondAction = page.getByRole('link', { name: /击碎幻想/i })
    await expect(secondAction.first()).toBeVisible()
    
    const thirdAction = page.getByRole('link', { name: /查看成就/i })
    await expect(thirdAction.first()).toBeVisible()
    
    await firstAction.first().click()
    await page.waitForURL(/\/dashboard\/diary/)
    await expect(page).toHaveURL(/\/dashboard\/diary/)
  })

  test('6. 今日提醒区域', async ({ page }) => {
    const reminderTitle = page.getByRole('heading', { name: '今日提醒' })
    await expect(reminderTitle).toBeVisible({ timeout: 15000 })
  })

  test('7. 播放语音按钮', async ({ page }) => {
    const playButton = page.getByRole('button', { name: /播放语音/i })
    await expect(playButton.first()).toBeVisible({ timeout: 15000 })
  })

  test('8. 里程碑信息显示', async ({ page }) => {
    const milestoneRegex = /7天|30天|100天|365天/
    const milestoneElement = page.getByText(milestoneRegex)
    await expect(milestoneElement.first()).toBeVisible({ timeout: 15000 })
  })

  test('9. 坚持状态指示器', async ({ page }) => {
    const statusIndicator = page.getByText('坚持中')
    await expect(statusIndicator).toBeVisible({ timeout: 15000 })
  })
})
