/**
 * AI 指令解析和执行工具
 * 支持跨对话指令和上下文感知
 */

import type { AIIntent, AIPlan, Contact, ChatMessage } from '../types'
import { mockContacts } from '../data/mockData'

/**
 * AI 指令类型
 */
export interface AICommand {
  type: 'cross-chat' | 'in-chat'  // 跨对话指令 or 当前对话内指令
  action: 'tell' | 'ask' | 'coordinate' | 'reply' | 'general'
  targets: Contact[]  // 目标联系人/群
  content: string   // 用户的原始内容
  intent: string    // AI理解的用户意图
  contextMessages?: ChatMessage[]  // 上下文消息（对话页中）
}

/**
 * 解析 AI 指令
 * @param command 用户输入的指令（已去除 @AI）
 * @param currentContact 当前对话的联系人（如果在对话页）
 * @param contextMessages 上下文消息（对话页的聊天记录）
 */
export const parseAICommandAdvanced = (
  command: string,
  currentContact?: Contact,
  contextMessages?: ChatMessage[]
): AICommand => {
  const lowerCommand = command.toLowerCase()

  // 识别目标联系人
  const targets: Contact[] = []

  // 检测是否是跨对话指令
  const tellKeywords = ['告诉', '跟', '和', '给', '向', '对', '帮我说', '帮我跟']
  const isCrossChat = tellKeywords.some(kw => lowerCommand.includes(kw))

  if (isCrossChat || !currentContact) {
    // 跨对话指令：从指令中提取目标
    mockContacts.filter(c => c.type !== 'ai').forEach(contact => {
      if (command.includes(contact.name)) {
        targets.push(contact)
      }
    })
  } else {
    // 当前对话指令：目标是当前联系人
    targets.push(currentContact)
  }

  // 识别动作类型
  let action: AICommand['action'] = 'general'
  if (lowerCommand.includes('告诉') || lowerCommand.includes('说')) {
    action = 'tell'
  } else if (lowerCommand.includes('问') || lowerCommand.includes('询问')) {
    action = 'ask'
  } else if (lowerCommand.includes('协调') || lowerCommand.includes('安排')) {
    action = 'coordinate'
  } else if (lowerCommand.includes('回复') || lowerCommand.includes('同意') || lowerCommand.includes('拒绝')) {
    action = 'reply'
  }

  // 提取用户意图
  let intent = command
  // 移除"帮我"、"告诉"等前缀
  intent = intent.replace(/^(帮我|请|麻烦)?(告诉|跟|和|给|向|对|问|问问|询问)?/g, '')
  // 移除目标人名
  targets.forEach(t => {
    intent = intent.replace(new RegExp(t.name, 'g'), '').trim()
  })

  return {
    type: isCrossChat || !currentContact ? 'cross-chat' : 'in-chat',
    action,
    targets,
    content: command,
    intent: intent || command,
    contextMessages
  }
}

/**
 * 生成 AI 执行计划
 */
export const generateAIPlan = (command: AICommand): AIPlan => {
  const { type, action, targets, intent } = command

  if (type === 'cross-chat') {
    // 跨对话指令
    if (action === 'tell') {
      return {
        steps: [
          `向 ${targets.map(t => t.name).join('、')} 发送消息`,
          `代你传达：${intent}`,
          '等待对方回复',
          '收到回复后通知你'
        ],
        targets: targets.map(t => `@${t.name}`)
      }
    } else if (action === 'ask') {
      return {
        steps: [
          `向 ${targets.map(t => t.name).join('、')} 询问`,
          '收集对方的回复',
          '整理信息后向你汇报'
        ],
        targets: targets.map(t => `@${t.name}`)
      }
    } else if (action === 'coordinate') {
      return {
        steps: [
          `联系 ${targets.map(t => t.name).join('、')}`,
          '收集每个人的时间安排',
          '分析并推荐最佳方案',
          '征求你的确认后通知所有人'
        ],
        targets: targets.map(t => `@${t.name}`)
      }
    }
  } else {
    // 当前对话内指令
    return {
      steps: [
        'AI 分析当前对话上下文',
        `根据你的意图生成合适的回复`,
        `代你发送给 ${targets[0]?.name || '对方'}`,
        '等待对方回复'
      ],
      targets: targets.map(t => `@${t.name}`)
    }
  }

  // 默认计划
  return {
    steps: [
      '分析你的指令',
      '执行相应操作',
      '完成后通知你'
    ],
    targets: targets.map(t => `@${t.name}`)
  }
}

