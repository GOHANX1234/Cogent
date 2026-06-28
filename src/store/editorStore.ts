"use client";

import { create } from "zustand";
import type { FileNode, EditorTab, ChatMessage } from "@/types";

interface EditorStore {
  files: FileNode[];
  tabs: EditorTab[];
  activeTabId: string | null;
  chatMessages: ChatMessage[];
  isAIPanelOpen: boolean;
  isTerminalOpen: boolean;
  isSidebarOpen: boolean;
  runTrigger: number;
  lastTerminalError: string | null;
  pendingShellCommand: string | null;

  setFiles: (files: FileNode[]) => void;
  openTab: (file: FileNode) => void;
  closeTab: (fileId: string) => void;
  setActiveTab: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  markTabDirty: (fileId: string, dirty: boolean) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  toggleAIPanel: () => void;
  toggleTerminal: () => void;
  toggleSidebar: () => void;
  getActiveFile: () => FileNode | null;
  addFile: (file: FileNode) => void;
  removeFile: (fileId: string) => void;
  updateFileName: (fileId: string, name: string, path: string) => void;
  triggerRun: () => void;
  setLastTerminalError: (err: string | null) => void;
  setPendingShellCommand: (cmd: string | null) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  files: [],
  tabs: [],
  activeTabId: null,
  chatMessages: [],
  isAIPanelOpen: false,
  isTerminalOpen: false,
  isSidebarOpen: true,
  runTrigger: 0,
  lastTerminalError: null,
  pendingShellCommand: null,

  setFiles: (files) => set({ files }),

  openTab: (file) => {
    const { tabs } = get();
    const existing = tabs.find((t) => t.fileId === file.id);
    if (existing) {
      set({ activeTabId: file.id });
      return;
    }
    set({
      tabs: [
        ...tabs,
        { fileId: file.id, fileName: file.name, filePath: file.path, isDirty: false },
      ],
      activeTabId: file.id,
    });
  },

  closeTab: (fileId) => {
    const { tabs, activeTabId } = get();
    const newTabs = tabs.filter((t) => t.fileId !== fileId);
    let newActiveId = activeTabId;
    if (activeTabId === fileId) {
      const idx = tabs.findIndex((t) => t.fileId === fileId);
      newActiveId = newTabs[Math.min(idx, newTabs.length - 1)]?.fileId ?? null;
    }
    set({ tabs: newTabs, activeTabId: newActiveId });
  },

  setActiveTab: (fileId) => set({ activeTabId: fileId }),

  updateFileContent: (fileId, content) => {
    const { files } = get();
    set({ files: files.map((f) => (f.id === fileId ? { ...f, content } : f)) });
  },

  markTabDirty: (fileId, dirty) => {
    const { tabs } = get();
    set({ tabs: tabs.map((t) => (t.fileId === fileId ? { ...t, isDirty: dirty } : t)) });
  },

  addChatMessage: (message) => {
    const { chatMessages } = get();
    set({ chatMessages: [...chatMessages, message] });
  },

  clearChat: () => set({ chatMessages: [] }),
  toggleAIPanel: () => set((s) => ({ isAIPanelOpen: !s.isAIPanelOpen })),
  toggleTerminal: () => set((s) => ({ isTerminalOpen: !s.isTerminalOpen })),
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  triggerRun: () => set((s) => ({ runTrigger: s.runTrigger + 1 })),
  setLastTerminalError: (err) => set({ lastTerminalError: err }),
  setPendingShellCommand: (cmd) => set({ pendingShellCommand: cmd }),

  getActiveFile: () => {
    const { files, activeTabId } = get();
    return files.find((f) => f.id === activeTabId) ?? null;
  },

  addFile: (file) => {
    const { files } = get();
    set({ files: [...files, file] });
  },

  removeFile: (fileId) => {
    const { files } = get();
    set({ files: files.filter((f) => f.id !== fileId) });
  },

  updateFileName: (fileId, name, path) => {
    const { files, tabs } = get();
    set({
      files: files.map((f) => (f.id === fileId ? { ...f, name, path } : f)),
      tabs: tabs.map((t) => (t.fileId === fileId ? { ...t, fileName: name, filePath: path } : t)),
    });
  },
}));
