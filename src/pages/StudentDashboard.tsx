import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  Brain, BookOpen, TrendingUp, Award, BarChart3, Clock,
  Target, ArrowRight, Users, Zap, LogOut,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from "recharts";

const performanceData = [
  { month: "Jan", score: 45 }, { month: "Feb", score: 52 },
  { month: "Mar", score: 61 }, { month: "Apr", score: 58 },
  { month: "May", score: 72 }, { month: "Jun", score: 78 },
];

const categoryScores = [
  { name: "Technical", score: 75 }, { name: "Aptitude", score: 82 },
  { name: "HR", score: 68 }, { name: "Coding", score: 71 },
];

const pieData = [
  { name: "Completed", value: 24 },
  { name: "Remaining", value: 6 },
];
const COLORS = ["hsl(262, 83%, 58%)", "hsl(240, 10%, 90%)"];

const badges = [
  { name: "First Test", icon: "🎯", earned: true },
  { name: "Speed Demon", icon: "⚡", earned: true },
  { name: "Perfect Score", icon: "💎", earned: false },
  { name: "Streak King", icon: "🔥", earned: true },
];

const StudentDashboard = () => {
  const { user, signOut, userRole } = useAuth();

  if (!user) return <Navigate to="/auth" />;

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Student";

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">PlaceAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">{user.email}</span>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="w-4 h-4 mr-1" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="gradient-primary rounded-2xl p-8 text-primary-foreground">
            <h1 className="font-display text-3xl font-bold mb-2">Welcome back, {displayName}! 👋</h1>
            <p className="opacity-90">You've completed 24 tests this month. Keep up the momentum!</p>
            <div className="flex gap-3 mt-4">
              <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90" asChild>
                <Link to="/test"><BookOpen className="w-4 h-4 mr-2" /> Start Test</Link>
              </Button>
              <Button variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                View Results
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Tests Taken", value: "24", icon: BookOpen, color: "text-primary" },
            { label: "Avg. Score", value: "72%", icon: TrendingUp, color: "text-success" },
            { label: "Rank", value: "#42", icon: Award, color: "text-warning" },
            { label: "Streak", value: "7 days", icon: Zap, color: "text-secondary" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-display font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="font-display">Performance Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                  <XAxis dataKey="month" stroke="hsl(240, 5%, 46%)" fontSize={12} />
                  <YAxis stroke="hsl(240, 5%, 46%)" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="hsl(262, 83%, 58%)" fill="url(#scoreGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display">Test Progress</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <p className="text-sm text-muted-foreground">24 of 30 monthly tests completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Category Scores */}
        <Card>
          <CardHeader><CardTitle className="font-display">Category Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryScores} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                <XAxis type="number" domain={[0, 100]} stroke="hsl(240, 5%, 46%)" fontSize={12} />
                <YAxis type="category" dataKey="name" stroke="hsl(240, 5%, 46%)" fontSize={12} width={80} />
                <Tooltip />
                <Bar dataKey="score" fill="hsl(199, 89%, 48%)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader><CardTitle className="font-display">Badges & Achievements</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badges.map((b) => (
                <div
                  key={b.name}
                  className={`p-4 rounded-xl border text-center transition-all ${
                    b.earned ? "border-primary/50 bg-primary/5" : "border-border opacity-40"
                  }`}
                >
                  <div className="text-3xl mb-2">{b.icon}</div>
                  <p className="text-sm font-medium">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.earned ? "Earned" : "Locked"}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
