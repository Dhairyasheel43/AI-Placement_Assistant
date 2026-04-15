import React, { useState, useEffect, useCallback } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Clock, ArrowLeft, ArrowRight, CheckCircle, Trophy, Loader2, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useProctoring } from "@/hooks/useProctoring";
import ProctoringGuard from "@/components/ProctoringGuard";

interface TechQuestion {
  id: string;
  text: string;
  topic: string;
  type: "mcq" | "subjective";
  options?: string[];
  correctIndex?: number;
  correctAnswer?: string;
}

const branchQuestions: Record<string, TechQuestion[]> = {
  Engineering: [
    { id: "e1", text: "What is the time complexity of Binary Search?", topic: "DSA", type: "mcq", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correctIndex: 1 },
    { id: "e2", text: "Which normal form eliminates transitive dependency?", topic: "DBMS", type: "mcq", options: ["1NF", "2NF", "3NF", "BCNF"], correctIndex: 2 },
    { id: "e3", text: "What is a deadlock in operating systems?", topic: "OS", type: "mcq", options: ["A process running infinitely", "Two+ processes waiting for each other's resources", "A crashed process", "Memory overflow"], correctIndex: 1 },
    { id: "e4", text: "Which OOP principle allows a child class to have methods with the same name as parent?", topic: "OOP", type: "mcq", options: ["Encapsulation", "Abstraction", "Polymorphism", "Inheritance"], correctIndex: 2 },
    { id: "e5", text: "What protocol is used for secure web communication?", topic: "Networking", type: "mcq", options: ["HTTP", "FTP", "HTTPS", "SMTP"], correctIndex: 2 },
    { id: "e6", text: "Explain the difference between Stack and Queue with real-world examples.", topic: "DSA", type: "subjective", correctAnswer: "Stack follows LIFO (Last In First Out) - like a stack of plates. Queue follows FIFO (First In First Out) - like a line at a ticket counter." },
    { id: "e7", text: "What is the difference between process and thread?", topic: "OS", type: "subjective", correctAnswer: "A process is an independent program in execution with its own memory space. A thread is a lightweight sub-process that shares memory with other threads in the same process." },
    { id: "e8", text: "What is SQL injection and how can it be prevented?", topic: "DBMS", type: "subjective", correctAnswer: "SQL injection is a code injection technique using malicious SQL statements. Prevention includes parameterized queries, input validation, and using ORMs." },
  ],
  MBA: [
    { id: "m1", text: "Which framework is used for analyzing competitive forces in an industry?", topic: "Strategy", type: "mcq", options: ["SWOT Analysis", "Porter's Five Forces", "BCG Matrix", "PESTLE"], correctIndex: 1 },
    { id: "m2", text: "What is the primary purpose of a cash flow statement?", topic: "Finance", type: "mcq", options: ["Show profitability", "Show cash movements", "Show assets", "Show liabilities"], correctIndex: 1 },
    { id: "m3", text: "ROI stands for:", topic: "Finance", type: "mcq", options: ["Rate of Interest", "Return on Investment", "Revenue of Industry", "Risk of Investment"], correctIndex: 1 },
    { id: "m4", text: "Analyze how a startup should approach market entry for a SaaS product in India.", topic: "Case Studies", type: "subjective", correctAnswer: "Consider market size, competition, pricing strategy, distribution channels, regulatory environment, and go-to-market strategy." },
    { id: "m5", text: "What is the significance of Net Promoter Score (NPS)?", topic: "Marketing", type: "mcq", options: ["Measures revenue", "Measures customer loyalty", "Measures costs", "Measures inventory"], correctIndex: 1 },
  ],
  Commerce: [
    { id: "c1", text: "Which accounting standard deals with revenue recognition?", topic: "Accounting", type: "mcq", options: ["AS-1", "AS-9", "AS-15", "AS-22"], correctIndex: 1 },
    { id: "c2", text: "GST was implemented in India in which year?", topic: "Taxation", type: "mcq", options: ["2015", "2016", "2017", "2018"], correctIndex: 2 },
    { id: "c3", text: "What is the difference between fiscal policy and monetary policy?", topic: "Economics", type: "subjective", correctAnswer: "Fiscal policy involves government spending and taxation decisions. Monetary policy involves central bank actions on money supply and interest rates." },
    { id: "c4", text: "What is the formula for Current Ratio?", topic: "Financial Analysis", type: "mcq", options: ["Total Assets/Total Liabilities", "Current Assets/Current Liabilities", "Net Income/Sales", "Equity/Debt"], correctIndex: 1 },
  ],
  Pharmacy: [
    { id: "p1", text: "Which phase of clinical trial involves testing on healthy volunteers?", topic: "Clinical Trials", type: "mcq", options: ["Phase I", "Phase II", "Phase III", "Phase IV"], correctIndex: 0 },
    { id: "p2", text: "What is bioavailability?", topic: "Pharmacology", type: "mcq", options: ["Drug absorption rate", "Fraction of drug reaching systemic circulation", "Drug elimination rate", "Drug distribution"], correctIndex: 1 },
    { id: "p3", text: "Explain the mechanism of action of paracetamol.", topic: "Drug Chemistry", type: "subjective", correctAnswer: "Paracetamol inhibits COX enzymes in the brain, reducing prostaglandin synthesis which decreases pain and fever." },
  ],
};

