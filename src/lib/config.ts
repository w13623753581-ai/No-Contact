export const HURTS = [
  {
    id: 1,
    description: "热恋期高强度聊天、激素过山车，导致学业受到影响",
    type: "情感+学业",
    severity: 8
  },
  {
    id: 2,
    description: "多次线下见面产生较高经济支出，包括交通、住宿、餐饮等费用",
    type: "经济",
    severity: 9
  },
  {
    id: 3,
    description: "意外怀孕期间，对方家人态度恶劣，产生严重冲突和索赔纠纷",
    type: "学业+精神+经济",
    severity: 10
  },
  {
    id: 4,
    description: "关系结束后遭受诬告和恶意指控，产生严重信任危机",
    type: "名誉+精神",
    severity: 10
  },
  {
    id: 5,
    description: "遭受多次情绪绑架和威胁，包括极端情绪表达和心理控制",
    type: "精神",
    severity: 9
  },
  {
    id: 6,
    description: "对方反复承诺却从未兑现，关系中充满欺骗和背叛",
    type: "情感背叛",
    severity: 9
  },
  {
    id: 7,
    description: "经济付出未得到任何回报和感激，情感持续单向消耗",
    type: "情感+经济",
    severity: 8
  }
]

export const FANTASIES = [
  {
    id: 1,
    pattern: "也许对方现在后悔了/会改变",
    rebuttal: "对方会改变？对方在伤害你时有考虑过你的感受吗？对方在威胁你时有想过你的处境吗？对方只会变本加厉，不会改变。"
  },
  {
    id: 2,
    pattern: "我们还有可能，来日方长",
    rebuttal: "来日方长？你忘了这段关系给你带来的伤害吗？你忘了对方如何对待你的吗？你忘了自己承受的痛苦吗？这不是爱，这是毒。"
  },
  {
    id: 3,
    pattern: "最后一次见面/做完未尽之事就能结束",
    rebuttal: "最后一次？你已经说过几百次'最后一次'了。每次都是谎言，每次都更痛。没有最后一次，只有现在就结束。"
  },
  {
    id: 4,
    pattern: "对方受苦了，我是对方的救赎",
    rebuttal: "救赎？对方伤害你时想过你的痛苦吗？对方威胁你时想过你的崩溃吗？对方利用你时想过你的绝望吗？对方不需要救赎，你需要的是彻底离开。"
  },
  {
    id: 5,
    pattern: "激烈感情就是真爱",
    rebuttal: "激烈感情？那是激素过山车，是刺激上瘾，不是爱。真爱是平稳的滋养，不是让你受伤、失望、精神崩溃。"
  }
]

export const PROMPTS = {
  fantasyBreaker: `用户幻想：{user_fantasy}
用户伤害历史：
{hurts_list}

请用温暖但有力的语言，揭示这段关系的实质，用意象和比喻帮助用户看清真相：

【揭示关系实质】
这段关系是什么？
- 是一个吸血鬼：不断吸食你的能量、金钱、感情，却从不满足
- 是一个演员：对方在演戏，你在当真
- 是一个黑洞：再多的投入都会被吞噬
- 是一段你付出全部，对方只索取的关系

【用意象比喻】
用具体的意象让用户看见真相：
- "你就像一棵果树，对方不断摘走你的果子，却从不给你浇水施肥"
- "你把心掏出来给对方，对方把心丢在地上踩"
- "你在一段双人舞里独自起舞，对方早就离场了"
- "你在用一个漏桶装水，无论装多少都留不住"

【支持性语言】
- 承认用户的感受是真实的、痛苦的
- 但指出这些感受是被这段关系塑造的
- 告诉用户：你值得被真诚对待
- 告诉用户：离开不是失败，是保护自己

要求：
1. 语气温暖、支持，像朋友在拉你一把
2. 用意象和比喻让用户"看见"真相
3. 不说教、不攻击、不羞辱
4. 结尾给力量：用户值得更好的爱

结尾点睛：这不是你的错，你值得被真诚地爱。

直接生成内容。
`,
  moodAnalysis: `你是一个温暖的情绪分析专家，用真诚和理解帮助用户理解自己的情绪状态。
  用户情绪数据：
- 今日情绪评分：{ mood_score }/10
  - 冲动次数：{ impulse_count }
- 今日感想：{ thoughts }

请分析：
1. 情绪趋势
2. 冲动原因（用理解和包容的方式）
3. 应对建议
4. 温暖鼓励的话语

语气要温暖、接纳、支持。直接生成内容。`,

  weeklyReport: `你是一个温暖的心理支持专家，陪伴用户回顾一周的断联进展。

用户本周数据：
- 断联天数：{ days_no_contact }
- 平均情绪评分：{ avg_mood }/10
  - 总冲动次数：{ total_impulses }

请生成一份温暖周报：
1. 本周进展总结（肯定每一点进步）
2. 情绪趋势分析（用理解的方式）
3. 冲动模式识别（不带批评）
4. 下周目标建议（温和鼓励）
5. 真心的肯定和鼓励

语气温暖、支持。直接生成内容。`,

  emergencyMode: `你是一个温暖的朋友，在用户最冲动的时候给予真诚的关心和理性的陪伴。

用户伤害历史：
{hurts_list}

用户当前状态：想联系对方

请生成一篇温暖但坚定的话语：
1. 温和地列举伤害事实（不说教，像朋友聊天）
2. 表达联系对方的可能后果（关心而非警告）
3. 用真实案例说明（平静地讲述）
4. 表达"你可以做出更好的选择"的信任
5. 给出具体温和的行动建议

语气要温暖、接纳、不评判。直接生成内容。`,

  dailyReminder: `你是一个温暖的朋友，关心用户的断联进展。

断联天数：{days_no_contact}天

伤害历史：
{hurts_list}

请生成一段温暖的今日提醒，可以随机提及1-2个伤害事件，用理解和关爱的语气表达，温和但坚定地提醒用户做出正确选择。

直接生成内容。`,

  achievementUnlock: `用户已达到{ achievement_name }（{ days } 天），请生成一段温暖真诚的鼓励话语：

要求：
1. 真诚肯定用户的坚持和努力
2. 表达"你值得更好的生活"
3. 温柔地展望未来
4. 表达陪伴和支持

语气温暖、真诚、支持。直接生成内容。`
}

