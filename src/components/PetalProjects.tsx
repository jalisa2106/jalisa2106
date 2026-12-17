"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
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
  Compass,
  ShieldCheck,
  GitBranch,
  Layers,
  Terminal,
} from "lucide-react";
import FallbackRose from "./rose/FallbackRose";
import type { AnchorScreenPos } from "./rose/RoseScene";

const RoseScene = dynamic(() => import("./rose/RoseScene"), {
  ssr: false,
  loading: () => null,
});

type Project = {
  id: string;
  number: string;
  title: string;
  category: string;
  shortDesc: string;
  icon: ReactNode;
  previewIcon: ReactNode;
  previewLabel: string;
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
    number: "01",
    title: "DataMind",
    category: "Multi-Agent AI Platform",
    shortDesc:
      "Autonomous exploratory data analysis via directed-graph LLM orchestration inside a Docker-sandboxed runtime.",
    icon: <Network className="w-6 h-6 md:w-7 md:h-7 text-accent" />,
    previewIcon: <GitBranch className="w-5 h-5 text-[#ff8aa8]" />,
    previewLabel: "Directed Graph · Sandbox",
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
    number: "02",
    title: "ByteBack",
    category: "Serverless AI DevTool",
    shortDesc:
      "Zero-trust BYOK code review suite powered by Gemini 2.5 where source code stays strictly client-private.",
    icon: <Cpu className="w-6 h-6 md:w-7 md:h-7 text-accent" />,
    previewIcon: <ShieldCheck className="w-5 h-5 text-[#ff8aa8]" />,
    previewLabel: "Zero-Trust · BYOK",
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
    number: "03",
    title: "Skeleton API",
    category: "Browser Extension",
    shortDesc:
      "Microsoft Edge extension that inspects live API responses and instantly generates TypeScript interfaces.",
    icon: <Code className="w-6 h-6 md:w-7 md:h-7 text-accent" />,
    previewIcon: <Terminal className="w-5 h-5 text-[#ff8aa8]" />,
    previewLabel: "JSON → TS Interfaces",
    problem:
      "Developers waste valuable time manually writing and maintaining TypeScript interfaces and client code for complex, evolving API responses.",
    solution:
      "Built a Microsoft Edge extension functioning as an API Intelligence Tool, instantly auto-generating TypeScript interfaces directly from live responses.",
    tags: ["Edge Extension", "TypeScript", "API Intelligence", "Automation"],
    live: "https://microsoftedge.microsoft.com/addons/detail/jjjfflokojljcagdnfgmeibojganklgb",
  },
  {
    id: "arcade",
    number: "04",
    title: "ARCADE Portal",
    category: "Full-Stack Web Platform",
    shortDesc:
      "Role-based academic portal with approval-queued study resources, career roadmaps, and skill-gap insights.",
    icon: <GraduationCap className="w-6 h-6 md:w-7 md:h-7 text-accent" />,
    previewIcon: <Layers className="w-5 h-5 text-[#ff8aa8]" />,
    previewLabel: "RBAC · Career Roadmaps",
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
    number: "05",
    title: "Greece Explorer",
    category: "Interactive Web Experience",
    shortDesc:
      "11-page travel destination guide crafted from scratch to showcase responsive layouts and visual storytelling.",
    icon: <MapIcon className="w-6 h-6 md:w-7 md:h-7 text-accent" />,
    previewIcon: <Compass className="w-5 h-5 text-[#ff8aa8]" />,
    previewLabel: "11-Page Editorial Guide",
    problem:
      "For our 3rd-semester practical, we had the freedom to select any project. I chose to build a comprehensive 11-page travel guide to demonstrate core front-end architecture.",
    solution:
      "Designed an immersive, interactive destination guide featuring clean, responsive layouts, modern UI/UX principles, and seamless navigation entirely from scratch.",
    tags: ["HTML5", "CSS3", "JavaScript", "UI/UX Design"],
  },
];

// Dynamic scroll timeline derived from project count
const INTRO_END = 0.1;
const OUTRO_START = 0.84;
const PROJECT_SLICE = (OUTRO_START - INTRO_END) / Math.max(1, projects.length);
const ANIMATION_DURATION = 1.5;

