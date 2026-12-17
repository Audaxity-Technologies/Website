import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import vm from "node:vm";

// Exercise the shipped pure helpers without introducing a test runtime dependency.
const source = ts.transpileModule(
  readFileSync(new URL("../src/lib/admin.ts", import.meta.url), "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
);
const { csvCell, enquiriesCsv } = await import(
  `data:text/javascript;base64,${Buffer.from(source.outputText).toString("base64")}`
);
for (const payload of [
  "=1+1",
  "+cmd",
  "-1+1",
  "@SUM(A1)",
  "  =1",
  "\t=1",
  "\rname",
  "\u0000\u001f =1",
]) {
  assert.ok(
    csvCell(payload).startsWith("\"'"),
    `Unsafe CSV: ${JSON.stringify(payload)}`,
  );
}
assert.equal(csvCell('Hello, "Audaxity"'), '"Hello, ""Audaxity"""');
assert.equal(csvCell(null), '""');
const csv = enquiriesCsv([
  {
    created_at: "2026-12-16",
    name: "=1",
    email: "test@example.invalid",
    interest: "Minutes demo",
    message: "First\nSecond",
    status: "new",
    admin_notes: "",
  },
]);
assert.ok(csv.includes('"\'=1"'));
assert.ok(csv.includes('"First\nSecond"'));
assert.ok(csv.includes('"New"'));
console.log(
  "PASS: CSV escaping, multiline messages and spreadsheet formula protection",
);

// Test the real collector with browser-shaped values, without sending requests.
const collector = ts.transpileModule(
  readFileSync(
    new URL("../src/lib/site-analytics.ts", import.meta.url),
    "utf8",
  ).replaceAll("import.meta.env", "testEnv"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
function analyticsHarness({
  path = "/minutes",
  host = "www.audaxity.in",
  dnt = "0",
  storageFails = false,
  visitorStorage = new Map(),
} = {}) {
  const sent = [];
  const storage = new Map();
  const context = {
    exports: {},
    window: {},
    navigator: { doNotTrack: dnt },
    location: {
      pathname: path,
      hostname: host,
      search: "?email=private@example.invalid",
    },
    document: { referrer: "https://search.example/results?private=query" },
    testEnv: {
      VITE_SUPABASE_URL: "https://database.example",
      VITE_SUPABASE_ANON_KEY: "test-public-key",
    },
    crypto: { randomUUID: () => "00000000-0000-4000-8000-000000000161" },
    URL,
    innerWidth: 1280,
    matchMedia: () => ({ matches: false }),
    sessionStorage: {
      getItem: (key) => {
        if (storageFails) throw new Error("Blocked storage");
        return storage.get(key);
      },
      setItem: (key, value) => storage.set(key, value),
    },
    localStorage: {
      getItem: (key) => {
        if (storageFails) throw new Error("Blocked storage");
        return visitorStorage.get(key);
      },
      setItem: (key, value) => visitorStorage.set(key, value),
    },
    fetch: (_url, options) => {
      sent.push(JSON.parse(options.body));
      return Promise.resolve({ ok: true });
    },
  };
  vm.runInNewContext(collector, context);
  return { sent, track: context.exports.trackSiteEvent };
}
for (const options of [
  { path: "/admin" },
  { path: "/unknown" },
  { host: "localhost" },
  { host: "127.0.0.1" },
  { dnt: "1" },
]) {
  const harness = analyticsHarness(options);
  harness.track("page_view");
  assert.equal(harness.sent.length, 0);
}
const harness = analyticsHarness({ storageFails: true });
harness.track("page_view");
harness.track("form_submit", "minutes");
assert.equal(harness.sent.length, 2);
assert.equal(harness.sent[0].p_referrer, "search.example");
assert.equal(harness.sent[0].p_path, "/minutes");
assert.equal(harness.sent[0].p_session_id, harness.sent[1].p_session_id);
assert.equal(harness.sent[1].p_action, "minutes");
assert.ok(!JSON.stringify(harness.sent).includes("private"));
const savedId = "00000000-0000-4000-8000-000000000199";
const visitorStorage = new Map([
  [
    "audaxity_visitor",
    JSON.stringify({ id: savedId, expires: Date.now() + 86400000 }),
  ],
]);
for (let i = 0; i < 2; i++) {
  const returning = analyticsHarness({ visitorStorage });
  returning.track("page_view");
  assert.equal(returning.sent[0].p_visitor_id, savedId);
}
visitorStorage.set(
  "audaxity_visitor",
  JSON.stringify({ id: savedId, expires: Date.now() - 1 }),
);
const expired = analyticsHarness({ visitorStorage });
expired.track("page_view");
assert.notEqual(expired.sent[0].p_visitor_id, savedId);
console.log(
  "PASS: analytics exclude admin, local pages and Do Not Track; omit query data; tolerate blocked storage",
);
