import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { isMissingFile, reloadForNewVersion } from "../lib/missing-files";
import { Nav } from "../components/site/Nav";
import { Footer } from "../components/site/blocks";
import { ogImage } from "../lib/seo";
import { SiteAnalytics } from "../components/site/SiteAnalytics";

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const missingFile = isMissingFile(error);
  const [reloading, setReloading] = useState(missingFile);
  useEffect(() => {
    if (missingFile && reloadForNewVersion()) return;
    setReloading(false);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, missingFile]);

  // A plain page for the moment it takes, rather than a flash of the error.
  if (reloading) return <div className="min-h-screen bg-background" />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              if (missingFile) {
                window.location.reload();
                return;
              }
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          title: "Audaxity — Making messy human conversations actionable",
        },
        {
          name: "description",
          content:
            "Audaxity turns conversations into useful knowledge and next steps you review. Meet Minutes for education and our AI Wearable Band concept.",
        },
        { name: "author", content: "Audaxity Technologies" },
        { property: "og:site_name", content: "Audaxity Technologies" },
        { property: "og:type", content: "website" },
        ...ogImage("default"),
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        { rel: "icon", href: "/logo_ico_dark.ico", type: "image/x-icon" },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

/*
 * Runs before first paint, so two things are settled before anything is drawn:
 *
 *  1. `html.js` — scroll reveals hide themselves only when JavaScript is
 *     running. Without it the server-rendered page is visible rather than
 *     invisible, which is what crawlers and slow connections get.
 *  2. `data-theme` — set here instead of in a React effect, so dark mode no
 *     longer flashes ivory on load.
 */
const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');d.setAttribute('data-design','original');try{var s=localStorage.getItem('theme');var p=window.matchMedia('(prefers-color-scheme: dark)').matches;d.setAttribute('data-theme',s==='dark'||(!s&&p)?'dark':'light')}catch(e){d.setAttribute('data-theme','light')}})();`;

/*
 * Loads the font stylesheet without blocking the first paint.
 *
 * As an ordinary <link rel="stylesheet"> it held rendering for about 1.2 s on
 * a throttled connection — a third-party round trip standing between the
 * visitor and any content at all. Appending it with media="print" makes the
 * browser fetch it at low priority without blocking, and the onload swap
 * applies it the moment it lands. The URL already carries `display=swap`, so
 * text paints immediately in the fallback stack and reflows once.
 */
const FONT_SCRIPT = `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href=${JSON.stringify(
  FONT_HREF,
)};l.media='print';l.onload=function(){this.media='all';this.onload=null};document.head.appendChild(l)})();`;

function RootShell({ children }: { children: ReactNode }) {
  /*
   * The boot script sets `class` and `data-theme` on <html> before React
   * hydrates, so its attributes deliberately differ from the ones the server
   * rendered. That difference is the point, hence suppressHydrationWarning.
   */
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: FONT_SCRIPT }} />
        {/*
          No <noscript><link rel="stylesheet"> fallback here on purpose:
          React 19 hoists any stylesheet it finds in the tree — noscript
          included — into the head as a render-blocking one, which is the
          exact cost this is removing. Without JavaScript the page renders in
          the fallback font stack, which is what `display=swap` shows anyway.
        */}
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isAdmin = useRouterState({
    select: (state) => state.location.pathname.startsWith("/admin"),
  });

  return (
    <QueryClientProvider client={queryClient}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteAnalytics />
      {!isAdmin && <Nav />}
      <main id="main">
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </main>
      {!isAdmin && <Footer />}
    </QueryClientProvider>
  );
}
