export interface Message {
    id: number;
    text: string;
    sender: 'user' | 'agent';
    timestamp: Date;
}

export interface ChatHistoryItem {
    id: string;
    title: string;
    messages: Message[];
    timestamp: Date;
}
