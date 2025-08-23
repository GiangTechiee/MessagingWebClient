import React, { useState, useEffect } from 'react';
import { contactApi } from '@/services/api/contactApi';
import { Contact } from '@/types/contact';

interface ContactListProps {
  onItemSelect: (contact: Contact) => void;
  activeItemId: string | null; // Thêm prop activeItemId
}

const ContactList: React.FC<ContactListProps> = ({ onItemSelect, activeItemId }) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const response = await contactApi.getAllContacts();
        //console.log("Contacts response:", response);
        setContacts(response.data.contacts);
      } catch (err) {
        setError('Không thể tải danh sách liên hệ. Vui lòng thử lại.');
        console.error("Error fetching contacts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  const handleContactClick = (contact: Contact) => {
    onItemSelect(contact);
  };

  if (loading) {
    return <div className="text-center py-8">Đang tải...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">{error}</div>;
  }

  if (contacts.length === 0) {
    return <div className="text-center py-8">Không có liên hệ nào.</div>;
  }

  return (
    <div className="space-y-2">
      {contacts.map((contact) => (
        <div
          key={contact.contactId}
          className={`p-3 rounded-lg cursor-pointer transition-colors ${
            activeItemId === contact.contactId ? "bg-[#C85A3F] text-white" : "hover:bg-gray-100"
          }`}
          onClick={() => handleContactClick(contact)}
        >
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center overflow-hidden ${
              activeItemId === contact.contactId ? "bg-white text-[#C85A3F]" : "bg-green-300"
            }`}>
              {contact.contact.avatar ? (
                <img
                  src={contact.contact.avatar}
                  alt={contact.contact.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-medium">
                  {contact.contact.fullName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className={`text-sm font-medium truncate ${
                activeItemId === contact.contactId ? "text-white" : "text-gray-900"
              }`}>
                {contact.contact.fullName}
              </h4>
              <p className={`text-sm truncate ${
                activeItemId === contact.contactId ? "text-white" : "text-gray-500"
              }`}>
                {contact.contact.username}
              </p>
            </div>
            <div
              className={`w-3 h-3 rounded-full ${
                contact.isBlocked ? "bg-red-400" : "bg-purple-400"
              }`}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactList;