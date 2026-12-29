import { type NextRequest, NextResponse } from "next/server";

import { MARKDOWN_BY_PATH, markdownNotFound } from "@/lib/agent-content";
import {
  addVaryAccept,
  normalizePathname,
  prefersMarkdown,
  representationLink,
} from "@/lib/content-negotiation";

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const pathname = normalizePathname(request.nextUrl.pathname);

  if (prefersMarkdown(request.headers.get("Accept"))) {
    const markdown = MARKDOWN_BY_PATH[pathname];
    const status = markdown ? 200 : 404;
    const body = markdown ?? markdownNotFound(pathname);
    const response = new NextResponse(request.method === "HEAD" ? null : body, {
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

  const response = NextResponse.next();
  response.headers.set("Link", representationLink(pathname));
  addVaryAccept(response.headers);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt|llms-full.txt|.*\\.[^/]+$).*)",
  ],
};
