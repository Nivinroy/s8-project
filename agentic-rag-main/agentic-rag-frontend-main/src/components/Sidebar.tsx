import * as React from 'react';
import { Trash2, Plus, MessageSquare, Settings, User, Menu } from 'lucide-react';
import { ChatHistoryItem } from '../types/chat';

interface SidebarProps {
  onNewChat: () => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  history: ChatHistoryItem[];
  onLoadHistory: (item: ChatHistoryItem) => void;
  onClearHistory: () => void;
  activeChatId: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onNewChat,
  isOpen,
  toggleSidebar,
  history,
  onLoadHistory,
  onClearHistory,
  activeChatId
}) => {
  return (
    <div className={`fixed inset-y-0 left-0 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-200 ease-in-out z-30 w-64 bg-[#171717] text-white flex flex-col border-r border-white/10`}>
      {/* Top Header & New Chat */}
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-lg">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white">
              <MessageSquare size={20} />
            </div>
            <span>Tax AI</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 md:hidden"
          >
            <Menu size={16} />
          </button>
        </div>

        <button
          onClick={onNewChat}
          className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-sm font-medium group"
        >
          <div className="p-1 rounded-md bg-white/10 group-hover:bg-white/20 transition-colors">
            <Plus size={16} />
          </div>
          New Chat
        </button>
      </div>

      {/* Navigation & History */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-6">
        {/* Navigation Section */}
        <section>
          <h2 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Navigation
          </h2>
          <div className="space-y-1">
            <button
              onClick={onNewChat}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm text-gray-300 hover:bg-white/5"
            >
              <Plus size={16} className="shrink-0" />
              <span>New Conversation</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm text-gray-300 hover:bg-white/5">
              <User size={16} className="shrink-0" />
              <span>My Profile</span>
            </button>
          </div>
        </section>

        {/* Chat History Section */}
        <section>
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between items-center">
            <span>Chat History</span>
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="hover:text-red-400 transition-colors p-1"
                title="Clear History"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
          <div className="space-y-1 pt-1">
            {history.length > 0 ? (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onLoadHistory(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm group ${activeChatId === item.id
                    ? 'bg-white/10 text-white'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <MessageSquare size={16} className={`shrink-0 ${activeChatId === item.id ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`} />
                  <span className="truncate flex-1 text-left">{item.title}</span>
                </button>
              ))
            ) : (
              <div className="px-3 py-8 text-center">
                <p className="text-xs text-gray-600">No chat history yet</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-1">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-sm text-gray-400 hover:text-white">
          <Settings size={16} />
          Settings
        </button>
      </div>
    </div>
  );
};

