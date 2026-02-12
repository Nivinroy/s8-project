import * as React from 'react';
import { BotIcon } from './BotIcon';
import { Plus, MessageSquare, Trash2, User, Settings, Menu } from 'lucide-react';

interface ChatHistoryItem {
    id: string;
    title: string;
    timestamp: Date;
}

interface SidebarProps {
    history: ChatHistoryItem[];
    activeChatId: string | null;
    onNewChat: () => void;
    onHistoryClick: (id: string) => void;
    onClearHistory: () => void;
    isOpen: boolean;
    toggleSidebar: () => void;
    onSettingsClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    history,
    activeChatId,
    onNewChat,
    onHistoryClick,
    onClearHistory,
    isOpen,
    toggleSidebar,
    onSettingsClick
}) => {
    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <BotIcon />
                    <span>Tax AI</span>
                </div>
                <button className="sidebar-toggle-btn md-hide" onClick={toggleSidebar}>
                    <Menu size={20} />
                </button>
            </div>

            <button className="new-chat-btn" onClick={onNewChat}>
                <Plus size={18} />
                <span>New Chat</span>
            </button>

            <div className="sidebar-nav">
                {/* <div className="nav-group">
                    <span className="nav-label">Navigation</span>
                    <button className="nav-item" onClick={onNewChat}>
                        <Plus size={16} />
                        <span>New Conversation</span>
                    </button>
                    <button className="nav-item">
                        <User size={16} />
                        <span>My Profile</span>
                    </button>
                </div> */}

                <div className="nav-group history-group">
                    <div className="nav-label-row">
                        <span className="nav-label">Chat History</span>
                        {history.length > 0 && (
                            <button className="clear-history-btn" onClick={onClearHistory} title="Clear All">
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                    <div className="history-list">
                        {history.length > 0 ? (
                            history.map((item) => (
                                <button
                                    key={item.id}
                                    className={`history-item ${activeChatId === item.id ? 'active' : ''}`}
                                    onClick={() => onHistoryClick(item.id)}
                                >
                                    <MessageSquare size={16} />
                                    <span className="truncate">{item.title}</span>
                                </button>
                            ))
                        ) : (
                            <p className="empty-history">No conversations yet</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="sidebar-footer">
                <button className="nav-item" onClick={onSettingsClick}>
                    <Settings size={16} />
                    <span>Settings</span>
                </button>
            </div>
        </aside>
    );
};


