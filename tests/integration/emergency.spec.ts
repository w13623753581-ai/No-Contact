import { test, expect } from '@playwright/test'
import { testData, expectedContent } from '../fixtures/test-data'

test.describe('Emergency - 紧急模式', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/emergency')
    await page.waitForLoadState('networkidle')
  })

  test('1. 页面标题加载', async ({ page }) => {
    const title = page.getByRole('heading', { name: '紧急模式' })
    await expect(title).toBeVisible({ timeout: 15000 })
  })

  test('2. 紧急警告显示', async ({ page }) => {
    const warningTitle = page.getByText('紧急警告')
    await expect(warningTitle.first()).toBeVisible({ timeout: 15000 })
  })

  test('3. 播放警告按钮', async ({ page }) => {
    const playButton = page.getByRole('button', { name: /播放/i })
    await expect(playButton.first()).toBeVisible({ timeout: 15000 })
  })

  test('4. 伤害历史列表', async ({ page }) => {
    const hurtsTitle = page.getByText('你的伤害历史')
    await expect(hurtsTitle).toBeVisible({ timeout: 15000 })
    
    const firstHurt = page.getByText(/^\d+\./).first()
    await expect(firstHurt).toBeVisible()
  })

  test('5. 冲动记录表单', async ({ page }) => {
    const recordTitle = page.getByText('记录冲动')
    await expect(recordTitle).toBeVisible({ timeout: 15000 })
    
    const triggerInput = page.locator('input.ant-input').first()
    await expect(triggerInput).toBeVisible()
    
    await triggerInput.fill(testData.impulse.trigger)
    await expect(triggerInput).toHaveValue(testData.impulse.trigger)
  })

  test('6. 冲动强度滑块', async ({ page }) => {
    const intensitySlider = page.locator('.ant-slider')
    await expect(intensitySlider).toBeVisible({ timeout: 15000 })
  })

  test('7. 启用锁定按钮', async ({ page }) => {
    const lockButton = page.getByRole('button', { name: /启用30分钟锁定/i })
    await expect(lockButton).toBeVisible({ timeout: 15000 })
  })

  test('8. 启用锁定全屏模式', async ({ page }) => {
    await page.locator('input.ant-input').first().fill(testData.emergency.trigger)
    
    const lockButton = page.getByRole('button', { name: /启用30分钟锁定/i })
    await lockButton.click()
    
    const lockScreen = page.getByText('紧急锁定中')
    await expect(lockScreen).toBeVisible({ timeout: 5000 })
  })

  test('9. 锁定状态倒计时', async ({ page }) => {
    await page.locator('input.ant-input').first().fill('测试锁定')
    
    const lockButton = page.getByRole('button', { name: /启用30分钟锁定/i })
    await lockButton.click()
    
    const timer = page.getByText(/\d{2}:\d{2}/)
    await expect(timer).toBeVisible({ timeout: 5000 })
  })

  test('10. 锁定状态伤害历史显示', async ({ page }) => {
    await page.locator('input.ant-input').first().fill('测试')
    
    const lockButton = page.getByRole('button', { name: /启用30分钟锁定/i })
    await lockButton.click()
    
    const hurtsTitle = page.getByText('记住这些伤害')
    await expect(hurtsTitle).toBeVisible({ timeout: 5000 })
  })

  test('11. 解除锁定', async ({ page }) => {
    await page.locator('input.ant-input').first().fill('测试')
    
    const lockButton = page.getByRole('button', { name: /启用30分钟锁定/i })
    await lockButton.click()
    
    const unlockButton = page.getByRole('button', { name: /我清醒了/i })
    await expect(unlockButton).toBeVisible({ timeout: 5000 })
    
    await unlockButton.click({ force: true })
    
    const dashboardTitle = page.getByRole('heading', { name: '紧急模式' })
    await expect(dashboardTitle).toBeVisible({ timeout: 5000 })
  })

  test('12. 冲动记录持久化', async ({ page }) => {
    await page.locator('input.ant-input').first().fill(testData.impulse.trigger)
    
    const response = await page.request.post('/api/data', {
      data: {
        action: 'recordImpulse',
        data: {
          trigger: testData.impulse.trigger,
          intensity: testData.impulse.intensity
        }
      }
    })
    
    expect(response.ok()).toBeTruthy()
  })

  test('13. 伤害严重程度显示', async ({ page }) => {
    const severityBadge = page.getByText(/严重程度:/)
    await expect(severityBadge.first()).toBeVisible({ timeout: 15000 })
  })
})
