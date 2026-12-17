import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowUpRight,
  BarChart3,
  Download,
  Inbox,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import {
  activityLabels,
  adminError,
  dateLabel,
  enquiriesCsv,
  responseStatuses,
  statusLabels,
  type Enquiry,
  type Overview,
  type ResponsePage,
  type ResponseStatus,
} from "@/lib/admin";
import adminCss from "@/admin.css?url";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Website admin — Audaxity" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
    links: [{ rel: "stylesheet", href: adminCss }],
  }),
  component: AdminPage,
});

function Brand() {
  return (
    <a className="admin-brand" href="/" aria-label="Audaxity home">
      <img src="/brand/audaxity-mark.svg" width="34" height="34" alt="" />
      <span>
        Audaxity <small>Website admin</small>
      </span>
    </a>
  );
}

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [allowedToken, setAllowedToken] = useState("");
  const [checkedToken, setCheckedToken] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let live = true;
    let unsubscribe = () => {};
    void getSupabase()
      .then(async (client) => {
        const { data } = client.auth.onAuthStateChange((_event, next) => {
          if (live) {
            setSession(next);
            setReady(true);
          }
        });
        unsubscribe = () => data.subscription.unsubscribe();
        const result = await client.auth.getSession();
        if (!live) return;
        if (result.error)
          setError(
            "Your sign-in link could not be used. Request a fresh link below.",
          );
        setSession(result.data.session);
        setReady(true);
        // Supabase consumes auth fragments. Remove any error/token fragment from the address bar.
        if (location.hash.includes("error")) {
          setError(
            "This sign-in link has expired or was already used. Request another link.",
          );
          history.replaceState(null, "", "/admin");
        }
      })
      .catch(() => {
        if (live) {
          setError("Sign-in is unavailable. Check the Supabase configuration.");
          setReady(true);
        }
      });
    return () => {
      live = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let live = true;
    setAllowedToken("");
    if (!session) {
      setChecking(false);
      setCheckedToken("");
      return;
    }
    setChecking(true);
    setError("");
    void getSupabase()
      .then((client) => client.rpc("is_site_admin"))
      .then(({ data, error: failure }) => {
        if (!live) return;
        setAllowedToken(data === true && !failure ? session.access_token : "");
        setCheckedToken(session.access_token);
        setChecking(false);
        if (failure) setError(adminError(failure));
      })
      .catch(() => {
        if (live) {
          setError("Could not verify access. Refresh to retry.");
          setCheckedToken(session.access_token);
          setChecking(false);
        }
      });
    return () => {
      live = false;
    };
  }, [session]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const client = await getSupabase();
      const { error: failure } = await client.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: `${location.origin}/admin` },
      });
      if (failure) throw failure;
      setSent(true);
    } catch {
      setError(
        "Could not send the sign-in email. Check the address and try again in a minute.",
      );
    } finally {
      setSending(false);
    }
  }
  async function signOut() {
    setAllowedToken("");
    setError("");
    try {
      const { error: failure } = await (
        await getSupabase()
      ).auth.signOut({ scope: "local" });
      if (failure) throw failure;
      setSession(null);
      setSent(false);
    } catch {
      setError("Could not finish signing out. Refresh and try again.");
    }
  }

  if (ready && session && allowedToken === session.access_token && !checking)
    return (
      <Dashboard
        key={session.user.id}
        email={session.user.email || ""}
        signOut={() => void signOut()}
      />
    );
  return (
    <div className="admin-gate">
      <Brand />
      <section className="admin-login">
        <ShieldCheck size={28} className="admin-accent" aria-hidden="true" />
        <h1>Your website, in view.</h1>
        <p>Enquiries, page activity and follow-ups in one private workspace.</p>
        {!ready ||
        checking ||
        (session && checkedToken !== session.access_token) ? (
          <p className="admin-inline">
            <Loader2 className="admin-spin" size={18} />
            Checking secure access…
          </p>
        ) : session ? (
          <>
            <div className="admin-notice">
              <strong>
                {error ? "Could not verify access" : "Admin access required"}
              </strong>
              <p>
                Signed in as {session.user.email}.{" "}
                {error
                  ? "Refresh to retry the access check, or sign out below."
                  : "This account has not been granted access to the website dashboard."}
              </p>
            </div>
            <button className="admin-button" onClick={() => void signOut()}>
              Sign out
            </button>
          </>
        ) : sent ? (
          <div className="admin-notice" role="status">
            <strong>Check your email</strong>
            <p>
              Open the sign-in link sent to {email}. Only an approved account
              can see responses.
            </p>
            <button
              className="admin-button admin-secondary"
              onClick={() => setSent(false)}
            >
              Use another email or resend
            </button>
          </div>
        ) : (
          <form onSubmit={(event) => void signIn(event)}>
            <label htmlFor="admin-email">Admin email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="you@company.com"
            />
            <button className="admin-button" disabled={sending}>
              {sending ? "Sending…" : "Email me a sign-in link"}
            </button>
            <small>
              No password needed. Access is checked by the database.
            </small>
          </form>
        )}
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <a className="admin-back" href="/">
          Back to website <ArrowUpRight size={14} />
        </a>
      </section>
    </div>
  );
}

