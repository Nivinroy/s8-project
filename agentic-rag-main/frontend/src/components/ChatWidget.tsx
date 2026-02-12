import * as React from 'react';
import { HelpCircle, X, MessageCircle, Info, ExternalLink } from 'lucide-react';

interface ChatWidgetProps {
    onAction: (query: string) => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ onAction }) => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="chat-widget-container">
            {isOpen && (
                <div className="chat-widget-window animate-fadeIn">
                    <header className="widget-header">
                        <div className="widget-title">
                            <HelpCircle size={18} />
                            <span>Tax Support</span>
                        </div>
                        <button className="close-widget-btn" onClick={() => setIsOpen(false)}>
                            <X size={18} />
                        </button>
                    </header>

                    <div className="widget-content">
                        <div className="help-links">
                            <p className="help-text">How can we help you today?</p>
                            <button className="help-link-item" onClick={() => { onAction("Show me Frequently Asked Questions about Income Tax"); setIsOpen(false); }}>
                                <Info size={16} />
                                <span>Frequently Asked Questions</span>
                                <ExternalLink size={14} className="ml-auto" />
                            </button>
                            <button className="help-link-item" onClick={() => { onAction("I need to speak with a human expert about my tax return"); setIsOpen(false); }}>
                                <MessageCircle size={16} />
                                <span>Live Chat with Human Expert</span>
                                <span className="online-status"></span>
                            </button>
                        </div>

                        <div className="quick-tips">
                            <h4>Quick Tip</h4>
                            <p>You can claim deductions up to ₹1.5 Lakh under Section 80C.</p>
                        </div>
                    </div>

                    <footer className="widget-footer">
                        <button className="ask-community-btn" onClick={() => { onAction("Ask the community about this tax query"); setIsOpen(false); }}>
                            Ask Community
                        </button>
                    </footer>
                </div>
            )}

            <button
                className={`chat-widget-btn ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                title="Help & Support"
            >
                {isOpen ? <X size={24} /> : <HelpCircle size={24} />}
            </button>
        </div>
    );
};
