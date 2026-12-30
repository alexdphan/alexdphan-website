// The site is static text plus one interactive component, so visitors do not
// need the Next.js and React runtimes. After `next build`:
//   1. bundle InteractiveBio with Preact (same source, a fraction of the size);
//   2. remove the framework scripts from every page;
//   3. load the small bundle on the home page only.
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const KEEP = /prefers-color-scheme|application\/ld\+json|speculationrules/;

const { metafile } = await build({
  absWorkingDir: root,
  alias: {
    react: "preact/compat",
    "react-dom": "preact/compat",
    "react/jsx-runtime": "preact/jsx-runtime",
  },
  bundle: true,
  define: { "process.env.NODE_ENV": '"production"' },
  entryNames: "bio-[hash]",
  entryPoints: ["scripts/bio-island.tsx"],
  format: "esm",
  jsx: "automatic",
  jsxImportSource: "preact",
  logLevel: "warning",
  metafile: true,
  minify: true,
  outdir: "out/_next/static",
  target: "es2022",
});
const [[bundle, { bytes }]] = Object.entries(metafile.outputs);
console.log(`${bundle} ${bytes} bytes`);

for (const page of ["index", "about", "contact", "privacy", "404"]) {
  const file = `${root}/out/${page}.html`;
  const before = await readFile(file, "utf8");
  let after = before
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) => {
      // Framework payloads quote page content, so rule them out first.
      if (tag.includes("__next_f") || /<script[^>]*\ssrc=/.test(tag)) return "";
      return KEEP.test(tag) ? tag : "";
    })
    .replace(/<link\b[^>]*\bas="script"[^>]*>/g, "");

  // Fail the build, rather than ship a broken page, if Next changes its output.
  const kept = after.match(/<script\b/g)?.length ?? 0;
  // Theme, hover prerendering and, except on the 404, structured data.
  const expected = page === "404" ? 2 : 3;
  if (kept !== expected || !after.includes("</main>") || /_next\/[^"]+\.js/.test(after)) {
    throw new Error(`${page}.html: unexpected markup (${kept} scripts kept)`);
  }

  if (page === "index") {
    if (!after.includes('id="bio"') || !after.includes("</head>")) {
      throw new Error("index.html: interactive bio not found");
    }
    after = after.replace(
      "</head>",
      `<script type="module" src="/_next/static/${basename(bundle)}"></script></head>`
    );
  }

  await writeFile(file, after);
  console.log(`${page}.html ${before.length} -> ${after.length} bytes`);
}
