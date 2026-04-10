import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain, Trophy, Flame, Star, Medal, Crown, TrendingUp,
  LogOut, Zap, Award, Target,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

interface LeaderboardEntry {
  user_id: string;
  full_name: string;
  total_xp: number;
  streak_count: number;
  readiness_score: number;
  rank: number;
}

const Leaderboard = () => {
  const { user, signOut } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("xp");

  useEffect(() => {
    const load = async () => {
      // Fetch profiles with XP and streaks
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, total_xp, streak_count")
        .order("total_xp", { ascending: false })
        .limit(100);

      // Fetch readiness scores
      const { data: readiness } = await supabase
        .from("readiness_scores")
        .select("user_id, final_score");

      const readinessMap = new Map(
        (readiness || []).map((r) => [r.user_id, r.final_score || 0])
      );

      const entries: LeaderboardEntry[] = (profiles || []).map((p, i) => ({
        user_id: p.user_id,
        full_name: p.full_name || "Anonymous",
        total_xp: p.total_xp || 0,
        streak_count: p.streak_count || 0,
        readiness_score: readinessMap.get(p.user_id) || 0,
        rank: i + 1,
      }));

      setLeaderboard(entries);
      setLoading(false);
    };
    load();
  }, []);

  const sortedData = [...leaderboard].sort((a, b) => {
    if (tab === "xp") return b.total_xp - a.total_xp;
    if (tab === "readiness") return b.readiness_score - a.readiness_score;
    return b.streak_count - a.streak_count;
  }).map((e, i) => ({ ...e, rank: i + 1 }));

  const myRank = sortedData.find((e) => e.user_id === user?.id);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-warning" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-muted-foreground" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-orange-400" />;
    return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-warning/10 to-warning/5 border-warning/30";
    if (rank === 2) return "bg-muted/50 border-muted-foreground/20";
    if (rank === 3) return "bg-orange-50 dark:bg-orange-950/20 border-orange-300/30";
    return "";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold">PlaceAI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/dashboard"><Button variant="ghost" size="sm">Dashboard</Button></Link>
            <Link to="/opportunities"><Button variant="ghost" size="sm">Opportunities</Button></Link>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">🏆 Leaderboard</h1>
          <p className="text-muted-foreground">See how you rank against other students</p>
        </motion.div>

        {/* My Rank Card */}
        {myRank && (
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <Card className="mb-8 border-0 shadow-elegant gradient-primary text-primary-foreground">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-80">Your Rank</p>
                    <p className="text-4xl font-heading font-bold">#{myRank.rank}</p>
                    <p className="text-sm opacity-80 mt-1">{myRank.full_name}</p>
                  </div>
                  <div className="flex gap-6">
                    <div className="text-center">
                      <Zap className="h-5 w-5 mx-auto mb-1" />
                      <p className="text-2xl font-bold">{myRank.total_xp}</p>
                      <p className="text-xs opacity-80">XP</p>
                    </div>
                    <div className="text-center">
                      <Flame className="h-5 w-5 mx-auto mb-1" />
                      <p className="text-2xl font-bold">{myRank.streak_count}</p>
                      <p className="text-xs opacity-80">Streak</p>
                    </div>
                    <div className="text-center">
                      <Target className="h-5 w-5 mx-auto mb-1" />
                      <p className="text-2xl font-bold">{myRank.readiness_score.toFixed(0)}</p>
                      <p className="text-xs opacity-80">Readiness</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="xp" className="gap-2"><Zap className="h-4 w-4" /> XP Points</TabsTrigger>
            <TabsTrigger value="readiness" className="gap-2"><Target className="h-4 w-4" /> Readiness</TabsTrigger>
            <TabsTrigger value="streak" className="gap-2"><Flame className="h-4 w-4" /> Streaks</TabsTrigger>
          </TabsList>

          <TabsContent value={tab}>
            {loading ? (
              <div className="text-center py-20 text-muted-foreground">Loading leaderboard...</div>
            ) : sortedData.length === 0 ? (
              <div className="text-center py-20">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-heading font-semibold text-lg">No rankings yet</h3>
                <p className="text-muted-foreground">Complete tests and earn XP to appear here!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedData.map((entry) => (
                  <motion.div key={entry.user_id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: entry.rank * 0.03 }}>
                    <Card className={`border shadow-soft hover:shadow-elegant transition-all ${getRankBg(entry.rank)} ${entry.user_id === user?.id ? "ring-2 ring-primary" : ""}`}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 flex items-center justify-center">
                          {getRankIcon(entry.rank)}
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="gradient-primary text-primary-foreground text-sm font-bold">
                            {entry.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {entry.full_name}
                            {entry.user_id === user?.id && <Badge variant="secondary" className="ml-2 text-xs">You</Badge>}
                          </p>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <p className="font-bold text-primary">{entry.total_xp}</p>
                            <p className="text-xs text-muted-foreground">XP</p>
                          </div>
                          <div className="text-center">
                            <p className="font-bold">{entry.readiness_score.toFixed(0)}</p>
                            <p className="text-xs text-muted-foreground">Score</p>
                          </div>
                          <div className="text-center flex items-center gap-1">
                            <Flame className="h-3 w-3 text-warning" />
                            <p className="font-bold">{entry.streak_count}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Leaderboard;
