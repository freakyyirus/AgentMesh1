import type { Agent, AgentMessage, Task } from "@/lib/types";

export const AGENT_SKILLS: Record<string, string[]> = {
  planner: ["task_decomposition", "routing", "negotiation", "priority_assessment"],
  research: ["context_extraction", "validation", "counter_proposal", "reference_verification"],
  execution: ["document_generation", "revision", "fallback", "formatting"],
  validator: ["review", "risk_analysis", "gap_identification", "approval"],
};

export function routeTaskToAgent(task: Task, agents: Agent[]): Agent | null {
  const statusToAgent: Record<string, string> = {
    pending: "planner",
    planning: "planner",
    researching: "research",
    executing: "execution",
    validating: "validator",
  };

  const targetType = statusToAgent[task.status];
  if (!targetType) return null;

  return agents.find((a) => a.type === targetType && a.status === "active") || null;
}

export function createAgentMessage(
  taskId: string,
  fromAgent: string,
  toAgent: string,
  type: AgentMessage["type"],
  payload: Record<string, unknown>,
  decision?: AgentMessage["decision"],
  confidence: number = 0.8
): AgentMessage {
  return {
    task_id: taskId,
    from_agent: fromAgent,
    to_agent: toAgent,
    type,
    payload,
    decision,
    confidence,
    timestamp: new Date().toISOString(),
  };
}

export function calculateConsensus(
  votes: Record<string, { decision: string; confidence: number }>
): { outcome: "approved" | "rejected" | "needs_revision"; confidence: number } {
  const decisions = Object.values(votes);
  const approvals = decisions.filter((v) => v.decision === "accept");
  const rejections = decisions.filter((v) => v.decision === "reject");
  const counters = decisions.filter((v) => v.decision === "counter");

  const totalConfidence =
    decisions.reduce((sum, v) => sum + v.confidence, 0) / decisions.length;

  if (rejections.length > decisions.length / 2) {
    return { outcome: "rejected", confidence: totalConfidence };
  }

  if (counters.length > 0) {
    return { outcome: "needs_revision", confidence: totalConfidence };
  }

  if (approvals.length >= decisions.length * 0.6) {
    return { outcome: "approved", confidence: totalConfidence };
  }

  return { outcome: "needs_revision", confidence: totalConfidence };
}

export function assessRisk(gaps: { severity: string }[]): number {
  const weights = { low: 0.1, medium: 0.3, high: 0.6 };
  const totalRisk = gaps.reduce(
    (sum, gap) => sum + (weights[gap.severity as keyof typeof weights] || 0.3),
    0
  );
  return Math.min(totalRisk / gaps.length || 0, 1);
}

export function getNextTaskStatus(
  currentStatus: Task["status"],
  decision: "accept" | "reject" | "counter"
): Task["status"] {
  const transitions: Record<string, Record<string, Task["status"]>> = {
    pending: { accept: "planning" },
    planning: { accept: "researching", reject: "failed", counter: "planning" },
    researching: { accept: "executing", reject: "planning", counter: "researching" },
    executing: { accept: "validating", reject: "researching", counter: "executing" },
    validating: { accept: "completed", reject: "executing", counter: "validating" },
  };

  return transitions[currentStatus]?.[decision] || currentStatus;
}
