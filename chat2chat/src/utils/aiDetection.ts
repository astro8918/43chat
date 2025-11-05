import type { AIIntent, AIPlan } from '../types'
import { mockContacts } from '../data/mockData'

/**
 * 检测用户输入意图
 * @param input 用户输入的文本
 * @returns AIIntent | null
 */
export const detectIntent = (input: string): AIIntent | null => {
  if (!input || input.trim().length === 0) {
    return null
  }

  // 检测指令关键词
  const commandKeywords = [
    '帮我', '问问', '告诉', '查查', '提醒', '安排',
    '搜索', '查找', '发送', '通知', '协调', '统计'
  ]
  const hasCommandKeyword = commandKeywords.some(kw => input.includes(kw))

  if (hasCommandKeyword) {
    return {
      type: 'command',
      message: '检测到AI指令，建议使用 @AI',
      suggestion: '@AI'
    }
  }

  // 检测联系人姓名（排除AI助手）
  const contacts = mockContacts.filter(c => c.type !== 'ai')
  const mentionedContact = contacts.find(contact => {
    const name = contact.name
    // 检测姓名出现在开头或后面跟着标点
    return input.startsWith(name) ||
           input.includes(name + '，') ||
           input.includes(name + '。') ||
           input.includes(name + ' ')
  })

  if (mentionedContact) {
    return {
      type: 'mention',
      message: `是不是想说给 ${mentionedContact.name}？`,
      suggestion: `@${mentionedContact.name}`
    }
  }

  return null
}

/**
 * 解析AI指令，生成执行计划
 * @param command AI指令文本
 * @returns AIPlan
 */
export const parseAICommand = (command: string): AIPlan => {
  // 提取目标联系人
  const targets = extractTargets(command)

  // 根据指令类型生成执行计划
  if (command.includes('问问') || command.includes('问')) {
    return {
      steps: [
        '询问对方的时间安排',
        '查看你的日程',
        '推荐合适的时间'
      ],
      targets
    }
  }

  if (command.includes('告诉') || command.includes('通知')) {
    return {
      steps: [
        '向对方传达你的消息',
        '等待对方回复',
        '收到回复后提醒你'
      ],
      targets
    }
  }

  if (command.includes('协调') || command.includes('安排')) {
    return {
      steps: [
        '收集所有人的时间',
        '分析最合适的时间段',
        '发送通知给所有人',
        '跟进确认结果'
      ],
      targets
    }
  }

  if (command.includes('统计') || command.includes('收集')) {
    return {
      steps: [
        '向指定对象发送收集请求',
        '整理收到的信息',
        '生成统计报告',
        '向你展示结果'
      ],
      targets
    }
  }

  if (command.includes('提醒')) {
    return {
      steps: [
        '设置提醒时间',
        '到时间后发送通知'
      ],
      targets: targets.length > 0 ? targets : ['你']
    }
  }

  if (command.includes('查查') || command.includes('搜索') || command.includes('查找')) {
    return {
      steps: [
        '搜索相关信息',
        '整理结果',
        '向你展示'
      ],
      targets: []
    }
  }

  // 默认执行计划
  return {
    steps: [
      '分析你的指令',
      '执行相应操作',
      '完成后通知你'
    ],
    targets
  }
}

/**
 * 从指令中提取目标联系人
 * @param command 指令文本
 * @returns 联系人名称数组
 */
const extractTargets = (command: string): string[] => {
  const contacts = mockContacts.filter(c => c.type !== 'ai')
  return contacts
    .filter(contact => command.includes(contact.name))
    .map(contact => `@${contact.name}`)
}

/**
 * 检测输入中是否包含 @ 符号
 * @param input 输入文本
 * @returns boolean
 */
export const hasAtSymbol = (input: string): boolean => {
  return input.includes('@')
}

/**
 * 从输入中提取 @ 后的查询文本
 * @param input 输入文本
 * @returns 查询文本
 */
export const extractSearchQuery = (input: string): string => {
  const atIndex = input.lastIndexOf('@')
  if (atIndex === -1) return ''
  return input.slice(atIndex + 1).trim()
}

/**
 * 过滤联系人列表
 * @param query 查询文本
 * @returns 过滤后的联系人列表
 */
export const filterContacts = (query: string) => {
  if (!query) return mockContacts

  const lowerQuery = query.toLowerCase()
  return mockContacts.filter(contact =>
    contact.name.toLowerCase().includes(lowerQuery)
  )
}
