# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in natural language, Claude generates them, and they render in a sandboxed iframe with a code editor.

## Commands

```bash
npm run dev          # Start dev server (Next.js + Turbopack)
npm run build        # Production build
npm test             # Run tests (vitest)
npx vitest run src/components/chat  # Run tests for a specific directory
npm run setup        # Install deps + generate Prisma client + run migrations
npm run db:reset     # Reset database (destructive)
npx prisma studio    # Browse database
```

## Architecture

**Stack:** Next.js 15 (App Router), React 19, TailwindCSS v4, Prisma (SQLite), Vercel AI SDK, Monaco Editor

### Core Flow

1. User sends a prompt via **ChatInterface** → hits `/api/chat/route.ts`
2. Route reconstructs the **VirtualFileSystem** from serialized state, calls Claude with tool definitions
3. Claude streams responses and invokes tools (`str_replace_editor`, `file_manager`) to create/edit files
4. **FileSystemContext** processes tool calls client-side, updating the virtual FS
5. **jsx-transformer.ts** compiles JSX via Babel standalone, generates import maps with blob URLs, resolves third-party packages via esm.sh CDN
6. **PreviewFrame** renders the compiled component in a sandboxed iframe

### Key Abstractions

- **VirtualFileSystem** (`src/lib/file-system.ts`): In-memory file tree with CRUD operations and text editor operations (view, replace, insert). Serializable for DB persistence.
- **FileSystemContext** (`src/lib/contexts/file-system-context.tsx`): React context wrapping VirtualFileSystem, processes AI tool calls, provides `useFileSystem()` hook.
- **ChatContext** (`src/lib/contexts/chat-context.tsx`): Wraps Vercel AI SDK's `useChat()`, delegates tool calls to FileSystemContext, tracks anonymous work.
- **Provider** (`src/lib/provider.ts`): Returns Claude Haiku 4.5 when API key is set, otherwise a MockLanguageModel that generates demo components.

### AI Tools

- `str_replace_editor`: View/Create/Replace/Insert file content (defined in `src/lib/tools/str-replace.ts`)
- `file_manager`: Rename/Delete files and directories (defined in `src/lib/tools/file-manager.ts`)

### Generated Component Conventions

The system prompt instructs Claude to:
- Use `/App.jsx` as the entry point
- Use `@/` import alias for local files (resolved to root by the transformer)
- Style with Tailwind CSS classes (not inline styles)
- Use JSX only (no HTML files)

Entry point resolution order: `/App.jsx` → `/App.tsx` → `/index.jsx` → `/src/App.jsx`

### Layout

Split-pane UI (`react-resizable-panels`): Chat panel (left, 35%) + Preview/Code panel (right). Code view splits into FileTree (30%) and Monaco editor (70%).

## Path Alias

`@/*` maps to `./src/*` (in TypeScript and Next.js). Inside the virtual FS, `@/` maps to root `/`.

## Auth

JWT sessions via `jose`, stored in HTTP-only cookies. Auth logic in `src/lib/auth.ts`, server actions in `src/actions/index.ts`, middleware protects routes.

## Database

SQLite via Prisma. Schema in `prisma/schema.prisma`. Projects store chat messages and file system state as JSON strings.

## UI Components

shadcn/ui (new-york style) in `src/components/ui/`. Add new components via `npx shadcn@latest add <component>`.

## Testing

Vitest + React Testing Library, JSDOM environment. Tests colocated in `__tests__/` directories next to their components.
