// Messages API Service
import { httpClient } from './client';
import type { Conversation, Message } from './types';

export const messagesApi = {
  // Get user's conversations
  getConversations: async (): Promise<Conversation[]> => {
    return httpClient.get('/messages/conversations');
  },

  // Start a new conversation
  startConversation: async (participantId: string): Promise<{
    id: string;
    participantA: string;
    participantB: string;
    lastMessageAt: string | null;
    createdAt: string;
  }> => {
    return httpClient.post('/messages/conversations', { participantId });
  },

  // Get messages in a conversation
  getMessages: async (conversationId: string): Promise<Message[]> => {
    return httpClient.get(`/messages/conversations/${conversationId}/messages`);
  },

  // Send a message
  sendMessage: async (conversationId: string, content: string): Promise<Message> => {
    return httpClient.post(`/messages/conversations/${conversationId}/messages`, { content });
  },

  // Mark message as read
  markAsRead: async (messageId: string): Promise<Message> => {
    return httpClient.patch(`/messages/${messageId}/read`);
  },

  // Get unread message count
  getUnreadCount: async (): Promise<{ unreadCount: number }> => {
    return httpClient.get('/messages/unread-count');
  },
};
