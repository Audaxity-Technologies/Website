import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCheck,
  FileText,
  Quote,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EXAMPLES = {
  meeting: {
    label: "Team meeting",
    context: "Project review",
    speaker: "Priya",
    quote:
      "Let's move the demo to Friday. I'll send the updated deck by Wednesday evening, once finance signs off the budget.",
    results: [
      {
        title: "Demo moved to Friday",
        note: "Decision saved with its source",
        source: "“Let's move the demo to Friday.”",
        icon: CalendarDays,
      },
      {
        title: "Send the updated deck",
        note: "Priya · Wednesday evening",
        source: "“I'll send the updated deck by Wednesday evening.”",
        icon: FileText,
      },
      {
        title: "Budget approval comes first",
        note: "A dependency kept with the task",
        source: "“Once finance signs off the budget.”",
        icon: CheckCheck,
      },
    ],
  },
  lecture: {
    label: "Lecture",
    context: "Biology · Photosynthesis",
    speaker: "Teacher",
    quote:
      "The Calvin cycle uses energy from the light reactions to fix carbon dioxide into sugars. Review the Chapter 8 diagrams before Thursday's quiz.",
    results: [
      {
        title: "Calvin cycle",
        note: "Concept linked to light reactions",
        source:
          "“Uses energy from the light reactions to fix carbon dioxide into sugars.”",
        icon: BookOpen,
      },
      {
        title: "Review the Chapter 8 diagrams",
        note: "Study task for the next class",
        source: "“Review the Chapter 8 diagrams.”",
        icon: FileText,
      },
      {
        title: "Quiz on Thursday",
        note: "Announcement saved with the lecture",
        source: "“Before Thursday's quiz.”",
        icon: CalendarDays,
      },
    ],
  },
} as const;

/** Complete on first paint. Visitors choose an example and inspect its sources. */
export function ConversationToStructure({ className }: { className?: string }) {
  const [example, setExample] = useState<keyof typeof EXAMPLES>("meeting");
  const [selected, setSelected] = useState(0);
  const sample = EXAMPLES[example];
  return (
    <div
      className={cn("demo-window", className)}
      aria-label="Conversation intelligence example"
    >
      <div className="demo-toolbar">
        <strong>A conversation, understood</strong>
        <Quote size={18} aria-hidden className="text-signal" />
      </div>
      <div className="demo-content">
        <div
          className="demo-tabs mb-5"
          role="group"
          aria-label="Choose a conversation example"
        >
          {Object.entries(EXAMPLES).map(([key, value]) => (
            <button
              key={key}
              type="button"
              aria-pressed={example === key}
              onClick={() => {
                setExample(key as keyof typeof EXAMPLES);
                setSelected(0);
              }}
            >
              {value.label}
            </button>
          ))}
        </div>
        <div className="conversation-source">
          <p>
            {sample.context} <span aria-hidden> / </span> {sample.speaker}
          </p>
          <blockquote>“{sample.quote}”</blockquote>
        </div>
        <p className="mt-5 text-sm font-medium">What you can use</p>
        <div className="demo-result-list">
          {sample.results.map((result, i) => (
            <button
              key={result.title}
              type="button"
              className="demo-result"
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              <span className="result-icon">
                <result.icon size={17} aria-hidden />
              </span>
              <span className="text-sm font-medium">
                {result.title}
                <small>{result.note}</small>
              </span>
            </button>
          ))}
        </div>
        <p className="source-line" aria-live="polite">
          <Quote size={14} aria-hidden />
          <span>
            <strong className="font-medium text-foreground">Source</strong>{" "}
            {sample.results[selected]?.source}
          </span>
        </p>
      </div>
      <p className="demo-caption">
        Illustrative example. Select an item to see the words behind it.
      </p>
    </div>
  );
}
