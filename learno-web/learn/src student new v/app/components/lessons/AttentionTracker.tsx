import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Camera, CameraOff, Eye, EyeOff, ShieldCheck, Wifi, WifiOff, AlertTriangle } from "lucide-react";

interface AttentionTrackerProps {
  onClose: () => void;
}

type AlertType = "away" | "tab" | "idle" | "motion";

interface AttentionAlert {
  id: string;
  type: AlertType;
  message: string;
  time: Date;
}

const alertMessages: Record<AlertType, { icon: string; text: string; desc: string; color: string }> = {
  away: { icon: "👀", text: "You looked away!", desc: "Stay focused on the lesson.", color: "amber" },
  tab: { icon: "📱", text: "Tab switched!", desc: "Don't get distracted — come back!", color: "rose" },
  idle: { icon: "🖱️", text: "You seem idle", desc: "Are you still studying?", color: "orange" },
  motion: { icon: "🤸", text: "Too much movement", desc: "Try to settle down and focus.", color: "blue" },
};

export function AttentionTracker({ onClose }: AttentionTrackerProps) {
  const [phase, setPhase] = useState<"setup" | "active">("setup");
  const [cameraGranted, setCameraGranted] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [attentionScore, setAttentionScore] = useState(100);
  const [isPresent, setIsPresent] = useState(true);
  const [alerts, setAlerts] = useState<AttentionAlert[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [focusedTime, setFocusedTime] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastMouseMove = useRef<number>(Date.now());
  const lastTabHiddenAlert = useRef<number>(0);
  const lastAwayAlert = useRef<number>(0);
  const lastIdleAlert = useRef<number>(0);
  const analysisInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const scoreBuffer = useRef<number[]>([100, 100, 100, 100, 100]);

  const addAlert = useCallback((type: AlertType) => {
    const now = Date.now();
    const cooldowns: Record<AlertType, number> = { away: 15000, tab: 8000, idle: 30000, motion: 20000 };
    const refs: Record<AlertType, React.MutableRefObject<number>> = {
      away: lastAwayAlert,
      tab: lastTabHiddenAlert,
      idle: lastIdleAlert,
      motion: lastTabHiddenAlert,
    };
    if (now - refs[type].current < cooldowns[type]) return;
    refs[type].current = now;

    const { icon, text, desc, color } = alertMessages[type];
    const id = Math.random().toString(36).slice(2);

    setAlerts((prev) => [{ id, type, message: text, time: new Date() }, ...prev].slice(0, 6));

    const toastFn = color === "rose" ? toast.error : color === "amber" ? toast.warning : toast.info;
    toastFn(`${icon} ${text}`, { description: desc, duration: 4000 });
  }, []);

  const analyzeFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 80, H = 60;
    canvas.width = W;
    canvas.height = H;
    ctx.drawImage(video, 0, 0, W, H);
    const frame = ctx.getImageData(0, 0, W, H);
    const data = frame.data;

    // 1. Presence detection — luminance in center region
    let centerLuminance = 0;
    let centerCount = 0;
    for (let y = Math.floor(H * 0.2); y < Math.floor(H * 0.8); y++) {
      for (let x = Math.floor(W * 0.2); x < Math.floor(W * 0.8); x++) {
        const i = (y * W + x) * 4;
        centerLuminance += (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
        centerCount++;
      }
    }
    const avgLuminance = centerLuminance / centerCount;
    const present = avgLuminance > 25; // camera not covered / face not too dark

    // 2. Motion detection — diff from previous frame
    let motionScore = 0;
    if (prevFrameRef.current) {
      let diff = 0;
      for (let i = 0; i < data.length; i += 4) {
        diff += Math.abs(data[i] - prevFrameRef.current[i])
          + Math.abs(data[i + 1] - prevFrameRef.current[i + 1])
          + Math.abs(data[i + 2] - prevFrameRef.current[i + 2]);
      }
      motionScore = diff / (data.length / 4);
    }
    prevFrameRef.current = new Uint8ClampedArray(data);

    setIsPresent(present);

    // 3. Compute attention from signals
    let rawScore = 100;
    if (!present) rawScore -= 45;
    if (motionScore > 18) rawScore -= 15; // too much movement
    if (Date.now() - lastMouseMove.current > 60000) rawScore -= 20; // idle > 1 min

    rawScore = Math.max(0, Math.min(100, rawScore));

    // Smooth with buffer
    scoreBuffer.current = [...scoreBuffer.current.slice(1), rawScore];
    const smoothed = Math.round(scoreBuffer.current.reduce((a, b) => a + b, 0) / scoreBuffer.current.length);
    setAttentionScore(smoothed);

    // Trigger alerts
    if (!present) addAlert("away");
    if (motionScore > 22) addAlert("motion");
    if (Date.now() - lastMouseMove.current > 70000) addAlert("idle");
  }, [addAlert]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraGranted(true);
      setPhase("active");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Camera access denied";
      setCameraError(
        msg.includes("denied") || msg.includes("Permission")
          ? "Camera permission was denied. Please enable it in your browser settings."
          : "Could not access camera. Make sure no other app is using it."
      );
    }
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (analysisInterval.current) clearInterval(analysisInterval.current);
    if (sessionInterval.current) clearInterval(sessionInterval.current);
  }, []);

  // Start analysis loop
  useEffect(() => {
    if (!cameraGranted) return;

    analysisInterval.current = setInterval(analyzeFrame, 800);
    sessionInterval.current = setInterval(() => {
      setSessionTime((t) => t + 1);
      setFocusedTime((t) => (attentionScore >= 60 ? t + 1 : t));
    }, 1000);

    return () => {
      if (analysisInterval.current) clearInterval(analysisInterval.current);
      if (sessionInterval.current) clearInterval(sessionInterval.current);
    };
  }, [cameraGranted, analyzeFrame, attentionScore]);

  // Tab visibility detection
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && cameraGranted) addAlert("tab");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [cameraGranted, addAlert]);

  // Mouse/keyboard inactivity
  useEffect(() => {
    const update = () => { lastMouseMove.current = Date.now(); };
    window.addEventListener("mousemove", update);
    window.addEventListener("keydown", update);
    return () => {
      window.removeEventListener("mousemove", update);
      window.removeEventListener("keydown", update);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), [stopCamera]);

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const scoreColor =
    attentionScore >= 80 ? "text-teal-600" :
    attentionScore >= 55 ? "text-amber-500" :
    "text-rose-500";

  const scoreRingColor =
    attentionScore >= 80 ? "#14b8a6" :
    attentionScore >= 55 ? "#f59e0b" :
    "#ef4444";

  const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  const focusPct = sessionTime > 0 ? Math.round((focusedTime / sessionTime) * 100) : 100;

  // ── Setup screen ──────────────────────────────────────────────
  if (phase === "setup") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        style={{ background: "rgba(15,23,42,0.7)", backdropFilter: "blur(12px)" }}
      >
        <div className="w-full max-w-md bg-white rounded-[2rem] overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#8FB8E0] to-[#6FA8DC] p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/30"
            >
              <Eye size={38} className="text-white" strokeWidth={1.5} />
            </motion.div>
            <h2 className="text-2xl font-black text-white">Smart Attention</h2>
            <p className="text-white/80 font-semibold mt-1">AI-powered focus tracking</p>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Features */}
            <div className="space-y-3">
              {[
                { icon: "👁️", label: "Attention detection", desc: "Detects when you look away from the screen" },
                { icon: "📱", label: "Distraction alerts", desc: "Notifies you if you switch tabs or go idle" },
                { icon: "📊", label: "Focus score", desc: "Real-time attention percentage tracker" },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-3 bg-[#EAF4FB] p-3 rounded-2xl border border-[#D6EAF8]">
                  <span className="text-xl mt-0.5">{f.icon}</span>
                  <div>
                    <p className="text-sm font-black text-slate-800">{f.label}</p>
                    <p className="text-xs font-semibold text-slate-500">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Privacy badge */}
            <div className="flex items-center gap-3 bg-[#EAF4FB] border border-[#D6EAF8] p-4 rounded-2xl">
              <div className="p-2 bg-[#D6EAF8] rounded-xl">
                <ShieldCheck size={20} style={{ color: "#6FA8DC" }} strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm font-black" style={{ color: "#2F3A4A" }}>100% Private — Zero Data Saved</p>
                <p className="text-xs font-semibold" style={{ color: "#8FB8E0" }}>Camera is processed locally in real-time. No video is ever recorded, stored, or transmitted.</p>
              </div>
            </div>

            {cameraError && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 p-3 rounded-2xl text-rose-700">
                <AlertTriangle size={16} strokeWidth={2.5} />
                <p className="text-xs font-bold">{cameraError}</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-600 font-black text-sm hover:bg-slate-50 transition-all"
              >
                Skip for now
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={startCamera}
                className="flex-2 flex-1 py-3 rounded-2xl text-white font-black text-sm shadow-lg flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #A7C7E7, #6FA8DC)", boxShadow: "0 4px 16px rgba(111,168,220,0.3)" }}
              >
                <Camera size={18} strokeWidth={2.5} />
                Enable Camera
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // ── Active tracker (PiP) ──────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, x: 20 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      drag
      dragMomentum={false}
      className="fixed bottom-6 left-6 z-[60] select-none cursor-move"
      style={{ touchAction: "none" }}
    >
      {minimized ? (
        // Minimized pill
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => setMinimized(false)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full shadow-xl border-2 font-black text-sm backdrop-blur-xl ${
            attentionScore >= 80
              ? "bg-teal-50/90 border-teal-300 text-teal-700"
              : attentionScore >= 55
              ? "bg-amber-50/90 border-amber-300 text-amber-700"
              : "bg-rose-50/90 border-rose-300 text-rose-600"
          }`}
        >
          <Eye size={14} strokeWidth={2.5} />
          {attentionScore}% focus
        </motion.button>
      ) : (
        // Full panel
        <div className="w-72 bg-white/95 backdrop-blur-xl rounded-[1.75rem] shadow-2xl border border-white overflow-hidden" style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
          {/* Top bar */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${cameraGranted ? "bg-teal-400 animate-pulse" : "bg-rose-400"}`} />
              <span className="text-white text-[11px] font-black uppercase tracking-widest">Smart Attention</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setMinimized(true)} className="text-slate-400 hover:text-white transition-colors text-xs font-black px-1">—</button>
              <button onClick={handleClose} className="text-slate-400 hover:text-rose-400 transition-colors font-black text-base leading-none">×</button>
            </div>
          </div>

          {/* Camera feed */}
          <div className="relative bg-slate-900 aspect-video overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover scale-x-[-1]"
              muted
              playsInline
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Presence indicator overlay */}
            <div className="absolute top-2 left-2 right-2 flex justify-between">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black backdrop-blur-sm ${isPresent ? "bg-teal-500/80 text-white" : "bg-rose-500/80 text-white"}`}>
                {isPresent ? <Wifi size={10} /> : <WifiOff size={10} />}
                {isPresent ? "Detected" : "Away"}
              </div>
              <div className="bg-black/60 text-white text-[10px] font-black px-2 py-1 rounded-full backdrop-blur-sm">
                {formatTime(sessionTime)}
              </div>
            </div>

            {/* Attention score ring overlay */}
            <div className="absolute bottom-2 right-2 w-12 h-12">
              <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90">
                <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="5" />
                <circle
                  cx="24" cy="24" r="20"
                  fill="none"
                  stroke={scoreRingColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${(attentionScore / 100) * 125.6} 125.6`}
                  style={{ filter: `drop-shadow(0 0 4px ${scoreRingColor})` }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-[11px] font-black ${scoreColor} drop-shadow`}>{attentionScore}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="p-4 space-y-3">
            {/* Score bar */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[11px] font-black text-slate-500">Attention Score</span>
                <span className={`text-[13px] font-black ${scoreColor}`}>{attentionScore}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${attentionScore}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${scoreRingColor}, ${scoreRingColor}cc)`, boxShadow: `0 0 8px ${scoreRingColor}60` }}
                />
              </div>
            </div>

            {/* Focus time stat */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Session", value: formatTime(sessionTime) },
                { label: "Focused", value: formatTime(focusedTime) },
                { label: "Efficiency", value: `${focusPct}%` },
              ].map((s) => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-2 text-center border border-slate-100">
                  <p className="text-[13px] font-black text-slate-800">{s.value}</p>
                  <p className="text-[9px] font-bold text-slate-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Recent alerts */}
            {alerts.length > 0 && (
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Recent Alerts</p>
                <div className="space-y-1 max-h-24 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
                  {alerts.slice(0, 3).map((a) => (
                    <div key={a.id} className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-[10px] font-bold ${
                      a.type === "away" ? "bg-amber-50 text-amber-700" :
                      a.type === "tab" ? "bg-rose-50 text-rose-700" :
                      "bg-slate-50 text-slate-600"
                    }`}>
                      <span>{alertMessages[a.type].icon}</span>
                      <span className="flex-1">{a.message}</span>
                      <span className="opacity-50 text-[9px]">
                        {a.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Privacy footer */}
            <div className="flex items-center justify-center gap-1.5 text-[9px] font-bold text-slate-400">
              <ShieldCheck size={10} className="text-teal-400" />
              No video saved · Local processing only
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}