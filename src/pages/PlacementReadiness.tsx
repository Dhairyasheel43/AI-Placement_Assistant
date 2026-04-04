import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, ArrowLeft, Loader2, CheckCircle, AlertTriangle, Target, Brain, MessageSquare, User } from "lucide-react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

const PlacementReadiness = () => {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [readiness, setReadiness] = useState<any>(null);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const calculate = async () => {
      // Get latest scores
      const [aptRes, techRes, techIntRes, hrIntRes] = await Promise.all([
        supabase.from("aptitude_results").select("total_score").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("technical_scores").select("total_score").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("interview_feedback").select("overall_score").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("interview_feedback").select("overall_score, communication_score").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      ]);

      const apt = aptRes.data?.total_score || 0;
      const tech = techRes.data?.total_score || 0;
      const techInt = techIntRes.data?.overall_score || 0;
      const hrInt = hrIntRes.data?.overall_score || 0;

      const finalScore = apt * 0.25 + tech * 0.40 + techInt * 0.20 + hrInt * 0.15;
      const probability = Math.min(99, Math.round(finalScore * 1.1));
      const isReady = finalScore >= 65;

      const readinessData = {
        aptitude_score: apt, technical_score: tech, tech_interview_score: techInt,
        hr_interview_score: hrInt, final_score: Math.round(finalScore * 100) / 100,
        placement_probability: probability, is_ready: isReady,
      };

      // Upsert readiness
      await supabase.from("readiness_scores").upsert({
        user_id: user.id, ...readinessData, updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,branch_id" });

      setReadiness(readinessData);

      // Get skill gaps
      const { data: gaps } = await supabase.from("skill_gaps").select("*").eq("user_id", user.id);
      if (gaps) setSkillGaps(gaps);

      setLoading(false);
    };
    calculate();
  }, [user]);

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const radarData = [
    { subject: "Aptitude", score: readiness?.aptitude_score || 0 },
    { subject: "Technical", score: readiness?.technical_score || 0 },
    { subject: "Tech Interview", score: readiness?.tech_interview_score || 0 },
    { subject: "HR Interview", score: readiness?.hr_interview_score || 0 },
  ];

  const scoreBreakdown = [
    { label: "Aptitude (25%)", value: readiness?.aptitude_score || 0, weight: "25%", icon: Brain, color: "text-primary" },
    { label: "Technical (40%)", value: readiness?.technical_score || 0, weight: "40%", icon: Target, color: "text-secondary" },
    { label: "Tech Interview (20%)", value: readiness?.tech_interview_score || 0, weight: "20%", icon: MessageSquare, color: "text-accent" },
    { label: "HR Interview (15%)", value: readiness?.hr_interview_score || 0, weight: "15%", icon: User, color: "text-success" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
          <div className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /><span className="font-heading font-bold">Placement Readiness</span></div>
          <div />
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-5xl space-y-8">
        {/* Hero Score */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center glass-card rounded-2xl p-12">
          <div className={`text-7xl font-heading font-bold mb-4 ${readiness?.is_ready ? "text-success" : "text-warning"}`}>
            {readiness?.final_score?.toFixed(0) || 0}
          </div>
          <div className="text-lg text-muted-foreground mb-4">Placement Readiness Score</div>
          <Badge className={`text-lg px-6 py-2 ${readiness?.is_ready ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground"}`}>
            {readiness?.is_ready ? <><CheckCircle className="mr-2 h-5 w-5" /> Placement Ready</> : <><AlertTriangle className="mr-2 h-5 w-5" /> Keep Improving</>}
          </Badge>
          <div className="text-sm text-muted-foreground mt-4">
            Placement Probability: <span className="font-bold text-foreground">{readiness?.placement_probability || 0}%</span>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Breakdown */}
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Score Breakdown</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              {scoreBreakdown.map((s) => (
                <div key={s.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <s.icon className={`h-4 w-4 ${s.color}`} />
                      <span className="text-sm font-medium">{s.label}</span>
                    </div>
                    <span className="font-heading font-bold">{s.value}/100</span>
                  </div>
                  <Progress value={s.value} className="h-3" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Radar */}
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Skill Radar</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Skill Gaps */}
        {skillGaps.length > 0 && (
          <Card className="border-0 shadow-soft">
            <CardHeader><CardTitle className="font-heading">Skill Gap Report</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {skillGaps.map((g) => (
                <div key={g.id} className="flex items-center gap-4">
                  <span className="w-32 text-sm font-medium truncate">{g.skill_name}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <Progress value={g.current_level} className="flex-1 h-2" />
                    <span className="text-xs text-muted-foreground">{g.current_level}/{g.required_level}</span>
                  </div>
                  <Badge variant={g.gap_severity === "critical" ? "destructive" : "secondary"}>{g.gap_severity}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-center gap-4">
          <Link to="/dashboard"><Button variant="outline">Dashboard</Button></Link>
          <Link to="/copilot"><Button className="gradient-primary text-primary-foreground">AI Career Copilot <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
        </div>
      </main>
    </div>
  );
};

export default PlacementReadiness;
