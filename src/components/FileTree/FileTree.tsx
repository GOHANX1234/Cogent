"use client";

import { useState, useRef } from "react";
import { useEditorStore } from "@/store/editorStore";
import type { FileNode } from "@/types";
import { FileIcon, FolderIcon } from "./FileIcon";
import { Plus, Trash2, Edit3, Check, X } from "lucide-react";

interface FileTreeProps {
  projectId: string;
  projectName: string;
}

export default function FileTree({ projectId, projectName }: FileTreeProps) {
  const { files, openTab, removeFile, addFile, updateFileName } = useEditorStore();
  const [newFileName, setNewFileName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [contextMenu, setContextMenu] = useState<{
    fileId: string;
    x: number;
    y: number;
  } | null>(null);
  const newFileRef = useRef<HTMLInputElement>(null);

  const createFile = async () => {
    if (!newFileName.trim()) {
      setIsCreating(false);
      return;
    }
    const name = newFileName.trim();
    const path = `/${name}`;
    try {
      const res = await fetch(`/api/projects/${projectId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, path, content: "" }),
      });
      if (res.ok) {
        const file = await res.json();
        addFile(file);
        openTab(file);
      }
    } catch (err) {
      console.error(err);
    }
    setNewFileName("");
    setIsCreating(false);
  };

  const deleteFile = async (file: FileNode) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/files/${file.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        removeFile(file.id);
        useEditorStore.getState().closeTab(file.id);
      }
    } catch (err) {
      console.error(err);
    }
    setContextMenu(null);
  };

  const renameFile = async (file: FileNode) => {
    if (!editName.trim() || editName === file.name) {
      setEditingId(null);
      return;
    }
    const name = editName.trim();
    const path = `/${name}`;
    try {
      const res = await fetch(`/api/projects/${projectId}/files/${file.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, path }),
      });
      if (res.ok) updateFileName(file.id, name, path);
    } catch (err) {
      console.error(err);
    }
    setEditingId(null);
  };

  return (
    <div
      className="flex flex-col h-full select-none"
      style={{ background: "#252526" }}
      onClick={() => setContextMenu(null)}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 shrink-0"
        style={{
          height: 36,
          borderBottom: "1px solid #3e3e3e",
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <FolderIcon open size={14} />
          <span
            className="text-xs font-semibold uppercase tracking-widest truncate"
            style={{ color: "#bbb", letterSpacing: "0.08em", fontSize: 10 }}
            title={projectName}
          >
            {projectName}
          </span>
        </div>
        <button
          onClick={() => {
            setIsCreating(true);
            setTimeout(() => newFileRef.current?.focus(), 50);
          }}
          className="flex items-center justify-center rounded transition-colors"
          style={{ width: 22, height: 22, color: "#8b8b8b" }}
          title="New file"
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.background = "#2e2e2e";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#8b8b8b";
            e.currentTarget.style.background = "transparent";
          }}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-1">
        {files.map((file) => (
          <FileRow
            key={file.id}
            file={file}
            isEditing={editingId === file.id}
            editName={editName}
            onOpen={() => openTab(file)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu({ fileId: file.id, x: e.clientX, y: e.clientY });
            }}
            onStartEdit={() => {
              setEditingId(file.id);
              setEditName(file.name);
            }}
            onEditChange={setEditName}
            onEditCommit={() => renameFile(file)}
            onEditCancel={() => setEditingId(null)}
            onDelete={() => deleteFile(file)}
          />
        ))}

        {isCreating && (
          <div className="flex items-center gap-2 px-3 py-1">
            <FileIcon name="newfile.txt" size={14} />
            <input
              ref={newFileRef}
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") createFile();
                if (e.key === "Escape") {
                  setIsCreating(false);
                  setNewFileName("");
                }
              }}
              onBlur={createFile}
              placeholder="filename.js"
              className="flex-1 text-xs px-1.5 py-0.5 rounded outline-none"
              style={{
                background: "#3c3c3c",
                border: "1px solid #007acc",
                color: "#d4d4d4",
              }}
            />
          </div>
        )}

        {files.length === 0 && !isCreating && (
          <div
            className="px-4 py-6 text-center"
            style={{ color: "#6b6b6b", fontSize: 12 }}
          >
            <p>No files yet.</p>
            <p className="mt-1 opacity-70">Click + to create one.</p>
          </div>
        )}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <div
          className="fixed z-50 rounded shadow-xl py-1"
          style={{
            top: contextMenu.y,
            left: contextMenu.x,
            background: "#252526",
            border: "1px solid #454545",
            minWidth: 140,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm transition-colors"
            style={{ color: "#cccccc" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#094771")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            onClick={() => {
              const file = files.find((f) => f.id === contextMenu.fileId);
              if (file) {
                setEditingId(file.id);
                setEditName(file.name);
              }
              setContextMenu(null);
            }}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Rename
          </button>
          <button
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm transition-colors"
            style={{ color: "#f48771" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#5a1d1d")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            onClick={() => {
              const file = files.find((f) => f.id === contextMenu.fileId);
              if (file) deleteFile(file);
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

function FileRow({
  file,
  isEditing,
  editName,
  onOpen,
  onContextMenu,
  onStartEdit,
  onEditChange,
  onEditCommit,
  onEditCancel,
  onDelete,
}: {
  file: FileNode;
  isEditing: boolean;
  editName: string;
  onOpen: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onStartEdit: () => void;
  onEditChange: (v: string) => void;
  onEditCommit: () => void;
  onEditCancel: () => void;
  onDelete: () => void;
}) {
  const activeTabId = useEditorStore((s) => s.activeTabId);
  const isActive = activeTabId === file.id;

  return (
    <div
      className="group flex items-center gap-2 px-3 cursor-pointer relative"
      style={{
        height: 26,
        background: isActive ? "#37373d" : "transparent",
        color: isActive ? "#ffffff" : "#cccccc",
      }}
      onClick={onOpen}
      onContextMenu={onContextMenu}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.background = "#2a2d2e";
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.background = "transparent";
      }}
    >
      {isActive && (
        <div
          className="absolute left-0 top-0 bottom-0 w-0.5"
          style={{ background: "#f26207" }}
        />
      )}

      <FileIcon name={file.name} size={14} />

      {isEditing ? (
        <div
          className="flex items-center gap-1 flex-1"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            autoFocus
            value={editName}
            onChange={(e) => onEditChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onEditCommit();
              if (e.key === "Escape") onEditCancel();
            }}
            className="flex-1 text-xs px-1 rounded outline-none"
            style={{
              background: "#3c3c3c",
              border: "1px solid #007acc",
              color: "#d4d4d4",
            }}
          />
          <button
            onClick={onEditCommit}
            style={{ color: "#4ec9b0" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#73d8c4")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#4ec9b0")}
          >
            <Check className="w-3 h-3" />
          </button>
          <button
            onClick={onEditCancel}
            style={{ color: "#8b8b8b" }}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <>
          <span className="flex-1 text-xs truncate" style={{ fontSize: 13 }}>
            {file.name}
          </span>
          <div className="hidden group-hover:flex items-center gap-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartEdit();
              }}
              className="p-0.5 rounded transition-colors"
              style={{ color: "#8b8b8b" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#8b8b8b")}
              title="Rename"
            >
              <Edit3 className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-0.5 rounded transition-colors"
              style={{ color: "#8b8b8b" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f48771")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#8b8b8b")}
              title="Delete"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
