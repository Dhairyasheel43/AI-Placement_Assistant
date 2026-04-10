import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Brain, Target, TrendingUp, Users, Zap, Award, BookOpen, BarChart3,
  ArrowRight, CheckCircle, Star, Shield, Layers, Sparkles,
  GraduationCap, Building2, ChevronRight, MessageSquare, Briefcase,
  FileText, Bot, Rocket,
} from "lucide-react";

const features = [
  { icon: Brain, title: "AI-Powered Aptitude Screening", desc: "Adaptive aptitude tests with quantitative, logical, and verbal sections. Percentile-based cutoff filtering.", color: "from-primary to-secondary" },
  { icon: Target, title: "Technical Evaluation Engine", desc: "Branch-specific technical tests with AI evaluation. DSA, case studies, domain knowledge — all dynamically loaded.", color: "from-secondary to-accent" },
  { icon: MessageSquare, title: "AI Interview Simulator", desc: "Context-aware technical and HR interviews with real-time AI feedback on confidence, communication, and accuracy.", color: "from-accent to-success" },
  { icon: TrendingUp, title: "Placement Readiness Score", desc: "Weighted composite score from all evaluations. Placement probability and skill gap analysis.", color: "from-warning to-destructive" },
  { icon: Bot, title: "AI Career Copilot", desc: "Personal AI mentor that tracks weaknesses, suggests daily practice plans, and provides career guidance.", color: "from-primary to-accent" },
  { icon: FileText, title: "Resume Intelligence", desc: "ATS-optimized resume builder with AI suggestions and real-time resume scoring.", color: "from-secondary to-warning" },
  { icon: Briefcase, title: "Smart Job Matching", desc: "AI-matched job recommendations based on skills, scores, and resume. Auto-shortlisting for companies.", color: "from-success to-primary" },
  { icon: Rocket, title: "Placement Simulation", desc: "Full mock hiring pipeline: Aptitude → Technical → Interview. Get Selected/Rejected with detailed reports.", color: "from-accent to-secondary" },
];

const stats = [
  { value: "25,000+", label: "Active Students", icon: GraduationCap },
  { value: "1,200+", label: "Partner Companies", icon: Building2 },
  { value: "96.5%", label: "Placement Rate", icon: Target },
  { value: "150,000+", label: "Tests Completed", icon: BookOpen },
];

const branches = [
  { name: "Engineering", icon: "💻", specializations: "CS, IT, ECE, Mechanical, Civil" },
  { name: "MBA", icon: "📊", specializations: "Finance, Marketing, HR, Operations" },
  { name: "Commerce", icon: "💰", specializations: "Accounting, Economics, Banking" },
  { name: "Pharmacy", icon: "💊", specializations: "Pharma Chemistry, Pharmacology" },
  { name: "Arts & Humanities", icon: "🎨", specializations: "Literature, Psychology, Media" },
  { name: "Science", icon: "🔬", specializations: "Physics, Chemistry, Math, Biology" },
];

const plans = [
  { name: "Starter", price: "Free", period: "", features: ["5 Mock Tests/month", "Basic Aptitude Tests", "1 Branch Access", "Community Support"], popular: false, cta: "Start Free" },
  { name: "Professional", price: "₹799", period: "/mo", features: ["Unlimited Tests", "AI Interview Engine", "All Branches", "Career Copilot", "Resume Builder", "Skill Gap Analysis", "Priority Support"], popular: true, cta: "Go Professional" },
  { name: "Enterprise", price: "Custom", period: "", features: ["College-wide License", "Admin Analytics", "Company Hiring Pipeline", "Custom Reports", "Dedicated Manager", "API Access", "White-label Option"], popular: false, cta: "Contact Sales" },
];

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } } };
const staggerContainer = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card-strong">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold">PlaceAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#branches" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Branches</a>
            <Link to="/leaderboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Leaderboard</Link>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard">
                <Button className="gradient-primary text-primary-foreground shadow-elegant">Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            ) : (
              <>
                <Link to="/auth"><Button variant="ghost" size="sm">Sign In</Button></Link>
                <Link to="/auth"><Button size="sm" className="gradient-primary text-primary-foreground shadow-elegant">Get Started</Button></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 relative">
        <div className="absolute inset-0 gradient-primary opacity-5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
        <div className="container mx-auto px-6 relative">
          <motion.div className="text-center max-w-4xl mx-auto" initial="hidden" animate="visible" variants={staggerContainer}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" /> AI-Powered Placement Operating System
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold leading-tight mb-6">
              Your Complete{" "}
              <span className="text-gradient-primary">Placement</span>
              <br />Intelligence Engine
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              From aptitude screening to AI interviews to job matching — the full hiring pipeline, powered by artificial intelligence. Across every academic branch.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/auth">
                <Button size="lg" className="gradient-primary text-primary-foreground px-8 py-6 text-lg shadow-elegant hover:shadow-xl transition-all">
                  Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="#features">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
                  Explore Features
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Pipeline Flow */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mt-16 flex flex-wrap items-center justify-center gap-3 text-sm">
            {["Aptitude Screening", "Technical Evaluation", "AI Tech Interview", "AI HR Interview", "Readiness Score", "Job Match"].map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <span className="px-4 py-2 rounded-full bg-card border shadow-soft font-medium">{step}</span>
                {i < 5 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
                <s.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-3xl font-heading font-bold">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">Enterprise-Grade Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Every tool you need to go from preparation to placement, powered by AI.</p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <motion.div key={f.title} variants={fadeUp} className="group glass-card rounded-xl p-6 hover:shadow-elegant transition-all duration-300">
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Branches */}
      <section id="branches" className="py-24 bg-muted/30">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">Every Branch. Every Domain.</h2>
            <p className="text-lg text-muted-foreground">Dynamically adapts to any academic branch with specialized evaluations.</p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map((b) => (
              <motion.div key={b.name} variants={fadeUp} className="glass-card rounded-xl p-6 hover:shadow-elegant transition-all group">
                <div className="text-4xl mb-3">{b.icon}</div>
                <h3 className="font-heading font-semibold text-lg mb-1">{b.name}</h3>
                <p className="text-sm text-muted-foreground">{b.specializations}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">Simple, Transparent Pricing</h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((p) => (
              <motion.div key={p.name} variants={fadeUp} className={`rounded-2xl p-8 ${p.popular ? "gradient-primary text-primary-foreground shadow-elegant scale-105" : "glass-card"} transition-all`}>
                {p.popular && <div className="text-sm font-medium mb-4 opacity-90">⭐ Most Popular</div>}
                <h3 className="font-heading text-xl font-bold">{p.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-heading font-bold">{p.price}</span>
                  <span className="text-sm opacity-80">{p.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Link to="/auth">
                  <Button className={`w-full ${p.popular ? "bg-card text-foreground hover:bg-card/90" : "gradient-primary text-primary-foreground"}`}>{p.cta}</Button>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 gradient-primary">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-heading font-bold text-primary-foreground mb-4">Ready to Get Placed?</h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">Join thousands of students who have transformed their placement journey with AI.</p>
          <Link to="/auth">
            <Button size="lg" className="bg-card text-foreground hover:bg-card/90 px-8 py-6 text-lg">
              Start Now — It's Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold">PlaceAI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 PlaceAI. AI Placement Operating System.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
