import type { AgentMessage, Task, Gap } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export interface AgentResponse {
  message: AgentMessage;
  updates?: Partial<Task>;
  document?: { content: string; gaps: Gap[] };
}

export abstract class BaseAgent {
  protected name: string;
  protected type: string;
  protected skills: string[];

  constructor(name: string, type: string, skills: string[]) {
    this.name = name;
    this.type = type;
    this.skills = skills;
  }

  abstract process(task: Task, incomingMessage?: AgentMessage): Promise<AgentResponse>;

  protected createMessage(
    taskId: string,
    toAgent: string,
    type: AgentMessage["type"],
    payload: Record<string, unknown>,
    decision?: AgentMessage["decision"],
    confidence: number = 0.8
  ): AgentMessage {
    return {
      task_id: taskId,
      from_agent: this.type,
      to_agent: toAgent,
      type,
      payload,
      decision,
      confidence,
      timestamp: new Date().toISOString(),
    };
  }
}

export class PlannerAgent extends BaseAgent {
  constructor() {
    super("Planner Agent", "planner", ["task_decomposition", "routing", "negotiation"]);
  }

  async process(task: Task, incomingMessage?: AgentMessage): Promise<AgentResponse> {
    const subtasks = this.decomposeTask(task);
    const priority = this.assessPriority(task);

    const message = this.createMessage(
      task.id,
      "research",
      "plan",
      {
        subtasks,
        priority,
        estimated_complexity: subtasks.length > 3 ? "high" : "medium",
        context_requirements: this.identifyContextNeeds(task),
      },
      "accept",
      0.85
    );

    return {
      message,
      updates: {
        status: "planning",
        priority,
        context: { ...task.context, subtasks, planned_at: new Date().toISOString() },
      },
    };
  }

  private decomposeTask(task: Task): string[] {
    const baseSubtasks = [
      `Analyze requirements for: ${task.title}`,
      "Gather relevant context and references",
      "Draft initial document structure",
      "Review and validate output",
    ];

    if (task.document_type === "technical") {
      baseSubtasks.splice(2, 0, "Include technical specifications");
    } else if (task.document_type === "legal") {
      baseSubtasks.splice(2, 0, "Verify compliance requirements");
    }

    return baseSubtasks;
  }

  private assessPriority(task: Task): Task["priority"] {
    const urgentKeywords = ["urgent", "asap", "critical", "immediately"];
    const description = task.description.toLowerCase();
    
    if (urgentKeywords.some((k) => description.includes(k))) return "critical";
    if (task.priority === "high") return "high";
    return "medium";
  }

  private identifyContextNeeds(task: Task): string[] {
    const needs: string[] = ["background_information"];
    
    if (task.document_type === "technical") {
      needs.push("technical_specifications", "api_documentation");
    } else if (task.document_type === "legal") {
      needs.push("compliance_requirements", "legal_precedents");
    } else if (task.document_type === "business") {
      needs.push("market_data", "competitor_analysis");
    }

    return needs;
  }
}

export class ResearchAgent extends BaseAgent {
  constructor() {
    super("Research Agent", "research", ["context_extraction", "validation", "counter_proposal"]);
  }

  async process(task: Task, incomingMessage?: AgentMessage): Promise<AgentResponse> {
    const planPayload = incomingMessage?.payload as { subtasks?: string[]; context_requirements?: string[] };
    const contextRequirements = planPayload?.context_requirements || [];

    const researchResults = this.conductResearch(task, contextRequirements);
    const missingInfo = this.identifyMissingInfo(researchResults);
    const shouldCounter = missingInfo.length > 2;

    const message = this.createMessage(
      task.id,
      "execution",
      "research",
      {
        research_results: researchResults,
        missing_information: missingInfo,
        references: this.generateReferences(task),
        recommendations: this.generateRecommendations(task),
      },
      shouldCounter ? "counter" : "accept",
      shouldCounter ? 0.65 : 0.82
    );

    return {
      message,
      updates: {
        status: shouldCounter ? "researching" : "executing",
        context: {
          ...task.context,
          research: researchResults,
          researched_at: new Date().toISOString(),
        },
      },
    };
  }

  private conductResearch(task: Task, requirements: string[]): Record<string, string> {
    const results: Record<string, string> = {};
    
    requirements.forEach((req) => {
      results[req] = `Analyzed ${req} for task: ${task.title}. Key findings include relevant data points and contextual information.`;
    });

    results.summary = `Comprehensive research completed for "${task.title}". Document type: ${task.document_type}. All required context areas have been analyzed.`;

    return results;
  }

  private identifyMissingInfo(results: Record<string, string>): string[] {
    const missing: string[] = [];
    const threshold = Math.random();
    
    if (threshold > 0.7) {
      missing.push("Additional stakeholder input required");
    }
    if (threshold > 0.8) {
      missing.push("Historical data incomplete");
    }

    return missing;
  }

  private generateReferences(task: Task): string[] {
    return [
      `Reference 1: Industry standards for ${task.document_type} documents`,
      `Reference 2: Best practices guide`,
      `Reference 3: Compliance checklist`,
    ];
  }

  private generateRecommendations(task: Task): string[] {
    return [
      "Include executive summary",
      "Add visual aids where appropriate",
      "Ensure clear section headings",
    ];
  }
}