// Spatial panel anchor coordinates around the central 3D rose (desktop percentage coords for connector lines)
const PANEL_SLOTS: Array<{
  className: string;
  anchorX: number; // percent 0..100 of viewport width
  anchorY: number; // percent 0..100 of viewport height
  horizontal?: boolean;
}> = [
  // 01 Upper-left
  {
    className: "top-[12%] lg:top-[13%] left-[3%] xl:left-[5%] w-[268px] xl:w-[300px]",
    anchorX: 25,
    anchorY: 25,
  },
  // 02 Upper-right
  {
    className: "top-[12%] lg:top-[13%] right-[3%] xl:right-[5%] w-[268px] xl:w-[300px]",
    anchorX: 75,
    anchorY: 25,
  },
  // 03 Middle-left
  {
    className: "top-[44%] lg:top-[45%] left-[3%] xl:left-[5%] w-[268px] xl:w-[300px]",
    anchorX: 25,
    anchorY: 57,
  },
  // 04 Middle-right
  {
    className: "top-[44%] lg:top-[45%] right-[3%] xl:right-[5%] w-[268px] xl:w-[300px]",
    anchorX: 75,
    anchorY: 57,
  },
  // 05 Lower center editorial strip
  {
    className:
      "bottom-[3.5%] lg:bottom-[4.5%] left-1/2 -translate-x-1/2 w-[min(92vw,540px)] xl:w-[580px]",
    anchorX: 50,
    anchorY: 82,
    horizontal: true,
  },
];

function getProjectWindow(index: number) {
  const start = INTRO_END + index * PROJECT_SLICE;
  const end = start + PROJECT_SLICE * 0.92;
  return { start, end };
}

