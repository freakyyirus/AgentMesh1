import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params;
    const supabase = await createAdminClient();

    const { data: agent, error } = await supabase
      .from("agents")
      .select("*")
      .eq("type", type)
      .single();

    if (error || !agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const { data: recentMessages } = await supabase
      .from("agent_messages")
      .select("*")
      .or(`from_agent.eq.${type},to_agent.eq.${type}`)
      .order("created_at", { ascending: false })
      .limit(10);

    return NextResponse.json({
      agent,
      recentMessages: recentMessages || [],
      health: {
        status: "healthy",
        lastActivity: recentMessages?.[0]?.created_at || null,
        messagesProcessed: recentMessages?.length || 0,
      },
    });
  } catch (error) {
    console.error("Error fetching agent:", error);
    return NextResponse.json({ error: "Failed to fetch agent" }, { status: 500 });
  }
}
