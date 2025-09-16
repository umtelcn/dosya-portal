// app/page.tsx
"use client";

import React from "react";
import FileUploader from "@/components/upload/FileUploader";

const Page = () => {
  return (
    <main className="min-h-screen">
      <FileUploader />
    </main>
  );
};

export default Page;