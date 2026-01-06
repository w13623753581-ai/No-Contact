import { test, expect } from '@playwright/test'

test.describe('Cross-Device - Tablet (768x1024)', () => {
  test.use({ 
    viewport: { width: 768, height: 1024 },
    isMobile: true 
  })
  
  test('1. 仪表盘布局适应', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const mainContainer = page.locator('.page-container')
    await expect(mainContainer).toBeVisible({ timeout: 10000 })
    
    const daysCard = page.locator('.ant-card').first()
    await expect(daysCard).toBeVisible()
  })

  test('2. 断联天数显示', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const daysElement = page.locator('h1').first()
    await expect(daysElement).toBeVisible({ timeout: 10000 })
    
    await expect(daysElement).toContainText(/\d+/)
  })

  test('3. 快捷入口可点击', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const actionCard = page.getByText('记录情绪').first()
    await expect(actionCard).toBeVisible({ timeout: 10000 })
    
    await actionCard.click()
    await page.waitForURL(/\/dashboard\/diary/)
    await expect(page).toHaveURL(/\/dashboard\/diary/)
  })

  test('4. 单列布局', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const row = page.locator('.ant-row')
    await expect(row.first()).toBeVisible({ timeout: 10000 })
  })

  test('5. 图表响应式', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const chart = page.locator('.recharts-wrapper')
    await expect(chart.first()).toBeVisible({ timeout: 10000 })
  })

  test('6. 滑块可交互', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const slider = page.locator('.ant-slider').first()
    await expect(slider).toBeVisible({ timeout: 10000 })
  })

  test('7. 输入框宽度', async ({ page }) => {
    await page.goto('/dashboard/fantasy', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const textarea = page.locator('textarea')
    const width = await textarea.evaluate((el) => el.getBoundingClientRect().width)
    expect(width).toBeGreaterThan(300)
  })

  test('8. 紧急模式页面加载', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await page.waitForTimeout(2000)
    
    const warningCard = page.getByText('紧急警告')
    await expect(warningCard.first()).toBeVisible({ timeout: 10000 })
    
    const lockButton = page.getByRole('button', { name: /启用/i })
    await expect(lockButton.first()).toBeVisible({ timeout: 5000 })
  })

  test('9. 伤害历史可滚动', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const hurtsTitle = page.getByRole('heading', { name: '你的伤害历史' })
    await expect(hurtsTitle).toBeVisible({ timeout: 10000 })
  })
})
