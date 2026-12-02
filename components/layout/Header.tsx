"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

type ThemeChoice = "light" | "dark" | "system";

const THEME_CYCLE: ThemeChoice[] = ["light", "dark", "system"];

function resolveDark(choice: ThemeChoice) {
  if (choice === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return choice === "dark";
}

function applyTheme(choice: ThemeChoice, animate = true) {
  const root = document.documentElement;
  const dark = resolveDark(choice);
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  if (!animate) return;
  /* Brief global colour transition so the swap eases instead of snapping. */
  root.classList.add("theme-transition");
  window.setTimeout(() => root.classList.remove("theme-transition"), 320);
}

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [isDark, setIsDark] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("mygrafix-theme");
    const choice: ThemeChoice =
      stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    applyTheme(choice, false);
    const dark = resolveDark(choice);
    /* Deferred so the toggle label syncs after mount without a state
       update during the effect body (and without a theme flash). */
    window.setTimeout(() => {
      setTheme(choice);
      setIsDark(dark);
    }, 0);
  }, []);

  /* Follow the OS while the visitor has not made a manual choice. */
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyTheme("system");
      setIsDark(mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const cycleTheme = () => {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length];
    setTheme(next);
    setIsDark(resolveDark(next));
    window.localStorage.setItem("mygrafix-theme", next);
    applyTheme(next);
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: EASE.out }}
        className={cn(
          /* Pill bar retained — large radius is the correct treatment for
             primary navigation. Elevation whisper-level, never cast. */
          "fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-[1060px] -translate-x-1/2 rounded-full border transition-all duration-300",
          isScrolled
            ? "border-border bg-background/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl"
            : "border-transparent bg-background/60 backdrop-blur-xl"
        )}
      >
        <nav className="mx-auto">
          <div className="flex h-14 items-center justify-between px-4">
            {/* Logo */}
            <Link
              href="/"
              onClick={(event) => {
                if (pathname === "/") {
                  event.preventDefault();
                  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
                }
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 transition-opacity hover:opacity-70"
            >
              <Image
                src="/logo.png"
                alt="My Grafix Media"
                width={32}
                height={32}
                className="h-8 w-8"
                priority
              />
              <span className="text-[15px] font-semibold tracking-[-0.02em]">
                My Grafix Media
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative rounded-full px-3 py-2 text-sm transition-colors duration-200",
                      isActive ? "text-foreground" : "text-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                    {/* Inactive links get a hairline that travels in on hover. */}
                    {!isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2.5 -bottom-0.5 h-px origin-left scale-x-0 bg-border transition-transform duration-200 ease-out group-hover:scale-x-100"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        initial={false}
                        layoutId="header-active-page"
                        className="absolute inset-x-2.5 -bottom-0.5 h-px bg-accent-brand"
                        transition={{
                          layout: {
                            duration: reduce ? 0 : 0.32,
                            ease: EASE.out,
                          },
                          opacity: { duration: reduce ? 0 : 0.12 },
                        }}
                      />
                    )}
                  </Link>
                );
              })}
              <div className="mx-2 h-5 w-px bg-border" aria-hidden="true" />
              <ThemeToggle choice={theme} isDark={isDark} onCycle={cycleTheme} />
              <div className="ml-2">
                <Button href="/contact" size="default" className="!rounded-full">
                  Get a Quote
                </Button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden flex h-10 w-10 flex-col items-center justify-center gap-1.5"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              <motion.span
                animate={isMobileMenuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                className="h-px w-5 bg-foreground transition-all"
              />
              <motion.span
                animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="h-px w-5 bg-foreground transition-all"
              />
              <motion.span
                animate={isMobileMenuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                className="h-px w-5 bg-foreground transition-all"
              />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden"
            />

            {/* Menu Panel — floating card anchored below the header bar */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE.out }}
              className="fixed left-4 right-4 top-[4.75rem] z-40 mx-auto max-w-[1060px] overflow-hidden rounded-[24px] border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(0,0,0,0.2)] md:hidden"
            >
              <nav className="px-6 pb-6 pt-2">
                {navItems.map((item, index) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between border-b border-border py-4 text-lg font-medium transition-colors",
                          isActive ? "text-foreground" : "text-muted hover:text-foreground"
                        )}
                      >
                        {item.label}
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-accent-brand" aria-hidden="true" />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navItems.length * 0.05 }}
                  className="border-b border-border py-2"
                >
                  <ThemeToggle choice={theme} isDark={isDark} onCycle={cycleTheme} mobile />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (navItems.length + 1) * 0.05 }}
                  className="pt-6"
                >
                  <Button
                    href="/contact"
                    size="large"
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Get a Quote
                  </Button>
                </motion.div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

const THEME_META: Record<ThemeChoice, { icon: string; label: string }> = {
  light: { icon: "☀", label: "Light" },
  dark: { icon: "☾", label: "Dark" },
  system: { icon: "◐", label: "System" },
};

function ThemeToggle({
  choice,
  isDark,
  onCycle,
  mobile = false,
}: {
  choice: ThemeChoice;
  isDark: boolean;
  onCycle: () => void;
  mobile?: boolean;
}) {
  const meta = THEME_META[choice];
  const next = THEME_META[THEME_CYCLE[(THEME_CYCLE.indexOf(choice) + 1) % THEME_CYCLE.length]];
  const icon = choice === "system" ? (isDark ? "☾" : "☀") : meta.icon;

  return (
    <button
      type="button"
      onClick={onCycle}
      aria-label={`Theme: ${meta.label}. Switch to ${next.label}.`}
      title={`Theme: ${meta.label}`}
      className={cn(
        "mono-label inline-flex items-center gap-2 rounded-full text-muted hairline transition-colors duration-200 hover:text-foreground hover:hairline-strong",
        mobile ? "w-full justify-between px-3 py-2.5" : "px-2.5 py-1.5"
      )}
    >
      <span aria-hidden="true" className="text-[13px] leading-none">
        {icon}
      </span>
      <span>{meta.label}</span>
    </button>
  );
}
