import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Brain, Briefcase, GraduationCap, MapPin, Clock, Search,
  Building2, ArrowRight, LogOut, Award, Filter, DollarSign,
  Bookmark, CheckCircle, Globe, Calendar,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

const Opportunities = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [jobRes, internRes, appRes] = await Promise.all([
        supabase.from("job_listings").select("*").eq("is_active", true),
        supabase.from("internships").select("*").eq("is_active", true),
        supabase.from("job_applications").select("*").eq("user_id", user.id),
      ]);
      if (jobRes.data) setJobs(jobRes.data);
      if (internRes.data) setInternships(internRes.data);
      if (appRes.data) setApplications(appRes.data);
      setLoading(false);
    };
    load();
  }, [user]);

  const handleApply = async (type: "job" | "internship", id: string) => {
    if (!user) return;
    const existing = applications.find(
      (a) => (type === "job" ? a.job_id === id : a.internship_id === id)
    );
    if (existing) {
      toast({ title: "Already applied", description: "You've already applied to this opportunity." });
      return;
    }
    const payload: any = { user_id: user.id, status: "applied" };
    if (type === "job") payload.job_id = id;
    else payload.internship_id = id;
    
    const { error } = await supabase.from("job_applications").insert(payload);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setApplications([...applications, payload]);
      toast({ title: "Applied!", description: "Your application has been submitted." });
    }
  };

  const isApplied = (type: "job" | "internship", id: string) =>
    applications.some((a) => (type === "job" ? a.job_id === id : a.internship_id === id));

  const filteredJobs = jobs.filter(
    (j) => j.title.toLowerCase().includes(search.toLowerCase()) || j.company_name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredInternships = internships.filter((i) => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) || i.company_name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || i.internship_type === typeFilter;
    return matchSearch && matchType;
  });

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
            <Link to="/leaderboard"><Button variant="ghost" size="sm">Leaderboard</Button></Link>
            <Link to="/applications"><Button variant="ghost" size="sm">My Applications</Button></Link>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">🚀 Opportunities</h1>
          <p className="text-muted-foreground">Discover jobs and internships matched to your skills</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by title or company..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </div>

        <Tabs defaultValue="internships" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="internships" className="gap-2"><GraduationCap className="h-4 w-4" /> Internships ({filteredInternships.length})</TabsTrigger>
            <TabsTrigger value="jobs" className="gap-2"><Briefcase className="h-4 w-4" /> Jobs ({filteredJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="internships">
            <div className="flex gap-2 mb-4">
              {["all", "unpaid", "paid", "stipend"].map((t) => (
                <Button key={t} size="sm" variant={typeFilter === t ? "default" : "outline"} onClick={() => setTypeFilter(t)} className={typeFilter === t ? "gradient-primary text-primary-foreground border-0" : ""}>
                  {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
                </Button>
              ))}
            </div>
            {loading ? (
              <div className="text-center py-20 text-muted-foreground">Loading...</div>
            ) : filteredInternships.length === 0 ? (
              <div className="text-center py-20">
                <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-heading font-semibold text-lg mb-2">No internships yet</h3>
                <p className="text-muted-foreground">Companies will post internships soon. Check back later!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInternships.map((i) => (
                  <motion.div key={i.id} variants={fadeUp} initial="hidden" animate="visible">
                    <Card className="border-0 shadow-soft hover:shadow-elegant transition-all h-full flex flex-col">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="font-heading text-lg">{i.title}</CardTitle>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <Building2 className="h-3 w-3" /> {i.company_name}
                            </p>
                          </div>
                          <Badge variant={i.internship_type === "paid" ? "default" : "secondary"} className={i.internship_type === "paid" ? "bg-success text-success-foreground" : ""}>
                            {i.internship_type}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col">
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{i.description || "Exciting internship opportunity"}</p>
                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-2"><Clock className="h-3 w-3" /> {i.duration_weeks} weeks</div>
                          {i.location && <div className="flex items-center gap-2">{i.is_remote ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />} {i.is_remote ? "Remote" : i.location}</div>}
                          {i.certificate_provided && <div className="flex items-center gap-2"><Award className="h-3 w-3" /> Certificate provided</div>}
                          {i.stipend && <div className="flex items-center gap-2"><DollarSign className="h-3 w-3" /> {i.stipend}</div>}
                        </div>
                        {i.required_skills && Array.isArray(i.required_skills) && i.required_skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {(i.required_skills as string[]).slice(0, 4).map((s: string) => (
                              <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                            ))}
                          </div>
                        )}
                        <div className="mt-auto">
                          <Button
                            className={`w-full ${isApplied("internship", i.id) ? "" : "gradient-primary text-primary-foreground border-0"}`}
                            variant={isApplied("internship", i.id) ? "outline" : "default"}
                            disabled={isApplied("internship", i.id)}
                            onClick={() => handleApply("internship", i.id)}
                          >
                            {isApplied("internship", i.id) ? <><CheckCircle className="h-4 w-4 mr-1" /> Applied</> : "Apply Now"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="jobs">
            {filteredJobs.length === 0 ? (
              <div className="text-center py-20">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-heading font-semibold text-lg mb-2">No jobs posted yet</h3>
                <p className="text-muted-foreground">Companies will post jobs soon.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((j) => (
                  <motion.div key={j.id} variants={fadeUp} initial="hidden" animate="visible">
                    <Card className="border-0 shadow-soft hover:shadow-elegant transition-all h-full flex flex-col">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="font-heading text-lg">{j.title}</CardTitle>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <Building2 className="h-3 w-3" /> {j.company_name}
                            </p>
                          </div>
                          {j.job_type && <Badge variant="outline">{j.job_type.replace("_", " ")}</Badge>}
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col">
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{j.description || "Exciting opportunity"}</p>
                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          {j.location && <div className="flex items-center gap-2"><MapPin className="h-3 w-3" /> {j.location}</div>}
                          {j.salary_range && <div className="flex items-center gap-2"><DollarSign className="h-3 w-3" /> {j.salary_range}</div>}
                          {j.deadline && <div className="flex items-center gap-2"><Calendar className="h-3 w-3" /> Deadline: {new Date(j.deadline).toLocaleDateString()}</div>}
                        </div>
                        <div className="mt-auto">
                          <Button
                            className={`w-full ${isApplied("job", j.id) ? "" : "gradient-primary text-primary-foreground border-0"}`}
                            variant={isApplied("job", j.id) ? "outline" : "default"}
                            disabled={isApplied("job", j.id)}
                            onClick={() => handleApply("job", j.id)}
                          >
                            {isApplied("job", j.id) ? <><CheckCircle className="h-4 w-4 mr-1" /> Applied</> : "Apply Now"}
                          </Button>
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

export default Opportunities;
