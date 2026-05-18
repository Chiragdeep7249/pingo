import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiLock, FiEye, FiEyeOff, FiZap, FiArrowRight } from "react-icons/fi";
import { loginSuccess, setError } from "../redux/slices/authSlice";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setErrorLocal] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorLocal("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorLocal("");
    try {
      const res = await axios.post("/auth/login", formData);
      dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
      navigate("/rooms");
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid credentials. Please try again.";
      setErrorLocal(msg);
      dispatch(setError(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden pingo-animated-gradient relative">
      {/* Ambient orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px] orb-float pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] rounded-full bg-cyan-500/8 blur-[100px] orb-float-delay pointer-events-none" />
      <div className="absolute top-[30%] right-[20%] w-[30%] h-[30%] rounded-full bg-violet-600/6 blur-[80px] pointer-events-none" />

      {/* ── Left Branding Panel (desktop) ─── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center relative p-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-md"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-[28px] pingo-gradient mx-auto mb-8 flex items-center justify-center shadow-2xl pingo-glow"
          >
            <FiZap size={48} className="text-white" strokeWidth={2.5} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="text-7xl font-black text-white mb-4 tracking-tighter font-['Space_Grotesk'] pingo-text-glow"
          >
            PINGO
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-white/50 font-medium leading-relaxed mb-10"
          >
            Conversations that click.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-2 justify-center"
          >
            {["Real-time", "Private Vault", "Group Chats", "Encrypted"].map((f, i) => (
              <span
                key={f}
                className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/50 text-xs font-semibold backdrop-blur-sm"
              >
                {f}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom stat pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="absolute bottom-12 flex gap-4"
        >
          {[["⚡", "Real-time"], ["🔒", "Secure"], ["🌐", "Always On"]].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/8 backdrop-blur-sm">
              <span className="text-sm">{icon}</span>
              <span className="text-xs text-white/50 font-semibold">{label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Right Form Panel ──────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 relative">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl pingo-gradient flex items-center justify-center shadow-lg pingo-glow-sm">
              <FiZap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white font-['Space_Grotesk'] tracking-tight">PINGO</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-black text-white mb-2 font-['Space_Grotesk'] tracking-tight">
              Welcome back
            </h2>
            <p className="text-[var(--text-muted)] text-sm font-medium">
              Sign in to continue your conversations.
            </p>
          </div>

          {/* Glass card */}
          <div className="glass-card rounded-3xl p-7 space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Username
                </label>
                <div className="relative pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all">
                  <FiUser size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                  <input
                    name="username"
                    type="text"
                    required
                    autoFocus
                    placeholder="your_username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 pl-11 pr-4 text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Password
                </label>
                <div className="relative pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all">
                  <FiLock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 pl-11 pr-12 text-sm font-medium focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                  >
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20"
                  >
                    <span className="text-red-400 text-xs font-semibold">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.button
                whileHover={!loading ? { scale: 1.02, brightness: 1.1 } : {}}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={loading || !formData.username || !formData.password}
                className={`w-full py-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 mt-2 ${
                  !loading && formData.username && formData.password
                    ? "pingo-gradient text-white shadow-xl pingo-glow hover:brightness-110"
                    : "bg-[var(--bg-card)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                }`}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Sign In <FiArrowRight size={16} /></>
                )}
              </motion.button>
            </form>

            <div className="text-center pt-1">
              <p className="text-[var(--text-muted)] text-xs">
                New to PINGO?{" "}
                <Link
                  to="/register"
                  className="text-[var(--pingo-accent)] hover:text-[var(--pingo-cyan)] font-bold transition-colors ml-0.5"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