/**
 * AI 生成回复内容（基于意图和上下文）
 */
export const generateAIMessage = (
  command: AICommand,
  contextMessages?: ChatMessage[]
): string => {
  const { action, intent } = command

  // 分析上下文（如果有）
  let lastOtherMessage = ''
  if (contextMessages && contextMessages.length > 0) {
    const otherMessages = contextMessages.filter(m => m.sender === 'other')
    if (otherMessages.length > 0) {
      lastOtherMessage = otherMessages[otherMessages.length - 1].content
    }
  }

  // 根据动作和意图生成消息
  if (action === 'tell') {
    // 告知类消息
    if (intent.includes('不回去') || intent.includes('回不去')) {
      return '不好意思，这个周末可能回不去了，最近工作比较忙。下次一定回！'
    } else if (intent.includes('晚点') || intent.includes('迟到')) {
      return '我可能会晚点到，你们先开始吧，不用等我。'
    } else if (intent.includes('不去') || intent.includes('去不了')) {
      return '抱歉，那天可能去不了了，有点事情。下次一起！'
    } else {
      return `${intent}，麻烦告知一下。`
    }
  } else if (action === 'ask') {
    // 询问类消息
    if (intent.includes('有空') || intent.includes('时间')) {
      return '大家明天有空吗？想约个时间聚一下。'
    } else {
      return `想问一下${intent}？`
    }
  } else if (action === 'coordinate') {
    // 协调类消息
    return `大家${intent}可以吗？`
  } else if (action === 'reply') {
    // 回复类消息（基于上下文）
    if (intent.includes('同意') || intent.includes('好') || intent.includes('可以')) {
      if (lastOtherMessage.includes('搬家')) {
        return '好的，没问题！我很乐意帮忙，到时候叫我就行。'
      } else if (lastOtherMessage.includes('聚')) {
        return '可以啊，我有空，什么时间地点？'
      } else {
        return '好的，没问题！'
      }
    } else if (intent.includes('拒绝') || intent.includes('不行') || intent.includes('没空')) {
      return '不好意思，那天可能没空，下次吧。'
    } else if (intent.includes('时间')) {
      return '我看看日程，明天下午3点之后都可以，你那边呢？'
    }
  }

  // 默认：直接使用用户的意图
  return intent
}

/**
 * 生成对方的回复（模拟）
 */
export const generateTargetReply = (
  aiMessage: string,
  target: Contact
): string => {
  // 根据目标类型和消息内容生成回复
  if (target.type === 'group') {
    // 群聊回复
    if (aiMessage.includes('不回去') || aiMessage.includes('回不去')) {
      return '好的，那下次再说吧。注意身体！'
    } else if (aiMessage.includes('有空吗')) {
      return '我可以！+1'
    } else {
      return '收到！'
    }
  } else {
    // 私聊回复
    if (aiMessage.includes('没问题') || aiMessage.includes('乐意帮忙')) {
      return '太好了！那就这么说定了，明天见👍'
    } else if (aiMessage.includes('没空') || aiMessage.includes('去不了')) {
      return '没关系，那就改天吧'
    } else if (aiMessage.includes('下午3点')) {
      return '可以啊，那我们3点见！'
    } else {
      return '好的，收到了！'
    }
  }
}

/**
 * 检测输入中是否包含 @ 符号
 */
export const hasAtSymbol = (input: string): boolean => {
  return input.includes('@')
}

/**
 * 从输入中提取 @ 后的查询文本
 */
export const extractSearchQuery = (input: string): string => {
  const atIndex = input.lastIndexOf('@')
  if (atIndex === -1) return ''
  return input.slice(atIndex + 1).trim()
}

/**
 * 过滤联系人列表
 */
export const filterContacts = (query: string) => {
  if (!query) return mockContacts

  const lowerQuery = query.toLowerCase()
  return mockContacts.filter(contact =>
    contact.name.toLowerCase().includes(lowerQuery)
  )
}

/**
 * 原有的简单意图检测（保留用于输入提示）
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

// 保留原有的简单命令解析函数（用于首页）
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

const extractTargets = (command: string): string[] => {
  const contacts = mockContacts.filter(c => c.type !== 'ai')
  return contacts
    .filter(contact => command.includes(contact.name))
    .map(contact => `@${contact.name}`)
}
