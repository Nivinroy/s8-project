import * as React from 'react';
import { ChatInterface } from './components/ChatInterface';
import { Sidebar } from './components/Sidebar';
import { Message, ChatHistoryItem } from './types/chat';
import { Menu } from 'lucide-react';

function App() {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [history, setHistory] = React.useState<ChatHistoryItem[]>([]);
  const [activeChatId, setActiveChatId] = React.useState<string | null>(null);

  // Load history from localStorage on mount
  React.useEffect(() => {
    const savedHistory = localStorage.getItem('chat_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        // Convert string timestamps back to Date objects
        const formatted = parsed.map((item: ChatHistoryItem) => ({
          ...item,
          timestamp: new Date(item.timestamp),
          messages: item.messages.map((m: Message) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        }));
        setHistory(formatted);
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage
  React.useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(history));
  }, [history]);

  // Save current chat to history automatically
  React.useEffect(() => {
    if (messages.length > 0) {
      const chatId = activeChatId || Date.now().toString();
      if (!activeChatId) setActiveChatId(chatId);

      const title = messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? '...' : '');

      setHistory((prev: ChatHistoryItem[]) => {
        const itemIndex = prev.findIndex((item: ChatHistoryItem) => item.id === chatId);
        const newItem: ChatHistoryItem = {
          id: chatId,
          title: itemIndex >= 0 ? prev[itemIndex].title : title,
          messages: [...messages],
          timestamp: new Date(),
        };

        if (itemIndex >= 0) {
          const newHistory = [...prev];
          newHistory[itemIndex] = newItem;
          // Move to top
          const item = newHistory.splice(itemIndex, 1)[0];
          return [item, ...newHistory];
        } else {
          return [newItem, ...prev];
        }
      });
    }
  }, [messages, activeChatId]);

  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
  };

  const handleLoadHistory = (item: ChatHistoryItem) => {
    setMessages(item.messages);
    setActiveChatId(item.id);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('chat_history');
  };

  return (
    <div className="flex h-screen bg-[#212121] overflow-hidden text-[#ececec]">
      <Sidebar
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        history={history}
        onLoadHistory={handleLoadHistory}
        onClearHistory={clearHistory}
        activeChatId={activeChatId}
      />
      <main className="flex-1 relative flex flex-col min-w-0 bg-[#212121]">
        {/* Navigation Toggle Button (Visible when sidebar is closed) */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 left-4 z-40 p-2 rounded-lg bg-[#2f2f2f] border border-white/10 text-white hover:bg-white/5 transition-colors md:hidden"
          >
            <Menu size={20} />
          </button>
        )}

        {/* Desktop Sidebar Toggle Pin */}
        {!sidebarOpen && (
          <div className="hidden md:block absolute top-1/2 -left-3 transform -translate-y-1/2 z-40">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 rounded-full bg-[#2f2f2f] border border-white/10 text-gray-400 hover:text-white transition-all shadow-md group"
            >
              <div className="w-1.5 h-6 rounded-full bg-gray-600 group-hover:bg-gray-400" />
            </button>
          </div>
        )}

        <ChatInterface
          messages={messages}
          setMessages={setMessages}
        />
      </main>
    </div>
  );
}

export default App;
