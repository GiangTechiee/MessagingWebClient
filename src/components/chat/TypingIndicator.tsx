"use client";

import React from 'react';

interface TypingIndicatorProps {
  typingText: string | null;
  className?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ 
  typingText, 
  className = "" 
}) => {
  if (!typingText) return null;

  return (
    <div className={`flex justify-start mb-4 px-2 sm:px-4 ${className}`}>
      <div className="flex items-center space-x-3">
        {/* Avatar placeholder cho người đang typing */}
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
          <span className="text-xs font-medium text-gray-600">...</span>
        </div>
        
        {/* Typing indicator bubble */}
        <div className="bg-gray-100 rounded-lg px-4 py-2 max-w-[200px]">
          <div className="flex items-center space-x-1">
            <span className="text-sm text-gray-600">{typingText}</span>
            <div className="flex space-x-1 ml-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
                   style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
                   style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
                   style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;