import { Link } from "react-router-dom";
import { Brain } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border bg-card/40 mt-auto">
    <div className="container mx-auto px-4 py-10 grid md:grid-cols-4 gap-8">
      <div className="space-y-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold">PlaceAI</span>
        </Link>
        <p className="text-xs text-muted-foreground">
          The AI Placement Operating System for the next generation of talent.
        </p>
      </div>
      <div>
        <h4 className="font-display font-semibold text-sm mb-3">Product</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link to="/opportunities" className="hover:text-foreground">Opportunities</Link></li>
          <li><Link to="/leaderboard" className="hover:text-foreground">Leaderboard</Link></li>
          <li><Link to="/readiness" className="hover:text-foreground">Readiness</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-sm mb-3">Legal</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
          <li><Link to="/terms" className="hover:text-foreground">Terms of Service</Link></li>
          <li><Link to="/security" className="hover:text-foreground">Security</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-sm mb-3">Contact</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>support@placeai.app</li>
          <li>For institutions & companies</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} PlaceAI. All rights reserved.
    </div>
  </footer>
);

export default Footer;
