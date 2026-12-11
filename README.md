# Demo Agentic Workflows — Austin Local Service Landing Pages & AI Agents

Two high-conversion Next.js (App Router, TypeScript, Tailwind CSS, Framer Motion) landing pages paired with server-side AI intake agents and webhook-ready booking/dispatch routes, managed with **pnpm**.

---

## Quick Navigation

| Project / Resource | Brand & Focus | Key Modules | Quick Links |
| :--- | :--- | :--- | :--- |
| **[`./demo-over-and-above`](./demo-over-and-above)** | **Over And Above Contracting**<br>Austin, TX • 4.6★ Google Rating • Est. 2021 | Dark Slate & Amber Bento UI, **AI Roof Inspection & Quote Agent** (mid-page + floating widget), n8n Webhook Booking | [Project README](./demo-over-and-above/README.md) · [UI Page](./demo-over-and-above/src/components/home-experience.tsx) · [AI Agent](./demo-over-and-above/src/components/roof-ai-agent.tsx) · [`/api/book`](./demo-over-and-above/src/app/api/book/route.ts) · [`/api/chat`](./demo-over-and-above/src/app/api/chat/route.ts) |
| **[`./demo-o2-kool`](./demo-o2-kool)** | **O2 Kool Refrigeration & A/C**<br>Austin, TX • Est. 2015 • 24/7 Fleet | Deep Navy & Cyan-Ice Dual-Stream UI (**Residential HVAC** & **Commercial Refrigeration**), **24/7 AI Emergency Dispatch Agent** | [Project README](./demo-o2-kool/README.md) · [UI Page](./demo-o2-kool/src/components/o2-kool-experience.tsx) · [Dispatch Agent](./demo-o2-kool/src/components/dispatch-ai-agent.tsx) · [`/api/dispatch`](./demo-o2-kool/src/app/api/dispatch/route.ts) · [`/api/chat`](./demo-o2-kool/src/app/api/chat/route.ts) |
| **[`./.agent/skills`](./.agent/skills)** | **Frontend Design Skills** | Curated open-source UI/UX craft guides downloaded from GitHub | [`frontend-design`](./.agent/skills/frontend-design/SKILL.md) · [`impeccable`](./.agent/skills/impeccable/SKILL.md) · [`taste-skill`](./.agent/skills/taste-skill/SKILL.md) |

---

## Repository Tree

```text
Demo-Agentic-Workflows/
├── README.md                              # Repository navigation hub & Vercel deployment guide
├── .env.example                           # Environment variable template (safe to commit)
├── .gitignore                             # Excludes .env*, node_modules, .next, build artifacts
├── .agent/
│   └── skills/
│       ├── frontend-design/SKILL.md       # Anthropic frontend-design skill
│       ├── impeccable/SKILL.md            # Impeccable craft & anti-slop skill
│       └── taste-skill/SKILL.md           # Design taste skill
├── demo-over-and-above/                   # Project 1: Over And Above Contracting
│   ├── README.md                          # Project guide, src index & /api/book schema
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── api/book/route.ts          # Booking confirmation + optional N8N_WEBHOOK_URL POST
│       │   ├── api/chat/route.ts          # Server-only Gemini + deterministic roof parser
│       │   ├── globals.css
│       │   ├── layout.tsx
│       │   └── page.tsx
│       ├── components/
│       │   ├── home-experience.tsx        # Hero, Bento Services, Reviews & Footer
│       │   ├── roof-ai-agent.tsx          # Inline Console + Floating Bottom-Right Widget
│       │   └── ui/                        # SpotlightCard, BorderTrail, GlowEffect, WatermelonStats
│       └── lib/utils.ts
└── demo-o2-kool/                          # Project 2: O2 Kool Refrigeration & A/C
    ├── README.md                          # Project guide, src index & /api/dispatch schema
    ├── .env.example
    ├── package.json
    └── src/
        ├── app/
        │   ├── api/dispatch/route.ts      # 24/7 priority routing + optional N8N_WEBHOOK_URL POST
        │   ├── api/chat/route.ts          # Server-only Gemini + HVAC/Cold-Chain parser
        │   ├── globals.css
        │   ├── layout.tsx
        │   └── page.tsx
        ├── components/
        │   ├── o2-kool-experience.tsx     # Dual-Stream Hero, Bento Grid, Reviews & Footer
        │   ├── dispatch-ai-agent.tsx      # Inline Dispatch Terminal + Floating 24/7 Widget
        │   └── ui/                        # SpotlightCard, BorderTrail, GlowEffect, WatermelonStats
        └── lib/utils.ts
```

---

## Local Quickstart (`pnpm`)

### 1. Configure Environment Variables
Copy `.env.example` to `.env.local` inside the project folder you want to run (secrets are gitignored via `.env*`):

```bash
cp .env.example demo-over-and-above/.env.local
cp .env.example demo-o2-kool/.env.local
```

> **Security:** Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. All AI requests execute strictly inside Next.js server-side Route Handlers (`src/app/api/*`).

### 2. Run Over And Above Contracting
```bash
cd demo-over-and-above
pnpm install
pnpm dev
# Or custom port: pnpm dev --port 3001
```

### 3. Run O2 Kool Refrigeration & A/C
```bash
cd demo-o2-kool
pnpm install
pnpm dev
# Or custom port: pnpm dev --port 3002
```

### 4. Verify Production Builds
```bash
pnpm build
```

---

## Deploy to Vercel (One Project per Folder)

Deploy each directory independently from this single GitHub repository:

| Setting | Project 1: Over And Above | Project 2: O2 Kool |
| :--- | :--- | :--- |
| **Framework Preset** | `Next.js` | `Next.js` |
| **Root Directory** | `demo-over-and-above` | `demo-o2-kool` |
| **Install Command** | `pnpm install` | `pnpm install` |
| **Build Command** | `pnpm build` | `pnpm build` |
| **Required Env Var** | `GEMINI_API_KEY` | `GEMINI_API_KEY` |
| **Optional Env Var** | `N8N_WEBHOOK_URL` | `N8N_WEBHOOK_URL` |
