import React from "react";
import { motion } from "framer-motion";

const Avatar = ({ src, alt, size = "md", status, className = "", initials }) => {
  const sizes = {
    xs: "w-7 h-7 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-11 h-11 text-sm",
    xl: "w-14 h-14 text-base",
    "2xl": "w-20 h-20 text-xl",
  };

  const statusSizes = {
    xs: "w-2 h-2 border-[1.5px]",
    sm: "w-2.5 h-2.5 border-2",
    md: "w-3 h-3 border-2",
    lg: "w-3 h-3 border-2",
    xl: "w-3.5 h-3.5 border-2",
    "2xl": "w-4 h-4 border-2",
  };

  // Color seeds from username for consistent gradients
  const getGradient = (name = "") => {
    const gradients = [
      "from-blue-500 to-cyan-400",
      "from-violet-500 to-purple-400",
      "from-blue-600 to-indigo-400",
      "from-cyan-500 to-blue-400",
      "from-sky-500 to-blue-400",
      "from-indigo-500 to-blue-400",
    ];
    const idx = (name.charCodeAt(0) || 0) % gradients.length;
    return gradients[idx];
  };

  const isDefaultAvatar = src && src.includes("dicebear.com");
  const displayInitials = initials || (alt ? alt.substring(0, 2).toUpperCase() : "?");
  const gradient = getGradient(alt || "");

  return (
    <div className={`relative inline-block flex-shrink-0 ${className}`}>
      {src && !isDefaultAvatar ? (
        <img
          src={src}
          alt={alt || "Avatar"}
          className={`${sizes[size]} rounded-full object-cover ring-2 ring-[var(--border-color)]`}
        />
      ) : (
        <div
          className={`${sizes[size]} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold ring-2 ring-[var(--border-color)] select-none`}
        >
          {displayInitials}
        </div>
      )}

      {status && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-[var(--bg-main)] ${statusSizes[size]} ${
            status === "online"
              ? "bg-emerald-400 online-pulse"
              : status === "offline"
              ? "bg-slate-500"
              : status === "busy"
              ? "bg-red-500"
              : "bg-amber-400"
          }`}
        />
      )}
    </div>
  );
};

export default Avatar;
