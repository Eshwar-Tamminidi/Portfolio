import { motion } from "framer-motion";
import type { CSSProperties } from "react";

interface ElegantShapeProps {
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
  style?: CSSProperties;
  floatDuration?: number;
  floatY?: number;
}

function ElegantShape({
  delay = 0,
  width = 400,
  height = 110,
  rotate = 0,
  gradient = "linear-gradient(135deg, rgba(99,102,241,0.22), rgba(168,85,247,0.08))",
  style = {},
  floatDuration = 10,
  floatY = 18,
}: ElegantShapeProps) {
  const isMobile = typeof window !== 'undefined' && (window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches);

  return (
    <motion.div
      initial={{ opacity: 0, y: -120, rotate: rotate - 14 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{
        duration: isMobile ? 0.8 : 2.6,
        delay: isMobile ? delay * 0.5 : delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.4 },
      }}
      style={{ position: "absolute", ...style }}
    >
      <motion.div
        animate={isMobile ? {} : { y: [0, floatY, 0] }}
        transition={
          isMobile
            ? {}
            : {
                duration: floatDuration,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        style={{
          width,
          height,
          borderRadius: 56,
          background: gradient,
          border: "1px solid rgba(255,255,255,0.10)",
          transform: `rotate(${rotate}deg)`,
          boxShadow: isMobile ? "none" : "0 0 80px rgba(99,102,241,0.07)",
        }}
      />
    </motion.div>
  );
}

interface HeroGeometricProps {
  badge?: string;
  title1?: string;
  title2?: string;
}

export function HeroGeometric({ badge, title1, title2 }: HeroGeometricProps) {
  void badge; void title1; void title2;
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {/* Central glow orb */}
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%)",
          filter: "blur(50px)",
        }}
      />
      <ElegantShape delay={0.25} width={620} height={140} rotate={-38}
        gradient="linear-gradient(135deg, rgba(99,102,241,0.28), rgba(168,85,247,0.09))"
        style={{ top: "-55px", left: "-100px" }} floatDuration={11} floatY={20} />
      <ElegantShape delay={0.45} width={520} height={125} rotate={32}
        gradient="linear-gradient(135deg, rgba(168,85,247,0.22), rgba(99,102,241,0.07))"
        style={{ top: "50px", right: "-80px" }} floatDuration={13} floatY={15} />
      <ElegantShape delay={0.35} width={420} height={100} rotate={-22}
        gradient="linear-gradient(135deg, rgba(59,130,246,0.22), rgba(99,102,241,0.07))"
        style={{ bottom: "28%", right: "-30px" }} floatDuration={9} floatY={12} />
      <ElegantShape delay={0.6} width={360} height={90} rotate={18}
        gradient="linear-gradient(135deg, rgba(168,85,247,0.2), rgba(59,130,246,0.07))"
        style={{ bottom: "20%", left: "-40px" }} floatDuration={14} floatY={22} />
      <ElegantShape delay={0.8} width={220} height={58} rotate={-52}
        gradient="linear-gradient(135deg, rgba(99,102,241,0.32), rgba(168,85,247,0.12))"
        style={{ top: "30%", right: "10%" }} floatDuration={7} floatY={10} />
    </div>
  );
}
