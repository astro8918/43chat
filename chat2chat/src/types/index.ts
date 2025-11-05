// 基础类型定义
export type Priority = 'urgent' | 'today' | 'future'
export type ContactType = 'private' | 'group' | 'ai'
export type MessageSender = 'me' | 'other' | 'ai'
export type ButtonType = 'primary' | 'secondary' | 'default'

// 日程类型
export interface Schedule {
  id: string
  time: string
  title: string
  location?: string
  priority: Priority
  source: string
  actions: Array<{
    label: string
    type: ButtonType
    action?: string
  }>
}

// 消息类型
export interface Message {
  id: string
  from: string
  type: ContactType
  avatar: string
  summary: string
  timestamp: string
  aiSuggestion?: string
  smartButtons: Array<{
    label: string
    action: string
    type: ButtonType
  }>
  fixedButtons: Array<{
    label: string
    action: string
  }>
}

// 任务类型
export interface Task {
  id: string
  title: string
  progress: number
  status: string
}

// 联系人类型
export interface Contact {
  id: string
  name: string
  type: ContactType
  avatar: string
}

// 聊天消息类型
export interface ChatMessage {
  id: string
  sender: MessageSender
  senderName?: string  // 群聊中的发送者名称
  content: string
  timestamp: string
  avatar?: string  // 群聊中的发送者头像
  isAISuggestion?: boolean  // 是否是AI建议（仅自己可见）
  suggestedReply?: string  // AI建议的回复内容
  sentByAI?: boolean  // 是否由AI代发
  isCommand?: boolean  // 是否是用户输入的AI指令
}

// AI 执行计划
export interface AIPlan {
  steps: string[]
  targets: string[]
}

// AI 意图识别结果
export interface AIIntent {
  type: 'command' | 'mention'
  message: string
  suggestion: string
}
