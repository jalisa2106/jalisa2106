"use client";

import { useState, useEffect, useRef, ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  MotionValue,
} from "framer-motion";
import {
  ExternalLink,
  ArrowUpRight,
  Code,
  GraduationCap,
  Map as MapIcon,
  X,
  Repeat,
  Cpu,
  Network,
} from "lucide-react";

type Project = {
  id: string;
  title: string;
  icon: ReactNode;
  problem: string;
  solution: string;
  tags: string[];
  status?: string;
  live?: string;
  architecture?: string;
};

const projects: Project[] = [
  {
    id: "datamind",
    title: "DataMind",
    icon: <Network className="w-8 h-8 md:w-9 md:h-9 text-accent" />,
    problem:
      "Exploratory data analysis is repetitive and code-heavy, while LLM-written analysis code is unreliable — it crashes, and running untrusted code is unsafe.",
    solution:
      "Built a full-stack multi-agent framework that orchestrates LLMs through a directed graph workflow for autonomous exploratory data analysis. Engineered a Docker-sandboxed execution environment with a self-correction code loop, real-time WebSocket telemetry, and RAG-enhanced insight generation.",
    tags: [
      "FastAPI",
      "Next.js",
      "Docker Sandbox",
      "WebSockets",
      "SQLAlchemy",
      "RAG & LLM Agents",
    ],
    architecture: "/architecture/datamind.html",
  },
  {
    id: "byteback",
    title: "ByteBack",
    icon: <Cpu className="w-8 h-8 md:w-9 md:h-9 text-accent" />,
    problem:
      "Code review processes are often slow and miss subtle logic flaws. Existing AI tools require exposing proprietary code to third-party servers.",
    solution:
      "Architected a serverless AI code review suite with Next.js and Gemini 2.5. Engineered a zero-trust BYOK (Bring Your Own Key) architecture via browser-side storage, ensuring code remains strictly private.",
    tags: [
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS",
      "Gemini SDK",
      "Serverless Auth",
      "BYOK Architecture",
    ],
    live: "https://byte-back.vercel.app",
  },
  {
    id: "skeleton-api",
    title: "Skeleton API",
    icon: <Code className="w-8 h-8 md:w-9 md:h-9 text-accent" />,
    problem:
      "Developers waste valuable time manually writing and maintaining TypeScript interfaces and client code for complex, evolving API responses.",
    solution:
      "Built a Microsoft Edge extension functioning as an API Intelligence Tool, instantly auto-generating TypeScript interfaces directly from live responses.",
    tags: ["Edge Extension", "TypeScript", "API Intelligence", "Automation"],
    live: "https://microsoftedge.microsoft.com/addons/detail/jjjfflokojljcagdnfgmeibojganklgb",
  },
  {
    id: "arcade",
    title: "ARCADE Portal",
    icon: <GraduationCap className="w-8 h-8 md:w-9 md:h-9 text-accent" />,
    problem:
      "Students lacked a centralized digital environment for academic resources, structured career roadmaps, and faculty-approved study materials.",
    solution:
      "Collaboratively built a role-based academic portal featuring an approval-queued notes sharing system, visual career roadmaps, and automated skill gap analysis.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Team Collaboration",
    ],
    architecture: "/architecture/arcade.html",
  },
  {
    id: "greece-explorer",
    title: "Greece Explorer",
    icon: <MapIcon className="w-8 h-8 md:w-9 md:h-9 text-accent" />,
    problem:
      "For our 3rd-semester practical, we had the freedom to select any project. I chose to build a comprehensive 11-page travel guide to demonstrate core front-end architecture.",
    solution:
      "Designed an immersive, interactive destination guide featuring clean, responsive layouts, modern UI/UX principles, and seamless navigation entirely from scratch.",
    tags: ["HTML5", "CSS3", "JavaScript", "UI/UX Design"],
  },
];

const ANIMATION_DURATION = 1.5;
const STEP_DEG = 26;
const TOTAL_SPAN = projects.length * STEP_DEG; // 130deg seamless loop (-65 to +65)
const HALF_SPAN = TOTAL_SPAN / 2;
const AUTO_SPIN_DEG_PER_SEC = 4.2;
const DRAG_THRESHOLD_PX = 8;

const CARD_BORDER_RADIUS = "50% 50% 24px 24px / 104px 104px 24px 24px";

