export interface ConversationMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface ContextState {
  history: ConversationMessage[]
  summary: string | null
  totalTokens: number
}

const TOKEN_LIMIT = 4000
const SOFT_LIMIT = 3000
const MAX_HISTORY_KEEP = 10

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

export function formatContextState(state: ContextState): string {
  if (!state.summary && state.history.length === 0) {
    return '无上下文'
  }
  
  const parts: string[] = []
  
  if (state.summary) {
    parts.push(`【历史总结】\n${state.summary}`)
  }
  
  if (state.history.length > 0) {
    const recentHistory = state.history.slice(-MAX_HISTORY_KEEP)
    const historyText = recentHistory
      .map(m => `${m.role === 'user' ? '用户' : 'AI'}：${m.content.substring(0, 200)}`)
      .join('\n')
    parts.push(`【最近对话】\n${historyText}`)
  }
  
  parts.push(`（共 ${state.totalTokens} tokens）`)
  
  return parts.join('\n\n')
}

export function shouldSummarize(state: ContextState): boolean {
  return state.totalTokens >= TOKEN_LIMIT || 
         (state.totalTokens >= SOFT_LIMIT && state.history.length >= 5)
}

export async function summarizeConversation(
  history: ConversationMessage[],
  callLLM: (type: string, data: any) => Promise<{ content: string }>
): Promise<string> {
  const historyText = history
    .map(m => `${m.role === 'user' ? '用户幻想' : 'AI反驳'}：${m.content}`)
    .join('\n\n---\n\n')
  
  const prompt = `请总结以下关于"击碎幻想"的对话历史，提取要点：

${historyText}

请用简洁的段落总结：
1. 用户反复出现的幻想模式
2. AI给出的主要反驳要点
3. 用户目前的认知状态

总结控制在200字以内。`

  try {
    const result = await callLLM('summarize-context', { history: historyText })
    return result.content.trim()
  } catch (error) {
    console.error('Failed to summarize context:', error)
    const briefSummary = history
      .filter(m => m.role === 'user')
      .slice(-3)
      .map(m => m.content)
      .join('；')
    return `用户最近的幻想：${briefSummary}`
  }
}

export function calculateContextTokens(
  summary: string | null,
  history: ConversationMessage[]
): number {
  let total = 500
  
  if (summary) {
    total += estimateTokens(summary)
  }
  
  const recentHistory = history.slice(-MAX_HISTORY_KEEP)
  for (const msg of recentHistory) {
    total += estimateTokens(msg.content)
  }
  
  return total
}

export function buildContextPrompt(
  userFantasy: string,
  summary: string | null,
  history: ConversationMessage[],
  hurtsList: string
): string {
  const parts: string[] = []
  
  if (summary) {
    parts.push(`=== 历史背景总结 ===\n${summary}`)
  }
  
  const recentHistory = history.slice(-MAX_HISTORY_KEEP)
  if (recentHistory.length > 0) {
    parts.push(`=== 最近对话 ===\n${recentHistory
      .map(m => `${m.role === 'user' ? '用户' : 'AI'}：${m.content}`)
      .join('\n')}`)
  }
  
  parts.push(`=== 当前幻想 ===\n${userFantasy}`)

  return parts.join('\n\n')
}

export function hasContext(summary: string | null, history: ConversationMessage[]): boolean {
  return !!summary || history.length > 0
}
