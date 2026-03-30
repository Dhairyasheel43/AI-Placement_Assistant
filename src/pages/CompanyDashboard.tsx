import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, LogOut, Users, Search, Star, Briefcase, Filter, ChevronDown, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

interface Candidate {
  userId: string;
  name: string;
  stream: string;
  avgScore: number;
  testsCompleted: number;
  ready: boolean;
}

const CompanyDashboard = () => {
  const { user, signOut } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [streams, setStreams] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [streamFilter, setStreamFilter] = useState("all");
  const [shortlisted, setShortlisted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchCandidates = async () => {
      try {
        const [profilesRes, attemptsRes, streamsRes] = await Promise.all([
          supabase.from("profiles").select("user_id, full_name, stream"),
          supabase.from("test_attempts").select("student_id, score, total_points, completed_at"),
          supabase.from("streams").select("name"),
        ]);

        const profiles = (profilesRes.data || []) as any[];
        const attempts = (attemptsRes.data || []).filter((a: any) => a.completed_at) as any[];
        const streamNames = (streamsRes.data || []).map((s: any) => s.name);
        setStreams(streamNames);

        const map = new Map<string, { name: string; stream: string; scores: number[]; count: number }>();
        profiles.forEach((p: any) => {
          map.set(p.user_id, { name: p.full_name || "Unknown", stream: p.stream || "—", scores: [], count: 0 });
        });
        attempts.forEach((a: any) => {
          const s = map.get(a.student_id);
          if (s) {
            s.scores.push(Math.round(((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100));
            s.count++;
          }
        });

        const cands: Candidate[] = [];
        map.forEach((v, k) => {
          if (v.count === 0) return;
          const avg = Math.round(v.scores.reduce((a, b) => a + b, 0) / v.scores.length);
          cands.push({ userId: k, name: v.name, stream: v.stream, avgScore: avg, testsCompleted: v.count, ready: avg >= 70 });
        });
        cands.sort((a, b) => b.avgScore - a.avgScore);
        setCandidates(cands);
      } catch (err) {
        console.error("Company data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, [user]);

  if (!user) return <Navigate to="/auth" />;

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch = !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.stream.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStream = streamFilter === "all" || c.stream === streamFilter;
    return matchesSearch && matchesStream;
  });

  const toggleShortlist = (userId: string) => {
    setShortlisted((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const readyCandidates = candidates.filter((c) => c.ready).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">PlaceAI</span>
            <Badge variant="secondary" className="ml-2 text-xs">Company</Badge>
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-1" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold mb-1">Hiring Dashboard</h1>
          <p className="text-muted-foreground">Browse, filter, and shortlist top candidates across streams.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Candidates", value: candidates.length.toLocaleString(), icon: Users },
            { label: "Shortlisted", value: shortlisted.size.toLocaleString(), icon: Star },
            { label: "Placement Ready", value: readyCandidates.toLocaleString(), icon: Briefcase },
          ].map((s) => (
            <Card key={s.label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-primary">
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

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search candidates by name or stream..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={streamFilter} onValueChange={setStreamFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Streams" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Streams</SelectItem>
              {streams.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Candidate Cards */}
        {filteredCandidates.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCandidates.map((c) => (
              <motion.div key={c.userId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <Card className={`hover:shadow-lg transition-all ${shortlisted.has(c.userId) ? "border-warning/50 shadow-warning/5" : "hover:border-primary/30"}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-display font-bold text-lg">{c.name}</h3>
                        <p className="text-sm text-muted-foreground">{c.stream}</p>
                      </div>
                      <Badge
                        variant={c.ready ? "default" : "secondary"}
                        className={c.ready ? "bg-success/10 text-success border-success/30" : ""}
                      >
                        {c.ready ? "Ready" : "Developing"}
                      </Badge>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Overall Score</span>
                        <span className="font-bold text-primary text-lg">{c.avgScore}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            c.avgScore >= 70 ? "bg-success" : c.avgScore >= 40 ? "bg-warning" : "bg-destructive"
                          }`}
                          style={{ width: `${c.avgScore}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                      <span>{c.testsCompleted} tests completed</span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className={`flex-1 ${shortlisted.has(c.userId) ? "bg-warning/10 text-warning border-warning/30 hover:bg-warning/20" : "gradient-primary border-0 text-primary-foreground"}`}
                        variant={shortlisted.has(c.userId) ? "outline" : "default"}
                        onClick={() => toggleShortlist(c.userId)}
                      >
                        <Star className={`w-4 h-4 mr-1 ${shortlisted.has(c.userId) ? "fill-warning" : ""}`} />
                        {shortlisted.has(c.userId) ? "Shortlisted" : "Shortlist"}
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" /> Profile
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                {loading ? "Loading candidates..." : searchQuery || streamFilter !== "all" ? "No candidates match your filters" : "No candidates with test data available yet"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;
