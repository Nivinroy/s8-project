import { ChatRequest, ChatResponse } from '../types/chat';

const API_BASE_URL = 'http://localhost:8000';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function sendChatMessage(query: string): Promise<string> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query } as ChatRequest),
    });

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new ApiError(
          'Invalid request. Please try rephrasing your question.',
          response.status
        );
      } else if (response.status >= 500) {
        throw new ApiError(
          'Server error. Please try again later.',
          response.status
        );
      }
    }

    const data: ChatResponse = await response.json();
    return data.answer;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      'Unable to connect to the tax advisor service. Please check your connection.'
    );
  }
}
