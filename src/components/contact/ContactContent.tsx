import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SelectedContentData } from '@/types/layout';
import { contactApi } from '@/services/api/contactApi';
import { Contact } from '@/types/contact';

interface ContactContentProps {
  data: SelectedContentData;
  onBack?: () => void;
}

const ContactContent: React.FC<ContactContentProps> = ({ data, onBack }) => {
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const router = useRouter();

  // Cache API response
  const cache = useMemo(() => new Map<string, Contact>(), []);

  useEffect(() => {
    const fetchContact = async () => {
      if (!data.subtitle) {
        setError('Không có ID liên hệ được cung cấp.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        if (cache.has(data.subtitle)) {
          setContact(cache.get(data.subtitle)!);
          setLoading(false);
          return;
        }
        const response = await contactApi.getContactById(data.subtitle);
        cache.set(data.subtitle, response.data);
        setContact(response.data);
      } catch {
        setError('Không thể tải thông tin liên hệ. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [data.subtitle, cache]);

  const handleBlockToggle = async () => {
    if (!contact) return;
    try {
      setIsBlocking(true);
      const updatedContact = await contactApi.updateContact(contact.contactId, {
        isBlocked: !contact.isBlocked,
      });
      setContact(updatedContact.data);
      setShowBlockModal(false);
    } catch {
      setError('Không thể cập nhật trạng thái chặn. Vui lòng thử lại.');
    } finally {
      setIsBlocking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-white animate-pulse">
        <div className="p-4 border-b border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="h-80 bg-gray-200"></div>
        <div className="relative -mt-20 mx-4 w-40 h-40 rounded-full bg-gray-200 border-4 border-white"></div>
        <div className="mt-4 ml-4">
          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3 mt-2"></div>
        </div>
      </div>
    );
  }

  if (error || !contact) {
    return <div className="text-center py-8 text-red-500">{error || 'Không tìm thấy thông tin liên hệ'}</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              ←
            </button>
          )}
          <h2 className="text-lg font-semibold">Danh bạ</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div
          className="h-80 bg-gray-300"
          style={{
            backgroundImage: contact.contact.background ? `url(${contact.contact.background})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative -mt-20 ml-4 w-40 h-40 rounded-full overflow-hidden border-4 border-white">
          {contact.contact.avatar ? (
            <img
              src={contact.contact.avatar}
              alt={contact.contact.fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-400 flex items-center justify-center">
              <span className="text-3xl font-medium text-white">
                {contact.contact.fullName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div className="ml-4 mt-4">
          <h3 className="text-xl font-semibold text-gray-900">{contact.contact.fullName}</h3>
          <p className="text-sm text-gray-500">@{contact.contact.username}</p>
        </div>
        <div className="px-4 py-6 flex space-x-4">
          <button
            className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            onClick={() => router.push('/chat')}
          >
            Nhắn tin
          </button>
          <button
            className={`flex-1 py-2 ${
              contact.isBlocked ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
            } text-white rounded-lg transition-colors`}
            onClick={() => setShowBlockModal(true)}
          >
            {contact.isBlocked ? 'Bỏ chặn' : 'Chặn'}
          </button>
        </div>
      </div>

      {showBlockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-80">
            <h3 className="text-lg font-semibold mb-4">
              {contact.isBlocked ? 'Xác nhận bỏ chặn' : 'Xác nhận chặn'}
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn {contact.isBlocked ? 'bỏ chặn' : 'chặn'} {contact.contact.fullName}?
            </p>
            <div className="flex space-x-4">
              <button
                className="flex-1 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                onClick={() => setShowBlockModal(false)}
              >
                Hủy
              </button>
              <button
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                onClick={handleBlockToggle}
                disabled={isBlocking}
              >
                {isBlocking ? 'Đang xử lý...' : 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(ContactContent);