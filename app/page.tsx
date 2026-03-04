"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HUDTopRight } from "@/components/HUDTopRight";
import { QuestBanner } from "@/components/QuestBanner";
import { BookModal } from "@/components/BookModal";
import { useQuestProgress } from "@/hooks/use-quest-progress";

/* ─── Terminal log lines ─── */
const TERMINAL_LINES = [
  { text: "[SYS] Initializing system scan...", delay: 0 },
  { text: "[SYS] Loading kernel modules...", delay: 800 },
  { text: "[NET] Checking network activity...", delay: 1600 },
  { text: "[NET] Scanning ports 80, 443, 8080...", delay: 2400 },
  { text: "[NET] 3 open connections found", delay: 3100 },
  { text: "[SEC] Verifying installed certificates...", delay: 3800 },
  { text: "[SEC] Certificate mismatch on port 443", delay: 4600 },
  { text: "[FS]  Accessing local files...", delay: 5400 },
  { text: "[FS]  Reading /usr/local/config...", delay: 6100 },
  { text: "[FS]  Anomalous file signatures detected", delay: 6900 },
  { text: "[SEC] Unauthorized process detected...", delay: 7700 },
  { text: "[SEC] Attempting to isolate threat...", delay: 8500 },
  { text: "[ERR] ISOLATION FAILED", delay: 9200 },
  { text: "[ERR] SYSTEM INTEGRITY COMPROMISED", delay: 9800 },
];

const TOTAL_SCAN_DURATION = 10500;
const GLITCH_AT_PERCENT = 85;

/*
 * Phases:
 *   terminal  – fake scan with log lines + progress bar
 *   glitch    – brief screen distortion at ~85 %
 *   reveal    – "Relax. You are not hacked." + "Just kidding." + audio cue
 *   event     – world bg fades in, "Limited Event Unlocked: Azure Star" panel shown
 *   complete  – "Stage 1 Complete" overlay modal after clicking Accept Quest
 *   quest     – full game UI with HUD, quest banner, handbook
 */
type Phase = "terminal" | "glitch" | "reveal" | "event" | "complete" | "quest";

