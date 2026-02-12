import { useState, useRef, useEffect } from 'react';
import { Menu } from 'lucide-react';

// Components
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Settings } from './components/Settings';
import { ChatWidget } from './components/ChatWidget';

// Types
import type { Message, ChatHistoryItem } from './types/chat';

// Styles
import './App.css';

function App() {
  // --- State ---
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [view, setView] = useState<'chat' | 'settings'>('chat');
  const [themeColor, setThemeColor] = useState<string>(() => {
    return localStorage.getItem('tax_theme_color') || '#2563eb';
  });

  // --- Refs ---
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Effects ---

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tax_chat_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
          messages: item.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        })));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('tax_chat_history', JSON.stringify(history));
    }
  }, [history]);

  // Save theme color to localStorage and apply to CSS
  useEffect(() => {
    localStorage.setItem('tax_theme_color', themeColor);
    document.documentElement.style.setProperty('--primary', themeColor);
    // Also derive a hover color (simplification: same as primary for now or you could use a util to darken)
    document.documentElement.style.setProperty('--primary-hover', themeColor);
  }, [themeColor]);

  // Sync messages with history
  useEffect(() => {
    if (messages.length > 0) {
      const chatId = activeChatId || Date.now().toString();
      if (!activeChatId) setActiveChatId(chatId);

      const firstUserMessage = messages.find(m => m.sender === 'user')?.text || 'New Chat';
      const title = firstUserMessage.slice(0, 30) + (firstUserMessage.length > 30 ? '...' : '');

      setHistory(prev => {
        const existingIndex = prev.findIndex(item => item.id === chatId);
        const newItem: ChatHistoryItem = {
          id: chatId,
          title: existingIndex >= 0 ? prev[existingIndex].title : title,
          messages: [...messages],
          timestamp: new Date()
        };

        if (existingIndex >= 0) {
          const newHistory = [...prev];
          newHistory[existingIndex] = newItem;
          // Move the active chat to the top of the list
          newHistory.splice(existingIndex, 1);
          return [newItem, ...newHistory];
        } else {
          return [newItem, ...prev];
        }
      });
    }
  }, [messages, activeChatId]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, view]);

  // --- Handlers ---

  const handleSend = async (text: string = input) => {
    const query = text.trim();
    if (!query || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      text: query,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMessage.text }),
      });

      if (!response.ok) throw new Error(`Error: ${response.statusText}`);

      const data = await response.json();
      const agentMessage: Message = {
        id: Date.now() + 1,
        text: data.answer,
        sender: 'agent',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, agentMessage]);
    } catch (error) {
      console.error("Failed to send message:", error);
      const errorMessage: Message = {
        id: Date.now() + 2, // Ensure unique ID
        text: "⚠️ Sorry, I encountered an error communicating with the server.",
        sender: 'agent',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
    setInput('');
    setView('chat');
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const handleHistoryClick = (id: string) => {
    const item = history.find(h => h.id === id);
    if (item) {
      setMessages(item.messages);
      setActiveChatId(item.id);
      setView('chat');
      if (window.innerWidth < 768) setSidebarOpen(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all chat history?')) {
      setHistory([]);
      localStorage.removeItem('tax_chat_history');
      handleNewChat();
    }
  };

  // --- Render ---

  return (
    <div className="app-layout">
      <Sidebar
        history={history}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onHistoryClick={handleHistoryClick}
        onClearHistory={handleClearHistory}
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onSettingsClick={() => {
          setView('settings');
          if (window.innerWidth < 768) setSidebarOpen(false);
        }}
      />

      <div className={`app-container ${!sidebarOpen ? 'full-width' : ''}`}>
        {view === 'chat' ? (
          <>
            {/* Header */}
            <header className="navbar">
              <div className="navbar-container">
                <div className="navbar-left">
                  <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
                    <Menu size={24} />
                  </button>
                  <h1 className="nav-title">Tax Advisor AI</h1>
                </div>
                <div className="navbar-right">
                  <p className="nav-subtitle md-show">Expert guidance on Indian taxation</p>
                </div>
              </div>
            </header>

            {/* Main Chat Area */}
            <main className="chat-window">
              {messages.length === 0 ? (
                <WelcomeScreen onSuggestionClick={handleSend} />
              ) : (
                <div className="messages-list">
                  {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} />
                  ))}
                  {isLoading && (
                    <div className="message-row justify-start">
                      <div className="message-bubble agent-bubble">
                        <div className="avatar agent-avatar">
                          <span className="animate-pulse">Bot</span>
                        </div>
                        <div className="typing-indicator">
                          <span>●</span><span>●</span><span>●</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </main>

            {/* Input Area */}
            <ChatInput
              input={input}
              setInput={setInput}
              onSend={handleSend}
              isLoading={isLoading}
            />
          </>
        ) : (
          <Settings
            onBack={() => setView('chat')}
            themeColor={themeColor}
            setThemeColor={setThemeColor}
          />
        )}

        {/* Floating Chat Widget */}
        <ChatWidget onAction={handleSend} />
      </div>
    </div>
  );
}

export default App;
