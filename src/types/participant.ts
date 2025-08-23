export interface ParticipantResponseDto {
  participantId: string;
  conversationId: string;
  userId: string;
  role: string;
  joinedAt: string;
  leftAt?: string | null;
  isMuted: boolean;
  lastReadAt?: string | null;
}