"use client";

import { useEditorStore } from "@/store/editorStore";
import { X } from "lucide-react";
import { getFileIcon } from "@/lib/utils";

export default function EditorTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab, files } = useEditorStore();

  if (tabs.length === 0) {
    return (
      <div className="h-9 bg-[#252526] border-b border-[#3e3e3e] flex items-center px-4">
        <span className="text-xs text-gray-500">No files open</span>
      </div>
    );
  }

  return (
    <div className="h-9 bg-[#252526] border-b border-[#3e3e3e] flex items-center overflow-x-auto scrollbar-none">
      {tabs.map((tab) => {
        const file = files.find((f) => f.id === tab.fileId);
        const isActive = tab.fileId === activeTabId;
        return (
          <div
            key={tab.fileId}
            onClick={() => setActiveTab(tab.fileId)}
            className={`h-full flex items-center gap-1.5 px-3 cursor-pointer border-r border-[#3e3e3e] text-sm min-w-0 group shrink-0 ${
              isActive
                ? "bg-[#1e1e1e] text-white border-t-2 border-t-blue-400"
                : "bg-[#2d2d2d] text-gray-400 hover:text-gray-200 hover:bg-[#2a2a2a]"
            }`}
          >
            <span className="text-xs">{getFileIcon(tab.fileName)}</span>
            <span className="max-w-[120px] truncate">{tab.fileName}</span>
            {tab.isDirty && (
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.fileId);
              }}
              className={`p-0.5 rounded transition-colors shrink-0 ${
                isActive
                  ? "text-gray-400 hover:text-white hover:bg-[#3e3e3e]"
                  : "text-transparent group-hover:text-gray-400 hover:text-white hover:bg-[#3e3e3e]"
              }`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
      {/* unused but keeps TS happy */}
      <span className="hidden">{files.length}</span>
    </div>
  );
}
