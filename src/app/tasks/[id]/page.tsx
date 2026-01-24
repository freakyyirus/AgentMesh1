"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Network,
  ArrowLeft,
  FileText,
  Brain,
  LayoutDashboard,
  Settings,
  LogOut,
  Plus,
  Loader2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Play,
  RefreshCw,
  AlertTriangle,
  History,
  GitCompare,
  Hand,
} from "lucide-react";
import type { Task, Document as TaskDocument, AgentMessage, Gap } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

interface TaskDetail {
  task: Task;
  messages: (AgentMessage & { id: string; created_at: string })[];
  documents: TaskDocument[];
  consensusRounds: unknown[];
}

export default function TaskDetailPage() {
  const [user, setUser] = useState<User | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const params = useParams();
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

  const fetchTaskDetail = useCallback(async () => {
    const res = await fetch(`/api/tasks/${params.id}`);
    const data = await res.json();
    setTaskDetail(data);
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    fetchTaskDetail();
  }, [fetchTaskDetail]);

  const processNextStep = async () => {
    if (!taskDetail?.task) return;
    setProcessing(true);
    
    try {
      const res = await fetch(`/api/tasks/${params.id}/process`, {
        method: "POST",
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success("Agent processed task successfully");
        fetchTaskDetail();
      } else {
        toast.error(data.error || "Failed to process");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setProcessing(false);
    }
  };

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

  const getAgentColor = (agent: string) => {
    const colors: Record<string, string> = {
      planner: "from-emerald-500 to-teal-500",
      research: "from-violet-500 to-purple-500",
      execution: "from-blue-500 to-cyan-500",
      validator: "from-amber-500 to-orange-500",
    };
    return colors[agent] || colors.planner;
  };

  const getDecisionBadge = (decision?: string) => {
    if (!decision) return null;
    const styles: Record<string, string> = {
      accept: "bg-emerald-500/20 text-emerald-400",
      reject: "bg-red-500/20 text-red-400",
      counter: "bg-amber-500/20 text-amber-400",
    };
    return <Badge className={styles[decision]}>{decision}</Badge>;
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      low: "text-blue-400",
      medium: "text-amber-400",
      high: "text-red-400",
    };
    return colors[severity] || colors.medium;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const task = taskDetail?.task;
  const messages = taskDetail?.messages || [];
  const documents = taskDetail?.documents || [];
  const latestDoc = documents[0];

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
          <Button variant="ghost" className="mb-6 gap-2" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </Button>

          {task && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="glass p-6 mb-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold">{task.title}</h1>
                      <p className="text-muted-foreground">{task.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status === "completed" ? <CheckCircle2 className="w-3 h-3 mr-1" /> : 
                       task.status === "failed" ? <AlertCircle className="w-3 h-3 mr-1" /> :
                       <Activity className="w-3 h-3 mr-1" />}
                      <span className="capitalize">{task.status}</span>
                    </Badge>
                    {task.status !== "completed" && task.status !== "failed" && (
                      <Button onClick={processNextStep} disabled={processing} className="gap-2">
                        {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Process Next Step
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-secondary/50">
                    <div className="text-sm text-muted-foreground mb-1">Confidence</div>
                    <div className="flex items-center gap-2">
                      <Progress value={(task.confidence_score || 0) * 100} className="flex-1 h-2" />
                      <span className="text-sm font-medium">{Math.round((task.confidence_score || 0) * 100)}%</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/50">
                    <div className="text-sm text-muted-foreground mb-1">Risk Score</div>
                    <div className="flex items-center gap-2">
                      <Progress value={(task.risk_score || 0) * 100} className="flex-1 h-2" />
                      <span className="text-sm font-medium">{Math.round((task.risk_score || 0) * 100)}%</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/50">
                    <div className="text-sm text-muted-foreground mb-1">Document Type</div>
                    <div className="font-medium capitalize">{task.document_type}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/50">
                    <div className="text-sm text-muted-foreground mb-1">Priority</div>
                    <div className="font-medium capitalize">{task.priority}</div>
                  </div>
                </div>
              </Card>

              <Tabs defaultValue="timeline" className="space-y-4">
                <TabsList className="glass">
                  <TabsTrigger value="timeline" className="gap-2">
                    <History className="w-4 h-4" />
                    Timeline
                  </TabsTrigger>
                  <TabsTrigger value="document" className="gap-2">
                    <FileText className="w-4 h-4" />
                    Document
                  </TabsTrigger>
                  <TabsTrigger value="gaps" className="gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Gaps
                  </TabsTrigger>
                  <TabsTrigger value="versions" className="gap-2">
                    <GitCompare className="w-4 h-4" />
                    Versions
                  </TabsTrigger>
                  <TabsTrigger value="override" className="gap-2">
                    <Hand className="w-4 h-4" />
                    Human Override
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="timeline">
                  <Card className="glass p-6">
                    <h3 className="text-lg font-semibold mb-4">Agent Communication Timeline</h3>
                    <ScrollArea className="h-[500px] pr-4">
                      <div className="space-y-4">
                        {messages.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            No agent messages yet. Click "Process Next Step" to begin.
                          </div>
                        ) : (
                          messages.map((msg, i) => (
                            <motion.div
                              key={msg.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className="flex gap-4"
                            >
                              <div className="flex flex-col items-center">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getAgentColor(msg.from_agent)} flex items-center justify-center`}>
                                  <Brain className="w-5 h-5 text-white" />
                                </div>
                                {i < messages.length - 1 && (
                                  <div className="w-0.5 flex-1 bg-border mt-2" />
                                )}
                              </div>
                              <div className="flex-1 pb-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-medium capitalize">{msg.from_agent}</span>
                                  <span className="text-muted-foreground">→</span>
                                  <span className="font-medium capitalize">{msg.to_agent}</span>
                                  {getDecisionBadge(msg.decision)}
                                  <Badge variant="outline" className="ml-auto">
                                    {Math.round(msg.confidence * 100)}% confidence
                                  </Badge>
                                </div>
                                <div className="glass rounded-xl p-4 text-sm">
                                  <div className="font-medium mb-2 capitalize">{msg.message_type} Message</div>
                                  <pre className="text-xs text-muted-foreground overflow-x-auto">
                                    {JSON.stringify(msg.payload, null, 2)}
                                  </pre>
                                </div>
                                <div className="text-xs text-muted-foreground mt-2">
                                  {new Date(msg.created_at).toLocaleString()}
                                </div>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </Card>
                </TabsContent>

                <TabsContent value="document">
                  <Card className="glass p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">Generated Document</h3>
                      {latestDoc && (
                        <Badge>Version {latestDoc.version}</Badge>
                      )}
                    </div>
                    {latestDoc ? (
                      <div className="prose prose-invert max-w-none">
                        <pre className="whitespace-pre-wrap text-sm bg-secondary/50 rounded-xl p-6">
                          {latestDoc.content}
                        </pre>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        No document generated yet. Process the task to generate a document.
                      </div>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="gaps">
                  <Card className="glass p-6">
                    <h3 className="text-lg font-semibold mb-4">Identified Gaps</h3>
                    {latestDoc?.gaps && (latestDoc.gaps as Gap[]).length > 0 ? (
                      <div className="space-y-3">
                        {(latestDoc.gaps as Gap[]).map((gap) => (
                          <div key={gap.id} className="flex items-start gap-4 p-4 rounded-xl bg-secondary/50">
                            <AlertTriangle className={`w-5 h-5 mt-0.5 ${getSeverityColor(gap.severity)}`} />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="capitalize">{gap.type.replace("_", " ")}</Badge>
                                <Badge className={`${getSeverityColor(gap.severity)} bg-transparent`}>
                                  {gap.severity}
                                </Badge>
                              </div>
                              <p className="text-sm">{gap.description}</p>
                            </div>
                            <Badge variant={gap.resolved ? "default" : "secondary"}>
                              {gap.resolved ? "Resolved" : "Open"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        No gaps identified yet.
                      </div>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="versions">
                  <Card className="glass p-6">
                    <h3 className="text-lg font-semibold mb-4">Document Versions</h3>
                    {documents.length > 0 ? (
                      <div className="space-y-3">
                        {documents.map((doc, i) => (
                          <div key={doc.id} className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                              <FileText className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">Version {doc.version}</div>
                              <div className="text-sm text-muted-foreground">
                                Created by {doc.created_by} · {new Date(doc.created_at).toLocaleString()}
                              </div>
                            </div>
                            <Badge>{(doc.gaps as Gap[])?.length || 0} gaps</Badge>
                            {i === 0 && <Badge className="bg-primary">Latest</Badge>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        No document versions yet.
                      </div>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="override">
                  <Card className="glass p-6">
                    <h3 className="text-lg font-semibold mb-4">Human-in-the-Loop Control</h3>
                    <p className="text-muted-foreground mb-6">
                      Override agent decisions or manually advance the task workflow.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="gap-2" onClick={processNextStep} disabled={processing || task.status === "completed"}>
                        <RefreshCw className="w-4 h-4" />
                        Force Re-process
                      </Button>
                      <Button variant="outline" className="gap-2" disabled={task.status === "completed"}>
                        <CheckCircle2 className="w-4 h-4" />
                        Approve & Complete
                      </Button>
                      <Button variant="outline" className="gap-2 text-amber-400" disabled={task.status === "completed"}>
                        <AlertCircle className="w-4 h-4" />
                        Request Revision
                      </Button>
                      <Button variant="outline" className="gap-2 text-red-400" disabled={task.status === "completed" || task.status === "failed"}>
                        <AlertTriangle className="w-4 h-4" />
                        Cancel Task
                      </Button>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
