import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Brain, BookOpen, TrendingUp, Award, ArrowRight, Zap, LogOut,
  Target, Flame, BarChart3, MessageSquare, FileText, Briefcase,
  Rocket, ChevronRight, Bot,
} from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar,
} from "recharts";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } } };

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const [branches, setBranches] = useState<any[]>([]);
  const [readiness, setReadiness] = useState<any>(null);
  const [aptitudeResults, setAptitudeResults] = useState<any[]>([]);
  const [techScores, setTechScores] = useState<any[]>([]);
  const [interviewSessions, setInterviewSessions] = useState<any[]>([]);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const fullName = user?.user_metadata?.full_name || "Student";

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [branchRes, readinessRes, aptRes, techRes, intRes, gapRes, profileRes] = await Promise.all([
        supabase.from("branches").select("*").eq("is_active", true),
        supabase.from("readiness_scores").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("aptitude_results").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("technical_scores").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("interview_sessions").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(10),
        supabase.from("skill_gaps").select("*").eq("user_id", user.id),
        supabase.from("profiles").select("streak_count").eq("user_id", user.id).maybeSingle(),
      ]);
      if (branchRes.data) setBranches(branchRes.data);
      if (readinessRes.data) setReadiness(readinessRes.data);
      if (aptRes.data) setAptitudeResults(aptRes.data);
      if (techRes.data) setTechScores(techRes.data);
      if (intRes.data) setInterviewSessions(intRes.data);
      if (gapRes.data) setSkillGaps(gapRes.data);
      if (profileRes.data) setStreak(profileRes.data.streak_count || 0);
    };
    load();
  }, [user]);

  const radarData = [
    { subject: "Aptitude", score: readiness?.aptitude_score || 0, fullMark: 100 },
    { subject: "Technical", score: readiness?.technical_score || 0, fullMark: 100 },
    { subject: "Tech Interview", score: readiness?.tech_interview_score || 0, fullMark: 100 },
    { subject: "HR Interview", score: readiness?.hr_interview_score || 0, fullMark: 100 },
    { subject: "Overall", score: readiness?.final_score || 0, fullMark: 100 },
  ];

  const trendData = aptitudeResults.map((a, i) => ({
    attempt: `#${aptitudeResults.length - i}`,
    aptitude: a.total_score || 0,
    technical: techScores[i]?.total_score || 0,
  })).reverse();

  const quickActions = [
    { icon: Brain, label: "Aptitude Test", href: "/aptitude", color: "bg-primary/10 text-primary" },
    { icon: Target, label: "Technical Test", href: "/technical", color: "bg-secondary/10 text-secondary" },
    { icon: MessageSquare, label: "AI Interview", href: "/interview", color: "bg-accent/10 text-accent" },
    { icon: Rocket, label: "Full Simulation", href: "/simulation", color: "bg-warning/10 text-warning" },
    { icon: Bot, label: "AI Copilot", href: "/copilot", color: "bg-success/10 text-success" },
    { icon: FileText, label: "Resume Builder", href: "/resume", color: "bg-info/10 text-info" },
    { icon: Briefcase, label: "Opportunities", href: "/opportunities", color: "bg-primary/10 text-primary" },
    { icon: Award, label: "Leaderboard", href: "/leaderboard", color: "bg-warning/10 text-warning" },
  ];

  const finalScore = readiness?.final_score || 0;
  const isReady = finalScore >= 65;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold">PlaceAI</span>
          </Link>
           <div className="flex items-center gap-4">
            <Link to="/opportunities"><Button variant="ghost" size="sm">Opportunities</Button></Link>
            <Link to="/leaderboard"><Button variant="ghost" size="sm">Leaderboard</Button></Link>
            <div className="flex items-center gap-2 text-sm">
              <Flame className="h-4 w-4 text-warning" />
              <span className="font-medium">{streak} day streak</span>
            </div>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-1" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Welcome + Readiness */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card rounded-2xl p-8">
            <h1 className="text-2xl md:text-3xl font-heading font-bold mb-2">Welcome back, {fullName.split(" ")[0]}! 👋</h1>
            <p className="text-muted-foreground mb-6">Track your placement readiness across all evaluation stages.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-xl bg-primary/5">
                <div className="text-2xl font-heading font-bold text-primary">{readiness?.aptitude_score?.toFixed(0) || "—"}</div>
                <div className="text-xs text-muted-foreground">Aptitude</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-secondary/5">
                <div className="text-2xl font-heading font-bold text-secondary">{readiness?.technical_score?.toFixed(0) || "—"}</div>
                <div className="text-xs text-muted-foreground">Technical</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-accent/5">
                <div className="text-2xl font-heading font-bold text-accent">{readiness?.tech_interview_score?.toFixed(0) || "—"}</div>
                <div className="text-xs text-muted-foreground">Interview</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-success/5">
                <div className="text-2xl font-heading font-bold text-success">{readiness?.hr_interview_score?.toFixed(0) || "—"}</div>
                <div className="text-xs text-muted-foreground">HR</div>
              </div>
            </div>
          </div>

          {/* Readiness Gauge */}
          <div className="glass-card rounded-2xl p-8 text-center flex flex-col items-center justify-center">
            <div className={`text-5xl font-heading font-bold mb-2 ${isReady ? "text-success" : "text-warning"}`}>
              {finalScore.toFixed(0)}
            </div>
            <div className="text-sm text-muted-foreground mb-3">Readiness Score</div>
            <Badge variant={isReady ? "default" : "secondary"} className={isReady ? "bg-success text-success-foreground" : ""}>
              {isReady ? "✅ Placement Ready" : "⏳ Keep Improving"}
            </Badge>
            {readiness?.placement_probability != null && (
              <div className="text-xs text-muted-foreground mt-2">
                {readiness.placement_probability.toFixed(0)}% placement probability
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <h2 className="font-heading font-semibold text-lg mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {quickActions.map((a) => (
              <Link key={a.label} to={a.href}>
                <Card className="hover:shadow-elegant transition-all cursor-pointer group border-0 shadow-soft">
                  <CardContent className="p-5 text-center">
                    <div className={`h-12 w-12 rounded-xl ${a.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                      <a.icon className="h-6 w-6" />
                    </div>
                    <div className="text-sm font-medium">{a.label}</div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Radar */}
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Skill Radar</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Trend */}
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Performance Trend</CardTitle></CardHeader>
            <CardContent>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="attempt" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="aptitude" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} name="Aptitude" />
                    <Area type="monotone" dataKey="technical" stroke="hsl(var(--secondary))" fill="hsl(var(--secondary))" fillOpacity={0.2} name="Technical" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                  Complete tests to see your performance trend
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Skill Gaps */}
        {skillGaps.length > 0 && (
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Skill Gap Analysis</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {skillGaps.slice(0, 6).map((g) => (
                  <div key={g.id} className="flex items-center gap-4">
                    <div className="w-32 text-sm font-medium truncate">{g.skill_name}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Progress value={g.current_level} className="flex-1 h-2" />
                        <span className="text-xs text-muted-foreground w-16">{g.current_level}/{g.required_level}</span>
                      </div>
                    </div>
                    <Badge variant={g.gap_severity === "critical" ? "destructive" : g.gap_severity === "high" ? "destructive" : "secondary"} className="text-xs">
                      {g.gap_severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Branches */}
        <div>
          <h2 className="font-heading font-semibold text-lg mb-4">Available Branches</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {branches.map((b) => (
              <Card key={b.id} className="border-0 shadow-soft hover:shadow-elegant transition-all cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{b.icon}</div>
                  <div className="text-sm font-medium">{b.name}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
