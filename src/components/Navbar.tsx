"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Linkedin, Mail, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [activeSection, setActiveSection] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-50% 0px -50% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Experience", href: "#experience" },
    { name: "Skills", href: "#skills", mobileOnly: true },
    { name: "Work", href: "#work" },
    { name: "Hackathons", href: "#hackathons" },
    { name: "Contributions", href: "#contributions" },
    { name: "Certifications", href: "#certifications" },
  ];

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut", delay: 3.5 }} // Delays navbar appearance until preloader finishes
      className="fixed top-3 sm:top-6 inset-x-0 z-50 flex flex-col items-center px-3 sm:px-6 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center justify-between w-full max-w-5xl px-4 sm:px-6 py-2 sm:py-3 bg-card/70 lg:bg-card/60 backdrop-blur-md border border-[#ffb3c6]/40 dark:border-accent/20 rounded-full shadow-[0_8px_30px_rgb(255,179,198,0.3)] dark:shadow-[0_8px_30px_rgba(255,128,171,0.1)]">
        {/* Logo */}
        <a
          href="#"
          className="text-xl font-bold tracking-tighter text-foreground drop-shadow-sm dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.2)] pl-1"
        >
          JM
          <span className="text-accent dark:drop-shadow-[0_0_8px_rgba(255,128,171,0.8)]">
            .
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-5 text-sm font-semibold">
          {navLinks
            .filter((link) => !link.mobileOnly)
            .map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`transition-colors duration-200 ${
                  activeSection === link.href.substring(1)
                    ? "text-accent drop-shadow-[0_0_8px_rgba(216,17,89,0.4)] dark:drop-shadow-[0_0_10px_rgba(255,128,171,0.8)]"
                    : "text-foreground/70 hover:text-accent dark:hover:drop-shadow-[0_0_5px_rgba(255,128,171,0.5)]"
                }`}
              >
                {link.name}
              </a>
            ))}
        </div>

        {/* Social Icons + Theme Toggle + Mobile Menu Toggle */}
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3.5">
          <a
            href="https://github.com/jalisa2106"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="min-w-[36px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] lg:min-w-0 lg:min-h-0 flex items-center justify-center text-foreground/70 hover:text-accent dark:hover:drop-shadow-[0_0_5px_rgba(255,128,171,0.5)] transition-colors"
          >
            <Github size={18} />
          </a>
          <a
            href="https://www.linkedin.com/in/jalisa-malik/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="min-w-[36px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] lg:min-w-0 lg:min-h-0 flex items-center justify-center text-foreground/70 hover:text-accent dark:hover:drop-shadow-[0_0_5px_rgba(255,128,171,0.5)] transition-colors"
          >
            <Linkedin size={18} />
          </a>
          <a
            href="mailto:jalisamalik21@email.com"
            aria-label="Email"
            className="min-w-[36px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] lg:min-w-0 lg:min-h-0 flex items-center justify-center text-foreground/70 hover:text-accent dark:hover:drop-shadow-[0_0_5px_rgba(255,128,171,0.5)] transition-colors"
          >
            <Mail size={18} />
          </a>

          <div className="pl-1 sm:pl-1.5">
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] flex items-center justify-center rounded-full text-foreground/80 hover:text-accent hover:bg-[#fff0f3] dark:hover:bg-accent/15 transition-colors"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pointer-events-auto lg:hidden mt-2.5 w-full max-w-md rounded-3xl bg-card/95 backdrop-blur-xl border border-[#ffb3c6]/45 dark:border-accent/25 shadow-[0_20px_45px_-12px_rgba(216,17,89,0.25)] dark:shadow-[0_20px_45px_-12px_rgba(0,0,0,0.6)] p-3"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.substring(1);
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] px-4 rounded-2xl flex items-center text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-[#fff0f3] dark:bg-accent/15 text-accent"
                        : "text-foreground/80 hover:text-accent hover:bg-[#fff0f3]/60 dark:hover:bg-accent/10"
                    }`}
                  >
                    {link.name}
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
