import React from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, LogOut, Users, Search, Star, Briefcase, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const candidates = [
  { name: "Ananya Verma", stream: "Engineering", score: 94, skills: ["React", "Node.js", "Python"], ready: true },
  { name: "Rahul Patel", stream: "MCA", score: 91, skills: ["Java", "Spring", "AWS"], ready: true },
  { name: "Sneha Gupta", stream: "Commerce", score: 89, skills: ["Excel", "Tally", "SQL"], ready: true },
  { name: "Vikram Singh", stream: "BCA", score: 85, skills: ["JavaScript", "React", "MongoDB"], ready: true },
  { name: "Pooja Desai", stream: "BBA", score: 82, skills: ["Marketing", "Analytics", "CRM"], ready: false },
  { name: "Arjun Nair", stream: "Engineering", score: 79, skills: ["C++", "ML", "TensorFlow"], ready: false },
];

const CompanyDashboard = () => {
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
            <Badge variant="secondary" className="ml-2">Company</Badge>
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-1" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold mb-2">Hiring Dashboard</h1>
          <p className="text-muted-foreground">Browse and shortlist top candidates across streams.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Available Candidates", value: "842", icon: Users },
            { label: "Shortlisted", value: "23", icon: Star },
            { label: "Interviews Scheduled", value: "8", icon: Briefcase },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-primary">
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

        {/* Search */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search candidates by name, skills, or stream..." />
          </div>
          <Button variant="outline"><Filter className="w-4 h-4 mr-1" /> Filters</Button>
        </div>

        {/* Candidate Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.map((c) => (
            <motion.div key={c.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="hover:border-primary/50 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-display font-semibold">{c.name}</h3>
                      <p className="text-sm text-muted-foreground">{c.stream}</p>
                    </div>
                    <Badge variant={c.ready ? "default" : "secondary"}
                      className={c.ready ? "bg-success text-success-foreground" : ""}>
                      {c.ready ? "Ready" : "Developing"}
                    </Badge>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Overall Score</span>
                      <span className="font-bold text-primary">{c.score}%</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full gradient-primary rounded-full" style={{ width: `${c.score}%` }} />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {c.skills.map((sk) => (
                      <Badge key={sk} variant="outline" className="text-xs">{sk}</Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 gradient-primary border-0 text-primary-foreground">Shortlist</Button>
                    <Button size="sm" variant="outline" className="flex-1">View Profile</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
