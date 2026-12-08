import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * `/products` has no page of its own — the nav dropdown goes straight to the
 * two products, and an index listing them would only repeat the homepage.
 *
 * It still resolves rather than 404s, because it is the obvious thing to type
 * and the obvious place a stray link points.
 */
export const Route = createFileRoute("/products/")({
  beforeLoad: () => {
    throw redirect({ to: "/minutes", replace: true });
  },
});
