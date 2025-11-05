import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import MessageCard from '../components/MessageCard'
import InputBox from '../components/InputBox'
import AIConfirmationModal from '../components/AIConfirmationModal'
import { parseAICommandAdvanced, generateAIPlan, generateAIMessage, generateTargetReply, type AICommand } from '../utils/aiDetection'
import { mockContacts } from '../data/mockData'
import type { Schedule, Task, ChatMessage } from '../types'

const HomePage: React.FC = () => {
  const { state, actions } = useApp()
  const [showOtherUpdates, setShowOtherUpdates] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)
  const [parsedCommand, setParsedCommand] = useState<AICommand | null>(null)

  const handleMessageAction = (messageId: string, action: string) => {
    actions.handleMessageAction(messageId, action)
  }

  const handleSmartButtonAction = (messageId: string, action: string) => {
    // 查找消息对应的联系人ID
    const message = state.messages.find(m => m.id === messageId) || state.otherUpdates.find(m => m.id === messageId)
    if (message) {
      const contact = mockContacts.find(c => c.name === message.from)
      if (contact) {
        actions.handleSmartButtonAction(messageId, action, contact.id)
      }
    }
  }

  const handleScheduleAction = (scheduleId: string, action: string) => {
    console.log('日程操作:', scheduleId, action)
    // 这里可以处理日程相关的操作
  }

  const handleAICommand = (command: string) => {
    // 解析 AI 指令（首页没有当前对话上下文）
    const cmd = parseAICommandAdvanced(command)
    setParsedCommand(cmd)
    setShowAIModal(true)
  }

  const handleAIConfirm = () => {
    if (!parsedCommand || parsedCommand.targets.length === 0) {
      alert('无法识别目标联系人，请在指令中明确提到对方名字')
      setShowAIModal(false)
      setParsedCommand(null)
      return
    }

    setShowAIModal(false)

    // 对每个目标执行 AI 操作
    parsedCommand.targets.forEach((target, index) => {
      setTimeout(() => {
        executeAICrossChat(target, parsedCommand)
      }, index * 500) // 每个目标延迟500ms，模拟依次处理
    })

    setParsedCommand(null)
  }

  // 执行跨对话的 AI 操作
  const executeAICrossChat = (target: AICommand['targets'][0], command: AICommand) => {
    // 1. 在目标对话中显示 AI 正在处理
    const aiThinkingMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'ai',
      content: `🤖 AI正在代你处理："${command.intent}"`,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isAISuggestion: true
    }
    actions.addChatMessage(target.id, aiThinkingMessage)

    // 2. 2秒后，AI 生成并发送消息
    setTimeout(() => {
      const aiMessage = generateAIMessage(command)
      const aiGeneratedMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'me',
        content: aiMessage,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      actions.addChatMessage(target.id, aiGeneratedMessage)

      // 3. 1秒后显示 AI 已发送标识
      setTimeout(() => {
        const aiSentIndicator: ChatMessage = {
          id: (Date.now() + 2).toString(),
          sender: 'ai',
          content: `✓ AI已代你发送给 ${target.name}`,
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          isAISuggestion: true
        }
        actions.addChatMessage(target.id, aiSentIndicator)

        // 4. 2秒后模拟对方回复
        setTimeout(() => {
          const targetReply = generateTargetReply(aiMessage, target)
          const otherReply: ChatMessage = {
            id: (Date.now() + 3).toString(),
            sender: 'other',
            content: targetReply,
            timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
          }
          actions.addChatMessage(target.id, otherReply)
        }, 2000)
      }, 1000)
    }, 2000)
  }

  const handleAICancel = () => {
    setShowAIModal(false)
    setParsedCommand(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* 头部 */}
      <div className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">AI+IM</h1>
          <p className="text-sm text-gray-500 mt-1">你的智能助手</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* 今日日程 */}
        {state.schedules.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              📅 今日日程
            </h2>
            <div className="space-y-3">
              {state.schedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  onAction={(action) => handleScheduleAction(schedule.id, action)}
                />
              ))}
            </div>
          </section>
        )}

        {/* 需要你 */}
        {state.messages.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              🔴 需要你
            </h2>
            <div className="space-y-3">
              {state.messages.map((message) => (
                <MessageCard
                  key={message.id}
                  message={message}
                  onAction={(action) => handleMessageAction(message.id, action)}
                  onSmartAction={(action) => handleSmartButtonAction(message.id, action)}
                />
              ))}
            </div>
          </section>
        )}

        {/* AI正在处理 */}
        {state.tasks.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              🔄 AI正在处理
            </h2>
            <div className="space-y-3">
              {state.tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}

        {/* 其他动态 */}
        {state.otherUpdates.length > 0 && (
          <section>
            <button
              onClick={() => setShowOtherUpdates(!showOtherUpdates)}
              className="w-full text-left mb-3"
            >
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                ℹ️ 其他动态
                <span className="text-sm font-normal text-gray-500">
                  ({state.otherUpdates.length})
                </span>
                <span
                  className={`ml-auto transform transition-transform ${
                    showOtherUpdates ? 'rotate-180' : ''
                  }`}
                >
                  ▼
                </span>
              </h2>
            </button>
            {showOtherUpdates && (
              <div className="space-y-3">
                {state.otherUpdates.map((message) => (
                  <MessageCard
                    key={message.id}
                    message={message}
                    onAction={(action) => handleMessageAction(message.id, action)}
                    onSmartAction={(action) => handleSmartButtonAction(message.id, action)}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* 输入框 */}
      <InputBox
        placeholder="@谁？或 @AI"
        onSend={actions.sendMessage}
        onAICommand={handleAICommand}
      />

      {/* AI确认弹窗 */}
      {showAIModal && parsedCommand && (
        <AIConfirmationModal
          command={parsedCommand.content}
          plan={generateAIPlan(parsedCommand)}
          onConfirm={handleAIConfirm}
          onCancel={handleAICancel}
        />
      )}
    </div>
  )
}

// 日程卡片组件
const ScheduleCard: React.FC<{ schedule: Schedule; onAction: (action: string) => void }> = ({
  schedule,
  onAction
}) => {
  const priorityColors = {
    urgent: 'border-l-red-500 bg-red-50',
    today: 'border-l-blue-500 bg-blue-50',
    future: 'border-l-gray-500 bg-gray-50'
  }

  return (
    <div
      className={`bg-white p-4 rounded-lg border-l-4 ${priorityColors[schedule.priority]} shadow-sm`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-lg text-gray-900">{schedule.time}</span>
            <span className="text-sm text-gray-500">· {schedule.source}</span>
          </div>
          <h3 className="font-medium text-gray-900 mb-1">{schedule.title}</h3>
          {schedule.location && (
            <p className="text-sm text-gray-600 flex items-center gap-1">
              📍 {schedule.location}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mt-3">
        {schedule.actions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => onAction(action.action || action.label)}
            className={`
              px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${
                action.type === 'primary'
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : action.type === 'secondary'
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }
            `}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// 任务卡片组件
const TaskCard: React.FC<{ task: Task }> = ({ task }) => {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 mb-1">{task.title}</h3>
          <p className="text-sm text-gray-600">{task.status}</p>
        </div>
        <span className="text-2xl">⏳</span>
      </div>

      {/* 进度条 */}
      <div className="relative">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${task.progress}%` }}
          />
        </div>
        <span className="text-xs text-gray-600 mt-1 block text-right">{task.progress}%</span>
      </div>
    </div>
  )
}

export default HomePage
