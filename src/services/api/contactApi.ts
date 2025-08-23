import { apiClient } from '@/lib/api-client';
import { Contact, CreateContactDto, UpdateContactDto, ContactListResponse } from '@/types/contact';
import { IResponse } from '@/types/api';

export class ContactApi {
  private readonly baseEndpoint = '/contacts';

  async createContact(dto: CreateContactDto): Promise<IResponse<Contact>> {
    return apiClient.post<Contact, CreateContactDto>(this.baseEndpoint, dto);
  }

  async getAllContacts(): Promise<IResponse<ContactListResponse>> {
    return apiClient.get<ContactListResponse>(this.baseEndpoint);
  }

  async getContactById(id: string): Promise<IResponse<Contact>> {
    return apiClient.get<Contact>(`${this.baseEndpoint}/${id}`);
  }

  async updateContact(id: string, dto: UpdateContactDto): Promise<IResponse<Contact>> {
    return apiClient.patch<Contact, UpdateContactDto>(`${this.baseEndpoint}/${id}`, dto);
  }

  async deleteContact(id: string): Promise<IResponse<{ message: string }>> {
    return apiClient.delete<{ message: string }>(`${this.baseEndpoint}/${id}`);
  }
}

export const contactApi = new ContactApi();