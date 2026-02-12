import { MessageSquare, Calculator, FileText, Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
    onSuggestionClick: (suggestion: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSuggestionClick }) => {
    const suggestions = [
        { text: "What is the limit for Section 80C?", icon: <Calculator size={18} /> },
        { text: "Can I claim NPS benefits?", icon: <MessageSquare size={18} /> },
        { text: "Explain Section 80D.", icon: <FileText size={18} /> }
    ];

    return (
        <div className="empty-state animate-fadeIn">
            <div className="logo-wrapper">
                <div className="hero-icon-container">
                    <Sparkles className="hero-icon" size={40} />
                </div>
            </div>
            <h2 className="hero-title">Tax Advisor AI</h2>
            <p className="hero-subtitle">
                Your intelligent assistant for Indian tax queries. Ask me anything about tax deductions, exemptions, and filing.
            </p>

            <div className="suggestions-container">
                <p className="try-asking">TRY ASKING</p>
                <div className="suggestion-cards grid-cols-1 md-grid-cols-3">
                    {suggestions.map((s, i) => (
                        <button key={i} className="suggestion-card" onClick={() => onSuggestionClick(s.text)}>
                            <div className="suggestion-icon">{s.icon}</div>
                            <span className="suggestion-text">{s.text}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
