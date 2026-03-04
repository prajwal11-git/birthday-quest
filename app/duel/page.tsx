"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuestProgress } from "@/hooks/use-quest-progress";
import { QuestBanner } from "@/components/QuestBanner";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const ENEMY_MAX_HP = 5000;
const PLAYER_MAX_HP = 8000;

const ATTACKS = [
  {
    name: "Normal Attack",
    key: "normal",
    damage: [800, 1000, 1200],
    color: "#60a5fa",
    cooldown: 0,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M14.5 3.5L20.5 9.5L9.5 20.5L3.5 14.5L14.5 3.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M14.5 3.5L17 1M20.5 9.5L23 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    desc: "Swift sword strikes",
  },
  {
    name: "Elemental Skill",
    key: "skill",
    damage: [1400, 1600, 1800],
    color: "#38bdf8",
    cooldown: 2,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
    desc: "Cryo burst",
  },
  {
    name: "Elemental Burst",
    key: "burst",
    damage: [2200, 2500, 2800],
    color: "#818cf8",
    cooldown: 4,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
    desc: "Cosmic obliteration",
  },
] as const;

/* ------------------------------------------------------------------ */
/*  Floating damage number                                             */
/* ------------------------------------------------------------------ */
interface DmgNumber {
  id: number;
  value: number;
  x: number;
  y: number;
  crit: boolean;
}

/* ------------------------------------------------------------------ */
/*  Particle burst                                                     */
/* ------------------------------------------------------------------ */
interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}

