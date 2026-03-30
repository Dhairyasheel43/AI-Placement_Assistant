import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Brain, Target, TrendingUp, Users, Zap, Award, BookOpen, BarChart3,
  ArrowRight, CheckCircle, Star, Shield, Globe, Layers, Sparkles,
  GraduationCap, Building2, ChevronRight, Play, MessageSquare,
} from "lucide-react";
import { useRef } from "react";

const streams = [
  { name: "Engineering", icon: "⚙️", desc: "CS, IT, ECE, Mechanical & more", students: "4,200+" },
  { name: "Commerce", icon: "📊", desc: "B.Com, M.Com, CA preparation", students: "2,800+" },
  { name: "MCA", icon: "💻", desc: "Master of Computer Applications", students: "1,500+" },
  { name: "BCA", icon: "🖥️", desc: "Bachelor of Computer Applications", students: "1,900+" },
  { name: "BBA", icon: "📈", desc: "Business Administration & Management", students: "1,600+" },
];

const features = [
  { icon: Brain, title: "AI-Powered Mock Tests", desc: "Adaptive difficulty tests with real-time AI evaluation across Technical, Aptitude & HR rounds.", color: "from-primary to-secondary" },
  { icon: Target, title: "Smart Career Guidance", desc: "Personalized career path recommendations based on your skills, scores, and market trends.", color: "from-secondary to-accent" },
  { icon: TrendingUp, title: "Performance Analytics", desc: "Deep insights into your strengths and weaknesses with actionable improvement plans.", color: "from-accent to-success" },
  { icon: Users, title: "Enterprise Hiring Suite", desc: "Companies can browse, filter, and shortlist top candidates across streams in real-time.", color: "from-warning to-destructive" },
  { icon: Zap, title: "Real-Time AI Feedback", desc: "Instant AI-driven feedback on every answer with detailed scoring breakdowns and tips.", color: "from-primary to-accent" },
  { icon: Award, title: "Gamified Learning", desc: "Earn badges, climb leaderboards, and compete with peers across colleges nationwide.", color: "from-secondary to-warning" },
];

const stats = [
  { value: "12,000+", label: "Active Students", icon: GraduationCap },
  { value: "500+", label: "Partner Companies", icon: Building2 },
  { value: "95%", label: "Placement Rate", icon: Target },
  { value: "50,000+", label: "Tests Completed", icon: BookOpen },
];

const testimonials = [
  { name: "Priya Sharma", role: "Engineering Student, VIT", text: "Went from struggling with aptitude to scoring top 5% in my campus placements. The AI feedback was a game changer!", rating: 5, avatar: "PS" },
  { name: "Rajesh Kumar", role: "Placement Officer, IIIT-H", text: "Our placement rate increased by 40% after integrating this platform. The analytics dashboard gives us real-time visibility.", rating: 5, avatar: "RK" },
  { name: "Meera Iyer", role: "HR Director, TechCorp", text: "The candidate readiness reports save us hours of screening time. We found 3 star hires through PlaceAI.", rating: 5, avatar: "MI" },
  { name: "Arjun Nair", role: "MCA Student, NIT Trichy", text: "The adaptive difficulty keeps pushing me to improve. My coding scores jumped 35 points in just 2 months.", rating: 5, avatar: "AN" },
];

const plans = [
  { name: "Starter", price: "Free", period: "", features: ["5 Mock Tests/month", "Basic Analytics", "1 Stream Access", "Community Support", "Email Support"], popular: false, cta: "Start Free" },
  { name: "Pro", price: "₹499", period: "/mo", features: ["Unlimited Mock Tests", "AI Evaluation & Feedback", "All 5 Streams", "Career Guidance Engine", "Resume Builder", "Priority Support"], popular: true, cta: "Go Pro" },
  { name: "Enterprise", price: "Custom", period: "", features: ["College-wide License", "Admin Analytics Dashboard", "Company Hiring Pipeline", "Custom Reports & Export", "Dedicated Account Manager", "API Access"], popular: false, cta: "Contact Sales" },
];

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } } };
const fadeIn = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.8 } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };
const scaleUp = { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } } };

