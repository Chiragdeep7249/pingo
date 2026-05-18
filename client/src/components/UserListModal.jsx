import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiSearch, FiUserPlus, FiZap } from "react-icons/fi";
import axios from "../api/axios";
import { useSelector, useDispatch } from "react-redux";
import { addRoom } from "../redux/slices/chatSlice";
import Avatar from "./Avatar";
import socket from "../socket/socket";

const UserListModal = ({ isOpen, onClose, onChatStarted }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { token } = useSelector((state) => state.auth);
  const { onlineUsers } = useSelector((state) => state.chat);
  const dispatch = useDispatch();

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      axios.get("/chatrooms/users")
        .then(res => setUsers(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, token]);

  const startPrivateChat = async (recipientId) => {
    if (startingChat) return;
    setStartingChat(recipientId);
    try {
      const res = await axios.post("/chatrooms/private", { recipientId });
      const newRoom = res.data.room;
      if (newRoom) {
        dispatch(addRoom(newRoom));
        socket.emit("createRoom", newRoom);
        onChatStarted(newRoom._id);
        onClose();
      }
    } catch (error) {
      console.error("Failed to start chat:", error);
    } finally {
      setStartingChat(null);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full sm:max-w-md bg-[var(--bg-rooms-list)] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden border border-[var(--border-color)]"
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-[var(--border-color)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl pingo-gradient flex items-center justify-center shadow-md pingo-glow-sm">
                  <FiUserPlus size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--text-main)] font-['Space_Grotesk']">New Chat</h2>
                  <p className="text-[11px] text-[var(--text-muted)]">{users.length} people on PINGO</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)] transition-all"
              >
                <FiX size={18} />
              </motion.button>
            </div>

            {/* Search */}
            <div className="px-4 py-3">
              <div className="relative pingo-focus rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search people..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full bg-transparent text-sm text-[var(--text-main)] py-2.5 pl-9 pr-4 focus:outline-none placeholder-[var(--text-muted)]/50"
                />
              </div>
            </div>

            {/* User list */}
            <div className="max-h-[380px] overflow-y-auto px-3 pb-5 custom-scrollbar space-y-0.5">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-2xl">
                    <div className="skeleton w-11 h-11 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-24 rounded" />
                      <div className="skeleton h-2.5 w-14 rounded" />
                    </div>
                  </div>
                ))
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-16 px-6">
                  <div className="w-16 h-16 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🔍</span>
                  </div>
                  <h3 className="text-[var(--text-main)] font-bold mb-1">
                    {searchQuery ? "No results" : "No users yet"}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {searchQuery
                      ? `No one matches "${searchQuery}"`
                      : "You're the only PINGO user right now. Invite your friends!"}
                  </p>
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isOnline = onlineUsers.some(o => (o.userId || o.id)?.toString() === u._id?.toString());
                  const isLoading = startingChat === u._id;

                  return (
                    <motion.button
                      key={u._id}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => startPrivateChat(u._id)}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-[var(--bg-card)] hover:border-[var(--border-color)] border border-transparent transition-all text-left group"
                    >
                      <Avatar
                        src={u.avatar}
                        alt={u.username}
                        size="md"
                        initials={u.username.substring(0, 2).toUpperCase()}
                        status={isOnline ? "online" : "offline"}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-[13.5px] text-[var(--text-main)] group-hover:text-[var(--pingo-accent)] transition-colors truncate">
                          {u.username}
                        </h4>
                        <p className={`text-xs font-medium ${isOnline ? "text-emerald-400" : "text-[var(--text-muted)]"}`}>
                          {isOnline ? "Active now" : "Offline"}
                        </p>
                      </div>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ${
                        isLoading
                          ? "bg-[var(--pingo-accent)] text-white"
                          : "bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-hover:text-[var(--pingo-accent)] group-hover:border-[var(--pingo-accent)]/30"
                      }`}>
                        {isLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <FiZap size={15} />
                        )}
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UserListModal;
