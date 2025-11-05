import React from 'react'
import type { AIPlan } from '../types'

interface AIConfirmationModalProps {
  command: string
  plan: AIPlan
  onConfirm: () => void
  onCancel: () => void
}

const AIConfirmationModal: React.FC<AIConfirmationModalProps> = ({
  command,
  plan,
  onConfirm,
  onCancel
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
        {/* 标题 */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">🤖</span>
          <h3 className="text-xl font-bold text-gray-900">AI将执行</h3>
        </div>

        {/* 指令显示 */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2 font-medium">指令：</p>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="font-medium text-gray-900">{command}</p>
          </div>
        </div>

        {/* 执行计划 */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-2 font-medium">执行计划：</p>
          <ul className="space-y-2">
            {plan.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                <span className="text-sm text-gray-700 pt-0.5">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 目标对象 */}
        {plan.targets.length > 0 && (
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2 font-medium">涉及对象：</p>
            <div className="flex flex-wrap gap-2">
              {plan.targets.map((target, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm font-medium"
                >
                  {target}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 按钮组 */}
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            确认执行
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
        </div>
      </div>

      {/* 简单的动画 */}
      <style>{`
        @keyframes scale-in {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  )
}

export default AIConfirmationModal
