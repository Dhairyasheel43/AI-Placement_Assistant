import React, { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Brain, Clock, ArrowLeft, ArrowRight, CheckCircle,
  BookOpen, Timer, Flag
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: number;
  text: string;
  type: "mcq" | "short";
  options?: string[];
  correctAnswer: string;
  points: number;
}

const sampleQuestions: Question[] = [
  {
    id: 1, type: "mcq", points: 10,
    text: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    correctAnswer: "O(log n)",
  },
  {
    id: 2, type: "mcq", points: 10,
    text: "Which data structure uses FIFO principle?",
    options: ["Stack", "Queue", "Tree", "Graph"],
    correctAnswer: "Queue",
  },
  {
    id: 3, type: "mcq", points: 10,
    text: "What does SQL stand for?",
    options: ["Structured Query Language", "Simple Query Language", "Standard Query Logic", "System Query Language"],
    correctAnswer: "Structured Query Language",
  },
  {
    id: 4, type: "short", points: 15,
    text: "Explain the difference between TCP and UDP protocols in 2-3 sentences.",
    correctAnswer: "",
  },
  {
    id: 5, type: "mcq", points: 10,
    text: "Which sorting algorithm has the best average-case time complexity?",
    options: ["Bubble Sort", "Merge Sort", "Selection Sort", "Insertion Sort"],
    correctAnswer: "Merge Sort",
  },
  {
    id: 6, type: "mcq", points: 10,
    text: "What is the purpose of an index in a database?",
    options: ["Store data", "Speed up queries", "Encrypt data", "Compress tables"],
    correctAnswer: "Speed up queries",
  },
  {
    id: 7, type: "short", points: 15,
    text: "What are the SOLID principles in object-oriented programming? Name at least three.",
    correctAnswer: "",
  },
  {
    id: 8, type: "mcq", points: 10,
    text: "In React, what hook is used for side effects?",
    options: ["useState", "useEffect", "useContext", "useRef"],
    correctAnswer: "useEffect",
  },
];

type TestPhase = "select" | "test" | "results";

const streams = ["Engineering", "Commerce", "MCA", "BCA", "BBA"];
const categories = ["Technical", "Aptitude", "HR"];

