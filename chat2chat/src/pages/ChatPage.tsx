import React, { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'
import InputBox from '../components/InputBox'
import AIConfirmationModal from '../components/AIConfirmationModal'
import { parseAICommandAdvanced, generateAIPlan, generateAIMessage, generateTargetReply, type AICommand } from '../utils/aiDetection'
import type { ChatMessage } from '../types'

const ChatPage: React.FC = () => {
  const { state, actions } = useApp()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [showAIModal, setShowAIModal] = useState(false)
  const [parsedCommand, setParsedCommand] = useState<AICommand | null>(null)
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
      // AI 代为回复 - 解析指令
      const cmd = parseAICommandAdvanced(
        message.content,
        state.currentChat,
        messages
      )
      setParsedCommand(cmd)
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
    if (!state.currentChat || !parsedCommand) return

    // 1. 显示"AI正在代为回复"的提示
    const aiThinkingMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'ai',
      content: `🤖 AI正在代你处理："${parsedCommand.intent}"`,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isAISuggestion: true
    }
    actions.addChatMessage(state.currentChat.id, aiThinkingMessage)

    setShowAIModal(false)

    // 2. 模拟 AI 思考和生成回复的过程（2秒后）
    setTimeout(() => {
      // AI 生成的回复内容（传入上下文）
      const aiGeneratedReply = generateAIMessage(parsedCommand, messages)

      const aiGeneratedMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'me',
        content: aiGeneratedReply,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      actions.addChatMessage(state.currentChat!.id, aiGeneratedMessage)

      // 3. 显示 AI 代为发送的标识（1秒后）
      setTimeout(() => {
        const aiSentIndicator: ChatMessage = {
          id: (Date.now() + 2).toString(),
          sender: 'ai',
          content: `✓ AI已代你发送给 ${state.currentChat!.name}`,
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          isAISuggestion: true
        }
        actions.addChatMessage(state.currentChat!.id, aiSentIndicator)

        // 4. 模拟对方回复（2秒后）
        setTimeout(() => {
          const targetReply = generateTargetReply(aiGeneratedReply, state.currentChat!)
          const otherReply: ChatMessage = {
            id: (Date.now() + 3).toString(),
            sender: 'other',
            content: targetReply,
            timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
          }
          actions.addChatMessage(state.currentChat!.id, otherReply)
        }, 2000)
      }, 1000)
    }, 2000)

    setParsedCommand(null)
  }

  const handleAIReplyCancel = () => {
    setShowAIModal(false)
    setParsedCommand(null)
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
          // 通过 handleSendMessage 处理，它会解析命令
          handleSendMessage({
            target: '@AI',
            content: command,
            isAICommand: true
          })
        }}
      />

      {/* AI 代为回复确认弹窗 */}
      {showAIModal && parsedCommand && (
        <AIConfirmationModal
          command={parsedCommand.content}
          plan={generateAIPlan(parsedCommand)}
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
  const isOther = message.sender === 'other'
  const isAI = message.sender === 'ai'

  if (isAI) {
    return null // AI消息在 AISuggestionCard 中显示
  }

  // 用户发送的消息（可能是AI代发或AI指令）
  if (isMe) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%]">
          {/* AI指令消息 - 显示为普通用户消息但带有特殊标识 */}
          {message.isCommand ? (
            <div className="px-4 py-3 rounded-2xl bg-gray-100 text-gray-700 rounded-br-sm border border-gray-300">
              <p className="text-sm leading-relaxed">{message.content}</p>
              <p className="text-xs mt-1 text-gray-500">{message.timestamp}</p>
            </div>
          ) : (
            <div className="px-4 py-3 rounded-2xl bg-blue-500 text-white rounded-br-sm">
              <p className="text-sm leading-relaxed">{message.content}</p>
              <div className="flex items-center justify-between gap-2 mt-1">
                <p className="text-xs text-blue-100">{message.timestamp}</p>
                {/* AI代发标识 */}
                {message.sentByAI && (
                  <span className="text-xs text-blue-100 bg-blue-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                    🤖 由AI代发
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // 对方发送的消息（群聊需要显示头像和名字）
  if (isOther) {
    return (
      <div className="flex justify-start">
        <div className="flex items-start gap-2 max-w-[70%]">
          {/* 群聊中显示头像 */}
          {message.senderName && message.avatar && (
            <div className="w-8 h-8 flex-shrink-0 bg-gray-200 rounded-full flex items-center justify-center text-lg">
              {message.avatar}
            </div>
          )}
          <div className="flex-1">
            {/* 群聊中显示发送者名字 */}
            {message.senderName && (
              <p className="text-xs text-gray-500 mb-1 ml-1">{message.senderName}</p>
            )}
            <div className="px-4 py-3 rounded-2xl bg-white text-gray-900 rounded-bl-sm border border-gray-200">
              <p className="text-sm leading-relaxed">{message.content}</p>
              <p className="text-xs mt-1 text-gray-500">{message.timestamp}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

// AI建议卡片组件
const AISuggestionCard: React.FC<{
  message: ChatMessage
  onSend: (reply: string) => void
}> = ({ message, onSend }) => {
  return (
    <div className="flex justify-center px-4">
      <div className="max-w-md w-full bg-blue-50 border-l-4 border-blue-400 rounded-lg p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">💡</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-blue-900 leading-relaxed">{message.content}</p>

            {message.suggestedReply && (
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs text-blue-700 font-medium mb-2">建议回复：</p>
                <div className="flex items-start gap-2">
                  <div className="flex-1 bg-white border border-blue-200 rounded-lg p-3 text-sm text-gray-800">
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

            <p className="text-xs text-blue-600 mt-2 opacity-70">{message.timestamp}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatPage
