import { NextRequest, NextResponse } from "next/server";
import { isDeletedPath } from "@/lib/deletedPages";
import { SERVICE_REDIRECTS } from "@/lib/redirects";

// Pages deleted in the ERP (Page Delete Requests marked Done). Self-contained:
// the site's colours and fonts, inline CSS, no client JS.
const GONE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>This page has been removed | Clickmasters Digital Marketing</title>
<style>
  html,body{margin:0;height:100%}
  body{display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;
    background:#fafafa;color:#0f0f0f;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}
  main{max-width:560px}
  .code{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#FF3D77;font-weight:600}
  h1{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:clamp(36px,6vw,56px);line-height:1.1;margin:16px 0}
  p{font-size:17px;line-height:1.6;color:#555;margin:0 0 32px}
  a{display:inline-block;padding:14px 28px;border-radius:999px;background:#0f0f0f;color:#fafafa;text-decoration:none;font-weight:600}
  a:hover{background:#FF3D77}
  @media (prefers-color-scheme:dark){body{background:#0f0f0f;color:#fafafa}p{color:#a3a3a3}a{background:#fafafa;color:#0f0f0f}}
</style>
</head>
<body>
<main>
  <div class="code">410 &middot; Gone</div>
  <h1>This page has been removed</h1>
  <p>The page you are looking for is no longer available. You can find our services and latest work on the home page.</p>
  <a href="/">Go to the home page</a>
</main>
</body>
</html>
`;

export async function middleware(request: NextRequest) {
  const destination = SERVICE_REDIRECTS[request.nextUrl.pathname];
  if (destination) {
    const url = request.nextUrl.clone();
    url.pathname = destination;
    return NextResponse.redirect(url, 301);
  }

  // A deleted path wins over code-owned, ERP-created and ERP-edited pages.
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    (await isDeletedPath(request.nextUrl.pathname))
  ) {
    return new NextResponse(request.method === "HEAD" ? null : GONE_HTML, {
      status: 410,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  // Node.js runtime: shares the deleted-paths cache with /api/erp-revalidate
  // (same process), so a change in the ERP shows on the next request.
  runtime: "nodejs",
  matcher: [
    // Page requests only: no Next.js internals, API routes, files with an
    // extension (images, robots.txt, sitemap*.xml, favicons) or the preview.
    "/((?!_next/|api/|erp-preview(?:/|$)|.*\\.[^/]+$).*)",
  ],
};
