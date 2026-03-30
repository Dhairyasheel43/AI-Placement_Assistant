import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Brain, BookOpen, TrendingUp, Award, Clock, ArrowRight, Zap, LogOut,
  Target, ChevronRight, Calendar, Flame, BarChart3,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface AttemptRow {
  id: string;
  score: number | null;
  total_points: number | null;
  started_at: string;
  completed_at: string | null;
  test_id: string | null;
}

interface StreamRow {
  id: string;
  name: string;
  icon: string | null;
}

interface BadgeRow {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  criteria: any;
}

const COLORS = ["hsl(262, 83%, 58%)", "hsl(240, 10%, 90%)"];

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [badges, setBadges] = useState<BadgeRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const [attRes, strRes, bdgRes] = await Promise.all([
          supabase.from("test_attempts").select("*").eq("student_id", user.id).order("started_at", { ascending: false }).limit(50),
          supabase.from("streams").select("*"),
          supabase.from("badges").select("*"),
        ]);
        if (attRes.data) setAttempts(attRes.data as AttemptRow[]);
        if (strRes.data) setStreams(strRes.data as StreamRow[]);
        if (bdgRes.data) setBadges(bdgRes.data as BadgeRow[]);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (!user) return <Navigate to="/auth" />;

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Student";
  const completedAttempts = attempts.filter((a) => a.completed_at);
  const totalTests = completedAttempts.length;
  const avgScore = totalTests > 0
    ? Math.round(completedAttempts.reduce((sum, a) => sum + ((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100, 0) / totalTests)
    : 0;

  // Streak calculation
  const uniqueDays = [...new Set(completedAttempts.map((a) => a.started_at.split("T")[0]))].sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < uniqueDays.length; i++) {
    const d = new Date(uniqueDays[i]);
    const diff = Math.floor((today.getTime() - d.getTime()) / 86400000);
    if (diff === i || diff === i + 1) streak++;
    else break;
  }

  // Performance over time (last 6 months)
  const monthlyData: Record<string, { total: number; count: number }> = {};
  completedAttempts.forEach((a) => {
    const month = new Date(a.started_at).toLocaleString("en", { month: "short" });
    if (!monthlyData[month]) monthlyData[month] = { total: 0, count: 0 };
    monthlyData[month].total += ((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100;
    monthlyData[month].count++;
  });
  const performanceData = Object.entries(monthlyData).slice(-6).map(([month, d]) => ({
    month,
    score: Math.round(d.total / d.count),
  }));

  // Pie chart data
  const monthlyTarget = 30;
  const thisMonth = completedAttempts.filter((a) => {
    const d = new Date(a.started_at);
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  }).length;
  const pieData = [
    { name: "Completed", value: thisMonth },
    { name: "Remaining", value: Math.max(monthlyTarget - thisMonth, 0) },
  ];

  // Earned badges logic
  const earnedBadgeIds = new Set<string>();
  badges.forEach((b) => {
    const c = b.criteria as any;
    if (c?.tests_completed && totalTests >= c.tests_completed) earnedBadgeIds.add(b.id);
    if (c?.score && completedAttempts.some((a) => ((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100 >= c.score)) earnedBadgeIds.add(b.id);
    if (c?.streak && streak >= c.streak) earnedBadgeIds.add(b.id);
  });

  const statCards = [
    { label: "Tests Taken", value: String(totalTests), icon: BookOpen, color: "text-primary" },
    { label: "Avg. Score", value: `${avgScore}%`, icon: TrendingUp, color: "text-success" },
    { label: "Streak", value: `${streak} day${streak !== 1 ? "s" : ""}`, icon: Flame, color: "text-warning" },
    { label: "This Month", value: String(thisMonth), icon: Calendar, color: "text-secondary" },
  ];

  return (
    <div className="min-h-screen bg-background">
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
        {/* Welcome Banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="gradient-primary rounded-2xl p-8 text-primary-foreground relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h1 className="font-display text-3xl font-bold mb-2">Welcome back, {displayName}! 👋</h1>
              <p className="opacity-90 mb-1">
                {totalTests > 0
                  ? `You've completed ${totalTests} test${totalTests > 1 ? "s" : ""}. ${avgScore >= 70 ? "Great progress!" : "Keep practicing!"}`
                  : "Start your first mock test and begin your placement journey!"}
              </p>
              {streak > 0 && (
                <p className="text-sm opacity-75 flex items-center gap-1">
                  <Flame className="w-4 h-4" /> {streak}-day streak — keep it going!
                </p>
              )}
              <div className="flex gap-3 mt-5">
                <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shadow-lg" asChild>
                  <Link to="/test"><BookOpen className="w-4 h-4 mr-2" /> Start Mock Test</Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <Card key={s.label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-6 h-6" />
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
              {performanceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                    <XAxis dataKey="month" stroke="hsl(240, 5%, 46%)" fontSize={12} />
                    <YAxis stroke="hsl(240, 5%, 46%)" fontSize={12} domain={[0, 100]} />
                    <Tooltip />
                    <Area type="monotone" dataKey="score" stroke="hsl(262, 83%, 58%)" fill="url(#scoreGrad)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                  <div className="text-center">
                    <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>Take your first test to see performance trends</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display">Monthly Progress</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} dataKey="value" strokeWidth={0}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <p className="text-sm text-muted-foreground font-medium">
                {thisMonth} of {monthlyTarget} monthly tests
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Streams Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Available Streams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {streams.map((s) => (
                <Link
                  key={s.id}
                  to={`/test?stream=${s.name}`}
                  className="p-4 rounded-xl border border-border text-center hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <p className="text-sm font-semibold group-hover:text-primary transition-colors">{s.name}</p>
                  <p className="text-xs text-primary mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                    Start Test <ChevronRight className="w-3 h-3" />
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Award className="w-5 h-5 text-warning" /> Badges & Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {badges.map((b) => {
                const earned = earnedBadgeIds.has(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      earned ? "border-warning/50 bg-warning/5 shadow-sm" : "border-border opacity-40 grayscale"
                    }`}
                  >
                    <div className="text-3xl mb-2">{b.icon}</div>
                    <p className="text-xs font-semibold">{b.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{earned ? "Earned ✓" : "Locked"}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Attempts */}
        {completedAttempts.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="font-display">Recent Tests</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completedAttempts.slice(0, 5).map((a) => {
                  const pct = Math.round(((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100);
                  return (
                    <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                          pct >= 70 ? "bg-success/10 text-success" : pct >= 40 ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                        }`}>
                          {pct}%
                        </div>
                        <div>
                          <p className="text-sm font-medium">Score: {a.score}/{a.total_points}</p>
                          <p className="text-xs text-muted-foreground">{new Date(a.started_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge variant={pct >= 70 ? "default" : "secondary"} className={pct >= 70 ? "bg-success/10 text-success border-success/30" : ""}>
                        {pct >= 70 ? "Passed" : "Needs Work"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
