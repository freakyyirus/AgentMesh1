# AgentMesh X

A production-ready, full-stack web application for agent-to-agent (A2A) document and decision intelligence.

## Product Overview

**AgentMesh X** is a professional document and decision intelligence platform where autonomous AI agents collaborate, negotiate, validate outputs, and recover from failures using real Agent-to-Agent (A2A) principles.

### Core Principles

- **No single LLM pretending to be multiple agents** - Each agent is an independent service
- **No hard-coded workflows** - Dynamic skill-based routing
- **True A2A communication** - Structured message protocol with negotiation
- **Human-in-the-loop control** - Override agent decisions at any point

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes (serverless)
- **Database**: PostgreSQL via Supabase
- **Authentication**: Google OAuth via Supabase Auth
- **Deployment**: Vercel-ready

## Agent Architecture

### Agent Services

| Agent | Role | Skills |
|-------|------|--------|
| **Planner** | Decomposes tasks, routes dynamically | task_decomposition, routing, negotiation |
| **Research** | Extracts context, validates references | context_extraction, validation, counter_proposal |
| **Execution** | Generates documents, supports revisions | document_generation, revision, fallback |
| **Validator** | Reviews outputs, identifies risks | review, risk_analysis, gap_identification |

### A2A Message Protocol

```json
{
  "task_id": "uuid",
  "from_agent": "planner",
  "to_agent": "research",
  "type": "research | plan | execute | validate | consensus | negotiate",
  "payload": {},
  "decision": "accept | reject | counter",
  "confidence": 0.85
}
```

## Features

- **Agent Negotiation & Consensus** - Agents can accept, reject, or counter-propose
- **Shared Agent Memory** - Context preserved across task lifecycle
- **Skill-Based Dynamic Routing** - Tasks routed based on agent capabilities
- **Timeline Replay** - Visual history of all agent communications
- **Human-in-the-Loop Override** - Manual control at any stage
- **Document Versioning & Diff View** - Track all revisions
- **Confidence & Risk Scoring** - Quality metrics on every output

## Project Structure

```
agentmesh-x/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── agents/
│   │   │   ├── orchestrator/
│   │   │   └── tasks/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── tasks/
│   │   ├── agents/
│   │   └── pricing/
│   ├── components/
│   └── lib/
│       ├── agents/
│       │   ├── orchestrator.ts
│       │   └── services.ts
│       ├── supabase/
│       └── types.ts
├── config/
│   ├── env.example
│   ├── secrets.manual.json
│   └── config.schema.json
├── registry/
│   └── agent-skills.json
└── progress/
    └── progress-report.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account

### Setup

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp config/env.example .env.local
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the database schema (tables are created automatically)
   - Enable Google OAuth in Authentication > Providers

4. **Configure Google OAuth**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `https://your-supabase-project.supabase.co/auth/v1/callback`
   - Add Client ID and Secret in Supabase Dashboard

5. **Run the development server**
   ```bash
   npm run dev
   ```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create new task |
| GET | `/api/tasks/[id]` | Get task details |
| PATCH | `/api/tasks/[id]` | Update task |
| POST | `/api/tasks/[id]/process` | Process next step |
| GET | `/api/agents` | List all agents |
| GET | `/api/agents/[type]` | Get agent details |
| POST | `/api/orchestrator` | Process agent message |
| GET | `/api/orchestrator` | Health check |

## Business Model

### Pricing Tiers

- **Starter (Free)**: 5 tasks/month, basic A2A communication
- **Professional ($49/mo)**: Unlimited tasks, advanced features, API access
- **Enterprise (Custom)**: Custom agents, on-premise deployment, SLA

## Demo Flow

1. Sign in with Google
2. Create a new task (e.g., "Generate Q4 Business Strategy Document")
3. Watch agents process the task:
   - Planner decomposes into subtasks
   - Research gathers context
   - Execution generates document
   - Validator reviews and scores
4. View the agent communication timeline
5. Review generated document with gap analysis
6. Use human override controls if needed

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│                    (Next.js + React)                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway                             │
│                   (Next.js API Routes)                       │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     Orchestrator                             │
│              (Task routing & coordination)                   │
└──────┬──────────┬──────────┬──────────┬────────────────────┘
       │          │          │          │
       ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ Planner  │ │ Research │ │Execution │ │Validator │
│  Agent   │ │  Agent   │ │  Agent   │ │  Agent   │
└──────────┘ └──────────┘ └──────────┘ └──────────┘
       │          │          │          │
       └──────────┴──────────┴──────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                       Database                               │
│                    (PostgreSQL/Supabase)                     │
└─────────────────────────────────────────────────────────────┘
```

## License

MIT

---

Built for production with real A2A architecture, not simulated multi-agent logic.
