import { Link } from "react-router-dom";
import { Brain, ArrowLeft, Shield, Lock, Eye, Server, Key, AlertTriangle } from "lucide-react";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";

const items = [
  { icon: Lock, title: "Encrypted in transit", body: "All traffic uses TLS 1.2+. Authentication tokens are stored only in browser session storage." },
  { icon: Key, title: "Row-level security", body: "Every database table enforces row-level security so users only access data they own." },
  { icon: Eye, title: "AI-powered proctoring", body: "Webcam monitoring, tab-switch detection, copy/paste blocking, and fullscreen enforcement protect exam integrity." },
  { icon: Server, title: "Server-side validation", body: "Exam answers are validated server-side via security-definer functions — answer keys never reach the client." },
  { icon: Shield, title: "Leaked-password protection", body: "Sign-ups are checked against the Have I Been Pwned database to block compromised passwords." },
  { icon: AlertTriangle, title: "Violation logging", body: "All proctoring violations are persisted with timestamps for institutional review." },
];

const Security = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-40">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold">PlaceAI</span>
        </Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
      </div>
    </header>
    <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <div className="w-16 h-16 mx-auto rounded-2xl gradient-primary flex items-center justify-center mb-4">
          <Shield className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="font-display text-4xl font-bold mb-2">Security at PlaceAI</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          This page is maintained by PlaceAI to describe the security controls currently enabled in the platform. It is not an independent certification.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((it) => (
          <Card key={it.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <it.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-semibold mb-1">{it.title}</h3>
                <p className="text-sm text-muted-foreground">{it.body}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 p-6 rounded-xl border border-border bg-muted/30 text-sm">
        <h3 className="font-display font-semibold mb-2">Report a vulnerability</h3>
        <p className="text-muted-foreground">
          Found a security issue? Email <a href="mailto:security@placeai.app" className="text-primary">security@placeai.app</a> with details and reproduction steps. We respond within 72 hours.
        </p>
      </div>
    </main>
    <Footer />
  </div>
);

export default Security;
