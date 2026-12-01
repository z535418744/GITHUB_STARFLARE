"use client";

import { motion } from "framer-motion";

export function HeatBar({
  value,
  max,
  accent = "ember",
}: {
  value: number;
  max: number;
  accent?: "ember" | "lava";
}) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  const gradient =
    accent === "ember"
      ? "linear-gradient(90deg, #7c2d12 0%, #ea580c 45%, #fbbf24 100%)"
      : "linear-gradient(90deg, #7f1d1d 0%, #dc2626 50%, #fb7185 100%)";

  return (
    <div className="heat-track" aria-hidden>
      <motion.div
        className="heat-fill"
        style={{ background: gradient }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(8, ratio * 100)}%` }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
