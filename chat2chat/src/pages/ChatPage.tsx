import React, { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'
import InputBox from '../components/InputBox'
import AIConfirmationModal from '../components/AIConfirmationModal'
import type { ChatMessage } from '../types'

const ChatPage: React.FC = () => {
  const { state, actions } = useApp()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [showAIModal, setShowAIModal] = useState(false)
  const [aiReplyContent, setAIReplyContent] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 从 AppContext 获取并同步聊天记录
  useEffect(() => {
    if (state.currentChat) {
      const history = actions.getChatMessages(state.currentChat.id)
      setMessages(history)
    }
  }, [state.currentChat, state.chatHistories, actions])

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = (message: { target: string; content: string; isAICommand: boolean }) => {
    if (!state.currentChat) return

    if (message.isAICommand) {
      // AI 代为回复
      setAIReplyContent(message.content)
      setShowAIModal(true)
    } else {
      // 直接发送消息
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'me',
        content: message.content,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }

      // 添加到 AppContext
      actions.addChatMessage(state.currentChat.id, newMessage)

      // 模拟对方回复
      setTimeout(() => {
        const replyMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'other',
          content: '好的，收到了！',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
        actions.addChatMessage(state.currentChat!.id, replyMessage)
      }, 1000)
    }

    actions.sendMessage(message)
  }

  const handleAIReplyConfirm = () => {
    if (!state.currentChat) return

    // 1. 显示"AI正在代为回复"的提示
    const aiThinkingMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'ai',
      content: `🤖 AI正在代为回复："${aiReplyContent}"`,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isAISuggestion: true
    }
    actions.addChatMessage(state.currentChat.id, aiThinkingMessage)

    setShowAIModal(false)

    // 2. 模拟 AI 思考和生成回复的过程（2秒后）
    setTimeout(() => {
      // AI 生成的回复内容
      const aiGeneratedReply = generateAIReply(aiReplyContent)

      const aiGeneratedMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'me',
        content: aiGeneratedReply,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      actions.addChatMessage(state.currentChat!.id, aiGeneratedMessage)

      // 3. 显示 AI 代为发送的标识（3秒后）
      setTimeout(() => {
        const aiSentIndicator: ChatMessage = {
          id: (Date.now() + 2).toString(),
          sender: 'ai',
          content: '✓ AI已代为发送上述消息',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          isAISuggestion: true
        }
        actions.addChatMessage(state.currentChat!.id, aiSentIndicator)

        // 4. 模拟对方回复（4秒后）
        setTimeout(() => {
          const otherReply: ChatMessage = {
            id: (Date.now() + 3).toString(),
            sender: 'other',
            content: generateOtherReply(aiGeneratedReply),
            timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
          }
          actions.addChatMessage(state.currentChat!.id, otherReply)
        }, 1000)
      }, 1000)
    }, 2000)

    setAIReplyContent('')
  }

  const handleAIReplyCancel = () => {
    setShowAIModal(false)
    setAIReplyContent('')
  }

  const handleSendSuggestedReply = (reply: string) => {
    handleSendMessage({
      target: state.currentChat?.name || '',
      content: reply,
      isAICommand: false
    })
  }

  if (!state.currentChat) {
    return null
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部导航 */}
      <div className="bg-white border-b shadow-sm flex-shrink-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={actions.navigateToHome}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← 返回
          </button>
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-xl">
              {state.currentChat.avatar}
            </div>
            <div>
              <h1 className="font-bold text-gray-900">{state.currentChat.name}</h1>
              <p className="text-xs text-gray-500">
                {state.currentChat.type === 'group' ? '群聊' : '私聊'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 聊天记录区域 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {messages.map((message) => (
            <div key={message.id}>
              {message.isAISuggestion ? (
                <AISuggestionCard
                  message={message}
                  onSend={handleSendSuggestedReply}
                />
              ) : (
                <MessageBubble message={message} />
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入框 */}
      <InputBox
        placeholder="说点什么..."
        defaultTarget={`@${state.currentChat.name}`}
        onSend={handleSendMessage}
        onAICommand={(command) => {
          setAIReplyContent(command)
          setShowAIModal(true)
        }}
      />

      {/* AI 代为回复确认弹窗 */}
      {showAIModal && (
        <AIConfirmationModal
          command={`让AI代为回复：${aiReplyContent}`}
          plan={{
            steps: [
              'AI 分析对话内容和上下文',
              `根据你的意图生成合适的回复`,
              `代你发送给 ${state.currentChat.name}`,
              '等待对方回复并通知你'
            ],
            targets: [`@${state.currentChat.name}`]
          }}
          onConfirm={handleAIReplyConfirm}
          onCancel={handleAIReplyCancel}
        />
      )}
    </div>
  )
}

// 消息气泡组件
const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isMe = message.sender === 'me'
  const isAI = message.sender === 'ai'

  if (isAI) {
    return null // AI消息在 AISuggestionCard 中显示
  }

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`
          max-w-[70%] px-4 py-3 rounded-2xl
          ${
            isMe
              ? 'bg-blue-500 text-white rounded-br-sm'
              : 'bg-white text-gray-900 rounded-bl-sm border border-gray-200'
          }
        `}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
        <p
          className={`text-xs mt-1 ${
            isMe ? 'text-blue-100' : 'text-gray-500'
          }`}
        >
          {message.timestamp}
        </p>
      </div>
    </div>
  )
}