export class ExecutionAgent extends BaseAgent {
  constructor() {
    super("Execution Agent", "execution", ["document_generation", "revision", "fallback"]);
  }

  async process(task: Task, incomingMessage?: AgentMessage): Promise<AgentResponse> {
    const researchPayload = incomingMessage?.payload as { research_results?: Record<string, string>; recommendations?: string[] };
    const researchResults = researchPayload?.research_results || {};
    const recommendations = researchPayload?.recommendations || [];

    const documentContent = this.generateDocument(task, researchResults, recommendations);
    const gaps = this.identifyGaps(documentContent);

    const message = this.createMessage(
      task.id,
      "validator",
      "execute",
      {
        document_generated: true,
        sections_count: this.countSections(documentContent),
        word_count: documentContent.split(" ").length,
        gaps_found: gaps.length,
      },
      "accept",
      0.78
    );

    return {
      message,
      updates: {
        status: "validating",
        context: {
          ...task.context,
          executed_at: new Date().toISOString(),
        },
      },
      document: {
        content: documentContent,
        gaps,
      },
    };
  }

  private generateDocument(
    task: Task,
    research: Record<string, string>,
    recommendations: string[]
  ): string {
    const sections = [
      `# ${task.title}\n`,
      `## Executive Summary\n`,
      `This document addresses the requirements outlined in: ${task.description}\n`,
      `\n## Background\n`,
      research.summary || "Background information compiled from research phase.\n",
      `\n## Analysis\n`,
      `Detailed analysis based on gathered context and requirements.\n`,
      `\n## Recommendations\n`,
      recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n"),
      `\n## Conclusion\n`,
      `This document provides a comprehensive overview addressing all identified requirements.\n`,
      `\n---\n`,
      `Generated: ${new Date().toISOString()}\n`,
      `Document Type: ${task.document_type}\n`,
      `Priority: ${task.priority}\n`,
    ];

    return sections.join("\n");
  }

  private identifyGaps(content: string): Gap[] {
    const gaps: Gap[] = [];
    const wordCount = content.split(" ").length;

    if (wordCount < 200) {
      gaps.push({
        id: uuidv4(),
        type: "missing_info",
        description: "Document may need additional detail",
        severity: "medium",
        resolved: false,
      });
    }

    if (!content.includes("data") && !content.includes("metrics")) {
      gaps.push({
        id: uuidv4(),
        type: "ambiguity",
        description: "Consider adding quantitative data",
        severity: "low",
        resolved: false,
      });
    }

    return gaps;
  }

  private countSections(content: string): number {
    return (content.match(/^##/gm) || []).length;
  }
}

export class ValidatorAgent extends BaseAgent {
  constructor() {
    super("Validator Agent", "validator", ["review", "risk_analysis", "gap_identification"]);
  }

  async process(task: Task, incomingMessage?: AgentMessage): Promise<AgentResponse> {
    const executePayload = incomingMessage?.payload as { gaps_found?: number };
    const gapsFound = executePayload?.gaps_found || 0;

    const validationResults = this.validateOutput(task, gapsFound);
    const riskScore = this.calculateRiskScore(validationResults);
    const confidenceScore = this.calculateConfidenceScore(validationResults);
    const shouldApprove = riskScore < 0.4 && confidenceScore > 0.7;

    const message = this.createMessage(
      task.id,
      "orchestrator",
      "validate",
      {
        validation_results: validationResults,
        risk_score: riskScore,
        confidence_score: confidenceScore,
        issues: validationResults.issues,
        approved: shouldApprove,
      },
      shouldApprove ? "accept" : "counter",
      confidenceScore
    );

    return {
      message,
      updates: {
        status: shouldApprove ? "completed" : "validating",
        confidence_score: confidenceScore,
        risk_score: riskScore,
        context: {
          ...task.context,
          validated_at: new Date().toISOString(),
          validation: validationResults,
        },
      },
    };
  }

  private validateOutput(task: Task, gapsFound: number): { 
    completeness: number; 
    accuracy: number; 
    compliance: number; 
    issues: string[] 
  } {
    const issues: string[] = [];
    
    if (gapsFound > 2) {
      issues.push("Multiple gaps identified in document");
    }

    const completeness = Math.max(0.6, 1 - gapsFound * 0.1);
    const accuracy = 0.85 + Math.random() * 0.1;
    const compliance = task.document_type === "legal" ? 0.75 : 0.9;

    return { completeness, accuracy, compliance, issues };
  }

  private calculateRiskScore(results: { completeness: number; accuracy: number; compliance: number }): number {
    return Math.max(0, 1 - (results.completeness + results.accuracy + results.compliance) / 3);
  }

  private calculateConfidenceScore(results: { completeness: number; accuracy: number; compliance: number }): number {
    return (results.completeness + results.accuracy + results.compliance) / 3;
  }
}

export const agentInstances = {
  planner: new PlannerAgent(),
  research: new ResearchAgent(),
  execution: new ExecutionAgent(),
  validator: new ValidatorAgent(),
};

export function getAgent(type: string): BaseAgent | null {
  return agentInstances[type as keyof typeof agentInstances] || null;
}
