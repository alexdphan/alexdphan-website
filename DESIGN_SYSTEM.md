# Design system

One size, one weight, two tones, one link style. Tokens live in `app/globals.css`.

- **Paper and ink.** Near-white paper with a trace of warmth, near-black ink, one muted tone. No accent colors.
- **Ink marks what matters.** On the home page the name, the opening line and anything you can press are ink; connecting words are muted.
- **Type.** Open Runde 400 at 15px everywhere. Do not add sizes or weights; use space and tone for hierarchy.
- **`text-link`.** A hairline underline that darkens on hover or while its preview is open.
- **`quiet-link`.** Lists of choices, profiles and footer links: muted, ink when hovered or selected.
- **One edge, one unit.** Everything starts on the same left edge. A line is 24px and so is every gap; 48px separates sections on longer pages.
- **No containers.** No cards, trays, borders or rounded corners. Images keep square edges and a faint outline.
- **Motion.** Previews open in 160ms and close in 150ms, with no bounce, and respect reduced motion.
- **Media.** Players mount only when a visitor opens a preview and unmount when it closes. Do not preload them on hover: the privacy page promises this.
