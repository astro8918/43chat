import { AppProvider, useApp } from './context/AppContext'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'

function AppContent() {
  const { state } = useApp()

  return (
    <div className="app">
      {state.currentPage === 'home' ? <HomePage /> : <ChatPage />}
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}

export default App
