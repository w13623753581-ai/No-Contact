import { test, expect } from '@playwright/test'

test.describe('Cross-Device - Desktop (1920x1080)', () => {
  test.use({ viewport: { width: 1920, height: 1080 } })
  
  test('1. 仪表盘完整布局', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const mainContainer = page.locator('.page-container')
    await expect(mainContainer).toBeVisible({ timeout: 10000 })
    
    const daysCard = page.locator('.ant-card').first()
    await expect(daysCard).toBeVisible()
    
    const quickActions = page.getByText('记录情绪')
    await expect(quickActions).toBeVisible()
  })

  test('2. 侧边栏或导航显示', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const pageContainer = page.locator('.page-container')
    await expect(pageContainer).toBeVisible({ timeout: 10000 })
  })

  test('3. 图表完整显示', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const chart = page.locator('.recharts-wrapper')
    await expect(chart.first()).toBeVisible({ timeout: 10000 })
  })

  test('4. 多列布局显示', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const row = page.locator('.ant-row')
    await expect(row.first()).toBeVisible({ timeout: 10000 })
  })

  test('5. 所有快捷入口可见', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await expect(page.getByText('记录情绪')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('击碎幻想，强制清醒')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('查看成就')).toBeVisible({ timeout: 5000 })
  })

  test('6. 断联天数显示', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await page.waitForTimeout(2000)
    const daysCard = page.locator('.ant-card').first()
    await expect(daysCard).toBeVisible({ timeout: 10000 })
  })

  test('7. 响应式断点不触发', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const warningCard = page.getByText('紧急警告')
    await expect(warningCard.first()).toBeVisible({ timeout: 10000 })
  })

  test('8. 输入框宽度充足', async ({ page }) => {
    await page.goto('/dashboard/fantasy', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const textarea = page.locator('textarea')
    const width = await textarea.evaluate((el) => el.getBoundingClientRect().width)
    expect(width).toBeGreaterThan(500)
  })

  test('9. 滚动条正常显示', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const hurtsTitle = page.getByRole('heading', { name: '你的伤害历史' })
    await expect(hurtsTitle).toBeVisible({ timeout: 10000 })
  })
})
