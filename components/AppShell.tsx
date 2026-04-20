"use client";
import { Sidebar } from "./Sidebar";
import { StorylinePanel } from "./storyline/StorylinePanel";
import { Toaster } from "sonner";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="relative flex min-w-0 flex-1">{children}</main>
      <StorylinePanel />
      <Toaster position="top-right" />
    </div>
  );
}
