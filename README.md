# UIGen

> AI-powered React component generator with live preview, virtual file system, and Monaco code editor.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748)

## Overview

UIGen lets users describe React components in a chat interface, preview them live with hot reload, and inspect or edit the generated code in an in-browser Monaco editor—backed by a virtual file system so no generated files are written to disk.

## Key Features

- AI-powered React component generation using Claude (`@ai-sdk/anthropic`)
- Live preview with hot reload
- Virtual file system (no files written to disk)
- Monaco code editor with syntax highlighting
- Component persistence for registered users (Prisma + SQLite)
- Fallback static code mode when no `ANTHROPIC_API_KEY` is configured

## Tech Stack

- **Framework:** Next.js 15, React 19, TypeScript
- **AI:** Vercel AI SDK (`ai`), `@ai-sdk/anthropic`
- **Editor & Preview:** `@monaco-editor/react`, `@babel/standalone`
- **UI & Styling:** Tailwind CSS v4, Radix UI, `lucide-react`
- **Database & Auth:** Prisma, `bcrypt`, `jose`
- **Testing:** Vitest, Testing Library

## Architecture / Workflow

```text
User Prompt → Chat UI → /api/chat (Claude / Static Fallback) → Virtual File System → Live Preview + Monaco Editor
```

## Installation & Setup

Prerequisites: Node.js 18+ and npm.

```bash
npm run setup
npm run dev
```

`npm run setup` installs dependencies, generates the Prisma client, and runs database migrations. Open `http://localhost:3000`.

## Environment Variables

Optional `.env`:
- `ANTHROPIC_API_KEY` — Anthropic API key for Claude component generation. Without it, UIGen runs in static fallback mode.

## Usage Examples

1. Sign up or continue as an anonymous user.
2. Describe the React component you want to create in the chat.
3. View the generated component in the real-time preview.
4. Switch to Code view to inspect and edit files, or iterate via chat.

## Roadmap

- [ ] Additional component export formats

## License & Contributing

Contributions and issues are welcome via pull requests.
