"use client";

import React from "react";
import { useParams } from "next/navigation";
import ContactContent from "../../../components/contact/ContactContent";
import { SelectedContentData } from "@/types/layout";

export default function ContactDetail() {
  const params = useParams();
  const contactId = params.contactId as string;

  if (!contactId) {
    return <div className="text-center py-8 text-red-500">Không tìm thấy contactId</div>;
  }

  const data: SelectedContentData = {
    title: "", // Sẽ được cập nhật bởi ContactContent
    subtitle: contactId, // contactId từ params
    avatar: "", // Sẽ được cập nhật bởi ContactContent
    conversationId: "",
  };

  return <ContactContent data={data} />;
}