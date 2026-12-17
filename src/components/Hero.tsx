"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Terminal, ChevronRight, Activity, 
  Code2, User, ShieldCheck, Flower2, ChevronDown 
} from "lucide-react";
import SkillsCloud from "./SkillsCloud";

export default function Hero() {
  const [isInitializing, setIsInitializing] = useState(true);

  // Manage Initialization, Scroll Locking, and Force-to-Top
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    document.body.style.overflow = "hidden";
    
    const timer = setTimeout(() => {
      setIsInitializing(false);
      document.body.style.overflow = "";
    }, 3000);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, []);

  // Smooth scroll handler for the bounce arrow
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    e.preventDefault();
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ================= PRELOADER (SYS.INIT WITH IDENTITY CARD) ================= */}
      <AnimatePresence>
        {isInitializing && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: "-100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9999] bg-background/10 backdrop-blur-md flex flex-col items-center justify-center pointer-events-auto px-4"
          >
            {/* Developer Identity Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-md p-6 sm:p-8 rounded-3xl sm:rounded-[2rem] bg-card/80 backdrop-blur-xl border border-accent/30 shadow-[0_20px_50px_-15px_rgba(216,17,89,0.3)] dark:shadow-[0_20px_50px_-15px_rgba(255,128,171,0.2)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-32 h-32 bg-accent/20 blur-[40px] rounded-full pointer-events-none" />

              <div className="flex items-center gap-3 mb-8 border-b border-[#ffb3c6]/40 dark:border-accent/20 pb-4">
                <Terminal className="w-6 h-6 text-accent" />
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm font-bold tracking-widest text-foreground/70 uppercase"
                >
                  Initializing Portfolio...
                </motion.span>
              </div>

              <div className="space-y-5 font-mono text-sm md:text-base">
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="flex items-center gap-3 text-foreground">
                  <User className="w-5 h-5 text-accent/70" />
                  <span className="text-foreground/60">Name:</span>
                  <span className="font-bold text-accent">Jalisa Malik</span>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }} className="flex items-center gap-3 text-foreground">
                  <Code2 className="w-5 h-5 text-accent/70" />
                  <span className="text-foreground/60">Status:</span>
                  <span className="font-bold">CS Student @ Charusat</span>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.9 }} className="flex items-center gap-3 text-foreground">
                  <ShieldCheck className="w-5 h-5 text-[#6b8e23]" /> 
                  <span className="text-foreground/60">Security Mode:</span>
                  <span className="font-bold text-[#6b8e23]">Enabled</span>
                  <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} className="w-2 h-4 bg-accent ml-1" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= HERO SECTION ================= */}
      <section className="relative min-h-[calc(100dvh-96px)] w-full flex items-center justify-center z-10 overflow-hidden">
        
        {/* Background Blueprint Grid (desktop lg+ only) */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="hidden lg:block absolute inset-0 z-0 pointer-events-none"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#d8115915_1px,transparent_1px),linear-gradient(to_bottom,#d8115915_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </motion.div>

        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center relative z-10 py-8 sm:py-12">
          
          {/* ================= LEFT COLUMN: THE NARRATIVE ================= */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left mt-8 lg:mt-0 relative z-20">
            
            {/* SYSTEM IDENTITY BADGE */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 3.1 }} 
              className="flex flex-col items-center lg:items-start mb-6 lg:mb-8"
            >
              <div className="inline-flex items-center justify-center shrink-0 w-max min-w-[220px] sm:min-w-[260px] min-h-[44px] whitespace-nowrap gap-2 px-4 py-2 rounded-full border border-accent/30 font-mono text-xs md:text-sm shadow-[0_0_10px_rgba(255,128,171,0.1)] bg-background text-accent overflow-hidden">
                <Activity className="w-4 h-4 shrink-0 animate-pulse" />
                <span className="whitespace-nowrap tracking-tight">SYS.INIT // JALISA_MALIK</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 3.2 }}
              className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1] mb-6 drop-shadow-sm dark:drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              Architecting <br className="hidden lg:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-[#ff4d6d] to-accent bg-[length:200%_auto] animate-gradient dark:drop-shadow-[0_0_10px_rgba(255,128,171,0.5)]">
                Intelligent
              </span>{" "}
              Ecosystems.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 3.3 }}
              className="text-foreground/80 dark:text-foreground/70 text-base md:text-lg max-w-xl mb-8 lg:mb-10 leading-relaxed"
            >
              Computer Science student & Full-Stack Developer. I specialize in engineering scalable web architectures, integrating zero-trust security, and building AI-driven solutions.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 3.4 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4 font-mono text-sm"
            >
              <a
                href="#work"
                className="min-h-[44px] flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 bg-accent text-white font-bold rounded-xl shadow-[0_5px_15px_rgba(216,17,89,0.3)] dark:shadow-[0_0_20px_rgba(255,128,171,0.4)] transition-all hover:-translate-y-1 group shrink-0"
              >
                <Terminal className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Deploy &lt;Project /&gt;</span>
              </a>
              <a
                href="#blueprint"
                className="min-h-[44px] flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 bg-background text-accent font-bold rounded-xl border border-accent/30 hover:bg-accent/10 transition-all hover:-translate-y-1 group shrink-0"
              >
                <span className="whitespace-nowrap">init_contact()</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </a>
            </motion.div>
          </div>

          {/* ================= RIGHT COLUMN: TECHNICAL ARSENAL ================= */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 3.4 }}
            className="relative w-full flex items-center justify-center mt-4 lg:mt-0"
          >
            <SkillsCloud />
          </motion.div>
        </div>

        {/* ================= PERFECTLY CENTERED BOTTOM ARROW ================= */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3.8, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center z-30"
        >
          <motion.a 
            href="#about" 
            onClick={handleScroll}
            className="flex flex-col items-center group cursor-pointer"
            aria-label="Scroll to About section"
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <Flower2 className="w-5 h-5 text-accent/60 mb-2 group-hover:text-accent transition-colors duration-300 dark:drop-shadow-[0_0_5px_rgba(255,128,171,0.8)]" />
            <div className="p-3 bg-card/60 backdrop-blur-md rounded-full border border-accent/40 shadow-sm group-hover:border-accent group-hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.3)] transition-all duration-300">
              <ChevronDown className="w-5 h-5 text-foreground/60 group-hover:text-accent transition-colors duration-300" />
            </div>
          </motion.a>
        </motion.div>

      </section>
    </>
  );
}