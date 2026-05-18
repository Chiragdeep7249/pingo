import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { FiCheck } from "react-icons/fi";
import Avatar from "./Avatar";

const ChatBubble = ({ message, isOwnMessage, sender, isGroup }) => {
  const timeStr = format(new Date(message.createdAt || Date.now()), "HH:mm");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={`flex w-full mb-3 group ${isOwnMessage ? "justify-end" : "justify-start"}`}
    >
      <div className={`flex max-w-[80%] md:max-w-[68%] items-end gap-2.5 ${isOwnMessage ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar */}
        {!isOwnMessage && (
          <div className="flex-shrink-0 mb-1">
            <Avatar
              src={sender?.avatar}
              alt={sender?.username}
              size="sm"
              initials={sender?.username?.substring(0, 2).toUpperCase()}
            />
          </div>
        )}

        <div className={`flex flex-col gap-1 ${isOwnMessage ? "items-end" : "items-start"}`}>
          {/* Sender name for group chats */}
          {!isOwnMessage && isGroup && (
            <span className="text-[11px] font-semibold text-[var(--pingo-accent)] px-1 ml-1">
              {sender?.username}
            </span>
          )}

          {/* Bubble */}
          <div
            className={`relative px-4 py-2.5 max-w-full ${
              isOwnMessage
                ? "bubble-own bg-[var(--pingo-accent)] text-white"
                : "bubble-other bg-[var(--bg-card)] text-[var(--text-main)] border border-[var(--border-color)]"
            }`}
          >
            <p className={`text-[14.5px] leading-[1.6] whitespace-pre-wrap break-words ${
              isOwnMessage ? "text-white" : "text-[var(--text-main)]"
            }`}>
              {message.content}
            </p>

            {/* Timestamp + read receipt */}
            <div className={`flex items-center gap-1 mt-1.5 ${isOwnMessage ? "justify-end" : "justify-start"}`}>
              <span className={`text-[10px] font-medium ${
                isOwnMessage ? "text-blue-100" : "text-[var(--text-muted)]"
              }`}>
                {timeStr}
              </span>
              {isOwnMessage && (
                <div className="flex -space-x-[5px]">
                  <FiCheck size={11} className="text-blue-200" strokeWidth={3} />
                  <FiCheck size={11} className="text-blue-200" strokeWidth={3} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Own avatar */}
        {isOwnMessage && (
          <div className="flex-shrink-0 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Avatar
              src={sender?.avatar}
              alt={sender?.username}
              size="sm"
              initials={sender?.username?.substring(0, 2).toUpperCase()}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatBubble;
