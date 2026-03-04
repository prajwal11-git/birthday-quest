"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function NoticingPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a18]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(96,165,250,0.06),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex flex-col items-center gap-4 text-center"
      >
        <p className="text-xs font-medium tracking-widest text-[#c8a86e]/50 uppercase">
          Stage 3
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white/90 md:text-4xl">
          Noticing
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-[#8b9cc0]/60">
          Something stirs in the periphery. This area is under construction.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#c8a86e]/40 bg-[#c8a86e]/10 px-5 py-2.5 text-sm font-medium text-[#c8a86e] transition-all hover:border-[#c8a86e]/70 hover:bg-[#c8a86e]/20"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M8.5 2.5L4 7l4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Return to Mondstadt
        </Link>
      </motion.div>
    </main>
  );
}
