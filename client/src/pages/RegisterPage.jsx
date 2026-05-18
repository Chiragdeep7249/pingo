import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiLock, FiEye, FiEyeOff, FiCheck, FiZap, FiArrowRight } from "react-icons/fi";
import { registerSuccess, setError } from "../redux/slices/authSlice";

const PasswordStrength = ({ password }) => {
  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Number", ok: /\d/.test(password) },
    { label: "Letter", ok: /[a-zA-Z]/.test(password) },
  ];
  return (
    <div className="flex gap-2 mt-2">
      {checks.map((c) => (
        <div key={c.label} className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg transition-all ${
          c.ok
            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
            : "bg-[var(--bg-card)] text-[var(--text-muted)]/60 border border-[var(--border-color)]"
        }`}>
          {c.ok && <FiCheck size={9} strokeWidth={3} />}
          {c.label}
        </div>
      ))}
    </div>
  );
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({ username: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setErrorLocal] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorLocal("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorLocal("Passwords don't match.");
      return;
    }
    if (formData.password.length < 6) {
      setErrorLocal("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/auth/register", {
        username: formData.username,
        password: formData.password,
      });
      dispatch(registerSuccess({ user: res.data.user }));
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed. Please try again.";
      setErrorLocal(msg);
      dispatch(setError(msg));
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = formData.username && formData.password && formData.confirmPassword && !loading;

  return (
    <div className="h-screen w-full flex overflow-hidden pingo-animated-gradient relative">
      {/* Ambient orbs */}
      <div className="absolute top-[-15%] right-[-10%] w-[55%] h-[55%] rounded-full bg-blue-600/10 blur-[120px] orb-float pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-5%] w-[50%] h-[50%] rounded-full bg-cyan-500/8 blur-[100px] orb-float-delay pointer-events-none" />

      {/* ── Left Branding Panel (desktop) ─── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col items-center justify-center relative p-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0.7, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            className="w-24 h-24 rounded-[28px] pingo-gradient mx-auto mb-8 flex items-center justify-center shadow-2xl pingo-glow"
          >
            <FiZap size={48} className="text-white" strokeWidth={2.5} />
          </motion.div>

          <h1 className="text-6xl font-black text-white mb-4 tracking-tighter font-['Space_Grotesk'] pingo-text-glow">
            Join PINGO
          </h1>
          <p className="text-lg text-white/50 font-medium leading-relaxed">
            Be part of the next generation of communication.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3 text-left">
            {[
              { icon: "⚡", title: "Real-time", desc: "Instant delivery" },
              { icon: "🔐", title: "Secure", desc: "JWT protected" },
              { icon: "👥", title: "Groups", desc: "Build communities" },
              { icon: "🗃️", title: "Vault", desc: "Private archive" },
            ].map((f) => (
              <div key={f.title} className="p-3 rounded-2xl bg-white/5 border border-white/8 backdrop-blur-sm">
                <span className="text-xl">{f.icon}</span>
                <p className="text-white/80 font-bold text-sm mt-1">{f.title}</p>
                <p className="text-white/30 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Right Form Panel ──────────────── */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-6 md:p-12 relative">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl pingo-gradient flex items-center justify-center pingo-glow-sm">
              <FiZap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white font-['Space_Grotesk'] tracking-tight">PINGO</span>
          </div>

          <div className="mb-7">
            <h2 className="text-3xl font-black text-white mb-2 font-['Space_Grotesk'] tracking-tight">
              Create account
            </h2>
            <p className="text-[var(--text-muted)] text-sm">
              Set up your PINGO identity in seconds.
            </p>
          </div>

          {/* Glass card */}
          <div className="glass-card rounded-3xl p-7 space-y-4">
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Username</label>
                <div className="relative pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all">
                  <FiUser size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                  <input
                    name="username"
                    type="text"
                    required
                    minLength={3}
                    autoFocus
                    placeholder="choose_a_username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 pl-11 pr-4 text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Password</label>
                <div className="relative pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all">
                  <FiLock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 pl-11 pr-12 text-sm font-medium focus:outline-none"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {formData.password && <PasswordStrength password={formData.password} />}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Confirm Password</label>
                <div className={`relative pingo-focus rounded-2xl bg-[var(--bg-card)] border transition-all ${
                  formData.confirmPassword && formData.password !== formData.confirmPassword
                    ? "border-red-500/40 hover:border-red-500/60"
                    : formData.confirmPassword && formData.password === formData.confirmPassword
                    ? "border-emerald-500/40"
                    : "border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40"
                }`}>
                  <FiLock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                  <input
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    required
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 pl-11 pr-12 text-sm font-medium focus:outline-none"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {formData.confirmPassword && formData.password === formData.confirmPassword && (
                      <FiCheck size={14} className="text-emerald-400" strokeWidth={3} />
                    )}
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
                      {showConfirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20"
                  >
                    <span className="text-red-400 text-xs font-semibold">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.button
                whileHover={canSubmit ? { scale: 1.02 } : {}}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={!canSubmit}
                className={`w-full py-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 mt-2 ${
                  canSubmit
                    ? "pingo-gradient text-white shadow-xl pingo-glow hover:brightness-110"
                    : "bg-[var(--bg-card)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                }`}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Create Account <FiArrowRight size={16} /></>
                )}
              </motion.button>
            </form>

            <div className="text-center pt-1">
              <p className="text-[var(--text-muted)] text-xs">
                Already on PINGO?{" "}
                <Link to="/" className="text-[var(--pingo-accent)] hover:text-[var(--pingo-cyan)] font-bold transition-colors ml-0.5">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
