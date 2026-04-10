import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain, LogOut, Briefcase, Clock, CheckCircle, XCircle,
  MessageSquare, Award, ArrowRight, Building2, FileText,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  applied: { label: "Applied", color: "bg-secondary/10 text-secondary border-secondary/30", icon: Clock },
  shortlisted: { label: "Shortlisted", color: "bg-primary/10 text-primary border-primary/30", icon: CheckCircle },
  interviewed: { label: "Interviewed", color: "bg-accent/10 text-accent border-accent/30", icon: MessageSquare },
  offered: { label: "Offered", color: "bg-warning/10 text-warning border-warning/30", icon: Award },
  hired: { label: "Hired", color: "bg-success/10 text-success border-success/30", icon: CheckCircle },
  rejected: { label: "Rejected", color: "bg-destructive/10 text-destructive border-destructive/30", icon: XCircle },
};

const Applications = () => {
  const { user, signOut } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [jobs, setJobs] = useState<Map<string, any>>(new Map());
  const [internships, setInternships] = useState<Map<string, any>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: apps } = await supabase
        .from("job_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("applied_at", { ascending: false });

      if (apps && apps.length > 0) {
        setApplications(apps);
        const jobIds = apps.filter((a) => a.job_id).map((a) => a.job_id);
        const internIds = apps.filter((a) => a.internship_id).map((a) => a.internship_id);

        if (jobIds.length > 0) {
          const { data } = await supabase.from("job_listings").select("*").in("id", jobIds);
          if (data) setJobs(new Map(data.map((j) => [j.id, j])));
        }
        if (internIds.length > 0) {
          const { data } = await supabase.from("internships").select("*").in("id", internIds);
          if (data) setInternships(new Map(data.map((i) => [i.id, i])));
        }
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const pipeline = ["applied", "shortlisted", "interviewed", "offered", "hired", "rejected"];
  const grouped = pipeline.reduce((acc, status) => {
    acc[status] = applications.filter((a) => a.status === status);
    return acc;
  }, {} as Record<string, any[]>);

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
            <Link to="/leaderboard"><Button variant="ghost" size="sm">Leaderboard</Button></Link>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">📋 My Applications</h1>
          <p className="text-muted-foreground">Track your job and internship applications</p>
        </motion.div>

        {/* Pipeline Stats */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {pipeline.map((status) => {
            const config = statusConfig[status];
            const count = grouped[status]?.length || 0;
            return (
              <Card key={status} className={`border shadow-soft ${config.color}`}>
                <CardContent className="p-4 text-center">
                  <config.icon className="h-5 w-5 mx-auto mb-2" />
                  <p className="text-2xl font-heading font-bold">{count}</p>
                  <p className="text-xs font-medium">{config.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-heading font-semibold text-lg mb-2">No applications yet</h3>
            <p className="text-muted-foreground mb-4">Start applying to opportunities!</p>
            <Link to="/opportunities">
              <Button className="gradient-primary text-primary-foreground border-0">
                Browse Opportunities <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const isJob = !!app.job_id;
              const listing = isJob ? jobs.get(app.job_id) : internships.get(app.internship_id);
              const config = statusConfig[app.status] || statusConfig.applied;

              return (
                <motion.div key={app.id} variants={fadeUp} initial="hidden" animate="visible">
                  <Card className="border-0 shadow-soft hover:shadow-elegant transition-all">
                    <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {isJob ? <Briefcase className="h-4 w-4 text-primary" /> : <FileText className="h-4 w-4 text-secondary" />}
                          <h3 className="font-heading font-semibold">{listing?.title || "Opportunity"}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Building2 className="h-3 w-3" /> {listing?.company_name || "Company"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className={config.color}>
                          <config.icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(app.applied_at).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Applications;
