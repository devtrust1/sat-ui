/**
 * Shared session and messaging types
 */

export interface MessageAttachment {
  filename: string;
  url?: string;
  type: 'image' | 'video';
  size: number;
  originalName: string;
  base64Data?: string; // Base64 encoded image data for OpenAI Vision API
}

export interface Message {
  id: string;
  text: string;
  sender: 'bot' | 'user';
  timestamp: string | Date;
  image?: string; // Optional base64 image data for whiteboard submissions
  attachments?: MessageAttachment[]; // Optional media attachments
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}
