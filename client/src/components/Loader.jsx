import React from "react";
import { motion } from "framer-motion";
import { FiZap } from "react-icons/fi";

const Loader = ({ fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <motion.div
        animate={{
          boxShadow: [
            "0 0 16px rgba(59,130,246,0.3)",
            "0 0 32px rgba(59,130,246,0.6)",
            "0 0 16px rgba(59,130,246,0.3)",
          ],
          scale: [1, 1.05, 1],
        }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="w-14 h-14 rounded-2xl pingo-gradient flex items-center justify-center"
      >
        <FiZap size={26} className="text-white" strokeWidth={2.5} />
      </motion.div>

      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            className="w-1.5 h-1.5 rounded-full bg-[var(--pingo-accent)]"
          />
        ))}
      </div>

      <span className="text-[var(--text-muted)] text-xs font-semibold tracking-widest uppercase">
        Loading PINGO
      </span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[var(--bg-main)]">
        {content}
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center py-20">
      {content}
    </div>
  );
};

export default Loader;
