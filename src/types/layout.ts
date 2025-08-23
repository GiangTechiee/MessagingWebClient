export interface ParticipantResponseDto {
  userId: string;
  fullName: string;
  username?: string;
  avatar?: string;
}

export interface SelectedContentData {
  conversationId: string;
  title: string;
  subtitle?: string;
  avatar?: string;
  oppositeUserId?: string;
  participants?: ParticipantResponseDto[];
}