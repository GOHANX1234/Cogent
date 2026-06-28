export interface FileNode {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  language: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  files?: FileNode[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface EditorTab {
  fileId: string;
  fileName: string;
  filePath: string;
  isDirty: boolean;
}

export type Language =
  | "javascript"
  | "typescript"
  | "python"
  | "html"
  | "css"
  | "json"
  | "markdown"
  | "plaintext";
