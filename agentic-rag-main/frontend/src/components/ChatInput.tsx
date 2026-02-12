import * as React from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
    input: string;
    setInput: (value: string) => void;
    onSend: () => void;
    isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ input, setInput, onSend, isLoading }) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    return (
        <footer className="input-footer">
            <div className="input-container">
                <input
                    type="text"
                    className="chat-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about tax deductions..."
                    disabled={isLoading}
                />
                <button
                    className="send-btn"
                    onClick={() => onSend()}
                    disabled={isLoading || !input.trim()}
                >
                    <Send size={20} />
                    <span className="sr-only">Send</span>
                </button>
            </div>
            <p className="footer-note">Press Enter to send • Shift + Enter for new line</p>
        </footer>
    );
};
