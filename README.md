# Quick

**Quick** is an intelligent workspace that helps businesses and individuals automate their work and own their queries. It combines a modern SaaS-style dashboard with an AI assistant for email drafting, meeting summaries, task planning, research, document review, and real-time voice interaction.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | [TanStack Start](https://tanstack.com/start) v1 (React 19 + Vite 7) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| State & Data | TanStack Query (React Query) |
| Backend / Auth | Supabase (PostgreSQL + Auth) |
| AI / LLM | Lovable AI Gateway (Gemini 3 Flash) |
| Package Manager | Bun |
| Deployment Target | Cloudflare Workers (edge runtime) |

## Features

- **AI Chat Assistant** — Streaming multi-turn conversations with markdown support, editable messages, and persistent thread history.
- **Floating Chatbot** — Always-on assistant button available on every page, with voice input.
- **Voice Bot** — Continuous hands-free speech-to-text and text-to-speech replies for users with language or typing difficulties.
- **Email Assistant** — Draft and refine emails in your voice with a "review before sending" reminder.
- **Meetings** — Summarize notes, extract decisions, and surface action items.
- **Tasks** — Plan tasks with realistic due dates using structured AI prompts.
- **Research** — Ask questions and receive cited, structured answers.
- **Documents** — Upload or paste text for AI feedback and analysis.
- **Dashboard & Settings** — Modern sidebar workspace with a dashboard overview, settings page (theme, accessibility, voice, account), and a responsible-AI panel.
- **Dark / Light Mode** — One-click theme toggle in the navbar, sidebar, and Settings; respects system preference on first visit and persists per browser.
- **SEO-ready** — Per-route titles & meta tags, `public/robots.txt`, and `public/sitemap.xml` so search engines index the marketing site cleanly while the authenticated app is excluded.
- **Accessible UI** — Semantic landmarks, ARIA labels on icon-only controls, keyboard-friendly focus rings, and high-contrast tokens that work in both themes.



## Prerequisites

- [Bun](https://bun.sh) >= 1.0
- A [Supabase](https://supabase.com) project
- A [Lovable](https://lovable.dev) project with AI Gateway enabled

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd quick
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the project root and fill in the values from your Supabase project settings and Lovable Cloud dashboard.

```env
# Supabase (required)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-anon-key>
SUPABASE_PROJECT_ID=<your-project-id>

# Client-visible Supabase vars (Vite prefix)
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-anon-key>
VITE_SUPABASE_PROJECT_ID=<your-project-id>

# Lovable AI Gateway (required for chat)
LOVABLE_API_KEY=<your-lovable-api-key>
```

> **Note:** `LOVABLE_API_KEY` is auto-provisioned by Lovable Cloud. If it is missing, generate it from your project dashboard.

### 4. Run database migrations

Apply the included Supabase migration to create the `threads` and `messages` tables with Row Level Security (RLS):

```bash
# Using the Supabase CLI
supabase migration up
```

Or execute the SQL in `supabase/migrations/` directly from the Supabase SQL Editor.

### 5. Configure Google OAuth (optional)

If you want Google sign-in, enable the Google provider in your Supabase Auth settings and configure the OAuth redirect URI in the Lovable Cloud dashboard.

## Development

Start the local dev server:

```bash
bun run dev
```

The app will be available at `http://localhost:3000` (or the port printed in the terminal).

## Building

```bash
bun run build
```

This produces a production bundle targeting Cloudflare Workers. The build output is handled automatically by the TanStack Start + Nitro pipeline.

## Environment Variables Reference

| Variable | Scope | Description |
|----------|-------|-------------|
| `SUPABASE_URL` | Server | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server / Client | Supabase anon key (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Supabase service role key (admin access, **never expose to client**) |
| `SUPABASE_DB_URL` | Server | Direct PostgreSQL connection string |
| `SUPABASE_PROJECT_ID` | Server | Supabase project identifier |
| `VITE_SUPABASE_URL` | Client | Same as `SUPABASE_URL`, exposed to browser |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Client | Same as `SUPABASE_PUBLISHABLE_KEY`, exposed to browser |
| `VITE_SUPABASE_PROJECT_ID` | Client | Same as `SUPABASE_PROJECT_ID`, exposed to browser |
| `LOVABLE_API_KEY` | Server | Lovable AI Gateway key for chat completions |
| `NODE_ENV` | Server | `development` or `production` |

## Project Structure

```text
src/
  components/       # Reusable UI components (shadcn/ui + custom)
  hooks/            # React hooks (e.g., use-voice.ts)
  integrations/     # Supabase & Lovable auth clients
  lib/              # Server functions, AI gateway, utils
  routes/           # TanStack Start file-based routes
    __root.tsx      # Root layout (head, providers, auth listener)
    index.tsx       # Marketing landing page
    auth.tsx        # Login / sign-up page
    api/chat.ts     # Streaming AI chat endpoint
    _authenticated/ # Protected app routes (dashboard)
      app.tsx         # Dashboard shell with sidebar
      app.index.tsx   # Dashboard home
      app.chat.index.tsx    # New chat
      app.chat.$threadId.tsx # Existing chat thread
      app.email.tsx   # Email assistant module
      app.meetings.tsx# Meeting assistant module
      app.tasks.tsx   # Task planner module
      app.research.tsx# Research module
      app.documents.tsx# Document review module
  styles.css        # Tailwind CSS v4 theme & design tokens
  router.tsx        # Router bootstrap with QueryClient
  start.ts          # TanStack Start instance (middleware)
  server.ts         # SSR error wrapper
supabase/
  migrations/       # Database schema & RLS policies
```

## Deployment

This project is designed to be deployed through the **Lovable platform**, which handles the Cloudflare Workers build and publish pipeline automatically.

### Deploy via Lovable

1. Push your code to the connected GitHub repository.
2. In the Lovable editor, click **Publish** (top right).
3. Lovable builds and deploys the app to your `.lovable.app` domain.

### Self-Hosting

If you want to deploy outside of Lovable, the codebase uses standard open-source technologies. You will need to:

- Supply all environment variables listed above in your hosting environment.
- Run the Supabase migrations against your database.
- Configure your build pipeline to output a Cloudflare Worker (Nitro preset) or adapt `vite.config.ts` for your target platform.

For detailed self-hosting guidance, see the [Lovable docs](https://docs.lovable.dev/tips-tricks/self-hosting).

## Browser Support

- Chrome / Edge / Firefox / Safari (latest 2 versions)
- Voice features require a browser with **Web Speech API** support (Chrome/Edge recommended).

## License

Private / All rights reserved.
