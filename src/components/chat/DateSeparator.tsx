"use client";

import React from "react";

interface DateSeparatorProps {
  date: Date;
}

const DateSeparator: React.FC<DateSeparatorProps> = ({ date }) => {
  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Reset time để so sánh chỉ ngày
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    
    if (dateOnly.getTime() === todayOnly.getTime()) {
      return "Hôm nay";
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
      return "Hôm qua";
    } else {
      // Định dạng: Thứ 2, 23 tháng 8, 2024
      return date.toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "numeric",
        month: "long", 
        year: "numeric"
      });
    }
  };

  return (
    <div className="flex items-center justify-center my-4">
      <div className="flex-1 h-px bg-gray-300"></div>
      <div className="px-4 py-1 bg-gray-100 text-gray-600 text-sm rounded-full font-medium">
        {formatDate(date)}
      </div>
      <div className="flex-1 h-px bg-gray-300"></div>
    </div>
  );
};

export default DateSeparator;