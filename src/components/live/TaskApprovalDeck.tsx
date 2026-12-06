import { useState } from "react";
import { cn } from "@/lib/utils";

const PROPOSALS = [
  {
    id: "brief",
    title: "Send the updated project brief",
    due: "Wednesday evening",
    quote: "I’ll send the updated project brief by Wednesday evening.",
    source: "Project review · 04:12",
    effect: "Prepare a task with the agreed deadline",
  },
  {
    id: "review",
    title: "Schedule the follow-up review",
    due: "Friday, 3:00 PM",
    quote: "Let’s meet again on Friday at three to review it together.",
    source: "Project review · 06:35",
    effect: "Prepare a calendar event for your approval",
  },
] as const;
type Verdict = "pending" | "approved" | "edited" | "rejected";
type Review = { title: string; verdict: Verdict };
const initial = () =>
  Object.fromEntries(
    PROPOSALS.map((p) => [p.id, { title: p.title, verdict: "pending" }]),
  ) as Record<string, Review>;
export function TaskApprovalDeck({ className }: { className?: string }) {
  const [reviews, setReviews] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  function decide(id: string, verdict: Verdict, title?: string) {
    setReviews((prev) => ({
      ...prev,
      [id]: { title: title ?? prev[id]!.title, verdict },
    }));
    setEditing(null);
  }
  const reviewed = Object.values(reviews).filter(
    (r) => r.verdict !== "pending",
  ).length;
  return (
    <div className={cn("demo-window", className)}>
      <div className="demo-toolbar">
        <strong>Your proposed next steps</strong>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {reviewed} of 2 reviewed
        </span>
      </div>
      <ul className="grid md:grid-cols-2">
        {PROPOSALS.map((p, i) => {
          const review = reviews[p.id]!;
          return (
            <li
              key={p.id}
              className={cn(
                "flex flex-col p-5 md:p-6",
                i === 0 && "border-b md:border-b-0 md:border-r border-border",
              )}
            >
              <p className="text-sm text-signal">
                {review.verdict === "pending"
                  ? "Ready for review"
                  : review.verdict === "approved"
                    ? "Approved in this demo"
                    : review.verdict === "edited"
                      ? "Edited and approved in this demo"
                      : "Rejected in this demo"}
              </p>
              <h3
                className={cn(
                  "mt-3 text-xl leading-snug font-medium",
                  review.verdict === "rejected" &&
                    "line-through text-muted-foreground",
                )}
              >
                {review.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">Due {p.due}</p>
              <blockquote className="mt-5 border-l-2 border-border pl-3 text-sm text-muted-foreground">
                “{p.quote}”
                <cite className="mt-2 block text-xs not-italic">
                  {p.source}
                </cite>
              </blockquote>
              <p className="mt-4 mb-5 text-sm text-muted-foreground">
                {p.effect}.
              </p>
              {editing === p.id ? (
                <form
                  className="mt-auto space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) decide(p.id, "edited", draft.trim());
                  }}
                >
                  <label className="block text-sm">
                    Task title
                    <input
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      required
                      maxLength={160}
                      className="mt-2 w-full border border-border bg-background p-2 text-base"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      className="btn-base btn-solid !px-3 !py-2"
                    >
                      Save and approve
                    </button>
                    <button
                      type="button"
                      className="btn-base btn-ghost !px-3 !py-2"
                      onClick={() => setEditing(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : review.verdict === "pending" ? (
                <div className="mt-auto flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-base btn-solid !px-4 !py-2"
                    onClick={() => decide(p.id, "approved")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn-base btn-ghost !px-4 !py-2"
                    onClick={() => {
                      setEditing(p.id);
                      setDraft(review.title);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-base btn-ghost !px-4 !py-2"
                    onClick={() => decide(p.id, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="mt-auto self-start text-sm text-signal underline underline-offset-4"
                  onClick={() => decide(p.id, "pending", p.title)}
                >
                  Undo decision
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="demo-caption">
        Interactive example. Your choices stay on this page; no tasks or
        calendar events are created.
      </p>
    </div>
  );
}
