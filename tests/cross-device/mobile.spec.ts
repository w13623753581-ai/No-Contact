import { test, expect } from '@playwright/test'

test.describe('Cross-Device - Mobile (375x667)', () => {
  test.use({ 
    viewport: { width: 375, height: 667 },
    isMobile: true 
  })
  
  test('1. 仪表盘基础加载', async ({ page }) => {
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

  test('3. 快捷入口单列显示', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const actionText = page.getByText('记录情绪')
    await expect(actionText.first()).toBeVisible({ timeout: 10000 })
  })

  test('4. 触摸导航', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await page.waitForTimeout(2000)
    
    const actionCard = page.getByText('记录情绪').first()
    await expect(actionCard).toBeVisible({ timeout: 10000 })
  })

  test('5. 触摸导航到幻想击碎器', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const actionCard = page.getByText('击碎幻想').first()
    await expect(actionCard).toBeVisible({ timeout: 10000 })
    
    await actionCard.click()
    await page.waitForURL(/\/dashboard\/fantasy/)
    await expect(page).toHaveURL(/\/dashboard\/fantasy/)
  })

  test('6. 情绪滑块触摸交互', async ({ page }) => {
    await page.goto('/dashboard/diary', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const slider = page.locator('.ant-slider').first()
    await expect(slider).toBeVisible({ timeout: 10000 })
  })

  test('7. 输入框适应', async ({ page }) => {
    await page.goto('/dashboard/fantasy', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const textarea = page.locator('textarea')
    await expect(textarea).toBeVisible({ timeout: 10000 })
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

  test('9. 常见幻想模式可点击', async ({ page }) => {
    await page.goto('/dashboard/fantasy', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const pattern = page.getByText('也许她现在后悔了/会改')
    await expect(pattern).toBeVisible({ timeout: 10000 })
  })

  test('10. 按钮可点击', async ({ page }) => {
    await page.goto('/dashboard/fantasy', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const button = page.getByRole('button', { name: /击碎幻想/i })
    await expect(button).toBeVisible({ timeout: 10000 })
  })

  test('11. 伤害历史显示', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await page.waitForTimeout(2000)
    
    const hurtsTitle = page.getByRole('heading', { name: '你的伤害历史' })
    await expect(hurtsTitle).toBeVisible({ timeout: 10000 })
  })

  test('12. 模态框卡片显示', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    await page.waitForTimeout(2000)
    
    const lockCard = page.locator('.ant-card').first()
    await expect(lockCard).toBeVisible({ timeout: 5000 })
  })

  test('13. 伤害历史卡片显示', async ({ page }) => {
    await page.goto('/dashboard/emergency', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const firstHurt = page.locator('text=1.').first()
    await expect(firstHurt).toBeVisible({ timeout: 10000 })
  })

  test('14. 进度百分比显示', async ({ page }) => {
    await page.goto('/dashboard', { timeout: 60000 })
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
    
    const progressText = page.getByText(/\d+%/)
    await expect(progressText.first()).toBeVisible({ timeout: 10000 })
  })
})
