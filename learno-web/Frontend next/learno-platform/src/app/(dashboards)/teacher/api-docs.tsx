"use client";

import React from "react";
import { ApiDocumentation } from "@/components/dashboard/teacher/ApiDocumentation";

export default function TeacherApiDocsPage() {
  return (
    <div className="p-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <ApiDocumentation />
    </div>
  );
}