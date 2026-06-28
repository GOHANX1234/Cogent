# Cogent — Online Code Editor

A full-featured browser-based IDE built with Next.js, similar to Replit.

## Features

- **Monaco Editor** — VS Code's editor engine with syntax highlighting, IntelliSense, and multi-language support
- **AI Vibe Coder** — Groq LLaMA 3.3 powered chat assistant to generate, debug, and explain code
- **Built-in Terminal** — Run JavaScript and Python code with real output
- **File Tree** — Create, rename, delete files with right-click context menu
- **Project Management** — Multiple projects with autosave and tabbed editing
- **Authentication** — Email/password signup and login via NextAuth v5
- **Real-time Collaboration** — Yjs-powered (ready to extend)

## Tech Stack

- **Next.js 16** (App Router, React Server Components)
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (Button, Card, Input, Label, Badge, Separator)
- **Monaco Editor** (`@monaco-editor/react`)
- **xterm.js** (terminal UI)
- **NextAuth v5 beta** (authentication)
- **Prisma v5 + PostgreSQL** (database)
- **Zustand** (editor state)
- **Groq SDK** (AI chat — llama-3.3-70b-versatile)
- **Lucide React** (icons)

## Project Structure

```
src/
  app/
    page.tsx                    # Landing page
    layout.tsx                  # Root layout with SessionProvider
    dashboard/                  # Projects dashboard
    editor/[projectId]/         # Main editor page
    (auth)/login|register/      # Auth pages
    api/
      auth/[...nextauth]/       # NextAuth handler
      auth/register/            # User registration
      projects/                 # CRUD for projects
      ai/chat/                  # Groq streaming chat
      run/                      # Code execution (JS/Python)
  components/
    Editor/CodeEditor.tsx       # Monaco editor component
    Editor/EditorTabs.tsx       # File tabs
    FileTree/FileTree.tsx       # File tree sidebar
    Terminal/TerminalPanel.tsx  # xterm.js terminal with Run button
    AIChat/AIChatPanel.tsx      # Streaming AI chat panel
    Layout/EditorLayout.tsx     # Main IDE layout
    Logo/CogentLogo.tsx         # Cogent brand logo (SVG mark + wordmark)
    Auth/SessionProvider.tsx    # NextAuth session provider
    ui/                         # shadcn/ui components
  lib/
    auth.ts                     # NextAuth config
    db.ts                       # Prisma client singleton
    utils.ts                    # Utilities (cn, file icons)
  store/
    editorStore.ts              # Zustand global editor state
  types/index.ts                # Shared TypeScript types
prisma/schema.prisma            # Database schema
```

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string (auto-set by Replit) | Yes |
| `AUTH_SECRET` | Random secret for JWT signing | Yes |
| `AUTH_URL` | Public URL for NextAuth callbacks | Yes |
| `GROQ_API_KEY` | Groq API key for AI chat (llama-3.3-70b-versatile) | Yes (for AI) |

## User Preferences

- Dark theme IDE aesthetic (VS Code style)
- Monaco Editor with JetBrains Mono / Fira Code font
- Orange accent color (#f26207) — warm cream (#f0ebe3) landing page
- Brand name: **Cogent** (renamed from CodeIDE)
