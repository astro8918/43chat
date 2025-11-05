import React, { useState, useEffect, useRef } from 'react'
import { detectIntent, hasAtSymbol, extractSearchQuery, filterContacts } from '../utils/aiDetection'
import type { Contact, AIIntent } from '../types'

interface InputBoxProps {
  placeholder: string
  defaultTarget?: string
  onSend: (message: { target: string; content: string; isAICommand: boolean }) => void
  onAICommand?: (command: string) => void
}

const InputBox: React.FC<InputBoxProps> = ({ placeholder, defaultTarget, onSend, onAICommand }) => {
  const [inputValue, setInputValue] = useState('')
  const [showContactList, setShowContactList] = useState(false)
  const [selectedTarget, setSelectedTarget] = useState<string | undefined>(defaultTarget)
  const [aiDetectedIntent, setAIDetectedIntent] = useState<AIIntent | null>(null)
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  // 监听输入变化
  useEffect(() => {
    // 检测 @ 符号
    if (hasAtSymbol(inputValue) && !selectedTarget) {
      const query = extractSearchQuery(inputValue)
      const contacts = filterContacts(query)
      setFilteredContacts(contacts)
      setShowContactList(true)
    } else {
      setShowContactList(false)
    }

    // AI 智能识别（仅当没有选择目标时）
    if (!selectedTarget && !hasAtSymbol(inputValue)) {
      const intent = detectIntent(inputValue)
      setAIDetectedIntent(intent)
    } else {
      setAIDetectedIntent(null)
    }
  }, [inputValue, selectedTarget])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleContactSelect = (contact: Contact) => {
    const targetName = contact.type === 'ai' ? '@AI' : `@${contact.name}`
    setSelectedTarget(targetName)
    setShowContactList(false)

    // 清除输入框中的 @ 及后面的内容
    const atIndex = inputValue.lastIndexOf('@')
    if (atIndex !== -1) {
      setInputValue(inputValue.slice(0, atIndex))
    }

    // 聚焦输入框
    inputRef.current?.focus()
  }

  const clearTarget = () => {
    setSelectedTarget(undefined)
  }

  const acceptSuggestion = () => {
    if (aiDetectedIntent) {
      setSelectedTarget(aiDetectedIntent.suggestion)
      setAIDetectedIntent(null)
    }
  }

  const dismissSuggestion = () => {
    setAIDetectedIntent(null)
  }

  const handleSend = () => {
    if (!inputValue.trim()) {
      return
    }

    const target = selectedTarget || defaultTarget
    if (!target) {
      alert('请选择发送对象')
      return
    }

    const isAICommand = target === '@AI'

    if (isAICommand && onAICommand) {
      // 触发AI确认弹窗
      onAICommand(inputValue)
    } else {
      // 直接发送
      onSend({
        target,
        content: inputValue,
        isAICommand: false
      })

      // 清空输入
      setInputValue('')
      if (!defaultTarget) {
        setSelectedTarget(undefined)
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* 目标对象显示 */}
        {selectedTarget && !defaultTarget && (
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-600">
            <span>→ {selectedTarget}</span>
            <button
              onClick={clearTarget}
              className="text-gray-400 hover:text-gray-600 font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* AI识别提示 */}
        {aiDetectedIntent && (
          <div className="mb-2 p-3 bg-blue-50 rounded-lg flex items-center justify-between">
            <span className="text-sm text-blue-700">
              💡 {aiDetectedIntent.message}
            </span>
            <div className="flex gap-2">
              <button
                onClick={acceptSuggestion}
                className="w-8 h-8 flex items-center justify-center bg-blue-500 text-white rounded-full hover:bg-blue-600"
              >
                ✓
              </button>
              <button
                onClick={dismissSuggestion}
                className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-600 rounded-full hover:bg-gray-300"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* 输入框 */}
        <div className="flex gap-2 items-center">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="p-3 hover:bg-gray-100 rounded-lg transition-colors">
            🎤
          </button>
          <button className="p-3 hover:bg-gray-100 rounded-lg transition-colors">
            📷
          </button>
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            发送
          </button>
        </div>

        {/* 联系人列表浮层 */}
        {showContactList && (
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border rounded-lg shadow-xl max-h-80 overflow-y-auto">
            <div className="p-2">
              {/* 最近联系人 */}
              <div className="mb-2">
                <div className="px-3 py-2 text-xs text-gray-500 font-medium">最近</div>
                {filteredContacts.filter(c => c.type !== 'ai').slice(0, 4).map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => handleContactSelect(contact)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <span className="text-2xl">{contact.avatar}</span>
                    <div className="flex-1 text-left">
                      <div className="font-medium">{contact.name}</div>
                      <div className="text-xs text-gray-500">
                        {contact.type === 'group' ? '群聊' : '私聊'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* AI助手 */}
              {filteredContacts.some(c => c.type === 'ai') && (
                <div className="border-t pt-2">
                  <div className="px-3 py-2 text-xs text-gray-500 font-medium">AI助手</div>
                  {filteredContacts.filter(c => c.type === 'ai').map(contact => (
                    <button
                      key={contact.id}
                      onClick={() => handleContactSelect(contact)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <span className="text-2xl">{contact.avatar}</span>
                      <div className="flex-1 text-left">
                        <div className="font-medium text-blue-600">{contact.name}</div>
                        <div className="text-xs text-blue-500">智能助手</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* 搜索更多 */}
              {filteredContacts.length === 0 && (
                <div className="px-3 py-4 text-center text-gray-500 text-sm">
                  没有找到匹配的联系人
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default InputBox
