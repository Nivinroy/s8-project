import * as React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types/chat';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-4 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div
          className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center border ${isUser
            ? 'bg-transparent border-white/20 text-[#ececec]'
            : 'bg-[#19c37d] border-transparent text-white'
            }`}
        >
          {isUser ? <User size={14} /> : <Bot size={14} />}
        </div>

        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-1 py-0.5 ${isUser
              ? 'bg-[#2f2f2f] rounded-[20px] px-4 py-2'
              : 'text-[#ececec]'
              }`}
          >
            {isUser ? (
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                {message.content}
              </p>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-p:my-2 prose-pre:bg-[#0d0d0d] prose-pre:border prose-pre:border-white/10">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
