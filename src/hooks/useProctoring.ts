import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ProctoringConfig {
  maxViolations: number;
  requireCamera: boolean;
  preventCopy: boolean;
  preventRightClick: boolean;
  detectTabSwitch: boolean;
  enforceFullscreen: boolean;
  userId: string;
  examType: string;
  examId?: string;
  onTerminate: () => void;
}

export interface ProctoringState {
  sessionId: string | null;
  cameraStream: MediaStream | null;
  cameraEnabled: boolean;
  violations: number;
  isTerminated: boolean;
  isReady: boolean;
  warningMessage: string | null;
}

export const useProctoring = (config: ProctoringConfig) => {
  const { toast } = useToast();
  const [state, setState] = useState<ProctoringState>({
    sessionId: null,
    cameraStream: null,
    cameraEnabled: false,
    violations: 0,
    isTerminated: false,
    isReady: false,
    warningMessage: null,
  });

  const violationCountRef = useRef(0);
  const sessionIdRef = useRef<string | null>(null);
  const terminatedRef = useRef(false);

  // Create proctoring session
  const createSession = useCallback(async () => {
    const { data, error } = await supabase
      .from("proctoring_sessions")
      .insert({
        user_id: config.userId,
        exam_type: config.examType,
        exam_id: config.examId || null,
        max_violations: config.maxViolations,
        browser_info: {
          userAgent: navigator.userAgent,
          screen: { w: screen.width, h: screen.height },
          timestamp: new Date().toISOString(),
        },
      })
      .select("id")
      .single();

    if (data) {
      sessionIdRef.current = data.id;
      setState((s) => ({ ...s, sessionId: data.id }));
    }
    return data?.id;
  }, [config]);

  // Log violation
  const logViolation = useCallback(
    async (type: string, severity: string, description: string) => {
      if (terminatedRef.current) return;

      violationCountRef.current += 1;
      const count = violationCountRef.current;

      setState((s) => ({
        ...s,
        violations: count,
        warningMessage: `⚠️ Violation ${count}/${config.maxViolations}: ${description}`,
      }));

      toast({
        variant: "destructive",
        title: `🚨 Violation Detected (${count}/${config.maxViolations})`,
        description,
      });

      if (sessionIdRef.current) {
        await supabase.from("exam_violations").insert({
          session_id: sessionIdRef.current,
          user_id: config.userId,
          violation_type: type,
          severity,
          description,
        });

        await supabase
          .from("proctoring_sessions")
          .update({ violation_count: count })
          .eq("id", sessionIdRef.current);
      }

      if (count >= config.maxViolations) {
        terminateExam("Maximum violations exceeded");
      }
    },
    [config]
  );

  // Terminate exam
  const terminateExam = useCallback(
    async (reason: string) => {
      if (terminatedRef.current) return;
      terminatedRef.current = true;

      setState((s) => ({ ...s, isTerminated: true, warningMessage: null }));

      if (sessionIdRef.current) {
        await supabase
          .from("proctoring_sessions")
          .update({
            is_terminated: true,
            termination_reason: reason,
            ended_at: new Date().toISOString(),
          })
          .eq("id", sessionIdRef.current);
      }

      toast({
        variant: "destructive",
        title: "❌ Exam Terminated",
        description: reason,
      });

      config.onTerminate();
    },
    [config]
  );

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 320, height: 240 },
      });
      setState((s) => ({ ...s, cameraStream: stream, cameraEnabled: true }));

      if (sessionIdRef.current) {
        await supabase
          .from("proctoring_sessions")
          .update({ webcam_enabled: true, face_detected: true })
          .eq("id", sessionIdRef.current);
      }
      return true;
    } catch {
      toast({
        variant: "destructive",
        title: "Camera Required",
        description: "You must enable camera access to take this exam.",
      });
      return false;
    }
  }, []);

  // Copy prevention
  useEffect(() => {
    if (!config.preventCopy) return;

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation("copy_attempt", "warning", "Copy attempt detected");
    };
    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation("cut_attempt", "warning", "Cut attempt detected");
    };
    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation("paste_attempt", "warning", "Paste attempt detected");
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Ctrl+C, Ctrl+V, Ctrl+A, Ctrl+S, PrintScreen, F12
      if (
        (e.ctrlKey && ["c", "v", "a", "s", "u", "p"].includes(e.key.toLowerCase())) ||
        e.key === "PrintScreen" ||
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
        logViolation("keyboard_shortcut", "warning", `Blocked shortcut: ${e.ctrlKey ? "Ctrl+" : ""}${e.shiftKey ? "Shift+" : ""}${e.key}`);
      }
    };

    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCut);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [config.preventCopy, logViolation]);

  // Right-click prevention
  useEffect(() => {
    if (!config.preventRightClick) return;

    const handleContext = (e: MouseEvent) => {
      e.preventDefault();
      logViolation("right_click", "warning", "Right-click attempt blocked");
    };

    document.addEventListener("contextmenu", handleContext);
    return () => document.removeEventListener("contextmenu", handleContext);
  }, [config.preventRightClick, logViolation]);

  // Tab switch / visibility detection
  useEffect(() => {
    if (!config.detectTabSwitch) return;

    const handleVisibility = () => {
      if (document.hidden) {
        logViolation("tab_switch", "critical", "Tab switch or window change detected");
      }
    };
    const handleBlur = () => {
      logViolation("window_blur", "critical", "Window lost focus — possible app switch");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [config.detectTabSwitch, logViolation]);

  // Fullscreen enforcement
  useEffect(() => {
    if (!config.enforceFullscreen) return;

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        logViolation("fullscreen_exit", "critical", "Exited fullscreen mode");
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [config.enforceFullscreen, logViolation]);

  // Text selection prevention via CSS
  useEffect(() => {
    if (!config.preventCopy) return;
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";
    return () => {
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";
    };
  }, [config.preventCopy]);

  // Request fullscreen
  const requestFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      return true;
    } catch {
      return false;
    }
  }, []);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      state.cameraStream?.getTracks().forEach((t) => t.stop());
    };
  }, [state.cameraStream]);

  // Initialize
  const initialize = useCallback(async () => {
    const sid = await createSession();
    if (!sid) return false;

    if (config.requireCamera) {
      const cam = await startCamera();
      if (!cam) return false;
    }

    if (config.enforceFullscreen) {
      await requestFullscreen();
    }

    setState((s) => ({ ...s, isReady: true }));
    return true;
  }, [config, createSession, startCamera, requestFullscreen]);

  // End session cleanly
  const endSession = useCallback(async () => {
    state.cameraStream?.getTracks().forEach((t) => t.stop());
    if (sessionIdRef.current && !terminatedRef.current) {
      await supabase
        .from("proctoring_sessions")
        .update({ ended_at: new Date().toISOString() })
        .eq("id", sessionIdRef.current);
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [state.cameraStream]);

  return { state, initialize, endSession, logViolation, terminateExam, requestFullscreen };
};
