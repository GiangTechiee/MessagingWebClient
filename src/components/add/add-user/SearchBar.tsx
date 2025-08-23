import React from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
  placeholder?: string;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  loading = false,
  placeholder = "Tìm kiếm theo tên hoặc username...",
  className = ""
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 pr-10 border rounded-md focus:ring-[#C85A3F] focus:border-[#C85A3F] text-sm bg-white shadow-sm"
        placeholder={placeholder}
      />
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
        {loading ? (
          <div className="animate-spin w-4 h-4 border-2 border-[#C85A3F] border-t-transparent rounded-full"></div>
        ) : (
          <Search size={16} className="text-gray-400" />
        )}
      </div>
    </div>
  );
};

export default SearchBar;
