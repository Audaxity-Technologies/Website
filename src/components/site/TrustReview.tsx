import { useId, useRef, useState, type FormEvent } from "react";
import { Check, Pencil, Quote, RotateCcw, ShieldCheck, X } from "lucide-react";

/** Local review example: no recording, messages, or external actions are performed. */
export function TrustReview() {
  const inputId = useId();
  const editButton = useRef<HTMLButtonElement>(null);
  const [title, setTitle] = useState("Send the revised proposal");
  const [draft, setDraft] = useState(title);
  const [editing, setEditing] = useState(false);
  const [decision, setDecision] = useState<"waiting" | "approved" | "rejected">(
    "waiting",
  );

  function closeEditor() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setTitle(draft.trim());
    closeEditor();
  }
  function reset() {
    setTitle("Send the revised proposal");
    setDraft("Send the revised proposal");
    setDecision("waiting");
    setEditing(false);
  }

  return (
    <div className="trust-review">
      <div className="trust-review-top">
        <span>
          <ShieldCheck size={18} aria-hidden /> Before any action
        </span>
        <span>Interactive example</span>
      </div>
      <div className="trust-review-source">
        <Quote size={21} aria-hidden />
        <blockquote>“I’ll send the revised proposal on Friday.”</blockquote>
        <p>Original words · Sample conversation, 00:42</p>
      </div>
      <div className="trust-review-action">
        <div className="trust-review-label">
          <span>Suggested action</span>
          <span>
            {decision === "waiting"
              ? "Awaiting your review"
              : "Review complete"}
          </span>
        </div>
        {editing ? (
          <form onSubmit={save} className="trust-edit-form">
            <label htmlFor={inputId}>Action title</label>
            <input
              id={inputId}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={160}
              autoFocus
            />
            <div>
              <button type="submit" disabled={!draft.trim()}>
                Save change
              </button>
              <button type="button" onClick={closeEditor}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2>{title}</h2>
            <p className="trust-review-due">
              Due Friday · You confirm the owner
            </p>
          </>
        )}
        {!editing && decision === "waiting" && (
          <div className="trust-review-buttons">
            <button type="button" onClick={() => setDecision("approved")}>
              <Check size={15} aria-hidden />
              Approve
            </button>
            <button
              type="button"
              ref={editButton}
              onClick={() => {
                setDraft(title);
                setEditing(true);
              }}
            >
              <Pencil size={14} aria-hidden />
              Edit
            </button>
            <button type="button" onClick={() => setDecision("rejected")}>
              <X size={15} aria-hidden />
              Reject
            </button>
          </div>
        )}
        {decision !== "waiting" && (
          <div className="trust-review-result">
            <p role="status">
              {decision === "approved"
                ? "Approved in this preview. You made the decision."
                : "Rejected in this preview. No action goes ahead."}
            </p>
            <button type="button" onClick={reset}>
              <RotateCcw size={14} aria-hidden />
              Reset example
            </button>
          </div>
        )}
      </div>
      <p className="trust-review-note">
        Preview only. No microphone is used and no external action is performed.
      </p>
    </div>
  );
}
