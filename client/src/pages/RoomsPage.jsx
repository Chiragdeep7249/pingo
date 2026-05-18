import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiZap, FiMessageSquare, FiUsers, FiHash } from "react-icons/fi";
import { setRooms, addRoom, addMessage, setOnlineUsers } from "../redux/slices/chatSlice";
import socket from "../socket/socket";
import Sidebar from "../components/Sidebar";
import AppNavigation from "../components/AppNavigation";
import Header from "../components/Header";
import Loader from "../components/Loader";

// ── Stats bar ──────────────────────────────────
const StatsBar = ({ rooms, onlineUsers }) => {
  const totalRooms = rooms.length;
  const groupRooms = rooms.filter(r => r.isGroup).length;
  const directChats = totalRooms - groupRooms;
  const stats = [
    { icon: FiMessageSquare, label: "Conversations", value: totalRooms },
    { icon: FiUsers, label: "Online now", value: onlineUsers.length },
    { icon: FiHash, label: "Groups", value: groupRooms },
  ];
  return (
    <div className="flex items-center gap-4 mt-6">
      {stats.map((s, i) => (
        <React.Fragment key={s.label}>
          <div className="flex items-center gap-2">
            <s.icon size={14} className="text-[var(--pingo-accent)]" />
            <span className="text-[var(--text-main)] font-bold text-sm">{s.value}</span>
            <span className="text-[var(--text-muted)] text-xs">{s.label}</span>
          </div>
          {i < stats.length - 1 && <div className="w-px h-4 bg-[var(--border-color)]" />}
        </React.Fragment>
      ))}
    </div>
  );
};

const RoomsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);
  const { rooms, onlineUsers } = useSelector((state) => state.chat);

  const [roomName, setRoomName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setErrorLocal] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchRooms = async () => {
    try {
      const res = await axios.get("/chatrooms");
      dispatch(setRooms(res.data));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) { navigate("/"); return; }
    fetchRooms();
  }, [token, navigate]);

  useEffect(() => {
    if (!user) return;
    socket.emit("userJoin", { username: user.username, userId: user.id || user._id });
    socket.on("newRoom", (room) => dispatch(addRoom(room)));
    socket.on("receiveMessage", (msg) => dispatch(addMessage(msg)));
    socket.on("onlineUsers", (users) => dispatch(setOnlineUsers(users)));
    return () => {
      socket.off("newRoom");
      socket.off("receiveMessage");
      socket.off("onlineUsers");
    };
  }, [user, dispatch]);

  const createRoom = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) { setErrorLocal("Room name is required"); return; }
    setCreating(true);
    setErrorLocal("");
    try {
      const res = await axios.post("/chatrooms", { name: roomName });
      const newRoom = res.data.room;
      if (newRoom) {
        dispatch(addRoom(newRoom));
        socket.emit("createRoom", newRoom);
      }
      setRoomName("");
      setShowCreateModal(false);
    } catch (err) {
      setErrorLocal(err.response?.data?.message || "Failed to create room");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-main)]">
      <AppNavigation />

      <div className="block w-full md:w-auto">
        <Sidebar rooms={rooms} onJoinRoom={(id) => navigate(`/chat/${id}`)} activeRoomId={null} />
      </div>

      {/* Main welcome area */}
      <div className="hidden md:flex flex-1 flex-col min-w-0">
        <Header roomName="" onlineUsersCount={onlineUsers.length} roomAvatar={null} isGroup={false} isOnline={false} />

        <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
          {/* Background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-600/5 blur-[80px] pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative text-center max-w-md"
          >
            {/* Logo mark */}
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 20px rgba(59,130,246,0.2)",
                  "0 0 40px rgba(59,130,246,0.4)",
                  "0 0 20px rgba(59,130,246,0.2)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-24 h-24 rounded-[28px] pingo-gradient mx-auto mb-8 flex items-center justify-center"
            >
              <FiZap size={44} className="text-white" strokeWidth={2} />
            </motion.div>

            <h1 className="text-4xl font-black text-[var(--text-main)] mb-3 font-['Space_Grotesk'] tracking-tight">
              Welcome to{" "}
              <span className="pingo-gradient-text">PINGO</span>
            </h1>
            <p className="text-[var(--text-muted)] text-base mb-8 leading-relaxed">
              Select a conversation from the sidebar, or start a new one.
            </p>

            <StatsBar rooms={rooms} onlineUsers={onlineUsers} />

            <div className="flex gap-3 mt-8 justify-center">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl pingo-gradient text-white font-bold text-sm shadow-xl pingo-glow hover:brightness-110 transition-all"
              >
                <FiPlus size={18} strokeWidth={2.5} />
                New Room
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setShowCreateModal(false); setErrorLocal(""); setRoomName(""); }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 60, opacity: 0, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-full sm:max-w-md bg-[var(--bg-rooms-list)] sm:rounded-3xl rounded-t-3xl shadow-2xl border border-[var(--border-color)] overflow-hidden"
            >
              <form onSubmit={createRoom}>
                <div className="px-6 pt-6 pb-5 border-b border-[var(--border-color)]">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-9 h-9 rounded-xl pingo-gradient flex items-center justify-center pingo-glow-sm">
                      <FiHash size={16} className="text-white" />
                    </div>
                    <h2 className="text-[17px] font-bold text-[var(--text-main)] font-['Space_Grotesk']">
                      Create New Room
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] ml-12">
                    Give it a name and start connecting.
                  </p>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                      Room Name
                    </label>
                    <div className="pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all flex items-center gap-3 px-4">
                      <FiHash size={15} className="text-[var(--text-muted)] flex-shrink-0" />
                      <input
                        type="text"
                        required
                        autoFocus
                        placeholder="e.g. Weekend Plans, Work Updates..."
                        value={roomName}
                        onChange={(e) => { setRoomName(e.target.value); setErrorLocal(""); }}
                        className="flex-1 bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/50 py-3.5 text-sm font-medium focus:outline-none"
                      />
                    </div>
                    {error && <p className="text-red-400 text-xs font-semibold pl-1">{error}</p>}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setShowCreateModal(false); setErrorLocal(""); setRoomName(""); }}
                      className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-[var(--text-muted)] bg-[var(--bg-card)] border border-[var(--border-color)] hover:text-[var(--text-main)] transition-all"
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      whileHover={!creating && roomName.trim() ? { scale: 1.02 } : {}}
                      whileTap={{ scale: 0.97 }}
                      disabled={creating || !roomName.trim()}
                      className={`flex-1 py-3.5 rounded-2xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 ${
                        !creating && roomName.trim()
                          ? "pingo-gradient pingo-glow-sm hover:brightness-110 shadow-lg"
                          : "bg-[var(--bg-card)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                      }`}
                    >
                      {creating ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <FiZap size={15} />
                          Create Room
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoomsPage;
