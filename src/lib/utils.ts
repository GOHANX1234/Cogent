import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFileIcon(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const icons: Record<string, string> = {
    ts: "🟦", tsx: "⚛️", js: "🟨", jsx: "⚛️",
    py: "🐍", html: "🌐", css: "🎨", scss: "🎨",
    json: "📋", md: "📝", txt: "📄", sh: "⚙️",
    rs: "🦀", go: "🐹", java: "☕", cpp: "⚙️",
    c: "⚙️", rb: "💎", php: "🐘", sql: "🗃️",
    yaml: "⚙️", yml: "⚙️", toml: "⚙️", env: "🔒",
    svg: "🖼️", png: "🖼️", jpg: "🖼️", gif: "🖼️",
  };
  return icons[ext ?? ""] ?? "📄";
}

export function getLanguageFromExtension(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const langs: Record<string, string> = {
    js: "javascript", jsx: "javascript",
    ts: "typescript", tsx: "typescript",
    py: "python", html: "html", css: "css",
    scss: "css", json: "json", md: "markdown",
    sql: "sql", sh: "shell", rb: "ruby",
    go: "go", rs: "rust", java: "java",
    cpp: "cpp", c: "c", php: "php",
  };
  return langs[ext ?? ""] ?? "plaintext";
}
