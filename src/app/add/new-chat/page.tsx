"use client";

import React from "react";
import AddContent from "@/components/add/AddContent";
import { useRouter } from "next/navigation";

const NewChatPage: React.FC = () => {
  const router = useRouter();

  const handleBack = () => {
    router.push("/add");
  };

  return <AddContent onBack={handleBack} />;
};

export default NewChatPage;