import React, { useState, useEffect, useCallback } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Brain, Clock, ArrowLeft, ArrowRight, CheckCircle, Trophy, Loader2, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useProctoring } from "@/hooks/useProctoring";
import ProctoringGuard from "@/components/ProctoringGuard";

interface AptitudeQuestion {
  id: string;
  text: string;
  category: "quantitative" | "logical" | "verbal";
  options: string[];
  correctIndex: number;
}

const generateAptitudeQuestions = (): AptitudeQuestion[] => {
  const questions: AptitudeQuestion[] = [
    // Quantitative
    { id: "q1", text: "If 3x + 7 = 22, what is the value of x?", category: "quantitative", options: ["3", "5", "7", "15"], correctIndex: 1 },
    { id: "q2", text: "A train travels 360 km in 4 hours. What is its speed in m/s?", category: "quantitative", options: ["25 m/s", "30 m/s", "20 m/s", "15 m/s"], correctIndex: 0 },
    { id: "q3", text: "What is 15% of 240?", category: "quantitative", options: ["32", "36", "34", "38"], correctIndex: 1 },
    { id: "q4", text: "The ratio of boys to girls in a class is 3:5. If there are 40 students, how many girls?", category: "quantitative", options: ["15", "20", "25", "30"], correctIndex: 2 },
    { id: "q5", text: "If a product costs ₹800 after a 20% discount, what was the original price?", category: "quantitative", options: ["₹960", "₹1000", "₹1100", "₹900"], correctIndex: 1 },
    { id: "q6", text: "Find the compound interest on ₹10,000 at 10% per annum for 2 years.", category: "quantitative", options: ["₹2,000", "₹2,100", "₹2,200", "₹1,900"], correctIndex: 1 },
    { id: "q7", text: "A pipe can fill a tank in 6 hours, another in 8 hours. Together, how long?", category: "quantitative", options: ["3.43 hrs", "3 hrs", "4 hrs", "2.5 hrs"], correctIndex: 0 },
    { id: "q8", text: "If the area of a circle is 154 cm², find its radius. (π = 22/7)", category: "quantitative", options: ["7 cm", "14 cm", "49 cm", "21 cm"], correctIndex: 0 },
    { id: "q9", text: "What is the average of the first 50 natural numbers?", category: "quantitative", options: ["25", "25.5", "26", "50"], correctIndex: 1 },
    { id: "q10", text: "A man walks 5 km North, then 12 km East. What is the shortest distance to the starting point?", category: "quantitative", options: ["13 km", "17 km", "7 km", "15 km"], correctIndex: 0 },
    // Logical
    { id: "q11", text: "Find the next in the series: 2, 6, 12, 20, 30, ?", category: "logical", options: ["40", "42", "38", "44"], correctIndex: 1 },
    { id: "q12", text: "If COMPUTER is coded as DPNQVUFS, how is MOUSE coded?", category: "logical", options: ["NPVTF", "LNTRD", "NPVUF", "NPVTE"], correctIndex: 0 },
    { id: "q13", text: "All roses are flowers. Some flowers fade quickly. Which conclusion follows?", category: "logical", options: ["All roses fade quickly", "Some roses may fade quickly", "No roses fade", "Roses are not flowers"], correctIndex: 1 },
    { id: "q14", text: "Find the odd one out: 3, 5, 11, 14, 17, 23", category: "logical", options: ["3", "5", "14", "23"], correctIndex: 2 },
    { id: "q15", text: "If A is the brother of B, B is the sister of C, C is the father of D, how is A related to D?", category: "logical", options: ["Uncle", "Father", "Grandfather", "Nephew"], correctIndex: 0 },
    { id: "q16", text: "Complete: Statement: All managers are leaders. Some leaders are innovators. Conclusion: Some managers are innovators.", category: "logical", options: ["Definitely true", "Probably true", "Definitely false", "Cannot be determined"], correctIndex: 3 },
    { id: "q17", text: "Which number replaces ?: 8, 27, 64, 125, ?", category: "logical", options: ["196", "216", "256", "225"], correctIndex: 1 },
    { id: "q18", text: "If DRIVE is written as IEVRD, how is LEVEL written?", category: "logical", options: ["LEVEL", "LEVE", "LEVLE", "LEVEL"], correctIndex: 0 },
    { id: "q19", text: "In a row of 40 students, Ravi is 7th from the left and Suresh is 12th from the right. How many students are between them?", category: "logical", options: ["21", "22", "20", "19"], correctIndex: 0 },
    { id: "q20", text: "Find the missing: ACE, BDF, CEG, ?", category: "logical", options: ["DFH", "DEG", "DEF", "DGH"], correctIndex: 0 },
    // Verbal
    { id: "q21", text: "Choose the synonym of 'Ubiquitous':", category: "verbal", options: ["Rare", "Omnipresent", "Unique", "Invisible"], correctIndex: 1 },
    { id: "q22", text: "Choose the antonym of 'Benevolent':", category: "verbal", options: ["Kind", "Generous", "Malevolent", "Compassionate"], correctIndex: 2 },
    { id: "q23", text: "Select the correctly spelled word:", category: "verbal", options: ["Accomodate", "Accommodate", "Acomodate", "Acommodate"], correctIndex: 1 },
    { id: "q24", text: "Fill in: The committee ___ divided on the issue.", category: "verbal", options: ["was", "were", "is", "are"], correctIndex: 0 },
    { id: "q25", text: "'To burn the midnight oil' means:", category: "verbal", options: ["To waste resources", "To work late at night", "To start a fire", "To cook late"], correctIndex: 1 },
    { id: "q26", text: "Choose the word most similar to 'Pragmatic':", category: "verbal", options: ["Idealistic", "Practical", "Theoretical", "Emotional"], correctIndex: 1 },
    { id: "q27", text: "Identify the error: 'Each of the students have completed their assignment.'", category: "verbal", options: ["Each", "have", "their", "assignment"], correctIndex: 1 },
    { id: "q28", text: "Choose the best meaning: 'A penny for your thoughts'", category: "verbal", options: ["Asking for money", "Asking what someone is thinking", "Offering a penny", "Being cheap"], correctIndex: 1 },
    { id: "q29", text: "Select the word that best completes: 'The new policy was ___ by the board.'", category: "verbal", options: ["ratified", "rationing", "rationalized", "rarefied"], correctIndex: 0 },
    { id: "q30", text: "Choose the antonym of 'Ephemeral':", category: "verbal", options: ["Brief", "Lasting", "Fleeting", "Temporary"], correctIndex: 1 },
  ];
  return questions.sort(() => Math.random() - 0.5);
};

