import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getAgent } from "@/lib/agents/services";
import type { Task, AgentMessage } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { taskId, fromAgent, message } = await request.json();
    const supabase = await createAdminClient();

    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", taskId)
      .single();

    if (taskError || !task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const targetAgent = getTargetAgent(task.status, message?.type);
    const agent = getAgent(targetAgent);

    if (!agent) {
      return NextResponse.json({ error: "No agent available" }, { status: 400 });
    }

    const response = await agent.process(task as Task, message as AgentMessage);

    await supabase.from("agent_messages").insert({
      task_id: taskId,
      from_agent: response.message.from_agent,
      to_agent: response.message.to_agent,
      message_type: response.message.type,
      payload: response.message.payload,
      decision: response.message.decision,
      confidence: response.message.confidence,
    });

    if (response.updates) {
      await supabase
        .from("tasks")
        .update({
          ...response.updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);
    }

    if (response.document) {
      const { data: latestDoc } = await supabase
        .from("documents")
        .select("version")
        .eq("task_id", taskId)
        .order("version", { ascending: false })
        .limit(1)
        .single();

      await supabase.from("documents").insert({
        task_id: taskId,
        version: (latestDoc?.version || 0) + 1,
        content: response.document.content,
        gaps: response.document.gaps,
        created_by: response.message.from_agent,
      });
    }

    return NextResponse.json({
      success: true,
      message: response.message,
      updates: response.updates,
      hasDocument: !!response.document,
    });
  } catch (error) {
    console.error("Orchestrator error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function getTargetAgent(status: string, messageType?: string): string {
  const statusMap: Record<string, string> = {
    pending: "planner",
    planning: "research",
    researching: "execution",
    executing: "validator",
    validating: "validator",
  };

  return statusMap[status] || "planner";
}

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    service: "orchestrator",
    timestamp: new Date().toISOString(),
  });
}
