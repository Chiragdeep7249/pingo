import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiCheck, FiUsers, FiHash } from "react-icons/fi";
import axios from "../api/axios";
import { useSelector, useDispatch } from "react-redux";
import { addRoom } from "../redux/slices/chatSlice";
import Avatar from "./Avatar";
import socket from "../socket/socket";

const CreateGroupModal = ({ isOpen, onClose, onGroupCreated }) => {
  const [groupName, setGroupName] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { token, user: currentUser } = useSelector((state) => state.auth);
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

  const toggleUser = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || selectedUsers.length === 0) return;
    setSubmitting(true);
    try {
      const res = await axios.post("/chatrooms", {
        name: groupName,
        users: [...selectedUsers, (currentUser.id || currentUser._id)],
      });
      const newRoom = res.data.room;
      if (newRoom) {
        dispatch(addRoom(newRoom));
        socket.emit("createRoom", newRoom);
        onGroupCreated(newRoom._id);
        onClose();
        setGroupName("");
        setSelectedUsers([]);
      }
    } catch (error) {
      console.error("Group creation failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const canCreate = groupName.trim().length > 0 && selectedUsers.length > 0 && !submitting;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full sm:max-w-md bg-[var(--bg-rooms-list)] sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden border border-[var(--border-color)]"
          >
            <form onSubmit={handleCreateGroup}>
              {/* Header */}
              <div className="px-5 pt-5 pb-4 border-b border-[var(--border-color)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl pingo-gradient flex items-center justify-center shadow-md pingo-glow-sm">
                    <FiHash size={16} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-[16px] font-bold text-[var(--text-main)] font-['Space_Grotesk']">New Group</h2>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {selectedUsers.length > 0
                        ? `${selectedUsers.length} member${selectedUsers.length > 1 ? "s" : ""} selected`
                        : "Select members to add"}
                    </p>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)] transition-all"
                >
                  <FiX size={18} />
                </motion.button>
              </div>

              {/* Group name input */}
              <div className="px-5 pt-4 pb-3">
                <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Group Name
                </label>
                <div className="pingo-focus rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/30 transition-all flex items-center gap-3 px-4">
                  <FiHash size={15} className="text-[var(--text-muted)] flex-shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Design Team, Weekend Plans..."
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    autoFocus
                    className="flex-1 bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3 text-sm focus:outline-none font-medium"
                  />
                </div>
              </div>

              {/* Selected avatars */}
              <AnimatePresence>
                {selectedUsers.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-3 flex gap-2 overflow-x-auto custom-scrollbar"
                  >
                    {selectedUsers.map(uid => {
                      const u = users.find(x => x._id === uid);
                      if (!u) return null;
                      return (
                        <motion.div
                          key={uid}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="flex flex-col items-center gap-1 flex-shrink-0"
                        >
                          <div className="relative">
                            <Avatar src={u.avatar} alt={u.username} size="sm" initials={u.username.substring(0, 2).toUpperCase()} />
                            <button
                              type="button"
                              onClick={() => toggleUser(uid)}
                              className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--pingo-accent)] rounded-full flex items-center justify-center"
                            >
                              <FiX size={8} className="text-white" />
                            </button>
                          </div>
                          <span className="text-[10px] text-[var(--text-muted)] max-w-[40px] truncate">{u.username}</span>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Member list */}
              <div className="px-3 pb-4">
                <div className="px-2 pb-2">
                  <span className="text-[10px] font-black text-[var(--text-muted)]/40 uppercase tracking-[0.25em]">
                    Add Members
                  </span>
                </div>
                <div className="max-h-[220px] overflow-y-auto custom-scrollbar space-y-0.5">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-2xl">
                        <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
                        <div className="skeleton h-3 w-28 rounded flex-1" />
                      </div>
                    ))
                  ) : users.length === 0 ? (
                    <div className="text-center py-10 px-4">
                      <p className="text-sm text-[var(--text-muted)]">No other users found.</p>
                    </div>
                  ) : (
                    users.map((u) => {
                      const isSelected = selectedUsers.includes(u._id);
                      return (
                        <motion.button
                          key={u._id}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => toggleUser(u._id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left border ${
                            isSelected
                              ? "bg-[var(--pingo-accent)]/10 border-[var(--pingo-accent)]/25"
                              : "border-transparent hover:bg-[var(--bg-card)] hover:border-[var(--border-color)]"
                          }`}
                        >
                          <Avatar src={u.avatar} alt={u.username} size="sm" initials={u.username.substring(0, 2).toUpperCase()} />
                          <span className={`flex-1 font-medium text-[13.5px] ${
                            isSelected ? "text-[var(--pingo-accent)]" : "text-[var(--text-main)]"
                          }`}>
                            {u.username}
                          </span>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            isSelected
                              ? "bg-[var(--pingo-accent)] border-[var(--pingo-accent)]"
                              : "border-[var(--border-color)]"
                          }`}>
                            {isSelected && <FiCheck size={10} className="text-white" strokeWidth={3} />}
                          </div>
                        </motion.button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Footer actions */}
              <div className="px-5 pb-5 pt-3 border-t border-[var(--border-color)] flex gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onClose}
                  className="flex-1 py-3 rounded-2xl text-sm font-bold text-[var(--text-muted)] bg-[var(--bg-card)] border border-[var(--border-color)] hover:text-[var(--text-main)] transition-all"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={canCreate ? { scale: 1.02 } : {}}
                  whileTap={canCreate ? { scale: 0.97 } : {}}
                  disabled={!canCreate}
                  className={`flex-1 py-3 rounded-2xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 ${
                    canCreate
                      ? "pingo-gradient shadow-lg pingo-glow-sm hover:brightness-110"
                      : "bg-[var(--bg-card)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                  }`}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <FiUsers size={15} />
                      Create Group
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreateGroupModal;
