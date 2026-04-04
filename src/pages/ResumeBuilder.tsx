import React, { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, ArrowLeft, Plus, Trash2, Loader2, Sparkles, Save, Download } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const ResumeBuilder = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [atsScore, setAtsScore] = useState(0);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [personalInfo, setPersonalInfo] = useState({ name: "", email: "", phone: "", location: "", linkedin: "", summary: "" });
  const [education, setEducation] = useState([{ institution: "", degree: "", year: "", gpa: "" }]);
  const [experience, setExperience] = useState([{ company: "", role: "", duration: "", description: "" }]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [projects, setProjects] = useState([{ name: "", description: "", tech: "" }]);

  useEffect(() => {
    if (!user) return;
    supabase.from("resume_data").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setPersonalInfo(data.personal_info as any || personalInfo);
        setEducation(data.education as any[] || education);
        setExperience(data.experience as any[] || experience);
        setSkills(data.skills as string[] || []);
        setProjects(data.projects as any[] || projects);
        setAtsScore(data.ats_score || 0);
        setAiSuggestions(data.ai_suggestions as string[] || []);
      }
      setLoading(false);
    });
  }, [user]);

  const saveResume = async () => {
    if (!user) return;
    setSaving(true);
    await supabase.from("resume_data").upsert({
      user_id: user.id, personal_info: personalInfo, education, experience, skills, projects,
      ats_score: atsScore, ai_suggestions: aiSuggestions, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    toast({ title: "Saved!", description: "Resume data saved successfully." });
    setSaving(false);
  };

  const analyzeResume = async () => {
    setAnalyzing(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ personalInfo, education, experience, skills, projects }),
      });
      const data = await response.json();
      if (data.ats_score) setAtsScore(data.ats_score);
      if (data.suggestions) setAiSuggestions(data.suggestions);
      toast({ title: "Analysis Complete", description: `ATS Score: ${data.ats_score}/100` });
    } catch {
      toast({ title: "Error", description: "Could not analyze resume.", variant: "destructive" });
    }
    setAnalyzing(false);
  };

  const addSkill = () => { if (newSkill.trim()) { setSkills([...skills, newSkill.trim()]); setNewSkill(""); } };

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b glass-card-strong sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
          <div className="flex items-center gap-2"><FileText className="h-5 w-5 text-info" /><span className="font-heading font-bold">Resume Intelligence</span></div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={analyzeResume} disabled={analyzing}>
              {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} AI Analyze
            </Button>
            <Button size="sm" onClick={saveResume} disabled={saving} className="gradient-primary text-primary-foreground">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-5xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <Card className="border-0 shadow-soft">
              <CardHeader><CardTitle className="font-heading">Personal Information</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <div><Label>Full Name</Label><Input value={personalInfo.name} onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })} /></div>
                <div><Label>Email</Label><Input value={personalInfo.email} onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })} /></div>
                <div><Label>Phone</Label><Input value={personalInfo.phone} onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })} /></div>
                <div><Label>Location</Label><Input value={personalInfo.location} onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })} /></div>
                <div className="md:col-span-2"><Label>Professional Summary</Label><Textarea value={personalInfo.summary} onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })} className="min-h-[80px]" /></div>
              </CardContent>
            </Card>

            {/* Education */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading">Education</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setEducation([...education, { institution: "", degree: "", year: "", gpa: "" }])}><Plus className="h-4 w-4 mr-1" /> Add</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {education.map((e, i) => (
                  <div key={i} className="grid md:grid-cols-2 gap-3 p-4 rounded-xl bg-muted/50 relative">
                    {education.length > 1 && <button onClick={() => setEducation(education.filter((_, j) => j !== i))} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                    <div><Label>Institution</Label><Input value={e.institution} onChange={(ev) => { const u = [...education]; u[i].institution = ev.target.value; setEducation(u); }} /></div>
                    <div><Label>Degree</Label><Input value={e.degree} onChange={(ev) => { const u = [...education]; u[i].degree = ev.target.value; setEducation(u); }} /></div>
                    <div><Label>Year</Label><Input value={e.year} onChange={(ev) => { const u = [...education]; u[i].year = ev.target.value; setEducation(u); }} /></div>
                    <div><Label>GPA</Label><Input value={e.gpa} onChange={(ev) => { const u = [...education]; u[i].gpa = ev.target.value; setEducation(u); }} /></div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Experience */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading">Experience</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setExperience([...experience, { company: "", role: "", duration: "", description: "" }])}><Plus className="h-4 w-4 mr-1" /> Add</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {experience.map((e, i) => (
                  <div key={i} className="space-y-3 p-4 rounded-xl bg-muted/50 relative">
                    {experience.length > 1 && <button onClick={() => setExperience(experience.filter((_, j) => j !== i))} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                    <div className="grid md:grid-cols-3 gap-3">
                      <div><Label>Company</Label><Input value={e.company} onChange={(ev) => { const u = [...experience]; u[i].company = ev.target.value; setExperience(u); }} /></div>
                      <div><Label>Role</Label><Input value={e.role} onChange={(ev) => { const u = [...experience]; u[i].role = ev.target.value; setExperience(u); }} /></div>
                      <div><Label>Duration</Label><Input value={e.duration} onChange={(ev) => { const u = [...experience]; u[i].duration = ev.target.value; setExperience(u); }} /></div>
                    </div>
                    <div><Label>Description</Label><Textarea value={e.description} onChange={(ev) => { const u = [...experience]; u[i].description = ev.target.value; setExperience(u); }} className="min-h-[60px]" /></div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="border-0 shadow-soft">
              <CardHeader><CardTitle className="font-heading">Skills</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {skills.map((s, i) => (
                    <Badge key={i} variant="secondary" className="text-sm cursor-pointer hover:bg-destructive/20" onClick={() => setSkills(skills.filter((_, j) => j !== i))}>
                      {s} ✕
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add skill..." onKeyDown={(e) => { if (e.key === "Enter") addSkill(); }} />
                  <Button variant="outline" onClick={addSkill}><Plus className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>

            {/* Projects */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading">Projects</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setProjects([...projects, { name: "", description: "", tech: "" }])}><Plus className="h-4 w-4 mr-1" /> Add</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {projects.map((p, i) => (
                  <div key={i} className="space-y-3 p-4 rounded-xl bg-muted/50 relative">
                    {projects.length > 1 && <button onClick={() => setProjects(projects.filter((_, j) => j !== i))} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                    <div className="grid md:grid-cols-2 gap-3">
                      <div><Label>Project Name</Label><Input value={p.name} onChange={(ev) => { const u = [...projects]; u[i].name = ev.target.value; setProjects(u); }} /></div>
                      <div><Label>Technologies</Label><Input value={p.tech} onChange={(ev) => { const u = [...projects]; u[i].tech = ev.target.value; setProjects(u); }} /></div>
                    </div>
                    <div><Label>Description</Label><Textarea value={p.description} onChange={(ev) => { const u = [...projects]; u[i].description = ev.target.value; setProjects(u); }} className="min-h-[60px]" /></div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="border-0 shadow-soft sticky top-24">
              <CardHeader><CardTitle className="font-heading">ATS Score</CardTitle></CardHeader>
              <CardContent className="text-center">
                <div className={`text-5xl font-heading font-bold mb-4 ${atsScore >= 70 ? "text-success" : atsScore >= 40 ? "text-warning" : "text-destructive"}`}>{atsScore}</div>
                <Progress value={atsScore} className="h-3 mb-6" />
                {aiSuggestions.length > 0 && (
                  <div className="text-left space-y-3">
                    <h4 className="font-heading font-semibold text-sm">AI Suggestions</h4>
                    {aiSuggestions.map((s, i) => (
                      <div key={i} className="flex gap-2 text-xs text-muted-foreground">
                        <Sparkles className="h-3 w-3 text-warning shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResumeBuilder;
