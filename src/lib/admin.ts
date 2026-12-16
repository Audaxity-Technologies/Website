export const responseStatuses = [
  "new",
  "in_progress",
  "replied",
  "archived",
] as const;
export type ResponseStatus = (typeof responseStatuses)[number];
export const statusLabels: Record<ResponseStatus, string> = {
  new: "New",
  in_progress: "In progress",
  replied: "Replied",
  archived: "Archived",
};
export type Enquiry = {
  id: string;
  name: string;
  email: string;
  interest: string;
  message: string | null;
  created_at: string | null;
  status: ResponseStatus;
  admin_notes: string;
};
export type ResponsePage = { total: number; rows: Enquiry[] };
export type Activity = {
  id: number;
  created_at: string;
  event_name: string;
  path: string;
  action: string;
  device: string;
};
export type Overview = {
  views: number;
  visits: number;
  submissions: number;
  form_errors: number;
  total_responses: number;
  unique_users: number;
  unique_visitors: number;
  total_requests: number;
  repeat_requests: number;
  new_responses: number;
  first_event: string | null;
  daily: { day: string; views: number }[];
  pages: { path: string; views: number; visits: number }[];
  referrers: { name: string; count: number }[];
  devices: { name: string; count: number }[];
  actions: { event_name: string; action: string; count: number }[];
  recent: Activity[];
};

export const activityLabels: Record<string, string> = {
  page_view: "Page opened",
  cta_click: "Link clicked",
  form_submit: "Form saved",
  form_error: "Form issue",
  minutes: "Minutes",
  wearable: "AI Wearable",
  contact: "Contact",
  other: "Other",
  duplicate: "Already signed up",
  save_failed: "Could not save",
  connection_failed: "Connection issue",
  open_minutes: "Open Minutes",
  open_wearable: "Open AI Wearable",
  open_contact: "Open contact",
  open_products: "Open products",
  open_trust: "Open trust",
  external_link: "External link",
  email: "Email link",
  phone: "Phone link",
};
export function dateLabel(value: string | null): string {
  return value
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "Date unavailable";
}
export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  // Spreadsheet formulas can also be preceded by whitespace/control characters.
  let start = 0;
  while (
    start < text.length &&
    (text.charCodeAt(start) <= 32 || /\s/.test(text[start]!))
  )
    start++;
  if (/^[=+@-]/.test(text.slice(start)) || /^[\t\r\n]/.test(text))
    text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function enquiriesCsv(rows: Enquiry[]): string {
  return (
    "\uFEFF" +
    [
      [
        "Received",
        "Name",
        "Email",
        "Interest",
        "Message",
        "Status",
        "Internal notes",
      ],
      ...rows.map((row) => [
        row.created_at,
        row.name,
        row.email,
        row.interest,
        row.message,
        statusLabels[row.status],
        row.admin_notes,
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n")
  );
}

export function adminError(error: unknown): string {
  const value = error as { code?: string; message?: string };
  if (value?.code === "PGRST202" || value?.code === "42P01")
    return "The admin database setup is missing. Apply the site admin migration in Supabase, then refresh.";
  if (value?.code === "42501" || value?.code === "PGRST301")
    return "Your session cannot access this data. Sign out and sign in with an approved admin account.";
  return "Could not load or save data. Check your connection and try again.";
}
