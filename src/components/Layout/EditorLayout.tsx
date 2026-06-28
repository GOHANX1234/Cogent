"use client";

import { useEffect, useState, useRef } from "react";
import { useEditorStore } from "@/store/editorStore";
import FileTree from "@/components/FileTree/FileTree";
import CodeEditor from "@/components/Editor/CodeEditor";
import EditorTabs from "@/components/Editor/EditorTabs";
import dynamic from "next/dynamic";
const TerminalPanel = dynamic(() => import("@/components/Terminal/TerminalPanel"), { ssr: false });
import AIChatPanel from "@/components/AIChat/AIChatPanel";
import type { FileNode, Project } from "@/types";
import {
  Play,
  Save,
  Bot,
  Terminal as TerminalIcon,
  FolderOpen,
  ChevronRight,
  Home,
  X,
  Code2,
} from "lucide-react";
import { CogentMark } from "@/components/Logo/CogentLogo";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

type MobileTab = "files" | "editor" | "terminal" | "ai";

interface EditorLayoutProps {
  project: Project;
  initialFiles: FileNode[];
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

function startDrag(
  e: React.MouseEvent,
  direction: "h" | "v",
  currentSize: number,
  min: number,
  max: number,
  setter: (n: number) => void,
  inverted = false
) {
  e.preventDefault();
  const startPos = direction === "h" ? e.clientX : e.clientY;
  const startSize = currentSize;

  function onMove(ev: MouseEvent) {
    const pos = direction === "h" ? ev.clientX : ev.clientY;
    const delta = inverted ? startPos - pos : pos - startPos;
    setter(Math.max(min, Math.min(max, startSize + delta)));
  }
  function onUp() {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }
  document.body.style.cursor = direction === "h" ? "ew-resize" : "ns-resize";
  document.body.style.userSelect = "none";
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}

export default function EditorLayout({ project, initialFiles }: EditorLayoutProps) {
  const {
    setFiles,
    isSidebarOpen,
    isTerminalOpen,
    isAIPanelOpen,
    toggleSidebar,
    toggleTerminal,
    toggleAIPanel,
    getActiveFile,
    triggerRun,
    activeTabId,
  } = useEditorStore();

  const { data: session } = useSession();
  const isMobile = useIsMobile();

  const [isSaving, setIsSaving] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("editor");

  const [sidebarWidth, setSidebarWidth] = useState(220);
  const [terminalHeight, setTerminalHeight] = useState(220);
  const [aiWidth, setAiWidth] = useState(320);

  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFiles(initialFiles);
  }, [initialFiles, setFiles]);

  useEffect(() => {
    if (userMenuOpen) {
      function handler(e: MouseEvent) {
        if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
          setUserMenuOpen(false);
        }
      }
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [userMenuOpen]);

  useEffect(() => {
    if (isMobile && activeTabId) {
      setMobileTab("editor");
    }
  }, [activeTabId, isMobile]);

  const saveCurrentFile = async () => {
    const file = getActiveFile();
    if (!file) return;
    setIsSaving(true);
    try {
      await fetch(`/api/projects/${project.id}/files/${file.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: file.content }),
      });
      useEditorStore.getState().markTabDirty(file.id, false);
    } catch (err) {
      console.error(err);
    }
    setIsSaving(false);
  };

  const handleRun = () => {
    const file = getActiveFile();
    if (!file) return;
    if (!["javascript", "typescript", "python"].includes(file.language)) {
      alert(`Cannot run ${file.language} files directly.`);
      return;
    }
    if (isMobile) {
      setMobileTab("terminal");
    } else if (!isTerminalOpen) {
      toggleTerminal();
    }
    triggerRun();
  };

  const activeFile = getActiveFile();
  const language =
    project.language.charAt(0).toUpperCase() + project.language.slice(1);
  const userInitial =
    session?.user?.name?.[0]?.toUpperCase() ??
    session?.user?.email?.[0]?.toUpperCase() ??
    "U";

  // ── MOBILE LAYOUT ──────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className="flex flex-col bg-[#1e1e1e] overflow-hidden" style={{ height: "100dvh" }}>
        {/* Mobile Header */}
        <div
          className="flex items-center px-3 gap-2 shrink-0 bg-[#252526] border-b border-[#3e3e3e]"
          style={{ height: 48 }}
        >
          <Link href="/dashboard" className="flex items-center gap-1.5 shrink-0">
            <CogentMark size={20} />
          </Link>
          <div className="h-4 w-px bg-[#3e3e3e]" />
          <span className="text-sm text-gray-300 truncate flex-1 min-w-0 font-medium">
            {project.name}
          </span>

          <button
            onClick={saveCurrentFile}
            disabled={isSaving}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#3e3e3e] hover:bg-[#4c4c4c] disabled:opacity-50 text-gray-300 rounded-md transition-colors shrink-0"
          >
            <Save className="w-3 h-3" />
            {isSaving ? "..." : "Save"}
          </button>

          <button
            onClick={handleRun}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-green-700 hover:bg-green-600 text-white rounded-md transition-colors shrink-0"
          >
            <Play className="w-3 h-3" />
            Run
          </button>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white font-bold shrink-0"
              style={{ background: "#f26207" }}
            >
              {userInitial}
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 top-9 w-40 bg-[#2d2d2d] border border-[#3e3e3e] rounded-lg shadow-2xl py-1 z-50">
                <Link
                  href="/dashboard"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-[#094771] hover:text-white"
                >
                  <Home className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-[#3e3e3e] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Panel */}
        <div className="flex-1 overflow-hidden min-h-0">
          {mobileTab === "files" && (
            <FileTree projectId={project.id} projectName={project.name} />
          )}
          {mobileTab === "editor" && (
            <div className="flex flex-col h-full">
              <EditorTabs />
              <div className="flex-1 min-h-0">
                <CodeEditor projectId={project.id} isMobile />
              </div>
            </div>
          )}
          {mobileTab === "terminal" && (
            <TerminalPanel projectId={project.id} />
          )}
          {mobileTab === "ai" && <AIChatPanel />}
        </div>

        {/* Mobile Bottom Navigation */}
        <div
          className="shrink-0 bg-[#1f1f1f] border-t border-[#3e3e3e] flex items-center"
          style={{ height: 56 }}
        >
          {(
            [
              { id: "files" as MobileTab, icon: FolderOpen, label: "Explorer" },
              { id: "editor" as MobileTab, icon: Code2, label: "Editor" },
              { id: "terminal" as MobileTab, icon: TerminalIcon, label: "Terminal" },
              { id: "ai" as MobileTab, icon: Bot, label: "AI" },
            ] as const
          ).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setMobileTab(id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-1 transition-colors"
              style={{ color: mobileTab === id ? "#f26207" : "#6b7280" }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
              {mobileTab === id && (
                <span
                  className="absolute bottom-0 rounded-t-full"
                  style={{
                    width: 24,
                    height: 2,
                    background: "#f26207",
                    position: "static",
                    display: "block",
                    marginTop: -2,
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── DESKTOP LAYOUT ─────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] overflow-hidden">
      {/* Toolbar */}
      <div className="h-10 bg-[#1f1f1f] border-b border-[#3e3e3e] flex items-center px-3 gap-2 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 shrink-0 group"
        >
          <CogentMark size={22} />
          <span
            className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors"
            style={{ letterSpacing: "-0.02em" }}
          >
            Cogent
          </span>
        </Link>

        <ChevronRight className="w-3.5 h-3.5 text-gray-600 shrink-0" />
        <span className="text-sm text-gray-400 truncate max-w-[200px]">
          {project.name}
        </span>

        <div className="flex-1" />

        <button
          onClick={handleRun}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-green-700 hover:bg-green-600 text-white rounded-md transition-colors"
        >
          <Play className="w-3 h-3" />
          Run
        </button>

        <button
          onClick={saveCurrentFile}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-[#3e3e3e] hover:bg-[#4c4c4c] disabled:opacity-50 text-gray-300 hover:text-white rounded-md transition-colors"
        >
          <Save className="w-3 h-3" />
          {isSaving ? "Saving…" : "Save"}
        </button>

        <div className="h-4 w-px bg-[#3e3e3e] mx-0.5" />

        <button
          onClick={toggleTerminal}
          title="Toggle Terminal  (Ctrl+`)"
          className={`p-1.5 rounded-md transition-colors ${
            isTerminalOpen
              ? "bg-[#3e3e3e] text-white"
              : "text-gray-500 hover:text-white hover:bg-[#3e3e3e]"
          }`}
        >
          <TerminalIcon className="w-4 h-4" />
        </button>

        <button
          onClick={toggleAIPanel}
          title="Toggle AI Panel"
          className={`p-1.5 rounded-md transition-colors ${
            isAIPanelOpen
              ? "bg-[#3e3e3e] text-blue-400"
              : "text-gray-500 hover:text-white hover:bg-[#3e3e3e]"
          }`}
        >
          <Bot className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-[#3e3e3e] mx-0.5" />

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white font-bold"
            style={{ background: "#f26207" }}
          >
            {userInitial}
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 top-9 w-48 bg-[#2d2d2d] border border-[#454545] rounded-lg shadow-2xl py-1 z-50">
              <div className="px-3 py-2 border-b border-[#3e3e3e]">
                <p className="text-xs font-medium text-gray-300 truncate">
                  {session?.user?.name ?? "User"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {session?.user?.email}
                </p>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-[#094771] hover:text-white transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                Dashboard
              </Link>
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-[#3e3e3e] hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Activity Bar */}
        <div className="w-12 bg-[#252526] border-r border-[#3e3e3e] flex flex-col items-center py-2 gap-1 shrink-0">
          <button
            onClick={toggleSidebar}
            title="Explorer"
            className={`w-9 h-9 flex items-center justify-center rounded-md transition-colors ${
              isSidebarOpen
                ? "bg-[#3e3e3e] text-white"
                : "text-gray-500 hover:text-white hover:bg-[#2e2e2e]"
            }`}
          >
            <FolderOpen className="w-5 h-5" />
          </button>

          <button
            onClick={toggleAIPanel}
            title="AI Assistant"
            className={`w-9 h-9 flex items-center justify-center rounded-md transition-colors ${
              isAIPanelOpen
                ? "text-blue-400 bg-[#3e3e3e]"
                : "text-gray-500 hover:text-white hover:bg-[#2e2e2e]"
            }`}
          >
            <Bot className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          <Link
            href="/dashboard"
            title="Dashboard"
            className="w-9 h-9 flex items-center justify-center rounded-md text-gray-500 hover:text-white hover:bg-[#2e2e2e] transition-colors"
          >
            <Home className="w-5 h-5" />
          </Link>
        </div>

        {/* Sidebar */}
        {isSidebarOpen && (
          <>
            <div
              style={{ width: sidebarWidth }}
              className="shrink-0 flex flex-col min-h-0 bg-[#252526] overflow-hidden"
            >
              <FileTree projectId={project.id} projectName={project.name} />
            </div>
            <div
              className="w-[3px] shrink-0 cursor-ew-resize bg-transparent hover:bg-[#007acc] transition-colors group"
              onMouseDown={(e) =>
                startDrag(e, "h", sidebarWidth, 150, 600, setSidebarWidth)
              }
            />
          </>
        )}

        {/* Main Editor Area */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
          <EditorTabs />

          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Editor + Terminal column */}
            <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
              <div className="flex-1 min-h-0 overflow-hidden">
                <CodeEditor projectId={project.id} />
              </div>

              {isTerminalOpen && (
                <>
                  <div
                    className="h-[3px] shrink-0 cursor-ns-resize bg-transparent hover:bg-[#007acc] transition-colors"
                    onMouseDown={(e) =>
                      startDrag(e, "v", terminalHeight, 80, 600, setTerminalHeight, true)
                    }
                  />
                  <div
                    style={{ height: terminalHeight }}
                    className="shrink-0 border-t border-[#3e3e3e] overflow-hidden"
                  >
                    <TerminalPanel projectId={project.id} />
                  </div>
                </>
              )}
            </div>

            {/* AI Panel */}
            {isAIPanelOpen && (
              <>
                <div
                  className="w-[3px] shrink-0 cursor-ew-resize bg-transparent hover:bg-[#007acc] transition-colors"
                  onMouseDown={(e) =>
                    startDrag(e, "h", aiWidth, 200, 600, setAiWidth, true)
                  }
                />
                <div
                  style={{ width: aiWidth }}
                  className="shrink-0 border-l border-[#3e3e3e] overflow-hidden"
                >
                  <AIChatPanel />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div
        className="flex items-center px-3 gap-4 shrink-0"
        style={{ height: 24, background: "#007acc" }}
      >
        <span className="text-xs text-white/90 font-medium">{language}</span>
        {activeFile && (
          <>
            <span className="text-xs text-white/60">·</span>
            <span className="text-xs text-white/75">{activeFile.name}</span>
          </>
        )}
        <div className="flex-1" />
        <span className="text-xs text-white/60">Cogent IDE</span>
      </div>
    </div>
  );
}
