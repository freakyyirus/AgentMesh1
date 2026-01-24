import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET(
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

    const { data: messages } = await supabase
      .from("agent_messages")
      .select("*")
      .eq("task_id", id)
      .order("created_at", { ascending: true });

    const { data: documents } = await supabase
      .from("documents")
      .select("*")
      .eq("task_id", id)
      .order("version", { ascending: false });

    const { data: consensusRounds } = await supabase
      .from("consensus_rounds")
      .select("*")
      .eq("task_id", id)
      .order("round_number", { ascending: true });

    return NextResponse.json({
      task,
      messages: messages || [],
      documents: documents || [],
      consensusRounds: consensusRounds || [],
    });
  } catch (error) {
    console.error("Error fetching task:", error);
    return NextResponse.json({ error: "Failed to fetch task" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = await createAdminClient();

    const { data: task, error } = await supabase
      .from("tasks")
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Error updating task:", error);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}
