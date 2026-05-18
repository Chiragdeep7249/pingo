import React from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  FiMessageSquare,
  FiHash,
  FiUsers,
  FiLogOut,
  FiZap,
} from "react-icons/fi";
import { logout } from "../redux/slices/authSlice";
import { setSidebarTab } from "../redux/slices/chatSlice";
import Avatar from "./Avatar";

const AppNavigation = () => {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const dispatch = useDispatch();

  const { rooms, activeTab } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);

  const totalUnread = rooms?.reduce((sum, r) => sum + (r.unreadCount || 0), 0) || 0;
  const unreadGroups = rooms?.filter(r => r.isGroup).reduce((sum, r) => sum + (r.unreadCount || 0), 0) || 0;
  const unreadContacts = rooms?.filter(r => !r.isGroup).reduce((sum, r) => sum + (r.unreadCount || 0), 0) || 0;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const navItems = [
    { id: "all_chats", label: "Messages", icon: FiMessageSquare, badge: totalUnread },
    { id: "groups", label: "Groups", icon: FiHash, badge: unreadGroups },
    { id: "contacts", label: "People", icon: FiUsers, badge: unreadContacts },
  ];

  return (
    <>
      {/* ── Desktop Left Rail ─────────────────── */}
      <div className="w-[220px] md:w-[240px] h-screen bg-[var(--bg-app-nav)] border-r border-[var(--border-color)] flex-shrink-0 flex-col py-5 px-3 hidden md:flex">
        
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          onClick={() => navigate("/rooms")}
          className="flex items-center gap-3 px-3 py-2 mb-8 cursor-pointer rounded-2xl hover:bg-white/5 transition-all"
        >
          <div className="w-9 h-9 rounded-xl pingo-gradient flex items-center justify-center shadow-lg pingo-glow-sm flex-shrink-0">
            <FiZap size={18} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <span className="text-white font-black text-xl tracking-tight font-['Space_Grotesk']">
              PINGO
            </span>
            <div className="text-[10px] text-[var(--text-nav)] font-medium tracking-wider -mt-0.5">
              Conversations that click.
            </div>
          </div>
        </motion.div>

        {/* Nav items */}
        <div className="flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = item.id === activeTab;
            return (
              <motion.button
                key={item.id}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => dispatch(setSidebarTab(item.id))}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-[var(--pingo-accent)]/10 text-[var(--pingo-accent)] nav-active-glow border border-[var(--pingo-accent)]/20"
                    : "text-[var(--text-nav)] hover:bg-white/5 hover:text-[var(--text-main)] border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon
                    size={19}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={isActive ? "text-[var(--pingo-accent)]" : "group-hover:text-[var(--text-main)] transition-colors"}
                  />
                  <span className={`text-[13.5px] font-semibold ${isActive ? "text-[var(--pingo-accent)]" : ""}`}>
                    {item.label}
                  </span>
                </div>
                {item.badge > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`min-w-[20px] h-5 rounded-full flex items-center justify-center text-[11px] font-black px-1.5 ${
                      isActive
                        ? "bg-[var(--pingo-accent)] text-white"
                        : "bg-[var(--pingo-accent)] text-white"
                    }`}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Bottom: user + logout */}
        <div className="mt-auto pt-4 border-t border-[var(--border-color)] space-y-2">
          {/* User profile */}
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-[var(--border-color)]">
            <Avatar
              src={null}
              alt={user?.username}
              size="sm"
              initials={user?.username?.substring(0, 2).toUpperCase()}
              status="online"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-[var(--text-main)] truncate">{user?.username}</p>
              <p className="text-[11px] text-emerald-400 font-medium">Online</p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-[var(--text-nav)] hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group border border-transparent hover:border-red-500/10"
          >
            <FiLogOut size={18} />
            <span className="text-[13.5px] font-semibold">Sign Out</span>
          </motion.button>
        </div>
      </div>

      {/* ── Mobile Bottom Nav ─────────────────── */}
      <motion.div
        animate={{
          y: roomId ? 100 : 0,
          opacity: roomId ? 0 : 1,
        }}
        transition={{ duration: 0.25 }}
        className="md:hidden fixed bottom-0 left-0 right-0 h-[60px] bg-[var(--bg-app-nav)]/95 backdrop-blur-xl border-t border-[var(--border-color)] flex items-center justify-around px-6 z-[1000] safe-area-bottom"
      >
        {navItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              onClick={() => dispatch(setSidebarTab(item.id))}
              className={`relative flex flex-col items-center justify-center gap-1 px-3 py-1 transition-all duration-200 ${
                isActive ? "text-[var(--pingo-accent)]" : "text-[var(--text-nav)]"
              }`}
            >
              <motion.div
                animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </motion.div>
              <span className={`text-[9px] font-bold tracking-wide ${isActive ? "opacity-100" : "opacity-50"}`}>
                {item.label.split(" ")[0]}
              </span>
              {item.badge > 0 && (
                <div className="absolute -top-1 right-0 min-w-[16px] h-4 bg-[var(--pingo-accent)] text-white rounded-full flex items-center justify-center text-[9px] font-black border border-[var(--bg-app-nav)] px-1">
                  {item.badge}
                </div>
              )}
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[var(--pingo-accent)] rounded-full"
                />
              )}
            </button>
          );
        })}

        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center gap-1 px-3 py-1 text-red-400/60 hover:text-red-400 transition-colors"
        >
          <FiLogOut size={22} strokeWidth={2} />
          <span className="text-[9px] font-bold tracking-wide opacity-60">Exit</span>
        </button>
      </motion.div>
    </>
  );
};

export default AppNavigation;
