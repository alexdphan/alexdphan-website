"use client";

import { useState } from "react";

type VideoIframeProps = React.IframeHTMLAttributes<HTMLIFrameElement> & {
  poster: string;
};

/** Shows the video's own still until the player is ready, then fades it in. */
export default function VideoIframe({
  poster,
  className = "",
  style,
  onLoad,
  ...props
}: VideoIframeProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div
      className={`relative overflow-hidden bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url("${poster}")` }}
    >
      <iframe
        {...props}
        className="h-full w-full transition-opacity duration-150 ease-out motion-reduce:transition-none"
        onLoad={(event) => {
          setIsLoading(false);
          onLoad?.(event);
        }}
        style={{ ...style, opacity: isLoading ? 0 : 1 }}
      />
    </div>
  );
}
