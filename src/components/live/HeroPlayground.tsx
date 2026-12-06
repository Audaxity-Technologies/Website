import { useMemo, useState } from "react";
import { Check, Mic, RotateCcw } from "lucide-react";

/**
 * The hero. You type a sentence; it takes it apart in front of you.
 *
 * Two previous heroes failed for the same reason: they played a canned
 * animation at the visitor. This one hands over the controls. Type anything,
 * or pick an example, and the panel shows what Audaxity would pull out —
 * who, what, when, and whether it is a promise at all.
 *
 * The parsing is a small set of rules running in the browser, not the real
 * model, and the panel says so. It is honest for the same reason the product
 * is: when nothing is found it says nothing was found rather than inventing
 * a task, which is the company's whole argument in one interaction.
 */

const EXAMPLES = [
  "I'll send the updated deck by Wednesday evening, once finance signs off.",
  "Next week's exam depends on the Calvin cycle, so review Chapter 8 first.",
  "Maybe we should look at a different vendor at some point.",
  "Priya is blocked on the API until Thursday, so let's move the demo to Friday.",
];

/** Words that turn a sentence into somebody owing something. */
/*
 * A promise needs somebody doing something. A bare "will" is too loose —
 * "it will rain" is not a task — so it only counts when a pronoun or a
 * name is doing the willing.
 */
