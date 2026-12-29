import { SITE_ORIGIN } from "./agent-content";

type MediaRange = {
  type: string;
  subtype: string;
  quality: number;
  index: number;
};

const NON_NEGOTIABLE_PATHS = new Set([
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
]);

function parseAccept(header: string): MediaRange[] {
  return header
    .split(",")
    .map((entry, index) => {
      const [rawMediaType, ...rawParameters] = entry
        .trim()
        .toLowerCase()
        .split(";");
      const [type, subtype] = rawMediaType.trim().split("/");
      const qualityParameter = rawParameters.find(
        (parameter) => parameter.trim().split("=")[0] === "q"
      );
      const parsedQuality = qualityParameter
        ? Number(qualityParameter.split("=")[1])
        : 1;

      return {
        type,
        subtype,
        quality: Number.isFinite(parsedQuality)
          ? Math.min(1, Math.max(0, parsedQuality))
          : 0,
        index,
      };
    })
    .filter((range) => range.type && range.subtype);
}

function effectiveQuality(
  ranges: MediaRange[],
  type: string,
  subtype: string
) {
  const matches = ranges
    .filter(
      (range) =>
        (range.type === "*" || range.type === type) &&
        (range.subtype === "*" || range.subtype === subtype)
    )
    .map((range) => ({
      ...range,
      specificity:
        range.type === type && range.subtype === subtype
          ? 2
          : range.type === type
            ? 1
            : 0,
    }))
    .sort(
      (left, right) =>
        right.specificity - left.specificity || left.index - right.index
    );

  return matches[0]?.quality ?? 0;
}

export function prefersMarkdown(acceptHeader: string | null) {
  if (!acceptHeader) return false;

  const ranges = parseAccept(acceptHeader);
  const markdownQuality = effectiveQuality(ranges, "text", "markdown");
  const htmlQuality = effectiveQuality(ranges, "text", "html");

  if (markdownQuality !== htmlQuality) {
    return markdownQuality > htmlQuality;
  }
  if (markdownQuality === 0) return false;

  const markdownIndex = ranges.findIndex(
    (range) => range.type === "text" && range.subtype === "markdown"
  );
  const htmlIndex = ranges.findIndex(
    (range) => range.type === "text" && range.subtype === "html"
  );

  return (
    markdownIndex !== -1 && (htmlIndex === -1 || markdownIndex < htmlIndex)
  );
}

export function addVaryAccept(headers: Headers) {
  const existing = headers.get("Vary")?.split(",") ?? [];
  const values = new Map(
    existing
      .map((value) => value.trim())
      .filter(Boolean)
      .map((value) => [value.toLowerCase(), value])
  );
  values.set("accept", "Accept");
  headers.set("Vary", Array.from(values.values()).join(", "));
}

export function representationLink(pathname: string) {
  return `<${SITE_ORIGIN}${pathname}>; rel="alternate"; type="text/markdown", <${SITE_ORIGIN}/llms.txt>; rel="describedby"; type="text/markdown"`;
}

export function normalizePathname(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : "/";
}

export function isNegotiablePagePath(pathname: string) {
  if (
    pathname.startsWith("/_next/static") ||
    pathname.startsWith("/_next/image")
  ) {
    return false;
  }
  if (NON_NEGOTIABLE_PATHS.has(pathname)) {
    return false;
  }
  return !/\.[^/]+$/.test(pathname);
}