const MockTest = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [phase, setPhase] = useState<TestPhase>("select");
  const [selectedStream, setSelectedStream] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [results, setResults] = useState<{ score: number; total: number; details: { qId: number; correct: boolean; feedback: string }[] } | null>(null);

  if (!user) return <Navigate to="/auth" />;

  // Timer
  useEffect(() => {
    if (phase !== "test") return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const handleStartTest = () => {
    if (!selectedStream || !selectedCategory) {
      toast({ title: "Select both stream and category", variant: "destructive" });
      return;
    }
    setPhase("test");
    setTimeLeft(600);
    setAnswers({});
    setCurrentQ(0);
  };

  const handleSubmit = () => {
    let score = 0;
    const details = sampleQuestions.map((q) => {
      const userAns = answers[q.id] || "";
      const correct = q.type === "mcq" ? userAns === q.correctAnswer : userAns.trim().length > 10;
      if (correct) score += q.points;
      return {
        qId: q.id,
        correct,
        feedback: correct
          ? "Correct! Well done."
          : q.type === "mcq"
          ? `Incorrect. The correct answer is: ${q.correctAnswer}`
          : "Your answer needs more detail. Try to elaborate with specific examples.",
      };
    });
    const total = sampleQuestions.reduce((s, q) => s + q.points, 0);
    setResults({ score, total, details });
    setPhase("results");
  };

  const q = sampleQuestions[currentQ];
  const progress = ((currentQ + 1) / sampleQuestions.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">Mock Test</span>
          </Link>
          {phase === "test" && (
            <div className="flex items-center gap-2 text-sm">
              <Timer className="w-4 h-4 text-warning" />
              <span className={`font-mono font-bold ${timeLeft < 60 ? "text-destructive" : ""}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <AnimatePresence mode="wait">
          {/* SELECT PHASE */}
          {phase === "select" && (
            <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="text-center mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Start a Mock Test</h1>
                <p className="text-muted-foreground">Choose your stream and category to begin.</p>
              </div>

              <Card>
                <CardHeader><CardTitle className="font-display">Select Stream</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {streams.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedStream(s)}
                        className={`p-4 rounded-xl border text-center transition-all font-medium ${
                          selectedStream === s ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="font-display">Select Category</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {categories.map((c) => (
                      <button
                        key={c}
                        onClick={() => setSelectedCategory(c)}
                        className={`p-4 rounded-xl border text-center transition-all font-medium ${
                          selectedCategory === c ? "border-secondary bg-secondary/10 text-secondary" : "border-border hover:border-secondary/50"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button size="lg" className="gradient-primary border-0 text-primary-foreground px-12" onClick={handleStartTest}>
                  <BookOpen className="w-5 h-5 mr-2" /> Begin Test
                </Button>
              </div>
            </motion.div>
          )}

          {/* TEST PHASE */}
          {phase === "test" && q && (
            <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Question {currentQ + 1} of {sampleQuestions.length}
                </span>
                <Badge variant="outline">{q.points} pts</Badge>
              </div>
              <Progress value={progress} className="h-2" />

              {/* Question Navigation */}
              <div className="flex gap-2 flex-wrap">
                {sampleQuestions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentQ(i)}
                    className={`w-8 h-8 rounded-md text-xs font-medium transition-all ${
                      i === currentQ
                        ? "gradient-primary text-primary-foreground"
                        : answers[sampleQuestions[i].id]
                        ? "bg-success/20 text-success border border-success/50"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <Card>
                <CardContent className="p-6">
                  <h2 className="font-display text-xl font-semibold mb-6">{q.text}</h2>

                  {q.type === "mcq" && q.options ? (
                    <RadioGroup
                      value={answers[q.id] || ""}
                      onValueChange={(val) => setAnswers({ ...answers, [q.id]: val })}
                      className="space-y-3"
                    >
                      {q.options.map((opt) => (
                        <div
                          key={opt}
                          className={`flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer ${
                            answers[q.id] === opt ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                          }`}
                        >
                          <RadioGroupItem value={opt} id={opt} />
                          <Label htmlFor={opt} className="cursor-pointer flex-1">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <Textarea
                      value={answers[q.id] || ""}
                      onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                      placeholder="Type your answer here..."
                      rows={5}
                    />
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                {currentQ < sampleQuestions.length - 1 ? (
                  <Button onClick={() => setCurrentQ(currentQ + 1)}>
                    Next <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button className="gradient-primary border-0 text-primary-foreground" onClick={handleSubmit}>
                    <Flag className="w-4 h-4 mr-1" /> Submit Test
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {/* RESULTS PHASE */}
          {phase === "results" && results && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-primary-foreground" />
                </div>
                <h1 className="font-display text-3xl font-bold mb-2">Test Complete!</h1>
                <p className="text-xl">
                  You scored <span className="font-bold text-primary">{results.score}</span> out of{" "}
                  <span className="font-bold">{results.total}</span> ({Math.round((results.score / results.total) * 100)}%)
                </p>
              </div>

              <div className="space-y-4">
                {results.details.map((d, i) => (
                  <Card key={d.qId} className={`border-l-4 ${d.correct ? "border-l-success" : "border-l-destructive"}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-sm mb-1">Q{i + 1}: {sampleQuestions[i].text}</p>
                          <p className="text-sm text-muted-foreground">{d.feedback}</p>
                        </div>
                        <Badge variant={d.correct ? "default" : "destructive"} className={d.correct ? "bg-success text-success-foreground" : ""}>
                          {d.correct ? "✓" : "✗"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex gap-3 justify-center">
                <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => { setPhase("select"); setResults(null); }}>
                  Take Another Test
                </Button>
                <Button variant="outline" asChild>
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
