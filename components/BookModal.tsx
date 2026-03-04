"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search,
  HelpCircle,
  MapPin,
  ChevronDown,
  Gift,
  Star,
} from "lucide-react";
import { useQuestProgress, type Stage } from "@/hooks/use-quest-progress";
import {
  REGIONS,
  DAILY_COMMISSION_REWARDS,
  BONUS_REWARD,
  TAB_ITEMS,
  type TabId,
} from "@/lib/quest-data";
import { RewardIcon } from "./RewardIcon";

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BookModal({ isOpen, onClose }: BookModalProps) {
  const { stage, advanceStage, markRewardsRead, resetProgress } = useQuestProgress();
  const [activeTab, setActiveTab] = useState<TabId>("commissions");
  const [selectedRegion, setSelectedRegion] = useState("mondstadt");
  const [regionDropdownOpen, setRegionDropdownOpen] = useState(false);

  const currentRegion = REGIONS.find((r) => r.id === selectedRegion) || REGIONS[0];

  const handleOpen = () => {
    markRewardsRead();
  };

  const stageLabels: Record<Stage, string> = {
    0: "0/5",
    1: "1/5",
    2: "2/5",
    3: "3/5",
    4: "4/5",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0, rotateY: -15 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            exit={{ scale: 0.85, opacity: 0, rotateY: 15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={handleOpen}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative flex h-[580px] w-full max-w-[960px]">
              {/* Book frame / outer border */}
              <div className="absolute inset-0 rounded-xl border-[6px] border-book-cover bg-book-spine shadow-2xl shadow-black/50" />

              {/* Book spine decoration */}
              <div className="absolute inset-y-0 left-[220px] w-[3px] bg-gradient-to-b from-transparent via-book-cover to-transparent" />

              {/* Side Tabs */}
              <div className="relative z-10 flex w-[48px] shrink-0 flex-col justify-center gap-1 py-6">
                {TAB_ITEMS.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`relative -left-1 flex items-center rounded-l-lg px-1.5 py-2.5 text-[11px] font-bold tracking-tight text-[#fff8e7] transition-all ${
                      activeTab === tab.id
                        ? `${tab.colorClass} shadow-lg brightness-110`
                        : `${tab.colorClass} opacity-70 hover:opacity-90`
                    }`}
                    style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
                    aria-label={tab.label}
                  >
                    {tab.label}
                    {tab.id === "guide" && (
                      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#d44040] ring-1 ring-[#4a3520]" />
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Main content area */}
              <div className="relative z-10 flex flex-1 overflow-hidden rounded-r-lg">
                {/* Left Page */}
                <div className="flex w-[240px] shrink-0 flex-col border-r border-parchment-border/40 bg-parchment p-5">
                  {/* Weekly Progress */}
                  <div className="mb-4">
                    <h2 className="text-center text-base font-bold text-card-foreground">
                      Weekly Progress
                    </h2>
                    <p className="text-center text-lg font-bold text-[#b89543]">
                      {stageLabels[stage]}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-4 flex items-center gap-1">
                    <motion.div
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b89543] text-[#fff8e7]"
                      animate={{ rotate: stage > 0 ? 360 : 0 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </motion.div>
                    <div className="flex flex-1 gap-0.5">
                      {[1, 2, 3, 4].map((s) => (
                        <div
                          key={s}
                          className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                            s <= stage ? "bg-[#b89543]" : "bg-parchment-dark"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="mb-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-[#7a6b55]">{"◆"}</span>
                        <span className="text-xs text-card-foreground">Daily Commission Rewards</span>
                      </div>
                      <span className="text-xs font-semibold text-card-foreground">
                        {Math.min(stage, 4)}/4
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-[#7a6b55]">{"○"}</span>
                        <span className="text-xs text-card-foreground">Original Resin Consumption</span>
                      </div>
                      <span className="text-xs font-semibold text-card-foreground">
                        {stage * 30}/120
                      </span>
                    </div>
                  </div>

                  {/* View Details */}
                  <button className="mb-4 flex items-center gap-1.5 rounded-md border border-parchment-border/60 bg-parchment-dark/50 px-3 py-1.5 text-xs font-medium text-card-foreground transition-colors hover:bg-parchment-dark">
                    <Search className="h-3 w-3" />
                    View Details
                  </button>

                  {/* Daily Commission Rewards section */}
                  <div className="flex-1 overflow-hidden">
                    <h3 className="mb-1.5 text-xs font-bold text-card-foreground">
                      Daily Commission Rewards
                    </h3>
                    <p className="mb-2 text-[10px] leading-relaxed text-muted-foreground">
                      Obtain 4 commission rewards daily to receive bonus rewards from the...
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {DAILY_COMMISSION_REWARDS.map((item) => (
                        <RewardIcon key={item.name} item={item} />
                      ))}
                    </div>
                    <div className="mt-2">
                      <RewardIcon item={BONUS_REWARD} />
                    </div>
                  </div>

                  {/* Claim Rewards */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={advanceStage}
                    disabled={stage >= 4}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#b89543] bg-gradient-to-r from-[#c8a86e] to-[#b89543] px-4 py-2 text-sm font-bold text-[#2a1f10] shadow-md transition-all hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {stage >= 4 ? "All Claimed" : "Claim Rewards"}
                  </motion.button>
                </div>

                {/* Right Page */}
                <div className="flex flex-1 flex-col bg-parchment">
                  {/* Right header */}
                  <div className="flex items-center justify-between border-b border-parchment-border/30 px-5 py-3">
                    <p className="text-xs italic text-muted-foreground">
                      Choose preferred region in which to do Commission Quests
                    </p>

                    {/* Region Dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setRegionDropdownOpen(!regionDropdownOpen)}
                        className="flex items-center gap-2 rounded-md border border-parchment-border/60 bg-parchment-dark/50 px-3 py-1.5 text-sm font-medium text-card-foreground transition-colors hover:bg-parchment-dark"
                      >
                        {currentRegion.name}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            regionDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      <AnimatePresence>
                        {regionDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-md border border-parchment-border/60 bg-parchment shadow-lg"
                          >
                            {REGIONS.map((region) => (
                              <button
                                key={region.id}
                                onClick={() => {
                                  setSelectedRegion(region.id);
                                  setRegionDropdownOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left text-sm transition-colors hover:bg-parchment-dark ${
                                  region.id === selectedRegion
                                    ? "bg-parchment-dark font-semibold text-[#b89543]"
                                    : "text-card-foreground"
                                }`}
                              >
                                {region.name}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      className="text-muted-foreground transition-colors hover:text-card-foreground"
                      aria-label="Help"
                    >
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Commission list */}
                  <div className="flex-1 overflow-y-auto px-5 py-3 parchment-scroll">
                    <div className="flex flex-col gap-2">
                      {currentRegion.commissions.map((commission, idx) => (
                        <motion.div
                          key={commission.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group flex items-center gap-3 rounded-lg border border-parchment-border/30 bg-[#faf3e0] p-3 transition-all hover:border-[#b89543]/50 hover:shadow-sm"
                        >
                          {/* Quest icon */}
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                            <span className="text-sm text-[#a256e1]">{"✦"}</span>
                          </div>

                          {/* Quest name */}
                          <span className="min-w-[140px] text-sm font-semibold text-card-foreground">
                            {commission.name}
                          </span>

                          {/* Rewards */}
                          <div className="ml-auto flex items-center gap-1.5">
                            {commission.rewards.map((reward) => (
                              <RewardIcon key={reward.name} item={reward} />
                            ))}
                          </div>

                          {/* Navigate icon */}
                          <button
                            className="ml-1 text-muted-foreground transition-colors hover:text-[#b89543]"
                            aria-label={`Navigate to ${commission.name}`}
                          >
                            <MapPin className="h-4 w-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Encounter Points Stage Rewards */}
                  <div className="border-t border-parchment-border/30 px-5 py-3">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Encounter Points Stage Rewards
                      </span>
                      <button
                        className="text-muted-foreground hover:text-card-foreground"
                        aria-label="Encounter Points Help"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border border-parchment-border/30 bg-[#faf3e0] p-3">
                      {/* Gift boxes for stages */}
                      <div className="flex gap-2">
                        {[0, 1, 2, 3].map((s) => (
                          <motion.div
                            key={s}
                            whileHover={{ scale: 1.1, y: -2 }}
                            className={`flex h-9 w-9 items-center justify-center rounded-md border-2 transition-all ${
                              s < stage
                                ? "border-[#b89543] bg-[#b89543]/20 text-[#b89543]"
                                : "border-parchment-border/40 bg-parchment-dark/30 text-muted-foreground"
                            }`}
                          >
                            <Gift className="h-4 w-4" />
                          </motion.div>
                        ))}
                      </div>

                      {/* Stage rewards preview */}
                      <div className="ml-auto flex gap-1.5">
                        {DAILY_COMMISSION_REWARDS.slice(0, 4).map((item) => (
                          <RewardIcon key={`enc-${item.name}`} item={item} />
                        ))}
                      </div>
                    </div>

                    {/* Long-Term Encounter Points */}
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        Long-Term Encounter Points
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#a256e1]">
                        <span className="text-[10px]">{"⊕"}</span>
                        {"x"}576.9
                      </span>
                      <button
                        className="ml-auto text-muted-foreground hover:text-card-foreground"
                        aria-label="Long-Term Encounter Points Help"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Close button */}
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="absolute -right-2 -top-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#c8a86e]/60 bg-[#4a3520] text-[#e8d9b8] shadow-lg transition-colors hover:bg-[#5a4530]"
                aria-label="Close book"
              >
                <X className="h-4 w-4" />
              </motion.button>

              {/* Reset button (dev helper) */}
              <motion.button
                onClick={resetProgress}
                whileHover={{ scale: 1.05 }}
                className="absolute -bottom-10 left-1/2 -translate-x-1/2 rounded-md bg-[#1a1a2a]/80 px-3 py-1 text-[10px] text-[#8a8a9a] backdrop-blur-sm transition-colors hover:text-[#e8d9b8]"
              >
                Reset Progress
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