/* ------------------------------------------------------------------ */
/*  HP Bar component                                                   */
/* ------------------------------------------------------------------ */
function HPBar({
  current,
  max,
  label,
  side,
  shaking,
}: {
  current: number;
  max: number;
  label: string;
  side: "left" | "right";
  shaking: boolean;
}) {
  const pct = Math.max(0, (current / max) * 100);
  const hpColor =
    pct > 50 ? "from-[#4ade80] to-[#22c55e]" : pct > 20 ? "from-[#facc15] to-[#f59e0b]" : "from-[#f87171] to-[#ef4444]";

  return (
    <div
      className={`flex flex-col gap-1 ${side === "right" ? "items-end" : "items-start"} ${shaking ? "animate-hp-shake" : ""}`}
    >
      <div className="flex items-center gap-2">
        {side === "left" && (
          <span className="text-xs font-bold tracking-wide text-white/90 uppercase">{label}</span>
        )}
        <span className="font-mono text-xs text-white/60">
          {Math.max(0, Math.round(current))} / {max}
        </span>
        {side === "right" && (
          <span className="text-xs font-bold tracking-wide text-white/90 uppercase">{label}</span>
        )}
      </div>
      <div className="h-3 w-48 overflow-hidden rounded-full border border-white/10 bg-black/40 shadow-inner md:w-56">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${hpColor}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ boxShadow: `0 0 8px ${pct > 50 ? "#4ade8060" : pct > 20 ? "#facc1560" : "#f8717160"}` }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Chibi mascot SVGs                                                  */
/* ------------------------------------------------------------------ */
function PlayerMascot({ attacking }: { attacking: boolean }) {
  return (
    <motion.div
      animate={attacking ? { x: [0, 40, 0] } : { x: 0 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className="relative"
    >
      <svg width="100" height="130" viewBox="0 0 100 130" fill="none" className="drop-shadow-lg">
        {/* Body */}
        <ellipse cx="50" cy="95" rx="22" ry="28" fill="#3b82f6" />
        {/* Head */}
        <circle cx="50" cy="50" r="28" fill="#fde68a" />
        {/* Eyes */}
        <circle cx="40" cy="47" r="4" fill="#1e293b" />
        <circle cx="60" cy="47" r="4" fill="#1e293b" />
        <circle cx="41" cy="45.5" r="1.5" fill="white" />
        <circle cx="61" cy="45.5" r="1.5" fill="white" />
        {/* Mouth */}
        <path d="M44 56Q50 62 56 56" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Hair */}
        <path d="M22 42Q30 15 50 18Q70 15 78 42" fill="#60a5fa" />
        <path d="M25 38Q32 20 50 22Q68 20 75 38" fill="#3b82f6" />
        {/* Sword */}
        <rect x="74" y="65" width="4" height="35" rx="2" fill="#94a3b8" transform="rotate(-15 74 65)" />
        <rect x="71" y="62" width="10" height="4" rx="2" fill="#c8a86e" transform="rotate(-15 74 65)" />
        {/* Cape */}
        <path d="M30 80Q28 110 40 125L50 115L60 125Q72 110 70 80" fill="#2563eb" opacity="0.7" />
        {/* Feet */}
        <ellipse cx="38" cy="120" rx="10" ry="5" fill="#1e40af" />
        <ellipse cx="62" cy="120" rx="10" ry="5" fill="#1e40af" />
      </svg>
      {/* Glow */}
      <div className="absolute inset-0 rounded-full bg-blue-400/10 blur-2xl" />
    </motion.div>
  );
}

function EnemyMascot({ hit }: { hit: boolean }) {
  return (
    <motion.div
      animate={hit ? { x: [0, -8, 6, -4, 0], filter: ["brightness(1)", "brightness(3)", "brightness(1)"] } : {}}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      <svg width="110" height="140" viewBox="0 0 110 140" fill="none" className="drop-shadow-lg">
        {/* Body */}
        <ellipse cx="55" cy="100" rx="26" ry="30" fill="#7c3aed" />
        {/* Head */}
        <circle cx="55" cy="52" r="30" fill="#c4b5fd" />
        {/* Eyes - menacing */}
        <path d="M40 48L48 52L40 52Z" fill="#dc2626" />
        <path d="M70 48L62 52L70 52Z" fill="#dc2626" />
        <circle cx="44" cy="50" r="3" fill="#7f1d1d" />
        <circle cx="66" cy="50" r="3" fill="#7f1d1d" />
        {/* Evil grin */}
        <path d="M42 60Q55 70 68 60" stroke="#7f1d1d" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M46 60L48 64M54 62L55 66M62 60L60 64" stroke="#7f1d1d" strokeWidth="1.5" strokeLinecap="round" />
        {/* Horns */}
        <path d="M32 35L25 12L38 30Z" fill="#a855f7" />
        <path d="M78 35L85 12L72 30Z" fill="#a855f7" />
        {/* Dark aura */}
        <path d="M20 85Q10 60 25 40" stroke="#a855f7" strokeWidth="2" opacity="0.4" fill="none" />
        <path d="M90 85Q100 60 85 40" stroke="#a855f7" strokeWidth="2" opacity="0.4" fill="none" />
        {/* Claws */}
        <path d="M25 90L12 100L18 95L8 108L16 100L10 115" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M85 90L98 100L92 95L102 108L94 100L100 115" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Feet */}
        <ellipse cx="40" cy="128" rx="12" ry="6" fill="#5b21b6" />
        <ellipse cx="70" cy="128" rx="12" ry="6" fill="#5b21b6" />
      </svg>
      {/* Evil glow */}
      <div className="absolute inset-0 rounded-full bg-purple-500/15 blur-2xl" />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Duel Page                                                     */
/* ------------------------------------------------------------------ */
export default function DuelPage() {
  const { setStage } = useQuestProgress();

  const [enemyHp, setEnemyHp] = useState(ENEMY_MAX_HP);
  const [playerHp] = useState(PLAYER_MAX_HP);
  const [playerAttacking, setPlayerAttacking] = useState(false);
  const [enemyHit, setEnemyHit] = useState(false);
  const [enemyAttacking, setEnemyAttacking] = useState(false);
  const [playerShaking, setPlayerShaking] = useState(false);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({ normal: 0, skill: 0, burst: 0 });
  const [dmgNumbers, setDmgNumbers] = useState<DmgNumber[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [slashVisible, setSlashVisible] = useState(false);
  const [slashColor, setSlashColor] = useState("#60a5fa");
  const [victory, setVictory] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [busy, setBusy] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [battleLog, setBattleLog] = useState<string[]>(["Battle Start!"]);
  const [introComplete, setIntroComplete] = useState(false);

  const dmgIdRef = useRef(0);
  const particleIdRef = useRef(0);

  /* Intro animation */
  useEffect(() => {
    const t = setTimeout(() => setIntroComplete(true), 1200);
    return () => clearTimeout(t);
  }, []);

  /* Tick down cooldowns each turn */
  useEffect(() => {
    setCooldowns((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] > 0) next[k]--;
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnCount]);

  /* Spawn particles */
  const spawnParticles = useCallback((color: string) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 12; i++) {
      newParticles.push({
        id: particleIdRef.current++,
        x: 0,
        y: 0,
        dx: (Math.random() - 0.5) * 120,
        dy: (Math.random() - 0.7) * 100,
        color,
        size: 3 + Math.random() * 5,
      });
    }
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.find((np) => np.id === p.id)));
    }, 800);
  }, []);

  /* Player attack */
  const handleAttack = useCallback(
    (atk: (typeof ATTACKS)[number]) => {
      if (busy || victory || enemyHp <= 0) return;
      if (cooldowns[atk.key] > 0) return;

      setBusy(true);
      const dmg = atk.damage[Math.floor(Math.random() * atk.damage.length)];
      const isCrit = Math.random() < 0.3;
      const finalDmg = isCrit ? Math.round(dmg * 1.5) : dmg;

      /* Set cooldown */
      if (atk.cooldown) {
        setCooldowns((prev) => ({ ...prev, [atk.key]: atk.cooldown! }));
      }

      /* Player lunge forward */
      setPlayerAttacking(true);
      setSlashColor(atk.color);

      setTimeout(() => {
        /* Show slash & particles */
        setSlashVisible(true);
        setEnemyHit(true);
        spawnParticles(atk.color);

        /* Floating damage */
        setDmgNumbers((prev) => [
          ...prev,
          {
            id: dmgIdRef.current++,
            value: finalDmg,
            x: Math.random() * 40 - 20,
            y: Math.random() * 20,
            crit: isCrit,
          },
        ]);

        /* Apply damage */
        const newHp = Math.max(0, enemyHp - finalDmg);
        setEnemyHp(newHp);
        setBattleLog((prev) => [
          ...prev,
          `${atk.name}: ${finalDmg} DMG${isCrit ? " CRIT!" : ""}`,
        ]);

        setTimeout(() => {
          setSlashVisible(false);
          setPlayerAttacking(false);
          setEnemyHit(false);
        }, 350);

        /* Clear damage numbers */
        setTimeout(() => {
          setDmgNumbers([]);
        }, 1000);

        /* Check victory */
        if (newHp <= 0) {
          setTimeout(() => {
            setVictory(true);
            setBattleLog((prev) => [...prev, "Enemy Defeated!"]);
            setTimeout(() => setShowBanner(true), 1500);
          }, 600);
          setBusy(false);
          return;
        }

        /* Enemy counter-attack (deals 0 damage, just shakes) */
        setTimeout(() => {
          setEnemyAttacking(true);
          setBattleLog((prev) => [...prev, "Shadow Fiend attacks... MISS!"]);
          setTimeout(() => {
            setPlayerShaking(true);
            setTimeout(() => {
              setPlayerShaking(false);
              setEnemyAttacking(false);
              setTurnCount((c) => c + 1);
              setBusy(false);
            }, 400);
          }, 300);
        }, 700);
      }, 250);
    },
    [busy, victory, enemyHp, cooldowns, spawnParticles]
  );

  /* V key handler delegated to QuestBanner */
  const handleVictoryAction = useCallback(() => {
    setStage(2);
  }, [setStage]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-end overflow-hidden bg-[#0a0a18]">
      {/* Arena background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/arena-Fx1ZYVjYGlWMNmjXT0kkhKszYOsCtU.png)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a18]/80 via-transparent to-[#0a0a18]/40" />

      {/* ---- Intro overlay ---- */}
      <AnimatePresence>
        {!introComplete && (
          <motion.div
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a18]"
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.4em" }}
              animate={{ opacity: 1, letterSpacing: "0.15em" }}
              transition={{ duration: 0.8 }}
              className="text-xs font-bold tracking-widest text-[#c8a86e]/60 uppercase"
            >
              Entering Domain
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-3 text-3xl font-bold text-white/90"
            >
              Shadow Fiend Arena
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Top: HP bars ---- */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-start justify-between px-6 pt-5 md:px-12">
        <HPBar current={playerHp} max={PLAYER_MAX_HP} label="Traveler" side="left" shaking={playerShaking} />
        <HPBar current={enemyHp} max={ENEMY_MAX_HP} label="Shadow Fiend" side="right" shaking={enemyHit} />
      </div>

      {/* ---- Battle log (top center) ---- */}
      <div className="absolute left-1/2 top-16 z-20 -translate-x-1/2">
        <AnimatePresence mode="popLayout">
          {battleLog.slice(-1).map((msg, i) => (
            <motion.p
              key={`${msg}-${battleLog.length}-${i}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-center text-xs font-medium tracking-wide text-white/50"
            >
              {msg}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      {/* ---- Battlefield: mascots ---- */}
      <div className="relative z-10 mb-32 flex w-full max-w-3xl items-end justify-between px-8 md:mb-40 md:px-16">
        {/* Player (left) */}
        <div className="relative">
          <PlayerMascot attacking={playerAttacking} />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-1 text-center text-[10px] font-bold tracking-wider text-blue-300/60 uppercase"
          >
            Traveler
          </motion.p>
        </div>

        {/* Slash & particles (centered on enemy) */}
        <div className="pointer-events-none absolute right-[15%] top-1/2 z-30 -translate-y-1/2 md:right-[18%]">
          {/* Slash */}
          <AnimatePresence>
            {slashVisible && (
              <motion.div
                initial={{ opacity: 0, scale: 0.3, rotate: -60 }}
                animate={{ opacity: 1, scale: 1, rotate: -30 }}
                exit={{ opacity: 0, scale: 1.3 }}
                transition={{ duration: 0.3 }}
                className="absolute -left-8 -top-10"
              >
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <path
                    d="M10 70L40 10L50 35L70 10L40 70L30 45Z"
                    fill={slashColor}
                    fillOpacity="0.6"
                    filter="url(#slash-glow)"
                  />
                  <defs>
                    <filter id="slash-glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Particles */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                background: p.color,
                boxShadow: `0 0 6px ${p.color}`,
              }}
            />
          ))}

          {/* Floating damage numbers */}
          <AnimatePresence>
            {dmgNumbers.map((d) => (
              <motion.span
                key={d.id}
                initial={{ opacity: 1, y: 0, x: d.x, scale: d.crit ? 1.4 : 1 }}
                animate={{ opacity: 0, y: -60 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`absolute text-2xl font-black tabular-nums md:text-3xl ${d.crit ? "text-[#e8c44a]" : "text-white"}`}
                style={{
                  textShadow: d.crit
                    ? "0 0 12px #e8c44a, 0 2px 4px rgba(0,0,0,0.6)"
                    : "0 0 8px rgba(96,165,250,0.6), 0 2px 4px rgba(0,0,0,0.6)",
                  left: `${d.x}px`,
                }}
              >
                {d.value}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Enemy (right) */}
        <div className="relative">
          <EnemyMascot hit={enemyHit} />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-1 text-center text-[10px] font-bold tracking-wider text-purple-300/60 uppercase"
          >
            Shadow Fiend
          </motion.p>

          {/* Enemy attack indicator */}
          <AnimatePresence>
            {enemyAttacking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 0.6, scale: 1.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute -left-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-purple-500/40 blur-md"
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ---- Bottom: Action buttons ---- */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        <div className="mx-auto flex max-w-xl items-center justify-center gap-3 px-4 pb-8 md:gap-4">
          {ATTACKS.map((atk) => {
            const onCd = cooldowns[atk.key] > 0;
            const disabled = busy || victory || enemyHp <= 0 || onCd;

            return (
              <button
                key={atk.key}
                onClick={() => handleAttack(atk)}
                disabled={disabled}
                className="group relative flex flex-1 flex-col items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#1a1a2e]/80 px-3 py-3 backdrop-blur-sm transition-all hover:border-white/[0.15] hover:bg-[#1a1a2e]/95 disabled:cursor-not-allowed disabled:opacity-40 md:px-4 md:py-4"
                style={{
                  boxShadow: disabled
                    ? "none"
                    : `0 0 20px ${atk.color}15, inset 0 1px 0 rgba(255,255,255,0.05)`,
                }}
              >
                {/* Cooldown overlay */}
                {onCd && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
                    <span className="font-mono text-sm font-bold text-white/60">{cooldowns[atk.key]}</span>
                  </div>
                )}

                {/* Icon circle */}
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full transition-all group-hover:scale-110 md:h-11 md:w-11"
                  style={{
                    background: `linear-gradient(135deg, ${atk.color}25, ${atk.color}10)`,
                    border: `1.5px solid ${atk.color}40`,
                    boxShadow: `0 0 12px ${atk.color}15`,
                    color: atk.color,
                  }}
                >
                  {atk.icon}
                </div>

                {/* Label */}
                <span className="text-[10px] font-semibold leading-tight text-white/70 md:text-[11px]">{atk.name}</span>
                <span className="hidden text-[9px] text-white/30 md:block">{atk.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#0a0a18] via-[#0a0a18]/80 to-transparent" />
      </div>

      {/* ---- Victory overlay ---- */}
      <AnimatePresence>
        {victory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center"
          >
            {/* Dim bg */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 bg-[#0a0a18]"
            />

            {/* Victory text */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7, type: "spring", stiffness: 200 }}
              className="relative flex flex-col items-center gap-3"
            >
              {/* Star burst */}
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, duration: 0.6, type: "spring" }}
              >
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                  <path
                    d="M30 2L36.18 22.18L56 15L43.82 30L56 45L36.18 37.82L30 58L23.82 37.82L4 45L16.18 30L4 15L23.82 22.18L30 2Z"
                    fill="#e8c44a"
                    fillOpacity="0.9"
                    filter="url(#star-glow)"
                  />
                  <defs>
                    <filter id="star-glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                </svg>
              </motion.div>

              <h2
                className="text-5xl font-black tracking-wider text-white uppercase md:text-6xl"
                style={{ textShadow: "0 0 40px rgba(232,196,74,0.5), 0 4px 8px rgba(0,0,0,0.6)" }}
              >
                Victory
              </h2>

              <div className="animate-victory-shine mt-1 h-[2px] w-48 rounded-full" />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-2 text-sm text-[#c8a86e]/70"
              >
                Shadow Fiend has been vanquished
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Quest Banner ---- */}
      <QuestBanner
        visible={showBanner}
        title="You Win"
        subtitle="The shadows have been dispelled. Continue your journey."
        action="Press [V] to continue"
        navigateTo="/noticing"
        onAction={handleVictoryAction}
      />
    </main>
  );
}
