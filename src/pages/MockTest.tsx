import React, { useState, useEffect, useCallback } from "react";
import { Navigate, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Brain, Clock, ArrowLeft, ArrowRight, CheckCircle, BookOpen,
  Timer, Flag, Loader2, AlertTriangle, Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface QuestionData {
  id: string;
  question_text: string;
  type: string;
  options: string[] | null;
  correct_answer: string | null;
  points: number;
}

interface TestData {
  id: string;
  title: string;
  category: string;
  difficulty_level: number;
  duration_minutes: number;
  stream_id: string | null;
}

interface StreamData {
  id: string;
  name: string;
  icon: string | null;
}

interface EvalResult {
  qId: string;
  correct: boolean;
  score: number;
  feedback: string;
  points: number;
}

type TestPhase = "select" | "test" | "submitting" | "results";

const MockTest = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const preSelectedStream = searchParams.get("stream") || "";

  const [phase, setPhase] = useState<TestPhase>("select");
  const [streams, setStreams] = useState<StreamData[]>([]);
  const [tests, setTests] = useState<TestData[]>([]);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [selectedStream, setSelectedStream] = useState(preSelectedStream);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTest, setSelectedTest] = useState<TestData | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [results, setResults] = useState<{ score: number; total: number; pct: number; details: EvalResult[] } | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load streams and tests
  useEffect(() => {
    const load = async () => {
      const [sRes, tRes] = await Promise.all([
        supabase.from("streams").select("*"),
        supabase.from("tests").select("*"),
      ]);
      if (sRes.data) setStreams(sRes.data as StreamData[]);
      if (tRes.data) setTests(tRes.data as TestData[]);
      setLoading(false);
    };
    load();
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== "test" || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  if (!user) return <Navigate to="/auth" />;

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const filteredTests = tests.filter((t) => {
    const stream = streams.find((s) => s.id === t.stream_id);
    const matchStream = !selectedStream || (stream && stream.name === selectedStream);
    const matchCat = !selectedCategory || t.category === selectedCategory;
    return matchStream && matchCat;
  });

  const categories = [...new Set(tests.map((t) => t.category))];

  const handleStartTest = async (test: TestData) => {
    try {
      // Fetch questions for this test
      const { data: qs, error } = await supabase
        .from("questions")
        .select("*")
        .eq("test_id", test.id);
      if (error || !qs || qs.length === 0) {
        toast({ title: "No questions available", description: "This test has no questions yet.", variant: "destructive" });
        return;
      }
      setQuestions(qs.map((q: any) => ({
        id: q.id,
        question_text: q.question_text,
        type: q.type,
        options: q.options ? (typeof q.options === "string" ? JSON.parse(q.options) : q.options) : null,
        correct_answer: q.correct_answer,
        points: q.points,
      })));

      // Create attempt
      const { data: attempt, error: attErr } = await supabase
        .from("test_attempts")
        .insert({ student_id: user.id, test_id: test.id, difficulty_used: test.difficulty_level })
        .select()
        .single();
      if (attErr) throw attErr;
      setAttemptId(attempt.id);

      setSelectedTest(test);
      setPhase("test");
      setTimeLeft(test.duration_minutes * 60);
      setAnswers({});
      setCurrentQ(0);
    } catch (err: any) {
      toast({ title: "Failed to start test", description: err.message, variant: "destructive" });
    }
  };

  const handleSubmit = useCallback(async () => {
    if (phase === "submitting" || phase === "results") return;
    setPhase("submitting");

    try {
      let totalScore = 0;
      const totalPoints = questions.reduce((s, q) => s + q.points, 0);
      const details: EvalResult[] = [];

      // Evaluate each question
      for (const q of questions) {
        const userAns = answers[q.id] || "";
        let correct = false;
        let score = 0;
        let feedback = "No answer provided.";

        if (userAns.trim()) {
          if (q.type === "mcq") {
            correct = userAns === q.correct_answer;
            score = correct ? q.points : 0;
            feedback = correct ? "Correct! Well done." : `Incorrect. The correct answer is: ${q.correct_answer}`;
          } else {
            // Use AI for short answer
            try {
              const { data: evalData, error: evalErr } = await supabase.functions.invoke("evaluate-answer", {
                body: {
                  question: q.question_text,
                  studentAnswer: userAns,
                  correctAnswer: q.correct_answer || "",
                  questionType: q.type,
                },
              });
              if (evalErr) throw evalErr;
              if (evalData && !evalData.error) {
                correct = evalData.is_correct;
                score = Math.round((evalData.score / 100) * q.points);
                feedback = evalData.feedback;
              } else {
                // Fallback
                correct = userAns.trim().length > 20;
                score = correct ? Math.round(q.points * 0.6) : 0;
                feedback = evalData?.error || "AI evaluation unavailable. Scored based on answer length.";
              }
            } catch {
              correct = userAns.trim().length > 20;
              score = correct ? Math.round(q.points * 0.6) : 0;
              feedback = "AI evaluation unavailable. Scored based on answer length.";
            }
          }
        }

        totalScore += score;
        details.push({ qId: q.id, correct, score, feedback, points: q.points });

        // Save answer to DB
        if (attemptId) {
          await supabase.from("answers").insert({
            attempt_id: attemptId,
            question_id: q.id,
            student_answer: userAns || null,
            is_correct: correct,
            ai_feedback: feedback,
          });
        }
      }

      // Update attempt
      if (attemptId) {
        await supabase.from("test_attempts").update({
          score: totalScore,
          total_points: totalPoints,
          completed_at: new Date().toISOString(),
        }).eq("id", attemptId);
      }

      const pct = Math.round((totalScore / totalPoints) * 100);
      setResults({ score: totalScore, total: totalPoints, pct, details });
      setPhase("results");
    } catch (err: any) {
      toast({ title: "Submission error", description: err.message, variant: "destructive" });
      setPhase("test");
    }
  }, [phase, questions, answers, attemptId, user]);

  const q = questions[currentQ];
  const progress = questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;
  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.trim()).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <ArrowLeft className="w-4 h-4" />
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">Mock Test</span>
          </Link>
          {phase === "test" && (
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground hidden sm:block">
                {answeredCount}/{questions.length} answered
              </span>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${timeLeft < 60 ? "border-destructive bg-destructive/5" : "border-border"}`}>
                <Timer className={`w-4 h-4 ${timeLeft < 60 ? "text-destructive" : "text-warning"}`} />
                <span className={`font-mono font-bold text-sm ${timeLeft < 60 ? "text-destructive" : ""}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {/* SELECT PHASE */}
          {phase === "select" && (
            <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
              <div className="text-center">
                <h1 className="font-display text-4xl font-bold mb-3">Start a Mock Test</h1>
                <p className="text-muted-foreground text-lg">Choose your stream and category, then select a test to begin.</p>
              </div>

              {/* Stream Selection */}
              <Card>
                <CardHeader><CardTitle className="font-display">Select Stream</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    <button
                      onClick={() => setSelectedStream("")}
                      className={`p-4 rounded-xl border text-center transition-all font-medium text-sm ${
                        !selectedStream ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/30"
                      }`}
                    >
                      All Streams
                    </button>
                    {streams.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSelectedStream(s.name)}
                        className={`p-4 rounded-xl border text-center transition-all font-medium text-sm ${
                          selectedStream === s.name ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/30"
                        }`}
                      >
                        <span className="text-xl block mb-1">{s.icon}</span>
                        {s.name}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Category Selection */}
              <Card>
                <CardHeader><CardTitle className="font-display">Select Category</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setSelectedCategory("")}
                      className={`px-5 py-2.5 rounded-xl border transition-all font-medium text-sm capitalize ${
                        !selectedCategory ? "border-secondary bg-secondary/10 text-secondary" : "border-border hover:border-secondary/30"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c}
                        onClick={() => setSelectedCategory(c)}
                        className={`px-5 py-2.5 rounded-xl border transition-all font-medium text-sm capitalize ${
                          selectedCategory === c ? "border-secondary bg-secondary/10 text-secondary" : "border-border hover:border-secondary/30"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Available Tests */}
              <div>
                <h2 className="font-display text-xl font-bold mb-4">Available Tests ({filteredTests.length})</h2>
                {filteredTests.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTests.map((t) => {
                      const stream = streams.find((s) => s.id === t.stream_id);
                      return (
                        <Card key={t.id} className="hover:border-primary/30 hover:shadow-lg transition-all group cursor-pointer" onClick={() => handleStartTest(t)}>
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-3">
                              <Badge variant="outline" className="capitalize text-xs">{t.category}</Badge>
                              <Badge variant="secondary" className="text-xs">
                                {t.difficulty_level === 1 ? "Easy" : t.difficulty_level === 2 ? "Medium" : "Hard"}
                              </Badge>
                            </div>
                            <h3 className="font-display font-bold text-lg mb-1 group-hover:text-primary transition-colors">{t.title}</h3>
                            {stream && <p className="text-xs text-muted-foreground mb-3">{stream.icon} {stream.name}</p>}
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {t.duration_minutes} min</span>
                              <span className="text-primary font-semibold group-hover:underline">Start →</span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      {loading ? "Loading tests..." : "No tests available for this combination."}
                    </CardContent>
                  </Card>
                )}
              </div>
            </motion.div>
          )}

          {/* TEST PHASE */}
          {phase === "test" && q && (
            <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-sm text-muted-foreground">
                    Question {currentQ + 1} of {questions.length}
                  </span>
                  {selectedTest && <p className="text-xs text-muted-foreground">{selectedTest.title}</p>}
                </div>
                <Badge variant="outline" className="text-sm">{q.points} pts</Badge>
              </div>
              <Progress value={progress} className="h-2" />

              {/* Question Navigation */}
              <div className="flex gap-2 flex-wrap">
                {questions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentQ(i)}
                    className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                      i === currentQ
                        ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/25"
                        : answers[questions[i].id]?.trim()
                        ? "bg-success/15 text-success border border-success/30"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <Card className="border-border/80">
                <CardContent className="p-8">
                  <h2 className="font-display text-xl font-bold mb-8 leading-relaxed">{q.question_text}</h2>

                  {q.type === "mcq" && q.options ? (
                    <RadioGroup
                      value={answers[q.id] || ""}
                      onValueChange={(val) => setAnswers({ ...answers, [q.id]: val })}
                      className="space-y-3"
                    >
                      {q.options.map((opt) => (
                        <div
                          key={opt}
                          className={`flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer hover:bg-muted/30 ${
                            answers[q.id] === opt ? "border-primary bg-primary/5 shadow-sm" : "border-border"
                          }`}
                        >
                          <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                          <Label htmlFor={`${q.id}-${opt}`} className="cursor-pointer flex-1 text-sm">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <Textarea
                      value={answers[q.id] || ""}
                      onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                      placeholder="Type your answer here... Be detailed and specific."
                      rows={6}
                      className="resize-none"
                    />
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-between items-center">
                <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)} size="lg">
                  <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <span className="text-sm text-muted-foreground hidden sm:block">
                  {answeredCount} of {questions.length} answered
                </span>
                {currentQ < questions.length - 1 ? (
                  <Button onClick={() => setCurrentQ(currentQ + 1)} size="lg">
                    Next <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button className="gradient-primary border-0 text-primary-foreground shadow-lg shadow-primary/25" onClick={handleSubmit} size="lg">
                    <Flag className="w-4 h-4 mr-1" /> Submit Test
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {/* SUBMITTING */}
          {phase === "submitting" && (
            <motion.div key="submitting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-6" />
              <h2 className="font-display text-2xl font-bold mb-2">Evaluating Your Answers...</h2>
              <p className="text-muted-foreground">AI is analyzing your responses. This may take a moment.</p>
            </motion.div>
          )}

          {/* RESULTS PHASE */}
          {phase === "results" && results && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="text-center py-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
                    results.pct >= 70 ? "bg-success/10" : results.pct >= 40 ? "bg-warning/10" : "bg-destructive/10"
                  }`}
                >
                  <Trophy className={`w-12 h-12 ${
                    results.pct >= 70 ? "text-success" : results.pct >= 40 ? "text-warning" : "text-destructive"
                  }`} />
                </motion.div>
                <h1 className="font-display text-4xl font-bold mb-3">Test Complete!</h1>
                <p className="text-2xl mb-1">
                  You scored <span className="font-bold text-primary">{results.score}</span> out of{" "}
                  <span className="font-bold">{results.total}</span>
                </p>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mt-2 ${
                  results.pct >= 70 ? "bg-success/10 text-success" : results.pct >= 40 ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                }`}>
                  {results.pct}% — {results.pct >= 70 ? "Excellent!" : results.pct >= 40 ? "Good effort!" : "Keep practicing!"}
                </div>
              </div>

              <div className="space-y-4">
                {results.details.map((d, i) => (
                  <Card key={d.qId} className={`border-l-4 ${d.correct ? "border-l-success" : "border-l-destructive"}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-semibold text-sm mb-2">Q{i + 1}: {questions[i]?.question_text}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{d.feedback}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Score: {d.score}/{d.points} points
                          </p>
                        </div>
                        <Badge
                          variant={d.correct ? "default" : "destructive"}
                          className={d.correct ? "bg-success/10 text-success border-success/30 shrink-0" : "shrink-0"}
                        >
                          {d.correct ? "✓ Correct" : "✗ Incorrect"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex gap-4 justify-center pt-4">
                <Button size="lg" className="gradient-primary border-0 text-primary-foreground shadow-lg shadow-primary/25" onClick={() => { setPhase("select"); setResults(null); setAttemptId(null); }}>
                  Take Another Test
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/dashboard">Back to Dashboard</Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MockTest;
