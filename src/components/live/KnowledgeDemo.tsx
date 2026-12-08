import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { Check, CheckCheck, FileText, Mic, RotateCcw } from "lucide-react";
import { useOnScreen } from "./useOnScreen";

const EXAMPLES = [
  {
    label: "At work",
    context: "Team meeting",
    speaker: "Maya",
    quote: "I’ll send the revised proposal to Aisha by Friday.",
    insight: "A promise, an owner and a deadline.",
    action: "Follow up on the proposal",
    kind: "Task + email draft",
    detail: "Owner: Maya · Due: Friday · Recipient: Aisha",
    outcome: "A follow-up, ready for your review.",
    approved: "Sample task approved. The email stays a draft.",
  },
  {
    label: "In class",
    context: "Biology lecture",
    speaker: "Your teacher",
    quote: "Next week’s quiz covers the Calvin cycle. Review the three stages.",
    insight: "A topic to revisit, connected to its lesson.",
    action: "Prepare for the Calvin cycle quiz",
    kind: "Study note + flashcards",
    detail: "Fixation · Reduction · Regeneration",
    outcome: "An explanation you can return to and practise.",
    approved: "Sample study set saved with its class reference.",
  },
  {
    label: "Every day",
    context: "A personal voice note",
    speaker: "You",
    quote: "Remind me to call Dad tomorrow evening about the weekend plan.",
    insight: "A reminder with the reason still attached.",
    action: "Call Dad about the weekend",
    kind: "Personal reminder",
    detail: "Tomorrow evening · Choose an exact time before saving",
    outcome: "One less detail to hold in your head.",
    approved: "Sample reminder saved for your chosen time.",
  },
] as const;

const STAGES = ["Record", "Transcribe", "Review action"];

/** A guided product walkthrough; it never records audio or executes an action. */
export function KnowledgeDemo() {
  const id = useId();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.3);
  const [example, setExample] = useState(0);
  const [stage, setStage] = useState(2);
  const [replay, setReplay] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [approved, setApproved] = useState(false);
  const [time, setTime] = useState("18:00");
  const scene = EXAMPLES[example]!;

  useEffect(() => {
    if (!playing || !intersecting) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(2);
      return;
    }
    setStage(0);
    const transcribe = window.setTimeout(() => setStage(1), 1100);
    const review = window.setTimeout(() => setStage(2), 2300);
    return () => {
      window.clearTimeout(transcribe);
      window.clearTimeout(review);
    };
  }, [example, replay, playing, intersecting]);

  function choose(index: number) {
    setExample(index);
    setPlaying(true);
    setReviewing(false);
    setApproved(false);
  }
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % 3
        : event.key === "ArrowLeft"
          ? (index + 2) % 3
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div ref={ref} className="knowledge-demo-wrap">
      <div className="knowledge-demo">
        <div className="knowledge-top">
          <span>
            <span className="knowledge-dot" /> A conversation, carried forward
          </span>
          <button
            type="button"
            aria-label="Replay the walkthrough"
            onClick={() => {
              setReviewing(false);
              setApproved(false);
              setReplay((v) => v + 1);
              setPlaying(true);
            }}
          >
            <RotateCcw size={15} aria-hidden />
          </button>
        </div>
        <div
          className="knowledge-contexts"
          role="tablist"
          aria-label="Conversation use cases"
        >
          {EXAMPLES.map((item, i) => (
            <button
              key={item.label}
              id={`${id}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={example === i}
              aria-controls={`${id}-panel`}
              tabIndex={example === i ? 0 : -1}
              onKeyDown={(event) => move(event, i)}
              onClick={() => choose(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${example}`}
          className="knowledge-panel"
        >
          <div className="knowledge-capture" data-active={stage === 0}>
            <span>
              <Mic size={15} aria-hidden /> {scene.context}
            </span>
            <div className="knowledge-wave" aria-hidden="true">
              {Array.from({ length: 27 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height: `${8 + ((i * 17 + 11) % 29)}px`,
                    animationDelay: `${i * -0.09}s`,
                  }}
                />
              ))}
            </div>
            <span className="knowledge-sample">Sample audio</span>
          </div>
          <div className="knowledge-stages" aria-label="Walkthrough stages">
            {STAGES.map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={stage === i}
                onClick={() => {
                  setPlaying(false);
                  setStage(i);
                }}
              >
                <span>
                  {stage > i ? <Check size={12} aria-hidden /> : i + 1}
                </span>
                {label}
              </button>
            ))}
          </div>
          <div className="knowledge-source">
            <div>
              <FileText size={14} aria-hidden />
              <span>Transcript</span>
              <span>{scene.speaker}</span>
            </div>
            <blockquote key={example} data-transcribing={stage === 1}>
              {scene.quote}
            </blockquote>
            <p>{scene.insight}</p>
          </div>
          <div className="knowledge-action" data-ready={stage === 2}>
            <div className="knowledge-action-label">
              <span>{scene.kind}</span>
              <span>{approved ? "Reviewed" : "Suggested"}</span>
            </div>
            <h2>{scene.action}</h2>
            <p>{scene.detail}</p>
            {reviewing && !approved && (
              <div className="knowledge-review">
                <p>
                  Check the suggestion against the quote above. This walkthrough
                  saves nothing outside this page.
                </p>
                {example === 2 && (
                  <label>
                    Reminder time
                    <input
                      type="time"
                      value={time}
                      onChange={(event) => setTime(event.target.value)}
                      required
                    />
                  </label>
                )}
              </div>
            )}
            {approved ? (
              <p className="knowledge-approved" role="status">
                <CheckCheck size={17} aria-hidden />
                {example === 2
                  ? `Sample reminder set for tomorrow at ${time}.`
                  : scene.approved}
              </p>
            ) : (
              <button
                type="button"
                className="knowledge-review-button"
                disabled={example === 2 && reviewing && !time}
                onClick={() => {
                  setPlaying(false);
                  setStage(2);
                  if (reviewing) setApproved(true);
                  else setReviewing(true);
                }}
              >
                {reviewing ? "Approve in demo" : "Review suggestion"}
              </button>
            )}
          </div>
          <p className="knowledge-outcome">{scene.outcome}</p>
        </div>
      </div>
      <p className="preview-disclosure">
        Illustrative walkthrough · No audio recorded or actions sent
      </p>
    </div>
  );
}
