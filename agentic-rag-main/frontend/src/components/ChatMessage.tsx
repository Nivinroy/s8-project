import { BotIcon } from './BotIcon';
import { User } from 'lucide-react';
import type { Message } from '../types/chat';

interface ChatMessageProps {
    message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
    return (
        <div className={`message-row ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`message-bubble ${message.sender === 'user' ? 'user-bubble' : 'agent-bubble'}`}>
                {message.sender === 'agent' && (
                    <div className="avatar agent-avatar">
                        <BotIcon size={18} />
                    </div>
                )}
                <div className="message-text">
                    {message.text.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </div>
                {message.sender === 'user' && (
                    <div className="avatar user-avatar">
                        <User size={18} />
                    </div>
                )}
            </div>
        </div>
    );
};
