"use client";

import { useEffect, useRef, useCallback } from "react";
import Editor, { OnMount, Monaco } from "@monaco-editor/react";
import { useEditorStore } from "@/store/editorStore";
import { FileCode } from "lucide-react";
import type * as MonacoType from "monaco-editor";

interface CodeEditorProps {
  projectId: string;
  isMobile?: boolean;
}

export default function CodeEditor({ projectId, isMobile = false }: CodeEditorProps) {
  const { getActiveFile, updateFileContent, markTabDirty } = useEditorStore();
  const editorRef = useRef<MonacoType.editor.IStandaloneCodeEditor | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeFile = getActiveFile();

  const saveFile = useCallback(
    async (fileId: string, content: string) => {
      try {
        await fetch(`/api/projects/${projectId}/files/${fileId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });
        markTabDirty(fileId, false);
      } catch (err) {
        console.error("Save failed:", err);
      }
    },
    [projectId, markTabDirty]
  );

  const handleEditorMount: OnMount = (editor, monaco: Monaco) => {
    editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      const file = useEditorStore.getState().getActiveFile();
      if (file) saveFile(file.id, editor.getValue());
    });
  };

  const handleChange = (value: string | undefined) => {
    if (!activeFile || value === undefined) return;
    updateFileContent(activeFile.id, value);
    markTabDirty(activeFile.id, true);

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveFile(activeFile.id, value);
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  if (!activeFile) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1e1e1e] text-gray-500 flex-col gap-3 h-full">
        <FileCode className="w-16 h-16 opacity-20" />
        <p className="text-sm">Open a file from the sidebar to start editing</p>
        <p className="text-xs opacity-60">or create a new file with the + button</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden">
      <Editor
        height="100%"
        language={activeFile.language || "plaintext"}
        value={activeFile.content}
        onChange={handleChange}
        onMount={handleEditorMount}
        theme="vs-dark"
        options={{
          fontSize: isMobile ? 13 : 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
          fontLigatures: true,
          minimap: { enabled: !isMobile },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          lineNumbers: "on",
          glyphMargin: !isMobile,
          folding: true,
          renderLineHighlight: "all",
          cursorBlinking: "phase",
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          bracketPairColorization: { enabled: true },
          formatOnPaste: true,
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: "on",
          quickSuggestions: { other: true, comments: false, strings: false },
          parameterHints: { enabled: true },
          padding: { top: 8, bottom: 8 },
          scrollbar: {
            vertical: "auto",
            horizontal: "auto",
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          },
        }}
      />
    </div>
  );
}
