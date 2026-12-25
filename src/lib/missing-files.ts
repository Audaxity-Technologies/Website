/**
 * Recovers a tab that was open while a new version of the site went live.
 *
 * Every release renames the page files, so an old tab can ask for one that is
 * gone. The router already reloads once for a missing script, but not for a
 * missing stylesheet, and never a second time in the same tab. Without this,
 * the visitor is left on the error screen until they refresh by hand.
 */
const MISSING_FILE =
  /dynamically imported module|importing a module script failed|unable to preload css/i;

const KEY = "audaxity:reloaded-at";
/** A second failure this soon means a reload does not help, so stop. */
const COOLDOWN_MS = 20_000;

export function isMissingFile(error: unknown) {
  return error instanceof Error && MISSING_FILE.test(error.message);
}

/** Reloads for the current version. False if that was tried moments ago. */
export function reloadForNewVersion() {
  try {
    const last = Number(sessionStorage.getItem(KEY));
    if (Date.now() - last < COOLDOWN_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Without storage there is no way to tell a loop from a first try.
    return false;
  }
  window.location.reload();
  return true;
}
