import React, { useState, useEffect, useRef } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MessageSquare, ArrowLeft, ArrowRight, Loader2, Send, Bot, User, Trophy, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: "ai" | "user";
  content: string;
  timestamp: Date;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const AIInterview = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [phase, setPhase] = useState<"setup" | "interview" | "results">("setup");
  const [interviewType, setInterviewType] = useState<"technical" | "hr">("technical");
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [maxQuestions] = useState(8);
  const [feedback, setFeedback] = useState<any>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from("branches").select("*").eq("is_active", true).then(({ data }) => { if (data) setBranches(data); });
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const startInterview = async () => {
    setPhase("interview");
    setLoading(true);

    const systemContext = interviewType === "technical"
      ? `You are a senior technical interviewer for a ${selectedBranchName} position. Ask one technical question at a time. Start with a greeting and your first question. After the candidate answers, provide brief feedback and ask a follow-up or new question. Be adaptive - ask harder questions if they answer well. Ask exactly ${maxQuestions} questions total. After all questions, say "INTERVIEW_COMPLETE" at the end of your message.`
      : `You are an experienced HR interviewer. Ask behavioral and situational questions one at a time. Start with a greeting and first question. Evaluate communication, confidence, and interpersonal skills. Ask exactly ${maxQuestions} questions total. After all questions, say "INTERVIEW_COMPLETE" at the end of your message.`;

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-interview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ messages: [], systemPrompt: systemContext, type: interviewType, branch: selectedBranchName }),
      });
      const data = await response.json();
      if (data.message) {
        setMessages([{ role: "ai", content: data.message, timestamp: new Date() }]);
        setQuestionCount(1);
      }
    } catch (e) {
      toast({ title: "Error", description: "Could not start interview. Please try again.", variant: "destructive" });
    }
    setLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: "user", content: input.trim(), timestamp: new Date() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-interview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
          type: interviewType, branch: selectedBranchName, questionNumber: questionCount + 1, maxQuestions,
        }),
      });
      const data = await response.json();
      if (data.message) {
        const aiMsg: Message = { role: "ai", content: data.message, timestamp: new Date() };
        setMessages((prev) => [...prev, aiMsg]);
        setQuestionCount((c) => c + 1);

        if (data.message.includes("INTERVIEW_COMPLETE") || questionCount + 1 >= maxQuestions) {
          // Get feedback
          await getInterviewFeedback([...updated, aiMsg]);
        }
      }
    } catch {
      toast({ title: "Error", description: "Failed to get response.", variant: "destructive" });
    }
    setLoading(false);
  };

  const getInterviewFeedback = async (allMessages: Message[]) => {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-interview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({
          messages: allMessages.map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
          type: interviewType, branch: selectedBranchName, action: "evaluate",
        }),
      });
      const data = await response.json();
      if (data.feedback) {
        setFeedback(data.feedback);

        if (user) {
          const { data: session } = await supabase.from("interview_sessions").insert({
            user_id: user.id, branch_id: selectedBranch || null, interview_type: interviewType, status: "completed",
            transcript: allMessages.map((m) => ({ role: m.role, content: m.content, timestamp: m.timestamp.toISOString() })),
            duration_seconds: Math.round((Date.now() - allMessages[0].timestamp.getTime()) / 1000),
            completed_at: new Date().toISOString(),
          }).select("id").single();

          if (session) {
            await supabase.from("interview_feedback").insert({
              session_id: session.id, user_id: user.id,
              confidence_score: data.feedback.confidence, communication_score: data.feedback.communication,
              technical_accuracy: data.feedback.accuracy, sentiment_score: data.feedback.sentiment,
              overall_score: data.feedback.overall, strengths: data.feedback.strengths,
              improvements: data.feedback.improvements, detailed_feedback: data.feedback.detailed,
            });
          }
        }
        setPhase("results");
      }
    } catch { /* feedback error */ }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-accent" /><span className="font-heading font-bold">AI Interview</span></div>
          {phase === "interview" && <Badge variant="secondary">{questionCount}/{maxQuestions} Questions</Badge>}
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-8 max-w-4xl flex flex-col">
        <AnimatePresence mode="wait">
          {phase === "setup" && (
            <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-heading font-bold mb-4">AI Interview Engine</h1>
                <p className="text-muted-foreground">Context-aware adaptive interviews with real-time AI evaluation.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <button onClick={() => setInterviewType("technical")} className={`p-6 rounded-2xl border-2 transition-all text-left ${interviewType === "technical" ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}>
                  <Target className="h-8 w-8 text-accent mb-3" />
                  <h3 className="font-heading font-semibold text-lg">Technical Interview</h3>
                  <p className="text-sm text-muted-foreground mt-1">Domain-specific questions with adaptive follow-ups based on your answers.</p>
                </button>
                <button onClick={() => setInterviewType("hr")} className={`p-6 rounded-2xl border-2 transition-all text-left ${interviewType === "hr" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                  <User className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-heading font-semibold text-lg">HR Interview</h3>
                  <p className="text-sm text-muted-foreground mt-1">Behavioral and situational questions. Tests communication and leadership.</p>
                </button>
              </div>

              <Card className="border-0 shadow-soft">
                <CardHeader><CardTitle className="font-heading">Select Branch</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {branches.map((b) => (
                      <button key={b.id} onClick={() => { setSelectedBranch(b.id); setSelectedBranchName(b.name); }}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${selectedBranch === b.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}>
                        <div className="text-2xl mb-1">{b.icon}</div>
                        <div className="text-sm font-medium">{b.name}</div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="text-center">
                <Button onClick={startInterview} size="lg" disabled={!selectedBranch} className="gradient-primary text-primary-foreground px-12 shadow-elegant">
                  Start Interview <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "interview" && (
            <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col">
              <div ref={chatRef} className="flex-1 overflow-y-auto space-y-4 mb-4 max-h-[60vh]">
                {messages.map((m, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${m.role === "ai" ? "bg-accent/10" : "bg-primary/10"}`}>
                      {m.role === "ai" ? <Bot className="h-4 w-4 text-accent" /> : <User className="h-4 w-4 text-primary" />}
                    </div>
                    <div className={`max-w-[75%] p-4 rounded-2xl ${m.role === "ai" ? "bg-muted" : "gradient-primary text-primary-foreground"}`}>
                      <p className="text-sm whitespace-pre-wrap">{m.content.replace("INTERVIEW_COMPLETE", "")}</p>
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center"><Bot className="h-4 w-4 text-accent" /></div>
                    <div className="bg-muted p-4 rounded-2xl"><Loader2 className="h-4 w-4 animate-spin" /></div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your answer..."
                  className="flex-1 min-h-[60px] max-h-[120px]" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} />
                <Button onClick={sendMessage} disabled={loading || !input.trim()} className="gradient-primary text-primary-foreground self-end">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "results" && feedback && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="text-center">
                <Trophy className="h-16 w-16 mx-auto mb-4 text-accent" />
                <h1 className="text-3xl font-heading font-bold mb-2">Interview Complete</h1>
                <div className="text-5xl font-heading font-bold text-accent mt-4">{feedback.overall}/100</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Confidence", value: feedback.confidence, color: "text-primary" },
                  { label: "Communication", value: feedback.communication, color: "text-secondary" },
                  { label: "Accuracy", value: feedback.accuracy, color: "text-accent" },
                  { label: "Sentiment", value: feedback.sentiment, color: "text-success" },
                ].map((s) => (
                  <Card key={s.label} className="border-0 shadow-soft">
                    <CardContent className="p-6 text-center">
                      <div className={`text-3xl font-heading font-bold ${s.color}`}>{s.value}</div>
                      <div className="text-sm text-muted-foreground">{s.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {feedback.detailed && (
                <Card className="border-0 shadow-soft">
                  <CardHeader><CardTitle className="font-heading">Detailed Feedback</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{feedback.detailed}</p></CardContent>
                </Card>
              )}

              <div className="flex items-center justify-center gap-4">
                <Link to="/dashboard"><Button variant="outline">Dashboard</Button></Link>
                <Link to="/readiness"><Button className="gradient-primary text-primary-foreground">View Readiness Score <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AIInterview;
