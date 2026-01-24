import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createAdminClient();
    
    const demoEmail = "demo@agentmesh.com";
    const demoPassword = "demo123456";
    const demoName = "Demo User";

    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", demoEmail)
      .single();

    if (existingUser) {
      return NextResponse.json({ message: "Demo account already exists" });
    }

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: demoEmail,
      password: demoPassword,
      email_confirm: true,
      user_metadata: {
        full_name: demoName,
      },
    });

    if (authError) {
      console.error("Auth error:", authError);
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const { error: dbError } = await supabase.from("users").insert({
      email: demoEmail,
      name: demoName,
      avatar_url: null,
    });

    if (dbError) {
      console.error("DB error:", dbError);
    }

    return NextResponse.json({
      success: true,
      message: "Demo account created",
      credentials: {
        email: demoEmail,
        password: demoPassword,
      },
    });
  } catch (error) {
    console.error("Error creating demo account:", error);
    return NextResponse.json({ error: "Failed to create demo account" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    demo_credentials: {
      email: "demo@agentmesh.com",
      password: "demo123456",
    },
    message: "Use these credentials to sign in",
  });
}
