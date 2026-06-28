"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { WebLinksAddon } from "xterm-addon-web-links";
import "xterm/css/xterm.css";
import { useEditorStore } from "@/store/editorStore";
import { Play, Trash2 } from "lucide-react";

interface TerminalPanelProps {
  projectId: string;
}

export default function TerminalPanel({ projectId }: TerminalPanelProps) {
  const termRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const initedRef = useRef(false);
  const pendingRunRef = useRef(false);
  const prevRunTrigger = useRef(0);
  const [isRunning, setIsRunning] = useState(false);

  const { getActiveFile, runTrigger } = useEditorStore();

  const runCode = useCallback(async () => {
    const file = getActiveFile();
    const term = xtermRef.current;
    if (!file || !term || isRunning) return;

    const runnable = ["javascript", "typescript", "python"];
    if (!runnable.includes(file.language)) {
      term.writeln(`\r\n\x1b[33m⚠ Cannot run ${file.language} files directly\x1b[0m`);
      return;
    }

    setIsRunning(true);
    term.writeln(`\r\n\x1b[90m$ Running ${file.name}...\x1b[0m`);

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: file.content, language: file.language }),
      });
      const data = await res.json();

      if (data.output) {
        data.output.split("\n").forEach((line: string) => {
          term.writeln(`\r${line}`);
        });
      }
      if (data.error) {
        term.writeln(`\r\x1b[31m${data.error}\x1b[0m`);
      }

      term.writeln(`\r\x1b[90m─────────────────────────────────\x1b[0m`);
      term.writeln(`\r\x1b[90m✓ Process exited\x1b[0m`);
    } catch (err) {
      term.writeln(`\r\x1b[31mFailed to run: ${err}\x1b[0m`);
    }

    setIsRunning(false);
  }, [getActiveFile, isRunning]);

  useEffect(() => {
    if (runTrigger > prevRunTrigger.current) {
      prevRunTrigger.current = runTrigger;
      if (xtermRef.current && initedRef.current) {
        runCode();
      } else {
        pendingRunRef.current = true;
      }
    }
  }, [runTrigger, runCode]);

  useEffect(() => {
    let rafId: number;
    let disposed = false;

    const init = () => {
      const el = termRef.current;
      if (!el || initedRef.current || disposed) return;

      if (el.offsetHeight === 0 || el.offsetWidth === 0) {
        rafId = requestAnimationFrame(init);
        return;
      }

      initedRef.current = true;

      const term = new XTerm({
        theme: {
          background: "#1a1a1a",
          foreground: "#d4d4d4",
          cursor: "#d4d4d4",
          selectionBackground: "#264f78",
          black: "#1e1e1e",
          red: "#f44747",
          green: "#6a9955",
          yellow: "#d7ba7d",
          blue: "#569cd6",
          magenta: "#c586c0",
          cyan: "#4ec9b0",
          white: "#d4d4d4",
          brightBlack: "#808080",
          brightRed: "#f44747",
          brightGreen: "#b5cea8",
          brightYellow: "#dcdcaa",
          brightBlue: "#9cdcfe",
          brightMagenta: "#c586c0",
          brightCyan: "#4ec9b0",
          brightWhite: "#ffffff",
        },
        fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace",
        fontSize: 13,
        lineHeight: 1.5,
        cursorBlink: true,
        cursorStyle: "bar",
        scrollback: 2000,
        allowProposedApi: true,
      });

      const fitAddon = new FitAddon();
      const webLinksAddon = new WebLinksAddon();

      term.loadAddon(fitAddon);
      term.loadAddon(webLinksAddon);
      term.open(el);

      try { fitAddon.fit(); } catch {}

      xtermRef.current = term;
      fitAddonRef.current = fitAddon;

      term.writeln("\x1b[1;38;5;208m  Cogent Terminal\x1b[0m");
      term.writeln("\x1b[90m  Select a file and click ▶ Run (or use the toolbar)\x1b[0m");
      term.writeln("");

      const observer = new ResizeObserver(() => {
        try { fitAddon.fit(); } catch {}
      });
      observer.observe(el);
      observerRef.current = observer;

      if (pendingRunRef.current) {
        pendingRunRef.current = false;
        setTimeout(() => {
          const file = getActiveFile();
          const runnable = ["javascript", "typescript", "python"];
          if (file && runnable.includes(file.language)) {
            runCode();
          }
        }, 150);
      }
    };

    rafId = requestAnimationFrame(init);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (xtermRef.current) {
        xtermRef.current.dispose();
        xtermRef.current = null;
      }
      initedRef.current = false;
    };
  }, []);

  const clearTerminal = () => {
    const term = xtermRef.current;
    if (!term) return;
    term.clear();
    term.writeln("\x1b[1;38;5;208m  Cogent Terminal\x1b[0m");
    term.writeln("\x1b[90m  Select a file and click ▶ Run (or use the toolbar)\x1b[0m");
    term.writeln("");
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a]">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#3e3e3e] bg-[#252526] shrink-0">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Terminal
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-green-700 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition-colors"
          >
            <Play className="w-3 h-3" />
            {isRunning ? "Running…" : "Run"}
          </button>
          <button
            onClick={clearTerminal}
            className="p-1.5 text-gray-500 hover:text-white hover:bg-[#3e3e3e] rounded transition-colors"
            title="Clear terminal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div
        ref={termRef}
        className="flex-1 overflow-hidden min-h-0"
        style={{ padding: "4px 4px 0" }}
      />
    </div>
  );
}
