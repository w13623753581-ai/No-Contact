export const testData = {
  mood: {
    score: 7,
    impulseCount: 2,
    thoughts: '今天感觉不错，坚持断联的决心更强了。',
  },
  impulse: {
    trigger: '深夜孤独，看到她的动态',
    intensity: 6,
  },
  fantasy: '也许她现在后悔了，会改',
  emergency: {
    trigger: '冲动想联系她',
    intensity: 8,
  },
}

export const expectedContent = {
  dashboard: {
    title: '断联',
    quickActions: ['记录情绪', '击碎幻想', '查看成就'],
  },
  diary: {
    title: '情绪日记',
    sections: ['今日记录', '情绪评分', '冲动次数'],
  },
  fantasy: {
    title: '幻想击碎器',
    placeholder: '例如：也许她现在后悔了，她会改...',
  },
  emergency: {
    title: '紧急模式',
    buttonText: '启用30分钟锁定',
  },
}

export function generateRandomMoodData() {
  return {
    score: Math.floor(Math.random() * 5) + 5,
    impulseCount: Math.floor(Math.random() * 3),
    thoughts: `测试记录 ${new Date().toISOString()}`,
  }
}

export function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