// AI建议卡片组件
const AISuggestionCard: React.FC<{
  message: ChatMessage
  onSend: (reply: string) => void
}> = ({ message, onSend }) => {
  return (
    <div className="flex justify-center">
      <div className="max-w-md w-full bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-start gap-2 mb-2">
          <span className="text-xl">💡</span>
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-900 mb-1">AI 提示</p>
            <p className="text-sm text-gray-700">{message.content}</p>
          </div>
        </div>

        {message.suggestedReply && (
          <div className="mt-3 pt-3 border-t border-blue-200">
            <p className="text-xs text-gray-600 mb-2">建议回复：</p>
            <div className="flex items-start gap-2">
              <div className="flex-1 bg-white rounded-lg p-3 text-sm text-gray-800">
                {message.suggestedReply}
              </div>
              <button
                onClick={() => onSend(message.suggestedReply!)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors flex-shrink-0"
              >
                发送
              </button>
            </div>
          </div>
        )}

        <p className="text-xs text-gray-500 mt-2">{message.timestamp}</p>
      </div>
    </div>
  )
}

// 生成 AI 回复内容
const generateAIReply = (userIntent: string): string => {
  // 简单的关键词匹配生成回复
  if (userIntent.includes('同意') || userIntent.includes('好') || userIntent.includes('可以')) {
    return '好的，没问题！我很乐意帮忙。'
  } else if (userIntent.includes('拒绝') || userIntent.includes('不行') || userIntent.includes('没空')) {
    return '不好意思，那天可能没空，下次吧。'
  } else if (userIntent.includes('时间') || userIntent.includes('什么时候')) {
    return '我看看日程，明天下午3点之后都可以，你那边呢？'
  } else if (userIntent.includes('在哪') || userIntent.includes('地点')) {
    return '在原来那个地方见面怎么样？'
  } else if (userIntent.includes('谢谢') || userIntent.includes('感谢')) {
    return '不客气，应该的！'
  } else {
    return `好的，关于"${userIntent}"，我觉得可以这样安排。`
  }
}

// 生成对方的回复
const generateOtherReply = (myMessage: string): string => {
  if (myMessage.includes('好的') || myMessage.includes('没问题')) {
    return '太好了！那就这么说定了👍'
  } else if (myMessage.includes('不好意思') || myMessage.includes('没空')) {
    return '没关系，那就改天吧'
  } else if (myMessage.includes('明天下午3点')) {
    return '可以啊，那我们3点见！'
  } else if (myMessage.includes('原来那个地方')) {
    return '好的，老地方见！'
  } else {
    return '收到，谢谢！'
  }
}

export default ChatPage
