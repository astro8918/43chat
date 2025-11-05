import React, { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { Schedule, Message, Task, ChatMessage, Contact } from '../types'
import { mockSchedules, mockMessages, mockTasks, mockContacts, getChatHistory } from '../data/mockData'

// 应用状态类型
interface AppState {
  currentPage: 'home' | 'chat'
  currentChat: Contact | null
  schedules: Schedule[]
  messages: Message[]
  tasks: Task[]
  otherUpdates: Message[]
  chatHistories: Record<string, ChatMessage[]> // 存储每个联系人的聊天记录
}

// 上下文类型
interface AppContextType {
  state: AppState
  actions: {
    navigateToChat: (contactId: string) => void
    navigateToHome: () => void
    sendMessage: (message: { target: string; content: string; isAICommand: boolean }) => void
    getChatMessages: (contactId: string) => ChatMessage[]
    addChatMessage: (contactId: string, message: ChatMessage) => void
    handleMessageAction: (messageId: string, action: string) => void
    handleSmartButtonAction: (messageId: string, action: string, contactId: string) => void
    removeMessage: (messageId: string) => void
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 初始化聊天记录
  const initialChatHistories: Record<string, ChatMessage[]> = {}
  mockContacts.forEach(contact => {
    initialChatHistories[contact.id] = getChatHistory(contact.id)
  })

  const [state, setState] = useState<AppState>({
    currentPage: 'home',
    currentChat: null,
    schedules: mockSchedules,
    messages: mockMessages.slice(0, 2), // 前2条作为需要处理的消息
    tasks: mockTasks,
    otherUpdates: mockMessages.slice(2), // 其他消息
    chatHistories: initialChatHistories
  })

  const navigateToChat = (contactId: string) => {
    const contact = mockContacts.find(c => c.id === contactId)
    if (contact) {
      setState(prev => ({
        ...prev,
        currentPage: 'chat',
        currentChat: contact
      }))
    }
  }

  const navigateToHome = () => {
    setState(prev => ({
      ...prev,
      currentPage: 'home',
      currentChat: null
    }))
  }

  const sendMessage = (message: { target: string; content: string; isAICommand: boolean }) => {
    console.log('发送消息:', message)
    // 这里可以添加实际的发送逻辑
    // 在真实应用中，这里会调用API或更新本地状态
  }

  const getChatMessages = (contactId: string): ChatMessage[] => {
    return state.chatHistories[contactId] || []
  }

  const addChatMessage = (contactId: string, message: ChatMessage) => {
    setState(prev => ({
      ...prev,
      chatHistories: {
        ...prev.chatHistories,
        [contactId]: [...(prev.chatHistories[contactId] || []), message]
      }
    }))
  }

  const handleSmartButtonAction = (messageId: string, action: string, contactId: string) => {
    console.log('智能按钮操作:', messageId, action, contactId)

    const message = state.messages.find(m => m.id === messageId)
    if (!message) return

    // 根据不同的操作执行不同的逻辑
    if (action === 'agree') {
      // 同意操作 - 自动回复"好的"
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        const replyMessage: ChatMessage = {
          id: Date.now().toString(),
          sender: 'me',
          content: '好的，没问题！',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
        addChatMessage(contact.id, replyMessage)

        // 从需要处理列表中移除
        removeMessage(messageId)

        // 跳转到对话页面
        navigateToChat(contact.id)
      }
    } else if (action === 'decline') {
      // 拒绝操作
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        const replyMessage: ChatMessage = {
          id: Date.now().toString(),
          sender: 'me',
          content: '不好意思，那天可能没空',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
        addChatMessage(contact.id, replyMessage)
        removeMessage(messageId)
        navigateToChat(contact.id)
      }
    } else if (action === 'quick-reply') {
      // 快速回复
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        navigateToChat(contact.id)
      }
    } else if (action === 'tomorrow') {
      // 明天还
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        const replyMessage: ChatMessage = {
          id: Date.now().toString(),
          sender: 'me',
          content: '好的，明天带过来给你',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
        addChatMessage(contact.id, replyMessage)
        removeMessage(messageId)
        navigateToChat(contact.id)
      }
    } else if (action === 'returned') {
      // 已经还了
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        const replyMessage: ChatMessage = {
          id: Date.now().toString(),
          sender: 'me',
          content: '已经还给你了呀',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
        addChatMessage(contact.id, replyMessage)
        removeMessage(messageId)
        navigateToChat(contact.id)
      }
    }
  }

  const handleMessageAction = (messageId: string, action: string) => {
    console.log('处理消息操作:', messageId, action)

    if (action === 'view') {
      // 查看消息，跳转到对话页
      const message = state.messages.find(m => m.id === messageId)
      if (message) {
        const contact = mockContacts.find(c => c.name === message.from)
        if (contact) {
          navigateToChat(contact.id)
        }
      }
    } else if (action === 'later') {
      // 稍后处理，移到其他动态
      const message = state.messages.find(m => m.id === messageId)
      if (message) {
        setState(prev => ({
          ...prev,
          messages: prev.messages.filter(m => m.id !== messageId),
          otherUpdates: [...prev.otherUpdates, message]
        }))
      }
    }
    // 其他操作...
  }

  const removeMessage = (messageId: string) => {
    setState(prev => ({
      ...prev,
      messages: prev.messages.filter(m => m.id !== messageId),
      otherUpdates: prev.otherUpdates.filter(m => m.id !== messageId)
    }))
  }

  const contextValue: AppContextType = {
    state,
    actions: {
      navigateToChat,
      navigateToHome,
      sendMessage,
      getChatMessages,
      addChatMessage,
      handleMessageAction,
      handleSmartButtonAction,
      removeMessage
    }
  }

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  )
}

// 自定义Hook，方便使用Context
export const useApp = () => {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
