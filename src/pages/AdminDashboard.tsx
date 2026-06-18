import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, LogOut, Users, TrendingUp, Award, BarChart3, Download, Search, Filter } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

interface StreamStat {
  stream: string;
  totalStudents: number;
  avgScore: number;
  passRate: number;
}

interface StudentRow {
  name: string;
  email: string;
  stream: string;
  avgScore: number;
  testsCompleted: number;
  status: string;
}

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const [streamStats, setStreamStats] = useState<StreamStat[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [overallAvg, setOverallAvg] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [liveMetrics, setLiveMetrics] = useState({ applications: 0, opportunities: 0, violations: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchAdminData = async () => {
      try {
        // Get all profiles and attempts (+ live platform metrics)
        const [profilesRes, attemptsRes, streamsRes, appsRes, oppsRes, jobsRes, violRes] = await Promise.all([
          supabase.from("profiles").select("user_id, full_name, stream"),
          supabase.from("test_attempts").select("student_id, score, total_points, completed_at, test_id"),
          supabase.from("streams").select("*"),
          supabase.from("job_applications").select("id", { count: "exact", head: true }),
          supabase.from("internships").select("id", { count: "exact", head: true }),
          supabase.from("job_listings").select("id", { count: "exact", head: true }),
          supabase.from("exam_violations").select("id", { count: "exact", head: true }),
        ]);

        setLiveMetrics({
          applications: appsRes.count || 0,
          opportunities: (oppsRes.count || 0) + (jobsRes.count || 0),
          violations: violRes.count || 0,
        });

        const profiles = (profilesRes.data || []) as any[];
        const attempts = (attemptsRes.data || []).filter((a: any) => a.completed_at) as any[];
        const streams = (streamsRes.data || []) as any[];

        setTotalStudents(profiles.length);

        // Calculate per-student stats
        const studentMap = new Map<string, { name: string; stream: string; scores: number[]; count: number }>();
        profiles.forEach((p: any) => {
          studentMap.set(p.user_id, { name: p.full_name || "Unknown", stream: p.stream || "—", scores: [], count: 0 });
        });
        attempts.forEach((a: any) => {
          const s = studentMap.get(a.student_id);
          if (s) {
            const pct = Math.round(((a.score || 0) / Math.max(a.total_points || 1, 1)) * 100);
            s.scores.push(pct);
            s.count++;
          }
        });

        const studentRows: StudentRow[] = [];
        studentMap.forEach((s, userId) => {
          const avg = s.scores.length > 0 ? Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length) : 0;
          studentRows.push({
            name: s.name,
            email: "",
            stream: s.stream,
            avgScore: avg,
            testsCompleted: s.count,
            status: avg >= 70 ? "Ready" : avg >= 40 ? "Developing" : s.count === 0 ? "New" : "At Risk",
          });
        });
        studentRows.sort((a, b) => b.avgScore - a.avgScore);
        setStudents(studentRows);

        // Overall avg
        const allScores = studentRows.filter((s) => s.testsCompleted > 0).map((s) => s.avgScore);
        setOverallAvg(allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0);

        // Stream stats
        const streamStatMap = new Map<string, { total: number; scores: number[] }>();
        streams.forEach((st: any) => streamStatMap.set(st.name, { total: 0, scores: [] }));
        studentRows.forEach((s) => {
          const ss = streamStatMap.get(s.stream);
          if (ss) {
            ss.total++;
            if (s.testsCompleted > 0) ss.scores.push(s.avgScore);
          }
        });
        const stats: StreamStat[] = [];
        streamStatMap.forEach((v, k) => {
          const avg = v.scores.length > 0 ? Math.round(v.scores.reduce((a, b) => a + b, 0) / v.scores.length) : 0;
          const passRate = v.scores.length > 0 ? Math.round((v.scores.filter((s) => s >= 60).length / v.scores.length) * 100) : 0;
          stats.push({ stream: k, totalStudents: v.total, avgScore: avg, passRate });
        });
        setStreamStats(stats);
      } catch (err) {
        console.error("Admin data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [user]);

  if (!user) return <Navigate to="/auth" />;

  const readyCount = students.filter((s) => s.status === "Ready").length;
  const activeTests = students.reduce((sum, s) => sum + s.testsCompleted, 0);
  const filteredStudents = searchQuery
    ? students.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.stream.toLowerCase().includes(searchQuery.toLowerCase()))
    : students;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">PlaceAI</span>
            <Badge variant="secondary" className="ml-2 text-xs">Admin</Badge>
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-1" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold mb-1">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage students, view analytics, and track placement readiness across streams.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Students", value: totalStudents.toLocaleString(), icon: Users, color: "text-primary" },
            { label: "Avg. Score", value: `${overallAvg}%`, icon: TrendingUp, color: "text-success" },
            { label: "Placement Ready", value: `${totalStudents > 0 ? Math.round((readyCount / totalStudents) * 100) : 0}%`, icon: Award, color: "text-warning" },
            { label: "Total Attempts", value: activeTests.toLocaleString(), icon: BarChart3, color: "text-secondary" },
          ].map((s) => (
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

        {/* Live platform metrics */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Applications", value: liveMetrics.applications, color: "from-primary/20 to-primary/5" },
            { label: "Open Opportunities", value: liveMetrics.opportunities, color: "from-success/20 to-success/5" },
            { label: "Proctoring Flags", value: liveMetrics.violations, color: "from-destructive/20 to-destructive/5" },
          ].map((m) => (
            <Card key={m.label} className={`bg-gradient-to-br ${m.color} border-0`}>
              <CardContent className="p-5">
                <p className="text-3xl font-display font-bold">{m.value.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label} · live</p>
              </CardContent>
            </Card>
          ))}
        </div>



        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="font-display">Stream Performance</CardTitle></CardHeader>
            <CardContent>
              {streamStats.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={streamStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                    <XAxis dataKey="stream" stroke="hsl(240, 5%, 46%)" fontSize={11} />
                    <YAxis stroke="hsl(240, 5%, 46%)" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgScore" fill="hsl(262, 83%, 58%)" name="Avg Score" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="passRate" fill="hsl(199, 89%, 48%)" name="Pass Rate %" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                  No stream data available yet
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display">Student Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4 pt-4">
                {streamStats.map((s) => (
                  <div key={s.stream}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">{s.stream}</span>
                      <span className="text-muted-foreground">{s.totalStudents} students</span>
                    </div>
                    <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full gradient-primary rounded-full transition-all duration-500"
                        style={{ width: `${totalStudents > 0 ? (s.totalStudents / totalStudents) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
                {streamStats.length === 0 && (
                  <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                    No students registered yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Student Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="font-display">All Students</CardTitle>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9 w-64"
                  placeholder="Search by name or stream..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredStudents.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Stream</TableHead>
                    <TableHead>Tests</TableHead>
                    <TableHead>Avg Score</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.slice(0, 20).map((s, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.stream}</TableCell>
                      <TableCell>{s.testsCompleted}</TableCell>
                      <TableCell>{s.avgScore}%</TableCell>
                      <TableCell>
                        <Badge
                          variant={s.status === "Ready" ? "default" : "secondary"}
                          className={
                            s.status === "Ready" ? "bg-success/10 text-success border-success/30" :
                            s.status === "At Risk" ? "bg-destructive/10 text-destructive border-destructive/30" : ""
                          }
                        >
                          {s.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-12 text-center text-muted-foreground text-sm">
                {searchQuery ? "No students match your search" : "No students registered yet"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
