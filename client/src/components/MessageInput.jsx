import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSend, FiSmile, FiPaperclip, FiMic } from "react-icons/fi";
import EmojiPicker from "emoji-picker-react";

const MessageInput = ({ onSendMessage, isTyping, onTyping }) => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const inputRef = useRef(null);
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    setMessage(e.target.value);
    if (onTyping) onTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
      setShowEmojiPicker(false);
      inputRef.current?.focus();
    }
  };

  const onEmojiClick = (emojiObject) => {
    setMessage((prev) => prev + emojiObject.emoji);
    inputRef.current?.focus();
  };

  const hasText = message.trim().length > 0;

  return (
    <div className="relative px-3 md:px-5 py-3 md:py-4 border-t border-[var(--border-color)] bg-[var(--bg-chat)]">
      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojiPicker && (
          <motion.div
            ref={emojiPickerRef}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute bottom-full mb-3 left-4 z-50 shadow-2xl rounded-2xl overflow-hidden ring-1 ring-[var(--border-color)]"
          >
            <EmojiPicker
              onEmojiClick={onEmojiClick}
              theme="dark"
              autoFocusSearch={false}
              searchPlaceHolder="Search emoji..."
              height={380}
              width={320}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input form */}
      <form onSubmit={handleSend} className="flex items-end gap-2">
        {/* Left actions */}
        <div className="flex items-center gap-1 mb-0.5">
          <motion.button
            whileTap={{ scale: 0.88 }}
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className={`p-2.5 rounded-xl transition-all ${
              showEmojiPicker
                ? "bg-[var(--pingo-accent)]/15 text-[var(--pingo-accent)]"
                : "text-[var(--text-muted)] hover:text-[var(--pingo-accent)] hover:bg-[var(--bg-card)]"
            }`}
          >
            <FiSmile size={20} />
          </motion.button>
        </div>

        {/* Text Input */}
        <div className="flex-1 relative pingo-focus rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--pingo-accent)]/40 transition-all">
          <textarea
            ref={inputRef}
            rows={1}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="w-full bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)]/60 focus:outline-none resize-none px-4 py-3 text-[14.5px] leading-relaxed max-h-36 custom-scrollbar"
            style={{ lineHeight: "1.5" }}
          />
        </div>

        {/* Send button */}
        <AnimatePresence mode="wait">
          <motion.button
            key={hasText ? "send" : "mic"}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.15 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            type={hasText ? "submit" : "button"}
            className={`flex-shrink-0 mb-0.5 w-11 h-11 flex items-center justify-center rounded-2xl transition-all ${
              hasText
                ? "pingo-gradient pingo-glow-sm text-white shadow-lg"
                : "bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-color)]"
            }`}
          >
            {hasText ? <FiSend size={18} className="ml-0.5 -mt-0.5" /> : <FiMic size={18} />}
          </motion.button>
        </AnimatePresence>
      </form>
    </div>
  );
};

export default MessageInput;
