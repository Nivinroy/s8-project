import * as React from 'react';
import { Send } from 'lucide-react';
import { Message } from '../types/chat';
import { sendChatMessage } from '../services/api';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { WelcomeScreen } from './WelcomeScreen';

interface ChatInterfaceProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

export function ChatInterface({ messages, setMessages }: ChatInterfaceProps) {
  const [inputValue, setInputValue] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (query: string) => {
    if (!query.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query.trim(),
      timestamp: new Date(),
    };

    setMessages((prev: Message[]) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      const answer = await sendChatMessage(query.trim());

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: answer,
        timestamp: new Date(),
      };

      setMessages((prev: Message[]) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);

      const errorResponseMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I apologize, but I encountered an error: ${errorMessage}`,
        timestamp: new Date(),
      };

      setMessages((prev: Message[]) => [...prev, errorResponseMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="flex flex-col h-full bg-[#212121] text-[#ececec]">
      {/* Header - Optional for ChatGPT style, but let's keep a subtle one */}
      <header className="sticky top-0 z-10 flex items-center justify-between p-3 bg-[#212121]/80 backdrop-blur-md border-b border-white/5 md:hidden">
        <h1 className="text-lg font-semibold">Tax Advisor AI</h1>
      </header>

      <div className="flex-1 overflow-y-auto w-full">
        <div className="max-w-3xl mx-auto px-4 py-8 md:px-0">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestedQuery={handleSendMessage} />
          ) : (
            <div className="flex flex-col gap-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      <div className="w-full max-w-3xl mx-auto px-4 pb-4 pt-2 md:px-0">
        <div className="relative flex flex-col w-full flex-grow bg-[#2f2f2f] rounded-[26px] border border-white/10 shadow-lg px-4 py-3">
          {error && (
            <div className="mb-3 px-4 py-2 bg-red-900/20 border border-red-500/50 rounded-lg text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message Tax Advisor..."
              className="flex-1 max-h-[200px] bg-transparent border-none focus:ring-0 focus:outline-none text-[#ececec] placeholder-[#b4b4b4] resize-none py-1 text-[15px] leading-relaxed"
              rows={1}
              disabled={isLoading}
            />

            <button
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || isLoading}
              className="p-1 text-[#212121] bg-[#ececec] rounded-full hover:bg-white disabled:bg-white/10 disabled:text-[#676767] transition-all duration-200 flex items-center justify-center shrink-0 w-8 h-8"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#b4b4b4] mt-2 text-center opacity-70">
          Tax Advisor can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}