type Tab = "overview" | "responses" | "activity";
function Dashboard({ email, signOut }: { email: string; signOut: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [updated, setUpdated] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    setOverview(null);
    void getSupabase()
      .then((client) => client.rpc("admin_overview", { p_days: days }))
      .then(({ data, error: failure }) => {
        if (!live) return;
        if (failure) setError(adminError(failure));
        else {
          setOverview(data as Overview);
          setUpdated(new Date().toISOString());
        }
        setLoading(false);
      })
      .catch(() => {
        if (live) {
          setError(adminError(null));
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [days, version]);
  const refresh = () => setVersion((value) => value + 1);
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Brand />
        <div>
          <span className="admin-account">{email}</span>
          <button className="admin-button admin-secondary" onClick={signOut}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <nav aria-label="Admin sections">
            {(
              [
                { id: "overview", title: "Overview", icon: BarChart3 },
                { id: "responses", title: "Form responses", icon: Inbox },
                { id: "activity", title: "Page activity", icon: RefreshCw },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                aria-current={tab === item.id ? "page" : undefined}
                onClick={() => setTab(item.id)}
              >
                <item.icon size={18} />
                {item.title}
                {item.id === "responses" &&
                  overview &&
                  overview.new_responses > 0 && (
                    <span>{overview.new_responses}</span>
                  )}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-note">
            <ShieldCheck size={18} />
            <p>
              Private workspace
              <br />
              <small>Only approved admins can read visitor responses.</small>
            </p>
          </div>
        </aside>
        <div className="admin-content">
          <div className="admin-page-heading">
            <div>
              <h1>
                {tab === "overview"
                  ? "How the site is doing"
                  : tab === "responses"
                    ? "Every response, one inbox."
                    : "What visitors are exploring"}
              </h1>
              <p>
                {tab === "responses"
                  ? "Minutes enquiries, wearable signups and contact messages. All time."
                  : "First-party page and form activity. No personal details in traffic data."}
              </p>
            </div>
            <div className="admin-tools">
              {tab !== "responses" && (
                <label className="admin-range">
                  <span className="sr-only">Activity period</span>
                  <select
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                  >
                    <option value={7}>Last 7 days</option>
                    <option value={30}>Last 30 days</option>
                    <option value={90}>Last 90 days</option>
                  </select>
                </label>
              )}
              <button
                className="admin-button admin-secondary"
                onClick={refresh}
                disabled={loading}
              >
                <RefreshCw size={16} className={loading ? "admin-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>
          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}
          {tab === "responses" ? (
            <Responses refreshVersion={version} onSaved={refresh} />
          ) : loading ? (
            <div className="admin-empty" role="status">
              <Loader2 className="admin-spin" size={22} />
              <p>Loading website activity…</p>
            </div>
          ) : (
            overview && (
              <>
                <div className="admin-metrics">
                  <Metric
                    title="Unique site visitors"
                    value={overview.unique_visitors}
                    hint="Distinct browsers in this period"
                  />
                  <Metric
                    title="Visits"
                    value={overview.visits}
                    hint="Browser sessions in this period"
                  />
                  <Metric
                    title="Total page requests"
                    value={overview.views}
                    hint="Page views, including refreshes and repeat visitors"
                  />
                  <Metric
                    title="Forms submitted"
                    value={overview.submissions}
                    hint="Successful, measured submissions"
                  />
                  <Metric
                    title="People who submitted forms"
                    value={overview.unique_users}
                    hint="Distinct email addresses · all time"
                  />
                  <Metric
                    title="Total form requests"
                    value={overview.total_requests}
                    hint="All saved forms, including repeat users · all time"
                  />
                  <Metric
                    title="Additional form requests"
                    value={overview.repeat_requests}
                    hint="Requests beyond each email’s first · all time"
                  />
                  <button
                    className="admin-metric admin-metric-link"
                    onClick={() => setTab("responses")}
                  >
                    <span>Waiting for a reply</span>
                    <strong>
                      {overview.new_responses.toLocaleString("en-IN")}
                    </strong>
                    <small>
                      {overview.total_responses} total responses · all time{" "}
                      <ArrowUpRight size={14} />
                    </small>
                  </button>
                </div>
                {tab === "overview" ? (
                  <>
                    <section className="admin-panel">
                      <div className="admin-panel-heading">
                        <div>
                          <h2>Visits start with a page.</h2>
                          <p>Daily page views · UTC calendar days</p>
                        </div>
                        <span>{overview.views} views</span>
                      </div>
                      <TrafficChart daily={overview.daily} />
                    </section>
                    <div className="admin-two-col">
                      <Pages overview={overview} />
                      <section className="admin-panel">
                        <h2>From interest to a request</h2>
                        <p className="admin-muted">
                          Measured activity during this period
                        </p>
                        <div className="admin-funnel">
                          <div>
                            <span>Browser visits</span>
                            <strong>{overview.visits}</strong>
                          </div>
                          <div>
                            <span>Form submissions</span>
                            <strong>{overview.submissions}</strong>
                          </div>
                          <div>
                            <span>Form issues</span>
                            <strong>{overview.form_errors}</strong>
                          </div>
                        </div>
                        <p className="admin-muted">
                          A visit is one browser tab session, not a unique
                          person. Form issues include repeat signups. Tracking
                          can be blocked by browser privacy settings.
                        </p>
                        <button
                          className="admin-button admin-secondary"
                          onClick={() => setTab("responses")}
                        >
                          Open response inbox <ArrowUpRight size={16} />
                        </button>
                      </section>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="admin-two-col">
                      <Pages overview={overview} />
                      <section className="admin-panel">
                        <h2>Where visits come from</h2>
                        <Breakdown rows={overview.referrers} />
                        <h3 className="admin-subheading">Devices</h3>
                        <Breakdown rows={overview.devices} />
                      </section>
                    </div>
                    <section className="admin-panel">
                      <h2>What visitors click and submit</h2>
                      {overview.actions.length ? (
                        <div className="admin-table-wrap">
                          <table>
                            <thead>
                              <tr>
                                <th>Activity</th>
                                <th>Action</th>
                                <th>Count</th>
                              </tr>
                            </thead>
                            <tbody>
                              {overview.actions.map((row) => (
                                <tr key={`${row.event_name}-${row.action}`}>
                                  <td>
                                    {activityLabels[row.event_name] ||
                                      row.event_name}
                                  </td>
                                  <td>{activityLabels[row.action] || "—"}</td>
                                  <td>{row.count}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <Empty text="Clicks and form activity will appear after visitors use the site." />
                      )}
                    </section>
                    <section className="admin-panel">
                      <h2>Recent activity</h2>
                      <p className="admin-muted">
                        Latest 40 events in this period. Times use your device’s
                        timezone.
                      </p>
                      {overview.recent.length ? (
                        <div className="admin-table-wrap">
                          <table>
                            <thead>
                              <tr>
                                <th>When</th>
                                <th>Activity</th>
                                <th>Page</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {overview.recent.map((event) => (
                                <tr key={event.id}>
                                  <td>{dateLabel(event.created_at)}</td>
                                  <td>
                                    {activityLabels[event.event_name] ||
                                      event.event_name}
                                  </td>
                                  <td>{event.path}</td>
                                  <td>{activityLabels[event.action] || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <Empty text="No activity recorded in this period." />
                      )}
                    </section>
                  </>
                )}
                <div className="admin-footnote">
                  <p>
                    {overview.first_event
                      ? `Activity recorded since ${dateLabel(overview.first_event)}.`
                      : "Traffic tracking starts when this version is deployed and receives a visit."}{" "}
                    Existing form responses are available in the inbox.
                  </p>
                  <p>
                    Returning browsers are recognised for up to 90 days. Older
                    traffic without a visitor ID is counted by session. These
                    are website interactions, not server request or uptime logs.
                    Admin visits and Do Not Track browsers are excluded.
                  </p>
                </div>
              </>
            )
          )}
          {updated && (
            <p className="admin-updated">
              Last refreshed {dateLabel(updated)} · Use Refresh for the latest
              data.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({
  title,
  value,
  hint,
}: {
  title: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="admin-metric">
      <span>{title}</span>
      <strong>{value.toLocaleString("en-IN")}</strong>
      <small>{hint}</small>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="admin-empty">
      <p>{text}</p>
    </div>
  );
}
function TrafficChart({ daily }: { daily: Overview["daily"] }) {
  const max = Math.max(1, ...daily.map((day) => day.views));
  return (
    <>
      <div className="admin-chart" aria-label="Daily page views">
        {daily.map((day) => (
          <div className="admin-chart-column" key={day.day}>
            <div
              style={{ height: `${Math.max(1, (day.views / max) * 100)}%` }}
              className={day.views ? "" : "admin-chart-zero"}
              tabIndex={0}
              aria-label={`${day.day}: ${day.views} page views`}
            >
              <span>
                {day.day}
                <br />
                {day.views} views
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="admin-chart-dates">
        <span>{daily[0]?.day}</span>
        {daily.every((day) => day.views === 0) && (
          <span>No page views yet</span>
        )}
        <span>{daily.at(-1)?.day}</span>
      </div>
    </>
  );
}
function Pages({ overview }: { overview: Overview }) {
  return (
    <section className="admin-panel">
      <h2>Pages visitors open</h2>
      {overview.pages.length ? (
        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Page</th>
                <th>Views</th>
                <th>Visits</th>
              </tr>
            </thead>
            <tbody>
              {overview.pages.map((page) => (
                <tr key={page.path}>
                  <td>
                    <a href={page.path} target="_blank" rel="noreferrer">
                      {page.path === "/" ? "Home" : page.path}
                      <ArrowUpRight size={13} />
                    </a>
                  </td>
                  <td>{page.views}</td>
                  <td>{page.visits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty text="Public page views will appear here after deployment." />
      )}
    </section>
  );
}
function Breakdown({ rows }: { rows: { name: string; count: number }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return rows.length ? (
    <div className="admin-breakdown">
      {rows.map((row) => (
        <div key={row.name}>
          <span>{row.name}</span>
          <strong>{row.count}</strong>
          <i style={{ width: `${(row.count / max) * 100}%` }} />
        </div>
      ))}
    </div>
  ) : (
    <p className="admin-muted">No visits in this period.</p>
  );
}

function Responses({
  refreshVersion,
  onSaved,
}: {
  refreshVersion: number;
  onSaved: () => void;
}) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [data, setData] = useState<ResponsePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    setData(null);
    void getSupabase()
      .then((client) =>
        client.rpc("admin_responses", {
          p_search: query,
          p_product: product,
          p_status: status,
          p_offset: page * 25,
          p_limit: 25,
        }),
      )
      .then(({ data: result, error: failure }) => {
        if (!live) return;
        if (failure) setError(adminError(failure));
        else setData(result as ResponsePage);
        setLoading(false);
      })
      .catch(() => {
        if (live) {
          setError(adminError(null));
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [query, product, status, page, refreshVersion]);

  async function exportCsv() {
    setExporting(true);
    setError("");
    try {
      const client = await getSupabase();
      const rows: Enquiry[] = [];
      let offset = 0;
      while (true) {
        const { data: result, error: failure } = await client.rpc(
          "admin_responses",
          {
            p_search: query,
            p_product: product,
            p_status: status,
            p_offset: offset,
            p_limit: 500,
          },
        );
        if (failure) throw failure;
        if (!active.current) return;
        const batch = result as ResponsePage;
        rows.push(...batch.rows);
        offset += batch.rows.length;
        if (!batch.rows.length || offset >= batch.total) break;
      }
      const unique = [...new Map(rows.map((row) => [row.id, row])).values()];
      const url = URL.createObjectURL(
        new Blob([enquiriesCsv(unique)], { type: "text/csv;charset=utf-8;" }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `audaxity-responses-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(adminError(failure));
    } finally {
      if (active.current) setExporting(false);
    }
  }
  return (
    <>
      {notice && (
        <p className="admin-notice" role="status">
          {notice}
        </p>
      )}
      <section className="admin-panel admin-inbox">
        <div className="admin-filters">
          <label className="admin-search">
            <Search size={17} />
            <span className="sr-only">Search responses</span>
            <input
              placeholder="Search name, email or message"
              value={search}
              maxLength={200}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Product</span>
            <select
              value={product}
              onChange={(event) => {
                setProduct(event.target.value);
                setPage(0);
              }}
            >
              <option value="all">All enquiries</option>
              <option value="minutes">Minutes</option>
              <option value="wearable">AI Wearable</option>
              <option value="other">Other enquiries</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Response status</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(0);
              }}
            >
              <option value="all">All statuses</option>
              {responseStatuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabels[value]}
                </option>
              ))}
            </select>
          </label>
          <button
            className="admin-button admin-secondary"
            onClick={() => void exportCsv()}
            disabled={exporting || !data?.total || loading}
          >
            <Download size={16} />
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <Empty text="Loading responses…" />
        ) : data?.rows.length ? (
          <>
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Interest</th>
                    <th>Received</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Open response</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <button
                          className="admin-person-button"
                          onClick={() => setSelected(row)}
                          aria-label={`Open details for ${row.name}`}
                        >
                          {row.name}
                        </button>
                        <span className="admin-table-email">{row.email}</span>
                      </td>
                      <td>{row.interest}</td>
                      <td>{dateLabel(row.created_at)}</td>
                      <td>
                        <span
                          className={`admin-status admin-status-${row.status}`}
                        >
                          {statusLabels[row.status]}
                        </span>
                      </td>
                      <td>
                        <button
                          className="admin-text-button"
                          onClick={() => setSelected(row)}
                          aria-label={`View response from ${row.name}`}
                        >
                          View <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          !error && (
            <Empty
              text={
                query || product !== "all" || status !== "all"
                  ? "No responses match these filters. Try a different search."
                  : "No responses yet. New form submissions will appear here."
              }
            />
          )
        )}
        <div className="admin-pagination">
          <span>
            {data
              ? `${data.total} response${data.total === 1 ? "" : "s"}${data.total ? ` · ${page * 25 + 1}–${Math.min((page + 1) * 25, data.total)}` : ""}`
              : "—"}
          </span>
          <div>
            <button
              className="admin-button admin-secondary"
              disabled={!page || loading}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>
            <button
              className="admin-button admin-secondary"
              disabled={loading || !data || (page + 1) * 25 >= data.total}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
      <p className="admin-footnote">
        Product filters use the enquiry’s stated interest. CSV exports all
        matching responses, including their messages and internal notes. Keep
        exported files private.
      </p>
      {selected && (
        <ResponseDetail
          key={selected.id}
          row={selected}
          close={() => setSelected(null)}
          saved={() => {
            setNotice("Changes saved.");
            setSelected(null);
            onSaved();
          }}
        />
      )}
    </>
  );
}

function ResponseDetail({
  row,
  close,
  saved,
}: {
  row: Enquiry;
  close: () => void;
  saved: () => void;
}) {
  const [status, setStatus] = useState<ResponseStatus>(row.status);
  const [notes, setNotes] = useState(row.admin_notes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const dialog = document.getElementById("response-dialog");
    dialog?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) close();
      if (event.key !== "Tab" || !dialog) return;
      const items = [
        ...dialog.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a[href],select,textarea",
        ),
      ];
      const first = items[0],
        last = items.at(-1);
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [close, saving]);
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const client = await getSupabase();
      const { data, error: failure } = await client
        .from("waitlist")
        .update({ status, admin_notes: notes.trim() })
        .eq("id", row.id)
        .select("id");
      if (failure) throw failure;
      if (!data?.length) throw new Error("No update");
      saved();
    } catch (failure) {
      setError(adminError(failure));
      setSaving(false);
    }
  }
  return (
    <div className="admin-dialog-backdrop">
      <section
        id="response-dialog"
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="response-title"
        tabIndex={-1}
      >
        <header>
          <div>
            <span className="admin-muted">{row.interest}</span>
            <h2 id="response-title">{row.name}</h2>
          </div>
          <button
            className="admin-icon-button"
            disabled={saving}
            onClick={close}
            aria-label="Close response"
          >
            <X size={22} />
          </button>
        </header>
        <div className="admin-response-meta">
          <a href={`mailto:${row.email}`}>{row.email}</a>
          <span>{dateLabel(row.created_at)}</span>
        </div>
        <h3>Message</h3>
        <div className="admin-message">
          {row.message || "No additional message provided."}
        </div>
        <form onSubmit={(event) => void save(event)}>
          <label htmlFor="response-status">Follow-up status</label>
          <select
            id="response-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ResponseStatus)
            }
          >
            {responseStatuses.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
          <label htmlFor="response-notes">Internal notes</label>
          <textarea
            id="response-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={4000}
            rows={5}
            placeholder="Who is following up? What happens next?"
          />
          <small>Visible only to admins. This does not send a reply.</small>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <footer>
            <button
              type="button"
              className="admin-button admin-secondary"
              disabled={saving}
              onClick={close}
            >
              Cancel
            </button>
            <button className="admin-button" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
