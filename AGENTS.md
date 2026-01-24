## Project Summary
AgentMesh X is a production-ready, full-stack web application for agent-to-agent (A2A) document and decision intelligence. It features autonomous AI agents that collaborate, negotiate, validate outputs, and recover from failures using real A2A principles with independent microservices, structured communication protocols, and human-in-the-loop control.

## Tech Stack
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes (serverless functions)
- **Database**: PostgreSQL via Supabase
- **Authentication**: Google OAuth via Supabase Auth
- **UI Components**: Radix UI, shadcn/ui
- **State Management**: React hooks
- **Deployment**: Vercel-ready

## Architecture
```
src/
├── app/
│   ├── api/
│   │   ├── agents/        # Agent service endpoints
│   │   ├── orchestrator/  # Central orchestration
│   │   └── tasks/         # Task management
│   ├── auth/callback/     # OAuth callback
│   ├── dashboard/         # Main dashboard
│   ├── tasks/             # Task pages
│   ├── agents/            # Agents overview
│   └── pricing/           # Pricing page
├── components/ui/         # Reusable UI components
└── lib/
    ├── agents/            # Agent services and orchestrator
    ├── supabase/          # Database client
    └── types.ts           # TypeScript types
```

Key patterns:
- Independent agent services (PlannerAgent, ResearchAgent, ExecutionAgent, ValidatorAgent)
- Structured A2A message protocol with task_id, from_agent, to_agent, type, payload, decision, confidence
- Dynamic skill-based routing
- Consensus engine for agent negotiations

## User Preferences
(None specified yet)

## Project Guidelines
- Dark mode first design
- Glassmorphism cards with gradient mesh backgrounds
- Google OAuth only for authentication
- No hard-coded workflows - all routing is dynamic
- Agents run as independent services with health endpoints

## Common Patterns
- Agent message schema: `{ task_id, from_agent, to_agent, type, payload, decision, confidence }`
- Task statuses: pending → planning → researching → executing → validating → completed
- Decision types: accept, reject, counter
- All API routes in /api directory following Next.js conventions