const Index = () => {
  const { user } = useAuth();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-border/50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">PlaceAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#streams" className="hover:text-foreground transition-colors">Streams</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button size="sm" className="gradient-primary border-0 text-primary-foreground" asChild>
                <Link to="/dashboard">Dashboard <ArrowRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth">Log in</Link>
                </Button>
                <Button size="sm" className="gradient-primary border-0 text-primary-foreground shadow-lg shadow-primary/25" asChild>
                  <Link to="/auth?mode=signup">Get Started Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="pt-28 pb-24 relative min-h-[90vh] flex items-center">
        <div className="absolute inset-0 gradient-primary opacity-[0.03]" />
        <div className="absolute top-20 -left-20 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 -right-20 w-[600px] h-[600px] bg-secondary/15 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px]" />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="container mx-auto px-4 relative z-10">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center max-w-5xl mx-auto">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-8 border border-primary/20">
              <Sparkles className="w-4 h-4" />
              AI-Powered Placement Preparation Platform
              <ChevronRight className="w-4 h-4" />
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.05] mb-8 tracking-tight">
              Ace Your{" "}
              <span className="gradient-text">Campus</span>
              <br />
              <span className="gradient-text">Placements</span> with AI
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Multi-stream adaptive mock tests, real-time AI evaluation, smart career guidance — the complete SaaS platform for placement success.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gradient-primary border-0 text-primary-foreground text-lg px-10 h-14 shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 transition-shadow" asChild>
                <Link to="/auth?mode=signup">
                  Start Free Today <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-10 h-14 border-border/80" asChild>
                <a href="#features">
                  <Play className="w-4 h-4 mr-2" /> Watch Demo
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="py-8 border-y border-border/50 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <motion.div key={s.label} variants={fadeUp} className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <s.icon className="w-5 h-5 text-primary" />
                  <span className="font-display text-3xl font-bold">{s.value}</span>
                </div>
                <p className="text-sm text-muted-foreground font-medium">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-20">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-semibold mb-4">
              <Layers className="w-4 h-4" /> Platform Features
            </motion.div>
            <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold mb-5">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From AI-driven tests to enterprise hiring — one platform for students, colleges, and companies.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={scaleUp}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="group relative p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-lg`}>
                  <f.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Streams */}
      <section id="streams" className="py-24 bg-muted/20">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold mb-5">
              Choose Your <span className="gradient-text">Stream</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-xl mx-auto">
              Tailored mock tests and preparation for every academic discipline.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {streams.map((s) => (
              <motion.div
                key={s.name}
                variants={scaleUp}
                whileHover={{ scale: 1.05, y: -8 }}
                className="p-7 rounded-2xl bg-card border border-border text-center hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer"
              >
                <div className="text-5xl mb-4">{s.icon}</div>
                <h3 className="font-display font-bold text-lg mb-1">{s.name}</h3>
                <p className="text-xs text-muted-foreground mb-3">{s.desc}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  <Users className="w-3 h-3" /> {s.students}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold mb-5">
              How <span className="gradient-text">PlaceAI</span> Works
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "01", title: "Sign Up & Pick Stream", desc: "Create your account in seconds and select your academic stream for personalized tests.", icon: GraduationCap },
              { step: "02", title: "Take AI Mock Tests", desc: "Attempt adaptive-difficulty tests across Technical, Aptitude, and HR categories.", icon: Brain },
              { step: "03", title: "Get AI Feedback & Improve", desc: "Receive instant AI-powered scoring, detailed feedback, and track your growth.", icon: TrendingUp },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary/25">
                  <item.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <span className="text-xs font-bold text-primary mb-2 block">STEP {item.step}</span>
                <h3 className="font-display text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-muted/20">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-warning/10 text-warning text-sm font-semibold mb-4">
              <MessageSquare className="w-4 h-4" /> Testimonials
            </motion.div>
            <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold">
              Trusted by <span className="gradient-text">Students & Companies</span>
            </motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={scaleUp} className="p-6 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-5 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold mb-5">
              Simple, Transparent <span className="gradient-text">Pricing</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg">
              Start free. Upgrade when you're ready.
            </motion.p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((p) => (
              <motion.div
                key={p.name}
                variants={scaleUp}
                whileHover={{ y: -5 }}
                className={`p-8 rounded-2xl border relative transition-all duration-300 ${
                  p.popular
                    ? "gradient-primary text-primary-foreground border-transparent shadow-2xl shadow-primary/25 scale-[1.02]"
                    : "bg-card border-border hover:border-primary/30 hover:shadow-lg"
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-warning text-warning-foreground text-xs font-bold rounded-full shadow-lg">
                    ✨ Most Popular
                  </span>
                )}
                <h3 className="font-display text-xl font-bold mb-2">{p.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-display font-bold">{p.price}</span>
                  {p.period && <span className="text-sm opacity-80">{p.period}</span>}
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full h-12 font-semibold ${p.popular ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : ""}`}
                  variant={p.popular ? "default" : "outline"}
                  asChild
                >
                  <Link to="/auth?mode=signup">{p.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="gradient-primary rounded-3xl p-12 md:p-16 text-center text-primary-foreground relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-5">
                Ready to Ace Your Placements?
              </h2>
              <p className="text-lg opacity-90 max-w-xl mx-auto mb-8">
                Join 12,000+ students already preparing smarter with AI. Start your free account today.
              </p>
              <Button size="lg" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 text-lg px-10 h-14 shadow-xl" asChild>
                <Link to="/auth?mode=signup">
                  Get Started Free <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
                  <Brain className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-xl">PlaceAI</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AI-powered placement preparation platform for students, colleges, and companies.
              </p>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#streams" className="hover:text-foreground transition-colors">Streams</a></li>
                <li><Link to="/test" className="hover:text-foreground transition-colors">Mock Tests</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              © 2026 PlaceAI. All rights reserved. Built with ❤️ in India.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-success" />
              <span>SOC 2 Compliant • Enterprise Ready</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
