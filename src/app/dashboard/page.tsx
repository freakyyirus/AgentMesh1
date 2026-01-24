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
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Brain,
  Activity,
  TrendingUp,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronRight,
  Loader2,
} from "lucide-react";
import type { Task } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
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
    const fetchTasks = async () => {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setTasks(data.tasks || []);
      setLoading(false);
    };
    fetchTasks();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-gray-500/20 text-gray-400",
      planning: "bg-blue-500/20 text-blue-400",
      researching: "bg-violet-500/20 text-violet-400",
      executing: "bg-cyan-500/20 text-cyan-400",
      validating: "bg-amber-500/20 text-amber-400",
      completed: "bg-emerald-500/20 text-emerald-400",
      failed: "bg-red-500/20 text-red-400",
    };
    return colors[status] || colors.pending;
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      pending: <Clock className="w-3 h-3" />,
      planning: <Brain className="w-3 h-3" />,
      researching: <Activity className="w-3 h-3" />,
      executing: <FileText className="w-3 h-3" />,
      validating: <AlertCircle className="w-3 h-3" />,
      completed: <CheckCircle2 className="w-3 h-3" />,
      failed: <AlertCircle className="w-3 h-3" />,
    };
    return icons[status] || icons.pending;
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    inProgress: tasks.filter((t) => !["completed", "failed", "pending"].includes(t.status)).length,
    avgConfidence: tasks.length > 0 
      ? Math.round(tasks.reduce((sum, t) => sum + (t.confidence_score || 0), 0) / tasks.length * 100)
      : 0,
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
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link href="/tasks/new" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary transition-colors">
            <Plus className="w-5 h-5" />
            <span>New Task</span>
          </Link>
          <Link href="/agents" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary transition-colors">
            <Brain className="w-5 h-5" />
            <span>Agents</span>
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
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Dashboard</h1>
              <p className="text-muted-foreground">Monitor your agent tasks and workflows</p>
            </div>
            <Button asChild className="gap-2">
              <Link href="/tasks/new">
                <Plus className="w-4 h-4" />
                New Task
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Tasks", value: stats.total, icon: FileText, color: "text-blue-400" },
              { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-emerald-400" },
              { label: "In Progress", value: stats.inProgress, icon: Activity, color: "text-amber-400" },
              { label: "Avg Confidence", value: `${stats.avgConfidence}%`, icon: TrendingUp, color: "text-violet-400" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="glass p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div className="text-3xl font-bold">{stat.value}</div>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Recent Tasks</h2>
              <Link href="/tasks" className="text-sm text-primary hover:underline">View all</Link>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No tasks yet</h3>
                <p className="text-muted-foreground mb-4">Create your first task to get started with AgentMesh X</p>
                <Button asChild>
                  <Link href="/tasks/new">Create Task</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.slice(0, 5).map((task, i) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link href={`/tasks/${task.id}`}>
                      <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-secondary/50 transition-colors group">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{task.title}</div>
                          <div className="text-sm text-muted-foreground truncate">{task.description}</div>
                        </div>
                        <Badge className={getStatusColor(task.status)}>
                          {getStatusIcon(task.status)}
                          <span className="ml-1 capitalize">{task.status}</span>
                        </Badge>
                        <div className="w-24">
                          <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                          <Progress value={(task.confidence_score || 0) * 100} className="h-1.5" />
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          <div className="grid grid-cols-2 gap-6 mt-6">
            <Card className="glass p-6">
              <h3 className="text-lg font-semibold mb-4">Agent Activity</h3>
              <div className="space-y-3">
                {[
                  { name: "Planner", status: "active", tasks: 12, color: "from-emerald-500 to-teal-500" },
                  { name: "Research", status: "active", tasks: 8, color: "from-violet-500 to-purple-500" },
                  { name: "Execution", status: "active", tasks: 10, color: "from-blue-500 to-cyan-500" },
                  { name: "Validator", status: "active", tasks: 7, color: "from-amber-500 to-orange-500" },
                ].map((agent) => (
                  <div key={agent.name} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${agent.color} flex items-center justify-center`}>
                      <Brain className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{agent.name}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-xs text-muted-foreground">{agent.tasks} tasks</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="glass p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/tasks/new">
                    <Plus className="w-5 h-5" />
                    <span>New Task</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/agents">
                    <Brain className="w-5 h-5" />
                    <span>View Agents</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/tasks">
                    <FileText className="w-5 h-5" />
                    <span>All Tasks</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/pricing">
                    <TrendingUp className="w-5 h-5" />
                    <span>Upgrade</span>
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
