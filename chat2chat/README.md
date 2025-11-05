# AI+IM 前端原型

一个革命性的AI驱动即时通讯应用的前端原型。这是一个AI+IM（而非传统的IM+AI）产品，核心理念是通过 `@` 统一所有交互：`@人/@群` 直接对话，`@AI` 执行指令。

## 功能特性

- ✨ **统一的 @ 交互**：通过 `@` 符号统一所有交互方式
- 🤖 **AI智能识别**：自动检测用户意图，智能推荐操作
- 📅 **智能日程管理**：AI辅助的日程安排和提醒
- 💬 **智能消息处理**：AI分析消息优先级，提供快捷回复建议
- 🎯 **AI任务执行**：通过自然语言指令让AI帮你完成复杂任务
- 📱 **响应式设计**：移动端优先，完美适配各种屏幕尺寸

## 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS 3
- **状态管理**: React Context + Hooks
- **数据**: Mock数据模拟

## 项目结构

```
chat2chat/
├── src/
│   ├── components/          # 可复用组件
│   │   ├── InputBox.tsx           # 核心输入框组件
│   │   ├── MessageCard.tsx        # 消息卡片组件
│   │   └── AIConfirmationModal.tsx # AI确认弹窗
│   ├── pages/              # 页面组件
│   │   ├── HomePage.tsx           # 首页
│   │   └── ChatPage.tsx           # 对话页
│   ├── context/            # 状态管理
│   │   └── AppContext.tsx         # 应用全局状态
│   ├── data/               # Mock数据
│   │   └── mockData.ts            # 模拟数据
│   ├── types/              # TypeScript类型定义
│   │   └── index.ts
│   ├── utils/              # 工具函数
│   │   └── aiDetection.ts         # AI智能识别逻辑
│   ├── App.tsx             # 应用入口
│   ├── main.tsx            # React入口
│   └── index.css           # 全局样式
├── public/                 # 静态资源
├── tailwind.config.js      # Tailwind配置
├── postcss.config.js       # PostCSS配置
├── tsconfig.json           # TypeScript配置
├── vite.config.ts          # Vite配置
└── package.json
```

## 快速开始

### 安装依赖

```bash
cd chat2chat
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 http://localhost:5173 启动

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录

### 预览生产构建

```bash
npm run preview
```

## 核心功能说明

### 1. 首页（HomePage）

首页展示了四个主要区域：

- **📅 今日日程**：显示用户的日程安排，按优先级排序
- **🔴 需要你**：需要用户立即处理的重要消息
- **🔄 AI正在处理**：AI正在执行的任务进度
- **ℹ️ 其他动态**：一般优先级的消息（可折叠）

### 2. 对话页（ChatPage）

对话页面提供完整的聊天体验：

- 消息气泡展示
- AI建议卡片（仅自己可见）
- 一键发送AI建议的回复
- 实时滚动到最新消息

### 3. InputBox（核心组件）

这是整个应用最核心的组件，实现了：

- **@ 触发联系人列表**：输入 `@` 自动显示联系人选择器
- **AI智能识别**：
  - 检测指令关键词（如"帮我"、"问问"）→ 建议使用 `@AI`
  - 检测人名 → 建议 `@某人`
- **联系人搜索**：支持实时过滤联系人
- **统一交互体验**：首页和对话页使用同一个组件

### 4. AI功能

#### AI智能识别

系统会自动分析用户输入，识别意图：

```typescript
// 指令关键词
"帮我问问李明明天有空吗" → 建议 @AI

// 提到联系人
"李明，明天..." → 建议 @李明
```

#### AI执行确认

当用户 `@AI` 发送指令后，会显示执行计划确认弹窗：

- 显示解析后的指令
- 展示执行步骤
- 列出涉及的联系人
- 用户确认后执行

#### 支持的AI指令类型

- **询问类**："问问xxx"
- **通知类**："告诉xxx"
- **协调类**："协调/安排xxx"
- **统计类**："统计/收集xxx"
- **提醒类**："提醒xxx"
- **查询类**："查查/搜索xxx"

## 使用示例

### 示例1：使用AI询问朋友

1. 在首页输入框输入：`@AI 问问李明明天有空吗`
2. 系统弹出AI执行计划确认
3. 确认后AI自动：
   - 向李明发送询问
   - 查看你的日程
   - 推荐合适时间

### 示例2：快速回复消息

1. 在"需要你"区域看到李明的消息
2. AI已分析你的日程，显示建议："你明天下午有空"
3. 点击"同意"按钮快速回复
4. 或点击"查看"进入详细对话

### 示例3：使用@发送消息

1. 在输入框输入 `@`
2. 选择联系人（如"李明"）
3. 输入消息内容
4. 点击发送

## 自定义开发

### 添加新的Mock数据

编辑 `src/data/mockData.ts`：

```typescript
export const mockContacts: Contact[] = [
  { id: '7', name: '新朋友', type: 'private', avatar: '👤' }
]
```

### 扩展AI识别逻辑

编辑 `src/utils/aiDetection.ts`：

```typescript
export const detectIntent = (input: string): AIIntent | null => {
  // 添加新的关键词识别
  if (input.includes('你的关键词')) {
    return {
      type: 'command',
      message: '自定义提示',
      suggestion: '@AI'
    }
  }
}
```

### 自定义主题颜色

编辑 `tailwind.config.js`：

```javascript
export default {
  theme: {
    extend: {
      colors: {
        primary: '#your-color'
      }
    }
  }
}
```

## 移动端适配

应用采用移动端优先设计：

- 响应式布局，自动适配屏幕尺寸
- 触摸友好的按钮尺寸
- 优化的滚动体验
- 固定底部输入框，避免键盘遮挡

建议在以下环境测试：

- Chrome DevTools 移动设备模拟器
- 实际移动设备浏览器

## 注意事项

1. **纯前端应用**：所有数据都是Mock的，不会真实发送消息
2. **无后端依赖**：可以直接在浏览器中运行
3. **状态不持久化**：刷新页面会重置所有状态
4. **模拟AI响应**：AI的回复和执行都是预设的模拟数据

## 浏览器兼容性

- Chrome (推荐)
- Firefox
- Safari
- Edge

建议使用最新版本的现代浏览器。

## 开发计划

- [ ] 添加更多AI指令类型
- [ ] 优化动画效果
- [ ] 添加夜间模式
- [ ] 支持语音输入
- [ ] 添加更多交互反馈
- [ ] 完善错误处理

## License

MIT

## 联系方式

如有问题或建议，欢迎提Issue。
