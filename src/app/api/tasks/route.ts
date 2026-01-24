import { NextResponse } from "next/server";
import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createAdminClient();
    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, document_type, priority, context } = body;

    const adminClient = await createAdminClient();

    const { data: dbUser } = await adminClient
      .from("users")
      .select("id")
      .eq("email", user.email)
      .single();

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: task, error } = await adminClient
      .from("tasks")
      .insert({
        user_id: dbUser.id,
        title,
        description,
        document_type: document_type || "general",
        priority: priority || "medium",
        context: context || {},
        status: "pending",
      })
      .select()
      .single();

    if (error) throw error;

    const orchestratorResponse = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(request.url).origin : "http://localhost:3000"}/api/orchestrator`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id }),
      }
    );

    const orchestratorResult = await orchestratorResponse.json();

    return NextResponse.json({
      task,
      orchestratorResult,
    });
  } catch (error) {
    console.error("Error creating task:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
