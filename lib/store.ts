"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_MODEL, type CerebrasModelId } from "./ai/cerebras";

export interface StorylineSection {
  title: string;
  category: string;
  usecase?: string;
  preset: "default" | "contrast" | "accent";
  density: "low" | "medium" | "high";
  description?: string;
}

export interface Storyline {
  version: string;
  title: string;
  sections: StorylineSection[];
}

interface UIState {
  model: CerebrasModelId;
  setModel: (m: CerebrasModelId) => void;
  panelOpen: boolean;
  setPanelOpen: (b: boolean) => void;
  storyline: Storyline | null;
  setStoryline: (s: Storyline | null) => void;
  currentDeckId: string | null;
  setCurrentDeckId: (id: string | null) => void;
}

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      model: DEFAULT_MODEL,
      setModel: (m) => set({ model: m }),
      panelOpen: false,
      setPanelOpen: (b) => set({ panelOpen: b }),
      storyline: null,
      setStoryline: (s) => set({ storyline: s, panelOpen: !!s }),
      currentDeckId: null,
      setCurrentDeckId: (id) => set({ currentDeckId: id }),
    }),
    { name: "slidewe-ui", partialize: (s) => ({ model: s.model }) }
  )
);
