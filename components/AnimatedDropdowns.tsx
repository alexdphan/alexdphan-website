import MediaPreview from "@/components/MediaPreview";

export type PreviewKey = "rho" | "browserbase" | "nyc" | "sf" | "contact";
type MediaPreviewKey = Exclude<PreviewKey, "contact">;

const PREVIEWS: PreviewKey[] = [
  "rho",
  "browserbase",
  "nyc",
  "sf",
  "contact",
];

function previewLabel(preview: PreviewKey) {
  if (preview === "contact") return "Contact Alex Phan";
  if (preview === "browserbase") return "Browserbase preview";
  if (preview === "rho") return "Rho preview";
  return `${preview.toUpperCase()} preview`;
}

function ContactLinks() {
  return (
    <div className="relative w-full">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border border-[var(--image-outline)] p-3">
        <a
          href="mailto:alexphan0515@gmail.com"
          className="touch-target text-caption font-medium hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: "var(--text-primary)" }}
        >
          Email
        </a>
        <a
          href="https://linkedin.com/in/alexanderdphan"
          target="_blank"
          rel="noopener noreferrer"
          className="touch-target text-caption font-medium hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: "var(--text-primary)" }}
        >
          LinkedIn
        </a>
        <a
          href="https://x.com/alexdphan"
          target="_blank"
          rel="noopener noreferrer"
          className="touch-target text-caption font-medium hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: "var(--text-primary)" }}
        >
          X
        </a>
        <a
          href="https://alexdphan-github-io-alexander-phans-projects.vercel.app/projects"
          target="_blank"
          rel="noopener noreferrer"
          className="touch-target text-caption font-medium hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: "var(--text-primary)" }}
        >
          Archive
        </a>
      </div>
    </div>
  );
}

export default function AnimatedDropdowns({
  activePreview,
  preparedPreviews,
}: {
  activePreview: PreviewKey | null;
  preparedPreviews: readonly PreviewKey[];
}) {
  return (
    <>
      {PREVIEWS.map((preview) => {
        if (!preparedPreviews.includes(preview)) return null;

        const isContact = preview === "contact";
        const isActive = activePreview === preview;
        return (
          <div
            id={`profile-preview-${preview}`}
            key={preview}
            className="disclosure w-full"
            data-open={isActive}
            role="region"
            aria-hidden={!isActive}
            aria-label={previewLabel(preview)}
            inert={!isActive}
          >
            <div className="disclosure-content">
              <div className="pt-6">
                {isContact ? (
                  <ContactLinks />
                ) : (
                  <MediaPreview preview={preview as MediaPreviewKey} />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
