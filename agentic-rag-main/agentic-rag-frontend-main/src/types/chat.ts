export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatHistoryItem {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
}

export interface ChatRequest {
  query: string;
}

export interface ChatResponse {
  answer: string;
}
