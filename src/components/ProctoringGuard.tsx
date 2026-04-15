import React, { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, Shield, ShieldAlert, Eye, MonitorSmartphone, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ProctoringGuardProps {
  cameraStream: MediaStream | null;
  cameraEnabled: boolean;
  violations: number;
  maxViolations: number;
  isTerminated: boolean;
  warningMessage: string | null;
  isReady: boolean;
  onInitialize: () => Promise<boolean>;
  onTerminated: () => void;
  children: React.ReactNode;
}

const ProctoringGuard: React.FC<ProctoringGuardProps> = ({
  cameraStream,
  cameraEnabled,
  violations,
  maxViolations,
  isTerminated,
  warningMessage,
  isReady,
  onInitialize,
  onTerminated,
  children,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  // Pre-exam setup screen
  if (!isReady && !isTerminated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-lg w-full border-0 shadow-soft">
          <CardHeader className="text-center">
            <Shield className="h-16 w-16 mx-auto text-primary mb-4" />
            <CardTitle className="text-2xl font-heading">Exam Security Check</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Camera className="h-5 w-5 text-primary shrink-0" />
                <span>Camera will be enabled for monitoring</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Eye className="h-5 w-5 text-primary shrink-0" />
                <span>Tab switching will be detected</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <MonitorSmartphone className="h-5 w-5 text-primary shrink-0" />
                <span>Fullscreen mode will be enforced</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <ShieldAlert className="h-5 w-5 text-primary shrink-0" />
                <span>Copy/paste and shortcuts are blocked</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm">
              <div className="flex items-center gap-2 font-semibold text-destructive mb-1">
                <AlertTriangle className="h-4 w-4" /> Important Warning
              </div>
              <p className="text-muted-foreground">
                You are allowed <strong>{maxViolations} violations</strong> maximum. After that, your exam will be <strong>automatically terminated</strong> and marked as failed.
              </p>
            </div>

            <Button onClick={onInitialize} className="w-full gradient-primary text-primary-foreground" size="lg">
              <Shield className="mr-2 h-5 w-5" /> I Agree — Start Secure Exam
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Terminated screen
  if (isTerminated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-lg w-full border-0 shadow-soft border-t-4 border-t-destructive">
          <CardContent className="p-8 text-center space-y-6">
            <ShieldAlert className="h-20 w-20 mx-auto text-destructive" />
            <h1 className="text-2xl font-heading font-bold text-destructive">Exam Terminated</h1>
            <p className="text-muted-foreground">
              Your exam has been terminated due to security violations. This attempt has been recorded and cannot be retaken.
            </p>
            <div className="flex items-center justify-center gap-2">
              <Badge variant="destructive" className="text-sm">
                {violations} / {maxViolations} Violations
              </Badge>
            </div>
            <Button onClick={onTerminated} variant="outline">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Active exam with proctoring overlay
  return (
    <div className="relative">
      {/* Camera feed overlay */}
      {cameraEnabled && (
        <div className="fixed top-20 right-4 z-[100] rounded-xl overflow-hidden shadow-lg border-2 border-primary/30 bg-black">
          <video ref={videoRef} autoPlay muted playsInline className="w-32 h-24 object-cover" />
          <div className="absolute top-1 left-1">
            <div className="flex items-center gap-1 bg-black/60 rounded px-1.5 py-0.5">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] text-white font-mono">REC</span>
            </div>
          </div>
        </div>
      )}

      {/* Violation warning bar */}
      <AnimatePresence>
        {warningMessage && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-[200] bg-destructive text-destructive-foreground text-center py-2 text-sm font-medium"
          >
            {warningMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Violation counter badge */}
      {violations > 0 && (
        <div className="fixed top-20 left-4 z-[100]">
          <Badge variant="destructive" className="text-xs">
            ⚠️ {violations}/{maxViolations} Violations
          </Badge>
        </div>
      )}

      {children}
    </div>
  );
};

export default ProctoringGuard;
