import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch, FiPlus, FiUsers, FiArchive, FiLock,
  FiArrowLeft, FiChevronRight, FiMessageCircle,
} from "react-icons/fi";
import { useSelector, useDispatch } from "react-redux";
import axios from "../api/axios";
import { updateRoom, setSidebarTab } from "../redux/slices/chatSlice";
import Avatar from "./Avatar";
import UserListModal from "./UserListModal";
import CreateGroupModal from "./CreateGroupModal";
import { format, isToday, isYesterday } from "date-fns";

// ── Time formatter ─────────────────────────────
const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "d MMM");
};

// ── Skeleton Loading Row ───────────────────────
const SkeletonRow = () => (
  <div className="flex items-center gap-3 p-3 rounded-2xl">
    <div className="skeleton w-11 h-11 rounded-full flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-3 w-28 rounded" />
      <div className="skeleton h-2.5 w-40 rounded" />
    </div>
    <div className="skeleton h-2.5 w-8 rounded" />
  </div>
);

const Sidebar = ({ rooms = [], onJoinRoom, activeRoomId }) => {
  const { user } = useSelector((state) => state.auth);
  const { activeTab, onlineUsers } = useSelector((state) => state.chat);
  const dispatch = useDispatch();

  const [isArchiveUnlocked, setIsArchiveUnlocked] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [archivePassword, setArchivePassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [archiveError, setArchiveError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserList, setShowUserList] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const currentUserId = (user?._id || user?.id)?.toString();

  const searchFilteredRooms = rooms.filter((room) => {
    const q = searchQuery.toLowerCase();
    const nameMatch = room.name?.toLowerCase().includes(q);
    const userMatch = !room.isGroup && room.users?.some(
      u => u._id?.toString() !== currentUserId && u.username?.toLowerCase().includes(q)
    );
    return nameMatch || userMatch;
  });

  const archivedRooms = searchFilteredRooms.filter(r =>
    (r.archivedBy || []).map(id => id.toString()).includes(currentUserId)
  );
  const unarchivedRooms = searchFilteredRooms.filter(r =>
    !(r.archivedBy || []).map(id => id.toString()).includes(currentUserId)
  );

  const getDisplayedRooms = () => {
    if (activeTab === "archive") return isArchiveUnlocked ? archivedRooms : [];
    if (activeTab === "groups") return unarchivedRooms.filter(r => r.isGroup);
    if (activeTab === "contacts") return unarchivedRooms.filter(r => !r.isGroup);
    return unarchivedRooms;
  };

  const displayedRooms = getDisplayedRooms();

  const handleToggleArchive = async (e, roomId) => {
    e.stopPropagation();
    try {
      const res = await axios.put(`/chatrooms/${roomId}/archive`);
      dispatch(updateRoom(res.data.room));
    } catch (error) {
      console.error("Archive toggle failed:", error);
    }
  };

  const handleUnlockArchive = async (e) => {
    e.preventDefault();
    setIsVerifying(true);
    setArchiveError("");
    try {
      const res = await axios.post("/auth/verify-password", { password: archivePassword });
      if (res.data.success) {
        setIsArchiveUnlocked(true);
        setShowUnlockModal(false);
        setArchivePassword("");
        dispatch(setSidebarTab("archive"));
      }
    } catch (err) {
      setArchiveError(err.response?.data?.message || "Invalid password");
    } finally {
      setIsVerifying(false);
    }
  };

  const sectionLabel = {
    archive: "Private Vault",
    groups: "Group Chats",
    contacts: "Direct Messages",
    all_chats: "All Conversations",
  }[activeTab];

  return (
    <div className="w-full md:w-[300px] lg:w-[320px] h-screen bg-[var(--bg-rooms-list)] border-r border-[var(--border-color)] flex flex-col flex-shrink-0 z-10 relative">
      <UserListModal isOpen={showUserList} onClose={() => setShowUserList(false)} onChatStarted={onJoinRoom} />
      <CreateGroupModal isOpen={showCreateGroup} onClose={() => setShowCreateGroup(false)} onGroupCreated={onJoinRoom} />

      {/* ── Vault Unlock Overlay ──────────────── */}
      <AnimatePresence>
        {showUnlockModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-[var(--bg-rooms-list)]/95 backdrop-blur-lg flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="w-20 h-20 rounded-3xl bg-[var(--pingo-accent)]/10 border border-[var(--pingo-accent)]/20 flex items-center justify-center mb-6"
            >
              <FiLock size={36} className="text-[var(--pingo-accent)]" />
            </motion.div>
            <h3 className="text-2xl font-black text-[var(--text-main)] mb-2 font-['Space_Grotesk']">Private Vault</h3>
            <p className="text-sm text-[var(--text-muted)] mb-8 max-w-[220px]">Verify your password to access archived conversations.</p>

            <form onSubmit={handleUnlockArchive} className="w-full space-y-3">
              <input
                type="password"
                placeholder="Enter your password"
                value={archivePassword}
                onChange={(e) => setArchivePassword(e.target.value)}
                className="w-full bg-[var(--bg-card)] border border-[var(--border-color)] focus:border-[var(--pingo-accent)] text-[var(--text-main)] rounded-2xl p-4 focus:ring-2 focus:ring-[var(--pingo-accent)]/20 outline-none text-center font-semibold tracking-widest placeholder:tracking-normal placeholder:font-normal transition-all"
                autoFocus
              />
              {archiveError && (
                <p className="text-red-400 text-xs font-semibold">{archiveError}</p>
              )}
              <button
                type="submit"
                disabled={isVerifying || !archivePassword}
                className="w-full pingo-gradient text-white py-3.5 rounded-2xl font-bold shadow-lg pingo-glow-sm disabled:opacity-50 hover:brightness-110 active:scale-95 transition-all"
              >
                {isVerifying ? "Verifying..." : "Unlock Vault"}
              </button>
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                className="text-[var(--text-muted)] text-sm hover:text-[var(--text-main)] transition-colors pt-2 w-full"
              >
                Go Back
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sidebar Header ────────────────────── */}
      <div className="px-4 pt-5 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {activeTab === "archive" && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => dispatch(setSidebarTab("all_chats"))}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)] transition-all"
              >
                <FiArrowLeft size={18} />
              </motion.button>
            )}
            <h2 className="text-xl font-black text-[var(--text-main)] font-['Space_Grotesk'] tracking-tight">
              {activeTab === "archive" ? "Vault" : "Messages"}
            </h2>
          </div>
          <div className="flex gap-1.5">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowCreateGroup(true)}
              className="w-8 h-8 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] flex items-center justify-center hover:border-[var(--pingo-accent)]/40 hover:text-[var(--pingo-accent)] transition-all"
              title="New Group"
            >
              <FiUsers size={15} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowUserList(true)}
              className="w-8 h-8 rounded-xl pingo-gradient text-white flex items-center justify-center shadow-md pingo-glow-sm hover:brightness-110 transition-all"
              title="New Chat"
            >
              <FiPlus size={16} strokeWidth={2.5} />
            </motion.button>
          </div>
        </div>

        {/* Search */}
        <div className="relative pingo-focus rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/30 transition-all">
          <FiSearch
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 text-sm py-2.5 pl-9 pr-4 focus:outline-none"
          />
        </div>
      </div>

      {/* ── Section label ─────────────────────── */}
      <div className="px-4 pb-2">
        <span className="text-[10px] font-black text-[var(--text-muted)]/40 uppercase tracking-[0.25em]">
          {sectionLabel}
        </span>
      </div>

      {/* ── Scrollable List ───────────────────── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-2 pb-20 md:pb-4 space-y-0.5">

        {/* Archived entry row */}
        {activeTab === "all_chats" && archivedRooms.length > 0 && (
          <motion.button
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => isArchiveUnlocked ? dispatch(setSidebarTab("archive")) : setShowUnlockModal(true)}
            className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[var(--pingo-accent)]/5 border border-[var(--pingo-accent)]/10 hover:bg-[var(--pingo-accent)]/10 transition-all mb-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--pingo-accent)]/10 flex items-center justify-center text-[var(--pingo-accent)] flex-shrink-0 group-hover:scale-110 transition-transform">
              <FiArchive size={18} />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-sm font-bold text-[var(--text-main)]">Archived</h4>
              <p className="text-[11px] text-[var(--text-muted)]">{archivedRooms.length} conversations</p>
            </div>
            <div className="flex items-center gap-1 text-[var(--text-muted)] group-hover:text-[var(--pingo-accent)] transition-colors">
              {!isArchiveUnlocked && <FiLock size={12} />}
              <FiChevronRight size={16} />
            </div>
          </motion.button>
        )}

        {/* Room list */}
        <AnimatePresence mode="popLayout">
          {displayedRooms.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 px-6 text-center"
            >
              <div className="w-16 h-16 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center mb-4">
                <FiMessageCircle size={28} className="text-[var(--text-muted)]/30" />
              </div>
              <p className="text-[var(--text-muted)] text-sm font-semibold mb-1">
                {activeTab === "archive" ? "Vault is empty" : "No conversations yet"}
              </p>
              <p className="text-[var(--text-muted)]/50 text-xs">
                {activeTab === "archive" ? "Archive a chat to see it here." : "Start a new chat to get going."}
              </p>
            </motion.div>
          ) : (
            displayedRooms.map((room) => {
              const isActive = room._id === activeRoomId;
              const isArchived = (room.archivedBy || []).map(id => id.toString()).includes(currentUserId);

              let displayName = room.name;
              let displayAvatar = null;
              let isOnline = false;

              if (!room.isGroup) {
                const otherUser = room.users?.find(u => u._id?.toString() !== currentUserId);
                if (otherUser) {
                  displayName = otherUser.username;
                  displayAvatar = otherUser.avatar;
                  isOnline = onlineUsers.some(u => (u.userId || u.id)?.toString() === otherUser._id?.toString());
                } else if (displayName?.startsWith("private-")) {
                  displayName = "Chat";
                }
              }

              const time = formatTime(room.lastMessage?.createdAt || room.updatedAt);
              const lastMsgContent = room.lastMessage?.content;
              const lastMsg = lastMsgContent
                ? (room.isGroup ? `${room.lastMessage.username || "Someone"}: ` : "") +
                  (lastMsgContent.length > 36 ? lastMsgContent.substring(0, 36) + "…" : lastMsgContent)
                : "Start a conversation";

              return (
                <motion.div
                  key={room._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => onJoinRoom(room._id)}
                  className={`group relative w-full flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 cursor-pointer select-none ${
                    isActive
                      ? "bg-[var(--pingo-accent)]/10 border border-[var(--pingo-accent)]/20 nav-active-glow"
                      : room.unreadCount > 0
                      ? "bg-[var(--pingo-accent)]/5 border border-[var(--pingo-accent)]/10 hover:bg-[var(--pingo-accent)]/8"
                      : "border border-transparent hover:bg-[var(--bg-card)] hover:border-[var(--border-color)]"
                  }`}
                >
                  {/* Avatar */}
                  <Avatar
                    src={displayAvatar}
                    alt={displayName}
                    size="md"
                    initials={displayName?.substring(0, 2).toUpperCase()}
                    status={!room.isGroup ? (isOnline ? "online" : null) : null}
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h3 className={`text-[13.5px] font-semibold truncate leading-tight ${
                        room.unreadCount > 0 ? "text-[var(--text-main)] font-bold" : isActive ? "text-[var(--pingo-accent)]" : "text-[var(--text-main)]"
                      }`}>
                        {displayName}
                      </h3>
                      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                        {room.unreadCount > 0 && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="min-w-[18px] h-[18px] rounded-full bg-[var(--pingo-accent)] text-white text-[10px] font-black flex items-center justify-center px-1 pingo-glow-sm"
                          >
                            {room.unreadCount > 99 ? "99+" : room.unreadCount}
                          </motion.span>
                        )}
                        <span className={`text-[11px] font-medium ${
                          room.unreadCount > 0 ? "text-[var(--pingo-accent)]" : "text-[var(--text-muted)]"
                        }`}>
                          {time}
                        </span>
                      </div>
                    </div>
                    <p className={`text-[12.5px] truncate leading-tight ${
                      room.unreadCount > 0 ? "text-[var(--text-main)] font-medium" : "text-[var(--text-muted)]"
                    }`}>
                      {lastMsg}
                    </p>
                  </div>

                  {/* Archive quick action */}
                  <motion.button
                    initial={{ opacity: 0 }}
                    whileHover={{ scale: 1.1 }}
                    onClick={(e) => handleToggleArchive(e, room._id)}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10 ${
                      isArchived
                        ? "bg-[var(--pingo-accent)] text-white"
                        : "bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:border-[var(--pingo-accent)]/30"
                    }`}
                    title={isArchived ? "Unarchive" : "Archive"}
                  >
                    <FiArchive size={14} />
                  </motion.button>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Sidebar;