export default function PetalProjects() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [activeMilestone, setActiveMilestone] = useState(-1);

  const desktopSectionRef = useRef<HTMLDivElement>(null);
  const mobileSectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const hoveredProjectRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Array<SVGLineElement | null>>([]);
  const dotRefs = useRef<Array<SVGCircleElement | null>>([]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId),
    [selectedId]
  );

  // Detect viewport breakpoint and reduced-motion preference
  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateDesktop = () => setIsDesktop(mqDesktop.matches);
    const updateMotion = () => setReducedMotion(mqMotion.matches);

    updateDesktop();
    updateMotion();

    mqDesktop.addEventListener("change", updateDesktop);
    mqMotion.addEventListener("change", updateMotion);
    return () => {
      mqDesktop.removeEventListener("change", updateDesktop);
      mqMotion.removeEventListener("change", updateMotion);
    };
  }, []);

  // Lock background scroll while detail modal is open
  useEffect(() => {
    document.body.style.overflow = selectedId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedId]);

  // Desktop pinned scroll timeline
  const { scrollYProgress: desktopProgress } = useScroll({
    target: desktopSectionRef,
    offset: ["start start", "end end"],
  });

  // Mobile natural vertical scroll timeline
  const { scrollYProgress: mobileProgress } = useScroll({
    target: mobileSectionRef,
    offset: ["start start", "end end"],
  });

  // Sync progress on mount / resize so mid-scroll refreshes render the exact rose state
  useEffect(() => {
    const syncProgress = () => {
      const latest = isDesktop ? desktopProgress.get() : mobileProgress.get();
      progressRef.current = latest;
      if (isDesktop) {
        const idx =
          latest < INTRO_END
            ? -1
            : Math.min(
                projects.length - 1,
                Math.floor((latest - INTRO_END) / PROJECT_SLICE)
              );
        setActiveMilestone(idx);
      }
    };
    const raf = requestAnimationFrame(syncProgress);
    return () => cancelAnimationFrame(raf);
  }, [isDesktop, desktopProgress, mobileProgress]);

  // Feed normalized scroll progress straight into ref (zero React re-renders per scroll tick)
  useMotionValueEvent(desktopProgress, "change", (latest) => {
    if (!isDesktop) return;
    progressRef.current = latest;
    const idx =
      latest < INTRO_END
        ? -1
        : Math.min(
            projects.length - 1,
            Math.floor((latest - INTRO_END) / PROJECT_SLICE)
          );
    setActiveMilestone((prev) => (prev === idx ? prev : idx));
  });

  useMotionValueEvent(mobileProgress, "change", (latest) => {
    if (isDesktop) return;
    progressRef.current = latest;
  });

  // Update SVG connector hairlines directly from projected 3D hero petal tips (zero re-renders)
  const handleAnchorsFrame = useCallback((anchors: AnchorScreenPos[]) => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const p = progressRef.current;

    for (let i = 0; i < anchors.length; i++) {
      const line = lineRefs.current[i];
      const dot = dotRefs.current[i];
      const a = anchors[i];
      const slot = PANEL_SLOTS[i];
      if (!line || !dot || !a || !slot) continue;

      const { start, end } = getProjectWindow(i);
      const local = Math.max(0, Math.min(1, (p - start) / Math.max(0.001, end - start)));
      const revealAlpha = Math.max(0, Math.min(1, (local - 0.5) / 0.35));

      const tx = (slot.anchorX / 100) * w;
      const ty = (slot.anchorY / 100) * h;

      line.setAttribute("x1", a.x.toFixed(1));
      line.setAttribute("y1", a.y.toFixed(1));
      line.setAttribute("x2", tx.toFixed(1));
      line.setAttribute("y2", ty.toFixed(1));
      line.style.opacity = a.visible ? (revealAlpha * 0.48).toFixed(3) : "0";

      dot.setAttribute("cx", a.x.toFixed(1));
      dot.setAttribute("cy", a.y.toFixed(1));
      dot.style.opacity = a.visible ? (revealAlpha * 0.9).toFixed(3) : "0";
    }
  }, []);

  const handleClose = () => {
    setSelectedId(null);
    setTimeout(() => setIsFlipped(false), 300);
  };

  const scrollToMilestone = (index: number) => {
    const container = desktopSectionRef.current;
    if (!container) return;
    const totalScrollable = container.offsetHeight - window.innerHeight;
    const { end } = getProjectWindow(index);
    const containerTop = container.getBoundingClientRect().top + window.scrollY;
    const targetTop = containerTop + totalScrollable * Math.min(0.96, end + 0.01);
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  // Intro & Outro typography transitions driven purely by scroll progress
  const introOpacity = useTransform(desktopProgress, [0, 0.07, 0.14], [1, 0.92, 0]);
  const introY = useTransform(desktopProgress, [0, 0.14], [0, -24]);
  const outroOpacity = useTransform(desktopProgress, [0.81, 0.9, 1], [0, 1, 1]);
  const outroY = useTransform(desktopProgress, [0.81, 0.9], [18, 0]);

  // Accessible reduced-motion layout: fully bloomed rose + clean project gallery
  if (reducedMotion) {
    return (
      <section
        id="work"
        className={`relative scroll-mt-24 sm:scroll-mt-28 ${
          selectedId ? "z-[9999]" : "z-10"
        }`}
      >
        <div className="relative left-1/2 -translate-x-1/2 w-screen py-20 px-4 sm:px-8 bg-[radial-gradient(ellipse_at_50%_20%,#26111a_0%,#111612_52%,#090a09_100%)] text-[#f7ebee] overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#ff8aa8]/80 mb-3">
                My Projects
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#fff5f7] mb-3">
                Every idea begins as a seed.
              </h2>
              <p className="text-sm text-[#e8d5db]/70">
                Different ideas. One growing journey.
              </p>
            </div>

            <div className="relative w-full h-[320px] sm:h-[380px] mb-10">
              {webglFailed ? (
                <FallbackRose progressRef={progressRef} reducedMotion />
              ) : (
                <RoseScene
                  projectCount={projects.length}
                  progressRef={progressRef}
                  hoveredProjectRef={hoveredProjectRef}
                  reducedMotion
                  isMobile={!isDesktop}
                  onWebGLUnavailable={() => setWebglFailed(true)}
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((project) => (
                <StaticProjectCard
                  key={project.id}
                  project={project}
                  onSelect={() => setSelectedId(project.id)}
                />
              ))}
            </div>
          </div>
        </div>

        <ProjectModal
          selectedProject={selectedProject}
          isFlipped={isFlipped}
          setIsFlipped={setIsFlipped}
          onClose={handleClose}
        />
      </section>
    );
  }

  return (
    <section
      id="work"
      className={`relative scroll-mt-24 sm:scroll-mt-28 ${
        selectedId ? "z-[9999]" : "z-10"
      }`}
    >
      {/* ===================== DESKTOP CINEMATIC PINNED STAGE ===================== */}
      <div
        ref={desktopSectionRef}
        className="hidden lg:block relative left-1/2 -translate-x-1/2 w-screen h-[460vh]"
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_46%,#28101a_0%,#111612_48%,#080908_100%)] text-[#f7ebee]"
        >
          {/* Soft atmospheric vignette blending edges gracefully into surrounding page */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background/35 via-transparent to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background/35 via-transparent to-transparent z-10"
          />
          {/* Cinematic soft botanical spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[56vw] h-[56vw] max-w-[780px] max-h-[780px] rounded-full bg-[radial-gradient(circle,rgba(196,28,74,0.16)_0%,rgba(28,52,32,0.08)_46%,rgba(0,0,0,0)_72%)] blur-2xl"
          />

          {/* 3D WebGL Living Rose (or graceful 2D fallback) */}
          <div className="absolute inset-0 z-10">
            {webglFailed ? (
              <FallbackRose progressRef={progressRef} />
            ) : (
              <RoseScene
                projectCount={projects.length}
                progressRef={progressRef}
                hoveredProjectRef={hoveredProjectRef}
                onAnchorsFrame={handleAnchorsFrame}
                isMobile={false}
                onWebGLUnavailable={() => setWebglFailed(true)}
              />
            )}
          </div>

          {/* Live SVG silk hairline connectors anchored to 3D hero petal tips */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-20"
          >
            {projects.map((p, i) => (
              <g key={p.id}>
                <line
                  ref={(el) => {
                    lineRefs.current[i] = el;
                  }}
                  stroke="rgba(255, 138, 168, 0.72)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  r="3.2"
                  fill="#ff7aa0"
                  style={{
                    opacity: 0,
                    filter: "drop-shadow(0 0 6px rgba(255, 122, 160, 0.9))",
                  }}
                />
              </g>
            ))}
          </svg>

          {/* STAGE 0: Editorial Introduction above closed rose */}
          <motion.div
            style={{ opacity: introOpacity, y: introY }}
            className="pointer-events-none absolute top-[12%] left-1/2 -translate-x-1/2 z-30 text-center px-6 max-w-xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#ff9bb5]/85 mb-3">
              My Projects
            </p>
            <h2 className="font-serif text-4xl xl:text-5xl font-normal tracking-tight text-[#fff5f7] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] mb-3">
              &ldquo;Every idea begins as a seed.&rdquo;
            </h2>
            <p className="text-sm text-[#e7d4da]/75 tracking-wide">
              Scroll to watch them unfold.
            </p>
            <div className="mt-5 flex justify-center">
              <span className="block w-px h-10 bg-gradient-to-b from-[#ff8aa8]/80 to-transparent animate-pulse" />
            </div>
          </motion.div>

          {/* STAGE 6: Closing Editorial Reflection above the fully bloomed rose */}
          <motion.div
            style={{ opacity: outroOpacity, y: outroY }}
            className="pointer-events-none absolute top-[10.5%] left-1/2 -translate-x-1/2 z-30 text-center px-6 max-w-lg"
          >
            <h3 className="font-serif text-2xl xl:text-3xl font-normal tracking-tight text-[#fff5f7] drop-shadow-[0_4px_22px_rgba(0,0,0,0.75)] mb-1.5">
              &ldquo;Different ideas. One growing journey.&rdquo;
            </h3>
            <p className="text-xs xl:text-sm text-[#e6d3d9]/75 leading-relaxed">
              Every project represents an experiment, a challenge, and another step forward.
            </p>
          </motion.div>

          {/* Spatial Editorial Project Showcases (one per unfolded petal) */}
          {projects.map((project, index) => (
            <PetalShowcasePanel
              key={project.id}
              project={project}
              index={index}
              scrollYProgress={desktopProgress}
              slot={PANEL_SLOTS[index]}
              onHoverChange={(hovering) => {
                hoveredProjectRef.current = hovering ? index : null;
              }}
              onSelect={() => setSelectedId(project.id)}
            />
          ))}

          {/* Restrained Right-Edge Stem Milestone Rail */}
          <div
            aria-label="Project petal progress"
            className="hidden xl:flex flex-col items-center gap-3 absolute right-5 top-1/2 -translate-y-1/2 z-40"
          >
            {projects.map((p, i) => {
              const isActive = activeMilestone >= i;
              const isCurrent = activeMilestone === i;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => scrollToMilestone(i)}
                  aria-label={`Scroll to ${p.title}`}
                  title={`${p.number} ${p.title}`}
                  className="group flex items-center gap-2 cursor-pointer"
                >
                  <span
                    className={`w-2 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "h-6 bg-[#ff6f97] shadow-[0_0_10px_rgba(255,111,151,0.85)]"
                        : isActive
                        ? "h-2 bg-[#d83a68]/80 group-hover:bg-[#ff8aa8]"
                        : "h-2 bg-white/20 group-hover:bg-white/45"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================== MOBILE & TABLET VERTICAL EXPERIENCE ===================== */}
      <div
        ref={mobileSectionRef}
        className="lg:hidden relative left-1/2 -translate-x-1/2 w-screen bg-[radial-gradient(ellipse_at_50%_18%,#26111a_0%,#111612_48%,#090a09_100%)] text-[#f7ebee]"
      >
        {/* Sticky Rose Header */}
        <div className="sticky top-0 h-[44svh] w-full overflow-hidden z-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(196,28,74,0.16)_0%,rgba(28,52,32,0.08)_46%,rgba(0,0,0,0)_74%)]"
          />
          {webglFailed ? (
            <FallbackRose progressRef={progressRef} />
          ) : (
            <RoseScene
              projectCount={projects.length}
              progressRef={progressRef}
              hoveredProjectRef={hoveredProjectRef}
              isMobile
              onWebGLUnavailable={() => setWebglFailed(true)}
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b0d0b] to-transparent" />
        </div>

        {/* Vertical Editorial Project Showcases overlapping gently as user scrolls */}
        <div className="relative z-10 -mt-14 px-4 sm:px-6 pb-20 max-w-2xl mx-auto">
          <div className="text-center mb-12 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#ff9bb5]/85 mb-2.5">
              My Projects
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#fff5f7] mb-2">
              &ldquo;Every idea begins as a seed.&rdquo;
            </h2>
            <p className="text-xs sm:text-sm text-[#e7d4da]/75">
              Scroll to watch them unfold.
            </p>
          </div>

          <div className="space-y-6">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  ease: [0.22, 1, 0.36, 1],
                  delay: idx === 0 ? 0 : 0.04,
                }}
              >
                <StaticProjectCard
                  project={project}
                  onSelect={() => setSelectedId(project.id)}
                />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-14 px-4">
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#fff5f7] mb-2">
              &ldquo;Different ideas. One growing journey.&rdquo;
            </h3>
            <p className="text-xs sm:text-sm text-[#e6d3d9]/70 leading-relaxed max-w-md mx-auto">
              Every project represents an experiment, a challenge, and another step forward.
            </p>
          </div>
        </div>
      </div>

      {/* ==================== PRESERVED 3D FLIP DETAIL MODAL ==================== */}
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
/* Scroll-Synchronized Editorial Petal Showcase Panel (Desktop)               */
/* -------------------------------------------------------------------------- */

function PetalShowcasePanel({
  project,
  index,
  scrollYProgress,
  slot,
  onHoverChange,
  onSelect,
}: {
  project: Project;
  index: number;
  scrollYProgress: MotionValue<number>;
  slot: (typeof PANEL_SLOTS)[number];
  onHoverChange: (hovering: boolean) => void;
  onSelect: () => void;
}) {
  const { start, end } = getProjectWindow(index);
  const span = Math.max(0.001, end - start);

  // Staggered sub-element reveal windows mapped to petal unfolding progress
  const panelOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.42, start + span * 0.72],
    [0, 1]
  );
  const panelY = useTransform(
    scrollYProgress,
    [start + span * 0.42, start + span * 0.85],
    [16, 0]
  );
  const numOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.45, start + span * 0.65],
    [0, 1]
  );
  const titleOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.54, start + span * 0.74],
    [0, 1]
  );
  const descOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.62, start + span * 0.82],
    [0, 1]
  );
  const tagsOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.7, start + span * 0.9],
    [0, 1]
  );
  const actionsOpacity = useTransform(
    scrollYProgress,
    [start + span * 0.78, start + span * 0.96],
    [0, 1]
  );
  const pointerEvents = useTransform(
    scrollYProgress,
    (v): "auto" | "none" => (v >= start + span * 0.58 ? "auto" : "none")
  );

  const visibleTags = project.tags.slice(0, slot.horizontal ? 4 : 3);

  return (
    <motion.article
      style={{ opacity: panelOpacity, y: panelY, pointerEvents }}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onClick={onSelect}
      className={`absolute z-30 ${slot.className} group cursor-pointer rounded-2xl border border-[#ffb3c6]/22 hover:border-[#ff7aa0]/55 bg-[#150c11]/72 backdrop-blur-xl shadow-[0_18px_46px_-16px_rgba(0,0,0,0.75)] hover:shadow-[0_22px_52px_-14px_rgba(196,28,74,0.38)] transition-[border-color,box-shadow] duration-300 overflow-hidden`}
    >
      {/* Delicate top crimson highlight vein */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#ff7aa0]/55 to-transparent"
      />

      <div
        className={`p-4 xl:p-5 ${
          slot.horizontal ? "flex items-center justify-between gap-5" : "flex flex-col gap-2.5"
        }`}
      >
        <div className={slot.horizontal ? "flex-1 min-w-0" : ""}>
          {/* 1. Number + Category */}
          <motion.div
            style={{ opacity: numOpacity }}
            className="flex items-center justify-between gap-2 mb-1.5"
          >
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#ff8aa8]">
              {project.number}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#e6cdd4]/55 truncate">
              {project.category}
            </span>
          </motion.div>

          {/* 2. Title */}
          <motion.h3
            style={{ opacity: titleOpacity }}
            className="font-serif text-xl xl:text-[22px] font-normal tracking-tight text-[#fff5f7] leading-snug mb-1 group-hover:text-[#ffd6e1] transition-colors"
          >
            {project.title}
          </motion.h3>

          {/* 3. Concise description */}
          <motion.p
            style={{ opacity: descOpacity }}
            className={`text-[12px] text-[#e5d2d8]/72 leading-relaxed ${
              slot.horizontal ? "line-clamp-2" : "line-clamp-2 xl:line-clamp-3"
            }`}
          >
            {project.shortDesc}
          </motion.p>
        </div>

        <div
          className={
            slot.horizontal
              ? "shrink-0 flex flex-col items-end gap-2.5 max-w-[230px]"
              : "space-y-2.5"
          }
        >
          {/* Schematic architectural preview motif + tags */}
          <motion.div
            style={{ opacity: tagsOpacity }}
            className="flex flex-wrap gap-1.5"
          >
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#ff7aa0]/10 text-[#ffc4d4] border border-[#ff7aa0]/20 whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </motion.div>

          {/* Action links */}
          <motion.div
            style={{ opacity: actionsOpacity }}
            className="flex items-center justify-between gap-3 pt-1.5 border-t border-white/8 w-full"
          >
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[#e5d2d8]/55 font-mono truncate">
              {project.previewIcon}
              <span className="hidden xl:inline">{project.previewLabel}</span>
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ffd4e0] hover:text-[#ff7aa0] transition-colors"
                >
                  Live
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {project.architecture && (
                <a
                  href={project.architecture}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ffd4e0] hover:text-[#ff7aa0] transition-colors"
                >
                  Arch
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ff8aa8] group-hover:translate-x-0.5 transition-transform">
                Explore
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.article>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile / Reduced-Motion Editorial Card                                     */
/* -------------------------------------------------------------------------- */

function StaticProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: () => void;
}) {
  return (
    <article
      onClick={onSelect}
      className="group relative cursor-pointer rounded-2xl border border-[#ffb3c6]/22 hover:border-[#ff7aa0]/55 bg-[#150c11]/82 backdrop-blur-xl p-5 shadow-[0_18px_42px_-16px_rgba(0,0,0,0.75)] transition-colors duration-300 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#ff7aa0]/50 to-transparent"
      />
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#ff8aa8]">
          {project.number}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#e6cdd4]/60">
          {project.category}
        </span>
      </div>

      <h3 className="font-serif text-2xl font-normal text-[#fff5f7] mb-2">
        {project.title}
      </h3>

      <p className="text-sm text-[#e5d2d8]/75 leading-relaxed mb-4">
        {project.shortDesc}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.tags.slice(0, 4).map((tag) => (
          <span
            key={tag}
            className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#ff7aa0]/10 text-[#ffc4d4] border border-[#ff7aa0]/20"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
        <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[#e5d2d8]/60">
          {project.previewIcon}
          {project.previewLabel}
        </span>
        <div className="flex items-center gap-3">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#ffd4e0] hover:text-[#ff7aa0]"
            >
              Live <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {project.architecture && (
            <a
              href={project.architecture}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#ffd4e0] hover:text-[#ff7aa0]"
            >
              Arch <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#ff8aa8]">
            Explore <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Preserved Project Detail Modal & 3D Architecture Flip Card                 */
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
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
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
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center p-2 bg-[#fff0f3] dark:bg-background/80 text-accent rounded-full hover:bg-accent hover:text-white transition-colors z-20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="p-5 sm:p-8 md:p-10 flex flex-col h-full">
                  <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 pr-12">
                    <div className="p-3 sm:p-4 bg-[#fff0f3] dark:bg-background/80 rounded-2xl border border-[#ffb3c6]/40 dark:border-accent/20 shrink-0">
                      {selectedProject.icon}
                    </div>
                    <div>
                      <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-accent/70 block mb-0.5">
                        {selectedProject.number} · {selectedProject.category}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                        {selectedProject.title}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-5 mb-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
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
                      transition={{ delay: 0.25 }}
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
                    transition={{ delay: 0.35 }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-[#ffb3c6]/30 dark:border-accent/20"
                  >
                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="min-h-[44px] flex items-center justify-center px-4 py-2 bg-[#fff0f3] dark:bg-background/80 text-accent font-bold rounded-full border border-accent/30 shadow-[0_0_15px_rgba(216,17,89,0.3)] hover:shadow-[0_0_25px_rgba(216,17,89,0.6)] hover:bg-accent hover:text-white transition-all duration-300 text-sm md:text-base w-full md:w-auto cursor-pointer"
                    >
                      View Tech Stack
                    </button>

                    <div className="flex gap-2 md:gap-3 items-center justify-end">
                      {selectedProject.architecture && (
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
                      )}

                      {(selectedProject.status || selectedProject.live) && (
                        <div className="flex items-center gap-2">
                          {selectedProject.status ? (
                            <>
                              <span className="text-[10px] md:text-xs font-bold text-accent uppercase tracking-wider bg-[#fff0f3] dark:bg-background/80 px-2 py-1 rounded-md border border-accent/20 whitespace-nowrap">
                                {selectedProject.status}
                              </span>
                              <button
                                type="button"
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
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      aria-label="Flip back to project overview"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center p-3 bg-accent text-white rounded-full shadow-[0_0_15px_rgba(216,17,89,0.5)] hover:shadow-[0_0_25px_rgba(216,17,89,0.8)] transition-all duration-300 cursor-pointer"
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
