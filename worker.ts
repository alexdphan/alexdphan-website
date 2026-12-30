import {
  MARKDOWN_BY_PATH,
  markdownNotFound,
  SITE_ORIGIN,
} from "./lib/agent-content";
import {
  addVaryAccept,
  isNegotiablePagePath,
  normalizePathname,
  prefersMarkdown,
  representationLink,
} from "./lib/content-negotiation";

interface AssetFetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

interface Env {
  ASSETS: AssetFetcher;
}

const CANONICAL_URL = new URL(SITE_ORIGIN);
const APEX_HOST = CANONICAL_URL.hostname.replace(/^www\./, "");

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' https://cloudflareinsights.com",
    "frame-src https://customer-vs7mnf7pn9caalyg.cloudflarestream.com https://www.youtube-nocookie.com",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join("; "),
  "Permissions-Policy": "camera=(), geolocation=(), microphone=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
};

const CACHEABLE_FILE = /\.(?:ico|jpe?g|png|webp|gif|svg)$/i;

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname === APEX_HOST) {
      url.protocol = CANONICAL_URL.protocol;
      url.hostname = CANONICAL_URL.hostname;
      return Response.redirect(url.toString(), 308);
    }

    const isReadMethod = request.method === "GET" || request.method === "HEAD";
    if (!isReadMethod || !isNegotiablePagePath(url.pathname)) {
      const response = await env.ASSETS.fetch(request);
      if (response.ok && url.pathname.endsWith(".txt")) {
        const headers = new Headers(response.headers);
        headers.set("Content-Type", "text/plain; charset=utf-8");
        return new Response(response.body, { status: response.status, headers });
      }
      if (!response.ok || !CACHEABLE_FILE.test(url.pathname)) return response;
      const headers = new Headers(response.headers);
      headers.set(
        "Cache-Control",
        "public, max-age=86400, stale-while-revalidate=604800"
      );
      return new Response(response.body, { status: response.status, headers });
    }

    const pathname = normalizePathname(url.pathname);

    if (prefersMarkdown(request.headers.get("Accept"))) {
      const markdown = MARKDOWN_BY_PATH[pathname];
      const status = markdown ? 200 : 404;
      const body = markdown ?? markdownNotFound(pathname);
      const response = new Response(request.method === "HEAD" ? null : body, {
        status,
        headers: {
          "Cache-Control":
            "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          "Content-Language": "en",
          "Content-Type": "text/markdown; charset=utf-8; variant=CommonMark",
          Link: representationLink(pathname),
          "X-Content-Type-Options": "nosniff",
        },
      });
      addVaryAccept(response.headers);
      return response;
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResponse.headers);
    headers.set("Link", representationLink(pathname));
    addVaryAccept(headers);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      headers.set(name, value);
    }

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};

export default worker;
