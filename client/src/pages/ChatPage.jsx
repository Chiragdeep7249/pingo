import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import socket from "../socket/socket";
import {
  setRooms, setMessages, addMessage, setTypingUsers,
  setOnlineUsers, addRoom, setActiveRoom as setActiveRoomRedux,
} from "../redux/slices/chatSlice";
import Sidebar from "../components/Sidebar";
import AppNavigation from "../components/AppNavigation";
import Header from "../components/Header";
import ChatBubble from "../components/ChatBubble";
import MessageInput from "../components/MessageInput";
import { FiZap } from "react-icons/fi";

// ── Typing indicator ───────────────────────────
const TypingIndicator = ({ users }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 8 }}
    className="flex items-center gap-2.5 ml-2 mb-2"
  >
    <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl rounded-bl-sm bg-[var(--bg-card)] border border-[var(--border-color)]">
      <div className="flex gap-1">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--pingo-accent)]" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--pingo-accent)]" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--pingo-accent)]" />
      </div>
    </div>
    <span className="text-xs text-[var(--text-muted)] font-medium">
      {users.join(", ")} {users.length === 1 ? "is" : "are"} typing
    </span>
  </motion.div>
);

// ── Message skeleton ───────────────────────────
const MessageSkeleton = () => (
  <div className="flex flex-col gap-4 p-6">
    {[{ own: false, w: "w-48" }, { own: true, w: "w-64" }, { own: false, w: "w-36" }, { own: true, w: "w-52" }].map((s, i) => (
      <div key={i} className={`flex ${s.own ? "justify-end" : "justify-start"} gap-3 items-end`}>
        {!s.own && <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />}
        <div className={`skeleton h-10 ${s.w} rounded-2xl ${s.own ? "rounded-br-sm" : "rounded-bl-sm"}`} />
      </div>
    ))}
  </div>
);

// ── Empty state ────────────────────────────────
const EmptyChatState = ({ roomName, isGroup }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex-1 flex flex-col items-center justify-center p-8 text-center"
  >
    <div className="w-20 h-20 rounded-3xl pingo-gradient flex items-center justify-center mb-6 shadow-2xl pingo-glow">
      <FiZap size={36} className="text-white" strokeWidth={2} />
    </div>
    <h3 className="text-xl font-bold text-[var(--text-main)] mb-2 font-['Space_Grotesk']">
      {isGroup ? `Welcome to ${roomName}!` : `Start chatting`}
    </h3>
    <p className="text-sm text-[var(--text-muted)] max-w-[260px] leading-relaxed">
      {isGroup
        ? "This is the beginning of this group. Say hello!"
        : `Send a message to kick things off.`}
    </p>
  </motion.div>
);

// ── Date divider ───────────────────────────────
const DateDivider = ({ date }) => (
  <div className="flex items-center gap-3 my-4 px-4">
    <div className="flex-1 h-px bg-[var(--border-color)]" />
    <span className="text-[11px] text-[var(--text-muted)] font-semibold px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)]">
      {date}
    </span>
    <div className="flex-1 h-px bg-[var(--border-color)]" />
  </div>
);

const ChatPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const { user, token } = useSelector((state) => state.auth);
  const { rooms, messages, typingUsers, onlineUsers } = useSelector((state) => state.chat);

  const [loading, setLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState(null);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
  };

  useEffect(() => { scrollToBottom(); }, [messages, typingUsers]);

  // Fetch rooms
  useEffect(() => {
    if (!token) { navigate("/"); return; }
    if (rooms.length === 0) {
      axios.get("/chatrooms").then(res => dispatch(setRooms(res.data))).catch(console.error);
    }
  }, [token, navigate, rooms.length, dispatch]);

  // Set active room
  useEffect(() => {
    if (rooms.length > 0 && roomId) {
      const room = rooms.find(r => r._id === roomId);
      if (room) {
        setActiveRoom(room);
        dispatch(setActiveRoomRedux(roomId));
      }
    }
  }, [rooms, roomId, dispatch]);

  // Fetch messages
  useEffect(() => {
    if (!token || !roomId) return;
    setLoading(true);
    axios.get(`/messages/${roomId}`)
      .then(res => dispatch(setMessages(res.data)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [roomId, token, dispatch]);

  // Socket
  useEffect(() => {
    if (!user || !roomId) return;
    socket.emit("userJoin", { username: user.username, userId: user.id });
    socket.emit("joinRoom", roomId);

    socket.on("receiveMessage", (msg) => dispatch(addMessage(msg)));
    socket.on("userTyping", (data) => dispatch(setTypingUsers(data)));
    socket.on("onlineUsers", (users) => dispatch(setOnlineUsers(users)));
    socket.on("newRoom", (room) => dispatch(addRoom(room)));

    return () => {
      socket.off("receiveMessage");
      socket.off("userTyping");
      socket.off("onlineUsers");
      socket.off("newRoom");
    };
  }, [roomId, user, dispatch]);

  const handleSendMessage = async (content) => {
    if (!content.trim()) return;
    socket.emit("typing", { room: roomId, isTyping: false, username: user.username });
    try {
      const res = await axios.post("/messages", { chatRoom: roomId, content });
      socket.emit("sendMessage", res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleTyping = () => {
    socket.emit("typing", { room: roomId, isTyping: true, username: user.username });
    clearTimeout(window.typingTimeout);
    window.typingTimeout = setTimeout(() => {
      socket.emit("typing", { room: roomId, isTyping: false, username: user.username });
    }, 2000);
  };

  // Resolve display info
  let displayName = activeRoom?.name;
  let displayAvatar = null;
  let isOnline = false;
  let lastSeen = null;

  if (activeRoom && !activeRoom.isGroup) {
    const otherUser = activeRoom.users?.find(u => u._id !== (user?.id || user?._id));
    if (otherUser) {
      displayName = otherUser.username;
      displayAvatar = otherUser.avatar;
      isOnline = onlineUsers.some(u => (u.userId || u.id)?.toString() === otherUser._id?.toString());
      lastSeen = otherUser.lastSeen;
    } else if (displayName?.startsWith("private-")) {
      displayName = "Chat";
    }
  }

  // Date grouping helper
  const getDateLabel = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-main)]">
      <AppNavigation />

      {/* Sidebar */}
      <div className={`${roomId ? "hidden md:block" : "block w-full md:w-auto"}`}>
        <Sidebar rooms={rooms} onJoinRoom={(id) => navigate(`/chat/${id}`)} activeRoomId={roomId} />
      </div>

      {/* Main chat area */}
      <div className={`flex-1 flex flex-col min-w-0 bg-[var(--bg-chat)] ${!roomId ? "hidden md:flex" : "flex"}`}>
        <Header
          roomName={displayName}
          onlineUsersCount={onlineUsers.length}
          roomAvatar={displayAvatar}
          isGroup={activeRoom?.isGroup}
          isOnline={isOnline}
          lastSeen={lastSeen}
        />

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto custom-scrollbar px-3 md:px-6 pt-4 flex flex-col"
        >
          {loading ? (
            <MessageSkeleton />
          ) : messages.length === 0 ? (
            <EmptyChatState roomName={displayName} isGroup={activeRoom?.isGroup} />
          ) : (
            <div className="flex flex-col flex-1 pb-2">
              {messages.map((msg, index) => {
                const isOwnMessage = msg.user._id === (user?.id || user?._id);
                const showDate =
                  index === 0 ||
                  getDateLabel(messages[index - 1].createdAt) !== getDateLabel(msg.createdAt);

                return (
                  <React.Fragment key={msg._id || index}>
                    {showDate && <DateDivider date={getDateLabel(msg.createdAt)} />}
                    <ChatBubble
                      message={msg}
                      isOwnMessage={isOwnMessage}
                      sender={msg.user}
                      isGroup={activeRoom?.isGroup}
                    />
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* Typing indicator */}
          <AnimatePresence>
            {typingUsers.length > 0 && (
              <TypingIndicator users={typingUsers} />
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} className="h-2" />
        </div>

        {/* Input */}
        <MessageInput
          onSendMessage={handleSendMessage}
          isTyping={typingUsers.length > 0}
          onTyping={handleTyping}
        />
      </div>
    </div>
  );
};

export default ChatPage;
