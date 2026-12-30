"use client";

import { useState } from "react";

type VideoIframeProps = React.IframeHTMLAttributes<HTMLIFrameElement>;

export default function VideoIframe({
  style,
  className = "",
  onLoad,
  ...props
}: VideoIframeProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={style}
    >
      <div
        className="absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none"
        style={{ backgroundColor: "var(--gray-100)", opacity: isLoading ? 1 : 0 }}
      />
      <iframe
        loading="lazy"
        {...props}
        className={`relative h-full w-full transition-opacity duration-300 ease-out motion-reduce:transition-none ${className}`}
        onLoad={(event) => {
          setIsLoading(false);
          onLoad?.(event);
        }}
        style={{
          ...style,
          opacity: isLoading ? 0 : 1,
          transform: "scale(1.02)",
          transformOrigin: "center center",
        }}
      />
    </div>
  );
}
