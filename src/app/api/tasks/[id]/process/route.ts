import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createAdminClient();

    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", id)
      .single();

    if (taskError || !task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (task.status === "completed" || task.status === "failed") {
      return NextResponse.json({ error: "Task already finished" }, { status: 400 });
    }

    const { data: lastMessage } = await supabase
      .from("agent_messages")
      .select("*")
      .eq("task_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    const baseUrl = new URL(request.url).origin;
    const response = await fetch(`${baseUrl}/api/orchestrator`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskId: id,
        fromAgent: lastMessage?.to_agent || "user",
        message: lastMessage,
      }),
    });

    const result = await response.json();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error processing task:", error);
    return NextResponse.json({ error: "Failed to process task" }, { status: 500 });
  }
}
