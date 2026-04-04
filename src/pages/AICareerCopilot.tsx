import React, { useState, useEffect, useRef } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, ArrowLeft, Send, User, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

interface Msg { role: "user" | "assistant"; content: string }

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/career-copilot`;

const AICareerCopilot = () => {
  const { user, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: Msg = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    let assistantSoFar = "";
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!resp.ok || !resp.body) throw new Error("Stream failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "" || !line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantSoFar += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
                return [...prev, { role: "assistant", content: assistantSoFar }];
              });
            }
          } catch { textBuffer = line + "\n" + textBuffer; break; }
        }
      }
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    }
    setIsLoading(false);
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
          <div className="flex items-center gap-2"><Bot className="h-5 w-5 text-success" /><span className="font-heading font-bold">AI Career Copilot</span></div>
          <div />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-6 max-w-3xl flex flex-col">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-heading font-bold">AI Career Copilot</h1>
            <p className="text-muted-foreground max-w-md">Your personal AI mentor. Ask about career guidance, interview preparation, skill improvement, resume tips, or anything placement-related.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {["How do I prepare for tech interviews?", "What skills should I focus on?", "Review my placement readiness", "Create a daily study plan"].map((q) => (
                <Button key={q} variant="outline" size="sm" onClick={() => { setInput(q); }}>{q}</Button>
              ))}
            </div>
          </motion.div>
        )}

        {messages.length > 0 && (
          <div ref={chatRef} className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${m.role === "assistant" ? "bg-success/10" : "bg-primary/10"}`}>
                  {m.role === "assistant" ? <Bot className="h-4 w-4 text-success" /> : <User className="h-4 w-4 text-primary" />}
                </div>
                <div className={`max-w-[80%] p-4 rounded-2xl ${m.role === "assistant" ? "bg-muted" : "gradient-primary text-primary-foreground"}`}>
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                  ) : (
                    <p className="text-sm">{m.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
            {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-success/10 flex items-center justify-center"><Bot className="h-4 w-4 text-success" /></div>
                <div className="bg-muted p-4 rounded-2xl"><Loader2 className="h-4 w-4 animate-spin" /></div>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t">
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your AI Career Copilot..."
            className="flex-1 min-h-[50px] max-h-[120px]" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <Button onClick={send} disabled={isLoading || !input.trim()} className="gradient-primary text-primary-foreground self-end">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </main>
    </div>
  );
};

export default AICareerCopilot;
