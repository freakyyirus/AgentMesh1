export interface AgentMessage {
  task_id: string;
  from_agent: string;
  to_agent: string;
  type: "plan" | "research" | "execute" | "validate" | "consensus" | "negotiate";
  payload: Record<string, unknown>;
  decision?: "accept" | "reject" | "counter";
  confidence: number;
  timestamp?: string;
}

export interface Agent {
  id: string;
  name: string;
  type: "planner" | "research" | "execution" | "validator";
  description: string;
  skills: string[];
  status: "active" | "idle" | "busy" | "error";
  config: Record<string, unknown>;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  status: "pending" | "planning" | "researching" | "executing" | "validating" | "completed" | "failed";
  priority: "low" | "medium" | "high" | "critical";
  document_type: string;
  context: Record<string, unknown>;
  confidence_score: number;
  risk_score: number;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  task_id: string;
  version: number;
  content: string;
  gaps: Gap[];
  metadata: Record<string, unknown>;
  created_by: string;
  created_at: string;
}

export interface Gap {
  id: string;
  type: "missing_info" | "inconsistency" | "risk" | "ambiguity";
  description: string;
  severity: "low" | "medium" | "high";
  resolved: boolean;
}

export interface ConsensusRound {
  id: string;
  task_id: string;
  round_number: number;
  participants: string[];
  votes: Record<string, { decision: string; confidence: number }>;
  outcome?: "approved" | "rejected" | "needs_revision";
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  created_at: string;
}
