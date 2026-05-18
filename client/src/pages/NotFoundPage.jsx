import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiZap } from "react-icons/fi";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="h-screen w-full flex items-center justify-center pingo-animated-gradient relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px] orb-float pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] rounded-full bg-cyan-500/8 blur-[100px] orb-float-delay pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center px-6"
      >
        <div className="w-20 h-20 rounded-3xl pingo-gradient mx-auto mb-6 flex items-center justify-center pingo-glow">
          <FiZap size={36} className="text-white" />
        </div>
        <h1 className="text-8xl font-black text-white/10 mb-2 font-['Space_Grotesk'] select-none">404</h1>
        <h2 className="text-2xl font-bold text-white mb-3 font-['Space_Grotesk']">Page not found</h2>
        <p className="text-[var(--text-muted)] mb-8 text-sm">
          This page doesn't exist in the PINGO universe.
        </p>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/")}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl pingo-gradient text-white font-bold text-sm shadow-xl pingo-glow mx-auto hover:brightness-110 transition-all"
        >
          <FiArrowLeft size={16} />
          Back to PINGO
        </motion.button>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
