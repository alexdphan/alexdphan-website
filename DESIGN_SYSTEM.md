# Design system

The GTM Work look, reduced to what a one-page personal site needs. Tokens live in `app/globals.css`.

## Principles

- **Neutral first.** Surfaces and text have zero chroma. Page, tray and raised are the only three surfaces.
- **One neon per place.** Rho is clover, Browserbase orange, NYC blue, SF magenta, contact violet. Neon appears as a 2px underline at rest and a soft wash on hover or when open. Never use it for body text or large fills.
- **Weight makes hierarchy.** Open Runde 400 to read, 600 to lead. No other weights are shipped, so do not use `font-medium`.
- **No lines or boxes.** Separate with space and surface tone.

## Type

| Class | Size | Weight | Use |
| --- | --- | --- | --- |
| `text-display` | 28 to 36px | 600 | Home statement |
| `text-title` | 28px | 600 | Page titles |
| `text-heading` | 16px | 600 | Name, section headings |
| `text-body` | 16px | 400 | Prose |
| `text-caption` | 14px | 400 | Labels, footer links |

## Components

- `inline-preview-trigger`: words in the bio that open a preview. Set `--neon`.
- `text-link`: every other link in prose.
- `tray`: 16px radius shell with one raised 10px surface inside.
- `pill`: actions and choices inside a tray. `pill-primary` for the single main action.
- `disclosure`: opens in 160ms, closes in 150ms, no bounce. Respects reduced motion.

## Media

Players mount only when a visitor opens a preview and unmount when it closes. Do not preload them on hover: the privacy page promises this.
