import { useMemo } from "react";

interface Star {
  top: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
  pink: boolean;
}

/** Drifting pixel starfield background for atmosphere. */
export default function Starfield() {
  const stars = useMemo<Star[]>(() => {
    const out: Star[] = [];
    for (let i = 0; i < 46; i++) {
      out.push({
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() > 0.75 ? 3 : 2,
        delay: Math.random() * 8,
        duration: 4 + Math.random() * 6,
        opacity: 0.3 + Math.random() * 0.6,
        pink: Math.random() > 0.7,
      });
    }
    return out;
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="star animate-float-slow"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            background: s.pink ? "#ff2a6d" : "#fff",
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
            boxShadow: s.pink
              ? "0 0 4px #ff2a6d"
              : "0 0 4px rgba(255,255,255,0.8)",
          }}
        />
      ))}
    </div>
  );
}
