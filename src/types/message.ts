export enum MessageType {
  TEXT = 'TEXT',
  FILE = 'FILE'
}

export enum FileType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  PDF = 'PDF',
  DOCUMENT = 'DOCUMENT',
  OTHER = 'OTHER'
}

export interface AttachmentResponseDto {
  attachmentId: string;
  fileName: string;
  fileUrl: string;
  size?: number;
  fileType: FileType;
  thumbnailUrl?: string;
  createdAt: Date;
}

export interface MessageResponseDto {
  messageId: string;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  senderAvatar?: string;
  content?: string;
  messageType: MessageType;
  replyToMessageId?: string;
  replyToContent?: string;
  replyToUsername?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  attachments?: AttachmentResponseDto[];
}

export interface CreateMessageDto {
  conversationId: string;
  content?: string;
  messageType?: MessageType;
  replyToMessageId?: string;
}

export interface UpdateMessageDto {
  content?: string;
  isDeleted?: boolean;
}