export default function Home() {
  const [bookOpen, setBookOpen] = useState(false);
  const { stage, setStage, hasUnreadRewards } = useQuestProgress();

  const [phase, setPhase] = useState<Phase>("terminal");
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [progress, setProgress] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* ── Skip prank if user already accepted (stage >= 1) ── */
  useEffect(() => {
    if (stage >= 1) {
      setPhase("quest");
      setProgress(100);
      setVisibleLines(TERMINAL_LINES.length);
    }
  }, [stage]);

  /* ── Run terminal prank on first visit (stage 0) ── */
  useEffect(() => {
    if (stage >= 1) return;

    /* Progress bar – climbs to 100 % over TOTAL_SCAN_DURATION */
    const step = 100 / (TOTAL_SCAN_DURATION / 50);
    let glitchFired = false;

    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + step, 100);

        /* Trigger glitch exactly once when we cross the threshold */
        if (!glitchFired && next >= GLITCH_AT_PERCENT) {
          glitchFired = true;
          setPhase("glitch");

          /* After 1.2 s of glitching, switch to reveal */
          const t = setTimeout(() => setPhase("reveal"), 1200);
          timers.current.push(t);
        }
        if (next >= 100 && progressRef.current) {
          clearInterval(progressRef.current);
        }
        return next;
      });
    }, 50);

    /* Line reveals */
    TERMINAL_LINES.forEach((line, idx) => {
      const t = setTimeout(() => setVisibleLines(idx + 1), line.delay);
      timers.current.push(t);
    });

    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
      timers.current.forEach(clearTimeout);
    };
  }, [stage]);

  /* ── Audio cue for "Just kidding." ── */
  useEffect(() => {
    if (phase === "reveal") {
      /* The audio plays 1 s after the reveal phase starts (when "Just kidding." fades in) */
      const t = setTimeout(() => {
        try {
          /* placeholder – will be replaced with real file later */
          audioRef.current = new Audio("/audio/kidding.mp3");
          audioRef.current.volume = 0.6;
          audioRef.current.play().catch(() => {
            /* browsers may block autoplay – that is fine */
          });
        } catch {
          /* no-op */
        }
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  /* ── After reveal, wait 3 s then show the event panel (world bg + panel) ── */
  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("event"), 3500);
    return () => clearTimeout(t);
  }, [phase]);

  /* ── Accept Quest handler ── */
  const handleAcceptQuest = useCallback(() => {
    setStage(1);
    setPhase("complete"); // show "Stage 1 Complete" modal
  }, [setStage]);

  /* ── Close the completion modal → game UI ── */
  const handleCloseComplete = useCallback(() => {
    setPhase("quest");
  }, []);

  const isGameUI = phase === "quest";
  const showWorldBg = phase === "event" || phase === "complete" || phase === "quest";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a0f]">
      {/* ════════ TERMINAL PHASE ════════ */}
      <AnimatePresence>
        {(phase === "terminal" || phase === "glitch") && (
          <motion.div
            key="terminal"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0a0a0f] p-6 scanline-overlay"
          >
            <div className="w-full max-w-xl">
              {/* Header */}
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-[#4ade80]/70">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ade80]" />
                <span>SYSTEM_SCAN v3.1.7</span>
                <span className="ml-auto opacity-50">PID 4827</span>
              </div>

              {/* Log lines */}
              <div className="mb-6 flex flex-col gap-1 font-mono text-[13px]">
                {TERMINAL_LINES.slice(0, visibleLines).map((line, idx) => {
                  const isError = line.text.includes("[ERR]");
                  const isWarning =
                    line.text.includes("mismatch") ||
                    line.text.includes("Anomalous") ||
                    line.text.includes("Unauthorized");
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                      className={
                        isError
                          ? "font-bold text-red-400"
                          : isWarning
                            ? "text-yellow-400/90"
                            : "text-[#4ade80]/80"
                      }
                    >
                      {line.text}
                    </motion.div>
                  );
                })}
                {visibleLines < TERMINAL_LINES.length && (
                  <span className="terminal-cursor text-[#4ade80]/80" />
                )}
              </div>

              {/* Progress bar */}
              <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-[#4ade80]/20 bg-[#1a1a2a]">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22d3ee]"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <p className="mt-2 text-right font-mono text-[11px] text-[#4ade80]/50">
                {Math.min(Math.round(progress), 100)}%
              </p>
            </div>

            {/* ── Glitch overlay ── */}
            {phase === "glitch" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-40 flex items-center justify-center"
              >
                <div className="absolute inset-0 animate-pulse bg-[#ff0033]/5" />
                <div className="absolute inset-0">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute h-1 w-full bg-[#0ff]/10"
                      initial={{ y: `${i * 12}%`, opacity: 0 }}
                      animate={{
                        y: [`${i * 12}%`, `${i * 12 + 5}%`, `${i * 12}%`],
                        opacity: [0, 0.6, 0],
                      }}
                      transition={{
                        duration: 0.2,
                        repeat: Infinity,
                        delay: i * 0.04,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════ REVEAL PHASE ════════ */}
      <AnimatePresence>
        {phase === "reveal" && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0a0a0f]"
          >
            <motion.p
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-2 text-center font-mono text-2xl font-bold text-[#4ade80] md:text-3xl"
            >
              Relax. You are not hacked.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="font-mono text-sm text-[#4ade80]/60"
            >
              Just kidding.
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="mt-6 font-mono text-xs text-white/20"
            >
              {"// entering Teyvat..."}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════ WORLD BACKGROUND (fades in & stays) ════════ */}
      <AnimatePresence>
        {showWorldBg && (
          <motion.div
            key="world-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
          >
            {/* Fantasy gradient background (replace with bg/world.jpg later) */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#3a6da8] via-[#4a8a5a] to-[#2a4a2a]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(135,206,235,0.3),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,175,80,0.2),transparent_50%)]" />
            <div className="absolute left-[10%] top-[15%] h-32 w-80 rounded-full bg-white/[0.06] blur-[60px]" />
            <div className="absolute right-[15%] top-[25%] h-24 w-64 rounded-full bg-white/[0.04] blur-[50px]" />
            <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-[#ffd700]/[0.08] blur-[100px]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.4))]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════ EVENT PANEL (stays until user clicks Accept Quest) ════════ */}
      <AnimatePresence>
        {phase === "event" && (
          <motion.div
            key="event"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mx-4 w-full max-w-md"
          >
            <div className="relative overflow-hidden rounded-xl border border-[#c8a86e]/30 bg-[#0e1525]/85 shadow-[0_8px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              {/* Top gold bar */}
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#e8c44a] to-transparent" />

              <div className="px-6 py-6">
                {/* Star decoration */}
                <div className="mb-4 flex justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="relative"
                  >
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                      <path d="M24 4l4 16h16l-13 9 5 16-12-9-12 9 5-16L4 20h16z" fill="#e8c44a" fillOpacity="0.9" />
                      <path d="M24 12l2 8h8l-6.5 4.5 2.5 8-6-4.5-6 4.5 2.5-8L14 20h8z" fill="#ffd700" />
                    </svg>
                  </motion.div>
                </div>

                <h2 className="mb-1 text-center text-lg font-bold tracking-wide text-[#e8c44a]">
                  Limited Event Unlocked
                </h2>
                <p className="mb-6 text-center text-2xl font-bold tracking-tight text-white">
                  Azure Star
                </p>
                <p className="mb-6 text-center text-sm leading-relaxed text-[#8b9cc0]/80">
                  A mysterious light descends upon Mondstadt. Investigate the source and uncover its secrets.
                </p>

                {/* Accept Quest button */}
                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAcceptQuest}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg border-2 border-[#e8c44a]/60 bg-gradient-to-r from-[#c8a86e] to-[#b89543] px-6 py-3 text-base font-bold text-[#2a1f10] shadow-[0_0_20px_rgba(232,196,74,0.2)] transition-all hover:border-[#e8c44a] hover:shadow-[0_0_30px_rgba(232,196,74,0.3)]"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative">
                    <path d="M8 1l2 5h5l-4 3 1.5 5L8 11 3.5 14 5 9 1 6h5z" fill="currentColor" />
                  </svg>
                  <span className="relative">Accept Quest</span>
                </motion.button>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-[#c8a86e]/30 to-transparent" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════ STAGE 1 COMPLETE MODAL ════════ */}
      <AnimatePresence>
        {phase === "complete" && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={handleCloseComplete}
            />
            <motion.div
              key="complete-modal"
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-[#c8a86e]/40 bg-[#0e1525]/90 shadow-[0_12px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl">
                {/* Animated gold shimmer at top */}
                <div className="relative h-1.5 w-full overflow-hidden bg-[#1a1a2a]">
                  <motion.div
                    className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#e8c44a] to-transparent"
                    animate={{ x: ["-100%", "400%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </div>

                <div className="flex flex-col items-center px-6 py-8">
                  {/* Checkmark circle */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 20 }}
                    className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#4ade80]/40 bg-[#4ade80]/10"
                  >
                    <motion.svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ delay: 0.5, duration: 0.4 }}
                    >
                      <motion.path
                        d="M8 16l5 5 11-11"
                        stroke="#4ade80"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.5, duration: 0.5 }}
                      />
                    </motion.svg>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mb-1 text-center text-xs font-medium tracking-widest text-[#4ade80]/70 uppercase"
                  >
                    Stage 1 Complete
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="mb-2 text-center text-xl font-bold text-white"
                  >
                    Survived the Illusion
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="mb-6 text-center text-sm leading-relaxed text-[#8b9cc0]/70"
                  >
                    The fake scan was just a test. You have proven your resolve. The journey begins now.
                  </motion.p>

                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85 }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCloseComplete}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg border border-[#e8c44a]/50 bg-gradient-to-r from-[#c8a86e] to-[#b89543] px-5 py-2.5 text-sm font-bold text-[#2a1f10] transition-all hover:shadow-[0_0_20px_rgba(232,196,74,0.25)]"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative">Continue</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ════════ GAME UI (after quest accepted & modal closed) ════════ */}
      {isGameUI && (
        <>
          <HUDTopRight onBookClick={() => setBookOpen(true)} />

          <QuestBanner
            visible
            title="In the Shadows of Night"
            subtitle="Choose a suitable route to continue your infiltration"
            action="Press [V] to navigate"
            navigateTo="/duel"
          />

          {/* World label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="relative z-10 flex flex-col items-center gap-3 text-center"
          >
            <p className="text-sm font-medium tracking-widest text-white/30 uppercase">
              Mondstadt
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white/80 drop-shadow-lg md:text-4xl">
              Starfell Valley
            </h1>
            <p className="max-w-sm text-xs leading-relaxed text-white/30">
              Press{" "}
              <kbd className="mx-0.5 inline-flex items-center justify-center rounded border border-[#c8a86e]/40 bg-[#c8a86e]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#c8a86e]">
                V
              </kbd>{" "}
              to navigate to the quest objective
            </p>
          </motion.div>

          <BookModal isOpen={bookOpen} onClose={() => setBookOpen(false)} />
        </>
      )}
    </main>
  );
}
