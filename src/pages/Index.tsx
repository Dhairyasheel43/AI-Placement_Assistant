import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Brain,
  Target,
  TrendingUp,
  Users,
  Zap,
  Award,
  BookOpen,
  BarChart3,
  ArrowRight,
  CheckCircle,
  Star,
} from "lucide-react";

const streams = [
  { name: "Engineering", icon: "⚙️", desc: "CS, IT, ECE, Mechanical & more" },
  { name: "Commerce", icon: "📊", desc: "B.Com, M.Com, CA preparation" },
  { name: "MCA", icon: "💻", desc: "Master of Computer Applications" },
  { name: "BCA", icon: "🖥️", desc: "Bachelor of Computer Applications" },
  { name: "BBA", icon: "📈", desc: "Business Administration & Management" },
];

const features = [
  { icon: Brain, title: "AI-Powered Mock Tests", desc: "Adaptive difficulty tests with real-time AI evaluation across Technical, Aptitude & HR rounds." },
  { icon: Target, title: "Smart Career Guidance", desc: "Personalized career path recommendations based on your skills, scores, and market trends." },
  { icon: TrendingUp, title: "Performance Analytics", desc: "Deep insights into your strengths and weaknesses with actionable improvement plans." },
  { icon: Users, title: "Enterprise Hiring", desc: "Companies can browse, filter, and shortlist top candidates across streams." },
  { icon: Zap, title: "Real-Time Feedback", desc: "Instant AI-driven feedback on every answer with detailed scoring breakdowns." },
  { icon: Award, title: "Gamified Learning", desc: "Earn badges, climb leaderboards, and compete with peers across colleges." },
];

const testimonials = [
  { name: "Priya Sharma", role: "Engineering Student", text: "Went from struggling with aptitude to scoring top 5% in my campus placements!", rating: 5 },
  { name: "Rajesh Kumar", role: "Placement Officer", text: "Our placement rate increased by 40% after integrating this platform.", rating: 5 },
  { name: "TechCorp HR", role: "Hiring Manager", text: "The candidate readiness reports save us hours of screening time.", rating: 5 },
];

const plans = [
  { name: "Starter", price: "Free", features: ["5 Mock Tests/month", "Basic Analytics", "1 Stream Access", "Community Support"], popular: false },
  { name: "Pro", price: "₹499", period: "/mo", features: ["Unlimited Mock Tests", "AI Evaluation", "All Streams", "Career Guidance", "Resume Builder"], popular: true },
  { name: "Enterprise", price: "Custom", features: ["College-wide License", "Admin Dashboard", "Hiring Pipeline", "Custom Reports", "Priority Support"], popular: false },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-border/50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl">PlaceAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#streams" className="hover:text-foreground transition-colors">Streams</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auth">Log in</Link>
            </Button>
            <Button size="sm" className="gradient-primary border-0 text-primary-foreground" asChild>
              <Link to="/auth?mode=signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 relative">
        <div className="absolute inset-0 gradient-primary opacity-5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              AI-Powered Placement Preparation
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6">
              Ace Your <span className="gradient-text">Placements</span> with AI
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Multi-stream mock tests, real-time AI evaluation, and smart career guidance — everything you need to land your dream job.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gradient-primary border-0 text-primary-foreground text-lg px-8 h-14 animate-pulse-glow" asChild>
                <Link to="/auth?mode=signup">
                  Start Free <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 h-14" asChild>
                <a href="#features">See How It Works</a>
              </Button>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-success" /> 10,000+ Students</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-success" /> 500+ Companies</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-success" /> 95% Placement Rate</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl font-bold mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From AI-driven tests to enterprise hiring — one platform for the entire placement journey.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="group p-6 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Streams */}
      <section id="streams" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl font-bold mb-4">
              Choose Your <span className="gradient-text">Stream</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg">
              Tailored mock tests and preparation for every academic stream.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {streams.map((s) => (
              <motion.div
                key={s.name}
                variants={fadeUp}
                whileHover={{ scale: 1.05, y: -5 }}
                className="p-6 rounded-xl bg-card border border-border text-center hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="text-4xl mb-3">{s.icon}</div>
                <h3 className="font-display font-semibold mb-1">{s.name}</h3>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="font-display text-4xl font-bold text-center mb-16">
            Loved by <span className="gradient-text">Students & Companies</span>
          </motion.h2>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp} className="p-6 rounded-xl bg-card border border-border">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl font-bold mb-4">
              Simple <span className="gradient-text">Pricing</span>
            </motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {plans.map((p) => (
              <motion.div
                key={p.name}
                variants={fadeUp}
                className={`p-6 rounded-xl border relative ${p.popular ? "gradient-primary text-primary-foreground border-transparent scale-105" : "bg-card border-border"}`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-warning text-warning-foreground text-xs font-bold rounded-full">
                    Most Popular
                  </span>
                )}
                <h3 className="font-display text-xl font-semibold mb-2">{p.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">{p.price}</span>
                  {p.period && <span className="text-sm opacity-80">{p.period}</span>}
                </div>
                <ul className="space-y-2 mb-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${p.popular ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : ""}`}
                  variant={p.popular ? "default" : "outline"}
                  asChild
                >
                  <Link to="/auth?mode=signup">Get Started</Link>
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">PlaceAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 PlaceAI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