const TechnicalTest = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"setup" | "test" | "results">("setup");
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>("");
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [questions, setQuestions] = useState<TechQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(60 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [proctoringActive, setProctoringActive] = useState(false);

  const proctoring = useProctoring({
    maxViolations: 3,
    requireCamera: true,
    preventCopy: true,
    preventRightClick: true,
    detectTabSwitch: true,
    enforceFullscreen: true,
    userId: user?.id || "",
    examType: "technical",
    onTerminate: () => {
      setPhase("results");
      setResults({ total_score: 0, terminated: true, topic_breakdown: {}, weaknesses: [], strengths: [] });
    },
  });

  useEffect(() => {
    supabase.from("branches").select("*").eq("is_active", true).then(({ data }) => {
      if (data) setBranches(data);
    });
  }, []);

  useEffect(() => {
    if (phase !== "test") return;
    const timer = setInterval(() => {
      setTimeLeft((t) => { if (t <= 1) { clearInterval(timer); handleSubmit(); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const startTest = () => {
    const qs = branchQuestions[selectedBranchName] || branchQuestions["Engineering"];
    setQuestions(qs.sort(() => Math.random() - 0.5));
    setProctoringActive(true);
    setPhase("test");
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);

    const topicScores: Record<string, { correct: number; total: number }> = {};
    let totalCorrect = 0;

    for (const q of questions) {
      if (!topicScores[q.topic]) topicScores[q.topic] = { correct: 0, total: 0 };
      topicScores[q.topic].total++;

      if (q.type === "mcq" && answers[q.id] !== undefined) {
        if (parseInt(answers[q.id]) === q.correctIndex) {
          topicScores[q.topic].correct++;
          totalCorrect++;
        }
      } else if (q.type === "subjective" && answers[q.id]) {
        // AI evaluation for subjective
        try {
          const { data } = await supabase.functions.invoke("evaluate-answer", {
            body: { question: q.text, studentAnswer: answers[q.id], correctAnswer: q.correctAnswer, questionType: "subjective" },
          });
          if (data?.score >= 50) {
            topicScores[q.topic].correct++;
            totalCorrect++;
          }
        } catch { /* fallback */ }
      }
    }

    const totalScore = Math.round((totalCorrect / questions.length) * 100);
    const breakdown: Record<string, number> = {};
    const weaknesses: string[] = [];
    const strengths: string[] = [];

    Object.entries(topicScores).forEach(([topic, { correct, total }]) => {
      const pct = Math.round((correct / total) * 100);
      breakdown[topic] = pct;
      if (pct < 50) weaknesses.push(topic);
      else if (pct >= 75) strengths.push(topic);
    });

    const result = { total_score: totalScore, max_score: 100, topic_breakdown: breakdown, weaknesses, strengths, percentile: Math.min(99, Math.round(totalScore * 0.93)) };

    if (user) {
      await supabase.from("technical_scores").insert({
        user_id: user.id, branch_id: selectedBranch || null, total_score: totalScore, max_score: 100,
        topic_breakdown: breakdown, weaknesses, strengths, time_taken_seconds: 60 * 60 - timeLeft, percentile: result.percentile,
      });
    }

    setResults(result);
    setPhase("results");
    setSubmitting(false);
  }, [answers, questions, timeLeft, user, selectedBranch, submitting]);

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
  const current = questions[currentIndex];

  if (proctoringActive && phase === "test") {
    return (
      <ProctoringGuard
        cameraStream={proctoring.state.cameraStream}
        cameraEnabled={proctoring.state.cameraEnabled}
        violations={proctoring.state.violations}
        maxViolations={3}
        isTerminated={proctoring.state.isTerminated}
        warningMessage={proctoring.state.warningMessage}
        isReady={proctoring.state.isReady}
        onInitialize={proctoring.initialize}
        onTerminated={() => navigate("/dashboard")}
      >
        <div className="min-h-screen bg-background">
          <header className="border-b glass-card-strong sticky top-0 z-50">
            <div className="container mx-auto flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-2"><Target className="h-5 w-5 text-secondary" /><span className="font-heading font-bold">Technical Test — Proctored</span></div>
              <div className={`font-mono font-bold ${timeLeft < 300 ? "text-destructive" : ""}`}><Timer className="inline h-4 w-4 mr-1" />{formatTime(timeLeft)}</div>
            </div>
          </header>
          <main className="container mx-auto px-6 py-8 max-w-4xl">
            {current && (
              <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{current.topic}</Badge>
                  <span className="text-sm text-muted-foreground">{currentIndex + 1} / {questions.length}</span>
                </div>
                <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8">
                    <Badge variant="outline" className="text-xs mb-4">{current.type === "mcq" ? "Multiple Choice" : "Subjective"}</Badge>
                    <h2 className="text-lg font-medium mb-6">{current.text}</h2>
                    {current.type === "mcq" && current.options ? (
                      <RadioGroup value={answers[current.id]} onValueChange={(v) => setAnswers((p) => ({ ...p, [current.id]: v }))}>
                        {current.options.map((opt, i) => (
                          <div key={i} className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${answers[current.id] === i.toString() ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/30"}`}>
                            <RadioGroupItem value={i.toString()} id={`opt-${i}`} />
                            <Label htmlFor={`opt-${i}`} className="cursor-pointer flex-1">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    ) : (
                      <Textarea placeholder="Write your answer here..." value={answers[current.id] || ""} onChange={(e) => setAnswers((p) => ({ ...p, [current.id]: e.target.value }))} className="min-h-[150px]" />
                    )}
                  </CardContent>
                </Card>
                <div className="flex items-center justify-between">
                  <Button variant="outline" disabled={currentIndex === 0} onClick={() => setCurrentIndex((i) => i - 1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                  </Button>
                  {currentIndex < questions.length - 1 ? (
                    <Button onClick={() => setCurrentIndex((i) => i + 1)} className="gradient-primary text-primary-foreground">
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={handleSubmit} disabled={submitting} className="bg-success text-success-foreground">
                      {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />} Submit
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </main>
        </div>
      </ProctoringGuard>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-2"><Target className="h-5 w-5 text-secondary" /><span className="font-heading font-bold">Technical Evaluation</span></div>
          {phase === "test" && <div className={`font-mono font-bold ${timeLeft < 300 ? "text-destructive" : ""}`}><Timer className="inline h-4 w-4 mr-1" />{formatTime(timeLeft)}</div>}
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {phase === "setup" && (
            <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-heading font-bold mb-4">Technical Evaluation</h1>
                <p className="text-muted-foreground">Branch-specific technical assessment with MCQ and subjective questions.</p>
              </div>
              <Card className="border-0 shadow-soft">
                <CardHeader><CardTitle className="font-heading">Select Your Branch</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {branches.map((b) => (
                      <button key={b.id} onClick={() => { setSelectedBranch(b.id); setSelectedBranchName(b.name); }}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${selectedBranch === b.id ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/50"}`}>
                        <div className="text-2xl mb-1">{b.icon}</div>
                        <div className="text-sm font-medium">{b.name}</div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <div className="text-center">
                <Button onClick={startTest} size="lg" disabled={!selectedBranch} className="gradient-primary text-primary-foreground px-12 shadow-elegant">
                  Start Technical Test <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "test" && current && (
            <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{current.topic}</Badge>
                <span className="text-sm text-muted-foreground">{currentIndex + 1} / {questions.length}</span>
              </div>
              <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />

              <Card className="border-0 shadow-soft">
                <CardContent className="p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline" className="text-xs">{current.type === "mcq" ? "Multiple Choice" : "Subjective"}</Badge>
                  </div>
                  <h2 className="text-lg font-medium mb-6">{current.text}</h2>
                  {current.type === "mcq" && current.options ? (
                    <RadioGroup value={answers[current.id]} onValueChange={(v) => setAnswers((p) => ({ ...p, [current.id]: v }))}>
                      {current.options.map((opt, i) => (
                        <div key={i} className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${answers[current.id] === i.toString() ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/30"}`}>
                          <RadioGroupItem value={i.toString()} id={`opt-${i}`} />
                          <Label htmlFor={`opt-${i}`} className="cursor-pointer flex-1">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <Textarea placeholder="Write your answer here..." value={answers[current.id] || ""} onChange={(e) => setAnswers((p) => ({ ...p, [current.id]: e.target.value }))} className="min-h-[150px]" />
                  )}
                </CardContent>
              </Card>

              <div className="flex items-center justify-between">
                <Button variant="outline" disabled={currentIndex === 0} onClick={() => setCurrentIndex((i) => i - 1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                {currentIndex < questions.length - 1 ? (
                  <Button onClick={() => setCurrentIndex((i) => i + 1)} className="gradient-primary text-primary-foreground">
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={submitting} className="bg-success text-success-foreground">
                    {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />} Submit
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {phase === "results" && results && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="text-center">
                <Trophy className={`h-16 w-16 mx-auto mb-4 ${results.total_score >= 60 ? "text-success" : "text-warning"}`} />
                <h1 className="text-3xl font-heading font-bold mb-2">Technical Evaluation Complete</h1>
                <div className="text-5xl font-heading font-bold text-secondary mt-4">{results.total_score}/100</div>
              </div>

              <Card className="border-0 shadow-soft">
                <CardHeader><CardTitle className="font-heading">Topic-wise Breakdown</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(results.topic_breakdown as Record<string, number>).map(([topic, score]) => (
                    <div key={topic} className="flex items-center gap-4">
                      <span className="w-28 text-sm font-medium">{topic}</span>
                      <Progress value={score} className="flex-1 h-3" />
                      <span className="text-sm font-bold w-12 text-right">{score}%</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {results.weaknesses.length > 0 && (
                <Card className="border-0 shadow-soft border-l-4 border-l-warning">
                  <CardContent className="p-6">
                    <h3 className="font-heading font-semibold mb-2">Areas to Improve</h3>
                    <div className="flex flex-wrap gap-2">{results.weaknesses.map((w: string) => <Badge key={w} variant="secondary">{w}</Badge>)}</div>
                  </CardContent>
                </Card>
              )}

              <div className="flex items-center justify-center gap-4">
                <Link to="/dashboard"><Button variant="outline">Dashboard</Button></Link>
                <Link to="/interview"><Button className="gradient-primary text-primary-foreground">Next: AI Interview <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default TechnicalTest;