const AptitudeTest = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"setup" | "test" | "results">("setup");
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>("");
  const [proctoringActive, setProctoringActive] = useState(false);

  const proctoring = useProctoring({
    maxViolations: 3,
    requireCamera: true,
    preventCopy: true,
    preventRightClick: true,
    detectTabSwitch: true,
    enforceFullscreen: true,
    userId: user?.id || "",
    examType: "aptitude",
    onTerminate: () => {
      setPhase("results");
      setResults({ total_score: 0, is_eligible: false, terminated: true });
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
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const startTest = () => {
    setQuestions(generateAptitudeQuestions());
    setProctoringActive(true);
    setPhase("test");
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);

    const q = questions.length > 0 ? questions : generateAptitudeQuestions();
    let quant = 0, quantTotal = 0, logical = 0, logicalTotal = 0, verbal = 0, verbalTotal = 0;

    q.forEach((question) => {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correctIndex;
      if (question.category === "quantitative") { quantTotal++; if (isCorrect) quant++; }
      if (question.category === "logical") { logicalTotal++; if (isCorrect) logical++; }
      if (question.category === "verbal") { verbalTotal++; if (isCorrect) verbal++; }
    });

    const quantScore = quantTotal > 0 ? Math.round((quant / quantTotal) * 100) : 0;
    const logicalScore = logicalTotal > 0 ? Math.round((logical / logicalTotal) * 100) : 0;
    const verbalScore = verbalTotal > 0 ? Math.round((verbal / verbalTotal) * 100) : 0;
    const totalScore = Math.round((quantScore + logicalScore + verbalScore) / 3);
    const isEligible = totalScore >= 60;

    const result = {
      quantitative_score: quantScore,
      logical_score: logicalScore,
      verbal_score: verbalScore,
      total_score: totalScore,
      max_score: 100,
      percentile: Math.min(99, Math.round(totalScore * 0.95)),
      is_eligible: isEligible,
      cutoff_score: 60,
      time_taken_seconds: 45 * 60 - timeLeft,
    };

    if (user) {
      await supabase.from("aptitude_results").insert({
        user_id: user.id,
        branch_id: selectedBranch || null,
        ...result,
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
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <span className="font-heading font-bold">Aptitude Screening — Proctored</span>
              </div>
              <div className={`flex items-center gap-2 font-mono font-bold ${timeLeft < 300 ? "text-destructive" : "text-foreground"}`}>
                <Timer className="h-4 w-4" /> {formatTime(timeLeft)}
              </div>
            </div>
          </header>
          <main className="container mx-auto px-6 py-8 max-w-4xl">
            {current && (
              <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{current.category}</Badge>
                  <span className="text-sm text-muted-foreground">{currentIndex + 1} / {questions.length}</span>
                </div>
                <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8">
                    <h2 className="text-lg font-medium mb-6">{current.text}</h2>
                    <RadioGroup value={answers[current.id]?.toString()} onValueChange={(v) => setAnswers((p) => ({ ...p, [current.id]: parseInt(v) }))}>
                      {current.options.map((opt, i) => (
                        <div key={i} className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${answers[current.id] === i ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                          <RadioGroupItem value={i.toString()} id={`opt-${i}`} />
                          <Label htmlFor={`opt-${i}`} className="cursor-pointer flex-1">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>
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
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-heading font-bold">Aptitude Screening</span>
          </div>
          {phase === "test" && (
            <div className={`flex items-center gap-2 font-mono font-bold ${timeLeft < 300 ? "text-destructive" : "text-foreground"}`}>
              <Timer className="h-4 w-4" /> {formatTime(timeLeft)}
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {phase === "setup" && (
            <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-heading font-bold mb-4">Aptitude Screening Test</h1>
                <p className="text-muted-foreground max-w-xl mx-auto">30 questions across Quantitative, Logical Reasoning, and Verbal Ability. 45 minutes. Score above 60% to be eligible.</p>
              </div>

              <Card className="border-0 shadow-soft">
                <CardHeader><CardTitle className="font-heading">Select Your Branch (Optional)</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {branches.map((b) => (
                      <button key={b.id} onClick={() => setSelectedBranch(b.id)} className={`p-4 rounded-xl border-2 transition-all text-left ${selectedBranch === b.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                        <div className="text-2xl mb-1">{b.icon}</div>
                        <div className="text-sm font-medium">{b.name}</div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-3 gap-4">
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-primary">30</div>
                  <div className="text-sm text-muted-foreground">Questions</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-secondary">45</div>
                  <div className="text-sm text-muted-foreground">Minutes</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-2xl font-heading font-bold text-success">60%</div>
                  <div className="text-sm text-muted-foreground">Cutoff</div>
                </CardContent></Card>
              </div>

              <div className="text-center">
                <Button onClick={startTest} size="lg" className="gradient-primary text-primary-foreground px-12 shadow-elegant">
                  Start Test <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "test" && current && (
            <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="capitalize">{current.category}</Badge>
                <span className="text-sm text-muted-foreground">{currentIndex + 1} / {questions.length}</span>
              </div>
              <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />

              <Card className="border-0 shadow-soft">
                <CardContent className="p-8">
                  <h2 className="text-lg font-medium mb-6">{current.text}</h2>
                  <RadioGroup value={answers[current.id]?.toString()} onValueChange={(v) => setAnswers((p) => ({ ...p, [current.id]: parseInt(v) }))}>
                    {current.options.map((opt, i) => (
                      <div key={i} className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${answers[current.id] === i ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                        <RadioGroupItem value={i.toString()} id={`opt-${i}`} />
                        <Label htmlFor={`opt-${i}`} className="cursor-pointer flex-1">{opt}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Question Nav */}
              <div className="flex flex-wrap gap-2">
                {questions.map((_, i) => (
                  <button key={i} onClick={() => setCurrentIndex(i)} className={`h-8 w-8 rounded-lg text-xs font-medium transition-all ${i === currentIndex ? "gradient-primary text-primary-foreground" : answers[questions[i].id] !== undefined ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {i + 1}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <Button variant="outline" disabled={currentIndex === 0} onClick={() => setCurrentIndex((i) => i - 1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                {currentIndex < questions.length - 1 ? (
                  <Button onClick={() => setCurrentIndex((i) => i + 1)} className="gradient-primary text-primary-foreground">
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={submitting} className="bg-success text-success-foreground hover:bg-success/90">
                    {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                    Submit Test
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {phase === "results" && results && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="text-center">
                <Trophy className={`h-16 w-16 mx-auto mb-4 ${results.is_eligible ? "text-success" : "text-warning"}`} />
                <h1 className="text-3xl font-heading font-bold mb-2">
                  {results.is_eligible ? "🎉 Congratulations! You're Eligible!" : "Keep Improving!"}
                </h1>
                <p className="text-muted-foreground">Your aptitude screening results</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-3xl font-heading font-bold text-primary">{results.total_score}</div>
                  <div className="text-sm text-muted-foreground">Total Score</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-3xl font-heading font-bold text-secondary">{results.quantitative_score}</div>
                  <div className="text-sm text-muted-foreground">Quantitative</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-3xl font-heading font-bold text-accent">{results.logical_score}</div>
                  <div className="text-sm text-muted-foreground">Logical</div>
                </CardContent></Card>
                <Card className="border-0 shadow-soft"><CardContent className="p-6 text-center">
                  <div className="text-3xl font-heading font-bold text-success">{results.verbal_score}</div>
                  <div className="text-sm text-muted-foreground">Verbal</div>
                </CardContent></Card>
              </div>

              <Card className="border-0 shadow-soft">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium">Percentile Rank</span>
                    <span className="font-heading font-bold text-primary">{results.percentile}th</span>
                  </div>
                  <Progress value={results.percentile} className="h-3" />
                </CardContent>
              </Card>

              <div className="flex items-center justify-center gap-4">
                <Link to="/dashboard"><Button variant="outline">Back to Dashboard</Button></Link>
                <Link to="/technical"><Button className="gradient-primary text-primary-foreground">Next: Technical Test <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AptitudeTest;
