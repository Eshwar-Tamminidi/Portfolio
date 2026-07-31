import { motion } from "framer-motion";
import { useState } from "react";

interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  viewMode?: "default" | "icon";
  disabled?: boolean;
  className?: string;
}

export function LiquidMetalButton({
  label = "Submit",
  onClick,
  type = "button",
  viewMode = "default",
  disabled = false,
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      type={type}
      disabled={disabled}
      className="liquid-metal-btn"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      animate={{
        boxShadow: isHovered
          ? "0 0 32px rgba(99,102,241,0.45), 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.7)"
          : "0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.55)",
      }}
      transition={{ duration: 0.2 }}
    >
      <span className="liquid-metal-btn__shimmer" aria-hidden="true" />
      {viewMode === "default" && <span className="liquid-metal-btn__label">{label}</span>}
      {viewMode === "icon" && <span className="liquid-metal-btn__label">→</span>}
    </motion.button>
  );
}
