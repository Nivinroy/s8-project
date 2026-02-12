import * as React from 'react';
import { Bot } from 'lucide-react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex gap-4 animate-fadeIn">
      <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-[#19c37d] text-white">
        <Bot size={14} />
      </div>

      <div className="flex flex-col items-start py-1">
        <div className="flex gap-1.5 items-center">
          <span className="w-1.5 h-1.5 bg-[#ececec]/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-[#ececec]/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-[#ececec]/40 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );
};
