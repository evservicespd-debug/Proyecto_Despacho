"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <LanguageProvider>
        <div className="min-h-screen bg-gray-50">
          <Sidebar />
          <div className="lg:ml-64">
            <TopBar />
            <main className="p-6">{children}</main>
          </div>
        </div>
      </LanguageProvider>
    </SessionProvider>
  );
}
