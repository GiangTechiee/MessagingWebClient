"use client";

import React, { useState, useEffect } from "react";
import { UserApi } from "@/services/api/userApi";
import { UserResponseDto } from "@/types/user";
import SearchBar from "./SearchBar";
import UserList from "./UserList";

interface AddUserFormProps {
  className?: string;
}

const AddUserForm: React.FC<AddUserFormProps> = ({ 
  className = "" 
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [allUsers, setAllUsers] = useState<UserResponseDto[]>([]);
  const [searchResults, setSearchResults] = useState<UserResponseDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [loadMoreLoading, setLoadMoreLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchSkip, setSearchSkip] = useState(0);
  const [allUsersPage, setAllUsersPage] = useState(1);
  const [hasMoreAllUsers, setHasMoreAllUsers] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const trimmedValue = searchValue.trim();
      
      if (trimmedValue.length >= 2) {
        handleSearch();
      } else if (trimmedValue.length === 0) {
        setIsSearching(false);
        setSearchResults([]);
        setSearchTotal(0);
        setSearchSkip(0);
        setError(null);
      } else {
        setIsSearching(true);
        setSearchResults([]);
        setSearchTotal(0);
        setSearchSkip(0);
        setError(null);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchValue]);

  useEffect(() => {
    loadAllUsers();
  }, []);

  const loadAllUsers = async (page: number = 1, append: boolean = false) => {
    setLoading(!append);
    setError(null);

    try {
      const users = await UserApi.getAllUsers(page, 20);
      
      if (append) {
        setAllUsers(prev => [...prev, ...users]);
      } else {
        setAllUsers(users);
      }
      
      setHasMoreAllUsers(users.length === 20);
      setAllUsersPage(page);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errorMessage = Array.isArray(err.message) ? err.message.join(', ') : err.message;
      setError(errorMessage || "Có lỗi xảy ra khi tải danh sách người dùng.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (skip: number = 0, append: boolean = false) => {
    const trimmedValue = searchValue.trim();
    
    if (trimmedValue.length < 2) {
      setError("Vui lòng nhập ít nhất 2 ký tự để tìm kiếm");
      setSearchLoading(false);
      setLoadMoreLoading(false);
      return;
    }

    setSearchLoading(!append);
    setLoadMoreLoading(append);
    setError(null);
    setIsSearching(true);

    try {
      const users = await UserApi.searchUsers(trimmedValue, skip, 20);
      
      if (append) {
        setSearchResults(prev => [...prev, ...users]);
      } else {
        setSearchResults(users);
        setSearchSkip(0);
      }
      
      if (!append) {
        setSearchTotal(users.length < 20 ? users.length : users.length + 1);
      }
      setSearchSkip(skip + users.length);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errorMessage = Array.isArray(err.message) ? err.message.join(', ') : err.message;
      setError(errorMessage || "Có lỗi xảy ra khi tìm kiếm người dùng.");
      
      if (!append) {
        setSearchResults([]);
        setSearchTotal(0);
        setSearchSkip(0);
      }
    } finally {
      setSearchLoading(false);
      setLoadMoreLoading(false);
    }
  };

  const handleLoadMoreSearch = () => {
    handleSearch(searchSkip, true);
  };

  const handleLoadMoreAllUsers = () => {
    loadAllUsers(allUsersPage + 1, true);
  };

  const displayUsers = isSearching ? searchResults : allUsers;
  const showLoadMore = isSearching 
    ? searchResults.length >= 20 && searchResults.length < searchTotal
    : hasMoreAllUsers;

  return (
    <div className={`h-full flex flex-col w-full px-4 ${className}`}>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Tìm kiếm người dùng</h2>
      
      {error && (
        <div className="mb-4 p-2 bg-red-100 border border-red-300 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      <SearchBar
        value={searchValue}
        onChange={setSearchValue}
        loading={searchLoading}
        className="mb-4"
      />

      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <UserList
            users={displayUsers}
            loading={loading && !isSearching}
            emptyText={isSearching ? 'Không tìm thấy người dùng nào' : 'Không có người dùng nào'}
            showLoadMore={showLoadMore}
            onLoadMore={isSearching ? handleLoadMoreSearch : handleLoadMoreAllUsers}
            loadMoreLoading={loadMoreLoading}
          />
        </div>
      </div>

      {isSearching && searchResults.length > 0 && (
        <div className="mt-2 text-xs text-gray-600">
          Hiển thị {searchResults.length} kết quả cho "{searchValue}"
        </div>
      )}
    </div>
  );
};

export default AddUserForm;