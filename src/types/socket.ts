import { MessageResponseDto } from "@/types/message";

export type ChatEvent =
  | { type: "roomJoined"; data: { conversationId: string } }
  | { type: "typing"; data: { userId: string; isTyping: boolean } }
  | { type: "userStatus"; data: { userId: string; isOnline: boolean, isActive: boolean } };

export interface MessageEvent {
  newMessage?: MessageResponseDto;
  messageUpdated?: MessageResponseDto;
}