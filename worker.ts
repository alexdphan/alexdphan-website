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
      return env.ASSETS.fetch(request);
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

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};

export default worker;
