"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Network,
  Brain,
  LayoutDashboard,
  Settings,
  LogOut,
  Plus,
  Loader2,
  Activity,
  Zap,
  Shield,
  GitBranch,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import type { Agent } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

export default function AgentsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/");
        return;
      }
      setUser(user);
    };
    getUser();
  }, [supabase, router]);

  useEffect(() => {
    const fetchAgents = async () => {
      const res = await fetch("/api/agents");
      const data = await res.json();
      setAgents(data.agents || []);
      setLoading(false);
    };
    fetchAgents();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const getAgentColor = (type: string) => {
    const colors: Record<string, string> = {
      planner: "from-emerald-500 to-teal-500",
      research: "from-violet-500 to-purple-500",
      execution: "from-blue-500 to-cyan-500",
      validator: "from-amber-500 to-orange-500",
    };
    return colors[type] || colors.planner;
  };

  const getAgentIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      planner: <GitBranch className="w-6 h-6 text-white" />,
      research: <Activity className="w-6 h-6 text-white" />,
      execution: <Zap className="w-6 h-6 text-white" />,
      validator: <Shield className="w-6 h-6 text-white" />,
    };
    return icons[type] || <Brain className="w-6 h-6 text-white" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <aside className="fixed left-0 top-0 bottom-0 w-64 glass border-r border-border p-4 flex flex-col">
        <Link href="/" className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Network className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">AgentMesh X</span>
        </Link>

        <nav className="flex-1 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary transition-colors">
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/tasks/new" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary transition-colors">
            <Plus className="w-5 h-5" />
            <span>New Task</span>
          </Link>
          <Link href="/agents" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary">
            <Brain className="w-5 h-5" />
            <span className="font-medium">Agents</span>
          </Link>
          <Link href="/pricing" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary transition-colors">
            <Settings className="w-5 h-5" />
            <span>Pricing</span>
          </Link>
        </nav>

        <div className="border-t border-border pt-4">
          <div className="flex items-center gap-3 px-2 mb-4">
            <Avatar className="w-10 h-10">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{user?.user_metadata?.full_name || "User"}</div>
              <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleSignOut}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Agent Services</h1>
            <p className="text-muted-foreground">Monitor and manage your autonomous agent microservices</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {agents.map((agent, i) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="glass p-6">
                  <div className="flex items-start gap-4 mb-6">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getAgentColor(agent.type)} flex items-center justify-center`}>
                      {getAgentIcon(agent.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold">{agent.name}</h3>
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-xs text-green-500">Active</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{agent.description}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Skills</div>
                      <div className="flex flex-wrap gap-2">
                        {agent.skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="capitalize">
                            {skill.replace(/_/g, " ")}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 rounded-lg bg-secondary/50">
                        <div className="text-xs text-muted-foreground mb-1">Health Status</div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium">Healthy</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/50">
                        <div className="text-xs text-muted-foreground mb-1">Messages</div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium">{Math.floor(Math.random() * 50) + 10}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Processing Load</span>
                        <span className="font-medium">{Math.floor(Math.random() * 40) + 20}%</span>
                      </div>
                      <Progress value={Math.floor(Math.random() * 40) + 20} className="h-2" />
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card className="glass p-6">
            <h3 className="text-lg font-semibold mb-4">A2A Message Protocol</h3>
            <p className="text-muted-foreground mb-6">
              Agents communicate using a structured message protocol with the following schema:
            </p>
            <pre className="bg-secondary/50 rounded-xl p-4 text-sm overflow-x-auto">
{`{
  "task_id": "uuid",
  "from_agent": "planner",
  "to_agent": "research",
  "type": "research | plan | execute | validate | consensus | negotiate",
  "payload": {},
  "decision": "accept | reject | counter",
  "confidence": 0.85
}`}
            </pre>
          </Card>

          <div className="grid grid-cols-3 gap-6 mt-6">
            <Card className="glass p-6">
              <div className="text-center">
                <div className="text-4xl font-bold gradient-text mb-2">4</div>
                <div className="text-sm text-muted-foreground">Active Agents</div>
              </div>
            </Card>
            <Card className="glass p-6">
              <div className="text-center">
                <div className="text-4xl font-bold gradient-text mb-2">100%</div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
            </Card>
            <Card className="glass p-6">
              <div className="text-center">
                <div className="text-4xl font-bold gradient-text mb-2">12</div>
                <div className="text-sm text-muted-foreground">Skills Registered</div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
