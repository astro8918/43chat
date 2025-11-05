import type { Schedule, Message, Task, Contact, ChatMessage } from '../types'

export const mockSchedules: Schedule[] = [
  {
    id: '1',
    time: '19:00',
    title: '周末聚餐',
    location: '海底捞(中关村店)',
    priority: 'urgent',
    source: '同学群',
    actions: [
      { label: '导航', type: 'primary', action: 'navigate' },
      { label: '提醒参与者', type: 'secondary', action: 'remind' },
      { label: '查看', type: 'default', action: 'view' }
    ]
  },
  {
    id: '2',
    time: '明天 10:00',
    title: '帮李明搬家',
    priority: 'today',
    source: '李明',
    actions: [
      { label: '设置提醒', type: 'secondary', action: 'set-reminder' },
      { label: '查看详情', type: 'default', action: 'view' }
    ]
  },
  {
    id: '3',
    time: '明天 15:00',
    title: '部门周会',
    priority: 'today',
    source: '工作群',
    actions: [
      { label: '查看议程', type: 'secondary', action: 'view-agenda' },
      { label: '详情', type: 'default', action: 'view' }
    ]
  }
]

export const mockMessages: Message[] = [
  {
    id: 'family-1',
    from: '家人群',
    type: 'group',
    avatar: '👥',
    summary: '妈妈在问你周末回不回家',
    timestamp: '2小时前',
    aiSuggestion: '你周末没有安排，建议回家',
    smartButtons: [
      { label: '快速回复', action: 'quick-reply', type: 'primary' }
    ],
    fixedButtons: [
      { label: '查看', action: 'view' },
      { label: '稍后', action: 'later' }
    ]
  },
  {
    id: '1',
    from: '李明',
    type: 'private',
    avatar: '👤',
    summary: '明天能帮我搬家吗？',
    timestamp: '15分钟前',
    aiSuggestion: '你明天下午有空',
    smartButtons: [
      { label: '同意', action: 'agree', type: 'primary' },
      { label: '拒绝', action: 'decline', type: 'secondary' }
    ],
    fixedButtons: [
      { label: '查看', action: 'view' },
      { label: '稍后', action: 'later' }
    ]
  },
  {
    id: '2',
    from: '家人群',
    type: 'group',
    avatar: '👥',
    summary: '妈妈在问你周末回不回家',
    timestamp: '2小时前',
    smartButtons: [
      { label: '快速回复', action: 'quick-reply', type: 'primary' }
    ],
    fixedButtons: [
      { label: '查看', action: 'view' },
      { label: '稍后', action: 'later' }
    ]
  },
  {
    id: '3',
    from: '张三',
    type: 'private',
    avatar: '👤',
    summary: '上次借你的书能还我吗？',
    timestamp: '5小时前',
    aiSuggestion: '可以提醒你明天带书',
    smartButtons: [
      { label: '明天还', action: 'tomorrow', type: 'primary' },
      { label: '已经还了', action: 'returned', type: 'secondary' }
    ],
    fixedButtons: [
      { label: '查看', action: 'view' },
      { label: '稍后', action: 'later' }
    ]
  }
]

export const mockTasks: Task[] = [
  {
    id: '1',
    title: '协调部门团建',
    progress: 60,
    status: '6/10人已回复'
  },
  {
    id: '2',
    title: '收集项目反馈',
    progress: 80,
    status: '4/5人已提交'
  }
]

export const mockContacts: Contact[] = [
  { id: '1', name: '李明', type: 'private', avatar: '👤' },
  { id: '2', name: '张三', type: 'private', avatar: '👤' },
  { id: '3', name: '王五', type: 'private', avatar: '👤' },
  { id: '4', name: '家人群', type: 'group', avatar: '👥' },
  { id: '5', name: '同学群', type: 'group', avatar: '👥' },
  { id: '6', name: '工作群', type: 'group', avatar: '👥' },
  { id: 'ai', name: 'AI助手', type: 'ai', avatar: '🤖' }
]

// 家人群完整对话历史
export const familyGroupChatHistory: ChatMessage[] = [
  {
    id: 'family-msg-1',
    sender: 'other',
    senderName: '妈妈',
    avatar: '👩',
    content: '儿子，周末回不回家？',
    timestamp: '12:30'
  },
  {
    id: 'family-msg-2',
    sender: 'other',
    senderName: '爸爸',
    avatar: '👨',
    content: '好久没回来了',
    timestamp: '12:32'
  },
  {
    id: 'family-msg-3',
    sender: 'ai',
    content: '💡 检测到家人在询问周末安排，你周末没有其他安排，建议回家看看',
    timestamp: '12:33',
    isAISuggestion: true,
    suggestedReply: '好的妈，周六回去'
  },
  {
    id: 'family-msg-4',
    sender: 'me',
    content: '@AI 帮我跟家人说我周末有事不能回去了',
    timestamp: '12:35',
    isCommand: true
  },
  {
    id: 'family-msg-5',
    sender: 'ai',
    content: '🤖 AI正在代你处理："告知家人周末不能回家"',
    timestamp: '12:35',
    isAISuggestion: true
  },
  {
    id: 'family-msg-6',
    sender: 'me',
    content: '妈，这周末可能回不去了，公司临时安排了个项目需要加班处理。下周末一定回去看你们！',
    timestamp: '12:37',
    sentByAI: true
  },
  {
    id: 'family-msg-7',
    sender: 'ai',
    content: '✓ AI已代你发送给家人群',
    timestamp: '12:37',
    isAISuggestion: true
  },
  {
    id: 'family-msg-8',
    sender: 'other',
    senderName: '妈妈',
    avatar: '👩',
    content: '好的，工作要紧。注意身体，别太累了',
    timestamp: '12:39'
  }
]

// 根据联系人ID获取聊天历史
export const getChatHistory = (contactId: string): ChatMessage[] => {
  const chatHistories: Record<string, ChatMessage[]> = {
    '1': [ // 李明
      {
        id: '1',
        sender: 'other',
        content: '在吗？',
        timestamp: '14:30'
      },
      {
        id: '2',
        sender: 'me',
        content: '在的，什么事？',
        timestamp: '14:32'
      },
      {
        id: '3',
        sender: 'other',
        content: '明天能帮我搬家吗？',
        timestamp: '14:33'
      },
      {
        id: '4',
        sender: 'ai',
        content: '💡 你明天下午有空，可以帮忙',
        timestamp: '14:33',
        isAISuggestion: true,
        suggestedReply: '可以啊，明天下午我有空'
      }
    ],
    '2': [ // 张三
      {
        id: '1',
        sender: 'other',
        content: '上次借你的书能还我吗？',
        timestamp: '09:15'
      },
      {
        id: '2',
        sender: 'ai',
        content: '💡 检测到借书记录，可以提醒明天归还',
        timestamp: '09:15',
        isAISuggestion: true,
        suggestedReply: '好的，我明天带过来'
      }
    ],
    '4': familyGroupChatHistory, // 家人群 - 使用完整的对话历史
    '5': [], // 同学群
    '6': []  // 工作群
  }

  return chatHistories[contactId] || []
}
