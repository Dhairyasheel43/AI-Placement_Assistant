import React, { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Rocket, ArrowLeft, ArrowRight, CheckCircle, XCircle, Brain, Target, MessageSquare, User, Loader2, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type SimStage = "intro" | "aptitude" | "technical" | "tech_interview" | "hr_interview" | "result";

const PlacementSimulation = () => {
  const { user, loading: authLoading } = useAuth();
  const [stage, setStage] = useState<SimStage>("intro");
  const [scores, setScores] = useState({ aptitude: 0, technical: 0, techInterview: 0, hrInterview: 0 });

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const stages: { key: SimStage; label: string; icon: React.ElementType; color: string }[] = [
    { key: "aptitude", label: "Aptitude", icon: Brain, color: "text-primary" },
    { key: "technical", label: "Technical", icon: Target, color: "text-secondary" },
    { key: "tech_interview", label: "Tech Interview", icon: MessageSquare, color: "text-accent" },
    { key: "hr_interview", label: "HR Interview", icon: User, color: "text-success" },
  ];

  const currentStageIndex = stages.findIndex((s) => s.key === stage);
  const finalScore = scores.aptitude * 0.25 + scores.technical * 0.40 + scores.techInterview * 0.20 + scores.hrInterview * 0.15;
  const isSelected = finalScore >= 65;

  const simulateStage = (stageKey: string) => {
    const score = Math.round(40 + Math.random() * 55);
    setScores((prev) => ({ ...prev, [stageKey === "tech_interview" ? "techInterview" : stageKey === "hr_interview" ? "hrInterview" : stageKey]: score }));
  };

  const advanceStage = () => {
    if (stage === "intro") { setStage("aptitude"); simulateStage("aptitude"); return; }
    const idx = currentStageIndex;
    if (idx < stages.length - 1) {
      const next = stages[idx + 1].key;
      setStage(next);
      simulateStage(next);
    } else {
      setStage("result");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
          <div className="flex items-center gap-2"><Rocket className="h-5 w-5 text-warning" /><span className="font-heading font-bold">Placement Simulation</span></div>
          <div />
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Progress */}
        {stage !== "intro" && stage !== "result" && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {stages.map((s, i) => (
              <React.Fragment key={s.key}>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${stage === s.key ? "gradient-primary text-primary-foreground" : i < currentStageIndex ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                  <s.icon className="h-4 w-4" /> {s.label}
                  {i < currentStageIndex && <CheckCircle className="h-4 w-4" />}
                </div>
                {i < stages.length - 1 && <div className={`w-8 h-0.5 ${i < currentStageIndex ? "bg-success" : "bg-border"}`} />}
              </React.Fragment>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center space-y-8">
              <div className="h-24 w-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto">
                <Rocket className="h-12 w-12 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-heading font-bold">Full Placement Simulation</h1>
              <p className="text-muted-foreground max-w-lg mx-auto">Experience the complete hiring pipeline: Aptitude → Technical → Tech Interview → HR Interview. Get a final verdict: Selected or Rejected.</p>
              <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto">
                {stages.map((s) => (
                  <Card key={s.key} className="border-0 shadow-soft">
                    <CardContent className="p-4 text-center">
                      <s.icon className={`h-6 w-6 mx-auto mb-2 ${s.color}`} />
                      <div className="text-xs font-medium">{s.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button onClick={advanceStage} size="lg" className="gradient-primary text-primary-foreground px-12 shadow-elegant">
                Start Simulation <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          )}

          {stage !== "intro" && stage !== "result" && (
            <motion.div key={stage} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-8">
              <Card className="border-0 shadow-soft">
                <CardContent className="p-12 text-center">
                  {(() => { const s = stages[currentStageIndex]; return s ? <s.icon className={`h-16 w-16 mx-auto mb-6 ${s.color}`} /> : null; })()}
                  <h2 className="text-2xl font-heading font-bold mb-4">{stages[currentStageIndex]?.label} Round Complete</h2>
                  <div className="text-5xl font-heading font-bold text-primary mb-4">
                    {Object.values(scores)[currentStageIndex]}/100
                  </div>
                  <Progress value={Object.values(scores)[currentStageIndex]} className="max-w-xs mx-auto h-3 mb-8" />
                  <p className="text-muted-foreground mb-8">
                    {Object.values(scores)[currentStageIndex] >= 60 ? "✅ Cleared this round!" : "⚠️ Below threshold, but proceeding..."}
                  </p>
                  <Button onClick={advanceStage} className="gradient-primary text-primary-foreground px-8">
                    {currentStageIndex < stages.length - 1 ? "Next Round" : "View Final Result"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {stage === "result" && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
              <div className="text-center glass-card rounded-2xl p-12">
                {isSelected ? (
                  <><Trophy className="h-20 w-20 mx-auto mb-6 text-success" />
                  <h1 className="text-4xl font-heading font-bold text-success mb-4">🎉 SELECTED!</h1></>
                ) : (
                  <><XCircle className="h-20 w-20 mx-auto mb-6 text-destructive" />
                  <h1 className="text-4xl font-heading font-bold text-destructive mb-4">Not Selected</h1></>
                )}
                <div className="text-6xl font-heading font-bold mb-2">{finalScore.toFixed(0)}</div>
                <div className="text-muted-foreground">Final Composite Score</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-primary">{scores.aptitude}</div>
                  <div className="text-xs text-muted-foreground">Aptitude (25%)</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-secondary">{scores.technical}</div>
                  <div className="text-xs text-muted-foreground">Technical (40%)</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-accent">{scores.techInterview}</div>
                  <div className="text-xs text-muted-foreground">Tech Interview (20%)</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-success">{scores.hrInterview}</div>
                  <div className="text-xs text-muted-foreground">HR Interview (15%)</div>
                </CardContent></Card>
              </div>

              <div className="flex items-center justify-center gap-4">
                <Link to="/dashboard"><Button variant="outline">Dashboard</Button></Link>
                <Button onClick={() => { setStage("intro"); setScores({ aptitude: 0, technical: 0, techInterview: 0, hrInterview: 0 }); }} className="gradient-primary text-primary-foreground">
                  Retry Simulation <Rocket className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default PlacementSimulation;
