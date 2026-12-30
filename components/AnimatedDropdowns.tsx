import MediaPreview from "@/components/MediaPreview";

export type PreviewKey = "rho" | "browserbase" | "nyc" | "sf" | "contact";

const PREVIEW_LABELS: Record<PreviewKey, string> = {
  rho: "Rho preview",
  browserbase: "Browserbase preview",
  nyc: "NYC preview",
  sf: "SF preview",
  contact: "Contact Alex Phan",
};

const PREVIEWS = Object.keys(PREVIEW_LABELS) as PreviewKey[];

const PROFILE_LINKS = [
  { href: "https://linkedin.com/in/alexanderdphan", label: "LinkedIn" },
  { href: "https://x.com/alexdphan", label: "X" },
  {
    href: "https://alexdphan-github-io-alexander-phans-projects.vercel.app/projects",
    label: "Archive",
  },
];

function ContactLinks() {
  return (
    <div className="tray flex w-fit max-w-full flex-wrap items-center gap-0.5">
      <a href="mailto:alexphan0515@gmail.com" className="pill pill-primary">
        Email
      </a>
      {PROFILE_LINKS.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="pill"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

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
            {/* Inner padding keeps the raised shadow inside the clip. */}
            <div className="pt-7 pb-1">
              {preview === "contact" ? (
                <ContactLinks />
              ) : (
                <MediaPreview preview={preview} />
              )}
            </div>
          </div>
        </div>
      );
    }
  );
}
