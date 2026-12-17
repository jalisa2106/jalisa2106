"use client";

import { motion } from "framer-motion";
import { Sparkles, GraduationCap, Code2, ShieldCheck, Brain } from "lucide-react";

export default function About() {
  return (
    <section id="about" className="py-14 md:py-20 z-10 relative scroll-mt-24 sm:scroll-mt-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[2.5rem] bg-card/60 backdrop-blur-md border border-[#ffb3c6]/30 dark:border-accent/20 shadow-[0_20px_40px_-10px_rgba(255,179,198,0.2)] dark:shadow-[0_20px_40px_-10px_rgba(255,128,171,0.05)]"
      >
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground drop-shadow-sm dark:drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            About <span className="text-accent dark:drop-shadow-[0_0_10px_rgba(255,128,171,0.5)]">Me</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* Left Column: The Narrative */}
          <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-foreground/80 dark:text-foreground/70 leading-relaxed">
            <p>
              I&apos;m a Computer Science student at Charusat University, currently in my
              third year. I like working on the full stack — the UI side and the backend
              side equally — and I tend to reach for Next.js, FastAPI, and TypeScript for
              most of what I build.
            </p>
            <p>
              So far I&apos;ve shipped a multi-agent data-analysis platform (DataMind), an
              AI-powered code-review tool (ByteBack), a Microsoft Edge extension for
              auto-generating TypeScript interfaces, and a few team projects like an
              academic portal and an AI student-evaluation system.
            </p>
            <p>
              I interned at Lyrcon Solutions earlier this year, building role-based access
              control and a real-time notification system for an auto finance platform. On
              the hackathon side, my team of three competed in the Odoo Hackathon — we
              built AssetFlow in the virtual qualifier round, made it through, then built
              DealFlow360 in the finals.
            </p>
          </div>

          {/* Right Column: Core Focus Areas */}
          <div className="flex flex-col gap-6 justify-center">
            
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#fff0f3]/50 dark:bg-background/50 border border-[#ffb3c6]/40 dark:border-accent/20 transition-transform hover:-translate-y-1 duration-200">
              <div className="p-3 bg-white dark:bg-card rounded-xl shadow-sm dark:shadow-[0_0_10px_rgba(255,128,171,0.1)]">
                <Code2 className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">Full-Stack Development</h4>
                <p className="text-sm text-foreground/70">Architecting seamless web experiences using Next.js, TypeScript, and scalable databases.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#fff0f3]/50 dark:bg-background/50 border border-[#ffb3c6]/40 dark:border-accent/20 transition-transform hover:-translate-y-1 duration-200">
              <div className="p-3 bg-white dark:bg-card rounded-xl shadow-sm dark:shadow-[0_0_10px_rgba(255,128,171,0.1)]">
                <Brain className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">AI/ML & Data Science</h4>
                <p className="text-sm text-foreground/70">Exploring Deep Learning, Gen AI, and foundational data science to build intelligent solutions.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#fff0f3]/50 dark:bg-background/50 border border-[#ffb3c6]/40 dark:border-accent/20 transition-transform hover:-translate-y-1 duration-200">
              <div className="p-3 bg-white dark:bg-card rounded-xl shadow-sm dark:shadow-[0_0_10px_rgba(255,128,171,0.1)]">
                <ShieldCheck className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">Cybersecurity</h4>
                <p className="text-sm text-foreground/70">Currently exploring the fundamentals of security architecture, vulnerability research, and safe coding practices.</p>
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </section>
  );
}