
import { API_KEY, API_BASE_URL, USER_ID } from '../constants';
import type { DifyStreamEvent } from '../types';

interface StreamCallbacks {
  onUpdate: (event: DifyStreamEvent) => void;
  onError: (error: Error) => void;
  onClose: () => void;
}

export const streamChat = async (query: string, conversationId: string | null, callbacks: StreamCallbacks) => {
  const url = `${API_BASE_URL}/chat-messages`;
  
  const body = {
    inputs: {},
    query,
    response_mode: 'streaming',
    conversation_id: conversationId || '',
    user: USER_ID,
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      
      buffer = parts.pop() || ''; // Keep the last, possibly incomplete, part

      for (const part of parts) {
        if (part.startsWith('data:')) {
          const jsonStr = part.substring(5).trim();
          if (jsonStr) {
            try {
              const eventData = JSON.parse(jsonStr) as DifyStreamEvent;
              callbacks.onUpdate(eventData);
            } catch (error) {
              console.error('Failed to parse stream event:', jsonStr, error);
            }
          }
        }
      }
    }

  } catch (error) {
    callbacks.onError(error as Error);
  } finally {
    callbacks.onClose();
  }
};
