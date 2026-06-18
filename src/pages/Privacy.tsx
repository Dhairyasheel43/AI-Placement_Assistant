import { Link } from "react-router-dom";
import { Brain, ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";

const Privacy = () => (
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
    <main className="flex-1 container mx-auto px-4 py-12 max-w-3xl prose prose-sm">
      <h1 className="font-display text-4xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-muted-foreground text-sm">Last updated: {new Date().toLocaleDateString()}</p>
      <p className="mt-6">This page is maintained by PlaceAI to explain what data we collect, how we use it, and how you can control it. PlaceAI is operated as a student placement preparation platform.</p>

      <h2 className="font-display text-xl font-bold mt-8 mb-2">1. Information we collect</h2>
      <ul className="list-disc pl-6 text-sm space-y-1">
        <li>Account data: name, email, role (student/admin/company), academic stream</li>
        <li>Assessment data: test answers, scores, AI interview transcripts</li>
        <li>Proctoring data: webcam frames (in-memory only), tab-switch and fullscreen events during exams</li>
        <li>Usage data: pages visited, feature interactions, XP and streak history</li>
      </ul>

      <h2 className="font-display text-xl font-bold mt-8 mb-2">2. How we use your data</h2>
      <p className="text-sm">We use your data to provide assessments, generate personalized career insights, match you with opportunities, and ensure exam integrity. We do not sell personal data.</p>

      <h2 className="font-display text-xl font-bold mt-8 mb-2">3. Sharing</h2>
      <p className="text-sm">Companies see profiles of students who have actively applied to their listings. Admins of your institution see your academic performance. No data is shared with third parties for marketing.</p>

      <h2 className="font-display text-xl font-bold mt-8 mb-2">4. Your rights</h2>
      <p className="text-sm">You can request access, correction, or deletion of your account data by contacting support@placeai.app.</p>

      <h2 className="font-display text-xl font-bold mt-8 mb-2">5. Cookies & storage</h2>
      <p className="text-sm">We use browser local storage for your authenticated session. No third-party advertising cookies are used.</p>
    </main>
    <Footer />
  </div>
);

export default Privacy;
