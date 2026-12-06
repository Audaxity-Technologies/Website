// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

/** Files whose JSX must never be tagged with `data-tsd-source`. */
const R3F_FILES = /[\\/]src[\\/]components[\\/]live[\\/]band[\\/]/;

/**
 * Keeps TanStack Devtools' click-to-source off the react-three-fiber files.
 *
 * `@tanstack/devtools:inject-source` adds a `data-tsd-source` attribute to
 * every JSX element so clicking it in the browser opens the file in an editor.
 * That is fine for DOM elements and fatal for R3F ones: R3F forwards every
 * prop onto a three.js object and throws
 *
 *   R3F: Cannot set "data-tsd-source"
 *
 * as soon as a <mesh> or <group> receives it, which silently takes down the
 * whole 3D scene. Production is unaffected — devtools are stripped from the
 * build — but without this the band page cannot be developed at all.
 *
 * The devtools option that would handle this (`injectSource.ignore.files`) is
 * not reachable through the Lovable config wrapper, and stripping the
 * attribute in a later `transform` does not work either: the injector runs
 * after any plugin we can add. So instead this wraps the injector's own
 * `transform` and makes it a no-op for the band files, which holds whatever
 * order the plugins end up in. Every other file keeps click-to-source.
 */
function excludeR3FFromSourceInjection(): Plugin {
  return {
    name: "audaxity:exclude-r3f-from-source-injection",
    apply: "serve",
    enforce: "pre",
    configResolved(config) {
      for (const plugin of config.plugins) {
        if (plugin.name !== "@tanstack/devtools:inject-source") continue;

        /*
         * The hook is Vite's object form, `{ filter, handler }`, and it
         * already carries an id-exclude list (node_modules, ?raw, dist,
         * build). Adding to that list uses the plugin's own mechanism rather
         * than wrapping it, so nothing depends on plugin ordering.
         */
        const hook = plugin.transform as
          { filter?: { id?: { exclude?: unknown[] } } } | undefined;

        const id = hook?.filter?.id;

        if (!id) continue;

        id.exclude = [...(id.exclude ?? []), R3F_FILES];
      }
    },
  };
}

export default defineConfig({
  plugins: [excludeR3FFromSourceInjection()],
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
