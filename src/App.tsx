import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import MockTest from "./pages/MockTest";
import AptitudeTest from "./pages/AptitudeTest";
import TechnicalTest from "./pages/TechnicalTest";
import AIInterview from "./pages/AIInterview";
import PlacementReadiness from "./pages/PlacementReadiness";
import AICareerCopilot from "./pages/AICareerCopilot";
import ResumeBuilder from "./pages/ResumeBuilder";
import PlacementSimulation from "./pages/PlacementSimulation";
import Opportunities from "./pages/Opportunities";
import Leaderboard from "./pages/Leaderboard";
import Applications from "./pages/Applications";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Security from "./pages/Security";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/test" element={<MockTest />} />
              <Route path="/aptitude" element={<AptitudeTest />} />
              <Route path="/technical" element={<TechnicalTest />} />
              <Route path="/interview" element={<AIInterview />} />
              <Route path="/readiness" element={<PlacementReadiness />} />
              <Route path="/copilot" element={<AICareerCopilot />} />
              <Route path="/resume" element={<ResumeBuilder />} />
              <Route path="/simulation" element={<PlacementSimulation />} />
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/security" element={<Security />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
