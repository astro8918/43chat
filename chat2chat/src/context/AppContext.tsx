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
}

// 上下文类型
interface AppContextType {
  state: AppState
  actions: {
    navigateToChat: (contactId: string) => void
    navigateToHome: () => void
    sendMessage: (message: { target: string; content: string; isAICommand: boolean }) => void
    getChatMessages: (contactId: string) => ChatMessage[]
    handleMessageAction: (messageId: string, action: string) => void
    removeMessage: (messageId: string) => void
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    currentPage: 'home',
    currentChat: null,
    schedules: mockSchedules,
    messages: mockMessages.slice(0, 2), // 前2条作为需要处理的消息
    tasks: mockTasks,
    otherUpdates: mockMessages.slice(2) // 其他消息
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
    return getChatHistory(contactId)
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
      handleMessageAction,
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
