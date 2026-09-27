import { useEffect, useRef, useState } from "react";

export default function InteractiveBackground() {
  const glowRef = useRef<HTMLDivElement>(null);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const rafId = useRef<number | null>(null);
  const mousePos = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const checkPref = () => {
      setAnimationsEnabled(localStorage.getItem("gravityrank_animations") !== "false");
    };
    checkPref();
    window.addEventListener("animations-pref-changed", checkPref);
    return () => window.removeEventListener("animations-pref-changed", checkPref);
  }, []);

  useEffect(() => {
    if (!animationsEnabled) return;

    let isRunning = true;

    const render = () => {
      if (glowRef.current && isRunning) {
        glowRef.current.style.transform = `translate3d(${mousePos.current.x - 250}px, ${mousePos.current.y - 250}px, 0)`;
      }
      rafId.current = requestAnimationFrame(render);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    rafId.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (rafId.current) cancelAnimationFrame(rafId.current);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [animationsEnabled]);

  if (!animationsEnabled) {
    return <div className="fixed inset-0 z-[-1] bg-slate-50 dark:bg-[#101211] transition-colors" />;
  }

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-[#101211] dark:via-[#101211] dark:to-[#171A18] transition-colors duration-300">
      {/* Premium dotted grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.12] dark:opacity-[0.05] text-slate-900 dark:text-white"
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Hardware-Accelerated Mouse Glow */}
      <div 
        ref={glowRef}
        className="absolute rounded-full pointer-events-none will-change-transform opacity-60 dark:opacity-40"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(99, 102, 241, 0.15) 35%, rgba(249, 115, 22, 0.05) 60%, transparent 75%)',
          width: '500px',
          height: '500px',
          left: 0,
          top: 0,
        }}
      />

      {/* Static Ambient Atmospheric Glows */}
      <div 
        className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/20 dark:bg-emerald-950/20 blur-3xl pointer-events-none"
      />
      <div 
        className="absolute top-40 right-0 w-[380px] h-[380px] rounded-full bg-emerald-300/20 dark:bg-emerald-900/15 blur-3xl pointer-events-none"
      />
      <div 
        className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full bg-orange-200/20 dark:bg-[#12241A]/30 blur-3xl pointer-events-none"
      />
    </div>
  );
}