type ArcLayout = {
  radius: number;
  apexY: number;
  innerGap: number;
  headingOffset: number;
  stageHeight: number;
};

function wrapAngle(raw: number) {
  return ((((raw + HALF_SPAN) % TOTAL_SPAN) + TOTAL_SPAN) % TOTAL_SPAN) - HALF_SPAN;
}

export default function PetalProjects() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [layout, setLayout] = useState<ArcLayout>({
    radius: 820,
    apexY: 245,
    innerGap: 188,
    headingOffset: 132,
    stageHeight: 760,
  });

  const sectionRef = useRef<HTMLElement>(null);

  // Drag & physics refs (zero React re-renders during motion)
  const pointerDownRef = useRef(false);
  const hasCapturedRef = useRef(false);
  const didDragRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isHoveringPetalRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const velocityRef = useRef(0);

  const selectedProject = projects.find((p) => p.id === selectedId);

  // Responsive wide-arc geometry keeping cards fanned snugly around the heading
  useEffect(() => {
    const updateLayout = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setLayout({
          radius: 590,
          apexY: 195,
          innerGap: 146,
          headingOffset: 122,
          stageHeight: 610,
        });
      } else if (w < 1024) {
        setLayout({
          radius: 680,
          apexY: 215,
          innerGap: 168,
          headingOffset: 126,
          stageHeight: 680,
        });
      } else if (w < 1360) {
        setLayout({
          radius: 760,
          apexY: 235,
          innerGap: 180,
          headingOffset: 130,
          stageHeight: 730,
        });
      } else {
        setLayout({
          radius: 830,
          apexY: 245,
          innerGap: 190,
          headingOffset: 132,
          stageHeight: 760,
        });
      }
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // Lock background scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = selectedId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedId]);

  const baseAngle = useMotionValue(0);

  // Subtle vertical scroll-linked rotation as the section moves through view
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const scrollAngle = useTransform(scrollYProgress, [0, 1], [18, -18]);

  const wheelAngle = useTransform(
    [baseAngle, scrollAngle],
    ([base, scroll]: number[]) => base + scroll
  );

  // Smooth 60fps inertia + gentle continuous drift
  useAnimationFrame((_time, delta) => {
    if (selectedId || isDraggingRef.current || pointerDownRef.current) return;
    const dt = Math.min(delta, 50) / 1000;

    if (Math.abs(velocityRef.current) > 0.15) {
      baseAngle.set(baseAngle.get() + velocityRef.current * dt);
      velocityRef.current *= Math.pow(0.93, dt * 60);
    } else {
      velocityRef.current = 0;
      if (!isHoveringPetalRef.current) {
        baseAngle.set(baseAngle.get() - AUTO_SPIN_DEG_PER_SEC * dt);
      }
    }
  });

  // Deferred pointer capture so quick clicks always reach the child card
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedId) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    pointerDownRef.current = true;
    hasCapturedRef.current = false;
    didDragRef.current = false;
    isDraggingRef.current = false;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;

    if (!hasCapturedRef.current) {
      const movedX = e.clientX - startXRef.current;
      const movedY = e.clientY - startYRef.current;
      if (Math.hypot(movedX, movedY) < DRAG_THRESHOLD_PX) return;

      if (e.pointerType !== "mouse" && Math.abs(movedY) > Math.abs(movedX)) {
        pointerDownRef.current = false;
        return;
      }

      hasCapturedRef.current = true;
      didDragRef.current = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      lastPointerXRef.current = e.clientX;
      lastPointerTimeRef.current = performance.now();
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const now = performance.now();
    const dx = e.clientX - lastPointerXRef.current;
    const dt = Math.max(now - lastPointerTimeRef.current, 1) / 1000;

    const degDelta = (dx / layout.radius) * (180 / Math.PI) * 1.15;
    baseAngle.set(baseAngle.get() + degDelta);

    const instantVelocity = degDelta / dt;
    velocityRef.current = velocityRef.current * 0.4 + instantVelocity * 0.6;

    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownRef.current = false;

    if (hasCapturedRef.current) {
      hasCapturedRef.current = false;
      isDraggingRef.current = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      velocityRef.current = Math.max(-160, Math.min(160, velocityRef.current));
    }
  };

  const handlePetalSelect = (id: string) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setSelectedId(id);
  };

  const handleClose = () => {
    setSelectedId(null);
    setTimeout(() => setIsFlipped(false), 300);
  };

  const circleCenterY = layout.apexY + layout.radius;
  const innerRingRadius = layout.radius - layout.innerGap;
  const innerRingTopY = circleCenterY - innerRingRadius;
  const headingCenterY = innerRingTopY + layout.headingOffset;

  return (
    <section
      id="work"
      ref={sectionRef}
      className={`relative scroll-mt-24 sm:scroll-mt-28 ${
        selectedId ? "z-[9999]" : "z-10"
      }`}
    >
      {/* Full-bleed interactive arc stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative left-1/2 -translate-x-1/2 w-screen overflow-hidden select-none touch-pan-y ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ height: `${layout.stageHeight}px` }}
      >
        {/* Minimal concentric orbital hairlines */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ top: `${circleCenterY}px` }}
        >
          {/* Faint hairline passing through the fanned cards */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ffb3c6]/22 dark:border-accent/12"
            style={{
              width: `${layout.radius * 2}px`,
              height: `${layout.radius * 2}px`,
            }}
          />

          {/* Refined dashed ring curving right above Featured Work */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#ffb3c6]/50 dark:border-accent/25"
            style={{
              width: `${innerRingRadius * 2}px`,
              height: `${innerRingRadius * 2}px`,
            }}
          />
        </div>

        {/* Arched portrait project cards */}
        <div
          className="absolute left-1/2 w-0 h-0 z-20"
          style={{ top: `${circleCenterY}px` }}
        >
          {projects.map((project, index) => (
            <ArchedPetalCard
              key={project.id}
              project={project}
              index={index}
              wheelAngle={wheelAngle}
              radius={layout.radius}
              onHoverChange={(hovering) => {
                isHoveringPetalRef.current = hovering;
              }}
              onSelect={handlePetalSelect}
            />
          ))}
        </div>

        {/* Clean editorial heading nestled beneath the dashed ring */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 px-6 text-center w-full max-w-[300px] sm:max-w-sm md:max-w-md pointer-events-none"
          style={{ top: `${headingCenterY}px` }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 mb-4 rounded-full bg-card/75 dark:bg-card/60 backdrop-blur-md border border-[#ffb3c6]/45 dark:border-accent/25 shadow-[0_4px_14px_rgba(136,13,30,0.06)]">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
              Selected Projects
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3">
            Featured{" "}
            <span className="text-accent">Work</span>
          </h2>

          <p className="text-foreground/65 dark:text-foreground/60 text-xs sm:text-sm md:text-base leading-relaxed max-w-sm mx-auto mb-3.5">
            Click on a petal to reveal the architecture and narrative behind
            each project.
          </p>

          <p className="text-[11px] font-medium tracking-wide text-foreground/40">
            Drag to rotate
          </p>
        </div>
      </div>

      {/* ==================== EXISTING MODAL & 3D FLIP CARD ==================== */}
      <ProjectModal
        selectedProject={selectedProject}
        isFlipped={isFlipped}
        setIsFlipped={setIsFlipped}
        onClose={handleClose}
      />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Arched Editorial Petal Card                                                */
/* -------------------------------------------------------------------------- */

function ArchedPetalCard({
  project,
  index,
  wheelAngle,
  radius,
  onHoverChange,
  onSelect,
}: {
  project: Project;
  index: number;
  wheelAngle: MotionValue<number>;
  radius: number;
  onHoverChange: (hovering: boolean) => void;
  onSelect: (id: string) => void;
}) {
  const angleDeg = useTransform(wheelAngle, (w) =>
    wrapAngle(index * STEP_DEG + w)
  );
  const x = useTransform(
    angleDeg,
    (deg) => Math.sin((deg * Math.PI) / 180) * radius
  );
  const y = useTransform(
    angleDeg,
    (deg) => -Math.cos((deg * Math.PI) / 180) * radius
  );
  const scale = useTransform(
    angleDeg,
    [-56, -26, 0, 26, 56],
    [0.93, 0.97, 1.04, 0.97, 0.93]
  );
  const opacity = useTransform(
    angleDeg,
    [-64.5, -56, -26, 0, 26, 56, 64.5],
    [0, 0.88, 0.96, 1, 0.96, 0.88, 0]
  );
  const zIndex = useTransform(angleDeg, (deg) =>
    Math.round(50 - Math.abs(deg) * 0.4)
  );
  const pointerEvents = useTransform(
    angleDeg,
    (deg): "none" | "auto" => (Math.abs(deg) > 58 ? "none" : "auto")
  );

  const visibleTags = project.tags.slice(0, 2);

  return (
    <motion.div
      style={{ x, y, rotate: angleDeg, scale, opacity, zIndex, pointerEvents }}
      className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        whileHover={{ y: -12 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
      >
        <motion.div
          layoutId={`card-${project.id}`}
          onClick={() => onSelect(project.id)}
          className="relative overflow-hidden w-[192px] h-[236px] sm:w-[224px] sm:h-[270px] lg:w-[240px] lg:h-[288px] xl:w-[252px] xl:h-[304px] bg-card/95 dark:bg-card/90 backdrop-blur-md border border-[#ffb3c6]/55 dark:border-accent/25 hover:border-[#d81159]/45 dark:hover:border-accent/60 shadow-[0_18px_40px_-14px_rgba(136,13,30,0.14)] hover:shadow-[0_26px_54px_-14px_rgba(136,13,30,0.22)] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/80 dark:ring-white/5 cursor-pointer flex flex-col group transition-[border-color,box-shadow] duration-300"
          style={{ borderRadius: CARD_BORDER_RADIUS }}
        >
          {/* Soft blush arch header */}
          <div className="relative pt-5 pb-3 sm:pt-7 sm:pb-4 px-4 flex flex-col items-center bg-gradient-to-b from-[#ffeef2]/85 via-[#fff7f9]/50 to-transparent dark:from-accent/15 dark:via-accent/5 dark:to-transparent">
            <span className="text-[10px] font-semibold tracking-[0.2em] text-accent/65 mb-2.5 sm:mb-3">
              0{index + 1}
            </span>

            <motion.div
              layoutId={`icon-${project.id}`}
              className="p-2.5 sm:p-3.5 rounded-2xl bg-card/90 dark:bg-background/70 border border-[#ffb3c6]/45 dark:border-accent/25 shadow-[0_8px_20px_rgba(216,17,89,0.08)] group-hover:scale-105 transition-transform duration-300"
            >
              {project.icon}
            </motion.div>
          </div>

          {/* Crisp editorial body */}
          <div className="flex-1 px-4 sm:px-5 pb-4 sm:pb-5 flex flex-col items-center justify-between text-center">
            <div className="space-y-1.5 sm:space-y-2">
              <motion.h3
                layoutId={`title-${project.id}`}
                className="text-sm sm:text-base lg:text-lg font-bold tracking-tight text-foreground leading-snug"
              >
                {project.title}
              </motion.h3>

              <p className="text-[10.5px] sm:text-xs text-foreground/60 dark:text-foreground/55 leading-relaxed line-clamp-2">
                {project.solution}
              </p>
            </div>

            {/* Footer: compact tech pills + subtle explore cue */}
            <div className="w-full pt-2 flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-1.5 max-w-full overflow-hidden">
                {visibleTags.map((tag, i) => (
                  <span
                    key={tag}
                    className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#fff0f3] dark:bg-accent/10 text-accent/90 border border-[#ffb3c6]/45 dark:border-accent/20 whitespace-nowrap ${
                      i === 1 ? "hidden sm:inline-flex" : "inline-flex"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/40 group-hover:text-accent transition-colors duration-200">
                View Details
                <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Project Detail Modal & 3D Architecture Flip Card                           */
/* -------------------------------------------------------------------------- */

function ProjectModal({
  selectedProject,
  isFlipped,
  setIsFlipped,
  onClose,
}: {
  selectedProject: Project | undefined;
  isFlipped: boolean;
  setIsFlipped: (val: boolean) => void;
  onClose: () => void;
}) {
  const generateNodes = (tags: string[]) => {
    const count = tags.length;
    return tags.map((tag, i) => {
      const y = count === 1 ? 50 : 15 + (70 / (count - 1)) * i;
      const xPatterns = [43, 57, 41, 59, 43, 57];
      const x = xPatterns[i % xPatterns.length];
      const isRightSide = x >= 50;
      return { x, y, tag, isRightSide };
    });
  };

  const currentNodes = selectedProject
    ? generateNodes(selectedProject.tags)
    : [];

  return (
    <AnimatePresence>
      {selectedProject && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center px-3 sm:px-4 py-4"
          style={{ perspective: "1000px" }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />

          <motion.div
            layoutId={`card-${selectedProject.id}`}
            className="relative w-full max-w-2xl h-[min(580px,88dvh)] max-h-[90dvh] z-10"
            style={{ borderRadius: "2.5rem" }}
          >
            <motion.div
              className="w-full h-full relative"
              initial={false}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{
                duration: 0.7,
                type: "spring",
                stiffness: 100,
                damping: 20,
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* ======================= FRONT FACE ======================= */}
              <div
                className="absolute inset-0 w-full h-full bg-card/95 backdrop-blur-xl border border-[#ffb3c6]/60 dark:border-accent/30 shadow-[0_30px_60px_-15px_rgba(136,13,30,0.4)] dark:shadow-[0_30px_60px_-15px_rgba(255,128,171,0.2)] flex flex-col overflow-hidden"
                style={{
                  borderRadius: "2.5rem",
                  backfaceVisibility: "hidden",
                }}
              >
                <button
                  onClick={onClose}
                  aria-label="Close project details"
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center p-2 bg-[#fff0f3] dark:bg-background/80 text-accent rounded-full hover:bg-accent hover:text-white transition-colors z-20"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="p-5 sm:p-8 md:p-10 flex flex-col h-full">
                  <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 pr-12">
                    <motion.div
                      layoutId={`icon-${selectedProject.id}`}
                      className="p-3 sm:p-4 bg-[#fff0f3] dark:bg-background/80 rounded-2xl border border-[#ffb3c6]/40 dark:border-accent/20 shrink-0"
                    >
                      {selectedProject.icon}
                    </motion.div>
                    <motion.h3
                      layoutId={`title-${selectedProject.id}`}
                      className="text-2xl sm:text-3xl font-bold text-foreground leading-tight"
                    >
                      {selectedProject.title}
                    </motion.h3>
                  </div>

                  <div className="space-y-5 mb-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <h4 className="text-sm font-bold text-accent uppercase tracking-wider mb-2">
                        The Problem
                      </h4>
                      <p className="text-foreground/80 leading-relaxed text-sm md:text-base">
                        {selectedProject.problem}
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <h4 className="text-sm font-bold text-[#880d1e] dark:text-accent uppercase tracking-wider mb-2 mt-4">
                        The Solution
                      </h4>
                      <p className="text-foreground/80 leading-relaxed text-sm md:text-base">
                        {selectedProject.solution}
                      </p>
                    </motion.div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-[#ffb3c6]/30 dark:border-accent/20"
                  >
                    <button
                      onClick={() => setIsFlipped(true)}
                      className="min-h-[44px] flex items-center justify-center px-4 py-2 bg-[#fff0f3] dark:bg-background/80 text-accent font-bold rounded-full border border-accent/30 shadow-[0_0_15px_rgba(216,17,89,0.3)] hover:shadow-[0_0_25px_rgba(216,17,89,0.6)] hover:bg-accent hover:text-white transition-all duration-300 text-sm md:text-base w-full md:w-auto"
                    >
                      View Tech Stack
                    </button>

                    <div className="flex gap-2 md:gap-3 items-center justify-end">
                      {selectedProject.architecture && (
                        <div className="flex items-center gap-2">
                          <a
                            href={selectedProject.architecture}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open architecture diagram"
                            className="flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 md:w-auto md:h-auto md:px-4 md:py-2 bg-[#fff0f3] dark:bg-background/80 text-accent font-semibold rounded-full border border-[#ffb3c6]/50 dark:border-accent/30 hover:bg-accent hover:text-white transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span className="hidden md:inline ml-2 text-sm">
                              Architecture
                            </span>
                          </a>
                        </div>
                      )}

                      {(selectedProject.status || selectedProject.live) && (
                        <div className="flex items-center gap-2">
                          {selectedProject.status ? (
                            <>
                              <span className="text-[10px] md:text-xs font-bold text-accent uppercase tracking-wider bg-[#fff0f3] dark:bg-background/80 px-2 py-1 rounded-md border border-accent/20 whitespace-nowrap">
                                {selectedProject.status}
                              </span>
                              <button
                                disabled
                                aria-label="Live link unavailable"
                                className="flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 md:w-auto md:h-auto md:px-4 md:py-2 bg-[#fff0f3] dark:bg-background/80 text-accent font-semibold rounded-full border border-[#ffb3c6]/50 dark:border-accent/30 opacity-50 cursor-not-allowed"
                              >
                                <ExternalLink className="w-4 h-4" />
                                <span className="hidden md:inline ml-2 text-sm">
                                  Live
                                </span>
                              </button>
                            </>
                          ) : (
                            <a
                              href={selectedProject.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open live project"
                              className="flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 md:w-auto md:h-auto md:px-4 md:py-2 bg-[#fff0f3] dark:bg-background/80 text-accent font-semibold rounded-full border border-[#ffb3c6]/50 dark:border-accent/30 hover:bg-accent hover:text-white transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span className="hidden md:inline ml-2 text-sm">
                                Live
                              </span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* ======================= BACK FACE ======================= */}
              <div
                className="absolute inset-0 w-full h-full bg-[#1a0f11]/95 backdrop-blur-xl border border-accent/40 shadow-[0_30px_60px_-15px_rgba(136,13,30,0.6)] flex flex-col overflow-hidden"
                style={{
                  borderRadius: "2.5rem",
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <div className="p-5 sm:p-8 md:p-12 flex flex-col h-full relative">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#fce4ec] mb-2 sm:mb-4 flex items-center gap-3 relative z-30">
                    Architecture Stack
                  </h3>

                  <div className="relative flex-grow w-full my-2 sm:my-4">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full z-0 overflow-visible"
                      style={{ filter: "drop-shadow(0 0 6px #d81159)" }}
                    >
                      <motion.path
                        d={
                          currentNodes.length > 0
                            ? currentNodes
                                .map(
                                  (n, i) =>
                                    `${i === 0 ? "M" : "L"} ${n.x} ${n.y}`
                                )
                                .join(" ")
                            : ""
                        }
                        stroke="#d81159"
                        strokeWidth="0.4"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: isFlipped ? 1 : 0 }}
                        transition={{
                          duration: ANIMATION_DURATION,
                          ease: "easeInOut",
                        }}
                      />
                    </svg>

                    {currentNodes.map((node, i) => {
                      const timeDelay =
                        i *
                        (ANIMATION_DURATION /
                          Math.max(1, currentNodes.length - 1));

                      return (
                        <div
                          key={i}
                          className="absolute inset-0 pointer-events-none"
                        >
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{
                              scale: isFlipped ? 1 : 0,
                              opacity: isFlipped ? 1 : 0,
                            }}
                            transition={{
                              delay: isFlipped ? timeDelay : 0,
                              duration: 0.3,
                            }}
                            className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full bg-accent shadow-[0_0_12px_#d81159] absolute -translate-x-1/2 -translate-y-1/2 z-20"
                            style={{ left: `${node.x}%`, top: `${node.y}%` }}
                          />

                          <motion.div
                            initial={{
                              x: node.isRightSide ? -15 : 15,
                              opacity: 0,
                            }}
                            animate={{ x: 0, opacity: isFlipped ? 1 : 0 }}
                            transition={{
                              delay: isFlipped ? timeDelay + 0.1 : 0,
                              duration: 0.4,
                            }}
                            className={`absolute -translate-y-1/2 flex z-10 ${
                              node.isRightSide ? "justify-start" : "justify-end"
                            }`}
                            style={{
                              top: `${node.y}%`,
                              transform: "translateZ(1px)",
                              ...(node.isRightSide
                                ? {
                                    left: `calc(${node.x}% + 1rem)`,
                                    right: "0.25rem",
                                  }
                                : {
                                    right: `calc(${100 - node.x}% + 1rem)`,
                                    left: "0.25rem",
                                  }),
                            }}
                          >
                            <span
                              className="text-[11px] sm:text-xs md:text-base font-semibold text-[#fce4ec] bg-white/5 px-2.5 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-xl border border-accent/30 shadow-md text-center leading-snug break-words"
                              style={{ WebkitFontSmoothing: "antialiased" }}
                            >
                              {node.tag}
                            </span>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-30 pointer-events-auto">
                    <button
                      onClick={() => setIsFlipped(false)}
                      aria-label="Flip back to project overview"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center p-3 bg-accent text-white rounded-full shadow-[0_0_15px_rgba(216,17,89,0.5)] hover:shadow-[0_0_25px_rgba(216,17,89,0.8)] transition-all duration-300"
                      title="Flip back"
                    >
                      <Repeat className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}