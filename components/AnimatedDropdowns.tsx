import MediaPreview from "@/components/MediaPreview";

export type PreviewKey = "rho" | "browserbase" | "nyc" | "sf";

const PREVIEW_LABELS: Record<PreviewKey, string> = {
  rho: "Rho preview",
  browserbase: "Browserbase preview",
  nyc: "NYC preview",
  sf: "SF preview",
};

const PREVIEWS = Object.keys(PREVIEW_LABELS) as PreviewKey[];

export default function AnimatedDropdowns({
  activePreview,
  mountedPreviews,
}: {
  activePreview: PreviewKey | null;
  mountedPreviews: readonly PreviewKey[];
}) {
  return PREVIEWS.filter((preview) => mountedPreviews.includes(preview)).map(
    (preview) => {
      const isActive = activePreview === preview;

      return (
        <div
          id={`profile-preview-${preview}`}
          key={preview}
          className="disclosure w-full"
          data-open={isActive}
          role="region"
          aria-label={PREVIEW_LABELS[preview]}
          inert={!isActive}
        >
          <div>
            <div className="pt-6">
              <MediaPreview preview={preview} />
            </div>
          </div>
        </div>
      );
    }
  );
}
