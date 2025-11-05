import React from 'react'
import type { Message } from '../types'

interface MessageCardProps {
  message: Message
  onAction: (action: string) => void
  onSmartAction?: (action: string) => void
}

const MessageCard: React.FC<MessageCardProps> = ({ message, onAction, onSmartAction }) => {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 mb-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        {/* 头像 */}
        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-2xl flex-shrink-0">
          {message.avatar}
        </div>

        {/* 内容区域 */}
        <div className="flex-1 min-w-0">
          {/* 发送者名称和时间 */}
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-gray-900">{message.from}</span>
            {message.type === 'group' && (
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">群聊</span>
            )}
            <span className="text-xs text-gray-400">{message.timestamp}</span>
          </div>

          {/* 消息摘要 */}
          <p className="text-gray-700 mb-3 leading-relaxed">{message.summary}</p>

          {/* AI建议 */}
          {message.aiSuggestion && (
            <div className="text-sm text-blue-600 mb-3 p-2 bg-blue-50 rounded-md">
              💡 {message.aiSuggestion}
            </div>
          )}

          {/* 按钮组 */}
          <div className="flex gap-2 flex-wrap items-center">
            {/* 智能按钮 */}
            {message.smartButtons.map((btn) => (
              <button
                key={btn.action}
                onClick={() => onSmartAction ? onSmartAction(btn.action) : onAction(btn.action)}
                className={`
                  px-4 py-2 rounded-lg font-medium transition-colors text-sm
                  ${
                    btn.type === 'primary'
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : btn.type === 'secondary'
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                {btn.label}
              </button>
            ))}

            {/* 分隔线 */}
            {message.smartButtons.length > 0 && message.fixedButtons.length > 0 && (
              <div className="w-px h-6 bg-gray-300 mx-1" />
            )}

            {/* 固定按钮 */}
            {message.fixedButtons.map((btn) => (
              <button
                key={btn.action}
                onClick={() => onAction(btn.action)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageCard
