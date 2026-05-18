import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft, FiMoreVertical, FiPhone, FiVideo, FiInfo } from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";
import Avatar from "./Avatar";
import { logout } from "../redux/slices/authSlice";

const Header = ({ roomName, onlineUsersCount, roomAvatar, isGroup, isOnline, lastSeen }) => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { roomId } = useParams();
  const dispatch = useDispatch();

  const statusText = isGroup
    ? `${onlineUsersCount} online`
    : isOnline
    ? "Active now"
    : lastSeen
    ? `Last seen ${formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}`
    : "Offline";

  return (
    <div className="h-[64px] border-b border-[var(--border-color)] px-4 flex items-center justify-between flex-shrink-0 bg-[var(--bg-chat)]/95 backdrop-blur-md z-10">
      {/* Left: back + room info */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile back */}
        {roomId && (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/rooms")}
            className="md:hidden p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)] transition-all flex-shrink-0"
          >
            <FiArrowLeft size={20} />
          </motion.button>
        )}

        {roomName && (
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <Avatar
                src={roomAvatar}
                alt={roomName}
                size="md"
                initials={roomName?.substring(0, 2).toUpperCase()}
                status={!isGroup ? (isOnline ? "online" : "offline") : null}
              />
              {isGroup && (
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--pingo-accent)] flex items-center justify-center">
                  <span className="text-[8px] text-white font-bold">G</span>
                </div>
              )}
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-[var(--text-main)] text-[15px] truncate leading-tight">
                  {roomName}
                </h2>
                {isGroup && (
                  <span className="flex-shrink-0 px-1.5 py-0.5 bg-[var(--pingo-accent)]/10 text-[var(--pingo-accent)] text-[9px] font-bold rounded tracking-wider uppercase border border-[var(--pingo-accent)]/20">
                    Group
                  </span>
                )}
              </div>
              <span className={`text-[12px] font-medium leading-none mt-0.5 ${
                isOnline && !isGroup ? "text-emerald-400" : "text-[var(--text-muted)]"
              }`}>
                {statusText}
              </span>
            </div>
          </div>
        )}

        {!roomName && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl pingo-gradient flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-sm tracking-tight">P</span>
            </div>
            <span className="text-[var(--text-main)] font-semibold text-[15px] hidden md:block">
              Select a conversation
            </span>
          </div>
        )}
      </div>

      {/* Right: actions + user */}
      <div className="flex items-center gap-2">
        {roomName && (
          <div className="hidden sm:flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)] transition-all"
              title="Voice call (coming soon)"
            >
              <FiPhone size={18} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)] transition-all"
              title="Video call (coming soon)"
            >
              <FiVideo size={18} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)] transition-all"
              title="Info"
            >
              <FiInfo size={18} />
            </motion.button>
          </div>
        )}

        <div className="w-px h-6 bg-[var(--border-color)] mx-1 hidden sm:block" />

        {/* User chip */}
        <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] cursor-default group hover:border-[var(--pingo-accent)]/30 transition-all">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest leading-none">You</span>
            <span className="text-[13px] font-bold text-[var(--text-main)] leading-tight">{user?.username}</span>
          </div>
          <Avatar
            src={null}
            alt={user?.username}
            size="sm"
            initials={user?.username?.substring(0, 2).toUpperCase()}
            status="online"
          />
        </div>
      </div>
    </div>
  );
};

export default Header;
