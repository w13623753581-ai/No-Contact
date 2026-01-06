import { test, expect } from '@playwright/test'
import { testData, expectedContent } from '../fixtures/test-data'

test.describe('Fantasy - 幻想击碎器', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/fantasy')
    await page.waitForLoadState('networkidle')
  })

  test('1. 页面标题加载', async ({ page }) => {
    const title = page.getByText(expectedContent.fantasy.title)
    await expect(title).toBeVisible({ timeout: 15000 })
  })

  test('2. 幻想输入框', async ({ page }) => {
    const inputArea = page.locator('textarea')
    await expect(inputArea).toBeVisible({ timeout: 15000 })
  })

  test('3. 击碎幻想按钮', async ({ page }) => {
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await expect(breakButton).toBeVisible({ timeout: 15000 })
  })

  test('4. 输入幻想并提交', async ({ page }) => {
    await page.locator('textarea').fill(testData.fantasy)
    
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await breakButton.click()
    
    await expect(page.getByRole('button', { name: /击碎幻想/i })).toBeDisabled({ timeout: 30000 })
  })

  test('5. AI 反驳结果显示', async ({ page }) => {
    await page.locator('textarea').fill(testData.fantasy)
    
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await breakButton.click()
    
    await page.waitForTimeout(35000)
    
    const rebuttalCard = page.getByText('AI 反驳')
    await expect(rebuttalCard.first()).toBeVisible({ timeout: 10000 })
  })

  test('6. 常见幻想模式列表', async ({ page }) => {
    const commonPatterns = [
      '也许她现在后悔了/会改',
      '我们还有可能，来日方长',
      '最后一次见面/做完未尽之事就能结束',
      '她受苦了，我是她的救赎',
      '激烈感情就是真爱'
    ]
    
    for (const pattern of commonPatterns) {
      await expect(page.getByText(pattern)).toBeVisible({ timeout: 15000 })
    }
  })

  test('7. 点击常见幻想模式', async ({ page }) => {
    const pattern = page.getByText('也许她现在后悔了/会改')
    await pattern.click()
    
    await expect(page.locator('textarea')).toHaveValue('也许她现在后悔了/会改')
  })

  test('8. 上下文状态显示', async ({ page }) => {
    await page.locator('textarea').fill(testData.fantasy)
    
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await breakButton.click()
    await page.waitForTimeout(5000)
    
    await page.locator('textarea').fill('另一个幻想')
    await breakButton.click()
    await page.waitForTimeout(5000)
    
    const contextBadge = page.getByText(/对话上下文|已总结/i)
    await expect(contextBadge.first()).toBeVisible({ timeout: 15000 })
  })

  test('9. 清除上下文功能', async ({ page }) => {
    await page.locator('textarea').fill(testData.fantasy)
    
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await breakButton.click()
    await page.waitForTimeout(5000)
    
    const clearButton = page.getByRole('button', { name: /清除/i })
    if (await clearButton.isVisible()) {
      await clearButton.click()
    }
  })

  test('10. AI 反驳播放功能', async ({ page }) => {
    await page.locator('textarea').fill(testData.fantasy)
    
    const breakButton = page.getByRole('button', { name: /击碎幻想/i })
    await breakButton.click()
    
    await page.waitForTimeout(35000)
    
    const rebuttalCard = page.getByText('AI 反驳')
    await expect(rebuttalCard.first()).toBeVisible({ timeout: 10000 })
    
    const playButton = page.getByRole('button', { name: /播放/i }).first()
    await expect(playButton).toBeVisible({ timeout: 5000 })
  })

  test('11. 提示卡片', async ({ page }) => {
    const tipCard = page.getByText('提示')
    await expect(tipCard).toBeVisible({ timeout: 15000 })
  })

  test('12. 伤害历史集成', async ({ page }) => {
    const response = await page.request.post('/api/llm', {
      data: {
        type: 'break-fantasy',
        data: {
          fantasy: testData.fantasy,
          context: undefined,
          hasSummary: false
        }
      }
    })
    
    expect(response.ok()).toBeTruthy()
    
    const result = await response.json()
    expect(result).toHaveProperty('content')
    expect(result.content.length).toBeGreaterThan(0)
  })
})
