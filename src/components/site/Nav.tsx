import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { Brand } from "@/components/site/Brand";

const PRODUCTS = [
  {
    to: "/minutes",
    label: "Minutes",
    note: "Syllabus, class plans and teaching slides",
  },
  {
    to: "/products/ai-wearable",
    label: "AI Wearable Band",
    note: "A wrist-worn recorder concept",
  },
] as const;

const LINKS = [
  { to: "/platform", label: "How it works" },
  { to: "/about", label: "About" },
  { to: "/trust", label: "Trust" },
  { to: "/contact", label: "Contact" },
] as const;

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState(false);

  const closeTimer = useRef<number | undefined>(undefined);
  const productMenu = useRef<HTMLDivElement>(null);
  const productTrigger = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation.
  useEffect(() => {
    setOpen(false);
    setProducts(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (products) productTrigger.current?.focus();
        setProducts(false);
        setOpen(false);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!productMenu.current?.contains(e.target as Node)) setProducts(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.clearTimeout(closeTimer.current);
    };
  }, [products]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const productActive =
    pathname === "/minutes" || pathname.startsWith("/products");

  /** A short grace period so the pointer can cross the gap into the panel. */
  const openProducts = () => {
    window.clearTimeout(closeTimer.current);
    setProducts(true);
  };

  const closeProducts = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setProducts(false), 140);
  };

  return (
    <header
      className={cn(
        "site-nav fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border bg-background/85 backdrop-blur-md"
          : "border-b border-transparent bg-background/95",
      )}
    >
      <nav
        className="shell flex h-16 items-center justify-between"
        aria-label="Primary"
      >
        <Link to="/" aria-label="Audaxity home">
          <Brand />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {/* Products dropdown */}
          <div
            ref={productMenu}
            className="relative"
            onMouseEnter={openProducts}
            onMouseLeave={closeProducts}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                setProducts(false);
            }}
          >
            <button
              ref={productTrigger}
              type="button"
              aria-expanded={products}
              aria-controls="product-navigation"
              onClick={() => setProducts((v) => !v)}
              className={cn(
                "flex items-center gap-1.5 text-sm transition-colors hover:text-foreground",
                productActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              Products
              <span
                aria-hidden
                className={cn(
                  "text-[0.6rem] transition-transform duration-300",
                  products && "rotate-180",
                )}
              >
                ▾
              </span>
            </button>

            <div
              id="product-navigation"
              hidden={!products}
              className={cn(
                "absolute top-full left-1/2 w-72 -translate-x-1/2 pt-3 transition-all duration-200",
                products
                  ? "pointer-events-auto translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1 opacity-0",
              )}
            >
              <ul className="grid gap-px border border-border bg-border shadow-lg">
                {PRODUCTS.map((p) => (
                  <li key={p.to}>
                    <Link
                      to={p.to}
                      className="block bg-background p-4 transition-colors hover:bg-cream"
                      activeProps={{ className: "bg-cream" }}
                    >
                      <span className="block font-display text-sm font-medium">
                        {p.label}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {p.note}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {l.label}
            </Link>
          ))}

          <ThemeToggle />

          <Link
            to="/minutes"
            hash="demo"
            className="btn-base btn-solid !px-4 !py-2 text-[0.8rem]"
          >
            Request a demo
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((v) => !v)}
          className="flex size-9 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={cn(
              "h-px w-5 bg-foreground transition-transform",
              open && "translate-y-[3px] rotate-45",
            )}
          />
          <span
            className={cn(
              "h-px w-5 bg-foreground transition-transform",
              open && "-translate-y-[3px] -rotate-45",
            )}
          />
        </button>
      </nav>

      {open && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background md:hidden"
        >
          <div className="shell flex flex-col py-4">
            <p className="tech-label py-2">Products</p>
            {PRODUCTS.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                className="border-b border-border py-3 text-base"
              >
                {p.label}
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {p.note}
                </span>
              </Link>
            ))}

            <p className="tech-label pt-5 pb-2">Company</p>
            {LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="border-b border-border py-3 text-base last:border-0"
              >
                {l.label}
              </Link>
            ))}

            <div className="flex items-center gap-4 border-t border-border py-4">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>

            <Link
              to="/minutes"
              hash="demo"
              onClick={() => setOpen(false)}
              className="btn-base btn-solid mt-2 self-start"
            >
              Request a demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
