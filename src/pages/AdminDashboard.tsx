import React from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, LogOut, Users, TrendingUp, Award, BarChart3, Download } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const streamPerf = [
  { stream: "Engineering", avg: 74, pass: 88 },
  { stream: "Commerce", avg: 68, pass: 82 },
  { stream: "MCA", avg: 71, pass: 85 },
  { stream: "BCA", avg: 66, pass: 79 },
  { stream: "BBA", avg: 63, pass: 76 },
];

const monthlyTrend = [
  { month: "Jan", students: 120 }, { month: "Feb", students: 185 },
  { month: "Mar", students: 240 }, { month: "Apr", students: 310 },
  { month: "May", students: 380 }, { month: "Jun", students: 420 },
];

const topStudents = [
  { name: "Ananya Verma", stream: "Engineering", score: 94, status: "Ready" },
  { name: "Rahul Patel", stream: "MCA", score: 91, status: "Ready" },
  { name: "Sneha Gupta", stream: "Commerce", score: 89, status: "Ready" },
  { name: "Vikram Singh", stream: "BCA", score: 85, status: "Needs Work" },
  { name: "Pooja Desai", stream: "BBA", score: 82, status: "Needs Work" },
];

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg">PlaceAI</span>
            <Badge variant="secondary" className="ml-2">Admin</Badge>
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-1" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage students, view analytics, and track placement readiness.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Students", value: "1,247", icon: Users, color: "text-primary" },
            { label: "Avg. Score", value: "71%", icon: TrendingUp, color: "text-success" },
            { label: "Placement Ready", value: "68%", icon: Award, color: "text-warning" },
            { label: "Active Tests", value: "156", icon: BarChart3, color: "text-secondary" },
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

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Stream Performance */}
          <Card>
            <CardHeader><CardTitle className="font-display">Stream Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={streamPerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                  <XAxis dataKey="stream" stroke="hsl(240, 5%, 46%)" fontSize={11} />
                  <YAxis stroke="hsl(240, 5%, 46%)" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="avg" fill="hsl(262, 83%, 58%)" name="Avg Score" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pass" fill="hsl(199, 89%, 48%)" name="Pass %" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Enrollment Trend */}
          <Card>
            <CardHeader><CardTitle className="font-display">Student Growth</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 90%)" />
                  <XAxis dataKey="month" stroke="hsl(240, 5%, 46%)" fontSize={12} />
                  <YAxis stroke="hsl(240, 5%, 46%)" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="students" stroke="hsl(172, 66%, 50%)" strokeWidth={2} dot={{ fill: "hsl(172, 66%, 50%)" }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Students */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Top Candidates</CardTitle>
            <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-1" /> Export</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Stream</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topStudents.map((s) => (
                  <TableRow key={s.name}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.stream}</TableCell>
                    <TableCell>{s.score}%</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "Ready" ? "default" : "secondary"}
                        className={s.status === "Ready" ? "bg-success text-success-foreground" : ""}>
                        {s.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
