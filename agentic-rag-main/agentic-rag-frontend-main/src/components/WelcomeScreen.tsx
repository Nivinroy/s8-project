import * as React from 'react';
import { Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onSuggestedQuery: (query: string) => void;
}

const SUGGESTED_QUERIES = [
  'What is the limit for Section 80C?',
  'Can I claim NPS benefits?',
  'Explain Section 80D.',
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSuggestedQuery }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fadeIn ">
      <div className="mb-8 flex justify-center">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
          <Sparkles size={24} className="text-[#212121]" />
        </div>
      </div>

      <h1 className="text-3xl font-semibold text-[#ececec] mb-8">
        How can I help you today?
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
        {SUGGESTED_QUERIES.map((query, index) => (
          <button
            key={index}
            onClick={() => onSuggestedQuery(query)}
            className="p-4 bg-transparent border border-white/10 rounded-xl text-left text-[#b4b4b4] hover:bg-white/5 transition-all duration-200 group"
          >
            <span className="text-sm font-normal group-hover:text-[#ececec]">
              {query}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