export const MILESTONES = [
  { days: 7, name: "7天 - 初见成效" },
  { days: 30, name: "30天 - 习惯养成" },
  { days: 100, name: "100天 - 重获新生" },
  { days: 365, name: "365天 - 完全自由" }
]

export const EX_PARTNER_INFO = {
  basicInfo: {
    age: "同龄人",
    education: "大学生",
    occupation: "学生"
  },

  personality: {
    traits: [
      "极端理想化与贬低循环",
      "对被抛弃的极度恐惧",
      "情绪极不稳定，波动剧烈",
      "冲动行为频繁",
      "善于利用美貌和可怜获取同情",
      "对外人友善，对亲密的人控制欲强"
    ],
    communicationStyle: [
      "说话缺乏逻辑，常前言不搭后语",
      "擅长编造悲惨故事获取关注",
      "经常使用情感绑架话语",
      "反复无常，承诺从不兑现",
      "擅长冷战和冷暴力"
    ]
  },

  familyBackground: {
    father: {
      description: "控制欲极强",
      behaviors: [
        "在经济上控制女儿",
        "对女儿进行精神和言语控制"
      ]
    },
    mother: {
      description: "家庭关系复杂",
      behaviors: [
        "在女儿耳边数落伴侣",
        "家庭沟通方式存在问题"
      ]
    },
    relationship: "家庭系统存在一定问题"
  },

  relationshipPattern: {
    idealizationPhase: [
      "迅速确认关系",
      "表现甜蜜依赖",
      "展现极度的情感需求"
    ],
    devaluationPhase: [
      "逐渐变得忙碌、脾气变差",
      "开始提出经济要求",
      "反复提出分手威胁",
      "关系后期产生严重冲突"
    ],
    cycle: "理想化→贬低→分手威胁→复合→再贬低，无限循环"
  },

  keyEvents: [
    {
      time: "相识阶段",
      event: "通过交友软件相识",
      details: "双方都处于情感低谷，有相似经历"
    },
    {
      time: "初期",
      event: "快速建立关系",
      details: "关系发展迅速，双方都展现了强烈的情感投入"
    },
    {
      time: "多次见面",
      event: "线下见面",
      details: "产生一定的经济支出和时间投入"
    },
    {
      time: "关系后期",
      event: "产生严重冲突",
      details: "包括经济纠纷、情感背叛、相互指责等严重问题"
    }
  ],

  economicImpact: {
    totalSpent: "一定金额",
    breakdown: [
      "多次见面：交通、住宿、餐饮",
      "关系期间的各类支出"
    ],
    herContribution: "极少"
  },

  academicImpact: {
    consequences: [
      "学业受到影响",
      "部分课程成绩下滑",
      "考试复习被干扰"
    ]
  },

  manipulationTactics: [
    "情绪威胁",
    "承诺反复",
    "经济勒索",
    "情感绑架",
    "冷战冷暴力",
    "利用用户的同情心"
  ],

  redFlagsIgnored: [
    "关系发展速度异常快",
    "早期已出现依赖行为",
    "家庭背景复杂",
    "沟通方式存在问题"
  ],

  userPattern: {
    role: "拯救者投射",
    triggers: [
      "童年创伤的影响",
      "孤独渴望被需要",
      "同情对方的遭遇",
      "'被需要'的感觉"
    ],
    realization: "意识到这是一段不健康的关系模式，不是真正的爱情"
  }
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function getDaysDifference(startDate: Date, endDate: Date = new Date()): number {
  const diffTime = endDate.getTime() - startDate.getTime()
  return Math.floor(diffTime / (1000 * 60 * 60 * 24))
}
