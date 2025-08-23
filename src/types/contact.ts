export interface Contact {
  contactId: string;
  userId: string;
  friendId: string;
  isBlocked: boolean;
  isFriend: boolean;
  createdAt: string;
  contact: {
    userId: string;
    username: string;
    email: string;
    fullName: string;
    avatar: string | null;
    background: string | null;
  };
}

export interface ContactListResponse {
  contacts: Contact[];
}

export interface CreateContactDto {
  friendId: string;
  isBlocked?: boolean;
  isFriend?: boolean;
}

export interface UpdateContactDto {
  isBlocked?: boolean;
  isFriend?: boolean;
}