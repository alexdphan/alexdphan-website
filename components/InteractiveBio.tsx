"use client";

import { useEffect, useRef, useState } from "react";

import AnimatedDropdowns, {
  type PreviewKey,
} from "@/components/AnimatedDropdowns";

const PROFILE_LINKS = [
  { href: "https://linkedin.com/in/alexanderdphan", label: "LinkedIn" },
  { href: "https://x.com/alexdphan", label: "X" },
  {
    href: "https://alexdphan-github-io-alexander-phans-projects.vercel.app/projects",
    label: "Archive",
  },
];

// Slightly longer than the closing transition in globals.css.
const CLOSE_MS = 200;

export default function InteractiveBio() {
  const [activePreview, setActivePreview] = useState<PreviewKey | null>(null);
  const [mountedPreviews, setMountedPreviews] = useState<PreviewKey[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const dragOverlayRef = useRef<HTMLDivElement>(null);

  // Players exist only while open, so a closed preview stops streaming.
  useEffect(() => {
    const timer = window.setTimeout(
      () => setMountedPreviews(activePreview ? [activePreview] : []),
      CLOSE_MS
    );
    return () => window.clearTimeout(timer);
  }, [activePreview]);

  useEffect(() => {
    if (!activePreview) return;

    // Close on a tap or click outside, but not when a touch starts a scroll.
    let press: { x: number; y: number } | null = null;
    const startOutsidePress = (event: PointerEvent) => {
      press = rootRef.current?.contains(event.target as Node)
        ? null
        : { x: event.clientX, y: event.clientY };
    };
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!press) return;
      const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
      press = null;
      if (moved < 10) setActivePreview(null);
    };
    const cancelOutsidePress = () => {
      press = null;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const panel = document.getElementById(`profile-preview-${activePreview}`);
      if (panel?.contains(document.activeElement)) {
        rootRef.current
          ?.querySelector<HTMLElement>(`[aria-controls="${panel.id}"]`)
          ?.focus();
      }
      setActivePreview(null);
    };

    document.addEventListener("pointerdown", startOutsidePress);
    document.addEventListener("pointerup", closeOnOutsidePress);
    document.addEventListener("pointercancel", cancelOutsidePress);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", startOutsidePress);
      document.removeEventListener("pointerup", closeOnOutsidePress);
      document.removeEventListener("pointercancel", cancelOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [activePreview]);

  useEffect(() => {
    const drag = {
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      frame: 0,
    };

    const drawOverlay = () => {
      drag.frame = 0;
      const overlay = dragOverlayRef.current;
      if (!overlay || !drag.active) return;

      overlay.style.left = `${Math.min(drag.startX, drag.currentX)}px`;
      overlay.style.top = `${Math.min(drag.startY, drag.currentY)}px`;
      overlay.style.width = `${Math.abs(drag.currentX - drag.startX)}px`;
      overlay.style.height = `${Math.abs(drag.currentY - drag.startY)}px`;
    };

    const handlePointerDown = (event: PointerEvent) => {
      // Marquee selection is a mouse affordance; touch drags should scroll.
      if (!event.isPrimary || event.button !== 0) return;
      if (event.pointerType !== "mouse") return;

      const target = event.target as HTMLElement;
      const isInteractive =
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.tagName === "INPUT" ||
        Boolean(target.closest("button, a, input, iframe"));

      if (isInteractive) return;

      drag.active = true;
      drag.startX = event.clientX;
      drag.startY = event.clientY;
      drag.currentX = event.clientX;
      drag.currentY = event.clientY;
      document.body.classList.add("drag-select-active");

      if (dragOverlayRef.current) {
        dragOverlayRef.current.hidden = false;
      }
      target.setPointerCapture?.(event.pointerId);
      drawOverlay();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!event.isPrimary || !drag.active) return;

      drag.currentX = event.clientX;
      drag.currentY = event.clientY;
      if (!drag.frame) drag.frame = requestAnimationFrame(drawOverlay);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!event.isPrimary || !drag.active) return;

      drag.active = false;
      if (drag.frame) cancelAnimationFrame(drag.frame);
      drag.frame = 0;
      document.body.classList.remove("drag-select-active");
      if (dragOverlayRef.current) dragOverlayRef.current.hidden = true;
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerUp);

    return () => {
      if (drag.frame) cancelAnimationFrame(drag.frame);
      document.body.classList.remove("drag-select-active");
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  const togglePreview = (preview: PreviewKey) => {
    setMountedPreviews((current) =>
      current.includes(preview) ? current : [...current, preview]
    );
    setActivePreview((current) => (current === preview ? null : preview));
  };

  const previewButtonProps = (preview: PreviewKey) => ({
    "aria-controls": `profile-preview-${preview}`,
    "aria-expanded": activePreview === preview,
    onClick: () => togglePreview(preview),
  });

  return (
    <>
      <div ref={rootRef} className="flex w-full flex-col">
        <div className="flex w-full flex-col gap-6">
          <p className="text-body text-pretty">
            Pursuing opportunities elegantly simple, yet overlooked.
          </p>

          <p className="text-body text-pretty text-[var(--text-muted)]">
            Building{" "}
            <a
              href="https://gtm-work.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link whitespace-nowrap"
            >
              GTM Work
            </a>
            , AI agents for revenue teams.
          </p>

          <p className="text-body text-pretty text-[var(--text-muted)]">
            Angel investing &amp; growth advising on the side.
          </p>

          <p className="text-body text-pretty text-[var(--text-muted)]">
            Previously, growth engineer at{" "}
            <button
              type="button"
              className="inline-preview-trigger text-link touch-target"
              {...previewButtonProps("rho")}
            >
              Rho
            </button>{" "}
            and{" "}
            <button
              type="button"
              className="inline-preview-trigger text-link touch-target"
              {...previewButtonProps("browserbase")}
            >
              Browserbase
            </button>
            .
          </p>

          <p className="text-body text-pretty text-[var(--text-muted)]">
            <button
              type="button"
              className="inline-preview-trigger text-link touch-target"
              {...previewButtonProps("nyc")}
            >
              NYC
            </button>{" "}
            based,{" "}
            <button
              type="button"
              className="inline-preview-trigger text-link touch-target"
              {...previewButtonProps("sf")}
            >
              SF
            </button>{" "}
            frequent. Feel free to{" "}
            <a
              href="mailto:alexphan0515@gmail.com"
              className="text-link whitespace-nowrap"
            >
              reach out
            </a>{" "}
            if you’d like to chat.
          </p>
        </div>

        <AnimatedDropdowns
          activePreview={activePreview}
          mountedPreviews={mountedPreviews}
        />

        <nav aria-label="Profiles" className="mt-6 flex gap-6 text-body">
          {PROFILE_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-link touch-target"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <div
        ref={dragOverlayRef}
        hidden
        aria-hidden="true"
        className="pointer-events-none fixed z-[9999]"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--gray-900) 5%, transparent)",
          boxShadow:
            "0 0 0 0.5px color-mix(in srgb, var(--gray-900) 15%, transparent)",
        }}
      />
    </>
  );
}
