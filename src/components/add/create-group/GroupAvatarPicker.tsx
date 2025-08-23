import React, { useRef, useState } from "react";
import { Edit2 } from "lucide-react";

interface GroupAvatarPickerProps {
  onFileSelect: (file: File | null) => void;
  className?: string;
}

const GroupAvatarPicker: React.FC<GroupAvatarPickerProps> = ({ onFileSelect, className = "" }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onFileSelect(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`flex justify-center ${className}`}>
      <div className="relative w-16 h-16">
        <div
          className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden cursor-pointer transition-transform hover:scale-105"
          onClick={handleClick}
        >
          {preview ? (
            <img src={preview} alt="Group Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-medium text-gray-600">Ảnh</span>
          )}
        </div>
        <div className="absolute bottom-0 right-0 bg-[#C85A3F] rounded-full p-1">
          <Edit2 className="text-white" size={12} />
        </div>
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default GroupAvatarPicker;