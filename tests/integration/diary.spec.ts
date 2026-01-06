import { test, expect } from '@playwright/test'
import { testData, expectedContent } from '../fixtures/test-data'

test.describe('Diary - 情绪日记', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/diary')
    await page.waitForLoadState('networkidle')
  })

  test('1. 页面标题加载', async ({ page }) => {
    const title = page.getByRole('heading', { name: '情绪日记' })
    await expect(title).toBeVisible({ timeout: 15000 })
  })

  test('2. 统计卡片显示', async ({ page }) => {
    const avgMoodCard = page.getByText(/平均情绪/)
    await expect(avgMoodCard.first()).toBeVisible({ timeout: 15000 })
    
    const impulsesCard = page.getByText('今日冲动次数')
    await expect(impulsesCard).toBeVisible()
  })

  test('3. 情绪趋势图表', async ({ page }) => {
    const chartTitle = page.getByText('情绪趋势（最近7天）')
    await expect(chartTitle).toBeVisible({ timeout: 15000 })
  })

  test('4. 情绪评分滑块功能', async ({ page }) => {
    const moodSlider = page.locator('.ant-slider').first()
    await expect(moodSlider).toBeVisible({ timeout: 15000 })
  })

  test('5. 冲动次数记录', async ({ page }) => {
    const impulseSlider = page.locator('.ant-slider').nth(1)
    await expect(impulseSlider).toBeVisible({ timeout: 15000 })
  })

  test('6. 感想输入框', async ({ page }) => {
    const thoughtInput = page.locator('textarea')
    await expect(thoughtInput).toBeVisible({ timeout: 15000 })
    
    await thoughtInput.fill(testData.mood.thoughts)
    await expect(thoughtInput).toHaveValue(testData.mood.thoughts)
  })

  test('7. 保存功能', async ({ page }) => {
    await page.locator('textarea').fill(testData.mood.thoughts)
    
    const saveButton = page.getByRole('button', { name: /保存/i })
    await expect(saveButton).toBeVisible({ timeout: 15000 })
    
    await saveButton.click()
    
    await expect(saveButton).toHaveText(/已保存/i, { timeout: 10000 })
  })

  test('8. AI 分析功能', async ({ page }) => {
    await page.locator('textarea').fill(testData.mood.thoughts)
    
    const aiButton = page.getByRole('button', { name: /AI分析/i })
    await expect(aiButton).toBeVisible({ timeout: 15000 })
    
    await aiButton.click()
    
    const analysisCard = page.getByText('AI 分析')
    await expect(analysisCard).toBeVisible({ timeout: 45000 })
  })

  test('9. 提示卡片显示', async ({ page }) => {
    const tipCard = page.getByText('小贴士')
    await expect(tipCard).toBeVisible({ timeout: 15000 })
  })

  test('10. 记录保存后数据刷新', async ({ page }) => {
    await page.locator('textarea').fill('测试保存数据刷新')
    await page.getByRole('button', { name: /保存/i }).click()
    await expect(page.getByRole('button', { name: /已保存/i })).toBeVisible({ timeout: 10000 })
    
    await page.reload()
    await page.waitForLoadState('networkidle')
    
    await expect(page.locator('textarea')).toBeVisible({ timeout: 15000 })
  })
})