const PROMISE =
  /\b(i'?ll|we'?ll|(?:i|we|he|she|they|you|[A-Z][a-z]{2,})\s+will|going to|gonna|i'?m going to|has to|have to|must|needs? to|should be done)\b/i;
const SOFT =
  /\b(maybe|perhaps|might|could|possibly|at some point|sometime|we should look|thinking about|consider)\b/i;
const DECISION =
  /\b(let'?s move|we'?ll go with|decided|agreed|final|we'?re going with|pushing it to|moving it to)\b/i;

const WHEN =
  /\b(today|tonight|tomorrow|tonite|this (?:morning|afternoon|evening|week|month)|next (?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:by |on |before |after )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?: (?:morning|afternoon|evening|night))?|end of (?:day|week|month)|eod|eow|in (?:a|two|three|\d+) (?:days?|weeks?))\b/i;

/** Capitalised words that are not sentence-initial are probably people. */
// Capitalised words are candidate people; STOPWORDS removes the rest.
const NAME = /\b([A-Z][a-z]{2,})\b/g;

const STOPWORDS = new Set([
  // Days, months and course words that look like names but are not people.
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "Chapter",
  "Calvin",
  "API",
  "Unit",
  // Common sentence openers, so the first word is not read as a person.
  "The",
  "Next",
  "Maybe",
  "Let",
  "This",
  "That",
  "There",
  "They",
  "Our",
  "You",
  "If",
  "When",
  "Also",
  "Please",
  "Before",
  "After",
  "Once",
  "We",
]);

type Reading = {
  kind: "Commitment" | "Decision" | "Just talk" | "Nothing yet";
  owner: string;
  when: string | null;
  action: string | null;
  /** The exact words the reading came from. */
  evidence: string | null;
  note: string;
};

function read(text: string): Reading {
  const t = text.trim();

  if (t.length < 8) {
    return {
      kind: "Nothing yet",
      owner: "—",
      when: null,
      action: null,
      evidence: null,
      note: "Type something somebody might say in a meeting or a class.",
    };
  }

  const when = t.match(WHEN)?.[0] ?? null;

  const names: string[] = [];
  for (const m of t.matchAll(NAME)) {
    const n = m[1]!;
    if (!STOPWORDS.has(n)) names.push(n);
  }

  const firstPerson = /\bi'?(?:ll|m)?\b|\bwe'?(?:ll|re)?\b/i.test(t);
  const owner = names[0] ?? (firstPerson ? "You" : "Unassigned");

  if (SOFT.test(t) && !PROMISE.test(t)) {
    return {
      kind: "Just talk",
      owner: "—",
      when,
      action: null,
      evidence: t.match(SOFT)?.[0] ?? null,
      note: "Hedged, so no task is created. Audaxity does not turn a maybe into a to-do.",
    };
  }

  if (DECISION.test(t)) {
    return {
      kind: "Decision",
      owner: names[0] ?? "The room",
      when,
      action: "Record the decision" + (when ? ` · ${when}` : ""),
      evidence: t.match(DECISION)?.[0] ?? null,
      note: "Saved against the conversation, so you can check who agreed and when.",
    };
  }

  if (PROMISE.test(t)) {
    return {
      kind: "Commitment",
      owner,
      when,
      action: when
        ? `Remind ${owner.toLowerCase() === "you" ? "you" : owner} · ${when}`
        : `Track it against ${owner}`,
      evidence: t.match(PROMISE)?.[0] ?? null,
      note: when
        ? "A date was found, so this can be followed up without anyone writing it down."
        : "No date was said, so nothing is scheduled. It is tracked as open.",
    };
  }

  return {
    kind: "Just talk",
    owner: "—",
    when,
    action: null,
    evidence: null,
    note: "Nothing here commits anyone to anything, so nothing is created.",
  };
}

/** Highlight the parts the reading relied on. */
function Marked({ text, reading }: { text: string; reading: Reading }) {
  const spans: { s: number; e: number; cls: string }[] = [];

  const push = (needle: string | null, cls: string) => {
    if (!needle) return;
    const i = text.toLowerCase().indexOf(needle.toLowerCase());
    if (i >= 0) spans.push({ s: i, e: i + needle.length, cls });
  };

  push(reading.evidence, "mark-act");
  push(reading.when, "mark-when");
  if (
    reading.owner !== "You" &&
    reading.owner !== "—" &&
    reading.owner !== "Unassigned"
  ) {
    push(reading.owner, "mark-who");
  }

  spans.sort((a, b) => a.s - b.s);

  const out: React.ReactNode[] = [];
  let at = 0;
  spans.forEach((sp, i) => {
    if (sp.s < at) return;
    if (sp.s > at) out.push(text.slice(at, sp.s));
    out.push(
      <mark key={i} className={sp.cls}>
        {text.slice(sp.s, sp.e)}
      </mark>,
    );
    at = sp.e;
  });
  if (at < text.length) out.push(text.slice(at));

  return <p className="play-said">{out}</p>;
}

export function HeroPlayground() {
  const [text, setText] = useState(EXAMPLES[0]!);
  const [approved, setApproved] = useState(false);

  const reading = useMemo(() => read(text), [text]);
  const actionable = reading.action !== null;

  const set = (v: string) => {
    setText(v);
    setApproved(false);
  };

  return (
    <div className="play">
      <div className="play-head">
        <span className="play-mic" aria-hidden>
          <Mic size={13} />
        </span>
        <label htmlFor="play-input">Say something, and watch it get read</label>
      </div>

      <textarea
        id="play-input"
        className="play-input"
        value={text}
        rows={2}
        maxLength={160}
        onChange={(e) => set(e.target.value)}
        spellCheck={false}
      />

      <div className="play-examples">
        {EXAMPLES.map((e, i) => (
          <button
            key={e}
            type="button"
            onClick={() => set(e)}
            aria-pressed={text === e}
            title={e}
          >
            Example {i + 1}
          </button>
        ))}
        <button
          type="button"
          className="play-reset"
          onClick={() => set(EXAMPLES[0]!)}
          aria-label="Reset the example"
        >
          <RotateCcw size={12} aria-hidden />
        </button>
      </div>

      <div className="play-out">
        <Marked text={text} reading={reading} />

        <dl className="play-grid">
          <div>
            <dt>Reading</dt>
            <dd
              className={`play-kind is-${reading.kind.replace(/\s/g, "-").toLowerCase()}`}
            >
              {reading.kind}
            </dd>
          </div>
          <div>
            <dt>Who</dt>
            <dd>{reading.owner}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>{reading.when ?? "not said"}</dd>
          </div>
        </dl>

        <div className={`play-gate ${actionable ? "is-ready" : ""}`}>
          {approved ? (
            <p className="play-done">
              <Check size={15} aria-hidden /> Done — because you approved it.
            </p>
          ) : (
            <>
              <div>
                <p className="play-action">
                  {reading.action ?? "Nothing to do"}
                </p>
                <p className="play-note">{reading.note}</p>
              </div>
              {actionable && (
                <button type="button" onClick={() => setApproved(true)}>
                  Approve
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <p className="play-foot">
        Runs in your browser with simple rules, not the real model. The product
        reads far more — but it refuses to invent a task the same way.
      </p>
    </div>
  );
}
